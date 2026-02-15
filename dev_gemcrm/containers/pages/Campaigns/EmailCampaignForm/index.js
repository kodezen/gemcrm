import React, { useContext, useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Formik } from 'formik';
import { Flex, Button, Span, IconButton, Box } from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import {
  createCampaign,
  fetchCampaignById,
  updateCampaign,
} from '@Redux/Slices/campaignsSlice/campaignsSlice';
import { campaignDefaultValues, } from './helper';
import Compose from './Steps/Compose';
import SubjectSetting from './Steps/SubjectSetting/SubjectSetting';
import IncludedContacts from './Steps/IncludedContacts';
import ScheduleEmail from './Steps/ScheduleEmail';
import EmailCampaignTopBar from './EmailCampaignTopBar';
import FormikWizardContext, { FormikWizardProvider } from './context/FormikWizardContext';
import { admin_url } from '@Utils/helper';
import { primaryBtn } from '../../../../../assets/chakra';
import Preloader from '@Components/Loader/Preloader';

const steps = [
  { title: 'Compose', component: Compose },
  { title: 'Subject & Settings', component: SubjectSetting },
  { title: 'Recipients', component: IncludedContacts },
  { title: 'Review & Send', component: ScheduleEmail },
];

const validateCampaigns = (values) => {
  const errors = {};

  if (!values.title) {
    errors.title = __('Campaign Title is required', 'gemcrm');
  }

  if (!values.subject) {
    errors.subject = __('Email Subject is required', 'gemcrm');
  }
  return errors;
};

const EmailCampaignForm = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const [edit, setEdit] = useState(false);
  const stepFromUrl = parseInt(searchParams.get('step'), 10) || 0;
  const idFromUrl = searchParams.get('id') || null;

  const [activeStep, setActiveStep] = useState(stepFromUrl);
  const [campaignId, setCampaignId] = useState(idFromUrl);

  const { loading } = useSelector((state) => state.campaigns);

  const isLastStep = activeStep === steps.length - 1;

  // Fetch campaign for edit
  useEffect(() => {
    if (campaignId) {
      dispatch(fetchCampaignById(campaignId)).then(({ payload }) => {
        setEdit(payload);
      });
    }
  }, [campaignId, dispatch]);

  // Go to a specific step
  const goToStep = (step) => {
    if (step < 0 || step >= steps.length) return;
    setActiveStep(step);

    // Update URL
    searchParams.set('step', step);
    if (campaignId) searchParams.set('id', campaignId);
    window.history.replaceState(null, '', `?${searchParams.toString()}`);
  };

  // Form submission
  // const onSubmitHandler = async (values, actions) => {
  //   try {
  //     let response;

  //     if (!campaignId) {
  //       response = await dispatch(createCampaign(values)).unwrap();
  //       setCampaignId(response.id);

  //       searchParams.set('id', response.id);
  //       window.history.replaceState(null, '', `?${searchParams.toString()}`);
  //     } else {
  //       await dispatch(updateCampaign({ id: campaignId, data: values })).unwrap();
  //     }

  //     if (!isLastStep) {
  //       goToStep(activeStep + 1);
  //     }

  //     actions.setSubmitting(false);
  //   } catch (err) {
  //     actions.setSubmitting(false);
  //     console.error(err);
  //   }
  // };

  // Step navigation buttons
  const StepButtons = ({ submitForm, isSubmitting }) => (
    <Flex justifyContent="flex-end" gap={2}>
      {activeStep > 0 && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => goToStep(activeStep - 1)}
        >
          <Span
            className="gemcrm-icon--chevron-left"
            fontSize="16px"
            color="var(--gemcrm-primary-color)"
          />
        </Button>
      )}

      <Button
        size="sm"
        background="var(--gemcrm-primary-color)"
        color=""
        isLoading={isSubmitting}
        onClick={submitForm}
      >
        {isLastStep ? __('Save') : __('Save & Continue')}
      </Button>
    </Flex>
  );

  return (
    <FormikWizardProvider initialStep={parseInt(searchParams.get('step'), 10) || 0}>
      <Formik
        enableReinitialize
        initialValues={campaignDefaultValues(edit)}
        // validate={validateCampaigns}
        onSubmit={async (values, actions) => {
          try {
            let response;

            if (!campaignId) {
              response = await dispatch(createCampaign(values)).unwrap();
              setCampaignId(response.id);

              searchParams.set('id', response.id);
              window.history.replaceState(null, '', `?${searchParams.toString()}`);
            } else {
              await dispatch(updateCampaign({ id: campaignId, data: values })).unwrap();
            }

            actions.setSubmitting(false);
          } catch (err) {
            console.error(err);
            actions.setSubmitting(false);
          }
        }}
      >
        {({ submitForm, isSubmitting, values, setFieldValue, }) => {
          const { currentStepIndex, setCurrentStepIndex } = useContext(FormikWizardContext);
          const StepComponent = steps[currentStepIndex].component;
          const isLastStep = currentStepIndex === steps.length - 1;

          const handleNext = async () => {
            await submitForm();

            if (currentStepIndex < steps.length - 1) {
              setCurrentStepIndex(currentStepIndex + 1);
            } else {
              window.location.href = `${admin_url}admin.php?page=gemcrm-campaigns`;
            }
          };

          return (
            <form onSubmit={(e) => e.preventDefault()}>
              <EmailCampaignTopBar steps={steps} />

              <div className='gemcrm-page-content'>
                <div className='gemcrm-inner-page-content'>

                  {/* {loading ?
                    <Flex
                      minHeight={'400px'}
                    >
                      <Preloader />
                    </Flex>
                    : */}
                  <StepComponent values={values} setFieldValue={setFieldValue} />
                  {/* } */}
                </div>

                <Flex justifyContent="flex-end" alignItems="center" gap={2} mt={6}>
                  {currentStepIndex > 0 && (
                    <IconButton
                      size="sm"
                      variant="outline"
                      onClick={() => setCurrentStepIndex(currentStepIndex - 1)}
                    >
                      <Span className="gemcrm-icon--chevron-left" fontSize="16px" color="var(--gemcrm-primary-color)" />
                    </IconButton>
                  )}

                  <Button
                    size="sm"
                    {...primaryBtn}
                    loading={isSubmitting}
                    loadingText={__('Saveing...')}
                    onClick={handleNext}
                  >
                    {isLastStep ? __('Save') : __('Save & Continue')}
                  </Button>
                </Flex>
              </div>
            </form>
          );
        }}
      </Formik>
    </FormikWizardProvider >
  );
};

export default EmailCampaignForm;
