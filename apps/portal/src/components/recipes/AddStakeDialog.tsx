import type { ReactNode } from "react"
import { Button } from "@/ui/atoms/Button"
import { Text } from "@/ui/atoms/Text"
import { AlertDialog } from "@/ui/molecules/AlertDialog"
import { TextInput } from "@/ui/molecules/TextInput"

import { StakeTxBreakdown } from "../widgets/staking/subtensor/StakeTxBreakdown"

export type AddStakeFormProps = {
	accountSelector?: ReactNode
	confirmState?: "pending" | "disabled"
	availableToStake: string
	amount: string
	rate?: string
	fiatAmount: string
	newAmount: ReactNode
	newFiatAmount: ReactNode
	onRequestMaxAmount: () => unknown
	onChangeAmount: (amount: string) => unknown
	isError?: boolean
	inputSupportingText?: string
	onConfirm: () => unknown
	approvalNeeded?: boolean
	slippage?: number
	banner?: ReactNode
}

export type AddStakeDialogProps = AddStakeFormProps & {
	message: ReactNode
	open?: boolean
	onDismiss: () => unknown
}

export const AddStakeForm = (props: AddStakeFormProps) => (
	<div>
		{props.accountSelector && <div className="mb-[2.6rem]">{props.accountSelector}</div>}
		<TextInput
			type="number"
			inputMode="decimal"
			min={0}
			step="any"
			isError={props.isError}
			placeholder="0.00"
			leadingLabel="Available to stake"
			trailingLabel={props.availableToStake}
			leadingSupportingText={props.fiatAmount}
			trailingSupportingText={props.confirmState !== "pending" && props.inputSupportingText}
			trailingIcon={
				<TextInput.LabelButton onClick={props.onRequestMaxAmount}>Max</TextInput.LabelButton>
			}
			value={props.amount}
			onChange={(event) => props.onChangeAmount(event.target.value)}
			className="text-[3rem]"
		/>
		<div className="mt-[1.6rem] flex items-center justify-between">
			<Text.Body alpha="high">New staked total</Text.Body>
			<div className="flex flex-col items-end">
				<Text.Body as="div" alpha="high">
					{props.newAmount}
				</Text.Body>
				<Text.Body as="div">{props.newFiatAmount}</Text.Body>
			</div>
		</div>

		{props.slippage !== undefined && (
			<div className="mt-[1rem]">
				<StakeTxBreakdown />
			</div>
		)}
		{props.rate && (
			<div className="mt-[1.6rem] flex items-center justify-between">
				<Text.Body alpha="high">Rate</Text.Body>
				<Text.Body as="div" alpha="high">
					{props.rate}
				</Text.Body>
			</div>
		)}
		<Button
			onClick={props.onConfirm}
			disabled={props.confirmState === "disabled"}
			loading={props.confirmState === "pending"}
			className="mt-[4.6rem] w-full"
		>
			{props.approvalNeeded ? "Approve Spend" : "Stake"}
		</Button>
	</div>
)

export const AddStakeDialog = (props: AddStakeDialogProps) => (
	<AlertDialog
		open={props.open}
		title="Stake"
		targetWidth="44rem"
		content={
			<>
				{props.banner}
				<Text.Body as="p" className="mb-[2.6rem]">
					{props.message}
				</Text.Body>
				<AddStakeForm {...props} />
			</>
		}
		onRequestDismiss={props.onDismiss}
	/>
)

export type NominationPoolsAddStakeDialogProps = Omit<AddStakeDialogProps, "message" | "rate">

export const NominationPoolsAddStakeDialog = (props: NominationPoolsAddStakeDialogProps) => (
	<AddStakeDialog
		{...props}
		message="Increase your stake below. Talisman will automatically stake this in the same nomination pool."
	/>
)

export type DappStakingAddStakeDialogProps = Omit<AddStakeDialogProps, "message">

export const DappStakingAddStakeDialog = (props: DappStakingAddStakeDialogProps) => (
	<AddStakeDialog
		{...props}
		message="Increase your stake below. Talisman will automatically stake this towards your chosen DApp."
	/>
)
