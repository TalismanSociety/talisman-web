import { createLink } from "@tanstack/react-router"
import type { AnchorHTMLAttributes, ElementType } from "react"
import { Zap } from "@/icons"
import type { ButtonProps } from "@/ui/atoms/Button"
import { Button } from "@/ui/atoms/Button"
import { cn } from "@/util/cn"

const StakeButton = <T extends ElementType>(props: Omit<ButtonProps<T>, "children">) => (
	// @ts-expect-error
	<Button
		{...props}
		variant="surface"
		leadingIcon={<Zap />}
		className={cn("text-primary", props["className"])}
	>
		Stake
	</Button>
)

export const StakeLinkButton = createLink((props: AnchorHTMLAttributes<HTMLAnchorElement>) => (
	<StakeButton as="a" {...props} />
))

export default StakeButton
