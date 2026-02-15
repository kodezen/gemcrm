import HeadingTopbar from '@Components/TopBar/HeadingTopbar'
import React from 'react'
import { __ } from '@wordpress/i18n';
import { ComaingSoonUI } from '@Components/ComingSoonUI';

export const WebHooks = () => {
    return (
        <React.Fragment>
            <HeadingTopbar label={__('Incomeing WebHooks', 'gemcrm')} suffix="settings" />
            <ComaingSoonUI
                title='Incoming WebHooks - Available on 26 Feb, 2026'
                subtitle='Incoming WebHooks that keep your audience engaged consistently, without manual work.'
            />

        </React.Fragment>
    )
}
