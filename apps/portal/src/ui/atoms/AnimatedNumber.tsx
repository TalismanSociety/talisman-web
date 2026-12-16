import { animate as count, motion, useMotionValue, useTransform } from "motion/react"
import { useLayoutEffect, useMemo, useRef } from "react"

export type AnimatedNumberProps = {
	start?: number
	end: number
	animate?: boolean
	decimals?: number
	formatter?: ((value: number) => string) | Intl.NumberFormat
}

const duration = 0.4
const largeChangeThreshold = 999
const easedAmount = 333
const easeOutExpo = (progress: number) => (1 - 2 ** (-10 * progress)) * (1024 / 1023)

export const AnimatedNumber = ({
	start = 0,
	end,
	animate = true,
	decimals = 0,
	formatter,
}: AnimatedNumberProps) => {
	const value = useMotionValue(animate ? start : end)
	const format = useMemo(() => {
		if (typeof formatter === "function") return formatter
		return (
			formatter ??
			new Intl.NumberFormat("en-US", {
				signDisplay: "negative",
				minimumFractionDigits: decimals,
				maximumFractionDigits: decimals,
			})
		).format
	}, [formatter, decimals])

	const previous = useRef({ start, format })

	useLayoutEffect(() => {
		if (previous.current.start !== start || previous.current.format !== format) {
			previous.current = { start, format }
			value.jump(start)
		}

		if (!animate) {
			value.jump(end)
			return
		}

		const delta = end - value.get()
		if (!delta) return

		const animation =
			Math.abs(delta) > largeChangeThreshold
				? count(value, [value.get(), end - Math.sign(delta) * easedAmount, end], {
						duration,
						ease: ["linear", easeOutExpo],
					})
				: count(value, end, { duration, ease: easeOutExpo })
		return () => animation.stop()
	}, [animate, end, start, format, value])

	const text = useTransform(value, (current) => format(Number(current.toFixed(decimals))))
	return <motion.span>{text}</motion.span>
}
