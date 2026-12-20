import { useEffect } from "react"
import { useConnection, useSwitchChain } from "wagmi"
import type { LidoSuite } from "@/domains/staking/lido/types"
import { Zap } from "@/icons"
import { SideSheet } from "@/ui/molecules/SideSheet"

type LidoWidgetSideSheetProps = {
	url: string
	lidoSuite: LidoSuite
	onRequestDismiss: () => unknown
}

const LidoWidgetSideSheet = (props: LidoWidgetSideSheetProps) => {
	const { chain } = useConnection()
	const { mutate: switchChain } = useSwitchChain()

	useEffect(() => {
		if (chain?.id !== props.lidoSuite.chain.id) {
			switchChain({ chainId: props.lidoSuite.chain.id })
		}
	}, [chain?.id, props.lidoSuite.chain.id, switchChain])

	return (
		<SideSheet
			title={
				<div className="flex items-center gap-2">
					<Zap />
					Stake
				</div>
			}
			onRequestDismiss={props.onRequestDismiss}
			className="flex flex-col"
			contentContainerClassName="flex-1 p-0!"
		>
			<iframe src={props.url} className="h-full w-full flex-1 border-none md:w-[55rem]" />
		</SideSheet>
	)
}

export default LidoWidgetSideSheet
