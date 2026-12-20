import { createContext, useContext } from "react"
import { cn } from "@/util/cn"

import { Text } from "../atoms/Text"

export type DescriptionListProps = React.DetailedHTMLProps<
	React.HTMLAttributes<HTMLDListElement>,
	HTMLDListElement
> & {
	emphasis?: "term" | "details"
}

const DescriptionListContext = createContext<{
	emphasis: "term" | "details"
}>({ emphasis: "term" })

const Term = (props: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>) => (
	<Text.Body
		as="dt"
		alpha={useContext(DescriptionListContext).emphasis === "term" ? "high" : undefined}
		{...props}
	/>
)

const Details = (
	props: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>
) => (
	<Text.Body
		as="dd"
		alpha={useContext(DescriptionListContext).emphasis === "details" ? "high" : undefined}
		{...props}
		className={cn("flex flex-col items-end text-end", props.className)}
	/>
)

const Description = (
	props: React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>
) => <div {...props} className={cn("flex justify-between", props.className)} />

export const DescriptionList = Object.assign(
	(props: DescriptionListProps) => (
		<DescriptionListContext.Provider value={{ emphasis: props.emphasis ?? "term" }}>
			<dl {...props} className={cn("m-0 [&>*+*]:mt-[1.6rem]", props.className)} />
		</DescriptionListContext.Provider>
	),
	{ Description, Term, Details }
)
