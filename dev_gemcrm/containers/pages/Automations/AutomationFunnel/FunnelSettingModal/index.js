import ReactModalFormik from '@Components/Modal/ReactModalFormik';
import React from 'react';
import FunnelSettingFormInner from './FunnelSettingFormInner';
import { __ } from '@wordpress/i18n';

const FunnelSettingModal = ({isOpen, onRequestClose}) => {
     const onSubmitHandler = (values, actions) => {
    actions.setSubmitting(true);
    actions.setSubmitting(false);
  };
  return (
    <React.Fragment>
             <ReactModalFormik
               title={__('Edit Primary Automation Trigger', 'gemcrm')}
               isOpen={isOpen}
               onRequestClose={onRequestClose}
              //  submitButtonLabel={
              //    // lessonID
              //    // 	? __('Update Lesson', 'gemcrm')
              //    // : 
              //    __('Update', 'gemcrm')
              //  }
               // suffix="lesson-form"
               size="small"
               formik={{
                 enableReinitialize: true,
                 // initialValues: getLessonInitialValues(lessonID, formData),
                 initialValues: {
                  trigger:'',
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
                 <FunnelSettingFormInner/>
               </>
               {/* )} */}
             </ReactModalFormik>
           </React.Fragment>
  );
};

export default FunnelSettingModal;