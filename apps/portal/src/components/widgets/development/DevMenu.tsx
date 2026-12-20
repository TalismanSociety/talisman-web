import { useSessionStorage } from "react-use"
import { sepolia } from "wagmi/chains"
import { setDebugErrorBoundary, useDebugErrorBoundary } from "@/components/widgets/ErrorBoundary"
import { setEnableTestnets, useEnableTestnets } from "@/domains/chains/chains"
import { useWagmiWriteContract } from "@/domains/common/hooks/useWagmiWriteContract"
import { toastExtrinsic } from "@/domains/common/utils/toast"
import { X } from "@/icons"
import { Chip, TonalChip } from "@/ui/atoms/Chip"
import { Dialog } from "@/ui/atoms/Dialog"
import { IconButton } from "@/ui/atoms/IconButton"
import { Surface } from "@/ui/atoms/Surface"
import { Switch } from "@/ui/atoms/Switch"
import { Text } from "@/ui/atoms/Text"

import { counterAbi } from "./counterAbi"

const InsufficientFeeToast = () => {
	return (
		<TonalChip
			size="lg"
			onClick={() =>
				toastExtrinsic(
					[],
					Promise.reject(new Error("Inability to pay some fees (e.g. account balance too low)"))
				)
			}
		>
			Insufficient balance
		</TonalChip>
	)
}

const SignEvmTransaction = () => {
	const { writeContractAsync: writeAsync } = useWagmiWriteContract()

	return (
		<TonalChip
			size="lg"
			onClick={() => {
				void writeAsync({
					chainId: sepolia.id,
					address: "0x87F762e318e8a54215b2e2FDcE28C136e176e14C",
					abi: counterAbi,
					functionName: "increment",
					etherscanUrl: sepolia.blockExplorers.default.url,
				})
			}}
		>
			Sign EVM transaction
		</TonalChip>
	)
}

const DevMenu = () => {
	const [enabled, setEnabled] = useSessionStorage("development", true)
	const [hidden, setHidden] = useSessionStorage("dev-menu-hidden", false)
	const enableTestnets = useEnableTestnets()
	const debugErrorBoundary = useDebugErrorBoundary()

	if (!enabled) return null

	if (hidden) {
		return (
			<Chip className="fixed bottom-6 left-6 z-50" size="lg" onClick={() => setHidden(false)}>
				Development
			</Chip>
		)
	}

	return (
		<Surface
			as={Dialog}
			isModal={false}
			aria-label="Development"
			onRequestDismiss={() => setHidden(true)}
			className="fixed top-40 left-6 z-50 m-0 max-h-[calc(100dvh-11.5rem)] w-[40rem] max-w-[calc(100vw-3rem)] overflow-auto rounded-3xl border-none p-6 text-foreground shadow-xl"
		>
			<div className="grid grid-cols-[1fr_auto] items-center gap-6">
				<header className="col-span-2 flex items-center gap-4">
					<Text.H4 className="flex-1">Development</Text.H4>
					<TonalChip size="lg" onClick={() => setHidden(true)}>
						Hide
					</TonalChip>
					<IconButton aria-label="Close development menu" onClick={() => setEnabled(false)}>
						<X />
					</IconButton>
				</header>
				<label htmlFor="dev-testnets">Enable testnets</label>
				<Switch
					id="dev-testnets"
					checked={enableTestnets}
					onChange={() => setEnableTestnets(!enableTestnets)}
				/>
				<label htmlFor="dev-debug">Debug error boundary (right click to trigger error)</label>
				<Switch
					id="dev-debug"
					checked={debugErrorBoundary}
					onChange={() => setDebugErrorBoundary(!debugErrorBoundary)}
				/>
				<div className="col-span-2 flex items-center justify-between">
					Toasts
					<InsufficientFeeToast />
				</div>
				<div className="col-span-2 flex items-center justify-between">
					EVM
					<SignEvmTransaction />
				</div>
			</div>
		</Surface>
	)
}

export default DevMenu
