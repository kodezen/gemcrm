import React, { useState } from 'react';
import { Box, Flex, Text, HStack, RadioGroup, Image, Input } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { Field, useFormikContext } from 'formik';
import Editor from '@Components/Editor';
import box from '../../../../../../assets/images/email_boxed.svg';
import centered from '../../../../../../assets/images/email_left.svg';
import left from '../../../../../../assets/images/email_right.svg';
import open from '../../../../../../assets/images/email_opened.svg';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';
import ShortcodeInput from '@Components/ShortCodeInput';

import './styles.scss'

const DoubleOptSettings = () => {
    const [loading, isLoading] = useState(false);
    const { setFieldValue, handleSubmit, isSubmitting, dirty, values, } = useFormikContext();

    const items = [
        { label: "Show Message", value: "show_message" },
        { label: "Redirect to an URL", value: "redirect" },
    ]

    const designTemplates = [
        {
            title: 'Simple Boxed',
            id: 1,
            value: 'simple_boxed',
            icon: box
        },
        {
            title: 'Plain Centered',
            value: 'plain_centered',
            id: 2,
            icon: centered
        },
        {
            title: 'Plain Left',
            value: 'plain_left',
            id: 3,
            icon: left
        },
        {
            title: 'Plain Editor',
            value: 'plain_editor',
            id: 4,
            icon: open
        },
    ]

    return (
        <>
            <HeadingTopbar label={__('Double Opt-in Settings', 'gemcrm')} suffix="settings" />

            <GemCRMInput label={__('Email Subject', 'gemcrm')} mb="24px">
                <ShortcodeInput
                    value={values.settings.double_opt_in_email_settings?.subject}
                    onChange={(value) => setFieldValue('settings.double_opt_in_email_settings.subject', value)}
                    placeholder="Email subject"
                />
            </GemCRMInput>

            <GemCRMInput label={__('Email Pre Header', 'gemcrm')} mb="24px">
                <Field
                    name='settings.double_opt_in_email_settings.pre_header'
                    placeholder={__('Email Pre Header ', 'gemcrm')}
                    className='gemcrm-input'
                    as={Input}
                    type='text'
                />
            </GemCRMInput>

            <GemCRMInput mb="24px">
                <Editor
                    suffix="body"
                    value={values.settings.double_opt_in_email_settings?.body}
                    onChange={(value) =>
                        setFieldValue('settings.double_opt_in_email_settings.body', value)
                    }
                />
            </GemCRMInput>

            {/* <GemCRMInput label={__('Design Template', 'gemcrm')} mb="24px">
                <Flex gap={3}>
                    {designTemplates.map(item => {
                        return (
                            <Flex
                                flex={1}
                                border='1px solid var(--gemcrm-border-color)'
                                borderRadius='4px'
                                flexDirection='column' gap={2}
                                paddingBlock={1}
                                cursor='pointer'
                                onClick={() => (setFieldValue('settings.double_opt_in_email_settings.template', item.value)
                                )}
                            >
                                <Flex
                                    paddingLeft='6px'
                                    gap={.5}
                                    alignItems='center' justifyContent='flex-start'
                                >
                                    <Box
                                        background='#E2483D'
                                        height='3px'
                                        width='3px'
                                        borderRadius='100%'
                                    />
                                    <Box
                                        background='#22A06B'
                                        height='3px'
                                        width='3px'
                                        borderRadius='100%'
                                    />
                                    <Box
                                        background='#F97316'
                                        height='3px'
                                        width='3px'
                                        borderRadius='100%'
                                    />
                                </Flex>
                                <Flex width='100%' background='#F2F2FF' height='60px' alignItems='center' justifyContent='center'>
                                    <Image src={item.icon} />
                                </Flex>

                                <Text margin={0} textAlign='center' fontSize='10px' color={values?.settings.double_opt_in_email_settings.template === item.value ? 'var(--gemcrm-primary-color)' : '#000'}>
                                    {item.title}
                                </Text>

                            </Flex>
                        )
                    })}
                </Flex>
            </GemCRMInput> */}

            <HeadingTopbar label={__('After Confirmation Actions', 'gemcrm')} suffix="settings" />

            <GemCRMInput label={__('After Confirmation Type', 'gemcrm')} mb="24px">
                <RadioGroup.Root
                    size="sm"
                    colorPalette="blue"
                    value={values.settings.double_opt_in_email_settings?.after_confirmation.type}
                    onValueChange={(val) =>
                        setFieldValue(
                            "settings.double_opt_in_email_settings.after_confirmation.type",
                            val.value
                        )
                    }
                >
                    <HStack gap="6">
                        {items.map((item) => (
                            <RadioGroup.Item
                                key={item.value}
                                value={item.value}
                                _checked={{
                                    color: "blue.600",
                                }}
                            >
                                <RadioGroup.ItemHiddenInput />
                                <RadioGroup.ItemIndicator />
                                <RadioGroup.ItemText>
                                    {item.label}
                                </RadioGroup.ItemText>
                            </RadioGroup.Item>
                        ))}
                    </HStack>
                </RadioGroup.Root>
            </GemCRMInput>

            {values.settings.double_opt_in_email_settings?.after_confirmation.type == 'show_message' && (
                <GemCRMInput>
                    <Editor
                        suffix="confirmation"
                        value={values.settings.double_opt_in_email_settings?.after_confirmation.message_content}
                        onChange={(value) =>
                            setFieldValue(
                                'settings.double_opt_in_email_settings.after_confirmation.message_content',
                                value
                            )
                        }
                    />
                </GemCRMInput>
            )}
            {values.settings.double_opt_in_email_settings?.after_confirmation.type === 'redirect' && (
                <GemCRMInput>
                    <Field
                        name='settings.double_opt_in_email_settings.after_confirmation.conf_redirect_url'
                        placeholder={__('Enter Redrict Links', 'gemcrm')}
                        className='gemcrm-input'
                        as={Input}
                        type='text'
                    />
                </GemCRMInput>
            )}

        </>
    );
};

export default DoubleOptSettings;
