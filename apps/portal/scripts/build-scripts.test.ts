// @vitest-environment node
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { loadConfigFromFile } from "vite"
import { describe, expect, it } from "vitest"

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8")
const rootScripts = JSON.parse(read("../../../package.json")).scripts
const portalScripts = JSON.parse(read("../package.json")).scripts

const loaded = await loadConfigFromFile(
	{ command: "build", mode: "production" },
	fileURLToPath(new URL("../vite.config.ts", import.meta.url))
)
if (!loaded) throw new Error("Missing Portal Vite config")
const viteConfig = loaded.config

describe("build scripts", () => {
	it("builds the Worker, which Workers Builds deploys with build:portal, with frame-ancestors", () => {
		expect(rootScripts["build:portal"]).toContain(" pnpm --filter @talismn/portal build:worker && ")
		expect(portalScripts["build:worker"]).toBe("pnpm run build && node scripts/frame-ancestors.ts")
	})

	it("uploads the source maps of every build, then strips them, checks the client for server secrets, before the CSP header", () => {
		expect(portalScripts.postbuild).toBe(
			"node scripts/posthog-sourcemaps.ts && node scripts/client-secrets.ts && node scripts/csp-headers.ts"
		)
	})

	it("names the release after the commit that Workers Builds builds", () => {
		expect(rootScripts["build:portal"]).toMatch(/^VITE_APP_COMMIT=\$\{WORKERS_CI_COMMIT_SHA:-\} /)
	})

	const client = viteConfig.environments?.["client"]
	const worker = viteConfig.environments?.["ssr"]

	it("hides client source maps and keeps the Worker's maps linked", () => {
		expect(viteConfig.build?.sourcemap).toBe("hidden")
		expect(client?.build?.sourcemap).toBeUndefined()
		expect(worker?.build?.sourcemap).toBe(true)
	})

	it("keeps Vite 7's browser floor for JS and CSS and leaves the Worker target to Cloudflare", () => {
		const browserFloor = ["chrome107", "edge107", "firefox104", "safari16"]
		expect(client?.build?.target).toEqual(browserFloor)
		expect(viteConfig.build?.cssTarget).toEqual(browserFloor)
		expect(viteConfig.build?.target).toBeUndefined()
		expect(worker?.build?.target).toBeUndefined()
	})

	it("provides Buffer only to browser dependencies in development and production", () => {
		const inject = client?.build?.rolldownOptions?.transform?.inject
		expect(inject?.["Buffer"]).toEqual([expect.stringMatching(/buffer[/\\]index\.js$/), "Buffer"])
		expect(client?.optimizeDeps?.rolldownOptions?.transform?.inject).toEqual(inject)
		expect(viteConfig.build?.rolldownOptions?.transform?.inject).toBeUndefined()
		expect(worker?.build?.rolldownOptions?.transform?.inject).toBeUndefined()
	})
})
