import { afterEach, expect, it, vi } from "vitest"
import { observe } from "./observe"

const sha = "ee506cd7175f85290edb5eec1749488843fdfdf5"
const tag = "production-2026-12-19-022019"
const release = {
	tag_name: tag,
	target_commitish: sha,
	published_at: "2026-12-19T02:20:20Z",
	author: { login: "github-actions[bot]" },
	draft: false,
	prerelease: false,
}
const completedAt = "2026-12-19T02:21:41Z"
const build = "24107a24-c4e0-4df8-b268-a638d6949b49"
const worker =
	"https://dash.cloudflare.com/5c3dd225e748d81d16347cd473f450b2/workers/services/view/talisman-portal/production"
const success = {
	app: { id: 85455 },
	name: "Workers Builds: talisman-portal",
	head_sha: sha,
	status: "completed",
	conclusion: "success",
	completed_at: completedAt,
	external_id: build,
	details_url: `${worker}/builds/${build}`,
	output: { summary: "\nVersion ID: e1148440-ac03-476e-9ada-44d7b0213087\n" },
}
const marker = { content: "Release ee506cd", date_marker: completedAt, scope: "project" }
const annotations = "https://us.posthog.com/api/projects/13668/annotations/"
const github = "https://api.github.com/repos/TalismanSociety/talisman-web"

afterEach(() => {
	vi.unstubAllGlobals()
	vi.useRealTimers()
})

const setup = (checks: unknown[], releases = [release]) => {
	vi.useFakeTimers({ now: new Date("2026-12-20") })
	const api = {
		annotations: [] as (typeof marker & { deleted?: boolean })[],
		writes: [] as (typeof marker)[],
	}
	const respond = async (url: string, options: RequestInit) => {
		expect(options.redirect).toBe("error")
		const auth = new Headers(options.headers).get("Authorization")
		if (url.startsWith(`${github}/`)) {
			expect(auth).toBe("Bearer github")
			const page = Number(new URL(url).searchParams.get("page"))
			const start = (page - 1) * 100
			if (url.startsWith(`${github}/releases?`))
				return Response.json(releases.slice(start, start + 100))
			expect(url).toBe(`${github}/commits/${sha}/check-runs?filter=all&per_page=100&page=${page}`)
			return Response.json({ check_runs: checks.slice(start, start + 100) })
		}
		expect(auth).toBe("Bearer posthog")
		expect(url.split("?")[0]).toBe(annotations)
		if (options.method === "POST") {
			const saved = JSON.parse(String(options.body))
			api.writes.push(saved)
			api.annotations.push({ ...saved, date_marker: new Date(saved.date_marker).toISOString() })
			return Response.json(saved)
		}
		const offset = Number(new URL(url).searchParams.get("offset"))
		const results = api.annotations.slice(offset, offset + 100)
		const next = offset + results.length < api.annotations.length ? "https://example.org/" : null
		return Response.json({ results, next })
	}
	const request = vi.fn(respond)
	vi.stubGlobal("fetch", request)
	return { api, request, respond }
}

const run = (selected = "") => observe("github", "posthog", selected, () => sha)

it("records the first production success once across pages and delayed retries", async () => {
	const preview = { ...success, details_url: `${worker}/previews/production/builds/${build}` }
	const later = { ...success, completed_at: "2026-12-19T03:00:00Z" }
	const { api } = setup(
		[
			later,
			...Array(99).fill(preview),
			success,
			{ ...success, completed_at: "2026-10-30T11:15:44Z" },
		],
		[...Array(100).fill({ ...release, prerelease: true }), release]
	)
	api.annotations.push(
		{ ...marker, deleted: true },
		...Array(99).fill({ ...marker, scope: "dashboard" })
	)
	await run()
	await run(tag)
	expect(api.writes).toEqual([marker])
})

