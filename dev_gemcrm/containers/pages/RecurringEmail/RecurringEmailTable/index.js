import React, { useEffect, useMemo, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Flex, Text, Span } from '@chakra-ui/react';
import Select from 'react-select';
import { useDispatch, useSelector } from 'react-redux';
import ListTable from '@Components/ListTable';
import OptionMenu from '@Components/OptionMenu';
import Search from '@Components/Search';
import StatusOptions from '@Components/StatusOptions';
import { admin_url, timeAgo, useQuery } from '@Utils/helper';
import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';
import copy from '../../../../../assets/images/copy.svg';
import pentagon from '../../../../../assets/images/pentagon.svg';

import {
	fetchRecurringCampaigns,
	deleteRecurringCampaign,
	duplicateRecurring,
	updateRecurringCampaign
} from '@Redux/Slices/recurringCampaignSlice/recurringCampaignSlice';
import { fetchLabels } from '@Redux/Slices/LabelSlice/LabelSlice';
import { ApplyLabel } from '../ApplyLabel';
import { Link, useNavigate } from 'react-router-dom';
import SnackbarAction from '@Components/BulkAction/SnackbarAction';

const statusOptions = [
	{ label: __('All', 'gemcrm'), value: 'all' },
	{ label: __('Draft', 'gemcrm'), value: 'draft' },
	{ label: __('Pending', 'gemcrm'), value: 'pending' },
];

const statusArray = [
	{ label: __('Draft', 'gemcrm'), value: 'draft' },
	{ label: __('Pending', 'gemcrm'), value: 'pending' },
];

