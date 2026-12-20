import clsx from "clsx"
import type { ReactNode } from "react"
import { Suspense } from "react"
import { useSearchParams } from "@/hooks/useSearchParams"
import { Zap } from "@/icons"
import type { ButtonProps } from "@/ui/atoms/Button"
import { Button } from "@/ui/atoms/Button"
import { CircularProgressIndicator } from "@/ui/atoms/CircularProgressIndicator"
import { Surface } from "@/ui/atoms/Surface"
import { Text } from "@/ui/atoms/Text"
import { DescriptionList } from "@/ui/molecules/DescriptionList"
import { ListItem } from "@/ui/molecules/ListItem"
import { Select } from "@/ui/molecules/Select"
import type { SideSheetProps } from "@/ui/molecules/SideSheet"
import { SideSheet } from "@/ui/molecules/SideSheet"
import { TextInput } from "@/ui/molecules/TextInput"
import { useTheme } from "@/ui/theme"
import { cn } from "@/util/cn"
import { Maybe } from "@/util/monads"

import { BannerWarningBittensorStaking } from "./BannerWarningBittensorStaking"
import { StakeTxBreakdown } from "./StakeTxBreakdown"

type AmountInputProps =
	| {
			disabled?: false
			amount: string
			onChangeAmount: (amount: string) => unknown
			onRequestMaxAmount: () => unknown
			assetSelector: ReactNode
			fiatAmount: ReactNode
			availableToStake: ReactNode
			error?: string
			isLoading: boolean
	  }
	| {
			disabled: true
			assetSelector: ReactNode
	  }

const AmountInput = (props: AmountInputProps) => {
	const theme = useTheme()
	return (
		<TextInput
			disabled={props.disabled}
			type="number"
			inputMode="decimal"
			placeholder="0.00"
			value={props.disabled ? undefined : props.amount}
			onChangeText={props.disabled ? undefined : props.onChangeAmount}
			leadingLabel="Available to stake"
			trailingLabel={props.disabled ? "..." : props.availableToStake}
			trailingIcon={props.assetSelector}
			leadingSupportingText={
				props.disabled
					? ""
					: Maybe.of(props.isLoading ? undefined : props.error).mapOr(props.fiatAmount, (x) => (
							<TextInput.ErrorLabel>{x}</TextInput.ErrorLabel>
						))
			}
			trailingSupportingText={
				<Button
					disabled={props.disabled}
					variant="surface"
					className="px-[0.8rem] py-[0.3rem]"
					style={{ fontSize: theme.typography.bodySmall.fontSize }}
					onClick={props.disabled ? undefined : props.onRequestMaxAmount}
				>
					Max
				</Button>
			}
			className="text-[3rem]"
		/>
	)
}

export type SubtensorStakingFormProps = {
	accountSelector: ReactNode
	amountInput: ReactNode
	selectionInProgress?: boolean
	subnetSelectionInProgress?: boolean
	selectedName?: string
	selectedSubnetName?: string
	estimatedRewards: ReactNode
	currentStakedBalance?: ReactNode
	stakeButton: ReactNode
	isSelectSubnetDisabled: boolean
	onRequestChange: () => void
	onSelectSubnet: () => void
}

