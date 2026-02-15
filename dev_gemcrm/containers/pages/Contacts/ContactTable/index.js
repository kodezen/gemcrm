import React, { useEffect, useMemo, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Button, Flex, Span, Text } from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import Select from 'react-select';

import ListTable from '@Components/ListTable';
import OptionMenu from '@Components/OptionMenu';
import Search from '@Components/Search';
import StatusOptions from '@Components/StatusOptions';
import SnackbarAction from '@Components/BulkAction/SnackbarAction';
import Tooltip from '@Components/Tooltip';
import { useNavigate } from 'react-router-dom';
import ImportMedia from '@Components/ImportMedia';
import ExportMedia from '@Components/ExportMedia';

import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';
import { primaryBtn } from '../../../../../assets/chakra';

import {
	fetchContacts,
	deleteContact,
	updateContact,
} from '@Redux/Slices/contactSlice/contactSlice';
import { fetchTags } from '@Redux/Slices/TagsSlice/TagsSlice';
import { fetchLists } from '@Redux/Slices/ListsSlice/ListsSlice';

const statusOptions = [
	{ value: 'draft', label: 'Draft' },
	{ value: 'pending', label: 'Pending' },
	{ value: 'subscribed', label: 'Subscribed' },
	{ value: 'unsubscribed', label: 'Unsubscribed' },
	{ value: 'bounced', label: 'Bounced' },
	{ value: 'complained', label: 'Complained' },
	{ value: 'transactional', label: 'Transactional' },
];

