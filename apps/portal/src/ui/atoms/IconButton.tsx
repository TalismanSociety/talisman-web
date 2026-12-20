import type { ElementType, PropsWithChildren } from "react"
import { useCallback, useTransition } from "react"
import { cn } from "@/util/cn"
import { CircularProgressIndicator } from "./CircularProgressIndicator"
import type { IconProps } from "./Icon"
import { Icon, SurfaceIcon, TonalIcon } from "./Icon"

type IconButtonElementType = Extract<ElementType, "button" | "a" | "figure"> | ElementType<any>

export type IconButtonProps<T extends IconButtonElementType = "button"> = PropsWithChildren<
	IconProps<T> & {
		loading?: boolean
		disabledContainerColor?: string
		disabledContentColor?: string
		withTransition?: boolean
	}
>

const BaseIconButtonFactory =
	(Element: any) =>
	<T extends IconButtonElementType = "button">({
		loading: _loading = false,
		disabledContainerColor,
		disabledContentColor,
		withTransition = false,
		...props
	}: IconButtonProps<T>) => {
		const [isPending, startTransition] = useTransition()
		const loading = _loading || isPending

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

		return (
			<Element
				as="button"
				{...props}
				onClick={onClick}
				className={cn(
					"cursor-pointer hover:brightness-120",
					props.disabled && "opacity-50 cursor-not-allowed",
					props["className"]
				)}
				style={{
					...(props.disabled && disabledContentColor && { color: disabledContentColor }),
					...(props.disabled &&
						disabledContainerColor && { backgroundColor: disabledContainerColor }),
					...props["style"],
				}}
			>
				{loading ? <CircularProgressIndicator /> : props.children}
			</Element>
		)
	}

export const IconButton = BaseIconButtonFactory(Icon)

export const TonalIconButton = BaseIconButtonFactory(TonalIcon)

export const SurfaceIconButton = BaseIconButtonFactory(SurfaceIcon)
