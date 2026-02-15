import React, { useEffect, useMemo, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { useDispatch, useSelector } from 'react-redux';
import { Flex, Text, Span, Badge, Button } from '@chakra-ui/react';
import ListTable from '@Components/ListTable';
import OptionMenu from '@Components/OptionMenu';
import Search from '@Components/Search';
import { timeAgo } from '@Utils/helper';
import { fetchCampaignEmails } from '@Redux/Slices/campaignsSlice/campaignsSlice';
import { resendContactMail } from '@Redux/Slices/contactSlice/contactSlice';
import { secondaryBtn } from '../../../../../../../assets/chakra';

const Emails = ({ data }) => {
    const dispatch = useDispatch();
    const { emails, loading, total } = useSelector(state => state.campaigns);

    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [searchText, setSearchText] = useState('');
    const [filterOpened, setFilterOpened] = useState(null);
    const [filterClicked, setFilterClicked] = useState(null);

    const handleResend = (row) => {
        if (!row) return;
        dispatch(resendContactMail({
            campaignId: row?.campaign_id, 
            contactId: row?.contact_id,
            logId: row?.log_id
        }))
    }

    const fetchCampEmail = async ({
        page= currentPage,
        per_page= perPage,
        search= searchText,
        opened= filterOpened,
        clicked= filterClicked,
    }) => {
        dispatch(fetchCampaignEmails({ 
            campaignId: data.id,
            page,
            per_page,
            search,
            opened,
            clicked,
        }))
    }
 
    useEffect(() => { 
        if (!data?.id) return; 
        fetchCampEmail({})
    }, [data?.id, searchText]);

    const columns = [
        {
            name: __('Email', 'gemcrm'),
            cell: (row) => <Text fontSize="14px">{row.email || '--'}</Text>,
            columnWidth: '25%',
            textAlign: "start",
        },
        {
            name: __('Email Sent', 'gemcrm'),
            cell: (row) => (
                <Flex gap="4px" alignItems="center" justify={'center'}>
                    <Badge margin={0} p={'8px'} color={'var(--gemcrm-primary-color)'}>
                        <Span className="gemcrm-icon--send" />
                        <Span>{row.sent_count || 0}</Span>
                    </Badge>
                    {row.is_opened && (
                        <Badge margin={0} p={'8px'} color={'var(--gemcrm-primary-color)'}>
                            <Span className="gemcrm-icon--folder-open" />
                        </Badge>
                    )}
                </Flex>
            ),
            columnWidth: '20%',
        },
        {
            name: __('Date', 'gemcrm'),
            cell: (row) => <Text fontSize="14px">{row.sent_at ? timeAgo(row.sent_at) : '--'}</Text>,
            columnWidth: '20%',
        },
        {
            name: __('Status', 'gemcrm'),
            cell: (row) => (
                <Badge
                    fontSize="14px"
                    padding="8px 12px"
                    colorPalette={row.status === 'sent' ? 'green' : 'red'}
                >
                    {row.status || '--'}
                </Badge>
            ),
            columnWidth: '15%',
        },
        {
            name: __('Actions', 'gemcrm'),
            cell: (row) => (
                <OptionMenu
                    options={[
                        {
                            type: 'button',
                            label: __('Resend', 'gemcrm'),
                            icon: <span className="gemcrm-icon gemcrm-icon--mail" />,
                            onClick: () => handleResend(row),
                        },
                    ]}
                />
            ),
            textAlign: 'end',
            columnWidth: '20%',
        },
    ];


    const subHeaderComponentMemo = useMemo(() => {
        const searchHandler = (value) => {
            setSearchText(value);
            // setCurrentPage(1);
            fetchCampEmail({search: value})

        };

        return (
            <Flex gap="10px" alignItems="center">
                <Button
                    className='gemcrm-icon--mail-open-1'
                    {...secondaryBtn}
                    fontSize={'20px'}
                    onClick={() => {
                        setFilterOpened(true);
                        setFilterClicked(null);
                        fetchCampEmail({opened: true})
                    }}
                >
                </Button>

                {/* <Button
                    className={`filter-btn ${filterOpened === false ? 'active' : ''}`}
                    onClick={() => {
                        setFilterOpened(false);
                        setCurrentPage(1);
                    }}
                >
                </Button> */}
                {/* Clicked Filter Button */}
                <Button
                    className='gemcrm-icon--mouse-click'
                    {...secondaryBtn}
                    fontSize={'20px'}
                    onClick={() => {
                        setFilterClicked(true);
                        setFilterOpened(null);
                        fetchCampEmail({clicked: true})
                    }}
                >
                </Button>

                {/* <Button
                    className={`filter-btn ${filterClicked === false ? 'active' : ''}`}
                    onClick={() => {
                        setFilterClicked(false);
                        setCurrentPage(1);
                    }}
                >
                    {__('Not Clicked', 'gemcrm')}
                </Button> */}
                <Search
                    placeholder={__('Search Email', 'gemcrm')}
                    onSearchHandler={searchHandler}
                    defaultValue={searchText}
                />
            </Flex>
        );
    }, [searchText]);

    return (
        <ListTable
            columns={columns}
            data={emails.records ?? []}
            totalItems={total}
            showPagination={true}
            showCheckbox={false}
            onChangePage={(page) => {
                setCurrentPage(Number(page))
                fetchCampEmail({page, per_page: perPage, opened: filterOpened, clicked: filterClicked})
            }}
            onChangeItemsPerPage={(itemsPerPage) => { 
                setPerPage(Number(itemsPerPage)); 
                setCurrentPage(1); 
                fetchCampEmail({page, per_page: itemsPerPage, opened: filterOpened, clicked: filterClicked})
            }}
            rowsPerPage={perPage}
            subHeaderComponent={subHeaderComponentMemo}
            dataFetchingStatus={loading}
            noDataText={__('No emails found.', 'gemcrm')}
        />
    );
};

export default Emails;
