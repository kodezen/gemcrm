import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { __ } from '@wordpress/i18n';
import ListTable from '@Components/ListTable';
import OptionMenu from '@Components/OptionMenu';
import StatusOptions from '@Components/StatusOptions';
import ReactModal from '@Components/Modal/ReactModal';
import LabelModal from '../LabelModal';
import { primaryBtn } from '../../../../../../assets/chakra';
import { Box, Button, Flex, Text, Span } from '@chakra-ui/react';
import { deleteLabel, fetchLabels, updateLabel } from '@Redux/Slices/LabelSlice/LabelSlice';

const statusArray = [
  { label: __('Draft', 'gemcrm'), value: 'draft' },
  { label: __('Published', 'gemcrm'), value: 'published' },
];

const ManageLabel = ({ isOpen, onRequestClose }) => {
  const dispatch = useDispatch();
  const { records, loading } = useSelector((state) => state.label);

  const [modalData, setModalData] = useState({ isOpen: false, label: null });
  const [selectedItems, setSelectedItems] = useState([]);
  const [resetSelectedItems, setResetSelectedItems] = useState(false);

  useEffect(() => {
    dispatch(fetchLabels());
  }, []);

  const openCreateLabel = () => setModalData({ isOpen: true, label: null });
  const closeLabelModal = () => setModalData({ isOpen: false, label: null });
  const openEditLabel = (label) => setModalData({ isOpen: true, label });
  const handleDelete = (id) => dispatch(deleteLabel(id));

  const columns = [
    {
      key: 'title',
      name: __('Label Title', 'gemcrm'),
      cell: (row) => (
        <Span color='var(--gemcrm-primary-color)'>
          {row.title}
        </Span>
      ),
    },
    {
      key: 'slug',
      name: __('Slug', 'gemcrm'),
      cell: (row) => row.slug,
    },
    {
      key: 'status',
      name: __('Status', 'gemcrm'),
      cell: (row) => (
        <Flex flexDirection='column' alignItems="center">
          <StatusOptions
            value={row.status}
            options={{ items: statusArray }}
            onChangeHandler={(newStatus) =>
              dispatch(updateLabel({ id: row.id, data: { status: newStatus } }))
            }
            suffix="label-dropdown"
          />
        </Flex>
      ),
    },
    {
      key: 'actions',
      name: __('Actions', 'gemcrm'),
      cell: (row) => (
        <OptionMenu
          options={[
            {
              type: 'button',
              label: __('Edit', 'gemcrm'),
              icon: <Span className='gemcrm-icon gemcrm-icon--edit' />,
              onClick: () => openEditLabel(row),
            },
            {
              type: 'button',
              suffix: 'trash',
              label: __('Delete', 'gemcrm'),
              icon: <Span className='gemcrm-icon gemcrm-icon--trash-two' />,
              onClick: () => handleDelete(row.id),
            },
          ]}
        />
      ),
    },
  ];

  const noDataText =
    records?.length === 0
      ? __(
        'Please, create label to see the available list here.',
        'gemcrm'
      )
      : __(
        'No matching results found. Please try a different search.',
        'gemcrm'
      );

  const subHeaderComponent = useMemo(() => (
    <Flex justifyContent='flex-end' mb={2}>
      <Button {...primaryBtn} onClick={openCreateLabel}>
        {__('Create New Label', 'gemcrm')}
      </Button>
    </Flex>
  ), []);

  return (
    <>
      <ReactModal
        isOpen={isOpen}
        onRequestClose={onRequestClose}
        title={__('Manage Labels', 'gemcrm')}
        isEnabledResizer={false}
        size="small"
      >
        <Box>
          <ListTable
            columns={columns}
            data={records ?? []}
            totalItems={records?.length ?? 0}
            showCheckbox={true}
            getSelectRowValue={(selectedRows) => {
              setSelectedItems(selectedRows);
              setResetSelectedItems(false);
            }}
            resetSelectedItems={resetSelectedItems}
            subHeaderComponent={subHeaderComponent}
            suffix='label-table'
            noDataText={noDataText}
            showPagination={false}
            dataFetchingStatus={loading}
          />
        </Box>
      </ReactModal>

      <LabelModal
        isOpen={modalData.isOpen}
        onRequestClose={closeLabelModal}
        label={modalData.label}
      />
    </>
  );
};

export default ManageLabel;
