import type React from "react"
import { cn } from "@/util/cn"
import type { ContentAlpha } from "../theme"

type PolymorphicTextProps<T extends React.ElementType> = {
	as?: T
	alpha?: ContentAlpha | ((props: { hover: boolean }) => ContentAlpha)
}

export type TextProps<T extends React.ElementType> = PolymorphicTextProps<T> &
	Omit<React.ComponentPropsWithoutRef<T>, keyof PolymorphicTextProps<T>>

const typography = {
	h1: "font-surtexpanded text-[56px] m-0",
	h2: "font-surtexpanded text-[32px] m-0",
	h3: "font-surtexpanded text-[24px] m-0",
	h4: "font-surtexpanded text-[18px] m-0",
	bodyLarge: "font-surt text-[16px] font-normal m-0",
	body: "font-surt text-[14px] font-normal m-0",
	bodySmall: "font-surt text-[12px] font-normal m-0!",
	noop: "",
}

const colors = {
	high: "text-[color:color-mix(in_srgb,currentcolor,transparent_0%)]!",
	medium: "text-[color:color-mix(in_srgb,currentcolor,transparent_30%)]!",
	disabled: "text-[color:color-mix(in_srgb,currentcolor,transparent_50%)]!",
}

const hoverColors = {
	high: "hover:text-[color:color-mix(in_srgb,currentcolor,transparent_0%)]!",
	medium: "hover:text-[color:color-mix(in_srgb,currentcolor,transparent_30%)]!",
	disabled: "hover:text-[color:color-mix(in_srgb,currentcolor,transparent_50%)]!",
}

const NoopText = <T extends React.ElementType = "span">({
	as,
	color: _color,
	alpha: _alpha,
	...props
}: TextProps<T>) => {
	const Component = as ?? "span"
	return <Component {...props} className={cn("text-inherit", props["className"])} />
}

const BaseText = <T extends React.ElementType = "span">({
	as,
	alpha = "medium",
	...props
}: TextProps<T>) => {
	const Component = as ?? "span"

	return (
		<Component {...props} className={cn("text-gray-50 text-[length:inherit]", props["className"])}>
			<span
				className={cn(
					"contents",
					colors[typeof alpha === "function" ? alpha({ hover: false }) : alpha],
					typeof alpha === "function" && hoverColors[alpha({ hover: true })]
				)}
			>
				{props["children"]}
			</span>
		</Component>
	)
}

const decorateText = <T extends object>(variant: keyof typeof typography, element: T) =>
	Object.assign(element, {
		A: <T extends React.ElementType = "a">(props: TextProps<T>) => (
			<BaseText
				as="a"
				alpha="high"
				{...(props as TextProps<React.ElementType>)}
				className={cn(
					typography[variant],
					variant === "noop" && "text-inherit hover:text-inherit",
					"underline",
					props["className"]
				)}
			/>
		),
		Redacted: <T extends React.ElementType = "del">(props: TextProps<T>) => (
			<BaseText
				as="del"
				alpha="disabled"
				{...(props as TextProps<React.ElementType>)}
				className={cn(
					typography[variant],
					"text-transparent rounded-[0.4rem] bg-[radial-gradient(rgba(200,200,200,0.1),rgba(0,0,0,0.1))] [filter:contrast(0.5)_brightness(1.5)] hover:text-transparent",
					props["className"]
				)}
			/>
		),
	})

const styledText = <Tag extends "h1" | "h2" | "h3" | "h4" | "span">(
	variant: Exclude<keyof typeof typography, "noop">,
	tag: Tag
) =>
	decorateText(variant, <T extends React.ElementType = Tag>(props: TextProps<T>) => (
		<BaseText
			as={tag}
			alpha={tag === "span" ? "medium" : "high"}
			{...(props as TextProps<React.ElementType>)}
			className={cn(typography[variant], props["className"])}
		/>
	))

export const Text = Object.assign(BaseText, {
	H1: styledText("h1", "h1"),
	H2: styledText("h2", "h2"),
	H3: styledText("h3", "h3"),
	H4: styledText("h4", "h4"),
	BodyLarge: styledText("bodyLarge", "span"),
	Body: styledText("body", "span"),
	BodySmall: styledText("bodySmall", "span"),
	Noop: decorateText("noop", NoopText),
})
