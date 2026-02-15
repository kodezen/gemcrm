import React from 'react'
import { Tabs } from '@chakra-ui/react'
import { __ } from '@wordpress/i18n';
import { Overview } from './Tabs/Overview';
import { Emails } from './Tabs/Emails';
import EditContactForm from './Tabs/helper/EditContactForm';

const tabArray = [
    {
        label: 'Overview',
        value: 'overview',
        compo: <EditContactForm />
    },
    {
        label: 'Emails',
        value: 'emails',
        compo: <Emails />
    },
    // {
    //     label: 'Activitys & Notes',
    //     value: 'Activitys & Notes',
    //     compo: <Activity />
    // }
];

export const DetailsTab = () => {
    return (
        <Tabs.Root defaultValue='overview' width='100%'>
            <Tabs.List>
                {tabArray.map((item) => (
                    <Tabs.Trigger
                        key={item.value}
                        value={item.value}
                    >
                        {__(item.label, 'gemcrm')}
                    </Tabs.Trigger>
                ))}
            </Tabs.List>

            {tabArray.map((item) => (
                <Tabs.Content
                    key={item.value}
                    value={item.value}
                    _open={{
                        animationName: "fade-in, scale-in",
                        animationDuration: "300ms",
                    }}
                    _closed={{
                        animationName: "fade-out, scale-out",
                        animationDuration: "120ms",
                    }}
                >
                    {item.compo}
                </Tabs.Content>
            ))}
        </Tabs.Root>
    )
}
