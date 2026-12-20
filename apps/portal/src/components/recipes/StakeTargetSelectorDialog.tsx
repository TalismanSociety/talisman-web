import { LayoutGroup, motion } from "motion/react"
import type { ReactElement, ReactNode } from "react"
import React, { useState } from "react"
import { ChevronLeft, ChevronRight, Search } from "@/icons"
import { Button } from "@/ui/atoms/Button"
import { SurfaceIconButton } from "@/ui/atoms/IconButton"
import { Text } from "@/ui/atoms/Text"
import { AlertDialog } from "@/ui/molecules/AlertDialog"
import { SearchBar } from "@/ui/molecules/SearchBar"
import { Select } from "@/ui/molecules/Select"

import type { StakeTargetSelectorItemProps } from "./StakeTargetSelectorItem"
import {
	DappSelectorItem,
	PoolSelectorItem,
	StakeTargetSelectorItem,
} from "./StakeTargetSelectorItem"

export type StakeTargetSelectorDialogProps<T> = {
	open?: boolean
	title: ReactNode
	currentSelectionLabel: ReactNode
	selectionLabel: ReactNode
	confirmButtonContent: ReactNode
	children: ReactElement<T> | Array<ReactElement<T>>
	searchLabel?: string
	search?: string
	isSortDisabled?: boolean
	isDisabled?: boolean
	sortMethods?: {
		[key: string]: (a: ReactElement<T>, b: ReactElement<T>) => number
	}
	onHandleSearch?: (value: string) => void
	onRequestDismiss: () => unknown
	onConfirm: () => unknown
}

const ITEMS_PER_PAGE = 9

