import React from 'react';
import { __ } from '@wordpress/i18n';
import ReactModal from '@Components/Modal/ReactModal';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';
import { Field, Formik, Form } from 'formik';
import { Input, Button } from '@chakra-ui/react';
import { primaryBtn } from '../../../../../../../assets/chakra';

const CreateModal = ({ open, onRequestClose, onSubmit }) => {

    return (
        <ReactModal
            isOpen={open}
            onRequestClose={onRequestClose}
            title={__('Create Campaign')}
        >
            <Formik
                initialValues={{ title: '' }}
                validate={(values) => {
                    const errors = {};
                    if (!values.title) {
                        errors.title = __('Title is required', 'gemcrm');
                    }
                    return errors;
                }}
                onSubmit={(values, actions) => {
                    onSubmit(values);      // parent এ পাঠাবে
                    actions.setSubmitting(false);
                }}
            >
                {({ isSubmitting, errors }) => (
                    <Form>

                        <GemCRMInput
                            label={__('Enter Title', 'gemcrm')}
                            required={true}
                            desc={errors.title}
                        >
                            <Field
                                placeholder="Enter Title"
                                name="title"
                                className="gemcrm-input"
                                as={Input}
                                type="text"
                            />
                        </GemCRMInput>

                        <Button
                            mt={4}
                            colorScheme="blue"
                            isLoading={isSubmitting}
                            type="submit"
                            {...primaryBtn}
                        >
                            {__('Create')}
                        </Button>

                    </Form>
                )}
            </Formik>
        </ReactModal>
    );
};

export default CreateModal;
