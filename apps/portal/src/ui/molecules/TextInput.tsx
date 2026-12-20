import type {
	ButtonHTMLAttributes,
	ChangeEvent,
	CSSProperties,
	DetailedHTMLProps,
	PropsWithChildren,
	ReactNode,
} from "react"
import { forwardRef, useId } from "react"
import { useTheme } from "@/ui/theme"
import { cn } from "@/util/cn"

import { Clickable } from "../atoms/Clickable"
import { Surface, useSurfaceColorAtElevation } from "../atoms/Surface"
import { Text } from "../atoms/Text"

export type TextInputProps = Omit<
	React.DetailedHTMLProps<React.InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>,
	"ref"
> & {
	type?: "text" | "number"
	hasLabel?: ReactNode
	leadingLabel?: ReactNode
	leadingIcon?: ReactNode
	trailingLabel?: ReactNode
	trailingIcon?: ReactNode
	hasSupportingText?: boolean
	textBelowInput?: ReactNode
	trailingSupportingText?: ReactNode
	leadingSupportingText?: ReactNode
	containerClassName?: string
	inputContainerClassName?: string
	onChangeText?: (value: string) => unknown
	/** @deprecated */
	isError?: boolean
}

const cssLength = (value: number | string | undefined) =>
	typeof value === "number" ? `${value}px` : value

export const TextInput = Object.assign(
	forwardRef<HTMLInputElement, TextInputProps>(
		(
			{
				hasLabel,
				leadingLabel,
				leadingIcon,
				trailingLabel,
				trailingIcon,
				hasSupportingText,
				trailingSupportingText,
				leadingSupportingText,
				containerClassName,
				inputContainerClassName,
				textBelowInput,
				onChangeText,
				isError,
				...props
			},
			ref
		) => {
			const theme = useTheme()
			const inputId = useId()
			const { fontFamily, fontSize, fontWeight, margin } = theme.typography.body
			const width = cssLength(props.width) ?? "100%"

			return (
				<div className={containerClassName}>
					{(hasLabel || leadingLabel || trailingLabel) && (
						<div className="mb-[0.4rem] flex items-center justify-between [&_*:empty::after]:content-['\200B']">
							<Text.BodySmall as="label" htmlFor={inputId}>
								{leadingLabel}
							</Text.BodySmall>
							<Text.BodySmall as="label" htmlFor={inputId}>
								{trailingLabel}
							</Text.BodySmall>
						</div>
					)}
					<Surface
						className={cn(
							"flex items-center gap-[1rem] rounded-(--input-radius) px-[1.5rem] py-[1.156rem] text-(color:--input-color)",
							inputContainerClassName
						)}
						style={
							{
								"--input-color": theme.color.onSurface,
								"--input-radius": cssLength(theme.shape.medium),
							} as CSSProperties
						}
					>
						{leadingIcon}
						<div className="flex flex-1 flex-col overflow-hidden" style={{ width }}>
							<input
								ref={ref}
								{...props}
								id={inputId}
								onChange={(event: ChangeEvent<HTMLInputElement>) => {
									props.onChange?.(event)
									onChangeText?.(event.target.value)
								}}
								className={cn(
									"flex-1 overflow-hidden border-none bg-transparent p-0 text-ellipsis outline-none",
									"w-(--input-width) m-(--input-margin) text-(length:--input-font-size) text-(color:--input-color)",
									"font-(family-name:--input-family) font-(weight:--input-weight)",
									"[&[type=number]]:[-moz-appearance:textfield] [&[type=number]::-webkit-outer-spin-button]:hidden [&[type=number]::-webkit-inner-spin-button]:hidden",
									props.className
								)}
								style={
									{
										"--input-family": fontFamily,
										"--input-weight": fontWeight,
										"--input-margin": cssLength(margin),
										"--input-font-size": `${fontSize}px`,
										"--input-width": width,
										...props.style,
									} as CSSProperties
								}
							/>
							{textBelowInput}
						</div>
						{trailingIcon}
					</Surface>
					{(hasSupportingText || leadingSupportingText || trailingSupportingText) && (
						<div className="mt-[0.8rem] flex items-center justify-between overflow-hidden text-ellipsis [&_*:empty::after]:content-['\200B']">
							<Text.BodySmall as="label" htmlFor={inputId}>
								{leadingSupportingText}
							</Text.BodySmall>
							<Text.BodySmall
								as="label"
								htmlFor={inputId}
								style={isError ? { color: theme.color.onErrorContainer } : undefined}
							>
								{trailingSupportingText}
							</Text.BodySmall>
						</div>
					)}
				</div>
			)
		}
	),
	{
		ErrorLabel: (props: PropsWithChildren) => (
			<Text.BodySmall style={{ color: useTheme().color.onErrorContainer }} {...props} />
		),
		LabelButton: (
			props: DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>
		) => {
			const theme = useTheme()
			return (
				<Clickable.WithFeedback
					{...props}
					className={cn(
						"cursor-pointer rounded-(--label-radius) border border-solid border-(color:--label-border) px-[1.1rem] py-[0.3rem] hover:brightness-140",
						props.className
					)}
					style={
						{
							"--label-border": useSurfaceColorAtElevation((x) => x + 8),
							"--label-radius": cssLength(theme.shape.full),
							...props.style,
						} as CSSProperties
					}
				>
					<Text.BodyLarge className="contents">{props.children}</Text.BodyLarge>
				</Clickable.WithFeedback>
			)
		},
	}
)
