import { fireEvent, render, screen } from "@testing-library/react"
import { expect, it } from "vitest"
import { ThemeProvider, theme } from "@/ui/theme"
import { Menu } from "./Menu"

it("ignores outside presses until a nested inert dialog finishes closing", () => {
	render(
		<ThemeProvider theme={theme.greenDark}>
			<Menu>
				<Menu.Button>Accounts</Menu.Button>
				<Menu.Items>
					<dialog open inert />
				</Menu.Items>
			</Menu>
		</ThemeProvider>
	)

	const trigger = screen.getByText("Accounts")
	fireEvent.click(trigger)
	fireEvent.pointerDown(document.documentElement)
	expect(trigger.getAttribute("aria-expanded")).toBe("true")

	screen.getByRole("dialog", { hidden: true }).removeAttribute("open")
	fireEvent.pointerDown(document.documentElement)
	expect(trigger.getAttribute("aria-expanded")).toBe("false")
})
