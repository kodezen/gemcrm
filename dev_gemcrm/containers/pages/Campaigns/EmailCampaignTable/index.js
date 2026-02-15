import React, { useEffect, useMemo, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Button, Flex, Span, Text } from '@chakra-ui/react';
import { Link, useNavigate } from 'react-router-dom';
import Select from 'react-select';
import { useDispatch, useSelector } from 'react-redux';

import ListTable from '@Components/ListTable';
import Search from '@Components/Search';
import SnackbarAction from '@Components/BulkAction/SnackbarAction';
import ImportMedia from '@Components/ImportMedia';

import { admin_url, timeAgo, useQuery } from '@Utils/helper';
import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';
import { primaryBtn } from '../../../../../assets/chakra';
import OptionMenu from '@Components/OptionMenu';
import ExportMedia from '@Components/ExportMedia';

import {
  fetchCampaigns,
  deleteCampaign,
  updateCampaign,
  duplicateCampaign,
} from '@Redux/Slices/campaignsSlice/campaignsSlice';
import { fetchLabels } from '@Redux/Slices/LabelSlice/LabelSlice';
import ManageLabel from './ManageLabel';

const statusOptions = [
  { label: __('All', 'gemcrm'), value: 'all' },
  { label: __('Draft', 'gemcrm'), value: 'draft' },
  { label: __('Scheduled', 'gemcrm'), value: 'scheduled' },
  { label: __('Pending', 'gemcrm'), value: 'pending' },
  { label: __('Archived', 'gemcrm'), value: 'archived' },
];

