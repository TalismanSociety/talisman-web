import type { ReactNode } from "react"
import { AccountIcon } from "@/components/molecules/AccountIcon"
import type { Account } from "@/domains/accounts/accounts"
import { ChevronDown, Users } from "@/icons"
import { IconButton } from "@/ui/atoms/IconButton"
import { Surface, useSurfaceColor } from "@/ui/atoms/Surface"
import { Text } from "@/ui/atoms/Text"
import { useTheme } from "@/ui/theme"
import { truncateAddress } from "@/util/truncateAddress"

export type AccountValueInfoProps = {
	account?: Account
	balance: ReactNode
}

export const AccountValueInfo = ({ account, balance }: AccountValueInfoProps) => {
	const theme = useTheme()
	const surfaceColor = useSurfaceColor()
	return (
		<Surface className="flex w-fit cursor-pointer flex-row rounded-[1.2rem] px-[2.4rem] py-[1.6rem] [&:not(:hover)]:bg-transparent">
			{account === undefined ? (
				<IconButton size="6.4rem" containerColor={surfaceColor} contentColor={theme.color.primary}>
					<Users />
				</IconButton>
			) : (
				<AccountIcon
					account={account}
					size="6.4rem"
					className="flex items-center justify-center rounded-[50%] bg-[#383838] text-[color:var(--color-primary)]"
				/>
			)}
			<section className="ml-[1.25rem] flex flex-col items-start justify-evenly">
				<div className="flex w-full items-center justify-between gap-[0.8rem]">
					<Text.Body className="text-[1em]">
						{account === undefined
							? "My accounts"
							: (account.name ?? truncateAddress(account.address))}
					</Text.Body>
					<ChevronDown />
				</div>
				<Text.H3 className="m-0 text-[1.5em] min-[42rem]:text-[2em]">{balance}</Text.H3>
			</section>
		</Surface>
	)
}