it("ignores previews, incomplete checks, failures and mismatched evidence", async () => {
	const { api, request } = setup(
		[
			{ details_url: `${worker}/previews/production/builds/${build}` },
			{ details_url: `${worker}/previews/main/builds/${build}` },
			{ details_url: `https://example.org/builds/${build}` },
			{ app: null },
			{ app: { id: 1 } },
			{ name: "Workers Builds: staging" },
			{ status: "in_progress" },
			{ completed_at: "2026-12-19T02:20:19Z" },
			{ external_id: "e1148440-ac03-476e-9ada-44d7b0213087" },
			{ conclusion: "failure" },
			{ head_sha: "a".repeat(40) },
			{ external_id: "wrong" },
			{ output: { summary: null } },
			{ output: { summary: "Version ID: not-a-uuid" } },
		].map((change) => ({ ...success, ...change }))
	)
	await run()
	expect(api.writes).toEqual([])
	expect(request.mock.calls.every(([url]) => url.startsWith(github))).toBe(true)
	await expect(run(tag)).rejects.toThrow()
})

it("fails on invalid confirmation time and conflicting active annotations", async () => {
	const { api } = setup([{ ...success, completed_at: "2026-02-30T12:34:56Z" }])
	await expect(run()).rejects.toThrow()
	expect(api.writes).toEqual([])
	const conflict = setup([success]).api
	conflict.annotations.push({ ...marker, date_marker: release.published_at })
	await expect(run()).rejects.toThrow()
	expect(conflict.writes).toEqual([])
})

it("recovers a lost create response without duplicating the marker", async () => {
	const { api, request, respond } = setup([success])
	request.mockImplementation(async (url, options) => {
		const response = await respond(url, options)
		if (options.method === "POST") throw new Error("Connection lost")
		return response
	})
	await expect(run()).rejects.toThrow()
	await run()
	expect(api.writes).toHaveLength(1)
})

it("reports a denied request without logging the response body", async () => {
	const { api, request, respond } = setup([success])
	request.mockImplementation((url, options) =>
		url.startsWith(annotations)
			? Promise.resolve(new Response("private", { status: 403 }))
			: respond(url, options)
	)
	await expect(run()).rejects.toThrow(new Error(`${tag}: PostHog list failed (HTTP 403)`))
	expect(api.writes).toHaveLength(0)
})

it("requires a published production release and the observer at the deployed commit", async () => {
	const { api, request } = setup(
		[success],
		[
			{ ...release, draft: true },
			{ ...release, prerelease: true },
			{ ...release, tag_name: "staging-2026-12-19-022019" },
			{ ...release, author: { login: "other" } },
			release,
		]
	)
	const inactive = vi.fn(() => undefined)
	await observe("github", "posthog", "", inactive)
	expect(inactive.mock.calls).toEqual([[tag, sha]])
	await expect(observe("github", "posthog", tag, inactive)).rejects.toThrow()
	expect(request.mock.calls.every(([url]) => url.startsWith(`${github}/releases?`))).toBe(true)
	expect(api.writes).toEqual([])
})

it("fails closed when a list response has no pagination information", async () => {
	const { request, respond, api } = setup([success])
	request.mockImplementation((url, options) =>
		url.startsWith(annotations)
			? Promise.resolve(Response.json({ results: [] }))
			: respond(url, options)
	)
	await expect(run()).rejects.toThrow("Invalid PostHog pagination")
	expect(api.writes).toEqual([])
})

it("accepts a confirmation in the same second as publication", async () => {
	const { api } = setup([{ ...success, completed_at: release.published_at }])
	await run()
	expect(api.writes).toEqual([{ ...marker, date_marker: release.published_at }])
})

it("rejects arbitrary dispatch input before sending any requests", async () => {
	const { request } = setup([success])
	await expect(run("refs/heads/main")).rejects.toThrow()
	expect(request).not.toHaveBeenCalled()
})

it("recovers older eligible tags only on explicit request", async () => {
	const { api } = setup([success])
	vi.setSystemTime(new Date("2027-01-01"))
	await run()
	expect(api.writes).toEqual([])
	await run(tag)
	expect(api.writes).toEqual([marker])
})
