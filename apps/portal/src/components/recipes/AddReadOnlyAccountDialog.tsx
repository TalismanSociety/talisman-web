import type { ReactNode } from "react"
import Loader from "@/assets/icons/loader.svg?react"
import { Button } from "@/ui/atoms/Button"
import { Clickable } from "@/ui/atoms/Clickable"
import { Hr } from "@/ui/atoms/Hr"
import { Identicon } from "@/ui/atoms/Identicon"
import { useSurfaceColor } from "@/ui/atoms/Surface"
import { AlertDialog } from "@/ui/molecules/AlertDialog"
import { ListItem } from "@/ui/molecules/ListItem"
import { TextInput } from "@/ui/molecules/TextInput"
import { useTheme } from "@/ui/theme"
import { isNilOrWhitespace } from "@/util/nil"
import { truncateAddress } from "@/util/truncateAddress"

export type AddReadOnlyAccountDialogProps = {
	open?: boolean
	onRequestDismiss: () => unknown
	address: string
	onChangeAddress: (address: string) => unknown
	addressLoading?: boolean
	addressError?: string
	name: string
	onChangeName: (name: string) => unknown
	onConfirm: () => unknown
	confirmState?: "disabled"
	resultingAddress?: string
	popularAccounts?: ReactNode
}

const PopularAccount = (props: {
	address: string
	name: string
	description?: string
	onClick?: () => unknown
}) => (
	<Clickable.WithFeedback onClick={props.onClick}>
		<ListItem
			leadingContent={<Identicon value={props.address} size="3.2rem" />}
			headlineContent={props.name}
			supportingContent={props.description ?? truncateAddress(props.address)}
			className="rounded-[1.2rem]"
			style={{ backgroundColor: useSurfaceColor() }}
		/>
	</Clickable.WithFeedback>
)

export const AddReadOnlyAccountDialog = Object.assign(
	(props: AddReadOnlyAccountDialogProps) => {
		const theme = useTheme()
		return (
			<AlertDialog
				open={props.open}
				onRequestDismiss={props.onRequestDismiss}
				title="Add watched account"
				content={
					<form onSubmit={(event) => event.preventDefault()} className="flex flex-col gap-[0.8rem]">
						<TextInput
							value={props.name}
							onChange={(event) => props.onChangeName(event.target.value)}
							leadingLabel="Name"
							placeholder="Add a name"
						/>
						<TextInput
							value={props.address}
							onChange={(event) => props.onChangeAddress(event.target.value)}
							leadingLabel="Address"
							placeholder="Enter wallet address"
							trailingSupportingText={props.addressError}
							trailingIcon={props.addressLoading ? <Loader /> : null}
							isError={props.addressError !== undefined}
						/>
						{props.resultingAddress && (
							<ListItem
								leadingContent={<Identicon value={props.resultingAddress} size="4rem" />}
								headlineContent={isNilOrWhitespace(props.name) ? undefined : props.name}
								supportingContent={truncateAddress(props.resultingAddress)}
								className="mt-[0.8rem] rounded-[0.8rem] border-2 border-solid"
								style={{ borderColor: theme.color.outlineVariant }}
							/>
						)}
						<Button
							onClick={props.onConfirm}
							disabled={props.confirmState === "disabled"}
							className="mt-[2.4rem] w-full"
						>
							Add
						</Button>
						<Hr className="my-[3.2rem]">Or add one of the popular accounts</Hr>
						<div className="grid grid-cols-1 gap-[1.6rem] min-[562px]:grid-cols-2 lg:grid-cols-3">
							{props.popularAccounts}
						</div>
					</form>
				}
			/>
		)
	},
	{ PopularAccount }
)
