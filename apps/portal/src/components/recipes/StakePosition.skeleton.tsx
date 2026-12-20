import type { SkeletonProps } from "@/ui/atoms/Skeleton"
import { Skeleton } from "@/ui/atoms/Skeleton"
import { Text } from "@/ui/atoms/Text"
import { ListItem } from "@/ui/molecules/ListItem"
import { cn } from "@/util/cn"

export const StakePositionSkeleton = (props: SkeletonProps) => (
	<Skeleton.Surface
		{...props}
		animate={props.animate}
		className={cn("rounded-[0.8rem]", props.className)}
	>
		<ListItem
			leadingContent={<Skeleton.Foreground className="size-[4rem] rounded-[2rem]" />}
			headlineContent={
				<Text.Body>
					<Skeleton.Foreground className="mb-[0.25em] h-[0.75em] w-[80px]" />
				</Text.Body>
			}
			supportingContent={
				<Text.Body>
					<Skeleton.Foreground className="h-[0.75em] w-[140px]" />
				</Text.Body>
			}
			trailingContent={
				<div className="flex flex-col items-end">
					<Text.BodyLarge as="div" className="font-bold">
						<Skeleton.Foreground className="mb-[0.25em] h-[0.75em] w-[80px]" />
					</Text.BodyLarge>
					<Skeleton.Foreground className="h-[0.75em] w-[60px]" />
				</div>
			}
		/>
	</Skeleton.Surface>
)
