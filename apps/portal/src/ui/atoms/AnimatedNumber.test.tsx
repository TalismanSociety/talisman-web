import { act, render } from "@testing-library/react"
import { Suspense } from "react"
import { afterAll, describe, expect, it, vi } from "vitest"
import { AnimatedNumber } from "./AnimatedNumber"

vi.hoisted(() => vi.useFakeTimers())
afterAll(() => vi.useRealTimers())

const advance = (ms: number) =>
	act(async () => {
		await vi.advanceTimersByTimeAsync(ms)
	})

describe("AnimatedNumber", () => {
	it("counts from the start and retargets from the displayed value", async () => {
		const { container, rerender } = render(<AnimatedNumber start={10} end={100} />)
		expect(container.textContent).toBe("10")
		await advance(96)
		const current = Number(container.textContent)
		expect(current).toBeGreaterThan(10)
		expect(current).toBeLessThan(100)

		rerender(<AnimatedNumber start={10} end={20} />)
		expect(Number(container.textContent)).toBe(current)
		await advance(100)
		expect(Number(container.textContent)).toBeLessThan(current)
		expect(Number(container.textContent)).toBeGreaterThan(20)
		await advance(350)
		expect(container.textContent).toBe("20")
	})

	it("keeps settled balances and shows the latest currency after loading", async () => {
		const pending = new Promise(() => {})
		const Balances = ({ currency }: { currency: string | null }) => {
			if (!currency) throw pending
			const format = (value: number) => currency + value.toFixed(2)
			return (
				<>
					<AnimatedNumber end={512.34} decimals={2} />
					<AnimatedNumber end={0} formatter={format} />
					<AnimatedNumber animate={false} end={123} formatter={format} />
				</>
			)
		}
		const view = (currency: string | null) => (
			<Suspense fallback="Loading">
				<Balances currency={currency} />
			</Suspense>
		)
		const { getByText, rerender } = render(view("$"))
		await advance(450)
		getByText("512.34")
		getByText("$0.00")
		getByText("$123.00")
		rerender(view(null))
		getByText("Loading")
		rerender(view("€"))
		getByText("512.34")
		getByText("€0.00")
		getByText("€123.00")
	})

	it("omits the minus sign when the default format rounds to zero", async () => {
		const { container } = render(<AnimatedNumber end={-0.001} decimals={2} />)
		await advance(450)
		expect(container.textContent).toBe("0.00")
	})

	it("replays in the new currency even when the amount is unchanged", async () => {
		const amount = (currency: string) => (
			<AnimatedNumber
				end={512.346}
				decimals={2}
				formatter={(value) => currency + value.toFixed(2)}
			/>
		)
		const { container, rerender } = render(amount("$"))
		await advance(450)
		expect(container.textContent).toBe("$512.35")
		rerender(amount("€"))
		expect(container.textContent).toBe("€0.00")
		await advance(450)
		expect(container.textContent).toBe("€512.35")
	})

	it("groups large amounts and eases into the final balance", async () => {
		const { container } = render(<AnimatedNumber end={2000} decimals={2} />)
		await advance(100)
		expect(Number(container.textContent)).toBeGreaterThan(0)
		expect(Number(container.textContent)).toBeLessThan(1000)
		await advance(360)
		expect(container.textContent).toBe("2,000.00")
	})

	it("shows disabled updates immediately with the supplied number format", () => {
		const formatter = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2 })
		const amount = (end: number) => (
			<AnimatedNumber end={end} animate={false} decimals={2} formatter={formatter} />
		)
		const { container, rerender } = render(amount(1245.5))
		expect(container.textContent).toBe("1.245,50")
		rerender(amount(76.25))
		expect(container.textContent).toBe("76,25")
	})
})
