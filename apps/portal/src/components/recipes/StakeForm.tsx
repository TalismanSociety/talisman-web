import { LayoutGroup, motion } from "motion/react"
import type { ReactNode } from "react"
import { createContext, useContext, useId, useState } from "react"
import type { PoolClaimPermission } from "@/components/recipes/PoolClaimPermissionForm"
import { StakeFormSkeleton } from "@/components/recipes/StakeForm.skeleton"
import type { StakeStatus } from "@/components/recipes/StakeStatusIndicator"
import { StakeStatusIndicator } from "@/components/recipes/StakeStatusIndicator"
import { ChevronRight, Clock, Info, Settings } from "@/icons"
import type { ButtonProps } from "@/ui/atoms/Button"
import { Button } from "@/ui/atoms/Button"
import type { ChipProps } from "@/ui/atoms/Chip"
import { SurfaceChip, TonalChip } from "@/ui/atoms/Chip"
import { Hr } from "@/ui/atoms/Hr"
import { Surface, useSurfaceColor } from "@/ui/atoms/Surface"
import { Text } from "@/ui/atoms/Text"
import { Tooltip } from "@/ui/atoms/Tooltip"
import { DescriptionList } from "@/ui/molecules/DescriptionList"
import { TextInput } from "@/ui/molecules/TextInput"
import { cn } from "@/util/cn"
import { isNilOrWhitespace } from "@/util/nil"

const AssetSelectorContext = createContext<ReactNode>(null)

type AmountInputProps = {
	amount: string
	onChangeAmount: (amount: string) => unknown
	onRequestMaxAmount: () => unknown
	fiatAmount: ReactNode
	availableToStake: ReactNode
	error?: string
	isLoading: boolean
}

const AmountInput = (props: AmountInputProps) => (
	<TextInput
		type="number"
		inputMode="decimal"
		placeholder="0.00"
		value={props.amount}
		onChange={(event) => props.onChangeAmount(event.target.value)}
		trailingIcon={useContext(AssetSelectorContext)}
		leadingLabel="Available to stake"
		trailingLabel={props.availableToStake}
		leadingSupportingText={
			isNilOrWhitespace(props.error) || props.isLoading ? (
				props.fiatAmount
			) : (
				<TextInput.ErrorLabel>{props.error}</TextInput.ErrorLabel>
			)
		}
		trailingSupportingText={<SurfaceChip onClick={props.onRequestMaxAmount}>Max</SurfaceChip>}
		className="text-[3rem]"
	/>
)

type PoolInfoProps = {
	name: ReactNode
	status: StakeStatus
	totalStaked: ReactNode
	memberCount: ReactNode
	onRequestPoolChange: () => unknown
	noPoolsAvailable?: boolean
	chain: ReactNode
}

const PoolInfo = (props: PoolInfoProps) => {
	const [expanded, setExpanded] = useState(false)
	const surfaceColor = useSurfaceColor()

	return (
		<motion.div
			animate={String(expanded)}
			initial="false"
			variants={{
				true: { backgroundColor: surfaceColor },
				false: { backgroundColor: "transparent" },
			}}
			whileHover={{ backgroundColor: surfaceColor }}
			className="rounded-[0.8rem] p-[0.8rem]"
		>
			<div
				role="button"
				aria-label="Show pool detail"
				onClick={props.noPoolsAvailable ? undefined : () => setExpanded((x) => !x)}
				className={cn(
					"flex items-center justify-between",
					!props.noPoolsAvailable && "cursor-pointer"
				)}
			>
				<div className="flex items-center gap-[0.8rem]">
					<StakeStatusIndicator status={props.status} />
					<Text.Body
						alpha={expanded ? "high" : "medium"}
						className="text-[1.4rem] md:max-w-[31rem] md:truncate"
					>
						{props.noPoolsAvailable ? "No pools available" : props.name}
					</Text.Body>
				</div>
				{props.noPoolsAvailable ? (
					<Info size="1.4rem" />
				) : (
					<motion.div
						animate={String(expanded)}
						variants={{ true: { transform: "rotate(90deg)" }, false: {} }}
					>
						<ChevronRight />
					</motion.div>
				)}
			</div>
			<motion.div
				variants={{ true: { opacity: 1, height: "auto" }, false: { opacity: 0, height: 0 } }}
				className="overflow-hidden"
			>
				<dl className="[&>div]:flex [&_dd]:ml-[1.6rem]">
					<div>
						<Text.Body as="dt">Total Staked</Text.Body>
						<Text.Body as="dd" alpha="high">
							{props.totalStaked}
						</Text.Body>
					</div>
					<div>
						<Text.Body as="dt">Members</Text.Body>
						<Text.Body as="dd" alpha="high">
							{props.memberCount}
						</Text.Body>
					</div>
				</dl>
				<Text.Body as="p" role="button">
					{props.chain !== "polkadot"
						? `We recommend joining the Talisman Pool, which curates a selection of high quality validators.`
						: `Talisman automatically finds you the best available nomination pool.`}
				</Text.Body>
				<Text.Body
					as="div"
					role="button"
					alpha="high"
					className="mb-[0.8rem] cursor-pointer underline"
					onClick={props.onRequestPoolChange}
				>
					Pick a different pool
				</Text.Body>
			</motion.div>
		</motion.div>
	)
}

