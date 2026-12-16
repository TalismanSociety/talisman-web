import type { TypedDocumentNode } from "@graphql-typed-document-node/core"
import { type ExecutionResult, getOperationAST, parse, print } from "graphql"

const isObject = (value: unknown): value is object =>
	typeof value === "object" && value !== null && !Array.isArray(value)

export const requestGraphql = async <TData, TVariables = Record<string, unknown>>(
	url: string,
	document: TypedDocumentNode<TData, TVariables> | string,
	variables: TVariables
): Promise<TData> => {
	const query = typeof document === "string" ? document : print(document)
	const operationName = getOperationAST(typeof document === "string" ? parse(document) : document)
		?.name?.value
	const response = await fetch(new URL(url), {
		method: "POST",
		headers: {
			Accept: "application/graphql-response+json, application/json",
			"Content-Type": "application/json",
		},
		body: JSON.stringify({ query, variables, operationName }),
	})

	const contentType = response.headers.get("Content-Type")?.toLowerCase()
	const isJson =
		contentType?.includes("application/json") ||
		contentType?.includes("application/graphql-response+json")
	const statusError = `GraphQL Error (Code: ${response.status})`
	if (!isJson) throw new Error(statusError)

	const result: ExecutionResult<TData> = await response.json().catch((error) => {
		if (!response.ok && error instanceof SyntaxError) throw new Error(statusError)
		throw error
	})
	const errors = result?.errors
	if (!response.ok || (errors !== undefined && (!Array.isArray(errors) || errors.length > 0))) {
		throw new Error(errors?.[0]?.message ?? statusError)
	}
	if (
		!isObject(result?.data) ||
		(result.extensions !== undefined && !isObject(result.extensions))
	) {
		throw new Error("Invalid GraphQL response")
	}
	return result.data
}
