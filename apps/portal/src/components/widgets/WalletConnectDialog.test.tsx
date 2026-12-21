import type { WalletConnectPairing } from "@kheopskit/core/walletconnect"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { StrictMode } from "react"
import { BehaviorSubject } from "rxjs"
import { afterEach, expect, it, vi } from "vitest"
import { renderInPortal, stubModalDialogs } from "./PrivacySettings/testShell"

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

it("keeps the code active when a drag crosses the dialog edge in either direction", async () => {
	stubModalDialogs()
	const cancel = vi.fn(() => pairing$.next(null))
	pairing$.next({ status: "pending", uri: "wc:drag@2", cancel })
	const { unmount } = render(<WalletConnectDialog />)
	const copy = await screen.findByRole("button", { name: "Copy link" })
	const dialog = screen.getByRole("dialog")
	vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 100, 400, 500))
	const inside = { clientX: 200, clientY: 500 }
	const outside = { clientX: 20, clientY: 20 }

	// A cross-boundary drag can send the click to the common ancestor, the dialog.
	fireEvent.pointerDown(copy, inside)
	fireEvent.pointerUp(dialog, outside)
	fireEvent.click(dialog, outside)
	fireEvent.pointerDown(dialog, outside)
	fireEvent.pointerUp(copy, inside)
	fireEvent.click(dialog, outside)
	expect(cancel).not.toHaveBeenCalled()

	fireEvent.pointerDown(dialog, outside)
	fireEvent.pointerUp(dialog, outside)
	fireEvent.click(dialog, outside)
	expect(cancel).toHaveBeenCalledOnce()
	unmount()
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

it("contains a QR rendering failure and cancels the unusable pairing", async () => {
	stubModalDialogs()
	const cancel = vi.fn(() => pairing$.next(null))
	const log = vi.spyOn(console, "error").mockImplementation(() => undefined)
	try {
		renderInPortal(<WalletConnectDialog />)
		// A value beyond the QR capacity makes the real encoder throw.
		act(() => pairing$.next({ status: "pending", uri: `wc:${"a".repeat(4000)}@2`, cancel }))
		expect((await screen.findByRole("alert")).textContent).toContain("Reload the page")
		await vi.waitFor(() => expect(cancel).toHaveBeenCalledOnce())
		fireEvent.click(screen.getByRole("button", { name: "Close" }))
		expect(screen.queryByRole("dialog")).toBeNull()
		act(() => pairing$.next({ status: "pending", uri: "wc:next@2", cancel }))
		expect(await screen.findByTitle("WalletConnect pairing code")).toBeTruthy()
	} finally {
		log.mockRestore()
	}
})
