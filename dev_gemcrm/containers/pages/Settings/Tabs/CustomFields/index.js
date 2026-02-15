import React from 'react';
import { __ } from '@wordpress/i18n';
import { Button, Flex, Span, SwitchControl, SwitchHiddenInput,  SwitchRoot, Text } from '@chakra-ui/react';
import { useFormikContext } from 'formik';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';

import './styles.scss'

const CustomFields = () => {
  const { setFieldValue, values, } = useFormikContext();
  return (
    <>
      <HeadingTopbar label={__('Custom Fields', 'gemcrm')} suffix="settings" />

      <Flex borderRadius='4px' flexDirection='column' border='1px solid var(--gemcrm-border-color)'>
        <Flex justifyContent='space-between' width='100%' padding={6}>
          <Flex flexDirection='column'>
            <Text margin={0} className='gemcrm-title'>
              {__('Additional Field', 'gemcrm')}
            </Text>
            <Text margin={0} fontSize='14px' color='#738496'>
              {__('Add specific details', 'gemcrm')}
            </Text>
          </Flex>
          <SwitchRoot
            onCheckedChange={(e) => {
              setFieldValue('show_custom_field', e.checked)
            }}
            size='md'
            colorPalette='blue'
            className='role-switch'
            checked={values.show_custom_field}
          >
            <SwitchHiddenInput
              checked={values.show_custom_field}
            />
            <SwitchControl />
          </SwitchRoot>
        </Flex>

        {
          values.show_custom_field &&
          <Flex borderTop='1px solid var(--gemcrm-border-color)' padding={6}>
            <Button
              variant='outline'
              fontWeight='600'
              color='var(--gemcrm-primary-color)'
              display='flex'
              alignItems='center'
              gap={1}
            >
              <Span className='gemcrm-icon--settings' size={20} />
              <Span fontSize='14px' >
                {__('Add Custom Field', 'gemcrm')}
              </Span>
            </Button>
          </Flex>
        }
      </Flex>
    </>
  );
};

export default CustomFields;
