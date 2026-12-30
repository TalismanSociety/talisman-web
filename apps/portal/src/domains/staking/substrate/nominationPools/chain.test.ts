// @vitest-environment node
import { readFileSync } from "node:fs"
import { gunzipSync } from "node:zlib"
import { getLookupFn } from "@polkadot-api/metadata-builders"
import { decAnyMetadata, unifyMetadata } from "@polkadot-api/substrate-bindings"
import { firstValueFrom } from "rxjs"
import { afterEach, expect, it, vi } from "vitest"

import type { ChainRuntime } from "@/domains/chains/chain-runtime"
import { bumpChainReadId } from "@/domains/common/chainReadId"

import { pendingRewards } from "./chain"

const ALICE = "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY"
const ALICE_KEY = "0xd43593c715fdd31c61141abd04a99fd6822c8558854ccde39a5684e7a56da27d"

const runtimeOf = (chain: string) => {
	const metadata = new Uint8Array(
		gunzipSync(readFileSync(new URL(`./fixtures/${chain}-metadata.scale.gz`, import.meta.url)))
	)
	const request = vi.fn(async () => "0x37c69839e8cbd2cb7600000000000000")
	const declaredCall = vi.fn(async () => 7n)
	const runtime = {
		lookup: getLookupFn(unifyMetadata(decAnyMetadata(metadata))),
		client: { _request: request },
		api: { apis: { NominationPoolsApi: { pending_rewards: declaredCall } } },
	} as unknown as ChainRuntime
	return { runtime, request, declaredCall }
}

afterEach(() => {
	vi.restoreAllMocks()
})

it("asks the Avail node for the pending rewards its metadata does not declare", async () => {
	const { runtime, request, declaredCall } = runtimeOf("avail")
	await expect(firstValueFrom(pendingRewards(runtime, ALICE))).resolves.toBe(
		2_191_402_826_230_794_864_183n
	)
	expect(request).toHaveBeenCalledWith("state_call", [
		"NominationPoolsApi_pending_rewards",
		ALICE_KEY,
	])
	expect(declaredCall).not.toHaveBeenCalled()
})

it.each(["polkadot-asset-hub", "kusama-asset-hub", "vara"])(
	"uses the declared pending rewards call on %s",
	async (chain) => {
		const { runtime, request } = runtimeOf(chain)
		await expect(firstValueFrom(pendingRewards(runtime, ALICE))).resolves.toBe(7n)
		expect(request).not.toHaveBeenCalled()
	}
)

it.each([
	["rejects", () => Promise.reject(new Error("Rate limited"))],
	[
		"throws",
		() => {
			throw new Error("Rate limited")
		},
	],
])(
	"reports rewards as unavailable when the read %s, then reads them again on the next refresh",
	async (_, fail) => {
		vi.spyOn(console, "error").mockImplementation(() => {})
		const { runtime, declaredCall } = runtimeOf("vara")
		declaredCall.mockImplementationOnce(fail)
		const seen: (bigint | undefined)[] = []
		const subscription = pendingRewards(runtime, ALICE).subscribe((rewards) => seen.push(rewards))
		await vi.waitFor(() => expect(seen).toEqual([undefined]))

		bumpChainReadId()
		await vi.waitFor(() => expect(seen).toEqual([undefined, 7n]))
		subscription.unsubscribe()
	}
)
