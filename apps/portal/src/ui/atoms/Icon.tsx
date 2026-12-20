import type { ComponentPropsWithoutRef, ElementType } from "react"
import { IconContext } from "@/icons/utils"
import { cn } from "@/util/cn"
import { useTheme } from "../theme"

import { useSurfaceColor } from "./Surface"

export type IconElementType = Extract<ElementType, "button" | "a" | "figure"> | ElementType<any>

type PolymorphicIconProps<T extends IconElementType> = {
	as?: T
	size?: string | number
	disabled?: boolean
	containerColor?: string
	contentColor?: string
}

export type IconProps<T extends IconElementType> = PolymorphicIconProps<T> &
	Omit<ComponentPropsWithoutRef<T>, keyof PolymorphicIconProps<T>>

export const Icon = <T extends IconElementType = "figure">({
	as = "figure" as T,
	size = "4rem",
	containerColor = "transparent",
	contentColor,

	...props
}: IconProps<T>) => {
	const theme = useTheme()

	contentColor = contentColor ?? theme.color.onBackground

	const Component = as

	return (
		<Component
			{...(props as any)}
			className={cn(
				"flex justify-center items-center m-0 p-0 [border:none] overflow-hidden [transition:0.25s] text-(color:--icon-color) bg-(color:--icon-bg) w-(--icon-size) h-(--icon-size) rounded-[calc(var(--icon-size)/2)]",
				props["className"]
			)}
			style={{
				"--icon-size": typeof size === "number" ? `${size}px` : size,
				"--icon-color": contentColor,
				"--icon-bg": containerColor,
				...props["style"],
			}}
		>
			<IconContext.Provider value={{ size: `calc(${size} * 0.5)` }}>
				{(props as any)["children"]}
			</IconContext.Provider>
		</Component>
	)
}

export const TonalIcon = <T extends IconElementType>(props: IconProps<T>) => {
	const theme = useTheme()
	const contentColor = props.contentColor ?? theme.color.primary
	const containerColor =
		props.containerColor ?? `color-mix(in srgb, ${contentColor}, transparent 90%)`

	return (
		<Icon
			{...(props as IconProps<IconElementType>)}
			containerColor={containerColor}
			contentColor={contentColor}
		/>
	)
}

export const SurfaceIcon = <T extends IconElementType>(props: IconProps<T>) => {
	const theme = useTheme()
	const surfaceColor = useSurfaceColor()
	const contentColor = props.contentColor ?? theme.color.onSurface
	const containerColor = props.containerColor ?? surfaceColor

	return (
		<Icon
			{...(props as IconProps<IconElementType>)}
			containerColor={containerColor}
			contentColor={contentColor}
		/>
	)
}
