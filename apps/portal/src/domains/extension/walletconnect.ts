import { type WalletConnectNetwork, walletConnect } from "@kheopskit/core/walletconnect"
import { environmentOf } from "@/domains/analytics/environment"
import { evmChains } from "./evmChains"

const appName = import.meta.env.VITE_APPLICATION_NAME ?? "Talisman"

const origin = globalThis.location?.origin ?? "https://app.talisman.xyz"

const PRODUCTION_PROJECT_ID = "bf8b7e7ceb10eb8c769504ea0b547565"
const STAGING_PROJECT_ID = "95873e3ae0aa053a36f2eebfe6d8a78f"

export const walletConnectProjectIdOf = (hostname: string) =>
	environmentOf(hostname) === "production" ? PRODUCTION_PROJECT_ID : STAGING_PROJECT_ID

const polkadotAssetHub = "polkadot:68d56f15f85d3136970ec16946040bc1"
const otherPolkadotNetworks = {
	"Kusama Asset Hub": "polkadot:48239ef607d7928874027a43a6768920",
	Polkadot: "polkadot:91b171bb158e2d3848fa23a9f1c25182",
	Kusama: "polkadot:b0a8d493285c2df73290dfb7e61f870f",
	Astar: "polkadot:9eb76c5184c4ab8679d2d5d819fdf90b",
	Vara: "polkadot:fe1b4c55fd4d668101126434206571a7",
	Bittensor: "polkadot:2f0555cc76fc2840a25a6ea3b9637146",
} as const

export const portalWalletConnect = walletConnect({
	projectId: walletConnectProjectIdOf(new URL(origin).hostname),
	metadata: {
		name: appName,
		description: "Talisman Portal",
		url: origin,
		icons: [`${origin}/apple-touch-icon.png`],
	},
	networks: [
		{ caipNetworkId: polkadotAssetHub },
		...Object.values(otherPolkadotNetworks).map((caipNetworkId) => ({ caipNetworkId })),
		...evmChains.map<WalletConnectNetwork>(({ id, rpcUrls }) => ({
			caipNetworkId: `eip155:${id}`,
			rpcUrl: rpcUrls.default.http[0],
		})),
	],
})
