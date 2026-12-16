import { afterEach, expect, it, vi } from "vitest"
import {
	PoolRewardsDocument,
	ValidatorStakingRewardDocument,
} from "@/generated/gql/nova/gql/graphql"
import { requestGraphql } from "./requestGraphql"

const url = "https://indexer.example/graphql"
const variables = { address: "alice" }
const data = { accumulatedPoolReward: { amount: "1234567890123456789" } }

const respond = (body: string, status = 200, contentType = "application/json") => {
	const fetch = vi
		.fn<typeof globalThis.fetch>()
		.mockResolvedValue(new Response(body, { status, headers: { "Content-Type": contentType } }))
	vi.stubGlobal("fetch", fetch)
	return fetch
}

afterEach(() => {
	vi.unstubAllGlobals()
})

it("posts a named Nova operation and returns the reward without losing precision", async () => {
	const fetch = respond(
		JSON.stringify({ data, errors: [] }),
		200,
		"application/graphql-response+json; charset=utf-8"
	)
	await expect(requestGraphql(url, PoolRewardsDocument, variables)).resolves.toEqual(data)

	const [endpoint, options] = fetch.mock.calls[0]!
	expect(String(endpoint)).toBe(url)
	expect(options?.method).toBe("POST")
	const headers = new Headers(options?.headers)
	expect(headers.get("Content-Type")).toBe("application/json")
	expect(headers.get("Accept")).toBe("application/graphql-response+json, application/json")
	expect(JSON.parse(String(options?.body))).toEqual({
		query: `query PoolRewards($address: String!) {
  accumulatedPoolReward(id: $address) {
    amount
  }
}`,
		variables,
		operationName: "PoolRewards",
	})
})

it("keeps a null validator reward distinct from a failed request", async () => {
	respond(JSON.stringify({ data: { accumulatedReward: null } }))
	await expect(requestGraphql(url, ValidatorStakingRewardDocument, variables)).resolves.toEqual({
		accumulatedReward: null,
	})
})

it("sends the SEEK query string unchanged and preserves empty results", async () => {
	const query = "query MyQuery($userId: String!) { users(where: {id_eq: $userId}) { id } }"
	const fetch = respond(JSON.stringify({ data: { users: [] } }))
	const variables = { userId: "0xabc" }
	await expect(requestGraphql(url, query, variables)).resolves.toEqual({ users: [] })
	expect(JSON.parse(String(fetch.mock.calls[0]?.[1]?.body))).toEqual({
		query,
		variables,
		operationName: "MyQuery",
	})
})

it.each([200, 400])("rejects partial rewards with a GraphQL error on HTTP %i", async (status) => {
	respond(JSON.stringify({ data, errors: [{ message: "Indexer unavailable" }] }), status)
	await expect(requestGraphql(url, PoolRewardsDocument, variables)).rejects.toThrow(
		/^Indexer unavailable/
	)
})

it.each([
	["<html>Unavailable</html>", "text/html"],
	["invalid", "application/json"],
	[JSON.stringify({ data }), "application/json"],
])("keeps the indexer error category for HTTP 502 with %s", async (body, contentType) => {
	respond(body, 502, contentType)
	await expect(requestGraphql(url, PoolRewardsDocument, variables)).rejects.toThrow(
		/^GraphQL Error \(Code: 502\)/
	)
})

it.each([
	"garbage",
	"null",
	'{"data":42}',
	'{"data":{},"errors":{}}',
	'{"data":{},"extensions":42}',
])("rejects an invalid response %s", async (body) => {
	respond(body)
	await expect(requestGraphql(url, PoolRewardsDocument, variables)).rejects.toThrow()
})

it("propagates an aborted fetch", async () => {
	const abort = new DOMException("Aborted", "AbortError")
	vi.stubGlobal("fetch", vi.fn().mockRejectedValue(abort))
	await expect(requestGraphql(url, PoolRewardsDocument, variables)).rejects.toBe(abort)
})
