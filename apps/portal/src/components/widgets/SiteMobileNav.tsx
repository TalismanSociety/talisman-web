import type { ReactNode } from "react"
import { createContext, useCallback, useContext } from "react"
import { X } from "@/icons"
import { IconContext } from "@/icons/utils"
import { Dialog } from "@/ui/atoms/Dialog"
import { useSurfaceColorAtElevation } from "@/ui/atoms/Surface"
import { Text } from "@/ui/atoms/Text"
import { useTheme } from "@/ui/theme"
import { cn } from "@/util/cn"

export type SiteMobileNavProps = {
	open?: boolean
	onRequestDismiss?: () => unknown
	headerIcon?: ReactNode
	footer?: ReactNode
	children?: ReactNode
}

const Context = createContext<Pick<SiteMobileNavProps, "open" | "onRequestDismiss">>({})

export const SiteMobileNav = Object.assign(
	({ open, onRequestDismiss, headerIcon, children, footer }: SiteMobileNavProps) => (
		<Dialog
			open={open}
			onRequestDismiss={onRequestDismiss}
			className={cn(
				"m-0 h-full max-h-full w-full max-w-full border-none bg-transparent p-0",
				"[&[open]:not([data-closing])]:animate-[portal-nav-fade-in_0.5s_ease]",
				"[&[open]::backdrop]:bg-[rgba(18,18,18,0.9)] [&[open]::backdrop]:[backdrop-filter:blur(32px)]",
				"[&[open]:not([data-closing])::backdrop]:animate-[portal-nav-backdrop-in_0.5s_ease_forwards]",
				"data-closing:animate-[portal-nav-fade-out_0.3s_ease_forwards]",
				"[&[data-closing]::backdrop]:animate-[portal-nav-backdrop-out_0.3s_ease_forwards]"
			)}
		>
			<Context.Provider value={{ open, onRequestDismiss }}>
				<div className="mx-auto flex h-full w-full max-w-screen-xl flex-col gap-8 overflow-auto px-8">
					<header className="flex h-32 shrink-0 items-center justify-between gap-8">
						{headerIcon}
						<button className="block p-4" type="button" onClick={onRequestDismiss}>
							<X />
						</button>
					</header>
					<ul className="flex flex-grow list-none flex-col gap-4 px-16">{children}</ul>
					{footer}
				</div>
			</Context.Provider>
		</Dialog>
	),
	{ Item: SiteMobileNavItem }
)

function SiteMobileNavItem({
	icon,
	label,
	onClick,
}: {
	icon: ReactNode
	label: ReactNode
	onClick?: () => void
}) {
	const theme = useTheme()
	const context = useContext(Context)

	return (
		<button
			onClick={useCallback(() => {
				onClick?.()
				context.onRequestDismiss?.()
			}, [context, onClick])}
			className="w-full cursor-pointer border-none px-[4rem] py-[2.4rem] shadow-[0_2px_2px_rgba(0,0,0,0.25)] hover:brightness-120"
			style={{
				borderRadius: theme.shape.extraLarge,
				backgroundColor: `color-mix(in srgb, ${useSurfaceColorAtElevation((x) => x + 1)}, transparent 60%)`,
			}}
		>
			<Text.BodyLarge
				alpha="high"
				className="flex items-center gap-[3.7rem] min-[375px]:text-[2.4rem]"
			>
				<IconContext.Provider value={{ size: "1em" }}>{icon}</IconContext.Provider>
				{label}
			</Text.BodyLarge>
		</button>
	)
}
