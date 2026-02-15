import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ListTable from '@Components/ListTable';
import OptionMenu from '@Components/OptionMenu';
import { __ } from '@wordpress/i18n';
import { deleteCompany, fetchCompanies } from '@Redux/Slices/CompaniesSlice/CompaniesSlice';
import CompanyModal from '../CompanyModal';
import { useQuery } from '@Utils/helper';
import Search from '@Components/Search';
import { Avatar, Box, Button, Flex, Span } from '@chakra-ui/react';
import { primaryBtn } from '../../../../../assets/chakra';
import { propTypes } from 'react-modal';
import SnackbarAction from '@Components/BulkAction/SnackbarAction';
import AddFilter from './AddFilter';
import { useNavigate } from 'react-router-dom';
import ImportMedia from '@Components/ImportMedia';
import ExportMedia from '@Components/ExportMedia';


export default function CompanyTable(
	{ deleteHandler = () => { }, onEdit }
) {
	const dispatch = useDispatch();
	const { loading, records, total } = useSelector((state) => state.companies);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [selectedCompany, setSelectedCompany] = useState(null);
	const [onSearchLoader, setOnSearchLoader] = useState(false);
	const location = useQuery();
	const searchText = location.get('search') || '';
	const [currentPage, setCurrentPage] = useState(1);
	const [perPage, setPerPage] = useState(10);

	const [selectedItems, setSelectedItems] = useState([]);
	const [snackbarOption, setSnackbarOption] = useState({});
	const [confirm, setConfirm] = useState(false);
	const [resetSelectedItems, setResetSelectedItems] = useState(false);
	const Navigate = useNavigate();

	useEffect(() => {
		setOnSearchLoader(true); // start loader
		dispatch(fetchCompanies({
			pages: 1,
			page: currentPage,
			per_page: perPage,
		})).finally(() => {
			setOnSearchLoader(false); // stop loader
		});
	}, [currentPage, perPage]);

	const publishAction = [
		{
			suffix: 'delete',
			label: __('Delete Permanently', 'gemcrm'),
			onClick: () =>
				setSnackbarOption({
					value: 'delete',
					message: __(
						'Are you sure, you want to delete these items?',
						'gemcrm'
					),
				}),
		},
	];
	const snackbarOptions = [...publishAction];

	const handleReset = () => {
		setSelectedItems([]);
		setSnackbarOption({});
		setResetSelectedItems(true);
		setConfirm(false);
	};

	const snackbarActionHandler = () => {
		selectedItems.forEach((item) => {
			deleteHandler(item?.id);
		});
		handleReset();
	};

	React.useMemo(() => {
		if (confirm) {
			snackbarActionHandler(snackbarOption.value);
		} else {
			handleReset();
		}
	}, [confirm]);

	const handleNavigation = (id) => {
		const currentPath = window.location.pathname;
		Navigate(`${currentPath}?page=gemcrm-contacts&path=cmp&id=${id}`);
	}

	const columns = [
		{
			key: 'name',
			name: __('Name', 'gemcrm'),
			cell: (row) => (
				<Flex gap={2}>
					<Box>
						<Avatar.Root shape="rounded" size="xs">
							<Avatar.Fallback name="Segun Adebayo" />
							<Avatar.Image src={row.logo_id} />
						</Avatar.Root>
					</Box>
					<Span
						color='var(--gemcrm-primary-color)'
						onClick={() => handleNavigation(row.id)}
						cursor='pointer'
					>{row?.name ?? ''}</Span>
				</Flex>
			),
		},
		{
			key: 'email',
			name: __('Company Email', 'gemcrm'),
			cell: (row) => row?.email ?? '',
		},
		{
			key: 'industry',
			name: __('Industry', 'gemcrm'),
			cell: (row) => row?.industry || '--',
		},
		{
			key: 'type',
			name: __('Company Type', 'gemcrm'),
			cell: (row) => row?.type || '--',
		},
		{
			key: 'action',
			name: __('Actions', 'gemcrm'),
			cell: (row) => {
				const handleDelete = (id) => {
					dispatch(deleteCompany(id))
				}

				return (
					<OptionMenu
						options={[
							{
								type: 'button',
								label: __('Edit', 'gemcrm'),
								icon: (
									<Span className="gemcrm-icon gemcrm-icon--edit" color='#000' />
								),
								onClick: () => {
									onEdit && onEdit(row);
								}
							},
							{
								type: 'button',
								suffix: 'trash',
								label: __('Delete', 'gemcrm'),
								icon: (
									<span className="gemcrm-icon gemcrm-icon--trash-two" />
								),
								onClick: () => { handleDelete(row?.id) },
							},
						]
						}
					/>
				)
			},
		},
	];

	const noDataText =
		records?.length === 0 && !searchText
			? __(
				'Please, create Company to see the available list here.',
				'gemcrm'
			)
			: __(
				'No matching results found. Please try a different search.',
				'gemcrm'
			);

	const subHeaderComponentMemo = useMemo(() => {
		const searchHandler = (value) => {
			setOnSearchLoader(true);
			dispatch(
				fetchCompanies({
					pages: 1,
					per_page: 10,
					search: value
				})
			).then(() => {
				setOnSearchLoader(false);
			});
		};

		return (
			<Flex
			>
				<Flex
					alignItems='center'
					justifyContent='flex-start'
					flex='1'
					gap='4px'
				>
					<AddFilter

					/>

				</Flex>
				<Flex
					className='gemcrm-table__sub-header-right'
					gap={'4px'}
				>
					<Search
						placeholder={__('Search Course', 'gemcrm')}
						onSearchHandler={searchHandler}
						defaultValue={searchText ? searchText : ''}
					/>
					<ImportMedia
            action={'companie'}
            dataType='csv'
          />
          <ExportMedia action={'companies'} dataType='csv' />
				</Flex>
			</Flex>

		);
	}, [searchText]);

	const handlePageChange = (page) => {
		setCurrentPage(Number(page));
	};

	const handleItemsPerPageChange = (itemsPerPage) => {
		setPerPage(Number(itemsPerPage));
		setCurrentPage(1);
	};

	return (
		<div className="">
			<div className="">
				<ListTable
					columns={columns}
					data={records ?? []}
					// total={records?.length ?? 0}
					totalItems={total}
					showCheckbox={true}
					// rowsPerPage={10}
					getSelectRowValue={(selectedRow) => {
						setSelectedItems(selectedRow);
						setResetSelectedItems(false);
					}}
					resetSelectedItems={resetSelectedItems}
					rowsPerPage={Number(perPage)}
					showPagination={true}
					currentPageNumber={currentPage}
					onChangePage={handlePageChange}
					onChangeItemsPerPage={handleItemsPerPageChange}
					subHeaderComponent={subHeaderComponentMemo}
					dataFetchingStatus={loading || onSearchLoader}
					noDataText={noDataText}
					suffix='company-table'
				/>
			</div>
			{selectedItems.length > 0 && (
				<SnackbarAction
					actionButtons={snackbarOptions}
					itemsLength={selectedItems?.length}
					confirmHandler={setConfirm}
					isActionSelected={snackbarOption}
					resetHandler={handleReset}
				/>
			)}
		</div>
	);
}
