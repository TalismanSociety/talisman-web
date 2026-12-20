import type { ElementType, PropsWithChildren, ReactNode } from "react"
import { useCallback, useTransition } from "react"
import { IconContext } from "@/icons/utils"
import { cn } from "@/util/cn"

import { CircularProgressIndicator } from "./CircularProgressIndicator"
import { useSurfaceColor } from "./Surface"

type ButtonElementType = Extract<React.ElementType, "button" | "a"> | ElementType<any>

type PolymorphicButtonProps<T extends ButtonElementType = "button"> = PropsWithChildren<{
	as?: T
	/**
	 * @deprecated use variant components
	 */
	variant?:
		| "outlined"
		| "text"
		| "tonal"
		| "surface"
		/**
		 * @deprecated use "surface" variant instead
		 */
		| "secondary"
		/**
		 * @deprecated use `Clickable` instead
		 */
		| "noop"
	leadingIcon?: ReactNode
	trailingIcon?: ReactNode
	disabled?: boolean
	hidden?: boolean
	loading?: boolean
	withTransition?: boolean
}>

export type ButtonProps<T extends ButtonElementType = "button"> = PolymorphicButtonProps<T> &
	Omit<React.ComponentPropsWithoutRef<T>, keyof PolymorphicButtonProps<T>>

const variants = {
	primary: "bg-[#d5ff5c] text-[#121212]",
	secondary: "bg-(color:--button-surface) text-gray-50",
	surface: "bg-(color:--button-surface) text-gray-50",
	outlined: "bg-transparent text-gray-50 border border-solid border-gray-50",
	tonal: "bg-[color:color-mix(in_srgb,#d5ff5c,transparent_90%)] text-[#d5ff5c]",
	text: "bg-transparent text-[#d5ff5c]",
	noop: "bg-transparent outline-none p-0",
}

const hoverStyles = {
	primary: "hover:opacity-60",
	secondary: "hover:opacity-60",
	surface: "hover:opacity-60",
	outlined: "hover:text-[#121212] hover:bg-gray-50",
	tonal: "hover:opacity-60",
	text: "",
	noop: "hover:brightness-150",
}

export const Button = <T extends ButtonElementType = "button">({
	as = "button" as T,
	variant,
	trailingIcon,
	leadingIcon,
	hidden,
	loading: _loading = false,
	withTransition = false,
	...props
}: ButtonProps<T>) => {
	const [isPending, startTransition] = useTransition()
	const loading = _loading || isPending

	const disabled = Boolean(props.disabled) || Boolean(hidden) || Boolean(loading)

	const surfaceColor = useSurfaceColor()

	const appearance = variant ?? "primary"

	const hasLeadingIcon = Boolean(loading) || leadingIcon !== undefined

	const onClick = useCallback(
		(...args: any[]) => {
			if (withTransition) {
				return startTransition(() => {
					;(props as any).onClick?.(...args)
				})
			} else {
				return (props as any).onClick?.(...args)
			}
		},
		[props, withTransition]
	)

	const Component = as

	return (
		<Component
			{...(props as any)}
			onClick={onClick}
			disabled={disabled}
			className={cn(
				"m-0 font-surt text-[14px] font-normal text-center inline-flex py-[1.156rem] px-[2.4rem] w-fit border-none rounded-[100dvw] cursor-pointer [transition:0.25s]",
				variants[appearance],
				!disabled && hoverStyles[appearance],
				hasLeadingIcon && "ps-[1.6rem]",
				Boolean(trailingIcon) && "pe-[1.6rem]",
				loading && "cursor-wait",
				props.disabled && "cursor-not-allowed",
				props.disabled &&
					(variant === undefined
						? "bg-(color:--button-surface) text-[color:color-mix(in_srgb,#fafafa,transparent_50%)]"
						: "[filter:grayscale(1)_brightness(0.5)]"),
				hidden && "cursor-default opacity-0",
				props["className"]
			)}
			style={{ "--button-surface": surfaceColor, ...props["style"] }}
		>
			<div className="flex-1 flex justify-center items-center gap-[0.8rem]">
				{hasLeadingIcon && (
					<IconContext.Provider value={{ size: "1.8rem" }}>
						{(() => {
							if (loading) {
								return <CircularProgressIndicator size="1.6rem" />
							}

							if (leadingIcon) {
								return <div className="flex">{leadingIcon}</div>
							}

							return undefined
						})()}
					</IconContext.Provider>
				)}
				<span className="text-center">{props.children}</span>
				{trailingIcon && (
					<IconContext.Provider value={{ size: "1.8rem" }}>
						<div className="flex">{trailingIcon}</div>
					</IconContext.Provider>
				)}
			</div>
		</Component>
	)
}

export const TonalButton = <T extends ButtonElementType = "button">(
	props: Omit<ButtonProps<T>, "variant">
) => (
	// @ts-expect-error
	<Button {...props} variant="tonal" />
)

export const SurfaceButton = <T extends ButtonElementType = "button">(
	props: Omit<ButtonProps<T>, "variant">
) => (
	// @ts-expect-error
	<Button {...props} variant="surface" />
)
