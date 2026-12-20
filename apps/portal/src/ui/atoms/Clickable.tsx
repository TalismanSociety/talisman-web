import type { ButtonHTMLAttributes, DetailedHTMLProps } from "react"
import { cn } from "@/util/cn"

export type ClickableProps = DetailedHTMLProps<
	ButtonHTMLAttributes<HTMLButtonElement>,
	HTMLButtonElement
>

/**
 * Simple button component with 0 styling,
 * to wrap other component that want to act as a button
 * with full accessibility support
 */
export const Clickable = Object.assign(
	(props: ClickableProps) => (
		<button
			{...props}
			className={cn(
				"[text-align:unset] outline-none m-0 border-none p-0 bg-transparent cursor-pointer",
				props.className
			)}
		/>
	),
	{
		/**
		 * Clickable that brighten on hover & reduce opacity on pressed
		 */
		WithFeedback: (props: ClickableProps) => (
			<Clickable
				{...props}
				className={cn("hover:brightness-120 active:opacity-80", props.className)}
			/>
		),
	}
)
