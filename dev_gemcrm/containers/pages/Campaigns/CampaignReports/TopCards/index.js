import React, { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Box, Flex } from '@chakra-ui/react';
import CountCard from '@Components/Cards/CountCard';
import { useDispatch } from 'react-redux';
import { fetchCampaignStats } from '@Redux/Slices/campaignsSlice/campaignsSlice';

const TopCards = ({ id, data, campaign }) => {
    const dispatch = useDispatch();
    // const [payloadData, setData] = useState(false);

    // useEffect(() => {
    //     dispatch(fetchCampaignStats(id)).then(({ payload }) => {
    //         setData(payload)
    //     })
    // }, [])

    const clicks = data?.clicked_counts?.click_count;
    // const totalContacts = Number(data?.contact_count) || 0;
    // const totalSent = Number(payloadData?.total_mail_sent) || 0;

    // const clickRate = totalSent > 0
    //     ? ((clicks / totalSent) * 100).toFixed(2)
    //     : 0;

    // const deliveryRate = totalContacts > 0
    //     ? ((totalSent / totalContacts) * 100).toFixed(2)
    //     : 0;


    const cards = [
        {
            count: Number(data?.contact_count),
            icon: 'mail-check1',
            title: 'Send emails',
        },
        {
            count: Number(data?.email_open_stats?.open_rate) + '%',
            icon: 'mail-open-1',
            title: 'Open Rate',
        },
        {
            count: Number(clicks),
            icon: 'mouse-click',
            title: 'Total Clicks',
        },
        // {
        //     count: Math.round(( 100 * data?.clicked_counts?.clicked_email_count) / data?.total_mail_sent)  + '%' ?? 0,
        //     icon: 'message-dot',
        //     title: 'Click To Open Rate',
        // },
    ]


    return (
        <Flex gap="16px" flexWrap="wrap" mb="24px">
            {cards.map((item, i) => {
                return (
                    <Box
                        key={i}
                        className='gemcrm-count-cards'
                        p="16px 0px"
                        w={{ base: "100%", lg: "calc((100% - 32px) / 2)", xl: "calc((100% - 48px) / 4)" }}
                    >
                        <CountCard count={item?.count} label={item?.title} classIcon={item?.icon} />
                    </Box>
                )
            })}
        </Flex>
    );
};

export default TopCards;