type ClaimPermissionProps = {
	permission: PoolClaimPermission
	onChangeRequest: () => unknown
}

const ClaimPermission = (props: ClaimPermissionProps) => (
	<Surface className="flex items-center justify-between rounded-[0.8rem] px-[1.6rem] py-[0.8rem]">
		<Text.Body as="div">
			Claim permission:{" "}
			<TonalChip size="sm" contentColor={props.permission === undefined ? "#F48F45" : "#38D448"}>
				{(() => {
					switch (props.permission) {
						case undefined:
							return "None"
						case "compound":
							return "Compound"
						case "withdraw":
							return "Withdraw"
						case "all":
							return "All"
					}
				})()}
			</TonalChip>
		</Text.Body>
		<SurfaceChip
			contentAlpha="high"
			size="lg"
			leadingContent={<Settings />}
			className="px-[0.8rem] py-[0.6rem]"
			onClick={props.onChangeRequest}
		>
			Manage
		</SurfaceChip>
	</Surface>
)

type EstimatedYieldProps = {
	amount: ReactNode
	fiatAmount: ReactNode
}

const EstimatedYield = (props: EstimatedYieldProps) => (
	<DescriptionList className="my-[1.6rem]">
		<DescriptionList.Description>
			<DescriptionList.Term>Estimated earnings</DescriptionList.Term>
			<DescriptionList.Details className="break-all">
				<Text.Body alpha="high">{props.amount}</Text.Body>
				<Text.Body>{props.fiatAmount}</Text.Body>
			</DescriptionList.Details>
		</DescriptionList.Description>
	</DescriptionList>
)

type ExistingPoolProps = {
	name: ReactNode
	status: StakeStatus
	amount: ReactNode
	fiatAmount: ReactNode
	rewards: ReactNode
	rewardsFiatAmount: ReactNode
	claimChip: ReactNode
	unlocks?: Array<{ amount: ReactNode; eta: ReactNode }>
	unlocking?: ReactNode
	unlockingFiatAmount?: ReactNode
	withdrawable?: ReactNode
	withdrawableFiatAmount?: ReactNode
	withdrawChip: ReactNode
	claimPermission: ReactNode
	addButton: ReactNode
	unstakeButton: ReactNode
	readonly?: boolean
}

