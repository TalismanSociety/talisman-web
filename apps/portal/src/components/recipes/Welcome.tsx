import type { ReactNode } from "react"
import type { ButtonProps } from "@/ui/atoms/Button"
import { Button } from "@/ui/atoms/Button"
import { Clickable } from "@/ui/atoms/Clickable"
import { Hr } from "@/ui/atoms/Hr"
import { Identicon } from "@/ui/atoms/Identicon"
import { useSurfaceColor } from "@/ui/atoms/Surface"
import { Text } from "@/ui/atoms/Text"
import { ListItem } from "@/ui/molecules/ListItem"
import type { TextInputProps } from "@/ui/molecules/TextInput"
import { TextInput } from "@/ui/molecules/TextInput"
import { cn } from "@/util/cn"
import { truncateAddress } from "@/util/truncateAddress"

export type WelcomeProps = {
	className?: string
	walletButton: ReactNode
	addressInput: ReactNode
	addressInputConfirmButton: ReactNode
	popularAccounts: ReactNode
}

const WalletButton = <T extends "a" | "button">({
	...props
}: Omit<ButtonProps<T>, "variant" | "children">) => (
	<Button {...props} className={cn("px-[5.6rem] py-[2rem]", props.className)}>
		Connect wallet
	</Button>
)

const AddressInput = (props: Omit<TextInputProps, "placeholder" | "width" | "noLabel">) => (
	<TextInput
		{...props}
		placeholder="Enter any address"
		width="100%"
		className={cn("text-[1.6rem]", props.className)}
	/>
)

const AddressInputConfirmButton = (props: Omit<ButtonProps, "variant" | "children">) => (
	<Button {...props} variant="outlined" className={cn("flex-0 px-[5.4rem]", props.className)}>
		Search
	</Button>
)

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

export const Welcome = Object.assign(
	(props: WelcomeProps) => (
		<section className={cn("max-w-[727px]", props.className)}>
			<section className="flex flex-col items-center">
				<Text.H1 className="mb-[2.4rem] text-center text-[3.6rem] lg:text-[4.6rem]">
					Welcome to the
					<br />
					<span className="whitespace-nowrap">Talisman Portal</span>
				</Text.H1>
				{props.walletButton}
			</section>
			<Hr className="mx-0 my-[4.8rem]" />
			<div className="px-[2.4rem] py-0">
				<section>
					<Text.Body as="h2" className="mb-[2.4rem] text-center">
						Or lookup any wallet address
					</Text.Body>
					<form
						onSubmit={(event) => event.preventDefault()}
						className="flex flex-col gap-[1.6rem] lg:flex-row lg:items-stretch lg:justify-between"
					>
						<div className="flex-1">{props.addressInput}</div>
						{props.addressInputConfirmButton}
					</form>
				</section>
				<section className="mt-[4.8rem]">
					<Text.Body as="h2" className="mb-[2.4rem] text-center">
						Popular accounts
					</Text.Body>
					<div className="grid grid-cols-1 gap-x-[2.4rem] gap-y-[1.6rem] min-[562px]:grid-cols-2 lg:grid-cols-3">
						{props.popularAccounts}
					</div>
				</section>
			</div>
		</section>
	),
	{ WalletButton, AddressInput, AddressInputConfirmButton, PopularAccount }
)
