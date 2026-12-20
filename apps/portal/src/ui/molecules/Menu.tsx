import type { ExtendedRefs, Placement, ReferenceType, Strategy } from "@floating-ui/react"
import {
	autoPlacement,
	autoUpdate,
	offset,
	shift,
	size,
	useClick,
	useDismiss,
	useFloating,
	useFloatingNodeId,
	useInteractions,
	useRole,
} from "@floating-ui/react"
import { motion, stagger } from "motion/react"
import type {
	CSSProperties,
	DetailedHTMLProps,
	HTMLAttributes,
	HTMLProps,
	ReactElement,
	ReactNode,
} from "react"
import { createContext, useContext, useEffect, useState, useTransition } from "react"
import { useTheme } from "@/ui/theme"
import { cn } from "@/util/cn"

import { CircularProgressIndicator } from "../atoms/CircularProgressIndicator"
import { FloatingPortal } from "../atoms/FloatingPortal"
import { Surface, useSurfaceColor } from "../atoms/Surface"
import { usePrevious } from "../utils/usePrevious"
import { ListItem } from "./ListItem"

const MENU_OFFSET = 12

export type MenuProps = {
	children: [ReactElement<MenuButtonProps>, ReactElement<MenuItemsProps>]
}

type MenuButtonProps = { children: ReactNode | ((props: { open: boolean }) => ReactNode) }

type MenuItemsProps = Omit<
	DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>,
	"children"
> & {
	children: ReactNode | ((props: { open: boolean; toggleOpen: () => unknown }) => ReactNode)
}

type MenuItemRenderProps = { hover: boolean; isPending: boolean }

type MenuItemChildren = ReactNode | ((props: MenuItemRenderProps) => ReactNode)

export type MenuItemProps = {
	className?: string
	children: MenuItemChildren
	dismissAfterSelection?: boolean
	withTransition?: boolean
	onClick?: () => unknown
	disabled?: boolean
}

const MenuContext = createContext<{
	nodeId?: string
	x: number | null
	y: number | null
	strategy: Strategy
	placement: Placement
	refs: ExtendedRefs<ReferenceType>
	getReferenceProps: (props?: HTMLProps<HTMLElement>) => any
	getFloatingProps: (props?: HTMLProps<HTMLElement>) => any
	getItemProps: (props?: HTMLProps<HTMLElement>) => any
	open: boolean
	setOpen: React.Dispatch<React.SetStateAction<boolean>>
}>({
	nodeId: "",
	x: 0,
	y: 0,
	strategy: "absolute",
	placement: "bottom-start",
	refs: {} as any,
	getReferenceProps: (props) => props,
	getFloatingProps: (props) => props,
	getItemProps: (props) => props,
	open: false,
	setOpen: () => {},
})

const MenuButton = ({ children, ...props }: MenuButtonProps) => {
	const { refs, getReferenceProps, open } = useContext(MenuContext)
	return (
		<div ref={refs.setReference} className="w-fit cursor-pointer" {...getReferenceProps(props)}>
			{typeof children === "function" ? children({ open }) : children}
		</div>
	)
}

const MenuItems = (props: MenuItemsProps) => {
	const theme = useTheme()
	const radius = theme.shape.small
	const [animating, setAnimating] = useState(false)
	const { nodeId, x, y, strategy, refs, getFloatingProps, open, setOpen } = useContext(MenuContext)

	const children =
		typeof props.children === "function"
			? props.children({ open, toggleOpen: () => setOpen((open) => !open) })
			: props.children

	return (
		<FloatingPortal id={nodeId}>
			{(open || animating) && (
				<Surface
					as={motion.section}
					ref={refs.setFloating}
					elevation={(x) => x + 1}
					onAnimationStart={() => setAnimating(true)}
					onAnimationComplete={() => setAnimating(false)}
					variants={{
						true: {
							scale: 1,
							opacity: 1,
							transition: {
								delayChildren: stagger(0.025, { startDelay: 0.15 }),
							},
							transitionEnd: {
								overflow: "auto",
							},
						},
						false: {
							scale: 0.95,
							opacity: 0,
							overflow: "hidden",
						},
					}}
					{...getFloatingProps({
						...props,
						className: cn(
							"overflow-auto rounded-(--menu-radius) border border-solid border-(color:--menu-border)",
							"[&_.talismn-ui-menu-item:first-child]:mt-[0.8rem] [&_.talismn-ui-menu-item:last-child]:mb-[0.8rem]",
							props.className
						),
						style: {
							"--menu-border": theme.color.outlineVariant,
							"--menu-radius": typeof radius === "number" ? `${radius}px` : radius,
							...props.style,
							position: strategy,
							top: y ?? 0,
							left: x ?? 0,
							width: "max-content",
						} as CSSProperties,
						children,
					})}
				/>
			)}
		</FloatingPortal>
	)
}

