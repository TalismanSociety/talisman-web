import isPropValid from "@emotion/is-prop-valid"
import { MotionConfig } from "motion/react"
import type { PropsWithChildren } from "react"
import { ThemeProvider, theme } from "@/ui/theme"

const Provider = ({ children }: PropsWithChildren) => (
	<ThemeProvider theme={theme.greenDark}>
		<MotionConfig isValidProp={isPropValid}>{children}</MotionConfig>
	</ThemeProvider>
)

export default Provider