const EmailCampaignTable = ({ deleteHandler = () => { } }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useQuery();

  const { records, loading, total } = useSelector(state => state.campaigns);
  const { records: labelRecords } = useSelector(state => state.label);
  const [status, setStatus] = useState(location.get('status') || 'all');
  const [currentPage, setCurrentPage] = useState(Number(location.get('page')) || 1);
  const [perPage, setPerPage] = useState(Number(location.get('per_page')) || 10);
  const [searchText, setSearchText] = useState(location.get('search') || '');
  const [filterLabel, setFilterLabel] = useState(null);

  const [dataFetchingStatus, setDataFetchingStatus] = useState(
    !records || records.length === 0
  );

  const [selectedItems, setSelectedItems] = useState([]);
  const [snackbarOption, setSnackbarOption] = useState({});
  const [confirm, setConfirm] = useState(false);

  const [labelManage, setLabelManage] = useState(false);
  const [upload, setUpload] = useState(false);

  const handleTableDataFetch = (
    page = currentPage,
    itemsPerPage = perPage,
    search = searchText,
    campaignStatus = status,
    labelId = filterLabel
  ) => {
    setDataFetchingStatus(true);

    dispatch(
      fetchCampaigns({
        pages: page,
        per_page: itemsPerPage,
        search: search || undefined,
        status: campaignStatus !== 'all' ? campaignStatus : undefined,
        label_ids: labelId || undefined,
      })
    ).finally(() => setDataFetchingStatus(false));
  };

  useEffect(() => {
    dispatch(fetchLabels());

    if (!records || records.length === 0) {
      handleTableDataFetch(1, perPage);
    }
    // eslint-disable-next-line
  }, []);

  const handlePageChange = page => {
    setCurrentPage(page);
    handleTableDataFetch(page, perPage);
  };

  const handlePerPageChange = itemsPerPage => {
    setPerPage(itemsPerPage);
    setCurrentPage(1);
    handleTableDataFetch(1, itemsPerPage);
  };

  const handleStatusChange = selected => {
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
    if (snackbarOption.value === 'delete') {
      selectedItems.forEach(item => deleteHandler(item.id));
    }

    if (snackbarOption.value === 'update-label') {
      selectedItems.forEach(item => {
        dispatch(updateCampaign({ id: item.id, data: { label_ids: snackbarOption.data.labels } }));
      });
    }

    handleReset();
  };

  useEffect(() => {
    if (confirm) snackbarActionHandler();
  }, [confirm]);

  const columns = [
    {
      name: __('Title', 'gemcrm'),
      cell: row => {
        const isEditable =
          row.status === 'draft' || row.status === 'scheduled';

        const editUrl = `${admin_url}admin.php?page=gemcrm-campaigns&action=edit&id=${row.id}`;
        const reportUrl = `${admin_url}admin.php?page=gemcrm-campaigns&sub=reports&campaign_id=${row.id}`;

        return (
          <Link to={isEditable ? editUrl : reportUrl}>
            <Text fontSize="14px" color="var(--gemcrm-primary-color)">
              {row.title}
            </Text>
          </Link>
        );
      },
      columnWidth: '20%',
    },
    {
      name: __('Label', 'gemcrm'),
      cell: row =>
        row.labels?.length
          ? row.labels.map(l => l.title).join(', ')
          : '--',
      columnWidth: '20%',
    },
    {
      name: __('Created At', 'gemcrm'),
      cell: row => (
        <Text fontSize="14px" textAlign="center">
          {row.created_at ? timeAgo(row.created_at) : '--'}
        </Text>
      ),
      columnWidth: '20%',
    },
    {
      name: __('Broadcast', 'gemcrm'),
      cell: row => (
        <Text fontSize="14px" textAlign="center">
          {row.scheduled_at ? timeAgo(row.scheduled_at) : '--'}
        </Text>
      ),
      columnWidth: '15%',
    },
    {
      name: __('Status', 'gemcrm'),
      cell: row => (
        <Span className={`gemcrm-dropdown-option gemcrm-dropdown-option--${row.status}`}>
          {row.status}
        </Span>
      ),
      columnWidth: '15%',
    },
    {
      name: __('Actions', 'gemcrm'),
      cell: row => (
        <OptionMenu
          options={[
            // {
            //   label: __('Edit', 'gemcrm'),
            //   icon: <Span className="gemcrm-icon gemcrm-icon--edit" />,
            //   onClick: () =>
            //     navigate(`${admin_url}admin.php?page=gemcrm-campaigns&action=edit&id=${row.id}`),
            // },
            {
              type: 'button',
              label: __('View Details', 'gemcrm'),
              icon: <Span className="gemcrm-icon gemcrm-icon--eye" />,
              onClick: () =>
                window.location.href =
                `${admin_url}admin.php?page=gemcrm-campaigns&sub=reports&campaign_id=${row.id}`
            },
            {
              type: 'button',
              label: __('Duplicate', 'gemcrm'),
              icon: <Span className="gemcrm-icon gemcrm-icon--copy" />,
              onClick: () => dispatch(duplicateCampaign(row.id))
            },
            {
              type: 'button',
              label: __('Delete', 'gemcrm'),
              icon: <Span className="gemcrm-icon gemcrm-icon--trash-two" />,
              onClick: () => dispatch(deleteCampaign(row.id)),
            },
          ]
          }
        />
      ),
      textAlign: 'end',
      columnWidth: '10%',
    },
  ];

  const subHeaderComponentMemo = useMemo(() => {
    const searchHandler = value => {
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
            options={statusOptions}
            value={statusOptions.find(opt => opt.value === status)}
            onChange={handleStatusChange}
            isSearchable={false}
            className="gemcrm-select"
            classNamePrefix="gemcrm-select"
            components={{
              Option: CustomOption,
              SingleValue: CustomSingleValue,
              Placeholder: PriorityPlaceholder,
              IndicatorSeparator: () => null,
            }}
          />

          {selectedItems.length !== 0 && (
            <Select
              className='gemcrm-select'
              classNamePrefix='gemcrm-select'
              options={labelOptions}
              isMulti={true}
              placeholder='Bulk Assign Label'
              onChange={selected => {
                const labelsArray = selected ? selected.map(s => (s.value)) : [];

                setSnackbarOption({
                  value: 'update-label',
                  message: `Are you sure to assign ${labelsArray.length} label(s)?`,
                  data: { labels: labelsArray },
                });
              }}
            />
          )}

          <Select
            options={labelOptions}
            placeholder={__('Filter by Labels', 'gemcrm')}
            isClearable
            isSearchable={false}
            onChange={selected => {
              setFilterLabel(selected ? selected.value : null);
              handleTableDataFetch(1, perPage, searchText, status, selected?.value);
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

          <Button
            variant='plain'
            border='1px solid var(--gemcrm-border-color)'
            _hover={{ border: '1px solid var(--gemcrm-primary-color)' }}
            _active={{ border: '1px solid var(--gemcrm-primary-color)' }}
            onClick={() => setLabelManage(true)}
          >
            {__('Manage Labels', 'gemcrm')}
          </Button>
        </div>

        <div className="gemcrm-table-subheader-right">
          <Search
            placeholder={__('Search Campaign', 'gemcrm')}
            onSearchHandler={searchHandler}
            defaultValue={searchText}
          />

          <ImportMedia
            action={'campaign'}
            dataType='json'
            fetchAction={fetchCampaigns}
          />
          <ExportMedia action={'campaigns'} dataType='json' />
        </div>
      </div>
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
        showPagination
        rowsPerPage={perPage}
        currentPageNumber={currentPage}
        totalItems={total}
        onChangePage={handlePageChange}
        onChangeItemsPerPage={handlePerPageChange}
        getSelectRowValue={setSelectedItems}
        dataFetchingStatus={dataFetchingStatus || loading}
        subHeaderComponent={subHeaderComponentMemo}
        noDataText={noDataText}
        suffix="all-campaigns"
      />

      {labelManage && (
        <ManageLabel
          isOpen={labelManage}
          onRequestClose={() => setLabelManage(false)}
        />
      )}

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

export default EmailCampaignTable;