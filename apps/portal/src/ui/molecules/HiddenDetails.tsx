import type { ReactNode } from "react"
import { cn } from "@/util/cn"

export type HiddenDetailsProps = {
	children: ReactNode
	overlay: ReactNode
	hidden?: boolean
	variant?: "dim"
}

export const HiddenDetails = (props: HiddenDetailsProps) => (
	<div className="relative">
		<div
			className={cn(
				"[&>*]:[transition:0.5s]",
				!props.hidden
					? "[&>*]:[filter:brightness(1)_blur(0)]"
					: props.variant === "dim"
						? "[&>*]:[filter:brightness(0.8)_blur(4px)]"
						: "[&>*]:[filter:brightness(1.2)_blur(4px)]"
			)}
		>
			{props.children}
		</div>
		<div
			className={cn(
				"absolute inset-0 flex items-center justify-center [transition:0.5s]",
				!props.hidden && "pointer-events-none opacity-0"
			)}
		>
			{props.overlay}
		</div>
	</div>
)
