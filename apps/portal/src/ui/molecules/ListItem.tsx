import type { HTMLMotionProps } from "motion/react"
import { motion } from "motion/react"
import type { ReactNode } from "react"
import { cn } from "@/util/cn"

import { Text } from "../atoms/Text"

export type ListItemProps = HTMLMotionProps<"article"> & {
	headlineContent: ReactNode
	overlineContent?: ReactNode
	supportingContent?: ReactNode
	leadingContent?: ReactNode
	trailingContent?: ReactNode
	revealTrailingContentOnHover?: boolean
}

export const ListItem = ({
	headlineContent,
	overlineContent,
	supportingContent,
	leadingContent,
	trailingContent,
	...props
}: ListItemProps) => {
	return (
		<motion.article
			animate="initial"
			whileHover="hover"
			{...props}
			className={cn("flex items-center gap-[0.8rem] px-[1.6rem] py-[1.3rem]", props.className)}
		>
			{leadingContent && (
				<div className="flex justify-center justify-items-center">{leadingContent}</div>
			)}
			<header className="flex-1 overflow-hidden">
				{overlineContent && <Text.BodySmall as="div">{overlineContent}</Text.BodySmall>}
				<Text.Body as="div" alpha="high">
					{headlineContent}
				</Text.Body>
				{supportingContent && <Text.BodySmall as="div">{supportingContent}</Text.BodySmall>}
			</header>
			{trailingContent && (
				<motion.div
					variants={{
						initial: {
							opacity: props.revealTrailingContentOnHover ? 0 : 1,
							transition: { duration: 0 },
						},
						hover: { opacity: 1 },
					}}
					className="flex justify-center justify-items-center"
				>
					{trailingContent}
				</motion.div>
			)}
		</motion.article>
	)
}
