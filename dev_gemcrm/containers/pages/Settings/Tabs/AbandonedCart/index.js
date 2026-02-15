import HeadingTopbar from '@Components/TopBar/HeadingTopbar'
import React from 'react'
import { __ } from '@wordpress/i18n';
import { ComaingSoonUI } from '@Components/ComingSoonUI';

export const AbandonedCart = () => {
    return (
        <React.Fragment>
            <HeadingTopbar label={__('Abandoned Cart', 'gemcrm')} suffix="settings" />
            <ComaingSoonUI
                title='Abandoned Cart - Available on 26 Feb, 2026'
                subtitle='The cart abandonment feature in GemCRM automatically follows up with shoppers who leave without buying, helping recover lost sales through targeted emails and automations.'
            />

        </React.Fragment>
    )
}
