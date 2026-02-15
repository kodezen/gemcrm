import React, { useContext } from 'react';
import { Box, } from '@chakra-ui/react';
import Stepper from '../Stepper';
import FormikWizardContext from '../context/FormikWizardContext';
import { __ } from '@wordpress/i18n';
import TopBar from '@Components/TopBar';

const RecurringEmailTopBar = ({ steps }) => {
  const { currentStepIndex, setCurrentStepIndex } = useContext(FormikWizardContext);

  const handleStepClick = (index) => {
    if (index <= currentStepIndex) {
      setCurrentStepIndex(index);
    }
  };

  return (
    <TopBar
      path={__('Recurring Email Campaigns', 'gemcrm')}
      middleContent={
        <Box position="absolute" left="50%" top="50%" transform="translate(-50%, -50%)" width='80%'>
          <Stepper steps={steps} onStepClick={handleStepClick} />
        </Box>
      }
    />
  );
};

export default RecurringEmailTopBar;
