import type { CSSProperties, ReactNode } from "react"
import { useTheme } from "@/ui/theme"
import { cn } from "@/util/cn"

import { useSurfaceColor } from "../atoms/Surface"
import { Text } from "../atoms/Text"

export type InfoCardProps = {
	className?: string
	overlineContent: ReactNode
	headlineContent: ReactNode
	supportingContent?: ReactNode
}

export const InfoCard = (props: InfoCardProps) => {
	const radius = useTheme().shape.small
	return (
		<article
			className={cn("rounded-(--card-radius) bg-(color:--card-bg) p-[1.6rem]", props.className)}
			style={
				{
					"--card-radius": typeof radius === "number" ? `${radius}px` : radius,
					"--card-bg": useSurfaceColor(),
				} as CSSProperties
			}
		>
			<Text.Body as="h4" className="m-0 mb-[1.6rem] text-[1.2rem]">
				{props.overlineContent}
			</Text.Body>
			<Text.Body as="div" alpha="high" className="mb-[0.4rem] text-[1.4rem]">
				{props.headlineContent}
			</Text.Body>
			<Text.Body as="div" className="text-[1.2rem]">
				{props.supportingContent}
			</Text.Body>
		</article>
	)
}
