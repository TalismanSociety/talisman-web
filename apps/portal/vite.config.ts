import path from "node:path"
import { fileURLToPath } from "node:url"
import { cloudflare } from "@cloudflare/vite-plugin"
import babel from "@rolldown/plugin-babel"
import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin, type Rolldown } from "vite"
import svgr from "vite-plugin-svgr"
import wasm from "vite-plugin-wasm"

const viteSevenBrowserFloor = ["chrome107", "edge107", "firefox104", "safari16"]

const browserPolyfills = {
	transform: {
		inject: { Buffer: [fileURLToPath(import.meta.resolve("buffer/index.js")), "Buffer"] },
	},
} satisfies Rolldown.RolldownOptions

const isBrowser = (environment: { name: string }) => environment.name === "client"

const inBrowser = (plugin: Plugin): Plugin => ({ ...plugin, applyToEnvironment: isBrowser })

export default defineConfig({
	build: { sourcemap: "hidden", cssTarget: viteSevenBrowserFloor },
	environments: {
		client: {
			build: { target: viteSevenBrowserFloor, rolldownOptions: browserPolyfills },
			optimizeDeps: { rolldownOptions: browserPolyfills },
		},
		ssr: { build: { sourcemap: true } },
	},
	optimizeDeps: {
		// getting dev error without this setting
		exclude: ["node_modules/.vite/deps"],
	},
	plugins: [
		cloudflare({ viteEnvironment: { name: "ssr" } }),
		tailwindcss(),
		tanstackStart({
			spa: { enabled: true, prerender: { outputPath: "/index" } },
			router: { routeFileIgnorePattern: "\\.test\\.tsx?$" },
		}),
		react({ jsxImportSource: "@emotion/react" }),
		babel({ plugins: ["@emotion/babel-plugin"] }),
		svgr(),
		inBrowser(wasm()),
	],
	server: { allowedHosts: [".orb.local"] },
	preview: { host: "127.0.0.1" },
	worker: {
		// https://github.com/vitejs/vite/pull/12629
		format: "es",
	},
	resolve: {
		alias: {
			"@": path.resolve(import.meta.dirname, "./src"),
		},
	},
})
