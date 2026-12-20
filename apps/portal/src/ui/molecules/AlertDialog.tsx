import type { CSSProperties, ReactNode } from "react"
import { X } from "@/icons"
import { useTheme } from "@/ui/theme"
import { cn } from "@/util/cn"
import { Button } from "../atoms/Button"
import type { DialogProps } from "../atoms/Dialog"
import { Dialog } from "../atoms/Dialog"
import { Surface } from "../atoms/Surface"
import { Text } from "../atoms/Text"

export type AlertDialogProps = Omit<DialogProps, "title" | "content"> & {
	title?: ReactNode
	/**
	 * @deprecated use `children` instead
	 */
	content?: ReactNode
	confirmButton?: ReactNode
	dismissButton?: ReactNode
	onRequestDismiss: () => unknown
	targetWidth?: string | number
}

export const AlertDialog = ({
	title,
	children,
	content,
	confirmButton,
	dismissButton,
	onRequestDismiss,
	targetWidth,
	...props
}: AlertDialogProps) => {
	const radius = useTheme().shape.large
	return (
		<Surface
			as={Dialog}
			elevation={0}
			{...props}
			title={undefined}
			onRequestDismiss={onRequestDismiss}
			className={cn(
				"w-auto rounded-(--dialog-radius) border-none p-[2.4rem] md:w-[var(--dialog-width,revert)]",
				"[&[open]:not([data-closing])]:animate-[portal-dialog-show_0.5s_ease] data-closing:animate-[portal-dialog-hide_0.3s_ease_forwards]",
				"[&[open]::backdrop]:bg-[rgba(0,0,0,0.6)] [&[open]::backdrop]:backdrop-blur-[16px]",
				"[&[open]:not([data-closing])::backdrop]:animate-[portal-backdrop-in_0.5s_ease_forwards] [&[data-closing]::backdrop]:animate-[portal-backdrop-out_0.3s_ease_forwards]",
				props.className
			)}
			style={
				{
					"--dialog-width": typeof targetWidth === "number" ? `${targetWidth}px` : targetWidth,
					"--dialog-radius": typeof radius === "number" ? `${radius}px` : radius,
					...props.style,
				} as CSSProperties
			}
		>
			<header className="mb-[2.6rem] flex items-baseline justify-between">
				<Text.H4 className="mb-0">{title}</Text.H4>
				<Button variant="noop" onClick={onRequestDismiss}>
					<X size="1.6rem" />
				</Button>
			</header>
			{children ?? content}
			{(dismissButton || confirmButton) && (
				<div className="mt-[4.6rem] flex gap-[1.6rem] [&>*]:flex-1">
					{dismissButton}
					{confirmButton}
				</div>
			)}
		</Surface>
	)
}
