import React, { useContext, useEffect, useState } from 'react';
import { Formik } from 'formik';
import { __ } from '@wordpress/i18n';
import { Box, } from '@chakra-ui/react';
import RecurringEmailTopBar from './RecurringEmailTopBar';
import Start from './Steps/Start';
import Conditions from './Steps/Conditions';
import Recipients from './Steps/Recipients';
import FormikWizardContext, { FormikWizardProvider } from './context/FormikWizardContext';
import StepButtons from './StepButtons';
import { recurringCampaignInitalValues } from './helper';
import { useDispatch } from 'react-redux';
import { createRecurringCampaign, fetchRecurringCampaignById, updateRecurringCampaign } from '@Redux/Slices/recurringCampaignSlice/recurringCampaignSlice';
import { route_path, useQuery } from '@Utils/helper';
import { useNavigate } from 'react-router-dom';
import { EmailBody } from './Steps/EmailBody';

const steps = [
  { title: 'Start', component: <Start /> },
  { title: 'Email', component: <EmailBody /> },
  { title: 'Conditions', component: <Conditions /> },
  { title: 'Recipients', component: <Recipients /> },
];

const RecurringEmailForm = () => {
  const dispatch = useDispatch();
  const [recurringId, setRecurringId] = useState(false);
  const [edit, setEdit] = useState(false);
  const [loading, setLoading] = useState(false)
  const query = useQuery();
  const navigate = useNavigate();

  useEffect(() => {
    const linkQuery = query.get('id');
    setLoading(true);

    if (!linkQuery) {
      setLoading(false);
      return
    };

    setRecurringId(linkQuery);

    dispatch(fetchRecurringCampaignById(linkQuery)).then(({ payload }) => {
      setEdit(payload);
      setLoading(false);
    });

  }, []);

  const validateRecurringCampaign = (values) => {
    const errors = {};

    if (!values.title) {
      errors.title = __("Recurring Campaign Title is required", "gemcrm");
    }

    return errors;
  };

  return (
    <FormikWizardProvider>
      <RecurringEmailTopBar steps={steps} />

      <Formik
        enableReinitialize
        initialValues={recurringCampaignInitalValues(recurringId, edit)}
        validate={validateRecurringCampaign}
        onSubmit={async (values, { setSubmitting }) => {
          let responce;
          setSubmitting(true)
          try {
            if (!recurringId) {
              responce = await dispatch(createRecurringCampaign(values));
              setEdit(responce.payload);
              setRecurringId(responce.payload.id);
              navigate(`${route_path}admin.php?page=gemcrm-campaigns&path=rcmg&action=edit&id=${responce.payload.id}`);
            } else {
              await dispatch(updateRecurringCampaign({ id: recurringId, data: values }))
            }
          } catch (error) {
            console.wern({ error });
          }
          setSubmitting(false)
        }}
      >
        {({ submitForm, isSubmitting }) => {
          const { currentStepIndex } = useContext(FormikWizardContext);

          return (
            <div className='gemcrm-page-content'>
              <Box
                background="#FFF"
                padding={6}
                borderRadius="4px"
                boxShadow="var(--gemcrm-shadow)"
              >
                {
                  steps[currentStepIndex]?.component
                }
              </Box>

              <StepButtons submitForm={submitForm} isSubmitting={isSubmitting} />
            </div>
          )
        }}
      </Formik>
    </FormikWizardProvider>
  );
};

export default RecurringEmailForm;
