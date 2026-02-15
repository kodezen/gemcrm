import HeadingTopbar from '@Components/TopBar/HeadingTopbar'
import React from 'react'
import { __ } from '@wordpress/i18n';
import { ComaingSoonUI } from '@Components/ComingSoonUI'

export const SmartLinks = () => {
    return (
        <React.Fragment>
            <HeadingTopbar label={__('Magic Link', 'gemcrm')} suffix="settings" />
            <ComaingSoonUI
                title='Magic Link - Available on 26 Feb, 2026'
                subtitle='Magic Links in GemCRM let one click trigger tags, automations, and track user actions instantly.'
            />
        </React.Fragment>
    )
}
