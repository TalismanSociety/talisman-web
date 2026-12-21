import { firstValueFrom, of } from "rxjs"
import { describe, expect, it, vi } from "vitest"

import type { ChainRuntime } from "@/domains/chains/chain-runtime"
import type { StakingLedgerValue } from "@/domains/chains/portal-runtime"

import { chainAddressOf, inFormatOf, spanCountOf } from "./chain"
import { redeemableOf, unlockingOf, validatorPositions$ } from "./positions"

const chainState = vi.hoisted(() => ({
	activeEra: 0,
	ledger: undefined as StakingLedgerValue | undefined,
}))

vi.mock("../nominationPools/chain", async (importOriginal) => ({
	...(await importOriginal<object>()),
	watchActiveEra: () => of({ index: chainState.activeEra }),
}))

vi.mock("./chain", async (importOriginal) => ({
	...(await importOriginal<object>()),
	watchController: (_: ChainRuntime, stash: string) => of(stash),
	watchLedger: () => of(chainState.ledger),
	withdrawSpanCount: () => of(0),
}))

const chunks = [
	{ era: 100, value: 5n },
	{ era: 103, value: 7n },
	{ era: 101, value: 1n },
	{ era: 103, value: 3n },
	{ era: 99, value: 20n },
]

describe("unlocking, as pjs derive.staking.account groups it", () => {
	it("groups chunks after the active era by era, ascending, with the eras left", () => {
		expect(unlockingOf(chunks, 100)).toEqual([
			{ remainingEras: 1, value: 1n },
			{ remainingEras: 3, value: 10n },
		])
	})

	it("drops the chunks of the active era and before", () => {
		expect(unlockingOf(chunks, 103)).toEqual([])
	})
})

describe("redeemable, as pallet-staking-async releases it", () => {
	it("sums the chunks up to and including the active era", () => {
		expect(redeemableOf(chunks, 101)).toBe(26n)
	})

	it("leaves every chunk after the active era to the unlocking list", () => {
		const unlocking = unlockingOf(chunks, 100).reduce((total, { value }) => total + value, 0n)
		expect(redeemableOf(chunks, 100)).toBe(25n)
		expect(redeemableOf(chunks, 100) + unlocking).toBe(36n)
	})

	it("is zero before the first chunk matures", () => {
		expect(redeemableOf(chunks, 98)).toBe(0n)
	})
})

describe("which ledgers get a position", () => {
	const stash = "GXgTbVDRfm6yZEW4TvHNU5yBSg6g9FNvNNs45tjSCbPqNr7"

	const positionsOf = (active: bigint, unlocking: StakingLedgerValue["unlocking"]) => {
		chainState.activeEra = 100
		chainState.ledger = {
			stash,
			total: unlocking.reduce((total, { value }) => total + value, active),
			active,
			unlocking,
		}
		return firstValueFrom(validatorPositions$({} as ChainRuntime, [stash]))
	}

	it("keeps a fully unbonded ledger, with its matured chunks to withdraw", async () => {
		const [position] = await positionsOf(0n, [
			{ era: 99, value: 20n },
			{ era: 102, value: 7n },
		])
		expect(position).toMatchObject({
			active: 0n,
			redeemable: 20n,
			unlocking: [{ remainingEras: 2, value: 7n }],
		})
	})

	it("drops a ledger with nothing bonded or unlocking", async () => {
		expect(await positionsOf(0n, [])).toEqual([])
	})
})

describe("slashing span count, as main's withdraw argument", () => {
	it("is one more than the prior spans, and one for a stash with no spans entry", () => {
		expect(
			spanCountOf({ span_index: 3, last_start: 10, last_nonzero_slash: 0, prior: [1, 2] })
		).toBe(3)
		expect(spanCountOf(undefined)).toBe(1)
	})
})

describe("address formats at the chain boundary", () => {
	const generic = "5G24oH9LoJkBDuR4Hm7EUWiy2rPrsUSCTzY7fRcmxQNu6R1C"
	const kusama = "GXgTbVDRfm6yZEW4TvHNU5yBSg6g9FNvNNs45tjSCbPqNr7"
	const polkadot = "14xMwcQQf61efSRaFQAEcfZ7tUPWZmzLYVGbpic8WVQRH1yu"

	it("re-encodes a wallet address with the chain's prefix for storage comparisons", () => {
		expect(chainAddressOf(2, generic)).toBe(kusama)
		expect(chainAddressOf(0, kusama)).toBe(polkadot)
	})

	it("brings a chain-prefixed controller into the format of the stash it was looked up from", () => {
		expect(inFormatOf(generic, kusama)).toBe(generic)
		expect(inFormatOf(polkadot, generic)).toBe(polkadot)
		expect(inFormatOf(generic, generic)).toBe(generic)
	})
})
