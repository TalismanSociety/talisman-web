import Logo from "@/assets/logo.svg?react"
import { cn } from "@/util/cn"

export const SiteLogo = ({ responsive }: { responsive?: boolean }) => (
	<div className="flex select-none items-center gap-2">
		<Logo />
		<div className="text-foreground flex items-center gap-1">
			<div
				className={cn(
					"font-surtexpanded text-3xl leading-none",
					responsive ? "hidden lg:block" : ""
				)}
			>
				Talisman
			</div>
			<div
				className={cn(
					"font-surtexpanded text-3xl leading-none",
					responsive ? "lg:text-foreground-dim hidden md:block" : "text-foreground-dim"
				)}
			>
				Portal
			</div>
		</div>
	</div>
)
