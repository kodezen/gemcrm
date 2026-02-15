import React, { use, useEffect, useState } from 'react'
import { Formik, Form, Field, FieldArray } from 'formik'
import * as Yup from 'yup'
import { Box, Flex, Text, SwitchControl, SwitchHiddenInput, SwitchLabel, SwitchRoot, Button, Input } from '@chakra-ui/react'
import Editor from '@Components/Editor'
import ErrorMessage from '@Components/ErrorMessage'
import { __ } from '@wordpress/i18n';
import SubTopBar from '@Components/SubTopBar'
import { getSequenceCampaignInitialValues } from './helper'
import { primaryBtn, secondaryBtn } from '../../../../../../assets/chakra'
import TopBar from '@Components/TopBar'
import { useDispatch, useSelector } from 'react-redux'
import { createSequenceCampaign, fetchSequenceCampaignById, saveSequenceCampaign } from '@Redux/Slices/SequenceSlice/SequenceSlice'
import { admin_url } from '@Utils/helper'
import ShortcodeInput from '@Components/ShortCodeInput'
import Preloader from '@Components/Loader/Preloader'
import SequenceTestMailModal from './SequenceTestMail'
import TemplateEditor from '@Components/TemplateEditor'
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput'

const DAYS = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
]

const validationSchema = Yup.object({
    subject: Yup.string().required('Subject is required'),
    title: Yup.string().required('Campaign Title is required'),
})

