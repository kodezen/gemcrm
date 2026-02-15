import React, { useEffect, useMemo, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Box, Button, Flex, Span, Text } from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import ListTable from '@Components/ListTable';
import OptionMenu from '@Components/OptionMenu';
import Search from '@Components/Search';
import SnackbarAction from '@Components/BulkAction/SnackbarAction';
import { primaryBtn } from '../../../../../assets/chakra';
import { fetchEmailTemplates, deleteEmailTemplate } from '@Redux/Slices/EmailTemplateSlice/EmailTemplateSlice';
import { route_path, timeAgo, useQuery } from '@Utils/helper';

const EmailTemplateTable = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useQuery();

  const { loading, templates: records, total } = useSelector(state => state.emailTemplates);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchText, setSearchText] = useState(location.get('search') || '');
  const [dataFetchingStatus, setDataFetchingStatus] = useState(false);

  const [selectedItems, setSelectedItems] = useState([]);
  const [snackbarOption, setSnackbarOption] = useState({});
  const [confirm, setConfirm] = useState(false);
  const [resetSelectedItems, setResetSelectedItems] = useState(false);

  const handleTableFetch = (page = currentPage, itemsPerPage = perPage, search = searchText) => {
    setDataFetchingStatus(true);
    dispatch(fetchEmailTemplates({
      page,
      per_page: itemsPerPage,
      search: search || undefined
    })).finally(() => setDataFetchingStatus(false));
  };

  useEffect(() => {
    handleTableFetch(1, perPage, searchText);
    // eslint-disable-next-line
  }, []);

  const handlePageChange = page => {
    setCurrentPage(page);
    handleTableFetch(page, perPage, searchText);
  };

  const handleItemsPerPageChange = items => {
    setPerPage(items);
    setCurrentPage(1);
    handleTableFetch(1, items, searchText);
  };

  const handleReset = () => {
    setSelectedItems([]);
    setSnackbarOption({});
    setResetSelectedItems(true);
    setConfirm(false);
  };

  const snackbarActionHandler = async () => {
    await Promise.all(
      selectedItems.map(item => dispatch(deleteEmailTemplate(item.id)))
    );
    handleReset();
  };

  useEffect(() => {
    if (confirm) snackbarActionHandler();
  }, [confirm]);

  const snackbarOptions = [
    {
      label: __('Delete Permanently', 'gemcrm'),
      onClick: () =>
        setSnackbarOption({
          value: 'delete',
          message: __('Are you sure to delete these templates?', 'gemcrm'),
        }),
    },
  ];

  const columns = [
    {
      key: 'id',
      name: __('ID', 'gemcrm'),
      cell: row => <Flex gap={2}>{row.id}</Flex>,
      textAlign: "start",
      columnWidth: "25%",
    },
    {
      key: 'title',
      name: __('Title', 'gemcrm'),
      cell: row => (
        <Box
          color='var(--gemcrm-primary-color)'
          onClick={() => {
            navigate(`${route_path}admin.php?page=gemcrm-campaigns&path=email-templates&action=edit&id=${row.id}`)
          }}
          cursor={'pointer'}
        >
          {row?.title?.rendered ?? ''}
        </Box>
      ),
      columnWidth: "25%",
    },
    {
      key: 'created',
      name: __('Created At', 'gemcrm'),
      cell: row => (
        <Text fontSize="14px" textAlign="center">
          {row.date_gmt ? timeAgo(row.date_gmt) : '--'}
        </Text>
      ),
      columnWidth: "25%",
    },
    {
      key: 'action',
      name: __('Actions', 'gemcrm'),
      cell: row => (
        <OptionMenu
          options={[
            {
              type: 'button',
              label: __('Edit', 'gemcrm'),
              icon: <Span className="gemcrm-icon gemcrm-icon--edit" />,
              onClick: () =>
                navigate(`${route_path}admin.php?page=gemcrm-campaigns&path=email-templates&action=edit&id=${row.id}`),
            },
            {
              type: 'button',
              suffix: 'trash',
              label: __('Delete', 'gemcrm'),
              icon: <span className="gemcrm-icon gemcrm-icon--trash-two" />,
              onClick: () => dispatch(deleteEmailTemplate(row.id)),
            },
          ]}
        />
      ),
      columnWidth: "25%",
      textAlign: "end",
    },
  ];

  const subHeaderComponentMemo = useMemo(() => {
    const searchHandler = value => {
      setSearchText(value);
      setCurrentPage(1);
      handleTableFetch(1, perPage, value);
    };

    return (
      <div className='gemcrm-table-subheader'>
        <div className='gemcrm-table-subheader-left' />
        <div className='gemcrm-table-subheader-right'>
          <Search
            placeholder={__('Search Template', 'gemcrm')}
            onSearchHandler={searchHandler}
            defaultValue={searchText}
          />
          {/* <Button {...primaryBtn}>
            {__('Export & Import', 'gemcrm')}
          </Button> */}
        </div>
      </div>
    );
  }, [searchText, perPage]);

  const noDataText =
    records?.length === 0 && !searchText
      ? __('Please, create Email Template first.', 'gemcrm')
      : __('No matching results found.', 'gemcrm');

  return (
    <>
      <ListTable
        columns={columns}
        data={records ?? []}
        totalItems={total}
        showCheckbox={true}
        showColumnFilter={false}
        rowsPerPage={Number(perPage)}
        showPagination={true}
        currentPageNumber={currentPage}
        getSelectRowValue={rows => {
          setSelectedItems(rows);
          setResetSelectedItems(false);
        }}
        resetSelectedItems={resetSelectedItems}
        onChangePage={handlePageChange}
        onChangeItemsPerPage={handleItemsPerPageChange}
        dataFetchingStatus={loading || dataFetchingStatus}
        subHeaderComponent={subHeaderComponentMemo}
        noDataText={noDataText}
        suffix='template-table'
      />

      {selectedItems.length > 0 && (
        <SnackbarAction
          actionButtons={snackbarOptions}
          itemsLength={selectedItems.length}
          confirmHandler={setConfirm}
          isActionSelected={snackbarOption}
          resetHandler={handleReset}
        />
      )}
    </>
  );
};

export default EmailTemplateTable;