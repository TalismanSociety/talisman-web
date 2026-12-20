import type { DetailedHTMLProps, HTMLAttributes, PropsWithChildren } from "react"
import { cn } from "@/util/cn"

import { Text } from "./Text"

type HrProps = PropsWithChildren<DetailedHTMLProps<HTMLAttributes<HTMLHRElement>, HTMLHRElement>>

export const Hr = ({ children, ...props }: HrProps) => {
	const line = "h-0 border-0 border-b border-solid border-gray-750"
	if (!children) {
		return <hr {...props} className={cn(line, props.className)} />
	}

	return (
		<div {...props} className={cn("flex items-center gap-[1.6rem]", props.className)}>
			<div className={cn(line, "flex-1")} />
			<Text.Body>{children}</Text.Body>
			<div className={cn(line, "flex-1")} />
		</div>
	)
}
