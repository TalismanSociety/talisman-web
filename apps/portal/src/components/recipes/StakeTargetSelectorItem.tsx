import type { CSSProperties, ReactNode } from "react"
import Logo from "@/assets/logo.svg?react"
import { ExternalLink, User } from "@/icons"
import { Button } from "@/ui/atoms/Button"
import { useSurfaceColor, useSurfaceColorAtElevation } from "@/ui/atoms/Surface"
import { Text } from "@/ui/atoms/Text"
import { Tooltip } from "@/ui/atoms/Tooltip"
import { cn } from "@/util/cn"

export type StakeTargetSelectorItemProps = {
	selected?: boolean
	highlighted?: boolean
	name: string
	logo?: string
	detailUrl?: string
	balance: string
	balancePlanck?: bigint
	balanceDescription: string
	commissionFeeDescription?: string
	commissionFee?: string
	estimatedReturn?: number | bigint
	estimatedApr?: string
	estimatedAprDescription?: string
	talismanRecommended: boolean
	talismanRecommendedDescription: string
	rating?: 0 | 1 | 2 | 3
	count: ReactNode
	countDescription: string
	className?: string
	onClick?: () => unknown
}

export const StakeTargetSelectorItem = (props: StakeTargetSelectorItemProps) => {
	const alpha = props.selected || props.highlighted ? "high" : "disabled"
	const surfaceVariant = useSurfaceColorAtElevation((x) => x + 1)

	return (
		<article
			onClick={props.onClick}
			className={cn(
				"cursor-pointer rounded-[0.8rem] border border-solid bg-(color:--item-bg) px-[1.6rem] py-[0.8rem] hover:brightness-[1.8]",
				props.selected || props.highlighted
					? "border-(color:--item-border) brightness-[1.6]"
					: "border-transparent",
				props.className
			)}
			style={{ "--item-bg": useSurfaceColor(), "--item-border": surfaceVariant } as CSSProperties}
		>
			<header className="mb-[0.6rem] flex items-baseline justify-between gap-[1rem]">
				<Tooltip content={props.name}>
					<div className="flex items-baseline gap-[0.8rem] overflow-hidden">
						{props.logo && (
							<img src={props.logo} className="aspect-square w-[1.6rem] rounded-[0.8rem]" />
						)}
						<Text.Body alpha={alpha} className="m-0 flex-1 truncate font-bold">
							{props.name}
						</Text.Body>
					</div>
				</Tooltip>
				{props.detailUrl !== undefined && (
					<Button as="a" variant="noop" href={props.detailUrl} target="_blank">
						<ExternalLink size="1.4rem" />
					</Button>
				)}
			</header>
			<Tooltip content={props.balanceDescription}>
				<Text.Body alpha={alpha}>{props.balance}</Text.Body>
			</Tooltip>
			<Text.Body as="div" alpha={alpha} className="mt-[0.6rem] flex items-center justify-between">
				<div className="flex items-center">
					<div className="flex items-center gap-[0.6rem]">
						<Tooltip content={props.countDescription}>
							{props.count ? (
								<div className="flex items-center gap-[0.4rem]">
									<Text.Body alpha={alpha}>{props.count}</Text.Body>
									<User size="1.4rem" />
								</div>
							) : null}
						</Tooltip>
					</div>
				</div>
				<Tooltip content={props.estimatedAprDescription}>
					{props.estimatedApr ? <div>{props.estimatedApr}</div> : null}
				</Tooltip>
				{props.talismanRecommended && (
					<Tooltip content={props.talismanRecommendedDescription}>
						<Logo className="h-[1em] w-[1em]" />
					</Tooltip>
				)}
			</Text.Body>
			<Tooltip content={<div className="max-w-[276px]">{props.commissionFeeDescription}</div>}>
				{props.commissionFee ? (
					<div className="flex justify-between text-[14px]">
						<div className="flex items-center gap-2">
							<Text.Body alpha={alpha}>Commission fee</Text.Body>
						</div>
						<Text.Body alpha={alpha}>{props.commissionFee}</Text.Body>
					</div>
				) : null}
			</Tooltip>
		</article>
	)
}

export const PoolSelectorItem = (
	props: Omit<
		StakeTargetSelectorItemProps,
		"balanceDescription" | "countDescription" | "talismanRecommendedDescription"
	>
) => (
	<StakeTargetSelectorItem
		{...props}
		balanceDescription="Total staked in this pool"
		countDescription="Number of pool members"
		talismanRecommendedDescription="Talisman top recommended pool"
	/>
)

export const DappSelectorItem = (
	props: Omit<
		StakeTargetSelectorItemProps,
		"balanceDescription" | "countDescription" | "talismanRecommendedDescription"
	>
) => (
	<StakeTargetSelectorItem
		{...props}
		balanceDescription="Total staked with this DApp"
		countDescription="Number of DApp stakers"
		talismanRecommendedDescription="Talisman top recommended DApp"
	/>
)
