import type { SkeletonProps } from "@/ui/atoms/Skeleton"
import { Skeleton } from "@/ui/atoms/Skeleton"

export const StakeFormSkeleton = (_props: SkeletonProps) => (
	<Skeleton.Surface className="flex min-h-[33.8rem] flex-col justify-between rounded-[1.6rem] p-[3.2rem]">
		<div>
			<Skeleton.Foreground className="mb-[1.6rem] h-[5.5rem]" />
			<div className="mb-[0.8rem] flex justify-between">
				<Skeleton.Foreground className="h-[1.7rem] w-[9.7rem]" />
				<Skeleton.Foreground className="h-[1.7rem] w-[9.7rem]" />
			</div>
			<Skeleton.Foreground className="mb-[0.8rem] h-[6.8rem]" />
			<Skeleton.Foreground className="h-[1.7rem] w-[9.7rem]" />
		</div>
		<Skeleton.Foreground className="h-[4.26334rem]" />
	</Skeleton.Surface>
)
