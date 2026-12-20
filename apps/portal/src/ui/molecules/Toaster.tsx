// NOTE: modified version of https://github.com/timolins/react-hot-toast/blob/main/src/components/toaster.tsx
// to allow customizability later on
import { useReducedMotion } from "motion/react"
import type { CSSProperties, ReactNode, RefCallback } from "react"
import { useCallback } from "react"
import type { ToasterProps } from "react-hot-toast/headless"
import { resolveValue, useToaster } from "react-hot-toast/headless"

import { cn } from "@/util/cn"
import { ToastBar } from "./ToastBar"

type ToastWrapperProps = {
	id: string
	className?: string
	style?: CSSProperties
	onHeightUpdate: (id: string, height: number) => void
	children?: ReactNode
}

const ToastWrapper = ({ id, className, style, onHeightUpdate, children }: ToastWrapperProps) => (
	<div
		ref={useCallback<RefCallback<HTMLDivElement>>(
			(element) => {
				if (element !== null) {
					const updateHeight = () => {
						const height = element.getBoundingClientRect().height
						onHeightUpdate(id, height)
					}
					updateHeight()
					new MutationObserver(updateHeight).observe(element, {
						subtree: true,
						childList: true,
						characterData: true,
					})
				}
			},
			[id, onHeightUpdate]
		)}
		className={className}
		style={style}
	>
		{children}
	</div>
)

export const Toaster = ({
	className,
	position = "top-center",
	reverseOrder,
	toastOptions,
	gutter,
	children,
}: Omit<ToasterProps, "containerClassname"> & { className?: string }) => {
	const { toasts, handlers } = useToaster(toastOptions)
	const prefersReducedMotion = useReducedMotion()
	const top = position.includes("top")

	return (
		<dialog
			open
			className={cn(
				"pointer-events-none fixed inset-[16px] m-0 h-auto w-auto border-none [background:none]",
				className
			)}
			onMouseEnter={handlers.startPause}
			onMouseLeave={handlers.endPause}
		>
			{toasts.map((t) => {
				const offset = handlers.calculateOffset(t, {
					reverseOrder,
					gutter,
					defaultPosition: position,
				})

				return (
					<ToastWrapper
						id={t.id}
						key={t.id}
						onHeightUpdate={handlers.updateHeight}
						className={cn(
							"absolute inset-x-0 flex",
							top ? "top-0" : "bottom-0",
							position.includes("center") && "justify-center",
							position.includes("right") && "justify-end",
							!prefersReducedMotion && "[transition:all_230ms_cubic-bezier(.21,1.02,.73,1)]",
							t.visible && "z-[9999] [&>*]:pointer-events-auto"
						)}
						style={{ transform: `translateY(${offset * (top ? 1 : -1)}px)` }}
					>
						{t.type === "custom" ? (
							resolveValue(t.message, t)
						) : children ? (
							children(t)
						) : (
							<ToastBar toast={t} position={position} />
						)}
					</ToastWrapper>
				)
			})}
		</dialog>
	)
}

export { toast } from "react-hot-toast/headless"
