import React from 'react';
import { __ } from '@wordpress/i18n';
import { Flex, Text, Input } from '@chakra-ui/react';
import { Field, } from 'formik';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';

const BusinessSettings = () => {
    return (
        <>
            <HeadingTopbar label={__('Business Settings', 'gemcrm')} suffix="settings" />

            <GemCRMInput label={__('Business Name', 'gemcrm')}>
                <Field
                    as={Input}
                    name="settings.business.name"
                    placeholder={__('Enter your business name', 'gemcrm')}
                    className='gemcrm-input'
                    type='text'
                />
            </GemCRMInput>

            <GemCRMInput label={__('Business Full Address', 'gemcrm')} m="24px 0">
                <Field
                    as={Input}
                    name="settings.business.address"
                    placeholder={__('Enter your business address', 'gemcrm')}
                    className='gemcrm-input'
                    type='text'
                />
            </GemCRMInput>

            {/* <Flex flexDirection='column' mb="24px">
                <Text
                    padding='24px 24px 24px 16px'
                    border='1px solid var(--gemcrm-border-color)'
                    width='100%'
                    className='gemcrm-title'
                    margin={0}
                    borderBottom='none'
                    borderTopRadius='4px'

                >{__('Levels Logo', 'gemcrm')}</Text>
                <Text
                    textDecoration='underline'
                    borderTop='none'
                    padding='24px 24px 24px 16px'
                    border='1px solid var(--gemcrm-border-color)'
                    width='100%'
                    color='var(--gemcrm-primary-color)'
                    margin={0}
                    borderBottomRadius='4px'
                    cursor='pointer'
                >
                    {__('Set level Logo', 'gemcrm')}
                </Text>
            </Flex> */}

            <GemCRMInput label={__('Admin Email Addresses (Internal Use only)', 'gemcrm')}>
                <Field
                    as={Input}
                    name='settings.business.admin_email'
                    placeholder={__('{{wp.admin_email}}', 'gemcrm')}
                    className='gemcrm-input'
                    type='email'
                />
            </GemCRMInput>
        </>
    );
};

export default BusinessSettings;
