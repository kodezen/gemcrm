import React, { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';
import {
    Box,
    Flex,
    Image,
    Text,
    Table,
} from '@chakra-ui/react';
import { plugin_root_url } from '@Utils/helper';
import { useDispatch } from 'react-redux';
import { fetchRecurringCampaignLinks } from '@Redux/Slices/recurringCampaignSlice/recurringCampaignSlice';

const LinkOverview = ({ id }) => {
    const [data, setData] = useState([]);
    const dispatch = useDispatch();
    const hasData = Array.isArray(data) && data.length > 0;

    useEffect(() => {
        dispatch(fetchRecurringCampaignLinks(id)).then(({ payload }) => {

            setData(payload.records);
        })
    }, [])



    return (
        <Flex
            bg="var(--gemcrm-background)"
            flexDirection="column"
            borderRadius="8px"
            width="50%"
            overflow="hidden"
        >
            <Box
                borderBottom="1px solid var(--gemcrm-border-color)"
                padding="24px 16px"
            >
                <Text fontSize="20px" fontWeight="medium" margin="0">
                    {__('Link Activity', 'gemcrm')}
                </Text>
            </Box>
            <Box padding="16px">

                {hasData ? (
                    <Table.Root size="sm">
                        <Table.Header>
                            <Table.Row>
                                <Table.Cell>{__('URL', 'gemcrm')}</Table.Cell>
                                <Table.Cell isNumeric>{__('Unique Clicks', 'gemcrm')}</Table.Cell>
                            </Table.Row>
                        </Table.Header>
                        <Table.Body>
                            {data.map((item, index) => (
                                <Table.Row key={index}>
                                    <Table.Cell color="blue.600">
                                        {item.url}
                                    </Table.Cell>
                                    <Table.Cell isNumeric>
                                        {item.clicks}
                                    </Table.Cell>
                                </Table.Row>
                            ))}
                        </Table.Body>
                    </Table.Root>
                ) : (
                    <Flex
                        minHeight="220px"
                        alignItems="center"
                        justifyContent="center"
                        flexDirection="column"
                        gap="12px"
                    >
                        <Image
                            src={`${plugin_root_url}/assets/images/recordeNotFound.svg`}
                            maxW="180px"
                            opacity={0.8}
                        />
                        <Text fontSize="14px" color="gray.500">
                            {__('No link activity found', 'gemcrm')}
                        </Text>
                    </Flex>
                )}

            </Box>
        </Flex>
    );
};

export default LinkOverview;
