import React, { useContext } from 'react';
import { Flex, Box, Text, Image } from '@chakra-ui/react';
import FormikWizardContext from '../context/FormikWizardContext';
import checked from '../../../../../../assets/images/check.svg'

const Stepper = ({ steps, onStepClick }) => {
  const { currentStepIndex } = useContext(FormikWizardContext);

  const CheckIcon = () => (
    <Image
      src={checked}
    />
  );

  return (
    <Flex justifyContent="center" alignItems="center" width='100%'>
      {steps.map((step, index) => {
        const isActive = index === currentStepIndex;
        const isCompleted = index < currentStepIndex;
        return (
          <Flex key={index} gap={2} alignItems="center" >
            <Flex alignItems="center" gap={2}>
              <Box
                width={{ base: '25px', md: '25px', lg: "30px", xl: '40px' }}
                height={{ base: '25px', md: '25px', lg: "30px", xl: '40px' }}
                borderRadius="50%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                fontSize={{ base: '10px', lg: '12px', xl: "16px" }}
                fontWeight="bold"
                transition="all 0.3s ease"
                cursor={index <= currentStepIndex ? 'pointer' : 'default'}
                onClick={() => index <= currentStepIndex && onStepClick?.(index)}
                bg={isActive ? 'var(--gemcrm-primary-color)' : 'var(--gemcrm-body-background)'}
                border={isActive ? '1px solid var(--gemcrm-primary-color)' : '1px solid var(--gemcrm-border-color)'}
                color={isActive ? '#FFF' : 'var(--gemcrm-font-color)'}
              >
                {isCompleted ? <CheckIcon /> : index + 1}
              </Box>

              <Text
                fontSize={{ base: '10px', lg: '12px', xl: "16px" }}
                fontWeight="500"
                margin={0}
                paddingBottom={1}
                mt={1}
                transition="color 0.3s ease"
                color={isActive
                  ? 'var(--gemcrm-primary-color)'
                  : 'var(--gemcrm-font-color)'
                }
              >
                {step.title}
              </Text>
            </Flex>

            {index < steps.length - 1 && (
              <Box
                width={{ base: '15px', lg: '20px', xl: "50px" }}
                height={{ base: '2px', lg: "3px" }}
                mt="12px"
                marginRight={2}
                marginBottom={2}
                bg="#CBD1D7"
                transition="background-color 0.3s ease"
              />
            )}
          </Flex>
        );
      })}
    </Flex>
  );
};

export default Stepper;
