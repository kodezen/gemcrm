import React from 'react';
import { __ } from '@wordpress/i18n';
import CampaignDetails from './CampaignDetails';
import Emails from './Emails';
import Actions from './Actions';
import { Flex, Span, Tabs, Text } from '@chakra-ui/react';

const ReportsTabs = ({ data }) => {
    const tabData = [
        {
            label: __('Campaign Details', 'gemcrm'),
            compo: <CampaignDetails data={data} />,
            value: 'campaignDetails',
            icon: 'details',
        },
        {
            label: __('Emails', 'gemcrm'),
            compo: <Emails data={data} />,
            value: 'emails',
            icon: 'email',
        },
        // {
        //     label: __('Actions', 'gemcrm'),
        //     compo: <Actions data={data} />,
        //     value: 'actions',
        //     icon: 'actions',
        // },
    ];

    return (
        <div className="gemcrm-page-content">
            <Tabs.Root
                defaultValue="campaignDetails"
                background='var(--gemcrm-background)'
                padding='24px'
            >

                <Tabs.List borderBottom="1px solid #E2E8F0">

                    {tabData.map((item) => (
                        <Tabs.Trigger
                            key={item.value}
                            value={item.value}
                            display="flex"
                            alignItems="center"
                            gap="8px"
                            padding="10px 14px"
                            borderRadius="4px 4px 0 0"
                            transition="all 0.2s ease"
                            _hover={{
                                color: 'var(--gemcrm-primary-color)',
                                background: '#F6F7F8',
                            }}
                            _focus={{
                                outline: 'none',
                                boxShadow: 'none',
                            }}
                            _selected={{
                                outline: 'none',
                                color: 'var(--gemcrm-primary-color)',
                                borderBottom: '2px solid var(--gemcrm-primary-color)',
                            }}
                            _focusVisible={{
                                outline: 'none',
                                boxShadow: 'none',
                            }}
                        >
                            <Span
                                className={`gemcrm-icon gemcrm-icon--${item.icon}`}
                                fontSize="16px"
                            />
                            {item.label}
                        </Tabs.Trigger>
                    ))}

                </Tabs.List>

                {tabData.map((item) => (
                    <Tabs.Content
                        key={item.value}
                        value={item.value}
                        padding="16px 0"
                    >
                        {item.compo}
                    </Tabs.Content>
                ))}

            </Tabs.Root>
        </div>
    );
};

export default ReportsTabs;
