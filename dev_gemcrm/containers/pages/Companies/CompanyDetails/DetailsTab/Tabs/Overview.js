import { Flex, Button, Spinner, Box } from '@chakra-ui/react';
import { fetchContactById, updateContact } from '@Redux/Slices/contactSlice/contactSlice';
import { useQuery } from '@Utils/helper';
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Form, Formik } from 'formik';
import EditContactForm from './helper/EditContactForm';
import { fetchCompanyById, updateCompany } from '@Redux/Slices/CompaniesSlice/CompaniesSlice';
import { companyValue } from '@Containers/pages/Companies/CompanyModal/helper';

export const Overview = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);

    const dispatch = useDispatch();
    const query = useQuery();
    const id = query.get('id');

    useEffect(() => {
        if (id) {
            setLoading(true);
            dispatch(fetchCompanyById(id)).then(({ payload }) => {
                setData(payload);
                setLoading(false);
            });
        }
    }, [id, dispatch]);

    const handleSubmit = (values) => {
        dispatch(updateCompany({
            id,
            data: values
        })).then(() => {
            dispatch(fetchCompanyById(id)).then(({ payload }) => {
                setData(payload);
                setLoading(false);
            });
        })
    };

    if (loading || !data) {
        return (
            <Flex width="100%" height="300px" align="center" justify="center">
                <Spinner size="lg" />
            </Flex>
        );
    }

    return (
        <Flex width="100%" direction="column">

            <Formik
                enableReinitialize
                initialValues={companyValue(id, data)}
                onSubmit={handleSubmit}
            >
                {({ handleSubmit, isSubmitting }) => (
                    <Form onSubmit={handleSubmit}>
                        <Box mb={2}>
                            <EditContactForm />
                        </Box>

                        <Flex
                            justify={'flex-end'}
                            alignItems={'center'}
                            borderTop="1px solid var(--gemcrm-border-color)"
                            width={'100%'}
                        >
                            <Button
                                type="submit"
                                colorScheme="blue"
                                isLoading={isSubmitting}
                                marginTop={'8px'}
                                backgroundColor='var(--gemcrm-primary-color)'
                            >
                                Save Changes
                            </Button>
                        </Flex>
                    </Form>
                )}
            </Formik>

        </Flex>
    );
};
