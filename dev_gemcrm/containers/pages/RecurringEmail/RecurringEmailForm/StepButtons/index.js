import React, { useContext } from 'react';
import { Flex, Button, Span, IconButton } from '@chakra-ui/react';
import FormikWizardContext from '../context/FormikWizardContext';
import { primaryBtn } from '../../../../../../assets/chakra';
import { admin_url } from '@Utils/helper';
import { __ } from '@wordpress/i18n';

const StepButtons = ({ submitForm, isSubmitting }) => {
  const { currentStepIndex, handleNext, handlePrev } = useContext(FormikWizardContext);
  const isLastStep = currentStepIndex === 3;

  return (
    <Flex justifyContent="flex-end" alignItems="center" gap={2} mt={6}>
      {currentStepIndex > 0 && (
        <IconButton variant="outline" onClick={handlePrev} color='var(--gemcrm-primary-color)' size='sm'>
          <Span className='gemcrm-icon gemcrm-icon--chevron-left' fontSize='16px' />
        </IconButton>
      )}

      <Button
        size='sm'
        {...primaryBtn}
        onClick={() => {
          submitForm();
          if (!isLastStep) handleNext();
          else window.location.href = `${admin_url}admin.php?page=gemcrm-campaigns&path=rcmg`
        }}
        loading={isSubmitting}
        loadingText={__('Saving...')}
      >
        {isLastStep ? 'Save' : 'Save & Continue'}
      </Button>
    </Flex>
  );
};

export default StepButtons;
