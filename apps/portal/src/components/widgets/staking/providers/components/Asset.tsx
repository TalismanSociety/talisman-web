import { AssetLogoWithChain } from "@/components/recipes/AssetLogoWithChain"
import { Text } from "@/ui/atoms/Text"

type AssetProps = {
	chainId: string | number
	logo: string | undefined
	symbol: string
	chainName: string
}

const Asset = ({ chainId, logo, symbol, chainName }: AssetProps) => {
	return (
		<div className="flex items-center gap-[1.2rem] [grid-area:asset]">
			<AssetLogoWithChain chainId={chainId} assetLogoUrl={logo} />
			<div className="truncate">
				<Text.Body as="div" alpha="high">
					{symbol}
				</Text.Body>
				<Text.BodySmall className="truncate" as="div">
					{chainName}
				</Text.BodySmall>
			</div>
		</div>
	)
}

export default Asset
