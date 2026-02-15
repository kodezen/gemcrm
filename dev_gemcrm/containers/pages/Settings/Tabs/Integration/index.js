import React from "react";
import { Tabs, Box, Text, Span } from "@chakra-ui/react";
import { useFormikContext } from "formik";
import { __, sprintf } from '@wordpress/i18n';
import { WooCommerce } from "./Tabs/WooCommerce";
import HeadingTopbar from "@Components/TopBar/HeadingTopbar";

const IntegrationArray = [
    {
        label: "WooCommerce",
        value: "woo",
        component: <WooCommerce />,
        key: 'is_woocommerce_active'
    },
    // {
    //     label: "Academy",
    //     value: "academy",
    //     component: <Box>Academy Component</Box>,
    //     key: 'is_academy_active'
    // },
];

const Integration = () => {
    const { values } = useFormikContext();

    const activeIntegrations = IntegrationArray.filter(
        (item) => values[item.key]
    );

    return (
        <React.Fragment>
            {activeIntegrations.length === 0 ? (
                <Box p={4} borderRadius="6px">
                    <HeadingTopbar label={__('Integration', 'gemcrm')} suffix="settings" />
                    <Text>No integrations are active.</Text>
                </Box>
            ) : (
                <Tabs.Root defaultValue={'woo'} variant="unstyled">
                    <Tabs.List
                        display="flex"
                        gap={3}
                        // borderBottom="1px solid var(--gemcrm-border-color)"
                        paddingBottom="8px"
                    >
                        {activeIntegrations.map((item) => (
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

                    {activeIntegrations.map((item) => (
                        <Tabs.Content key={item.value} value={item.value}>
                            {item.component}
                        </Tabs.Content>
                    ))}
                </Tabs.Root>
            )}
        </React.Fragment>
    );
};

export default Integration;
