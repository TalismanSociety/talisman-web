import type { WalletConnectPairing } from "@kheopskit/core/walletconnect"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { StrictMode } from "react"
import { BehaviorSubject } from "rxjs"
import { afterEach, expect, it, vi } from "vitest"
import { stubModalDialogs } from "./PrivacySettings/testShell"

const pairing$ = new BehaviorSubject<WalletConnectPairing | null>(null)

vi.mock("@/domains/extension/walletconnect", async (importOriginal) => {
	const { portalWalletConnect } =
		await importOriginal<typeof import("@/domains/extension/walletconnect")>()
	return { portalWalletConnect: { ...portalWalletConnect, pairing$ } }
})

const { WalletConnectDialog } = await import("./WalletConnectDialog")

afterEach(() => {
	pairing$.next(null)
	vi.unstubAllGlobals()
})

it("uses the current code for both mobile actions and cancels only the current pairing", async () => {
	stubModalDialogs()
	const writeText = vi.fn().mockRejectedValueOnce(new Error("Denied")).mockResolvedValue(undefined)
	vi.stubGlobal("navigator", { clipboard: { writeText } })
	const { unmount } = render(<WalletConnectDialog />)
	const cancel = vi.fn()
	const retry = vi.fn()
	act(() => pairing$.next({ status: "error", reason: "expired", retry, cancel }))
	const newCode = await screen.findByRole("button", { name: "New code" })
	expect(screen.getByRole("alert").textContent).toBe("This code has expired.")
	fireEvent.click(newCode)
	expect(retry).toHaveBeenCalledOnce()
	const pending = {
		status: "pending",
		uri: "wc:new@2",
		cancel: vi.fn(() => pairing$.next(null)),
	} as const
	act(() => pairing$.next(pending))
	expect((await screen.findByText("Open wallet")).closest("a")?.getAttribute("href")).toBe(
		pending.uri
	)
	expect((await screen.findByTitle("WalletConnect pairing code")).closest(".code")).toBeTruthy()
	fireEvent.click(screen.getByRole("button", { name: "Copy link" }))
	fireEvent.click(await screen.findByRole("button", { name: /Copy failed/ }))
	await screen.findByText("Copied")
	expect(writeText).toHaveBeenLastCalledWith(pending.uri)
	fireEvent(screen.getByRole("dialog"), new Event("cancel"))
	expect(pending.cancel).toHaveBeenCalledOnce()
	expect(screen.queryByRole("dialog")).toBeNull()
	act(() => pairing$.next({ status: "connecting", cancel }))
	unmount()
	await vi.waitFor(() => expect(cancel).toHaveBeenCalledOnce())
})

it("keeps an active pairing through Strict Mode effect replay and cancels it on exit", async () => {
	stubModalDialogs()
	const cancel = vi.fn(() => pairing$.next(null))
	pairing$.next({ status: "connecting", cancel })
	const { unmount } = render(
		<StrictMode>
			<WalletConnectDialog />
		</StrictMode>
	)
	await screen.findByRole("status", { name: "Preparing code" })
	expect(cancel).not.toHaveBeenCalled()
	unmount()
	await vi.waitFor(() => expect(cancel).toHaveBeenCalledOnce())
})
