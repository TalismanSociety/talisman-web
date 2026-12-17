import { EventEmitter } from "node:events"
import type { WalletConnectProvider } from "@kheopskit/core"
import type { RequestArguments } from "@walletconnect/universal-provider"

const POLKADOT_ASSET_HUB = "polkadot:68d56f15f85d3136970ec16946040bc1"

type Eip155Account = `eip155:${number}:${string}`

type Session = {
	walletName: string
	addresses: string[]
	evm?: { accounts: [Eip155Account, ...Eip155Account[]]; unresponsive?: boolean }
}

export const walletConnectRequests: (RequestArguments & { chain?: string })[] = []

let pairings = 0
let defaultChainId = 1
let unresponsive = false

class FakeProvider extends EventEmitter implements WalletConnectProvider {
	session?: WalletConnectProvider["session"]
	client = Object.assign(new EventEmitter(), {
		request: async <T>({
			chainId,
			request,
		}: Parameters<WalletConnectProvider["client"]["request"]>[0]) => {
			if (!chainId.startsWith("eip155:")) throw new Error("The fake wallet cannot sign")
			walletConnectRequests.push({ method: request.method, chain: chainId })
			return `0x${"5".repeat(130)}` as T
		},
		core: {
			relayer: Object.assign(new EventEmitter(), { connected: true }),
			pairing: { disconnect: async () => undefined },
		},
		proposal: { getAll: () => [] },
	})

	async request(args: RequestArguments, chain?: string) {
		walletConnectRequests.push({ ...args, chain })
		if (unresponsive) throw new Error("The fake WalletConnect wallet does not answer")
		if (args.method === "eth_chainId") return defaultChainId
		return `0x${"5".repeat(130)}`
	}

	setDefaultChain(chain: string) {
		defaultChainId = Number(chain.split(":")[1])
		this.emit("chainChanged", String(defaultChainId))
		this.emit(
			"accountsChanged",
			this.session?.namespaces["eip155"]?.accounts
				?.filter((account) => account.startsWith(`eip155:${defaultChainId}:`))
				.map((account) => account.split(":")[2])
		)
	}

	async disconnect() {
		const topic = this.session?.topic
		this.session = undefined
		this.emit("session_delete", { topic })
		this.emit("disconnect", { code: 6000, message: "User disconnected." })
	}

	async connect() {
		this.emit("display_uri", "wc:test@2")
		return new Promise((resolve, reject) =>
			this.once("answer", (error) => (error ? reject(error) : resolve(this.session)))
		)
	}
}

const provider = new FakeProvider()
export const UniversalProvider = { init: async () => provider }

export const pairWalletConnect = ({ walletName, addresses, evm }: Session) => {
	walletConnectRequests.length = 0
	defaultChainId = Number(evm?.accounts[0].split(":")[1] ?? 1)
	unresponsive = evm?.unresponsive ?? false
	provider.session = {
		topic: `fake-walletconnect-session-${++pairings}`,
		peer: { metadata: { name: walletName } },
		namespaces: {
			...(addresses.length && {
				polkadot: {
					accounts: addresses.map((address) => `${POLKADOT_ASSET_HUB}:${address}`),
					methods: ["polkadot_signTransaction", "polkadot_signMessage"],
				},
			}),
			...(evm && {
				eip155: { accounts: evm.accounts, methods: ["personal_sign", "eth_sendTransaction"] },
			}),
		},
	}
	provider.emit("answer")
	provider.emit("session_update")
}

export const updateEthereumAccounts = (
	accounts: Eip155Account[],
	methods = ["personal_sign", "eth_sendTransaction"]
) => {
	if (!provider.session) return
	provider.session.namespaces["eip155"] = { accounts, methods }
	provider.emit("session_update")
}

export const selectEthereumAccounts = (addresses: string[]) => {
	provider.emit("accountsChanged", addresses)
	provider.client.emit("session_event", {
		topic: provider.session?.topic,
		params: {
			chainId: `eip155:${defaultChainId}`,
			event: { name: "accountsChanged", data: addresses },
		},
	})
}

export const endWalletConnectSession = () => provider.disconnect()
export const rejectPairing = () => provider.emit("answer", { code: 5000 })