const SequenceCampaignForm = ({
    sequenceId,
    id,
}) => {
    const dispatch = useDispatch();
    const { currentCampaign, loading } = useSelector(state => state.emailSequences);
    const [openModal, setOpenModal] = useState(false);

    useEffect(() => {
        if (!id) return;
        dispatch(fetchSequenceCampaignById(id)).unwrap();
    }, []);

    const handleSubmit = (values, { setSubmitting }) => {
        setSubmitting(true);
        if (id) {
            return dispatch(saveSequenceCampaign({
                id: id,
                data: values
            }))
                .unwrap()
                .then(() => {
                    setSubmitting(false);
                    setTimeout(() => {
                        window.location.href = `${admin_url}admin.php?page=gemcrm-campaigns&path=email-sequences&action=edit&id=${sequenceId}`;
                    }, 1000);
                })
                .catch(() => {
                    setSubmitting(false);
                });
        }
        return dispatch(createSequenceCampaign({
            id: sequenceId,
            data: values,
        }))
            .unwrap()
            .then(() => {
                setSubmitting(false);
                setTimeout(() => {
                    window.location.href = `${admin_url}admin.php?page=gemcrm-campaigns&path=email-sequences&action=edit&id=${sequenceId}`;
                }, 1000);
            })
            .catch(() => setSubmitting(false));
    };


    const onFetchHandler = () => {
        dispatch(fetchSequenceCampaignById(id)).unwrap();
    }

    return (
        <React.Fragment>
            <TopBar title="Email Sequence Campaign" />

            <Formik
                initialValues={getSequenceCampaignInitialValues(currentCampaign)}
                validationSchema={validationSchema}
                enableReinitialize
                onSubmit={handleSubmit}
            >
                {({ values, setFieldValue, isSubmitting }) => {

                    const safeUtmParams = values?.meta?.utm_params || []

                    return (
                        <Form>
                            {loading && !isSubmitting && (
                                <Flex justifyContent="center" alignItems="center" height="200px" minH={'400px'}>
                                    <Preloader />
                                </Flex>
                            )}
                            <Flex
                                direction="column"
                                marginTop={6}
                                // {...settingsContent}
                                maxWidth='100%'
                                flexDirection='column'
                                width={{ base: '98%', lg: '98%', xl: '85%' }}
                                height='100%'
                                mx="auto"
                                gap={6}
                                padding={6}
                                background="#FFF"
                                borderRadius="4px"
                                boxShadow="var(--gemcrm-shadow)"
                            >
                                <SubTopBar title='Email Info' />
                                <GemCRMInput label={__('Email Title', 'gemcrm')} required={true} desc={<ErrorMessage name={'title'} />} width='100%' position={'relative'}>
                                    <Field
                                        name='title'
                                        as={Input}
                                        type="text"
                                        placeholder={__('Enter title', 'gemcrm')}
                                        className='gemcrm-input'
                                    />
                                </GemCRMInput>

                                <Flex gap={4}>
                                    <GemCRMInput label={__('Email Subjecct', 'gemcrm')} required={true} desc={<ErrorMessage name={'subject'} />} width='50%' position={'relative'}>
                                        <ShortcodeInput
                                            value={values.subject}
                                            onChange={(value) => setFieldValue('subject', value)}
                                            shortcodes={[
                                                "{{contact.first_name}}",
                                                "{{contact.last_name}}",
                                                "{{contact.email}}"
                                            ]}
                                            placeholder="Email subject"
                                        />
                                        <ErrorMessage name="subject" />
                                    </GemCRMInput>
                                    <GemCRMInput label={__('Email Pre Header', 'gemcrm')}>
                                        <Field name="pre_header" className="gemcrm-input" />
                                    </GemCRMInput>

                                </Flex>
                                <SubTopBar title="Schedule & Delay" />

                                <Flex gap={4} alignItems="flex-end">
                                    <Flex flexDirection="column" width="200px">
                                        <Text>Delay Type</Text>
                                        <Field as="select" name="meta.delay_type" className="gemcrm-input">
                                            <option value="minutes">Minutes</option>
                                            <option value="hours">Hours</option>
                                            <option value="days">Days</option>
                                        </Field>
                                    </Flex>

                                    <Flex flexDirection="column" width="200px">
                                        <Text>Delay Value</Text>
                                        <Field type="number" min={1} name="meta.delay_value" className="gemcrm-input" />
                                    </Flex>

                                </Flex>

                                <Flex flexDir={'column'} mt={'12px'} gap={'12px'}>
                                    {/* <SwitchRoot
                                        checked={values.meta.enable_specific_days}
                                        onCheckedChange={(e) => {
                                            setFieldValue('meta.enable_specific_days', e.checked)
                                            if (!e.checked) {
                                                setFieldValue('meta.days', [])
                                            }
                                        }}
                                        size='md'
                                        colorPalette='blue'
                                    >
                                        <SwitchHiddenInput />
                                        <SwitchControl />
                                        <SwitchLabel>Send only on specific days</SwitchLabel>
                                    </SwitchRoot> */}

                                    

                                    {values.meta.enable_specific_days && (
                                        <Flex gap={3} flexWrap="wrap">
                                            {DAYS.map((day) => {
                                                const isActive = values.meta.days.includes(day)

                                                return (
                                                    <Flex
                                                        key={day}
                                                        cursor="pointer"
                                                        px="12px"
                                                        py="6px"
                                                        borderRadius="6px"
                                                        border="1px solid"
                                                        borderColor={isActive ? "blue.500" : "gray.300"}
                                                        bg={isActive ? "blue.50" : "white"}
                                                        onClick={() => {
                                                            if (isActive) {
                                                                setFieldValue(
                                                                    'meta.days',
                                                                    values.meta.days.filter(d => d !== day)
                                                                )
                                                            } else {
                                                                setFieldValue(
                                                                    'meta.days',
                                                                    [...values.meta.days, day]
                                                                )
                                                            }
                                                        }}
                                                    >
                                                        {day}
                                                    </Flex>
                                                )
                                            })}
                                        </Flex>
                                    )}

                                </Flex>
                                <Flex flexDirection={'column'} my={'12px'} gap={'12px'}>
                                    <SwitchRoot
                                        checked={values.meta.enable_utm_params}
                                        onCheckedChange={(e) => {
                                            setFieldValue('meta.enable_utm_params', e.checked)
                                        }}
                                        size='md'
                                        colorPalette='blue'
                                    >
                                        <SwitchHiddenInput />
                                        <SwitchControl />
                                        <SwitchLabel>Add UTM Parameters</SwitchLabel>
                                    </SwitchRoot>
                                </Flex>

                                {values.meta.enable_utm_params && (
                                    <FieldArray name="meta.utm_params">
                                        {() => (
                                            <Flex flexDirection="column" gap="16px">
                                                {safeUtmParams.map((_, index) => (
                                                    <Flex key={index} flexDirection="column" gap="12px">

                                                        <Flex gap="12px">
                                                            <Field name={`meta.utm_params.${index}.source`} className="gemcrm-input" placeholder="Source" />
                                                            <Field name={`meta.utm_params.${index}.medium`} className="gemcrm-input" placeholder="Medium" />
                                                            <Field name={`meta.utm_params.${index}.name`} className="gemcrm-input" placeholder="Campaign Name" />
                                                        </Flex>

                                                        <Flex gap="12px">
                                                            <Field name={`meta.utm_params.${index}.term`} className="gemcrm-input" placeholder="Term" />
                                                            <Field name={`meta.utm_params.${index}.content`} className="gemcrm-input" placeholder="Content" />
                                                        </Flex>

                                                    </Flex>
                                                ))}
                                            </Flex>
                                        )}
                                    </FieldArray>
                                )}

                                {/* <SubTopBar title="Email Body" />

                                        <Editor
                                            value={values.body}
                                            onChange={(value) => setFieldValue('body', value)}
                                        /> */}
                                <Flex flexDirection={'column'} mt={'12px'}>
                                    <TemplateEditor
                                        id={id}
                                        values={values}
                                        onUpdateSuccess={onFetchHandler}
                                    />
                                </Flex>
                                <Flex justifyContent="space-between" mt={4}>
                                    <Button
                                        size="sm"
                                        {...secondaryBtn}
                                        border={'1px solid var(--gemcrm-border-color)'}
                                        onClick={() => { setOpenModal(true); }}
                                    >
                                        {__('Send Test Mail', 'gemcrm')}
                                    </Button>
                                    <Button
                                        type="submit"
                                        {...primaryBtn}
                                        isLoading={isSubmitting}
                                        loadingText="Saving..."
                                        spinnerPlacement="start"
                                    >
                                        Save Campaign
                                    </Button>

                                </Flex>
                            </Flex>
                        </Form>
                    )
                }}
            </Formik>
            {
                openModal && <SequenceTestMailModal
                    isOpen={openModal}
                    onRequestClose={() => setOpenModal(false)}
                    values={currentCampaign}
                />

            }
        </React.Fragment >
    )
}

export default SequenceCampaignForm;
