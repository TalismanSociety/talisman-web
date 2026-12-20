import type { CSSProperties, PropsWithChildren, ReactNode } from "react"
import { IconContext } from "@/icons/utils"
import { cn } from "@/util/cn"

import { Text } from "./Text"

export type BadgeProps = PropsWithChildren<{
	className?: string
	style?: CSSProperties
	containerColor?: string
	contentColor?: string
}>

export const Badge = ({ containerColor, contentColor, children, ...passProps }: BadgeProps) => (
	<Text.BodySmall
		as="div"
		{...passProps}
		className={cn(
			"inline-block rounded-[100dvw] leading-[1em] p-[0.3em] text-center [&_svg]:block bg-[#d22424]",
			children === undefined ? "size-[0.8rem] min-w-[revert]" : "min-w-[1.6em]",
			passProps.className
		)}
		style={{ backgroundColor: containerColor, color: contentColor, ...passProps.style }}
	>
		<IconContext.Provider value={{ size: "1em" }}>{children}</IconContext.Provider>
	</Text.BodySmall>
)

export type BadgedBoxProps = PropsWithChildren<{
	badge: ReactNode
	overlap?: "rectangular" | "circular"
}>

export const BadgedBox = ({ overlap = "rectangular", ...props }: BadgedBoxProps) => {
	return (
		<div className="relative inline-flex">
			{props.children}
			<div
				className={cn(
					"absolute origin-top-right [transform:scale(1)_translate(50%,-50%)]",
					overlap === "rectangular" ? "top-0 right-0" : "top-[14%] right-[14%]"
				)}
			>
				{props.badge}
			</div>
		</div>
	)
}
