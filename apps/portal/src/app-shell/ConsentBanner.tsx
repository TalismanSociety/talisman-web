import { useId } from "react"
import {
	openPrivacySettings,
	usePrivacySettingsOpen,
} from "@/components/widgets/PrivacySettings/privacySettingsOpen"
import { acceptAll, rejectAll, useConsent } from "@/domains/analytics/consent"
import { Button } from "@/ui/atoms/Button"
import { Text } from "@/ui/atoms/Text"
import { useTheme } from "@/ui/theme"

const PILL = "rounded-[2.4rem]"

export const ConsentBanner = () => {
	const theme = useTheme()
	const consent = useConsent()
	const settingsOpen = usePrivacySettingsOpen()
	const messageId = useId()

	if (consent !== null || settingsOpen) return null

	return (
		<section
			aria-labelledby={messageId}
			className="fixed right-[1.6rem] bottom-[1.6rem] left-[1.6rem] z-11 flex flex-col gap-[1.6rem] rounded-[1.2rem] border border-solid p-[2.4rem] sm:right-[2.4rem] sm:bottom-[2.4rem] sm:left-auto sm:w-[40rem]"
			style={{ borderColor: theme.color.onBackground, backgroundColor: theme.color.background }}
		>
			<Text.Body id={messageId} as="p" alpha="high">
				We use cookies to help improve your experience.
			</Text.Body>
			<div className="grid grid-cols-[repeat(3,1fr)] gap-[0.8rem] [&>*]:w-full">
				<Button variant="outlined" className={PILL} onClick={rejectAll}>
					Reject
				</Button>
				<Button variant="outlined" className={PILL} onClick={openPrivacySettings}>
					Settings
				</Button>
				<Button className={PILL} onClick={acceptAll}>
					Accept
				</Button>
			</div>
		</section>
	)
}
