import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Formik, Form } from "formik";
import { Button } from "@chakra-ui/react";
import { __ } from "@wordpress/i18n";

import TopBar from "@Components/TopBar";
import Preloader from "@Components/Loader/Preloader";
import { ProfileView } from "./ProfileView";
import { DetailsTab } from "./DetailsTab";

import { getContactInitialValues } from "../ContactModal/helper";
import {
    fetchContactById,
    updateContact,
} from "@Redux/Slices/contactSlice/contactSlice";
import { primaryBtn } from "../../../../../assets/chakra";

const ContactDetails = ({ id }) => {
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    useEffect(() => {
        setLoading(true);
        dispatch(fetchContactById(id))
            .then(({ payload }) => {
                setData(payload);
            })
            .finally(() => setLoading(false));
    }, [id]);

    const handleSubmit = async (values, { setSubmitting, resetForm }) => {
        try {
            const { payload } = await dispatch(
                updateContact({ id, data: values })
            );
            resetForm({
                values: getContactInitialValues(id, payload),
            });
        } finally {
            setSubmitting(false);
        }
    };


    if (loading) return <Preloader />;

    return (
        <Formik
            enableReinitialize
            initialValues={getContactInitialValues(id, data)}
            onSubmit={handleSubmit}
        >
            {({ isSubmitting, dirty }) => (
                <Form>
                    <TopBar
                        path={__('Contact Details', 'gemcrm')}
                        rightContent={
                            <Button
                                {...primaryBtn}
                                type="submit"
                                disabled={!dirty || isSubmitting}
                                loading={isSubmitting}
                                loadingText={__('Saveing...')}
                            >
                                {__('Save Contact', 'gemcrm')}
                            </Button>
                        }
                    />

                    <div className="gemcrm-inner-page-content">
                        <ProfileView id={id} />
                        <DetailsTab />
                    </div>
                </Form>
            )}
        </Formik>
    );
};

export default ContactDetails;
