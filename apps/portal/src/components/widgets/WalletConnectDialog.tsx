import { WalletConnectDialog as PairingDialog } from "@kheopskit/react/walletconnect"
import { useReducer } from "react"
import { KheopskitProvider } from "@/domains/extension/kheopskit"
import { Button } from "@/ui/atoms/Button"
import { Text } from "@/ui/atoms/Text"
import { AlertDialog } from "@/ui/molecules/AlertDialog"
import { cn } from "@/util/cn"
import { ErrorBoundary } from "./ErrorBoundary"

const focusRing =
	"[&_button:focus-visible]:outline-2! [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-[#d5ff5c]!"

// KheopsKit's 16rem QR code would be 160px at Portal's 10px root.
const dialogClass = cn(
	focusRing,
	"[--kk-wc-background:#1b1b1b] [--kk-wc-text:#fafafa] [--kk-wc-accent:#d5ff5c]",
	"w-[min(100%_-_3.8rem,40rem)]! rounded-[1.6rem]! border-none! font-surt! text-[14px]! leading-normal! overscroll-contain scheme-dark!",
	"open:animate-[portal-dialog-show_0.5s_ease] backdrop:bg-black/60! backdrop:backdrop-blur-[16px] backdrop:overscroll-contain",
	"[&_section]:p-[2.4rem]! [&_section]:gap-[1.6rem]! [&_section]:[reading-flow:flex-visual]",
	"[&_h2]:[reading-order:-2] [&_h2]:mb-[1rem]! [&_h2]:text-left [&_h2]:font-surtexpanded [&_h2]:text-[18px]! [&_h2]:font-normal! [&_h2]:tracking-normal!",
	"[&_.close]:[reading-order:-1] [&_.close]:top-[1.6rem]! [&_.close]:right-[1.2rem]! [&_.close]:size-[4rem]! [&_.close_svg]:size-[1.6rem]",
	"[&_p]:text-[14px] [&_p]:leading-normal [&_p]:text-gray-50/70",
	"[&_.code]:w-[min(100%,25.6rem)]! [&_.code]:rounded-[1.2rem]!",
	"[&_.loading]:bg-transparent! [&_.loading]:after:w-[3.2rem]!",
	"[&_button:disabled]:hidden! [&_a[aria-disabled=true]]:hidden! has-[button:disabled]:[&_p]:hidden",
	"[&_.reserved]:hidden [&_[role=alert]]:aspect-auto! [&_[role=alert]]:w-full! [&_[role=alert]]:text-gray-50/70",
	"[&_:is(button,a):not(.close)]:rounded-full! [&_:is(button,a):not(.close)]:border-none! [&_:is(button,a):not(.close)]:py-[1.156rem]! [&_:is(button,a):not(.close)]:px-[2.4rem]! [&_:is(button,a):not(.close)]:font-normal!",
	"[&_button:not(.close)]:bg-[#d5ff5c]! [&_button:not(.close)]:text-[#121212]! [&_a]:bg-gray-800! [&_a]:text-gray-50!",
	"[&_:is(button,a):hover]:opacity-60",
	"[&_p]:order-1 [&_button:not(.close)]:order-2 [&_a]:order-3"
)

export const WalletConnectDialog = () => {
	const [attempt, dismissError] = useReducer((value: number) => value + 1, 0)
	return (
		<KheopskitProvider>
			<ErrorBoundary
				key={attempt}
				renderFallback={() => (
					<AlertDialog
						title="WalletConnect"
						aria-label="WalletConnect"
						className={focusRing}
						targetWidth="40rem"
						onRequestDismiss={dismissError}
					>
						<div className="flex flex-col gap-[1.6rem] text-center">
							<Text.Body role="alert">
								Couldn’t load the WalletConnect code. Reload the page to try again.
							</Text.Body>
							<Button className="w-full" onClick={dismissError}>
								Close
							</Button>
						</div>
					</AlertDialog>
				)}
			>
				<PairingDialog className={dialogClass} cancelOnUnmount />
			</ErrorBoundary>
		</KheopskitProvider>
	)
}
