import React, { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';
import ReactModal from '@Components/Modal/ReactModal';
import { Box, Flex, Span, Text } from '@chakra-ui/react';
import { useDispatch } from 'react-redux';
import { deleteCampaign, duplicateCampaign } from '@Redux/Slices/campaignsSlice/campaignsSlice';
import { admin_url, API, namespace } from '@Utils/helper';

import './styles.scss'
import { Link } from 'react-router-dom';

const QuickStartsRow = ({ row, openRowId, setIsStartsOpen }) => {
    const dispatch = useDispatch();
    const [data, setData] = useState({});
    if (!openRowId || !row) return null;

    const handleDuplicate = () => {
        dispatch(duplicateCampaign(row.id));
    };

    const handleDelete = (id) => {
        dispatch(deleteCampaign(id));
        setIsStartsOpen(false);
    }
    useEffect(() => {
        if (!openRowId) return;

        const fetchCampaignStarts = async () => {
            try {
                const res = await API.get(
                    `${namespace}/campaign/${openRowId}`
                );

                setData(res.data);
            } catch (error) {
                console.error(error);
            }
        };

        fetchCampaignStarts();
    }, [openRowId]);

    const mailNotSend = Math.max(0, data.total_contacts - data.total_mail_sent);

    const clicks = Number(data?.clicks) || 0;
    const totalSent = Number(data?.total_mail_sent) || 0;
    const totalContacts = Number(data?.total_contacts) || 0;

    const clickRate = totalSent > 0
        ? ((clicks / totalSent) * 100).toFixed(2)
        : 0;

    const deliveryRate = totalContacts > 0
        ? ((totalSent / totalContacts) * 100).toFixed(2)
        : 0;

    return (
        <Flex
            flexDirection='column'
            background="#fff"
            margin='0 0 12px 12px'
            gap='24px'
        >
            <Text fontSize="16px" fontWeight="600" margin='0'>
                {__('Quick Starts', 'gemcrm')}
            </Text>

            <Flex justify="space-between" gap={'16px'} >
                <Stat label="Click" value={data.clicks || 0} />
                <Stat label="Contact" value={data.total_contacts || 0} />
                <Stat label="Send" value={data.total_mail_sent || 0} />
                <Stat label="Open Rate" value={`${data.email_open_rate}%`} />
                <Stat label="Remaining" value={mailNotSend || 0} />
                <Stat label={'Click Rate'} value={`${clickRate}%`} />
                <Stat label={'Delivery Rate'} value={`${deliveryRate}%`} />
            </Flex>

            <Flex gap={3} gapX='1rem'>

                <Link to={`${admin_url}admin.php?page=gemcrm-campaigns&action=edit&id=${row.id}`} className='gemcrm-quickstart-report'>
                    <Flex
                        display="flex"
                        gap="4px"
                        alignItems='center'
                        color="#1F845A"
                    >
                        <Span
                            className="gemcrm-icon gemcrm-icon--edit"
                            fontSize="14px"
                        />
                        <Span fontWeight="600" fontSize="12px">
                            {__('Edit', 'gemcrm')}
                        </Span>
                    </Flex>
                </Link>


                <Flex
                    display="flex"
                    gap="4px"
                    alignItems='center'
                    color="var(--gemcrm-primary-color)"
                    cursor='pointer'
                >
                    <Span
                        className="gemcrm-icon gemcrm-icon--export"
                        fontSize="14px"
                    />
                    <Span fontWeight="600" fontSize="12px">
                        {__('Export', 'gemcrm')}
                    </Span>
                </Flex>

                <Flex
                    display="flex"
                    gap="4px"
                    alignItems='center'
                    onClick={handleDuplicate}
                    cursor='pointer'
                >
                    <Span
                        className="gemcrm-icon gemcrm-icon--copy"
                        fontSize="14px"
                    />
                    <Span fontWeight="600" fontSize="12px">
                        {__('Duplicate', 'gemcrm')}
                    </Span>
                </Flex>
                <Flex
                    display="flex"
                    gap="4px"
                    alignItems='center'
                    color="#C9372C"
                    onClick={() => handleDelete(row.id)}
                    cursor='pointer'
                >
                    <Span
                        className="className='gemcrm-icon gemcrm-icon--trash-two"
                        fontSize="14px"
                    />
                    <Span fontWeight="600" fontSize="12px">
                        {__('Delete', 'gemcrm')}
                    </Span>
                </Flex>
            </Flex>
        </Flex>
    );
};

const Stat = ({ label, value }) => (
    <Flex direction="column" align="flex-start">
        <Text fontSize="12px" margin={0}>
            {label}
        </Text>
        <Text
            fontSize="16px"
            fontWeight="600"
            margin={0}
            display='block'
            color={label === 'Revenue' ? 'var(--gemcrm-primary-color)' : 'var(--gemcrm-font-color)'}
            width='100%'
            textAlign='center'
        >
            {value}
        </Text>
    </Flex>
);


export default QuickStartsRow;
