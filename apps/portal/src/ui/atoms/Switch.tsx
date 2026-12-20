import type { DetailedHTMLProps, InputHTMLAttributes } from "react"
import { cn } from "@/util/cn"

import { Surface, useSurfaceColor } from "./Surface"

export type SwitchProps = DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>

export const Switch = (props: SwitchProps) => {
	return (
		<Surface
			as="label"
			elevation={(x) => x + 3}
			className="inline-flex w-[3.3rem] rounded-[100dvw] p-[0.2rem] cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#d5ff5c] has-[:focus-visible]:outline-offset-2"
		>
			<input
				{...props}
				type="checkbox"
				className={cn("peer absolute size-0 m-0 opacity-0", props.className)}
			/>
			<div
				className="size-[1.5rem] rounded-[100dvw] [transition:linear_0.125s] peer-checked:bg-[#d5ff5c]! peer-checked:[transform:translateX(100%)]"
				style={{ backgroundColor: useSurfaceColor() }}
			/>
		</Surface>
	)
}