const ExistingPool = Object.assign(
	(props: ExistingPoolProps) => (
		<div>
			<DescriptionList>
				<DescriptionList.Description className="items-center">
					<DescriptionList.Term>Asset</DescriptionList.Term>
					<DescriptionList.Details>{useContext(AssetSelectorContext)}</DescriptionList.Details>
				</DescriptionList.Description>
				<DescriptionList.Description>
					<div className="flex items-center justify-center gap-[0.8rem]">
						<DescriptionList.Term>Pool</DescriptionList.Term>
						<StakeStatusIndicator status={props.status} />
					</div>
					<DescriptionList.Details>
						<Text.Body className="text-[1.4rem]">{props.name}</Text.Body>
					</DescriptionList.Details>
				</DescriptionList.Description>
				<DescriptionList.Description>
					<DescriptionList.Term>Staking</DescriptionList.Term>
					<DescriptionList.Details>
						<Text.Body as="div" alpha="high">
							{props.amount}
						</Text.Body>
						<Text.Body as="div">{props.fiatAmount}</Text.Body>
					</DescriptionList.Details>
				</DescriptionList.Description>
				<DescriptionList.Description>
					<DescriptionList.Term>Rewards</DescriptionList.Term>
					<DescriptionList.Details>
						<Text.Body as="div" alpha="high" className="flex items-center gap-[0.5em]">
							{props.claimChip}
							{props.rewards}
						</Text.Body>
						<Text.Body as="div">{props.rewardsFiatAmount}</Text.Body>
					</DescriptionList.Details>
				</DescriptionList.Description>
				{props.unlocking && (
					<DescriptionList.Description>
						<DescriptionList.Term>Unstaking</DescriptionList.Term>
						<DescriptionList.Details>
							<Tooltip
								placement="bottom"
								content={
									<div>
										{props.unlocks?.map((x, index, array) => (
											<>
												<Text.Body as="div" alpha="high">
													{x.amount}
												</Text.Body>
												<Text.Body as="div">{x.eta}</Text.Body>
												{index < array.length - 1 && <Hr />}
											</>
										))}
									</div>
								}
							>
								<div className="flex items-center gap-[0.5em]">
									<Clock size="1em" />
									<Text.Body as="div" alpha="high">
										{props.unlocking}
									</Text.Body>
								</div>
							</Tooltip>
							<Text.Body as="div">{props.unlockingFiatAmount}</Text.Body>
						</DescriptionList.Details>
					</DescriptionList.Description>
				)}
				{props.withdrawable && (
					<DescriptionList.Description>
						<DescriptionList.Term>Withdrawable</DescriptionList.Term>
						<DescriptionList.Details>
							<Text.Body as="div" alpha="high" className="flex items-center gap-[0.5em]">
								{props.withdrawChip} {props.withdrawable}
							</Text.Body>
							<Text.Body as="div">{props.withdrawableFiatAmount}</Text.Body>
						</DescriptionList.Details>
					</DescriptionList.Description>
				)}
			</DescriptionList>
			{props.claimPermission && <div className="mb-[1.6rem]">{props.claimPermission}</div>}
			{!props.readonly && (
				<div className="flex gap-[0.8rem]">
					{props.addButton}
					{props.unstakeButton}
				</div>
			)}
		</div>
	),
	{
		ClaimChip: (props: ChipProps) => <TonalChip {...props}>Claim</TonalChip>,
		WithdrawChip: (props: ChipProps) => <SurfaceChip {...props}>Withdraw</SurfaceChip>,
		AddButton: (props: ButtonProps) => (
			<Button variant="outlined" {...props} className={cn("flex-1", props.className)}>
				Add
			</Button>
		),
		UnstakeButton: (props: ButtonProps) => (
			<Button variant="outlined" {...props} className={cn("flex-1", props.className)}>
				Unstake
			</Button>
		),
	}
)

export type StakeFormProps = {
	assetSelector: ReactNode
	accountSelector: ReactNode
	amountInput: ReactNode
	poolInfo: ReactNode
	estimatedYield: ReactNode
	claimPermission: ReactNode
	commissionFee: ReactNode
	stakeButton: ReactNode
	existingPool: ReactNode
}

export const StakeForm = Object.assign(
	(props: StakeFormProps) => {
		const id = useId()

		return (
			<LayoutGroup id={id}>
				<AssetSelectorContext.Provider
					value={<motion.div layoutId="asset-selector">{props.assetSelector}</motion.div>}
				>
					<Surface className="flex flex-col gap-[1.6rem] rounded-[1.6rem] p-[1.6rem]">
						{props.accountSelector}
						{props.existingPool ? (
							props.existingPool
						) : (
							<>
								{props.amountInput}
								{props.poolInfo}
								{props.estimatedYield}
								{props.commissionFee}
								{props.claimPermission}
								{props.stakeButton}
							</>
						)}
					</Surface>
				</AssetSelectorContext.Provider>
			</LayoutGroup>
		)
	},
	{
		AmountInput,
		PoolInfo,
		EstimatedYield,
		StakeButton: (props: ButtonProps) => (
			<Button {...props} className={cn("w-full", props.className)}>
				Stake
			</Button>
		),
		ExistingPool,
		ClaimPermission,
		Skeleton: StakeFormSkeleton,
	}
)
