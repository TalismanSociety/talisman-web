import type { ReactNode } from "react"
import { useState, useTransition } from "react"
import { useNativeTokenAmount } from "@/domains/chains/chains"
import type { SmartContract } from "@/domains/chains/portal-runtime"
import { useRegisteredDapps } from "@/domains/staking/dappStaking/dapps"
import type { Stake } from "@/domains/staking/dappStaking/hooks/useStake"
import { CircularProgressIndicator } from "@/ui/atoms/CircularProgressIndicator"
import { Clickable } from "@/ui/atoms/Clickable"
import { Surface } from "@/ui/atoms/Surface"
import { Text } from "@/ui/atoms/Text"
import { AlertDialog } from "@/ui/molecules/AlertDialog"
import { truncateAddress } from "@/util/truncateAddress"

type DappPickerDialogProps = {
	title: ReactNode
	stake: Stake
	onSelect: (dapp: SmartContract) => void
	onRequestDismiss: () => void
}

const DappPickerDialog = (props: DappPickerDialogProps) => {
	const tokenAmount = useNativeTokenAmount()
	const registeredDapps = useRegisteredDapps()

	const [dappInTransition, setDappInTransition] = useState<SmartContract>()
	const [inTransition, startTransition] = useTransition()

	const selectDapp = (dapp: SmartContract) => {
		setDappInTransition(dapp)
		startTransition(() => props.onSelect(dapp))
	}

	return (
		<AlertDialog title={props.title} onRequestDismiss={props.onRequestDismiss} targetWidth="45rem">
			<div className="flex flex-col gap-[0.8rem]">
				{props.stake.dapps.map(([dapp, info]) => {
					const total = tokenAmount.fromPlanck(info.staked.voting + info.staked.build_and_earn)

					const address = dapp.value

					const registeredDapp = registeredDapps.find(
						(x) => x.address.toLowerCase() === address.toLowerCase()
					)

					return (
						<Clickable.WithFeedback
							key={`${dapp.type}:${dapp.value}`}
							onClick={() => selectDapp(dapp)}
						>
							<Surface className="flex items-center justify-between rounded-[1.6rem] px-[1.6rem] py-[1rem]">
								<div className="flex items-center gap-[1.2rem]">
									{inTransition && dappInTransition === dapp ? (
										<CircularProgressIndicator size="4rem" />
									) : (
										<img
											src={registeredDapp?.iconUrl}
											className="aspect-square w-[4rem] rounded-[2rem]"
										/>
									)}
									<Text.BodyLarge as="div" alpha="high" className="font-bold">
										{registeredDapp?.name ?? truncateAddress(address)}{" "}
									</Text.BodyLarge>
								</div>
								<div>
									<Text.Body as="div" alpha="high">
										{total.decimalAmount?.toLocaleString()}
									</Text.Body>
									<Text.BodySmall as="div">{total.localizedFiatAmount}</Text.BodySmall>
								</div>
							</Surface>
						</Clickable.WithFeedback>
					)
				})}
			</div>
		</AlertDialog>
	)
}

export default DappPickerDialog
