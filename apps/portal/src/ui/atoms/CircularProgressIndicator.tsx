import { Loader } from "@/icons"
import { cn } from "@/util/cn"

export type CircularProgressIndicatorProps = {
	className?: string
	size?: string | number
}

export const CircularProgressIndicator = (props: CircularProgressIndicatorProps) => (
	<Loader className={cn("portal-loader", props.className)} size={props.size} />
)