export const SubtensorStakingForm = (props: SubtensorStakingFormProps) => {
	const [searchParams] = useSearchParams()
	const hasDTaoStaking = searchParams.get("hasDTaoStaking") === "true"
	const netuidParam = searchParams.get("netuid")

	const isValidatorSelectDisabled = hasDTaoStaking && !netuidParam

	return (
		<Surface className="flex w-auto flex-col gap-[1.6rem] rounded-[1.6rem] p-[1.6rem]">
			{props.accountSelector}
			{props.amountInput}

			{hasDTaoStaking && (
				<div
					className={props.isSelectSubnetDisabled ? "cursor-not-allowed" : "cursor-pointer"}
					onClick={props.onSelectSubnet}
				>
					<label className="pointer-events-none">
						<Text.BodySmall as="div" className="mb-[0.8rem]!">
							Select Subnet
						</Text.BodySmall>
						<Select
							loading={props.subnetSelectionInProgress}
							placeholder={
								<ListItem headlineContent="Select a subnet" className="p-[0.8rem] pl-0" />
							}
							renderSelected={() =>
								props.selectedSubnetName === undefined ? undefined : (
									<ListItem
										headlineContent={props.selectedSubnetName}
										className="p-[0.8rem] pl-0"
									/>
								)
							}
							className="w-full"
						/>
					</label>
				</div>
			)}
			<div
				className={cn(isValidatorSelectDisabled ? "cursor-not-allowed" : "cursor-pointer")}
				onClick={isValidatorSelectDisabled ? () => null : props.onRequestChange}
			>
				<label className="pointer-events-none">
					<Text.BodySmall as="div" className="mb-[0.8rem]!">
						Select Validator
					</Text.BodySmall>
					<Select
						loading={props.selectionInProgress}
						isDisabled
						placeholder={
							<ListItem headlineContent="Select a validator" className="p-[0.8rem] pl-0" />
						}
						renderSelected={() =>
							props.selectedName === undefined ? undefined : (
								<ListItem headlineContent={props.selectedName} className="p-[0.8rem] pl-0" />
							)
						}
						className="w-full"
					/>
				</label>
			</div>
			<div
				className={clsx({
					"mb-[1.6rem] mt-[1.6rem]": props.currentStakedBalance !== undefined || !hasDTaoStaking,
				})}
			>
				<DescriptionList>
					{props.currentStakedBalance !== undefined && (
						<DescriptionList.Description>
							<DescriptionList.Term>Already staked</DescriptionList.Term>
							<DescriptionList.Details>
								<Text className="text-[#38D448]">{props.currentStakedBalance}</Text>
							</DescriptionList.Details>
						</DescriptionList.Description>
					)}
					{!hasDTaoStaking && (
						<DescriptionList.Description>
							<DescriptionList.Term>Estimated earning</DescriptionList.Term>
							<DescriptionList.Details className="break-all">
								{props.estimatedRewards}
							</DescriptionList.Details>
						</DescriptionList.Description>
					)}
				</DescriptionList>
			</div>
			{props.stakeButton}
			{hasDTaoStaking && <StakeTxBreakdown />}
		</Surface>
	)
}
SubtensorStakingForm.AmountInput = AmountInput
SubtensorStakingForm.StakeButton = (props: Omit<ButtonProps, "children">) => (
	<Button {...props} className={cn("mt-[1.6rem] w-auto", props.className)}>
		Stake
	</Button>
)

export type SubtensorStakingSideSheetProps = Omit<SideSheetProps, "title"> & {
	chainName: ReactNode
	minimumStake: ReactNode
}
export const SubtensorStakingSideSheet = ({
	children,
	minimumStake,
	...props
}: SubtensorStakingSideSheetProps) => {
	const [searchParams] = useSearchParams()
	const hasDTaoStaking = searchParams.get("hasDTaoStaking") === "true"

	return (
		<SideSheet
			{...props}
			title={
				<div className="flex items-center gap-2">
					<Zap />
					Stake
				</div>
			}
			subtitle="Bittensor staking"
		>
			<div className="md:min-w-[42rem]">
				<BannerWarningBittensorStaking classNames="my-4" />
				{children}
				<div
					className={cn("mt-[2rem] flex flex-col gap-[1rem]", { "mt-[6.4rem]": !hasDTaoStaking })}
				>
					<Text.Body as="p">Bittensor automatically reinvests your staking rewards.</Text.Body>
					{hasDTaoStaking && (
						<Text.Body as="p">
							Note that Dynamic TAO Subnet staking has more variable rewards than the Legacy TAO
							Staking.{" "}
							<Text.Body.A href="https://taostats.io/subnets" target="_blank">
								Learn more
							</Text.Body.A>
						</Text.Body>
					)}

					<Text.Body as="p">
						The <Text.Body alpha="high">minimum amount</Text.Body> required to stake is{" "}
						<Suspense fallback={<CircularProgressIndicator size="1em" />}>
							<Text.Body alpha="high">{minimumStake}</Text.Body>
						</Suspense>
						.
					</Text.Body>
				</div>
			</div>
		</SideSheet>
	)
}
