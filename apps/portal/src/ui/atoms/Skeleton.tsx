import { cn } from "@/util/cn"
import { useSurfaceColor, useSurfaceColorAtElevation } from "./Surface"

export type SkeletonProps = React.DetailedHTMLProps<
	React.HTMLAttributes<HTMLDivElement>,
	HTMLDivElement
> & {
	animate?: boolean
}

export const Skeleton = {
	Surface: ({ animate = true, ...props }: SkeletonProps) => (
		<div
			{...props}
			className={cn("rounded-[1.2rem]", animate && "animate-pulse", props.className)}
			style={{ background: useSurfaceColor(), ...props.style }}
		/>
	),
	Foreground: ({ animate, ...props }: SkeletonProps) => (
		<div
			{...props}
			className={cn("rounded-[1.2rem]", animate && "animate-pulse", props.className)}
			style={{ backgroundColor: useSurfaceColorAtElevation((x) => x + 1), ...props.style }}
		/>
	),
}