const renderMenuItemChildren = (children: MenuItemChildren, renderProps: MenuItemRenderProps) =>
	typeof children === "function" ? children(renderProps) : children

const MenuItem = Object.assign(
	({
		children: childrenOrRenderFunc,
		dismissAfterSelection = true,
		withTransition = false,
		onClick,
		disabled,
		...props
	}: MenuItemProps) => {
		const radius = useTheme().shape.extraSmall

		const { getItemProps, setOpen } = useContext(MenuContext)

		const [isPending, startTransition] = useTransition()

		const prevIsPending = usePrevious(isPending)

		useEffect(() => {
			if (!isPending && prevIsPending) {
				setOpen(false)
			}
		}, [isPending, prevIsPending, setOpen])

		const [hover, setHover] = useState(false)
		const children = renderMenuItemChildren(childrenOrRenderFunc, { hover, isPending })

		return (
			<button
				onClick={() => {
					const maybeStartTransition = withTransition
						? startTransition
						: (callback: () => void) => callback()

					maybeStartTransition(() => {
						onClick?.()
						if (dismissAfterSelection && !withTransition) {
							setOpen(false)
						}
					})
				}}
				disabled={disabled}
				className="contents cursor-pointer [text-align:unset] disabled:cursor-not-allowed disabled:[&>*]:brightness-50 [&:not(:disabled)>*:hover]:bg-(--menu-hover)"
				style={{ "--menu-hover": useSurfaceColor() } as CSSProperties}
			>
				<motion.div
					variants={{
						true: { opacity: 1, transform: "translateY(0px)" },
						false: { opacity: 0, transform: "translateY(20px)" },
					}}
					onHoverStart={() => setHover(true)}
					onHoverEnd={() => setHover(false)}
					{...getItemProps({
						...props,
						className: cn(
							"talismn-ui-menu-item mx-[0.8rem] my-0 rounded-(--menu-item-radius)",
							props.className
						),
						style: {
							"--menu-item-radius": typeof radius === "number" ? `${radius}px` : radius,
						} as CSSProperties,
						children,
					})}
				/>
			</button>
		)
	},
	{
		Button: ({
			headlineContent,
			overlineContent,
			supportingContent,
			leadingContent,
			trailingContent,
			revealTrailingContentOnHover,
			...props
		}: Omit<MenuItemProps, "children"> & {
			headlineContent: MenuItemChildren
			overlineContent?: MenuItemChildren
			supportingContent?: MenuItemChildren
			leadingContent?: MenuItemChildren
			trailingContent?: MenuItemChildren
			revealTrailingContentOnHover?: boolean
		}) => (
			<MenuItem {...props}>
				{(renderProps) => (
					<ListItem
						headlineContent={renderMenuItemChildren(headlineContent, renderProps)}
						overlineContent={renderMenuItemChildren(overlineContent, renderProps)}
						supportingContent={renderMenuItemChildren(supportingContent, renderProps)}
						leadingContent={renderMenuItemChildren(leadingContent, renderProps)}
						trailingContent={
							renderProps.isPending ? (
								<CircularProgressIndicator size="1em" />
							) : (
								renderMenuItemChildren(trailingContent, renderProps)
							)
						}
						revealTrailingContentOnHover={revealTrailingContentOnHover}
					/>
				)}
			</MenuItem>
		),
	}
)

export const Menu = Object.assign(
	(props: MenuProps) => {
		const nodeId = useFloatingNodeId()
		const [open, setOpen] = useState(false)

		const { context, x, y, refs, strategy, placement } = useFloating({
			nodeId,
			open,
			onOpenChange: setOpen,
			whileElementsMounted: autoUpdate,
			middleware: [
				offset(MENU_OFFSET),
				autoPlacement({
					allowedPlacements: ["top-start", "top-end", "bottom-start", "bottom-end"],
				}),
				shift(),
				size({
					apply: ({ availableHeight, elements }) => {
						Object.assign(elements.floating.style, {
							maxHeight: `${availableHeight}px`,
						})
					},
				}),
			],
		})

		const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
			useRole(context, { role: "menu" }),
			useClick(context),
			useDismiss(context, {
				// A press on an inert modal targets the document instead of the menu it belongs to.
				outsidePress: () => !refs.floating.current?.querySelector("dialog[open][inert]"),
			}),
		])

		return (
			<MenuContext.Provider
				value={{
					nodeId,
					x,
					y,
					strategy,
					placement,
					refs,
					getReferenceProps,
					getFloatingProps,
					getItemProps,
					open,
					setOpen,
				}}
			>
				<motion.div initial={String(false)} animate={String(open)}>
					{props.children}
				</motion.div>
			</MenuContext.Provider>
		)
	},
	{ Button: MenuButton, Items: MenuItems, Item: MenuItem }
)
