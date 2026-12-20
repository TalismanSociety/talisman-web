import type { CSSProperties, ReactNode } from "react"
import { X } from "@/icons"
import { useTheme } from "@/ui/theme"
import { cn } from "@/util/cn"

import type { DialogProps } from "../atoms/Dialog"
import { Dialog } from "../atoms/Dialog"
import { IconButton } from "../atoms/IconButton"
import { Text } from "../atoms/Text"
import { useMediaQuery } from "../utils/useMediaQuery"
import { Toaster } from "./Toaster"

export type SideSheetProps = Omit<DialogProps, "title"> & {
	title: ReactNode
	subtitle?: ReactNode
	onRequestDismiss: () => unknown
	headerClassName?: string
	contentContainerClassName?: string
}

export const SideSheet = ({ title, children, ...props }: SideSheetProps) => {
	const theme = useTheme()
	return (
		<Dialog
			{...props}
			className={cn(
				"h-full max-h-full w-full max-w-full border-none bg-(color:--sheet-bg) p-0 md:mr-0 md:ml-auto md:w-min",
				"[&[open]:not([data-closing])]:animate-[portal-slide-up_0.5s] data-closing:animate-[portal-slide-down_0.3s_forwards]",
				"md:[&[open]:not([data-closing])]:animate-[portal-slide-in-right_0.5s] md:data-closing:animate-[portal-slide-out-right_0.3s_forwards]",
				"[&[open]::backdrop]:bg-[rgba(0,0,0,0.6)] [&[open]::backdrop]:backdrop-blur-[16px]",
				"[&[open]:not([data-closing])::backdrop]:animate-[portal-backdrop-in_0.5s_forwards] [&[data-closing]::backdrop]:animate-[portal-backdrop-out_0.3s_forwards]",
				props.className
			)}
			style={{ "--sheet-bg": theme.color.background, ...props.style } as CSSProperties}
		>
			<header
				className={cn(
					"mb-[2.2rem] px-[2.4rem] pt-[2.4rem] pb-0 md:px-[4.8rem] md:pt-[4.8rem]",
					props.headerClassName
				)}
			>
				<div>
					<div className="flex items-center justify-between gap-[1rem]">
						<Text.H2 className="m-0">{title}</Text.H2>
						<IconButton onClick={props.onRequestDismiss}>
							<X />
						</IconButton>
					</div>
					{props.subtitle && (
						<Text.BodyLarge as="div" className="mt-[1.6rem]">
							{props.subtitle}
						</Text.BodyLarge>
					)}
				</div>
			</header>
			<div
				className={cn(
					"px-[2.4rem] pt-0 pb-[2.4rem] md:px-[4.8rem] md:pb-[4.8rem]",
					props.contentContainerClassName
				)}
			>
				{children}
			</div>
			<Toaster position={useMediaQuery("(min-width: 768px)") ? "bottom-right" : "bottom-center"} />
		</Dialog>
	)
}
