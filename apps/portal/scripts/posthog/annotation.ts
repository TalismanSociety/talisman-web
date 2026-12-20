import { POSTHOG_PROJECT_ID, POSTHOG_UI_HOST } from "../../src/domains/analytics/posthogProject.ts"

export type Deployment = { sha: string; completedAt: string }

type Annotation = {
	content: string
	date_marker: string
	scope: string
	deleted?: boolean
}

const endpoint = `${POSTHOG_UI_HOST}/api/projects/${POSTHOG_PROJECT_ID}/annotations/`

export const annotate = async (key: string, { sha, completedAt }: Deployment) => {
	const content = `Release ${sha.slice(0, 7)}`
	const headers = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }
	const matches: Annotation[] = []
	const active = (item: Annotation) =>
		item.content === content && item.scope === "project" && !item.deleted
	let offset = 0
	for (;;) {
		const query = new URLSearchParams({ search: content, limit: "100", offset: String(offset) })
		const response = await fetch(`${endpoint}?${query}`, { headers, redirect: "error" })
		if (!response.ok) throw new Error(`PostHog list failed (HTTP ${response.status})`)
		const { results, next }: { results: Annotation[]; next: string | null } = await response.json()
		if (!Array.isArray(results)) throw new Error("Invalid PostHog annotation list")
		for (const item of results) {
			if (active(item)) matches.push(item)
		}
		if (next === null) break
		if (typeof next !== "string" || !next || !results.length)
			throw new Error("Invalid PostHog pagination")
		offset += results.length
	}

	const sameMarker = (item: Annotation) =>
		active(item) && Date.parse(item.date_marker) === Date.parse(completedAt)
	if (matches.length) {
		if (matches.length !== 1 || !matches.every(sameMarker))
			throw new Error(`Conflicting project annotations for ${content}`)
		return "already present"
	}

	const response = await fetch(endpoint, {
		method: "POST",
		headers,
		redirect: "error",
		body: JSON.stringify({ content, date_marker: completedAt, scope: "project" }),
	})
	if (!response.ok) throw new Error(`PostHog create failed (HTTP ${response.status})`)
	if (!sameMarker(await response.json())) throw new Error(`PostHog did not confirm ${content}`)
	return "created"
}
