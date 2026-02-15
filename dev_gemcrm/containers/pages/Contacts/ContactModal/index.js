import React, { useState, useEffect } from 'react';
import AddNewContactFormInner from './AddNewContactFormInner';
import PropTypes from 'prop-types';
import { __ } from '@wordpress/i18n';
import ReactModalFormik from '@Components/Modal/ReactModalFormik';
import Preloader from '@Components/Loader/Preloader';
import { useDispatch } from 'react-redux';
import { createContact, updateContact } from '@Redux/Slices/contactSlice/contactSlice';
import { showNotification } from '@Redux/Slices/notificationSlice/notificationSlice';
import { getContactInitialValues } from './helper';
import GEMCRMDrawer from '@Components/Chakra/GEMCRMDrawer';
import { Button } from '@chakra-ui/react';

const propTypes = {
	updateTopic: PropTypes.bool,
	isModalLoading: PropTypes.bool,
};

const ContactModal = (props) => {
	const {
		isOpen,
		onRequestClose,
		formData
	} = props;
	const dispatch = useDispatch();
	const [contactID, setContactID] = useState(
		formData?.ID ? formData?.ID : formData?.id
	);

	useEffect(() => {
		if (formData) {
			setContactID(formData?.ID ? formData?.ID : formData?.id);
		}
	}, [formData]);

	const onSubmitHandler = (values, { setSubmitting }) => {
		setSubmitting(true);

		const action = contactID
			? updateContact({ id: contactID, data: values })
			: createContact(values);

		const message = contactID ? __("Contact Update Successfully", "gemcrm") : __("Contact Create Successfully", 'gemcrm');

		dispatch(action)
			.unwrap()
			.then((res) => {
				if (res) {
					dispatch(showNotification({
						type: 'success',
						message: message,
						isShow: true
					}))
					onRequestClose();
				} else {
					dispatch(showNotification({
						type: 'error',
						message: res.message,
						isShow: true
					}))
				}
			})
			.finally(() => {
				setSubmitting(false);
			});
	};

	const validateContact = (values) => {
		const errors = {};

		if (!values.first_name) {
			errors.first_name = __('First name is required', 'gemcrm');
		}

		if (!values.email) {
			errors.email = __('Email is required', 'gemcrm');
		} else if (
			!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)
		) {
			errors.email = __('Invalid email address', 'gemcrm');
		}

		if (!values.status) {
			errors.status = __('Status IS required', 'gemcrm');
		}
		return errors;
	};


	return (
		<React.Fragment>
			<GEMCRMDrawer
				title={
					contactID
						? __("Update Contact", "gemcrm")
						: __("Add New Contact", "gemcrm")
				}
				resize={false}
				closeOnInteractOutside={true}
				size='lg'
				open={isOpen}
				onOpenChange={onRequestClose}
				close={onRequestClose}
				suffix="contact-form"
				formik={{
					enableReinitialize: true,
					initialValues: getContactInitialValues(contactID, formData),
					validate: validateContact,
					onSubmit: onSubmitHandler,
				}}
				submitButtonLabel={contactID ? "Update Contact" : "Add Contact"}
				closeButtonLabel={'Close'}
			>
				<AddNewContactFormInner />
			</GEMCRMDrawer>
		</React.Fragment>
	);
};

export default ContactModal;
