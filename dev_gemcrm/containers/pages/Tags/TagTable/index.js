import React, { useEffect, useMemo, useState } from 'react';
import { Flex, Span, Text } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { useDispatch, useSelector } from 'react-redux';

import ListTable from '@Components/ListTable';
import OptionMenu from '@Components/OptionMenu';
import Search from '@Components/Search';
import SnackbarAction from '@Components/BulkAction/SnackbarAction';

import TagsModal from '../TagsModal';
import { deleteTag, fetchTags } from '@Redux/Slices/TagsSlice/TagsSlice';
import { timeAgo, useQuery } from '@Utils/helper';

const TagTable = ({ deleteHandler = () => { } }) => {
  const dispatch = useDispatch();
  const { records, loading, total } = useSelector(state => state.tags);

  const [selectedTag, setSelectedTag] = useState(null);
  const [isOpenModal, setIsOpenModal] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [dataFetchingStatus, setDataFetchingStatus] = useState(
    !records || records.length === 0
  );
  const [searchLoader, setSearchLoader] = useState(false);

  const [selectedItems, setSelectedItems] = useState([]);
  const [snackbarOption, setSnackbarOption] = useState({});
  const [confirm, setConfirm] = useState(false);
  const [resetSelectedItems, setResetSelectedItems] = useState(false);

  const location = useQuery();
  const searchText = location.get('search') || '';

  const handleTableDataFetch = (
    page = currentPage,
    itemsPerPage = perPage,
    search = searchText
  ) => {
    setDataFetchingStatus(true);

    dispatch(
      fetchTags({
        page,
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
    // eslint-disable-next-line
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

  const snackbarOptions = [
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
    selectedItems.forEach(item => {
      deleteHandler(item?.id);
    });

    handleReset();
    handleTableDataFetch(currentPage, perPage);
  };

  useEffect(() => {
    if (confirm) {
      snackbarActionHandler();
    }
    // eslint-disable-next-line
  }, [confirm]);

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
          placeholder={__('Search Tag', 'gemcrm')}
          onSearchHandler={searchHandler}
          defaultValue={searchText}
        />
      </>
    );
  }, [perPage, searchText]);

  const columns = [
    {
      name: __('ID', 'gemcrm'),
      cell: row => row?.id,
      columnWidth: '20%',
    },
    {
      name: __('Title', 'gemcrm'),
      cell: row => (
        <Text fontSize="14px" color="var(--gemcrm-primary-color)">
          {row?.title}
        </Text>
      ),
      columnWidth: '35%',
    },
    {
      name: __('Created', 'gemcrm'),
      cell: row => (
        <Text fontSize="14px" textAlign="center">
          {row?.created_at ? timeAgo(row.created_at) : '--'}
        </Text>
      ),
      columnWidth: '35%',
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
                <Span
                  className="gemcrm-icon gemcrm-icon--edit"
                  color="#000"
                />
              ),
              onClick: () => {
                setSelectedTag(row);
                setIsOpenModal(true);
              },
            },
            {
              type: 'button',
              suffix: 'trash',
              label: __('Delete', 'gemcrm'),
              icon: (
                <span className="gemcrm-icon gemcrm-icon--trash-two" />
              ),
              onClick: () => dispatch(deleteTag(row?.id)),
            },
          ]}
        />
      ),
      columnWidth: '10%',
      textAlign: 'end',
    },
  ];

  const noDataText =
    records?.length === 0 && !searchText
      ? __('Please, create Tag to see the available list here.', 'gemcrm')
      : __('No matching results found. Please try a different search.', 'gemcrm');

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
        getSelectRowValue={(rows) => {
          setSelectedItems(rows);
          setResetSelectedItems(false);
        }}
        resetSelectedItems={resetSelectedItems}
        onChangePage={handlePageChange}
        onChangeItemsPerPage={handleItemsPerPageChange}
        isLoading={loading}
        dataFetchingStatus={dataFetchingStatus || loading || searchLoader}
        subHeaderComponent={subHeaderComponentMemo}
        noDataText={noDataText}
        suffix="tags-table"
      />

      {isOpenModal && (
        <TagsModal
          isOpen={isOpenModal}
          onRequestClose={() => setIsOpenModal(false)}
          updatedData={selectedTag}
        />
      )}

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

export default TagTable;
