import type { WalletPlatform } from "@kheopskit/core"
import { bind } from "@react-rxjs/core"
import { useSignetSdk } from "@talismn/signet-apps-sdk"
import { disconnect as disconnectCore } from "@wagmi/core"
import { AnimatePresence } from "motion/react"
import type { ButtonHTMLAttributes, DetailedHTMLProps, PropsWithChildren } from "react"
import { Suspense, useState } from "react"
import { BehaviorSubject } from "rxjs"
import { useConfig, useConnection, useDisconnect } from "wagmi"
import talismanWalletLogo from "@/assets/talisman-wallet.svg"
import { AddReadOnlyAccountDialog } from "@/components/widgets/AddReadOnlyAccountDialog"
import { useInjectedAccounts, useWriteableEvmAccounts } from "@/domains/accounts/accounts"
import { useConnectEvm, useEvmConnectors } from "@/domains/extension/evm"
import { useWalletConnectWallet } from "@/domains/extension/kheopskit"
import {
	useHasConnectedSubstrateWallet,
	useInstalledSubstrateWallets,
} from "@/domains/extension/substrate"
import { Eye, Wallet } from "@/icons"
import { Chip } from "@/ui/atoms/Chip"
import { Hr } from "@/ui/atoms/Hr"
import { Surface } from "@/ui/atoms/Surface"
import { Text } from "@/ui/atoms/Text"
import { ListItem } from "@/ui/molecules/ListItem"
import { SideSheet } from "@/ui/molecules/SideSheet"
import { toast } from "@/ui/molecules/Toaster"
import { useTheme } from "@/ui/theme"
import { cn } from "@/util/cn"

const talismanInstalled = "talismanEth" in globalThis

const platformLabels = {
	polkadot: "Polkadot",
	ethereum: "Ethereum",
	solana: "Solana",
} satisfies Record<WalletPlatform, string>

const PlatformLabel = (props: { platforms: readonly WalletPlatform[] }) =>
	props.platforms.length > 0 && (
		<Text.BodySmall alpha="medium" className="ml-[0.4rem]!">
			({props.platforms.map((platform) => platformLabels[platform]).join(" + ")})
		</Text.BodySmall>
	)

const WalletName = (props: { name: string; platforms: readonly WalletPlatform[] }) => (
	<Text.BodyLarge alpha="high">
		{props.name}
		<PlatformLabel platforms={props.platforms} />
	</Text.BodyLarge>
)

type ConnectionButtonProps = DetailedHTMLProps<
	ButtonHTMLAttributes<HTMLButtonElement>,
	HTMLButtonElement
> & {
	connected?: boolean
	hovered?: boolean
}

const ConnectionChip = (props: ConnectionButtonProps) => {
	const theme = useTheme()
	const toDisconnect = props.hovered && props.connected
	const connectionColor = toDisconnect
		? theme.color.error
		: props.connected
			? "#38D448"
			: theme.color.onSurface
	return (
		<Chip
			{...props}
			size="lg"
			containerColor="transparent"
			className={cn(
				"pointer-events-none rounded-[2rem] border border-solid px-[0.8rem] py-[0.6rem]",
				props.className
			)}
			style={{ borderColor: connectionColor, ...props.style }}
			leadingContent={
				<div
					className="relative size-[1.4rem] rounded-[0.7rem] border-[0.2rem] border-solid"
					style={{ borderColor: `color-mix(in srgb, ${connectionColor}, transparent 70%)` }}
				>
					<div
						className="absolute inset-[0.2rem] rounded-[50%]"
						style={{ backgroundColor: connectionColor }}
					/>
				</div>
			}
		>
			<Text.BodyLarge alpha="high">
				{toDisconnect ? "Disconnect" : props.connected ? "Connected" : "Connect"}
			</Text.BodyLarge>
		</Chip>
	)
}

type WalletConnectionProps = {
	name: string
	platforms: readonly WalletPlatform[]
	iconUrl?: string
	connected?: boolean
	onConnectRequest: () => unknown
	onDisconnectRequest: () => unknown
	nonInteractive?: boolean
}

const ITEM_CLASS_NAME = "cursor-pointer rounded-[1.2rem] hover:brightness-120 md:min-w-[40rem]"

const WalletConnection = (props: WalletConnectionProps) => {
	const [hovered, setHovered] = useState(false)
	return (
		<Surface
			as={ListItem}
			leadingContent={
				props.iconUrl ? (
					<img src={props.iconUrl} alt={props.name} className="aspect-square w-[2.4rem]" />
				) : (
					<Wallet size="2.4rem" />
				)
			}
			headlineContent={<WalletName name={props.name} platforms={props.platforms} />}
			trailingContent={
				<ConnectionChip connected={props.connected} hovered={!props.nonInteractive && hovered} />
			}
			onClick={props.connected ? props.onDisconnectRequest : props.onConnectRequest}
			onMouseEnter={() => setHovered(!props.nonInteractive)}
			onMouseLeave={() => setHovered(false)}
			className={ITEM_CLASS_NAME}
		/>
	)
}

const InstallTalisman = () => {
	if (talismanInstalled) {
		return null
	}

	return (
		<a href="https://talisman.xyz/download" target="_blank" className="contents" rel="noopener">
			<Surface
				as={ListItem}
				headlineContent={<WalletName name="Talisman" platforms={["polkadot", "ethereum"]} />}
				leadingContent={
					<img src={talismanWalletLogo} alt="Talisman" className="aspect-square w-[2.4rem]" />
				}
				trailingContent={
					<Chip
						size="lg"
						className="rounded-[2rem] border border-solid border-transparent px-[0.8rem] py-[0.6rem]"
					>
						Install wallet
					</Chip>
				}
				className={ITEM_CLASS_NAME}
			/>
		</a>
	)
}

