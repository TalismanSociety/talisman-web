import { useQuery } from "@tanstack/react-query"
import { useMemo } from "react"

import { useTokenPriceLoadable } from "@/domains/balances/token-rates"
import { DECIMALS, SEEK_TICKER, SEEK_TOKEN_ID } from "@/domains/staking/seek/constants"
import { Decimal } from "@/util/Decimal"
import { loadableData } from "@/util/loadable"
import { requestGraphql } from "@/util/requestGraphql"

export const SEEK_REWARDS_PAID_BY_USER_QUERY_KEY = "seekRewardsPaidByUser"

type SeekUser = {
	createdAt: string
	createdBlock: number
	id: string
	totalRewardsClaimed: string
	updatedAt: string
	updatedAtBlock: number
}

type SeekUserResponse = {
	users: SeekUser[]
}

const GET_SEEK_USER_QUERY = `
  query MyQuery($userId: String!) {
    users(where: {id_eq: $userId}) {
      createdAt
      createdBlock
      id
      totalRewardsClaimed
      updatedAt
      updatedAtBlock
    }
  }
`

const fetchSeekUserData = async (userId: string): Promise<SeekUser | null> => {
	try {
		const response = await requestGraphql<SeekUserResponse>(
			import.meta.env.VITE_SEEK_STAKE_INDEXER,
			GET_SEEK_USER_QUERY,
			{
				userId,
			}
		)

		return response.users?.[0] || null
	} catch (error) {
		console.error("Failed to fetch seek user data:", error)
		throw error
	}
}

const useGetSeekRewardsPaidByUser = (address: string) => {
	const userAddress = address.toLowerCase()
	const result = useQuery({
		queryKey: [SEEK_REWARDS_PAID_BY_USER_QUERY_KEY, userAddress],
		queryFn: () => fetchSeekUserData(userAddress),
		enabled: !!userAddress,
		staleTime: 1000 * 60 * 5, // 5 minutes
		refetchInterval: 1000 * 60 * 1, // Refetch every 1 minute
		retry: 3,
		retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
	})

	const totalRewardsClaimed = result.data?.totalRewardsClaimed
	const totalRewardsClaimedDecimal = Decimal.fromPlanck(totalRewardsClaimed ?? 0, DECIMALS ?? 0, {
		currency: SEEK_TICKER,
	})

	const tokenPrice = loadableData(useTokenPriceLoadable(SEEK_TOKEN_ID))
	const totalRewardsClaimedFiat = useMemo(
		() => totalRewardsClaimedDecimal.toNumber() * (tokenPrice ?? 0),
		[totalRewardsClaimedDecimal, tokenPrice]
	)

	return { ...result, totalRewardsClaimedDecimal, totalRewardsClaimedFiat }
}

export default useGetSeekRewardsPaidByUser
