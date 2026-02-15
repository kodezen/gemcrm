import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Flex, Text, Span } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { useQuery } from '@Utils/helper';
import ListTable from '@Components/ListTable';
import { deleteContact, fetchContactEmail, resendContactMail } from '@Redux/Slices/contactSlice/contactSlice';
import OptionMenu from '@Components/OptionMenu';

export const Emails = () => {
  const dispatch = useDispatch();
  const query = useQuery();
  const id = query.get('id');

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [total, setTotal] = useState(0);

  const fetchEmails = () => {
    if (!id) return;

    setLoading(true);

    dispatch(fetchContactEmail(id)).then(({ payload }) => {
      setPage(payload.page);
      setRecords(payload.records);
      setTotal(payload.per_page)
      setLoading(false)
    })
  };

  useEffect(() => {
    fetchEmails();
  }, [id, page, perPage]);


  const handleResendEmail = (record) => {
    dispatch(resendContactMail({
      campaignId: record?.campaign_id,
      contactId: record?.id,
      logId: record?.log_id
    }))

  }

  const columns = [
    {
      name: __('Title', 'gemcrm'),
      cell: (row) => (
        <Text fontWeight="500">
          {row.subject || '--'}
        </Text>
      ),
      columnWidth: "35%",
    },
    {
      name: __('Date', 'gemcrm'),
      cell: (row) => (
        <Text fontSize="14px">
          {row.sent_at || '--'}
        </Text>
      ),
      textAlign: "end",
      columnWidth: "35%",
    },
    {
      name: __('Status', 'gemcrm'),
      cell: (row) => (
        <Span
          color={row.status === 'sent' ? 'green.500' : 'orange.500'}
          textTransform="capitalize"
          fontWeight="600"
        >
          {row.status}
        </Span>
      ),
    },
    {
      key: 'action',
      name: __('Actions', 'gemcrm'),
      cell: (row) => (
        <OptionMenu
          options={[
            {
              type: 'button',
              label: __('View', 'gemcrm'),
              icon: <Span className="gemcrm-icon gemcrm-icon--edit" color='#000' />,
              // onClick: () => {
              //   setSelectedTag(row);
              //   setIsOpenModal(true);
              // },
            },
            {
              type: 'button',
              label: __('Resend', 'gemcrm'),
              icon: <Span className="gemcrm-icon gemcrm-icon--edit" color='#000' />,
              onClick: () => handleResendEmail(row),
            },
          ]}
        />
      ),
      columnWidth: "10%",
      textAlign: "end"
    },
  ];


  const noDataText = __('No emails found for this contact.', 'gemcrm');

  return (
    <>
      <ListTable
        columns={columns}
        data={records}
        showCheckbox={false}
        showPagination={true}
        currentPageNumber={page}
        rowsPerPage={perPage}
        totalItems={total}
        onChangePage={(newPage) => setPage(newPage)}
        onChangeItemsPerPage={(newPerPage) => {
          setPage(1);
          setPerPage(newPerPage);
        }}
        showColumnFilter={false}
        dataFetchingStatus={loading}
        noDataText={noDataText}
        suffix="contact-emails-table"
      />
    </>
  );
};

export default Emails;

