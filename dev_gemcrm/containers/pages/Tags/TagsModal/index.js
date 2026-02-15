import React from 'react';
import { useState } from 'react';
// import ReactModalFormik from '../../../Components/Modal/ReactModalFormik';
import { __ } from '@wordpress/i18n';
import ReactModalFormik from '@Components/Modal/ReactModalFormik';
import TagsFormInner from './tagsForminner';
import { useDispatch } from 'react-redux';
import { createTag, updateTag } from '@Redux/Slices/TagsSlice/TagsSlice';
import { tagInatialValues } from './helper';
import Preloader from '@Components/Loader/Preloader';

const TagsModal = ({ isOpen, onRequestClose, updatedData }) => {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const tagsId = updatedData?.id;

  const onSubmitHandler = (values, { setSubmitting, resetForm }) => {
    setSubmitting(true);
    setIsLoading(true);

    const actions = tagsId ? updateTag : createTag;

    dispatch(actions(values)).then(() => {
      onRequestClose();
      resetForm();
    }).finally(() => {
      setSubmitting(false)
    })
  }

  const validateTags = (values) => {
    const errors = {};

    if (!values.title) {
      errors.title = __('Title is required', 'gemcrm');
    }

    if (!values.slug) {
      errors.slug = __('Slug is required', 'gemcrm');
    }
    return errors;
  };

  return (
    <React.Fragment>
      <ReactModalFormik
        title={tagsId ? __('Update Existing Tag', 'gemcrm') : __('Create New Tag', 'gemcrm')}
        isOpen={isOpen}
        onRequestClose={onRequestClose}
        submitButtonLabel={
          tagsId ? __('Update', 'gemcrm') : __('Create', 'gemcrm')
        }
        suffix="tags-form"
        size="small"
        formik={{
          enableReinitialize: true,
          initialValues: tagInatialValues(updatedData),
          validate: validateTags,
          onSubmit: onSubmitHandler,
        }}
      >
        {isLoading ? <Preloader /> :
          <>
            <TagsFormInner />
          </>
        }
      </ReactModalFormik>
    </React.Fragment>
  );
};

export default TagsModal;