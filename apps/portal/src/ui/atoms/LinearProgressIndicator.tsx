import { cn } from "@/util/cn"

import { useSurfaceColorAtElevation } from "./Surface"

export type LinearProgressIndicatorProps = {
	className?: string
	value: number
	contentColor?: string
	least?: number
	optimum?: number
}

export const LinearProgressIndicator = (props: LinearProgressIndicatorProps) => {
	return (
		<div
			className={cn("relative h-[0.6rem] rounded-[100dvw] overflow-hidden", props.className)}
			style={{ backgroundColor: useSurfaceColorAtElevation((x) => x + 1) }}
		>
			<div
				className="absolute inset-0 origin-left [transition:ease_1s]"
				style={{
					backgroundColor:
						props.contentColor ??
						(props.value > (props.optimum ?? 0)
							? "#38D448"
							: props.value > (props.least ?? 0)
								? "#F48F45"
								: "#d22424"),
					transform: `scaleX(${props.value})`,
				}}
			/>
		</div>
	)
}