const ContactTable = ({ contactFormOpenHandler, deleteHandler = () => { } }) => {
	const dispatch = useDispatch();
	const navigate = useNavigate();

	const { records, loading, total } = useSelector(state => state.contact);
	const { records: tagRecords } = useSelector(state => state.tags);
	const { records: listRecords } = useSelector(state => state.lists);

	const [currentPage, setCurrentPage] = useState(1);
	const [perPage, setPerPage] = useState(10);
	const [searchText, setSearchText] = useState('');

	const [filterList, setFilterList] = useState(null);
	const [filterTag, setFilterTag] = useState(null);
	const [filterStatus, setFilterStatus] = useState(null);

	const [dataFetchingStatus, setDataFetchingStatus] = useState(
		!records || records.length === 0
	);

	const [selectedItems, setSelectedItems] = useState([]);
	const [snackbarOption, setSnackbarOption] = useState({});
	const [confirm, setConfirm] = useState(false);

	const handleTableDataFetch = (
		page = currentPage,
		itemsPerPage = perPage,
		search = searchText,
		listId = filterList,
		tagId = filterTag,
		status = filterStatus
	) => {
		setDataFetchingStatus(true);

		dispatch(
			fetchContacts({
				page,
				per_page: itemsPerPage,
				search: search || undefined,
				list_id: listId || undefined,
				tag_id: tagId || undefined,
				status: status || undefined,
			})
		).finally(() => setDataFetchingStatus(false));
	};

	useEffect(() => {
		if (!listRecords.length) dispatch(fetchLists());
		if (!tagRecords.length) dispatch(fetchTags());

		if (!records || records.length === 0) {
			handleTableDataFetch(1, perPage);
		}
		// eslint-disable-next-line
	}, []);

	const handlePageChange = page => {
		setCurrentPage(page);
		handleTableDataFetch(page, perPage);
	};

	const handlePerPageChange = items => {
		setPerPage(items);
		setCurrentPage(1);
		handleTableDataFetch(1, items);
	};

	const handleReset = () => {
		setSelectedItems([]);
		setSnackbarOption({});
		setConfirm(false);
	};

	const snackbarActionHandler = () => {
		if (snackbarOption.value === 'delete') {
			selectedItems.forEach(item => deleteHandler(item.id));
		}
		handleReset();
	};

	useEffect(() => {
		if (confirm) snackbarActionHandler();
	}, [confirm]);

	/* ===============================
	 🔹 Columns
	=============================== */
	const columns = [
		{
			name: __('Email', 'gemcrm'),
			cell: row => (
				<Tooltip content={row.email} noWrap type="info">
					<Span
						color="var(--gemcrm-primary-color)"
						cursor="pointer"
						onClick={() =>
							navigate(`?page=gemcrm-contacts&id=${row.id}`)
						}
					>
						{row.email.length > 14
							? row.email.slice(0, 14) + '...'
							: row.email}
					</Span>
				</Tooltip>
			),
			columnWidth: '180px',
		},
		{
			name: __('First Name', 'gemcrm'),
			cell: row => <Text fontSize="14px">{row.first_name || '--'}</Text>,
		},
		{
			name: __('Last Name', 'gemcrm'),
			cell: row => <Text fontSize="14px">{row.last_name || '--'}</Text>,
		},
		{
			name: __('Lists', 'gemcrm'),
			cell: row =>
				row.lists?.length
					? row.lists.map(l => l.title).join(', ')
					: '--',
		},
		{
			name: __('Tags', 'gemcrm'),
			cell: row =>
				row.tags?.length
					? row.tags.map(t => t.title).join(', ')
					: '--',
		},
		{
			name: __('Status', 'gemcrm'),
			cell: row => (
				<Flex justify="center">
					<StatusOptions
						value={row.status}
						options={{ items: statusOptions }}
						onChangeHandler={newStatus =>
							dispatch(updateContact({ id: row.id, data: { status: newStatus } }))
						}
						suffix="contact-dropdown"
					/>
				</Flex>
			),
		},
		{
			name: __('Actions', 'gemcrm'),
			cell: row => (
				<OptionMenu
					options={[
						{
							type: 'button',
							label: __('Edit', 'gemcrm'),
							icon: <Span className="gemcrm-icon gemcrm-icon--edit" />,
							onClick: () => contactFormOpenHandler(row),
						},
						{
							type: 'button',
							label: __('Delete', 'gemcrm'),
							icon: <Span className="gemcrm-icon gemcrm-icon--trash-two" />,
							onClick: () => dispatch(deleteContact(row.id)),
						},
					]}
				/>
			),
			textAlign: 'end',
			columnWidth: '80px',
		},
	];

	/* ===============================
	 🔹 Sub Header
	=============================== */
	const subHeaderComponentMemo = useMemo(() => {
		const searchHandler = value => {
			setSearchText(value);
			setCurrentPage(1);
			handleTableDataFetch(1, perPage, value);
		};

		return (
			<div className="gemcrm-table-subheader">
				<div className="gemcrm-table-subheader-left">
					<Select
						options={listRecords.map(l => ({ value: l.id, label: l.title }))}
						placeholder={__('Filter By List', 'gemcrm')}
						isClearable
						isSearchable={false}
						onChange={opt => {
							setFilterList(opt?.value || null);
							handleTableDataFetch(1, perPage, searchText, opt?.value);
						}}
						className="gemcrm-select"
						classNamePrefix="gemcrm-select"
						components={{
							Option: CustomOption,
							SingleValue: CustomSingleValue,
							Placeholder: PriorityPlaceholder,
							IndicatorSeparator: () => null,
						}}
					/>

					<Select
						options={tagRecords.map(t => ({ value: t.id, label: t.title }))}
						placeholder={__('Filter By Tag', 'gemcrm')}
						isClearable
						isSearchable={false}
						onChange={opt => {
							setFilterTag(opt?.value || null);
							handleTableDataFetch(1, perPage, searchText, filterList, opt?.value);
						}}
						className="gemcrm-select"
						classNamePrefix="gemcrm-select"
						components={{
							Option: CustomOption,
							SingleValue: CustomSingleValue,
							Placeholder: PriorityPlaceholder,
							IndicatorSeparator: () => null,
						}}
					/>

					<Select
						options={statusOptions}
						placeholder={__('Filter By Status', 'gemcrm')}
						isClearable
						isSearchable={false}
						onChange={opt => {
							setFilterStatus(opt?.value || null);
							handleTableDataFetch(
								1,
								perPage,
								searchText,
								filterList,
								filterTag,
								opt?.value
							);
						}}
						className="gemcrm-select"
						classNamePrefix="gemcrm-select"
						components={{
							Option: CustomOption,
							SingleValue: CustomSingleValue,
							Placeholder: PriorityPlaceholder,
							IndicatorSeparator: () => null,
						}}
					/>
				</div>

				<div className="gemcrm-table-subheader-right">
					<Search
						placeholder={__('Search Contact', 'gemcrm')}
						onSearchHandler={searchHandler}
						defaultValue={searchText}
					/>
					<ImportMedia
						action={'contact'}
						dataType='csv'
						fetchAction={fetchContacts}
					/>
					<ExportMedia action={'contacts'} dataType='csv' />
				</div>
			</div>
		);
	}, [searchText, perPage, listRecords, tagRecords]);

	return (
		<>
			<ListTable
				columns={columns}
				data={records ?? []}
				showCheckbox
				showPagination
				currentPageNumber={currentPage}
				rowsPerPage={perPage}
				totalItems={total}
				onChangePage={handlePageChange}
				onChangeItemsPerPage={handlePerPageChange}
				getSelectRowValue={setSelectedItems}
				dataFetchingStatus={dataFetchingStatus || loading}
				subHeaderComponent={subHeaderComponentMemo}
				suffix="contact-table"
			/>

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

export default ContactTable;
