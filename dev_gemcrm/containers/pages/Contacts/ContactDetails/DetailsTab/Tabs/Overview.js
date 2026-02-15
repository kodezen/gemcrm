import React, { useEffect, useState } from 'react';
import { Flex, Button, Spinner, Box } from '@chakra-ui/react';
import { fetchContactById, updateContact } from '@Redux/Slices/contactSlice/contactSlice';
import { useQuery } from '@Utils/helper';
import { useDispatch } from 'react-redux';
import { Form, Formik } from 'formik';
import { getContactInitialValues } from '@Containers/pages/Contacts/ContactModal/helper';
import EditContactForm from './helper/EditContactForm';
import { primaryBtn } from '../../../../../../../assets/chakra';
import { __ } from '@wordpress/i18n';

export const Overview = () => {
    return (
        <React.Fragment>
            <EditContactForm />
        </React.Fragment>
    );
};
