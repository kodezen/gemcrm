import React from 'react'
import ReactModalFormik from '@Components/Modal/ReactModalFormik'
import { __ } from '@wordpress/i18n';
import { Input, } from '@chakra-ui/react';
import { Field } from 'formik';
import ErrorMessage from '@Components/ErrorMessage';
import { initialSequenceValues } from './helper';
import { useDispatch } from 'react-redux';
import { createEmailSequence } from '@Redux/Slices/SequenceSlice/SequenceSlice';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';

export const EmailSequenceModal = ({ isOpen, onRequestClose }) => {
    const dispatch = useDispatch();

    const onsubmitHandler = (values, { setSubmitting, resetForm }) => {
        setSubmitting(true);

        dispatch(createEmailSequence(values))
            .then(() => {
                setSubmitting(false);
                onRequestClose()
                resetForm()
            });
    };

    return (
        <ReactModalFormik
            title={__('Create new email sequence', 'gemcrm')}
            isOpen={isOpen}
            onRequestClose={onRequestClose}
            submitButtonLabel={__('Create Sequence', 'gemcrm')}
            size="small"
            formik={{
                enableReinitialize: true,
                initialValues: initialSequenceValues,
                onSubmit: onsubmitHandler,
            }}
        >
            <GemCRMInput position="relative" label={__('Sequence Title', 'gemcrm')} required={true} desc={<ErrorMessage name={'title'} />}>
                <Field
                    name="title"
                    as={Input}
                    type="text"
                    placeholder={__('Newsletter Subscribers ', 'gemcrm')}
                    className="gemcrm-input"
                />
            </GemCRMInput>
        </ReactModalFormik>
    )
}
