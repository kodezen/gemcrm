import React, { useEffect, useState } from 'react'
import { Flex, SwitchRoot, SwitchHiddenInput, SwitchControl, SwitchLabel, Button, Span, } from '@chakra-ui/react';
import { Field, FieldArray, useFormikContext } from 'formik';
import { __ } from '@wordpress/i18n';
import ErrorMessage from '@Components/ErrorMessage';
import Editor from '@Components/Editor';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';
import ShortcodeInput from '@Components/ShortCodeInput';
import { primaryBtn, secondaryBtn } from '../../../../../../../assets/chakra';
import RecurringTestMail from './RecurringTestMail';
import { getTempleateById, updateTempleateById } from '@Redux/Slices/EmailTemplateSlice/EmailTemplateSlice';
import { fetchRecurringCampaignById } from '@Redux/Slices/recurringCampaignSlice/recurringCampaignSlice';
import { useDispatch, useSelector } from 'react-redux';
import ImportEMailTemplateModal from '@Containers/pages/EmailTemplate/ImportEMailTemplateModal';

export const EmailBody = () => {
    const { values, setFieldValue } = useFormikContext();
    const dispatch = useDispatch();
    const [openModal, setOpenModal] = useState(false);
    const [templatedata, setTemplateData] = useState('');
    const [importTemplate, setImportTemplate] = useState(false);
    const { campaignTemplate: templateById, loading: updateLoading } = useSelector(state => state.emailTemplates);

    const safeUtmParams =
        values?.meta?.utm_params?.length > 0
            ? values.meta.utm_params
            : [
                {
                    source: "",
                    medium: "",
                    name: "",
                    term: "",
                    content: "",
                },
            ];


    const openImportTemplate = () => setImportTemplate(true);
    const closeImportTemplate = () => setImportTemplate(false);

    useEffect(() => {
        if (!values?.template_id) return;
        dispatch(getTempleateById(values.template_id));
    }, [values?.template_id]);

    useEffect(() => {
        if (templateById?.content) {
            setTemplateData(values?.body);
        }
    }, [templateById]);

    const handleUpdate = () => {
        if (!values?.id) return;

        dispatch(
            updateTempleateById({
                id: values.template_id,
                content: templatedata,
            })
        ).then(() => {
            dispatch(fetchRecurringCampaignById(values?.id))
        })
    };

    return (
        <>
            <HeadingTopbar label={__('Email', 'gemcrm')} suffix="recurring-email-campaigns" />
            <Flex gap={4}>
                <GemCRMInput position="relative" label={__('Email Subject', 'gemcrm')} required={true} desc={<ErrorMessage name={'subject'} />} width='50%'>
                    <ShortcodeInput
                        value={values.subject}
                        onChange={(value) => setFieldValue('subject', value)}
                        placeholder="Email subject"
                    />
                </GemCRMInput>

                <GemCRMInput label={__('Email Pre-Header', 'gemcrm')} width='50%'>
                    <Field
                        name='pre_header'
                        placeholder={__('20% Off', 'gemcrm')}
                        className='gemcrm-input'
                    />
                </GemCRMInput>
            </Flex>

            <Flex direction="column" gap={6} m="24px 0">
                <SwitchRoot
                    onCheckedChange={(e) => {
                        setFieldValue('meta.enable_utm_params', e.checked)
                    }}
                    size='md'
                    colorPalette='blue'
                    className='role-switch'
                    checked={values.meta.enable_utm_params}
                >
                    <SwitchHiddenInput
                        checked={values.meta.enable_utm_params}
                    />
                    <SwitchControl />
                    <SwitchLabel
                        // color="gray.500"
                        fontWeight='400'
                    >
                        {__('Add UTM Parameters For URLs', 'gemcrm')}
                    </SwitchLabel>
                </SwitchRoot>

                {values?.meta?.enable_utm_params && (
                    <FieldArray name="meta.utm_params">
                        {({ push, remove }) => (
                            <Flex flexDirection="column" gap="16px">
                                {safeUtmParams.map((_, index) => (
                                    <Flex key={index} flexDirection="column" gap="24px">
                                        <Flex gap="16px">
                                            <GemCRMInput label={__('Campaign Source ', 'gemcrm')} required={true} desc={<ErrorMessage name={`meta.utm_params.${index}.source`} />} width='calc((100% / 3) - 8px)'>
                                                <Field
                                                    name={`meta.utm_params.${index}.source`}
                                                    className="gemcrm-input"
                                                    placeholder={'The referrer'}
                                                />
                                            </GemCRMInput>

                                            <GemCRMInput label={__('Campaign Medium ', 'gemcrm')} required={true} desc={<ErrorMessage name={`meta.utm_params.${index}.medium`} />} width='calc((100% / 3) - 8px)'>
                                                <Field
                                                    name={`meta.utm_params.${index}.medium`}
                                                    className="gemcrm-input"
                                                    placeholder={__('Marketing medium', 'gemcrm')}
                                                />
                                            </GemCRMInput>

                                            <GemCRMInput label={__('Campaign name (required)', 'gemcrm')} required={true} desc={<ErrorMessage name={`meta.utm_params.${index}.name`} />} width='calc((100% / 3) - 8px)'>
                                                <Field
                                                    name={`meta.utm_params.${index}.name`}
                                                    className="gemcrm-input"
                                                    placeholder={__('Product, promo code or slogan', 'gemcrm')}
                                                />
                                            </GemCRMInput>
                                        </Flex>

                                        <Flex gap="16px">
                                            <GemCRMInput label={__('Campaign Term', 'gemcrm')} width='calc(50%)'>
                                                <Field
                                                    name={`meta.utm_params.${index}.term`}
                                                    className="gemcrm-input"
                                                    placeholder={__('Identify the paid keywords', 'gemcrm')}
                                                />
                                            </GemCRMInput>

                                            <GemCRMInput label={__('Campaign Content', 'gemcrm')} width='calc(50%)'>
                                                <Field
                                                    name={`meta.utm_params.${index}.content`}
                                                    className="gemcrm-input"
                                                    placeholder={__('Use to differentiate ads', 'gemcrm')}
                                                />
                                            </GemCRMInput>
                                        </Flex>

                                        {/* {safeUtmParams.length > 1 && (
                                            <Button onClick={() => remove(index)}>Remove</Button>
                                        )} */}
                                    </Flex>
                                ))}

                                {/* <Button
                                        onClick={() =>
                                            push({
                                                source: "",
                                                medium: "",
                                                name: "",
                                                term: "",
                                                content: "",
                                            })
                                        }
                                    >
                                        Add UTM
                                    </Button> */}

                            </Flex>
                        )}
                    </FieldArray>
                )}
            </Flex>
            <HeadingTopbar
                label={__('Email Body', 'gemcrm')}
                suffix="recurring-email"
                rightContent={
                    <Flex gap="8px">
                        <Button {...primaryBtn} onClick={handleUpdate} isLoading={updateLoading}>
                            {__('Save', 'gemcrm')}
                        </Button>

                        {/* <Button
                            {...primaryBtn}
                            display="flex"
                            gap={1}
                            alignItems="center"
                            onClick={openImportTemplate}
                        >
                            <Span className="gemcrm-icon--file-text" />
                            <Span>{__('Import Template', 'gemcrm')}</Span>
                        </Button> */}
                    </Flex>
                }
            />
            <GemCRMInput>
                <Editor suffix="body" value={templatedata} onChange={setTemplateData} />
            </GemCRMInput>

            {importTemplate && (
                <ImportEMailTemplateModal isOpen={importTemplate} onRequestClose={closeImportTemplate} />
            )}
            <Button
                mt={'20px'}
                {...secondaryBtn}
                border={'1px solid var(--gemcrm-border-color)'}
                onClick={() => { setOpenModal(true); }}
            >
                {__('Send Test Mail', 'gemcrm')}
            </Button>
            {
                openModal && (
                    <RecurringTestMail
                        values={values}
                        isOpen={openModal}
                        onRequestClose={() => setOpenModal(false)}
                    />
                )
            }
        </>
    )
}
