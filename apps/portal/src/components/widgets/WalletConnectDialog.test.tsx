import type { WalletConnectPairing } from "@kheopskit/core/walletconnect"
import { act, fireEvent, screen } from "@testing-library/react"
import { BehaviorSubject } from "rxjs"
import { afterEach, expect, it, vi } from "vitest"
import { renderInPortal, stubModalDialogs } from "./PrivacySettings/testShell"

const pairing$ = new BehaviorSubject<WalletConnectPairing | null>(null)

vi.mock("@/domains/extension/walletconnect", () => ({ portalWalletConnect: { pairing$ } }))
vi.mock("@/ui/utils/useMediaQuery", () => ({ useMediaQuery: () => true }))

afterEach(() => {
	pairing$.next(null)
	vi.unstubAllGlobals()
})

it("uses the current code for both mobile actions and cancels only the current pairing", async () => {
	stubModalDialogs()
	const writeText = vi.fn().mockRejectedValueOnce(new Error("Denied")).mockResolvedValue(undefined)
	vi.stubGlobal("navigator", { clipboard: { writeText } })
	const { WalletConnectDialog } = await import("./WalletConnectDialog")
	const { unmount } = renderInPortal(<WalletConnectDialog />)
	const cancel = vi.fn()
	const retry = vi.fn()
	act(() => pairing$.next({ status: "error", reason: "expired", retry, cancel }))
	fireEvent.click(await screen.findByRole("button", { name: "New code" }))
	expect(retry).toHaveBeenCalledOnce()
	const pending = {
		status: "pending",
		uri: "wc:new@2",
		cancel: vi.fn(() => pairing$.next(null)),
	} as const
	act(() => pairing$.next(pending))
	expect((await screen.findByRole("link", { name: "Open wallet" })).getAttribute("href")).toBe(
		pending.uri
	)
	fireEvent.click(screen.getByRole("button", { name: "Copy link" }))
	fireEvent.click(await screen.findByRole("button", { name: /Copy failed/ }))
	await screen.findByText("Link copied")
	expect(writeText).toHaveBeenLastCalledWith(pending.uri)
	fireEvent(screen.getByRole("dialog"), new Event("cancel"))
	expect(pending.cancel).toHaveBeenCalledOnce()
	expect(screen.queryByRole("dialog")).toBeNull()
	act(() => pairing$.next({ status: "connecting", cancel }))
	unmount()
	expect(cancel).toHaveBeenCalledOnce()
})
