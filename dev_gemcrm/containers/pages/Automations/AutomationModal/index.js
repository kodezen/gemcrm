import React from 'react';
import CreateAutomationFormInner from './CreateAutomationFormInner';
import ReactModalFormik from '@Components/Modal/ReactModalFormik';
import { __ } from '@wordpress/i18n';
import CreateFromScratch from './CreateFromScratch';


const AutomationModal = ({ isOpen, onRequestClose }) => {
  const onSubmitHandler = (values, actions) => {
    actions.setSubmitting(true);
    console.log('values', values)
    actions.setSubmitting(false);
  };

  return (
    <React.Fragment>
      <ReactModalFormik
        title={__('Create an Automation Funnel', 'gemcrm')}
        isOpen={isOpen}
        onRequestClose={onRequestClose}
        submitButtonLabel={
          // lessonID
          // 	? __('Update Lesson', 'gemcrm')
          // : 
          __('Create Contact', 'gemcrm')
        }
        // suffix="lesson-form"
        size="small"
        // size="medium"
        formik={{
          enableReinitialize: true,
          // initialValues: getLessonInitialValues(lessonID, formData),
          initialValues: {
            designTemplate: ''
            // last_name: '',
            // email: '',
            // phone: '',
            // list: '',
            // tag: '',
            // status: '',
            // company: '',
            // add_custom_data: false,
            // add_address_info: false,
          },
          onSubmit: onSubmitHandler,
        }}
      >
        {/* {isModalLoading ? (
            <div className="gemcrm-preloader">
              <Preloader />
            </div>
          ) : ( */}
        <>
          <CreateAutomationFormInner />
          {/* <CreateFromScratch /> */}
        </>
        {/* )} */}
      </ReactModalFormik>
    </React.Fragment>
  );
};

export default AutomationModal;