const RecurringEmailTable = () => {
	const dispatch = useDispatch();
	const location = useQuery();
	const navigate = useNavigate();
	const { records, loading, total } = useSelector(state => state.recurringCampaign);
	const { records: labelRecords } = useSelector(state => state.label);
	const [snackbarOption, setSnackbarOption] = useState({});
	const [selectedItems, setSelectedItems] = useState([]);
	const [confirm, setConfirm] = useState(false);

	const [status, setStatus] = useState(location.get('status') || 'all');
	const [currentPage, setCurrentPage] = useState(Number(location.get('page')) || 1);
	const [perPage, setPerPage] = useState(Number(location.get('per_page')) || 10);
	const [searchText, setSearchText] = useState(location.get('search') || '');

	const [dataFetchingStatus, setDataFetchingStatus] = useState(
		!records || records.length === 0
	);

	const [isOpenModal, setIsOpenModal] = useState(false);
	const [recurringId, setRecurringId] = useState(null);

	const handleTableDataFetch = (
		page = currentPage,
		itemsPerPage = perPage,
		search = searchText,
		campaignStatus = status
	) => {
		setDataFetchingStatus(true);

		dispatch(
			fetchRecurringCampaigns({
				pages: page,
				per_page: itemsPerPage,
				search: search || undefined,
				status: campaignStatus !== 'all' ? campaignStatus : undefined,
			})
		).finally(() => setDataFetchingStatus(false));
	};

	useEffect(() => {
		dispatch(fetchLabels());

		if (!records || records.length === 0) {
			handleTableDataFetch(1, perPage);
		}
	}, []);

	const handlePageChange = (page) => {
		setCurrentPage(page);
		handleTableDataFetch(page, perPage);
	};

	const handlePerPageChange = (itemsPerPage) => {
		setPerPage(itemsPerPage);
		setCurrentPage(1);
		handleTableDataFetch(1, itemsPerPage);
	};

	const handleStatusChange = (selected) => {
		if (!selected) return;

		setStatus(selected.value);
		setCurrentPage(1);
		handleTableDataFetch(1, perPage, searchText, selected.value);
	};

	const handleReset = () => {
		setSelectedItems([]);
		setSnackbarOption({});
		setConfirm(false);
	};

	const snackbarActionHandler = () => {
		if (snackbarOption.value === 'update-label') {
			const labels = snackbarOption.data?.labels;

			selectedItems.forEach(item => {
				dispatch(
					updateRecurringCampaign({
						id: item.id,
						data: { label_ids: [...labels] }
					})
				);
			});
		}

		if (snackbarOption.value === 'delete') {
			selectedItems.forEach(item => {
				dispatch(deleteRecurringCampaign(item.id));
			});
		}

		handleReset();
	};

	useEffect(() => {
		if (confirm) {
			snackbarActionHandler();
		}
	}, [confirm]);


	// const labelOptions = (labelRecords || []).map(item => ({
	// 	value: item.id,
	// 	label: item.title,
	// }));

	const columns = [
		{
			name: __('Title', 'gemcrm'),
			cell: row => (
				<Link
					to={`${admin_url}admin.php?page=gemcrm-campaigns&path=rcmg&action=edit&id=${row.id}`}
				>
					<Text fontSize="14px" color="var(--gemcrm-primary-color)">
						{row.title}
					</Text>
				</Link>
			),
			columnWidth: '24%',
		},
		{
			name: __('Label', 'gemcrm'),
			cell: row => row.labels?.map(l => l.title).join(', ') || '--',
			columnWidth: '24%',
		},
		{
			name: __('Created At', 'gemcrm'),
			cell: row => (
				<Text fontSize="14px" textAlign="center">
					{row?.created_at ? timeAgo(row.created_at) : '--'}
				</Text>
			),
			columnWidth: '24%',
		},
		{
			name: __('Status', 'gemcrm'),
			cell: (row) => (
				<Flex justify="center">
					<StatusOptions
						value={row.status}
						options={{ items: statusArray }}
						onChangeHandler={(newStatus) =>
							dispatch(updateRecurringCampaign({ id: row.id, data: { status: newStatus } }))
						}
						suffix="recurring-email-dropdown"
					/>
				</Flex>
			),
			columnWidth: '24%',
		},
		{
			name: __('Actions', 'gemcrm'),
			cell: row => (
				<OptionMenu
					options={[
						{
							type: 'button',
							label: __('Duplicate', 'gemcrm'),
							icon: <img src={copy} alt="" width={15} />,
							onClick: () => dispatch(duplicateRecurring(row.id)),
						},
						{
							type: 'button',
							label: __('View Details', 'gemcrm'),
							icon: <span className='gemcrm-icon--eye'></span>,
							onClick: () =>
								window.location.href =
								`${admin_url}admin.php?page=gemcrm-campaigns&path=rcmg&sub=recurring-reports&campaign_id=${row.id}`,
						},
						{
							type: 'button',
							label: __('Delete', 'gemcrm'),
							onClick: () => dispatch(deleteRecurringCampaign(row.id)),
							icon: <span className="gemcrm-icon--trash-two" />
						}
					]}
				/>
			),
			columnWidth: "6%",
		}
	];

	const subHeaderComponentMemo = useMemo(() => {
		const searchHandler = (value) => {
			setSearchText(value);
			setCurrentPage(1);
			handleTableDataFetch(1, perPage, value);
		};

		const labelOptions = (labelRecords || []).map(item => ({
			value: item.id,
			label: item.title,
		}));

		return (
			<div className="gemcrm-table-subheader">
				<div className="gemcrm-table-subheader-left">
					<Select
						className="gemcrm-select"
						classNamePrefix="gemcrm-select"
						options={statusOptions}
						value={statusOptions.find(opt => opt.value === status)}
						onChange={handleStatusChange}
						isSearchable={false}
						components={{
							Option: CustomOption,
							SingleValue: CustomSingleValue,
							Placeholder: PriorityPlaceholder,
							IndicatorSeparator: () => null,
						}}
					/>

					{selectedItems.length > 0 && (
						<Select
							className='gemcrm-select'
							classNamePrefix='gemcrm-select'
							options={labelOptions}
							isMulti
							placeholder={__('Bulk Assign Label', 'gemcrm')}
							onChange={(selected) => {
								const labelsArray = selected ? selected.map(s => s.value) : [];

								setSnackbarOption({
									value: 'update-label',
									message: `Are you sure to assign ${labelsArray.length} label(s)?`,
									data: { labels: labelsArray },
								});
							}}
							components={{
								Option: CustomOption,
								SingleValue: CustomSingleValue,
								Placeholder: PriorityPlaceholder,
								IndicatorSeparator: () => null
							}}
						/>
					)}
				</div >

				<div className="gemcrm-table-subheader-right">
					<Search
						placeholder={__('Search Campaign', 'gemcrm')}
						onSearchHandler={searchHandler}
						defaultValue={searchText}
					/>
				</div>
			</div >
		);
	}, [status, perPage, searchText, labelRecords, selectedItems]);

	const noDataText =
		records?.length === 0
			? __('No campaigns found. Try a different search or filter.', 'gemcrm')
			: '';

	return (
		<>
			<ListTable
				columns={columns}
				data={records ?? []}
				showCheckbox
				getSelectRowValue={(rows) => setSelectedItems(rows)}
				showPagination
				rowsPerPage={perPage}
				currentPageNumber={currentPage}
				totalItems={total}
				onChangePage={handlePageChange}
				onChangeItemsPerPage={handlePerPageChange}
				dataFetchingStatus={dataFetchingStatus || loading}
				subHeaderComponent={subHeaderComponentMemo}
				noDataText={noDataText}
				suffix="recurring-email-table"
			/>

			{
				isOpenModal && (
					<ApplyLabel
						RecurringId={recurringId}
						isOpen={isOpenModal}
						onClose={() => setIsOpenModal(false)}
					/>
				)
			}
			{selectedItems.length > 0 && (
				<SnackbarAction
					actionButtons={[
						{
							label: __('Delete Permanently', 'gemcrm'),
							onClick: () =>
								setSnackbarOption({
									value: 'delete',
									message: __('Are you sure to delete?', 'gemcrm'),
								}),
						},
					]}
					itemsLength={selectedItems.length}
					confirmHandler={setConfirm}
					isActionSelected={snackbarOption}
					resetHandler={handleReset}
				/>
			)}
		</>
	);
};

export default RecurringEmailTable;
