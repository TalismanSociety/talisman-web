import { bind } from "@react-rxjs/core"
import { QRCodeSVG } from "qrcode.react"
import { useEffect, useEffectEvent, useState } from "react"
import { portalWalletConnect } from "@/domains/extension/walletconnect"
import { Button } from "@/ui/atoms/Button"
import { CircularProgressIndicator } from "@/ui/atoms/CircularProgressIndicator"
import { Text } from "@/ui/atoms/Text"
import { AlertDialog } from "@/ui/molecules/AlertDialog"
import { useMediaQuery } from "@/ui/utils/useMediaQuery"

const [usePairing] = bind(portalWalletConnect.pairing$, null)

const errors = {
	expired: "This code has expired.",
	rejected: "Connection declined in your wallet.",
	unsupported: "No supported account was approved. Try another wallet.",
	unavailable: "Couldn’t reach WalletConnect. Check your connection and try again.",
}

const PairingCode = ({ uri }: { uri: string }) => {
	const touch = useMediaQuery("(pointer: coarse)")
	const [label, setLabel] = useState("Copy link")
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(uri)
			setLabel("Link copied")
		} catch {
			setLabel("Copy failed. Try again")
		}
	}

	const code = (
		<QRCodeSVG
			value={uri}
			title="WalletConnect pairing code"
			size={256}
			marginSize={4}
			className="h-auto max-w-full self-center rounded-[1.2rem]"
		/>
	)

	return (
		<>
			<Text.Body>
				{touch
					? "Paste the link into your wallet’s WalletConnect scanner or open your wallet."
					: "Scan this code with your mobile wallet."}
			</Text.Body>
			{!touch && code}
			<Button className="w-full" onClick={copy} aria-live="polite">
				{label}
			</Button>
			{touch && (
				<>
					<Button className="w-full" as="a" href={uri} variant="surface">
						Open wallet
					</Button>
					{code}
				</>
			)}
		</>
	)
}

export const WalletConnectDialog = () => {
	const pairing = usePairing()
	const cancel = useEffectEvent(() => pairing?.cancel())
	useEffect(() => () => cancel(), [])

	if (!pairing) return null

	return (
		<AlertDialog
			title="WalletConnect"
			aria-label="WalletConnect"
			targetWidth="40rem"
			onRequestDismiss={pairing.cancel}
		>
			<div className="flex flex-col gap-[1.6rem] text-center">
				{pairing.status === "connecting" && (
					<div
						role="status"
						aria-label="Preparing code"
						className="grid h-[25.6rem] place-items-center"
					>
						<CircularProgressIndicator size={32} />
					</div>
				)}
				{pairing.status === "pending" && <PairingCode uri={pairing.uri} />}
				{pairing.status === "error" && (
					<>
						<Text.Body role="alert">{errors[pairing.reason]}</Text.Body>
						<Button className="w-full" onClick={pairing.retry}>
							{pairing.reason === "expired" ? "New code" : "Try again"}
						</Button>
					</>
				)}
			</div>
		</AlertDialog>
	)
}
