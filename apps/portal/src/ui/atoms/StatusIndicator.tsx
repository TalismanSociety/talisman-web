import { cn } from "@/util/cn"

import { useSurfaceColorAtElevation } from "./Surface"
import { Tooltip } from "./Tooltip"

export type StatusIndicatorProps = {
	className?: string
	status?: "success" | "warning" | "error"
	tooltip?: string
}

export const StatusIndicator = (props: StatusIndicatorProps) => {
	const surfaceColor = useSurfaceColorAtElevation((x) => x + 1)
	return (
		<Tooltip content={props.tooltip}>
			<div
				className={cn(
					"inline-block size-[0.8rem] min-w-[0.8rem] rounded-[0.4rem] [transition:0.5s]",
					props.className
				)}
				style={{
					backgroundColor: (() => {
						switch (props.status) {
							case "success":
								return "#38D448"
							case "warning":
								return "#F48F45"
							case "error":
								return "#D22424"
							case undefined:
								return surfaceColor
						}
					})(),
				}}
			/>
		</Tooltip>
	)
}
