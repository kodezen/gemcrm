import { Box, Flex, Tabs } from '@chakra-ui/react'
import React from 'react'
import { __ } from '@wordpress/i18n';
import { Overview } from './Tabs/Overview';
import { Emails } from './Tabs/Emails';
import { Activity } from './Tabs/Activity';

const tabArray = [
    {
        label: 'Overview',
        value: 'overview',
        compo: <Overview />
    },
    // {
    //     label: 'Emails',
    //     value: 'emails',
    //     compo: <Emails />
    // },
    // {
    //     label: 'Activitys & Notes',
    //     value: 'Activitys & Notes',
    //     compo: <Activity />
    // }
];

export const DetailsTab = () => {
    return (
        <Box
            width="100%"
            borderRadius="md"
            background='var(--gemcrm-background)'
        >
            <Flex
                justifyContent="space-between"
                alignItems="center"
                mb={4}
                borderRadius="md"
            >
                <Tabs.Root defaultValue='overview' width='100%'>
                    <Tabs.List>
                        {tabArray.map((item) => (
                            <Tabs.Trigger key={item.value} value={item.value}>
                                {__(item.label, 'gemcrm')}
                            </Tabs.Trigger>
                        ))}
                    </Tabs.List>
                    {tabArray.map((item) => (
                        <Tabs.Content key={item.value} value={item.value}>
                            {item.compo}
                        </Tabs.Content>
                    ))}
                </Tabs.Root>

            </Flex>
        </Box>
    )
}
