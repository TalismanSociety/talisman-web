import type { DetailedHTMLProps, InputHTMLAttributes } from "react"

import { Surface } from "./Surface"

export type RadioButtonProps = DetailedHTMLProps<
	InputHTMLAttributes<HTMLInputElement>,
	HTMLInputElement
>

export const RadioButton = (props: RadioButtonProps) => {
	return (
		<Surface
			as="input"
			type="radio"
			checked={props.checked}
			className="inline-flex appearance-none rounded-[0.8rem] size-[1.6rem] checked:before:block checked:before:m-auto checked:before:size-[0.8rem] checked:before:rounded-[0.4rem] checked:before:bg-[#d5ff5c]"
		/>
	)
}
