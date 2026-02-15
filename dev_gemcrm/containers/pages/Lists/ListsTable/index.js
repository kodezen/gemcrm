import React, { useEffect, useMemo, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Flex, Span, Text } from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';

import ListTable from '@Components/ListTable';
import OptionMenu from '@Components/OptionMenu';
import Search from '@Components/Search';
import SnackbarAction from '@Components/BulkAction/SnackbarAction';

import { fetchLists, deleteList } from '@Redux/Slices/ListsSlice/ListsSlice';
import { timeAgo, useQuery } from '@Utils/helper';

import ListModal from '../ListModal';
import ListSettingsModal from './ListSettingsModal';

const ListsTable = ({ deleteHandler = () => { } }) => {
  const dispatch = useDispatch();
  const { records, total } = useSelector((state) => state.lists);

  const location = useQuery();
  const searchText = location.get('search');

  const [dataFetchingStatus, setDataFetchingStatus] = useState(
    !records || records.length === 0
  );
  const [searchLoader, setSearchLoader] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const [selectedItems, setSelectedItems] = useState([]);
  const [snackbarOption, setSnackbarOption] = useState({});
  const [confirm, setConfirm] = useState(false);
  const [resetSelectedItems, setResetSelectedItems] = useState(false);

  const [isOpenModal, setIsModalOpen] = useState(false);
  const [openSettingModal, setOpenSettingModal] = useState(false);
  const [list, setList] = useState(null);

  const handleTableDataFetch = (
    page = currentPage,
    itemsPerPage = perPage,
    search = searchText
  ) => {
    setDataFetchingStatus(true);

    dispatch(
      fetchLists({
        page,
        pages: 1,
        per_page: itemsPerPage,
        search: search || undefined,
      })
    ).finally(() => {
      setDataFetchingStatus(false);
    });
  };

  useEffect(() => {
    if (!records || records.length === 0) {
      handleTableDataFetch(1, perPage);
    }
  }, []);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    handleTableDataFetch(page, perPage);
  };

  const handleItemsPerPageChange = (itemsPerPage) => {
    setPerPage(itemsPerPage);
    setCurrentPage(1);
    handleTableDataFetch(1, itemsPerPage);
  };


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
    handleTableDataFetch(currentPage, perPage);
  };

  useEffect(() => {
    if (confirm) {
      snackbarActionHandler();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirm]);

  const columns = [
    {
      name: __('ID', 'gemcrm'),
      cell: (row) => <Span>{row?.id}</Span>,
      columnWidth: '15%',
    },
    {
      name: __('Title', 'gemcrm'),
      cell: (row) => (
        <Flex direction="column" align="center">
          <Text m={0} fontSize="14px" color="var(--gemcrm-primary-color)">
            {row?.title}
          </Text>
          <Text m={0}>{row?.internal_subtitle}</Text>
        </Flex>
      ),
      columnWidth: '40%',
    },
    {
      name: __('Created', 'gemcrm'),
      cell: (row) => (
        <Text m={0} fontSize="14px" textAlign="center">
          {row?.created_at ? timeAgo(row.created_at) : '--'}
        </Text>
      ),
      columnWidth: '30%',
    },
    {
      name: __('Action', 'gemcrm'),
      cell: (row) => (
        <OptionMenu
          options={[
            {
              type: 'button',
              label: __('Edit', 'gemcrm'),
              icon: <span className="gemcrm-icon gemcrm-icon--edit" />,
              onClick: () => {
                setList(row);
                setIsModalOpen(true);
              },
            },
            {
              type: 'button',
              suffix: 'trash',
              label: __('Delete', 'gemcrm'),
              icon: <span className="gemcrm-icon gemcrm-icon--trash-two" />,
              onClick: () => dispatch(deleteList(row?.id)),
            },
          ]}
        />
      ),
      columnWidth: '15%',
    },
  ];

  const subHeaderComponentMemo = useMemo(() => {
    const searchHandler = (value) => {
      setSearchLoader(true);
      setCurrentPage(1);

      handleTableDataFetch(1, perPage, value);
      setSearchLoader(false);
    };

    return (
      <>
        <div />
        <Search
          placeholder={__('Search List', 'gemcrm')}
          onSearchHandler={searchHandler}
          defaultValue={searchText || ''}
        />
      </>
    );
  }, [perPage, searchText]);

  const noDataText =
    records?.length === 0 && !searchText
      ? __('Please, create List to see data here.', 'gemcrm')
      : __('No matching results found.', 'gemcrm');

  return (
    <>
      <ListTable
        columns={columns}
        data={records ?? []}
        totalItems={total}
        showPagination
        showCheckbox
        rowsPerPage={perPage}
        currentPageNumber={currentPage}
        onChangePage={handlePageChange}
        onChangeItemsPerPage={handleItemsPerPageChange}
        getSelectRowValue={(rows) => {
          setSelectedItems(rows);
          setResetSelectedItems(false);
        }}
        resetSelectedItems={resetSelectedItems}
        subHeaderComponent={subHeaderComponentMemo}
        dataFetchingStatus={dataFetchingStatus || searchLoader}
        noDataText={noDataText}
      />

      {openSettingModal && (
        <ListSettingsModal
          isOpen={openSettingModal}
          onRequestClose={() => setOpenSettingModal(false)}
        />
      )}

      {isOpenModal && (
        <ListModal
          isOpen={isOpenModal}
          onRequestClose={setIsModalOpen}
          upadatedValue={list}
        />
      )}

      {selectedItems.length > 0 && (
        <SnackbarAction
          actionButtons={publishAction}
          itemsLength={selectedItems.length}
          confirmHandler={setConfirm}
          isActionSelected={snackbarOption}
          resetHandler={handleReset}
        />
      )}
    </>
  );
};

export default ListsTable;