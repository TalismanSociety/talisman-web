import { formatDistanceToNowStrict } from "date-fns"
import { motion } from "motion/react"
import type { ReactNode } from "react"
import { isValidElement, useEffect, useMemo, useRef, useState } from "react"
import type { Toast, ToastPosition } from "react-hot-toast/headless"
import { resolveValue, toast as toaster } from "react-hot-toast/headless"
import { Check, X } from "@/icons"
import { useTheme } from "@/ui/theme"
import { cn } from "@/util/cn"

import { CircularProgressIndicator } from "../atoms/CircularProgressIndicator"
import { SurfaceIconButton } from "../atoms/IconButton"
import { useSurfaceColor } from "../atoms/Surface"
import { Text } from "../atoms/Text"

export type ToastMessageProps = {
	headlineContent: ReactNode
	supportingContent: ReactNode
}

export const ToastMessage = (_props: ToastMessageProps) => null

export type ToastBarProps = {
	toast: Toast
	position?: ToastPosition
}

export const ToastBar = ({ toast }: ToastBarProps) => {
	const ref = useRef<HTMLDivElement>(null)

	const theme = useTheme()
	const surfaceColor = useSurfaceColor()

	const [createdAtDistance, setCreatedAtDistance] = useState(
		formatDistanceToNowStrict(toast.createdAt, { addSuffix: true })
	)

	const children = resolveValue(toast.message, toast)
	const [headlineContent, supportingContent] = useMemo(() => {
		if (isValidElement(children) && children.type === ToastMessage) {
			const messageProps = children.props as ToastMessageProps
			return [messageProps.headlineContent, messageProps.supportingContent] as const
		}

		return [children, undefined] as const
	}, [children])

	useEffect(() => {
		const interval = setInterval(
			() => setCreatedAtDistance(formatDistanceToNowStrict(toast.createdAt, { addSuffix: true })),
			1000
		)

		return () => clearInterval(interval)
	}, [toast.createdAt])

	const origin = useMemo(() => {
		switch (toast.position) {
			case "top-center":
				return { y: "-100%" }
			case "bottom-left":
			case "bottom-center":
			case "bottom-right":
				return { y: "100%" }
			case "top-right":
			case undefined:
				return { x: "100%" }
			case "top-left":
				return { x: "-100%" }
		}
	}, [toast.position])

	return (
		<motion.div
			ref={ref}
			key={toast.id}
			className="relative flex cursor-grab items-center gap-[1.2rem] border border-solid p-[1.6rem] [filter:drop-shadow(0_2px_5px_rgba(0,0,0,0.06))]"
			style={{
				borderColor: theme.color.outlineVariant,
				borderRadius: theme.shape.small,
				backgroundColor: surfaceColor,
			}}
			initial={{ ...origin, opacity: 0, scale: 0.8 }}
			animate={{
				...(toast.visible ? { x: 0, y: 0 } : origin),
				opacity: toast.visible ? 1 : 0,
				scale: 1,
			}}
			whileHover="hover"
			drag="x"
			dragConstraints={{ left: 0 }}
			dragSnapToOrigin={true}
			whileDrag={{ cursor: "grabbing" }}
			onDragEnd={(_, info) => {
				const rect = ref.current?.getBoundingClientRect()

				if (rect !== undefined && info.offset.x > rect.width / 2) {
					toaster.dismiss(toast.id)
				}
			}}
			variants={{ hover: { scale: 1.01 } }}
			{...toast.ariaProps}
		>
			{useMemo(() => {
				const iconClassName = "flex size-[4rem] shrink-0 items-center justify-center"
				const iconStyle = { borderRadius: theme.shape.full }

				if (toast.icon !== undefined) {
					return (
						<div
							className={iconClassName}
							style={{
								...iconStyle,
								backgroundColor: toast.iconTheme?.primary,
								color: toast.iconTheme?.secondary,
							}}
						>
							{resolveValue(toast.icon, toast)}
						</div>
					)
				}

				switch (toast.type) {
					case "loading":
						return <CircularProgressIndicator size="4rem" />
					case "success":
						return (
							<div
								className={cn(iconClassName, "bg-[rgba(56,212,72,0.25)] text-[#38D448]")}
								style={iconStyle}
							>
								<Check size="2rem" />
							</div>
						)
					case "error":
						return (
							<div
								className={cn(iconClassName, "bg-[rgba(210,36,36,0.25)] text-[#D22424]")}
								style={iconStyle}
							>
								<X size="2rem" />
							</div>
						)
				}

				return undefined
			}, [theme.shape.full, toast])}
			<Text.Body as="div">
				<Text.Body className="flex justify-between gap-[1rem]">
					<Text.Body alpha="high">{headlineContent}</Text.Body>
					<Text.Body
						alpha="disabled"
						className="min-w-[11rem] text-end [align-self:first_baseline]"
					>
						{createdAtDistance}
					</Text.Body>
				</Text.Body>
				{supportingContent}
			</Text.Body>
			<motion.div
				// https://github.com/framer/motion/issues/2563
				animate={{ transitionEnd: { display: "none" } }}
				variants={{ hover: { display: "revert" } }}
				className="absolute -top-[0.75rem] -left-[0.75rem] hidden"
			>
				<SurfaceIconButton
					size="2rem"
					onClick={() => toaster.dismiss(toast.id)}
					className="border border-solid"
					style={{ borderColor: theme.color.outlineVariant }}
				>
					<X />
				</SurfaceIconButton>
			</motion.div>
		</motion.div>
	)
}
