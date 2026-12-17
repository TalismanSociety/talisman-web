import { getWalletAccountId } from "@kheopskit/core"
import { createFakePolkadotExtension } from "@kheopskit/core/testing"
import { filter, firstValueFrom } from "rxjs"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { alice, bob, load } from "./substrate.fixtures"

const { toast, capture } = vi.hoisted(() => ({
	toast: { error: vi.fn(), success: vi.fn() },
	capture: vi.fn(),
}))
vi.mock("@/ui/molecules/Toaster", () => ({ toast }))
vi.mock("@/domains/analytics/client", () => ({ track: capture }))

describe("substrate wallets over WalletConnect", () => {
	let harness: Awaited<ReturnType<typeof load>>

	const loadWithWalletConnect = async () => {
		harness = await load()
		return import("@/test/walletconnect")
	}

	const walletConnectWallet = () =>
		firstValueFrom(harness.walletConnectWallet$.pipe(filter((wallet) => wallet !== undefined)))

	beforeEach(() => {
		localStorage.clear()
		toast.error.mockClear()
	})

	afterEach(() => harness.dispose())

	it("offers WalletConnect next to the extensions, then signs with the paired wallet's accounts", async () => {
		createFakePolkadotExtension({ name: "talisman", accounts: [alice] })
		const { pairWalletConnect } = await loadWithWalletConnect()
		await vi.waitFor(() => expect(harness.connected()).toEqual(["polkadot:talisman"]))
		expect(await walletConnectWallet()).toMatchObject({
			name: "WalletConnect",
			isConnected: false,
		})

		pairWalletConnect({ walletName: "Nova Wallet", addresses: [bob.address] })

		await vi.waitFor(() =>
			expect(harness.accounts()).toEqual([
				["Guardians SUB", alice.address, "sr25519"],
				["Nova Wallet Polkadot", bob.address, "sr25519"],
			])
		)
		expect(await walletConnectWallet()).toMatchObject({ name: "Nova Wallet", isConnected: true })
		const walletAccountId = getWalletAccountId("walletconnect", bob.address)
		expect(await harness.signableWalletAccountsOf(bob.address)).toEqual([
			expect.objectContaining({ walletAccountId, walletName: "Nova Wallet" }),
		])
		const signing = await harness.waitForSigningAccount(walletAccountId)
		expect(signing?.account.txCreator).toBeTypeOf("function")
		expect(signing?.pjsSigner).toBeUndefined()
		const { provider } = await walletConnectWallet()
		const request = vi.spyOn(provider.client, "request")
		await expect(signing?.account.signRaw("0x00")).rejects.toThrow("cannot sign")
		expect(request).toHaveBeenCalledWith({
			topic: provider.session?.topic,
			chainId: "polkadot:68d56f15f85d3136970ec16946040bc1",
			request: {
				method: "polkadot_signMessage",
				params: { address: bob.address, message: "0x00" },
			},
		})
	})

	it("reports a declined pairing and lets the user retry or cancel", async () => {
		const { rejectPairing, pairWalletConnect } = await loadWithWalletConnect()
		const { portalWalletConnect } = await import("./walletconnect")
		const wallet = await walletConnectWallet()
		const subscription = portalWalletConnect.pairing$.subscribe()
		await wallet.connect()
		const pairing = () => firstValueFrom(portalWalletConnect.pairing$)
		expect(await pairing()).toMatchObject({ status: "pending" })
		rejectPairing()
		const error = await firstValueFrom(
			portalWalletConnect.pairing$.pipe(filter((state) => state?.status === "error"))
		)
		expect(error.reason).toBe("rejected")
		error.retry()
		const pending = await pairing()
		expect(pending?.status).toBe("pending")
		pending?.cancel()
		expect(await pairing()).toBeNull()
		pairWalletConnect({ walletName: "Late wallet", addresses: [bob.address] })
		await vi.waitFor(async () =>
			expect((await walletConnectWallet()).provider.session).toBeUndefined()
		)
		expect(harness.accounts()).toEqual([])
		expect(toast.error).not.toHaveBeenCalled()
		subscription.unsubscribe()
	})
})
