import { StakeStatusIndicator } from "@/components/recipes/StakeStatusIndicator"
import { TonalButton } from "@/ui/atoms/Button"
import { Surface } from "@/ui/atoms/Surface"
import { Text } from "@/ui/atoms/Text"
import { Tooltip } from "@/ui/atoms/Tooltip"
import { useTheme } from "@/ui/theme"

type ErrorBoundaryFallbackProps = {
	symbol: string
	logo?: string
	provider: string
	list?: "stakes" | "positions"
}

export default function ErrorBoundaryFallback({
	symbol,
	logo,
	provider,
}: ErrorBoundaryFallbackProps) {
	const theme = useTheme()
	return (
		<div className="@container">
			<Surface className="flex items-center justify-between rounded-[0.8rem] p-[1.6rem]">
				<div className="flex items-center gap-[0.6rem]">
					<img src={logo} className="size-[2em] rounded-[50%]" />
					<div>
						<Text.Body as="div" alpha="high">
							{symbol}
						</Text.Body>
						<Text.BodySmall as="div">{provider}</Text.BodySmall>
					</div>
				</div>

				<div className="ml-auto">
					<Tooltip content="Error loading staking provider data">
						<TonalButton
							leadingIcon={<StakeStatusIndicator status={"not_nominating"} />}
							className="w-full"
							style={{
								backgroundColor: `color-mix(in srgb, ${theme.color.error}, transparent 95%)`,
								color: theme.color.error,
							}}
						>
							Loading Error
						</TonalButton>
					</Tooltip>
				</div>
			</Surface>
		</div>
	)
}
