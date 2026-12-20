import {
	autoPlacement,
	autoUpdate,
	offset,
	size,
	useClick,
	useDismiss,
	useFloating,
	useInteractions,
} from "@floating-ui/react"
import { motion } from "motion/react"
import type { ReactElement, ReactNode } from "react"
import React, {
	forwardRef,
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react"
import { ChevronDown, X } from "@/icons"
import { useTheme } from "@/ui/theme"
import { cn } from "@/util/cn"

import { CircularProgressIndicator } from "../atoms/CircularProgressIndicator"
import { FloatingPortal } from "../atoms/FloatingPortal"
import { Surface, useSurfaceColor } from "../atoms/Surface"
import { Text } from "../atoms/Text"

export type SelectProps<TValue, TClear extends boolean = false> = {
	className?: string
	value?: TValue
	renderSelected?: (value: TValue | undefined) => ReactNode
	placeholder?: ReactNode
	children?: ReactNode
	onChangeValue?: (value: TClear extends false ? TValue : TValue | undefined) => unknown
	loading?: boolean
	clearRequired?: TClear
	detached?: boolean
	allowInput?: boolean
	inputValue?: string
	isDisabled?: boolean
	onInputChange?: React.ChangeEventHandler<HTMLInputElement>
}

type SelectItemProps = {
	value?: any
	leadingIcon?: ReactNode
	headlineContent: ReactNode
	supportingContent?: ReactNode
	className?: string
	skipOffscreenRender?: boolean
}

const SelectItem = forwardRef<HTMLDivElement, SelectItemProps>((props, ref) => (
	<div ref={ref} className={cn("flex items-center gap-[1rem] overflow-hidden", props.className)}>
		{props.leadingIcon && (
			<figure className="m-0 flex max-h-[40px] max-w-[40px] items-center">
				{props.leadingIcon}
			</figure>
		)}
		<div className="overflow-hidden">
			<Text.Body as="div" alpha="high" className="truncate">
				{props.headlineContent}
			</Text.Body>
			<Text.Body as="div" className="truncate">
				{props.supportingContent}
			</Text.Body>
		</div>
	</div>
))

SelectItem.displayName = "SelectItem"

type ElementWithChildren = ReactElement<{ children?: ReactNode }>

const findOption = (children: ElementWithChildren): ReactElement<SelectItemProps>[] => {
	if (!children) return []
	if (typeof children === "string") return []
	if (Array.isArray(children)) return children.flatMap(findOption)

	if (
		typeof children.type === "object" &&
		"displayName" in children.type &&
		(children.type as any).displayName === "SelectItem"
	) {
		return [children as React.ReactElement<SelectItemProps>]
	}
	return findOption(children.props.children as ElementWithChildren)
}

export const Select = Object.assign(
	<TValue, TClear extends boolean = false>({
		children,
		clearRequired: _clearRequired,
		detached,
		loading,
		inputValue,
		onInputChange,
		renderSelected,
		...props
	}: SelectProps<TValue, TClear>) => {
		const theme = useTheme()
		const surfaceColor = useSurfaceColor()

		const listRef = useRef<HTMLLIElement[]>([])
		const listContentRef = useRef<Array<string | null>>([])
		const [open, setOpen] = useState(false)
		const [pointer, setPointer] = useState(false)
		const [activeIndex, setActiveIndex] = useState<number | null>(null)
		const inputRef = useRef<HTMLInputElement | null>(null)

		const optionsArray = useMemo(
			(): React.ReactElement<SelectItemProps>[] =>
				React.Children.map(children as any, findOption)?.flat() ?? [],
			[children]
		)

		const selectedChild =
			renderSelected?.(props.value) ??
			optionsArray.find((x) => x.props.value === props.value) ??
			undefined

		const clearRequired = !open && _clearRequired && selectedChild !== undefined

		// slight overlap for better border radius animation
		const overlap = detached ? 0 : 6

		const { context, x, y, refs, strategy } = useFloating({
			open,
			onOpenChange: (open) => {
				if (!props.isDisabled) {
					setOpen(open)
				}
				if (clearRequired) {
					// @ts-expect-error
					props.onChangeValue?.(undefined)
				}
				if (open && props.allowInput && inputRef.current) inputRef.current.focus()
			},
			whileElementsMounted: autoUpdate,
			middleware: [
				// TODO: right now only work for bottom overflow
				// which is what we need. Implement support for top overflow later
				size({
					apply: ({ rects, availableHeight, elements }) => {
						// Execute this inside requestAnimationFrame to avoid annoying
						// ResizeObserver loop limit exceeded error
						// https://github.com/floating-ui/floating-ui/issues/1740#issuecomment-1540639488
						requestAnimationFrame(() => {
							Object.assign(elements.floating.style, {
								maxHeight: `${availableHeight}px`,
							})

							if (!detached) {
								Object.assign(elements.floating.style, {
									width: `${rects.reference.width}px`,
								})
							}
						})
					},
				}),
				offset(detached ? 6 : -overlap),
				...(detached
					? [
							autoPlacement({
								allowedPlacements: ["top-start", "top-end", "bottom-start", "bottom-end"],
							}),
						]
					: []),
			],
		})

		const { getReferenceProps, getFloatingProps } = useInteractions([
			useClick(context, {
				keyboardHandlers: false,
				toggle: false,
			}),
			useDismiss(context, {
				outsidePress: true,
			}),
		])

		const select = useCallback(
			(value: string | number | undefined) => {
				setOpen(false)
				setActiveIndex(null)
				// @ts-expect-error
				props.onChangeValue?.(value)
			},
			[props]
		)

		useEffect(() => {
			if (!open && pointer) {
				setPointer(false)
			}
		}, [open, pointer])

		useLayoutEffect(() => {
			if (open && activeIndex !== null && !pointer) {
				requestAnimationFrame(() => {
					listRef.current[activeIndex]?.scrollIntoView({
						block: "nearest",
					})
				})
			}
		}, [open, activeIndex, pointer])

		// TODO: need a cap as setting maximum radius for only top or bottom corner create oval shape instead
		const cappedShape = `min(2rem, ${theme.shape.full})`

		const injectChildren = useCallback(
			(children: ElementWithChildren, index: number): React.ReactNode => {
				if (!children) return null

				if (typeof children === "string") return children
				if (Array.isArray(children)) return children.map(injectChildren)

				if (
					typeof children.type === "object" &&
					"displayName" in children.type &&
					(children.type as any).displayName === "SelectItem"
				) {
					const child = children as ReactElement<SelectItemProps>
					const selected =
						typeof selectedChild === "object" &&
						child.props.value === (selectedChild as React.ReactElement<SelectItemProps>).props.value
					return (
						<li
							key={child.key}
							role="option"
							ref={(node) => {
								if (node !== null) {
									listRef.current[child.props.value] = node
									listContentRef.current[index] = node?.textContent
								}
							}}
							tabIndex={index === activeIndex ? 0 : 1}
							aria-selected={selected && index === activeIndex}
							onClick={() => select(child.props.value)}
							className={cn("cursor-pointer hover:brightness-120", selected && "brightness-140")}
						>
							{children}
						</li>
					)
				}
				return React.cloneElement(children, {
					key: children.key ?? index,
					children: children.props.children
						? injectChildren(children.props.children as ElementWithChildren, index)
						: children.props.children,
				})
			},
			[selectedChild, select, activeIndex]
		)

		return (
			<motion.div
				className={cn("inline-block", props.className)}
				initial="false"
				animate={String(open)}
				variants={{
					true: { filter: "drop-shadow(0 1px 3px rgba(0, 0, 0, 0.25))" },
					false: { filter: "drop-shadow(0 0 0 rgba(0, 0, 0, 0.25))" },
				}}
			>
				<Surface
					as={motion.button}
					ref={refs.setReference}
					variants={{
						true: {
							border: `solid ${theme.color.outlineVariant}`,
							borderWidth: "1px 1px 0 1px",
							borderRadius: cappedShape,
						},
						false: {
							border: `solid ${theme.color.outlineVariant}00`,
							borderWidth: "1px 1px 0 1px",
							borderRadius: theme.shape.full,
						},
					}}
					className={cn(
						"relative flex w-full items-center justify-between gap-[1.6rem] px-[1.25rem] py-[0.75rem] text-start",
						props.isDisabled ? "cursor-not-allowed" : "cursor-pointer",
						!detached && open && "rounded-b-none!"
					)}
					{...getReferenceProps()}
				>
					{selectedChild ??
						(props.allowInput ? (
							<input
								onClick={(e) => {
									e.preventDefault()
									e.stopPropagation()
								}}
								onChange={onInputChange}
								value={inputValue}
								ref={inputRef}
								placeholder={typeof props.placeholder === "string" ? props.placeholder : ""}
								onFocus={() => setOpen(true)}
								className="h-max w-full bg-transparent p-0 text-[14px]"
							/>
						) : (
							<Text.Body as="div" className="pointer-events-none select-none">
								<Text.Body alpha="disabled">{props.placeholder}</Text.Body>
							</Text.Body>
						))}
					{loading ? (
						<CircularProgressIndicator />
					) : clearRequired ? (
						<X />
					) : (
						<ChevronDown
							className={cn("[transition:ease_0.25s]", open && "[transform:rotate(180deg)]")}
						/>
					)}
				</Surface>
				<FloatingPortal>
					<motion.ul
						ref={refs.setFloating}
						variants={{
							true: {
								height: "unset",
								visibility: "unset",
								border: `solid ${theme.color.outlineVariant}`,
								borderWidth: "0 1px 1px 1px",
								transitionEnd: { overflow: "auto" },
							},
							false: {
								height: 0,
								border: `solid ${theme.color.outlineVariant}00`,
								borderWidth: "0 1px 1px 1px",
								overflow: "hidden",
								transitionEnd: { visibility: "hidden" },
							},
						}}
						className={cn(
							"m-0 list-none p-0",
							"[&_li]:bg-inherit [&_li]:px-[1.25rem] [&_li]:py-[1.2rem]",
							// Top spacer for animation overlap
							"before:sticky before:top-0 before:block before:bg-inherit before:content-['']",
							detached ? "before:h-0" : "before:h-[6px]"
						)}
						{...getFloatingProps({
							style: {
								backgroundColor: surfaceColor,
								...(detached
									? { borderRadius: cappedShape }
									: { borderBottomLeftRadius: cappedShape, borderBottomRightRadius: cappedShape }),
								position: strategy,
								top: y ?? 0,
								left: x ?? 0,
								width: "max-content",
							},
							onPointerMove: () => {
								setPointer(true)
							},
						})}
					>
						{React.Children.map(children as any, injectChildren)}
					</motion.ul>
				</FloatingPortal>
			</motion.div>
		)
	},
	{
		/**
		 * @deprecated
		 */
		Item: SelectItem,
		Option: SelectItem,
	}
)
