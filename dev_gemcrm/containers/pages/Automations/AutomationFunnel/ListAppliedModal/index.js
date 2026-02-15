import ReactModalFormik from '@Components/Modal/ReactModalFormik';
import React from 'react';
import { __ } from '@wordpress/i18n';
import ListAppliedModalFormInner from './ListAppliedModalFormInner';

const ListAppliedModal = ({isOpen, onRequestClose,onSubmitHandler,modalItem}) => {
  //    const onSubmitHandler = (values, actions) => {
  //   actions.setSubmitting(true);
  //   console.log('values', values)
  //   actions.setSubmitting(false);
  // };
  return (
    <React.Fragment>
             <ReactModalFormik
               title={__('List Applied', 'gemcrm')}
               isOpen={isOpen}
               onRequestClose={onRequestClose}
              //  submitButtonLabel={
              //    // lessonID
              //    // 	? __('Update Lesson', 'gemcrm')
              //    // : 
              //    __('Update', 'gemcrm')
              //  }
               suffix="automation-form"
               size="small"
               formik={{
                 enableReinitialize: true,
                 // initialValues: getLessonInitialValues(lessonID, formData),
                 initialValues: {
                 trigger:'',
                 automation_name:modalItem?.automation_name,
                 internal_description:modalItem?.internal_description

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
          <ListAppliedModalFormInner />
        </>
        {/* )} */}
      </ReactModalFormik>
    </React.Fragment>
  );
};

export default ListAppliedModal;