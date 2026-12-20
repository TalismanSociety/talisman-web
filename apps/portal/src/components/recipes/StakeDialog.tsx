import type { AnchorHTMLAttributes, DetailedHTMLProps, PropsWithChildren, ReactNode } from "react"
import { Zap } from "@/icons"
import { Text } from "@/ui/atoms/Text"
import type { InfoCardProps } from "@/ui/molecules/InfoCard"
import { InfoCard } from "@/ui/molecules/InfoCard"
import { SideSheet } from "@/ui/molecules/SideSheet"
import { cn } from "@/util/cn"

export type StakeDialogProps = {
	open?: boolean
	onRequestDismiss: () => unknown
	stats: ReactNode
	stakeInput: ReactNode
	learnMoreAnchor: ReactNode
}

const LearnMore = (
	props: DetailedHTMLProps<AnchorHTMLAttributes<HTMLAnchorElement>, HTMLAnchorElement>
) => <Text.Body.A {...props}>Learn more</Text.Body.A>

export const StakeDialog = Object.assign(
	({ stats, stakeInput, learnMoreAnchor, ...props }: StakeDialogProps) => (
		<SideSheet
			{...props}
			title={
				<div className="flex items-center gap-2">
					<Zap />
					Stake
				</div>
			}
			subtitle="Nomination pool staking"
			className="md:min-w-[51.2rem]"
		>
			{stats}
			{stakeInput}
			<Text.Body as="p" className="mt-[4.8rem]">
				Nomination pools allow participants to permissionlessly pool funds together to stake as a
				group. Benefits of contributing your stake to a nomination pool include no staking minimum,
				no need for a stash and controller account, and the selection of validators on your behalf.{" "}
				{learnMoreAnchor}.
			</Text.Body>
		</SideSheet>
	),
	{
		LearnMore,
		Stats: Object.assign(
			(props: PropsWithChildren) => (
				<section {...props} className="mb-[1.6rem] flex items-center gap-[1.6rem]" />
			),
			{
				Item: (props: InfoCardProps) => (
					<InfoCard {...props} className={cn("flex-1", props.className)} />
				),
			}
		),
	}
)