const WalletSection = (props: PropsWithChildren<{ title: string }>) => (
	<section>
		<h4 className="mb-[16px] text-[1.8rem] font-bold">{props.title}</h4>
		<div className="flex flex-col gap-[0.4rem]">{props.children}</div>
	</section>
)

const SubstrateWalletConnections = () => {
	const wallets = useInstalledSubstrateWallets()

	return wallets.map((wallet) => (
		<WalletConnection
			key={wallet.id}
			name={wallet.name}
			platforms={["polkadot"]}
			iconUrl={wallet.icon}
			connected={wallet.isConnected}
			onConnectRequest={() => wallet.connect().catch(() => undefined)}
			onDisconnectRequest={() => wallet.disconnect().catch(console.error)}
		/>
	))
}

const EvmWalletConnections = () => {
	const connectors = useEvmConnectors()
	const { connector } = useConnection()
	const connect = useConnectEvm()
	const disconnect = useDisconnect()
	const config = useConfig()
	const writeableEvmAccounts = useWriteableEvmAccounts()

	return connectors.map((x) => (
		<WalletConnection
			key={x.uid}
			name={x.name}
			platforms={["ethereum"]}
			iconUrl={x.icon}
			connected={x.id === connector?.id && writeableEvmAccounts.length > 0}
			onConnectRequest={async () => {
				const res = await connect.mutateAsync({ connector: x })
				if (res.accounts.length === 0) {
					toast.error("Please enable an ethereum account in your wallet.")
				}
			}}
			onDisconnectRequest={async () => {
				try {
					await disconnect.mutateAsync()
				} catch (error) {
					if (error instanceof Error && error.message.includes("disconnect is not a function")) {
						await disconnectCore(config)
					} else {
						throw error
					}
				}
			}}
		/>
	))
}

const ExternalWalletConnections = () => {
	const walletConnectWallet = useWalletConnectWallet()

	if (!walletConnectWallet) return null

	return (
		<WalletSection title="External wallets">
			<WalletConnection
				name={walletConnectWallet.name}
				platforms={walletConnectWallet.platforms}
				iconUrl={walletConnectWallet.icon}
				connected={walletConnectWallet.isConnected}
				onConnectRequest={() => {
					closeWalletConnectionSideSheet()
					walletConnectWallet.connect().catch(() => undefined)
				}}
				onDisconnectRequest={() => walletConnectWallet.disconnect().catch(console.error)}
			/>
		</WalletSection>
	)
}

const SubstrateAccountsHint = () => {
	const hasSubWallet = useHasConnectedSubstrateWallet()
	const hasSubAccounts = useInjectedAccounts().length !== 0

	return (
		hasSubWallet &&
		!hasSubAccounts && (
			<div className="text-center text-lg text-orange-400">
				Please enable some substrate accounts in your wallet.
			</div>
		)
	)
}

type WalletConnectionSideSheetProps = {
	onRequestDismiss: () => unknown
}

const WalletConnectionSideSheetComponent = (props: WalletConnectionSideSheetProps) => {
	const { inSignet } = useSignetSdk()
	return (
		<SideSheet
			title="Connect wallet"
			headerClassName="mb-[3.2rem]"
			onRequestDismiss={props.onRequestDismiss}
		>
			{!inSignet && (
				<Text.Body as="h3" className="mb-[3.2rem]">
					Select the wallet to connect to Talisman Portal
				</Text.Body>
			)}
			{inSignet ? (
				<WalletConnection
					name="Signet"
					platforms={[]}
					// TODO: update to signet official domain for logo
					iconUrl="https://legendary-griffin-27eef8.netlify.app/logo192.png"
					connected
					nonInteractive
					onConnectRequest={() => {}}
					onDisconnectRequest={() => {}}
				/>
			) : (
				<div className="flex flex-col gap-[2.4rem]">
					<Suspense fallback={<div className="md:min-w-[40rem]" />}>
						<WalletSection title="Installed wallets">
							<InstallTalisman />
							<SubstrateWalletConnections />
							<EvmWalletConnections />
						</WalletSection>
						<ExternalWalletConnections />
						<SubstrateAccountsHint />
					</Suspense>
					<div>
						<Hr className="my-[1.6rem]">Don't want to connect a wallet?</Hr>
						<AddReadOnlyAccountDialog>
							{({ onToggleOpen }) => (
								<button className="contents cursor-pointer" onClick={onToggleOpen}>
									<Text.BodyLarge
										as="div"
										alpha="high"
										className="flex items-center justify-center gap-[2rem]"
									>
										<Eye size="2rem" className="align-text-top" /> Add watched account
									</Text.BodyLarge>
								</button>
							)}
						</AddReadOnlyAccountDialog>
					</div>
				</div>
			)}
		</SideSheet>
	)
}

const walletConnectionSideSheetOpen$ = new BehaviorSubject(false)

const [useWalletConnectionSideSheetOpen] = bind(walletConnectionSideSheetOpen$)

export const openWalletConnectionSideSheet = () => walletConnectionSideSheetOpen$.next(true)

const closeWalletConnectionSideSheet = () => walletConnectionSideSheetOpen$.next(false)

export const WalletConnectionSideSheet = () => {
	const open = useWalletConnectionSideSheetOpen()

	return (
		<AnimatePresence>
			{open && (
				<WalletConnectionSideSheetComponent onRequestDismiss={closeWalletConnectionSideSheet} />
			)}
		</AnimatePresence>
	)
}
