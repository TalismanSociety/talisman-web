import { execFileSync } from "node:child_process"
import { annotate, type Deployment } from "./annotation.ts"

const repo = "https://api.github.com/repos/TalismanSociety/talisman-web"
const builds =
	"https://dash.cloudflare.com/5c3dd225e748d81d16347cd473f450b2/workers/services/view/talisman-portal/production/builds"
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
const productionTag = /^production-\d{4}-\d{2}-\d{2}-\d{6}$/

type Release = {
	tag_name: string
	target_commitish: string
	published_at: string | null
	draft: boolean
	prerelease: boolean
	author: { login: string }
}

type Check = {
	app: { id: number } | null
	name: string
	head_sha: string
	status: string
	conclusion: string | null
	external_id: string
	details_url: string
	completed_at: string | null
	output: { summary: string | null }
}

const productionSuccess = (check: Check, sha: string) => {
	const version = check.output?.summary?.match(/^Version ID: (.+)$/m)?.[1]
	return (
		check.app?.id === 85455 &&
		check.name === "Workers Builds: talisman-portal" &&
		check.head_sha === sha &&
		check.status === "completed" &&
		check.conclusion === "success" &&
		uuid.test(check.external_id) &&
		check.details_url === `${builds}/${check.external_id}` &&
		version &&
		uuid.test(version)
	)
}

const github = async <T>(token: string, path: string): Promise<T> => {
	const response = await fetch(`${repo}/${path}`, {
		headers: { Authorization: `Bearer ${token}` },
		redirect: "error",
	})
	if (!response.ok) throw new Error(`GitHub ${path} failed (HTTP ${response.status})`)
	return response.json()
}

const githubTime = (value: string | null) => {
	if (!value || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(value)) return Number.NaN
	const time = Date.parse(value)
	return Number.isFinite(time) && new Date(time).toISOString() === value.replace("Z", ".000Z")
		? time
		: Number.NaN
}

const confirmation = async (
	token: string,
	sha: string,
	published: number
): Promise<Deployment | undefined> => {
	let earliest: string | undefined
	for (let page = 1; ; page++) {
		const { check_runs }: { check_runs: Check[] } = await github(
			token,
			`commits/${sha}/check-runs?filter=all&per_page=100&page=${page}`
		)
		for (const check of check_runs) {
			if (!productionSuccess(check, sha)) continue
			const time = check.completed_at
			const completed = githubTime(time)
			if (!time || !Number.isFinite(completed))
				throw new Error("Invalid Cloudflare confirmation time")
			if (completed < published) continue
			if (!earliest || time < earliest) earliest = time
		}
		if (check_runs.length < 100) break
	}
	return earliest ? { sha, completedAt: earliest } : undefined
}

const releasedWithObserver = (tag: string, target: string) => {
	const git = (...args: string[]) =>
		execFileSync("git", args, {
			encoding: "utf8",
			env: { ...process.env, GITHUB_TOKEN: undefined, POSTHOG_ANNOTATIONS_KEY: undefined },
		}).trim()
	const sha = git("rev-parse", "--verify", `refs/tags/${tag}^{commit}`)
	if (sha !== target) throw new Error(`Release target does not match ${tag}`)
	if (!git("ls-tree", "--name-only", sha, "--", ".github/workflows/posthog-annotations.yml"))
		return undefined
	git("merge-base", "--is-ancestor", sha, "refs/remotes/origin/production")
	return sha
}

async function* publishedReleases(token: string) {
	for (let page = 1; ; page++) {
		const releases: Release[] = await github(token, `releases?per_page=100&page=${page}`)
		for (const release of releases) {
			if (
				release.draft ||
				release.prerelease ||
				!release.published_at ||
				release.author.login !== "github-actions[bot]" ||
				!productionTag.test(release.tag_name)
			)
				continue
			yield {
				tag: release.tag_name,
				target: release.target_commitish,
				published: githubTime(release.published_at),
			}
		}
		if (releases.length < 100) break
	}
}

export const observe = async (
	token: string,
	key: string,
	selected: string,
	resolveRelease = releasedWithObserver
) => {
	if (!token || !key) throw new Error("GITHUB_TOKEN and POSTHOG_ANNOTATIONS_KEY are required")
	if (selected && !productionTag.test(selected))
		throw new Error("Expected a production release tag")
	const since = Date.now() - 7 * 24 * 60 * 60 * 1000
	const failures: string[] = []
	for await (const { tag, target, published } of publishedReleases(token)) {
		if (selected ? selected !== tag : published < since) continue
		try {
			if (!/^[0-9a-f]{40}$/.test(target) || !Number.isFinite(published))
				throw new Error("Invalid release SHA or publication time")
			const sha = resolveRelease(tag, target)
			if (!sha) continue
			const deployment = await confirmation(token, sha, published)
			if (!deployment) {
				console.log(`${tag} at ${sha}: no confirmed production build since publication`)
				continue
			}
			const result = await annotate(key, deployment)
			console.log(`${sha} at ${deployment.completedAt}: ${result}`)
			if (selected) return
		} catch (error) {
			const reason =
				error instanceof Error && error.constructor === Error ? error.message : "Request failed"
			failures.push(`${tag}: ${reason}`)
		}
	}
	if (failures.length) throw new Error(failures.join("\n"))
	if (selected) throw new Error(`No eligible confirmed deployment for ${selected}`)
}

if (import.meta.main) {
	const { GITHUB_TOKEN, POSTHOG_ANNOTATIONS_KEY, RELEASE_TAG, GITHUB_EVENT_NAME } = process.env
	if (GITHUB_EVENT_NAME === "workflow_dispatch" && !RELEASE_TAG)
		throw new Error("Missing production tag")
	await observe(GITHUB_TOKEN ?? "", POSTHOG_ANNOTATIONS_KEY ?? "", RELEASE_TAG ?? "")
}
