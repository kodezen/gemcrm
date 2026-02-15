import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import { __ } from '@wordpress/i18n';
import AddCompanyFormInner from './AddCompanyFormInner';
import { createCompanies, updateCompany } from '@Redux/Slices/CompaniesSlice/CompaniesSlice';
import GEMCRMDrawer from '@Components/Chakra/GEMCRMDrawer';
import { companyValue } from './helper';

const CompanyModal = ({ isOpen, onRequestClose, initialValues = null }) => {
  const dispatch = useDispatch();

  const loading = useSelector((state) =>
    initialValues ? state.companies.loading.update : state.companies.loading.create
  );
  const onSubmitHandler = async (values, actions) => {
    actions.setSubmitting(true);
    try {
      if (initialValues?.id) {
        await dispatch(updateCompany({ id: initialValues.id, data: values })).unwrap();
      } else {
        await dispatch(createCompanies(values)).unwrap();
      }
    } catch (err) {
      console.error(err);
    } finally {
      actions.setSubmitting(false);
      onRequestClose(values);
    }
  };

  const validateCompanis = (values) => {
    const errors = {};

    if (!values.name) {
      errors.name = __('Company Name is required', 'gemcrm');
    }

    if (!values.email) {
      errors.email = __('Email is required', 'gemcrm');
    }

    return errors;
  };

  return (
    <GEMCRMDrawer
      title={__(initialValues ? 'Update Company' : 'Add New Company', 'gemcrm')}
      open={isOpen}
      onOpenChange={(e) => {
        if (!e.open) onRequestClose(null);
      }}
      close={() => onRequestClose(null)}
      size="lg"
      suffix="contact-form"
      submitButtonLabel={__(initialValues ? 'Update Company' : 'Create Company', 'gemcrm')}
      closeButtonLabel={__('Cancel', 'gemcrm')}
      resize={true}
      showCloseButton={true}
      formik={{
        enableReinitialize: true,
        initialValues: companyValue(initialValues?.id, initialValues),
        validate: validateCompanis,
        onSubmit: onSubmitHandler,
      }}
    >
      <AddCompanyFormInner />
    </GEMCRMDrawer>
  );
};

CompanyModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
  initialValues: PropTypes.object,
};

export default CompanyModal;