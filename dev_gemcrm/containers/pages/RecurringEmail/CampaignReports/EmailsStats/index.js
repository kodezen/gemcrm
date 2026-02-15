import React from 'react';
import { __ } from '@wordpress/i18n';
import { Box, Flex, Text } from '@chakra-ui/react';
import ChartAnalytics from './PieChart';

const EmailsStats = ({
    data,
    campaign,
}) => {
    return (
        <Flex
            bg={'var(--gemcrm-background)'}
            flexDirection={'column'}
            borderRadius={'8px'}
            width={'50%'}
            
        >
            <Box
                borderBottom={'1px solid var(--gemcrm-border-color)'}
                padding={'24px 16px'}
            >
                <Text
                    fontSize={'20px'}
                    fontWeight={'medium'}
                    margin={'0'}
                >
                    {__('Emails Stats', 'gemcrm')}
                </Text>
            </Box>
            <ChartAnalytics data={data} campaign={campaign} />
        </Flex>
    );
};

export default EmailsStats;