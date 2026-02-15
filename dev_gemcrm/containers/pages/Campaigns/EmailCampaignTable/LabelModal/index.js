import ReactModalFormik from '@Components/Modal/ReactModalFormik';
import React from 'react';
import { __ } from '@wordpress/i18n';
import LabelFormInner from './LabelFormInner';
import { useDispatch } from 'react-redux';
import { createLabel, updateLabel } from '@Redux/Slices/LabelSlice/LabelSlice';


const LabelModal = ({ isOpen, onRequestClose, label }) => {
  const dispatch = useDispatch();

  return (
    <React.Fragment>
      <ReactModalFormik
        title={label?.id ? __('Update Label', 'gemcrm') : __('Add New Label', 'gemcrm')}
        isOpen={isOpen}
        onRequestClose={onRequestClose}
        submitButtonLabel={label?.id ? __('Update', 'gemcrm') : __('Create', 'gemcrm')}
        suffix="label-form"
        size="small"
        formik={{
          enableReinitialize: true,
          initialValues: {
            title: label?.title || '',
            slug: label?.slug || '',
            status: label?.status || '',
          },
          onSubmit: (values, {setSubmitting}) => {
        setSubmitting(true);
      const action = label?.id
      ? updateLabel({id: label.id, data: values })
      : createLabel(values);
            dispatch(action).finally(() => {
        setSubmitting(false);
      onRequestClose(false);
            });
          }
        }}
      >
      {/* {isModalLoading ? (
                <div className="gemcrm-preloader">
                  <Preloader />
                </div>
              ) : ( */}
      <>
        <LabelFormInner />
      </>
      {/* )}  */}
    </ReactModalFormik>

    </React.Fragment >
  );
};

export default LabelModal;