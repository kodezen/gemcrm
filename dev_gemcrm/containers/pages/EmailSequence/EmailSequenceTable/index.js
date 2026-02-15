import React, { useEffect, useMemo, useState } from 'react';
import { Flex, Span, Text } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import ListTable from '@Components/ListTable';
import OptionMenu from '@Components/OptionMenu';
import Search from '@Components/Search';
import SnackbarAction from '@Components/BulkAction/SnackbarAction';

import { admin_url } from '@Utils/helper';
import {
    fetchEmailSequences,
    deleteEmailSequence,
} from '@Redux/Slices/SequenceSlice/SequenceSlice';

const EmailSequenceTable = () => {
    const dispatch = useDispatch();
    const { records, loading, total } = useSelector(
        state => state.emailSequences
    );

    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [searchText, setSearchText] = useState('');

    const [dataFetchingStatus, setDataFetchingStatus] = useState(
        !records || records.length === 0
    );

    const [selectedItems, setSelectedItems] = useState([]);
    const [snackbarOption, setSnackbarOption] = useState({});
    const [confirm, setConfirm] = useState(false);
    const [resetSelectedItems, setResetSelectedItems] = useState(false);

    const handleTableFetch = (
        page = currentPage,
        itemsPerPage = perPage,
        search = searchText
    ) => {
        setDataFetchingStatus(true);

        dispatch(
            fetchEmailSequences({
                page,
                per_page: itemsPerPage,
                search: search || undefined,
            })
        ).finally(() => setDataFetchingStatus(false));
    };

    useEffect(() => {
        if (!records || records.length === 0) {
            handleTableFetch(1, perPage);
        }
    }, []);

    const handlePageChange = page => {
        setCurrentPage(page);
        handleTableFetch(page, perPage);
    };

    const handleItemsPerPageChange = items => {
        setPerPage(items);
        setCurrentPage(1);
        handleTableFetch(1, items);
    };
    const handleReset = () => {
        setSelectedItems([]);
        setSnackbarOption({});
        setResetSelectedItems(true);
        setConfirm(false);
    };

    const snackbarActionHandler = async () => {
        await Promise.all(
            selectedItems.map(item =>
                dispatch(deleteEmailSequence(item.id))
            )
        );
        handleReset();
    };

    useEffect(() => {
        if (confirm) snackbarActionHandler();
    }, [confirm]);

    const columns = [
        {
            name: __('Title', 'gemcrm'),
            cell: row => (
                <Link
                    to={`${admin_url}admin.php?page=gemcrm-campaigns&path=email-sequences&action=edit&id=${row.id}`}
                >
                    <Text fontSize="14px" color="var(--gemcrm-primary-color)">
                        {row?.title}
                    </Text>
                </Link>
            ),
            columnWidth: '24%',
        },
        {
            name: __('Created', 'gemcrm'),
            cell: row => row?.created_at || '--',
            columnWidth: '24%',
        },
        {
            name: __('Subscribers', 'gemcrm'),
            cell: row => row?.subscribers_count ?? 0,
            columnWidth: '24%',
        },
        {
            name: __('Emails', 'gemcrm'),
            cell: row => row?.emails_count ?? 0,
            columnWidth: '24%',
        },
        {
            name: __('Actions', 'gemcrm'),
            cell: row => (
                <OptionMenu
                    options={[
                        {
                            type: 'button',
                            label: __('Edit', 'gemcrm'),
                            icon: (
                                <Span className="gemcrm-icon gemcrm-icon--edit" />
                            ),
                            onClick: () =>
                                window.location.href =
                                `${admin_url}admin.php?page=gemcrm-campaigns&path=email-sequences&action=edit&id=${row.id}`,
                        },
                        {
                            type: 'button',
                            suffix: 'trash',
                            label: __('Delete', 'gemcrm'),
                            icon: (
                                <span className="gemcrm-icon gemcrm-icon--trash-two" />
                            ),
                            onClick: () =>
                                dispatch(deleteEmailSequence(row.id)),
                        },
                    ]}
                />
            ),
            textAlign: 'end',
            columnWidth: '6%',
        },
    ];

    /* ===============================
     🔹 Sub Header
    =============================== */
    const subHeaderComponentMemo = useMemo(() => {
        const searchHandler = value => {
            setSearchText(value);
            setCurrentPage(1);
            handleTableFetch(1, perPage, value);
        };

        return (
            <>
                <div />
                <Search
                    placeholder={__('Search Sequence', 'gemcrm')}
                    onSearchHandler={searchHandler}
                    defaultValue={searchText}
                />
            </>
        );
    }, [searchText, perPage]);

    /* ===============================
     🔹 No Data Text
    =============================== */
    const noDataText =
        records?.length === 0 && !searchText
            ? __('Please, create Email Sequence first.', 'gemcrm')
            : __('No matching results found.', 'gemcrm');

    /* ===============================
     🔹 Render
    =============================== */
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
                getSelectRowValue={rows => {
                    setSelectedItems(rows);
                    setResetSelectedItems(false);
                }}
                resetSelectedItems={resetSelectedItems}
                onChangePage={handlePageChange}
                onChangeItemsPerPage={handleItemsPerPageChange}
                dataFetchingStatus={dataFetchingStatus || loading}
                subHeaderComponent={subHeaderComponentMemo}
                noDataText={noDataText}
                suffix="email-sequence-table"
            />

            {selectedItems.length > 0 && (
                <SnackbarAction
                    actionButtons={[
                        {
                            label: __('Delete Permanently', 'gemcrm'),
                            onClick: () =>
                                setSnackbarOption({
                                    value: 'delete',
                                    message: __(
                                        'Are you sure, you want to delete these sequences?',
                                        'gemcrm'
                                    ),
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

export default EmailSequenceTable;
