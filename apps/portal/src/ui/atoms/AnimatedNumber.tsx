import { animate as count, motion, useMotionValue, useTransform } from "motion/react"
import { useLayoutEffect, useMemo } from "react"

export type AnimatedNumberProps = {
	start?: number
	end: number
	animate?: boolean
	decimals?: number
	formatter?: ((value: number) => string) | Intl.NumberFormat
}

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
				minimumFractionDigits: decimals,
				maximumFractionDigits: decimals,
			})
		).format
	}, [formatter, decimals])

	useLayoutEffect(() => {
		value.jump(start)
	}, [value, start, format])

	useLayoutEffect(() => {
		if (!animate) {
			value.jump(end)
			return
		}

		const delta = end - value.get()
		if (!delta) return

		const animation =
			Math.abs(delta) > 999
				? count(value, [value.get(), end - Math.sign(delta) * 333, end], {
						duration: 0.4,
						ease: ["linear", easeOutExpo],
					})
				: count(value, end, { duration: 0.4, ease: easeOutExpo })
		return () => animation.stop()
	}, [animate, end, start, format, value])

	const text = useTransform(value, (current) => format(Number(current.toFixed(decimals))))
	return <motion.span>{text}</motion.span>
}