export const StakeTargetSelectorDialog = Object.assign(
	<T extends { highlighted?: boolean; selected?: boolean }>(
		props: StakeTargetSelectorDialogProps<T>
	) => {
		const [page, setPage] = useState<number>(0)
		const [revealed, setRevealed] = useState<boolean>(false)
		const [sortMethod, setSortMethod] = useState(
			(props.sortMethods ? Object.keys(props.sortMethods)[0] : undefined) ?? "Default"
		)

		const items = React.Children.toArray(props.children) as Array<ReactElement<T>>
		const selectedItems = items.filter((item) => item.props.selected)
		const nonSelectedItems = items
			.filter((item) => !item.props.selected)
			.sort((sortMethod === "Default" ? undefined : props.sortMethods?.[sortMethod]) ?? (() => 0))
		const highlightedItems = items.filter((item) => item.props.highlighted)

		const hasNextPage = page * ITEMS_PER_PAGE + ITEMS_PER_PAGE < nonSelectedItems.length
		const hasPreviousPage = page !== 0

		const handleSortMethodChange = (value: string) => {
			setSortMethod(value)
			setPage(0)
		}

		const handleSearch = (value: string) => {
			if (props.onHandleSearch) {
				props.onHandleSearch(value)
				setPage(0)
			}
		}

		return (
			<AlertDialog
				open={props.open}
				title={props.title}
				targetWidth="83rem"
				content={
					<div className={selectedItems[0] ? "min-h-[54.5rem]" : "min-h-[42rem]"}>
						<Text.Body as="h3" className="mb-[0.6rem]">
							{props.currentSelectionLabel}
						</Text.Body>
						<div className="grid grid-cols-1 gap-[1.6rem] md:grid-cols-3 md:gap-x-[0.8rem]">
							{selectedItems[0]}
						</div>
						<div className="mt-[1.6rem] mb-[1rem] flex items-center justify-between">
							<Text.Body as="h3" className="mt-[1.6rem] mb-[0.6rem]">
								{props.selectionLabel}
							</Text.Body>
							<div className="flex items-center gap-4">
								{props.onHandleSearch && (
									<LayoutGroup>
										{revealed ? (
											<div>
												<SearchBar
													autoFocus
													placeholder={props.searchLabel}
													value={props.search ?? ""}
													onChange={(event) => handleSearch(event.target.value)}
													width={"16rem"}
													className="h-[5rem]"
													onBlur={() => !props.search && setRevealed(false)}
												/>
											</div>
										) : (
											<SurfaceIconButton onClick={() => setRevealed(true)} className="h-[40px]">
												<Search />
											</SurfaceIconButton>
										)}
									</LayoutGroup>
								)}
								{props.sortMethods ? (
									<Select
										placeholder="Sort delegates"
										renderSelected={(value) => `Sort by: ${value}`}
										value={sortMethod}
										onChangeValue={handleSortMethodChange}
										className="min-w-[22rem] text-[14px] text-gray-400"
										isDisabled={props.isSortDisabled}
									>
										{Object.keys(props.sortMethods).length === 0 ? (
											<Select.Option headlineContent="Default" value="Default" />
										) : null}
										{Object.keys(props.sortMethods).map((option) => (
											<Select.Option key={option} headlineContent={option} value={option} />
										))}
									</Select>
								) : null}
							</div>
						</div>
						<motion.div className="grid grid-cols-1 gap-[1.6rem] md:grid-cols-3 md:gap-x-[0.8rem]">
							{nonSelectedItems
								.slice(page * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE + ITEMS_PER_PAGE)
								.flatMap((item, index, array) => [
									<motion.div
										key={item.key}
										initial={{ y: 5, opacity: 0 }}
										animate={{ y: 0, opacity: 1 }}
										transition={{ delay: index * 0.0125 }}
									>
										{item}
									</motion.div>,
									// Pad dummy hidden elements at the end to keep the last page height same as the first page
									...(array.length < ITEMS_PER_PAGE &&
									array.length < nonSelectedItems.length &&
									index === array.length - 1
										? Array.from({ length: ITEMS_PER_PAGE - array.length }, (_, index) => (
												<div
													key={`dummy${String(index)}`}
													className="pointer-events-none opacity-0"
												>
													{item}
												</div>
											))
										: []),
								])}
						</motion.div>
						<div className="mt-[0.6rem] flex gap-[1rem] [justify-content:end]">
							<Button
								variant="noop"
								onClick={() => setPage((page) => page - 1)}
								hidden={!hasPreviousPage}
							>
								<div className="flex items-center select-none">
									<ChevronLeft />
									<div>Previous Page</div>
								</div>
							</Button>
							<Button
								variant="noop"
								onClick={() => setPage((page) => page + 1)}
								hidden={!hasNextPage}
							>
								<div className="flex items-center select-none">
									<div>Next Page</div>
									<ChevronRight />
								</div>
							</Button>
						</div>
					</div>
				}
				dismissButton={
					<Button variant="outlined" onClick={props.onRequestDismiss}>
						Cancel
					</Button>
				}
				confirmButton={
					<Button
						onClick={() => {
							props.onConfirm()
							props.onRequestDismiss()
						}}
						disabled={highlightedItems.length === 0 || props.isDisabled}
					>
						{props.confirmButtonContent}
					</Button>
				}
				onRequestDismiss={props.onRequestDismiss}
				className="p-[3.2rem]"
			/>
		)
	},
	{ Item: StakeTargetSelectorItem }
)

export const PoolSelectorDialog = Object.assign(
	<T extends StakeTargetSelectorItemProps>(
		props: Omit<
			StakeTargetSelectorDialogProps<T>,
			"title" | "currentSelectionLabel" | "selectionLabel" | "confirmButtonContent"
		>
	) => (
		<StakeTargetSelectorDialog<T>
			{...props}
			title="Select a pool"
			currentSelectionLabel="Current pool"
			selectionLabel="New pool"
			confirmButtonContent="Swap pool"
		/>
	),
	{ Item: PoolSelectorItem }
)

export const DappSelectorDialog = Object.assign(
	<T extends StakeTargetSelectorItemProps>(
		props: Omit<
			StakeTargetSelectorDialogProps<T>,
			"title" | "currentSelectionLabel" | "selectionLabel" | "confirmButtonContent"
		>
	) => (
		<StakeTargetSelectorDialog
			{...props}
			title="Select a DApp"
			currentSelectionLabel="Selected DApp"
			selectionLabel="New DApp"
			confirmButtonContent="Swap DApp"
		/>
	),
	{ Item: DappSelectorItem }
)
