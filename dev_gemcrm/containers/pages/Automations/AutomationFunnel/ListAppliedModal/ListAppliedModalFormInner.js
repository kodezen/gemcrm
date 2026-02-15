import { Box, Flex, HStack, Input, RadioGroup, Span, Stack, SwitchControl, SwitchHiddenInput, SwitchLabel, SwitchRoot, Text } from '@chakra-ui/react';
import React, { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Field, useFormikContext } from 'formik';
import Select from 'react-select';

import './styles.scss'
import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';

const ListAppliedModalFormInner = () => {
  const { values, setFieldValue } = useFormikContext();
  const [contactAddType, SetContactAddType] = useState('');
  const lists = [
    { value: 'product_launch_wishlist', label: 'Product Launch Wishlist' },
    { value: 'black_friday_early_access', label: 'Black Friday Early Access' },
    { value: 'newsletter_subscribers', label: 'Newsletter Subscribers' },
  ];

  const recaptchaItems = [
    { value: 'any', label: __('Contact added in any of the selected lists', 'gemcrm') },
    { value: 'all', label: __('contact added in all of the selected lists', 'gemcrm') },
  ]
  return (
    <Flex flexDirection='column' gap={6}>
      <Flex
        flexDirection='column'
        gap={6}
        borderBottom='1px solid var(--gemcrm-border-color)'
        paddingBottom={6}
      >
        <Flex flexDirection='column' gap={2}>
          <Text margin={0} className='gemcrm-title'>
            {__('Automation Name', 'gemcrm')}
          </Text>
          <Field
            name='automation_name'
            as={Input}
            type='text'
            placeholder={__('Enter your first name', 'gemcrm')}
            className='gemcrm-input'
          />
        </Flex>
        <Flex flexDirection='column' gap={2}>
          <Text margin={0} className='gemcrm-title'>
            {__('Internal Description', 'gemcrm')}
          </Text>
          <Field
            name='internal_description'
            as='textarea'
            placeholder={__('Enter your first name', 'gemcrm')}
            className='gemcrm-sub-title gemcrm-textarea-field'
            border='0.5px solid var(--gemcrm-border-color)'
            rows={5}
          />
        </Flex>
      </Flex>

      <Flex
        flexDirection='column'
        gap={6}
        borderBottom='1px solid var(--gemcrm-border-color)'
        paddingBottom={6}
      >

        <Flex flexDirection='column' gap={2}>
          <Text margin={0} className='gemcrm-title'>
            {__('Select Lists', 'gemcrm')}
          </Text>
          <Flex >
            <Box width='92%' position='relative'>
              <Select
                options={lists}
                value={lists.find(opt => opt.value === values.list)}
                onChange={(option) => setFieldValue('list', option.value)}
                placeholder="Select List"
                isSearchable={false}
                className='gemcrm-select gemcrm-react-select--remove-border'
                name='list'
                components={{
                  Option: CustomOption,
                  SingleValue: CustomSingleValue,
                  Placeholder: PriorityPlaceholder,
                }}
              />
            </Box>
            <Flex
              alignItems='center'
              justifyContent='center'
              border='1px solid var(--gemcrm-border-color)'
              width='8%'
              background='#F6F7F8'
              right='25px'
              height='38.5px'
              borderRightRadius='4px'
              position='absolute'
            >
              <Span className='gemcrm-icon--plus' />
            </Flex>
          </Flex>
        </Flex>
        <Flex flexDirection='column' gap={2}>
          <Text margin={0} className='gemcrm-title'>
            {__('Run When', 'gemcrm')}
          </Text>

          <RadioGroup.Root
            size={'sm'}
            colorPalette='blue'
            onValueChange={(val) => {
              SetContactAddType(val);
              setFieldValue('recaptcha_type', val);
            }}
          >
            <Flex
              className="radio-group" gap='15px' flexDirection={{ base: 'column', lg: 'row' }}
            >
              {recaptchaItems.map((item) => (
                <RadioGroup.Item
                  key={item.value}
                  value={item.value}
                  className={`radio-item ${contactAddType === item.value ? 'selected' : ''
                    }`}
                >
                  <RadioGroup.ItemHiddenInput />
                  <RadioGroup.ItemIndicator />
                  <RadioGroup.ItemText className="radio-text" >
                    {item.label}
                  </RadioGroup.ItemText>
                </RadioGroup.Item>
              ))}
            </Flex>
          </RadioGroup.Root>
        </Flex>
        <SwitchRoot
          colorPalette="blue"
        // onCheckedChange={(e) => {
        //   setGoogleEnable(e.checked);
        //   // setFieldValue('enable_google_login', e.checked)
        // }}
        // defaultChecked={googleEnable}
        >
          <SwitchHiddenInput
          // defaultChecked={
          //   googleEnable
          // }
          />
          <SwitchControl />
          <SwitchLabel
            color={'var(--gemcrm-font-color)'}
            _checked={{
              color: 'var(--gemcrm-font-color)',
            }}
          >
            {__(
              'Run the automation actions even contact status is not in subscribed status',
              'gemcrm'
            )}
          </SwitchLabel>
        </SwitchRoot>
      </Flex>

      <Flex flexDirection='column' gap={6}>
        <Text margin={0} fontSize='20px' fontWeight='500'>
          {__('Conditions', 'gemcrm')}
        </Text>

        <SwitchRoot
          colorPalette="blue"
        // onCheckedChange={(e) => {
        //   setGoogleEnable(e.checked);
        //   // setFieldValue('enable_google_login', e.checked)
        // }}
        // defaultChecked={googleEnable}
        >
          <SwitchHiddenInput
          // defaultChecked={
          //   googleEnable
          // }
          />
          <SwitchControl />
          <SwitchLabel
            color={'var(--gemcrm-font-color)'}
            _checked={{
              color: 'var(--gemcrm-font-color)',
            }}
          >
            {__(
              'Restart the Automation Multiple times for a contact for this event.',
              'gemcrm'
            )}
          </SwitchLabel>
        </SwitchRoot>
      </Flex>
    </Flex>
  );
};

export default ListAppliedModalFormInner;