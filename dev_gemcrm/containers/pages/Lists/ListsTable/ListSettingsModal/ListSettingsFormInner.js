import { Box, Flex, IconButton, SwitchControl, SwitchHiddenInput, SwitchLabel, SwitchRoot, Text, HStack, RadioGroup, Span, Image, Input } from '@chakra-ui/react';
import Editor from '@Components/Editor';
import { __ } from '@wordpress/i18n';
import { Field, useFormikContext } from 'formik';
import React from 'react';
import box from '../../../../../../assets/images/email_boxed.svg';
import centered from '../../../../../../assets/images/email_left.svg';
import left from '../../../../../../assets/images/email_right.svg';
import open from '../../../../../../assets/images/email_opened.svg';
import ShortcodeInput from '@Components/ShortCodeInput';


const items = [
  { label: "Show Message", value: "1" },
  { label: "Redirect to an URL", value: "2" },
]

const designTemplates = [
  {
    title: 'Simple Boxed',
    id: 1,
    value: 'simple_boxed',
    icon: box
  },
  {
    title: 'Plain Centered',
    value: 'plain_centered',
    id: 2,
    icon: centered
  },
  {
    title: 'Plain Left',
    value: 'plain_left',
    id: 3,
    icon: left
  },
  {
    title: 'Plain Editor',
    value: 'plain_editor',
    id: 4,
    icon: open
  },
]

const ListSettingsFormInner = () => {
  const { values, setFieldValue } = useFormikContext();

  return (
    <Flex flexDirection='column' gap={6}>
      {/* Global Settings */}
      <Flex
        flexDirection='column' gap={3}>
        <SwitchRoot
          onCheckedChange={(e) => {
            setFieldValue('global_set_up', e.checked)
          }}
          size='md'
          colorPalette='blue'
        // defaultChecked={values.global_set_up}
        >
          <SwitchHiddenInput
          //  defaultChecked={values.global_set_up} 
          />
          <SwitchControl />
          <SwitchLabel
            className='gemcrm-title'
          >
            {__('Use Global Double Opt-in Settings', 'gemcrm')}
          </SwitchLabel>
        </SwitchRoot>
        <Text className='gemcrm-subtitle'
          margin={0}
        >
          {__('Global Double Opt-in Settings: When selected, this list will adhere to the global double opt-in configuration.', 'gemcrm')}
        </Text>
      </Flex>

      {/* Specific Settings */}
      <Flex
        flexDirection='column' gap={3}>
        <SwitchRoot
          onCheckedChange={(e) => {
            setFieldValue('specific_setup', e.checked)
          }}
          size='md'
          colorPalette='blue'
        // defaultChecked={value.specific_setup}
        >
          <SwitchHiddenInput
          //  defaultChecked={values.specific_setup} 
          />
          <SwitchControl />
          <SwitchLabel
            className='gemcrm-title'
          >
            {__('Use List Specific Double Opt-in Settings', 'gemcrm')}
          </SwitchLabel>
        </SwitchRoot>
        <Text className='gemcrm-subtitle'
          margin={0}
        >
          {__('List-Specific Double Opt-in Settings: When selected, subscribers added to this list will follow the list-specific double opt-in configuration. If no list-specific settings are configured, the global double opt-in settings will apply.', 'gemcrm')}
        </Text>
      </Flex>

      {
        values.specific_setup &&
        <Flex flexDirection='column' gap={6} paddingTop={6} borderTop='1px solid var(--gemcrm-border-color)'>

          {/* Email Subject */}
          <Flex flexDirection='column' gap={2}>
            <Text as='label' margin={0} className='gemcrm-title'>
              {__('Email Subject', 'gemcrm')}
            </Text>
            <Flex>
              {/* <Field
                name='email_subject'
                placeholder={__('New Machine Workshop  : Please Confirm Subscription', 'gemcrm')}
                className='gemcrm-input'
                as={Input}
                type='text'
              />
              <Flex
                border='1px solid var(--gemcrm-border-color)'
                borderRadius='4px'
                alignItems='center'
                justifyContent='center'
                padding='8px 18px'
                background='#F6F7F8'
                marginLeft='-5px'
              >
                <Span className='gemcrm-icon--three-dots' fontSize='15px' />
              </Flex> */}
              <ShortcodeInput
                value={values.email_subject}
                onChange={(value) => setFieldValue('email_subject', value)}
                placeholder="Email subject"
              />
            </Flex>
          </Flex>

          {/* Email Pre Header */}
          <Flex flexDirection='column' gap={2}>
            <Text as='label' margin={0} className='gemcrm-title'>
              {__('Email Pre Header ', 'gemcrm')}
            </Text>
            <Flex>
              {/* <Field
                name='email_pre_header'
                placeholder={__('Email Pre Header ', 'gemcrm')}
                className='gemcrm-input'
                as={Input}
                type='text'
              />
              <Flex
                border='1px solid var(--gemcrm-border-color)'
                borderRadius='4px'
                alignItems='center'
                justifyContent='center'
                padding='8px 18px'
                background='#F6F7F8'
                marginLeft='-5px'
              >
                <Span className='gemcrm-icon--three-dots' fontSize='15px' />
              </Flex> */}
              <ShortcodeInput
                value={values.email_pre_header}
                onChange={(value) => setFieldValue('email_pre_header', value)}
                placeholder="Email Pre Header"
              />
            </Flex>
          </Flex>

          {/* Add Body */}
          <Flex flexDirection='column' gap={2}>
            <Text as='label' margin={0} className='gemcrm-title'>
              {__('Add Body', 'gemcrm')}
            </Text>

            <div className="gemcrm-editor-tinymce-wrapper">
              <Editor
                name="list_email_body"
                // defaultValue={values?.lesson_content}
                // saveValueHandler={setFieldValue}
                suffix="list_setting_email_body"
              />
            </div>


          </Flex>

          {/* Design Template */}
          {/* <Flex flexDirection='column' gap={2}>
            <Text as='label' margin={0} className='gemcrm-title'>
              {__('Design Template', 'gemcrm')}
            </Text>

            <Flex gap={3}>
              {
                designTemplates.map(item => {
                  return (
                    <Flex
                      flex={1}
                      border='1px solid var(--gemcrm-border-color)'
                      borderRadius='4px'
                      flexDirection='column' gap={2}
                      paddingBlock={1}
                      cursor='pointer'
                      onClick={() => setFieldValue('designTemplate', item.id)}>
                      <Flex
                        paddingLeft='6px'
                        gap={.5}
                        alignItems='center' justifyContent='flex-start'
                      >
                        <Box
                          background='#E2483D'
                          height='3px'
                          width='3px'
                          borderRadius='100%'
                        />
                        <Box
                          background='#22A06B'
                          height='3px'
                          width='3px'
                          borderRadius='100%'
                        />
                        <Box
                          background='#F97316'
                          height='3px'
                          width='3px'
                          borderRadius='100%'
                        />
                      </Flex>

                      <Flex width='100%' background='#F2F2FF' height='60px' alignItems='center' justifyContent='center'>
                        <Image src={item.icon} />
                      </Flex>

                      <Text margin={0} textAlign='center' fontSize='10px' color={values.designTemplate === item.id ? 'var(--gemcrm-primary-color)' : '#000'}>
                        {item.title}
                      </Text>

                    </Flex>
                  )
                })
              }
            </Flex>

          </Flex> */}

          {/* After Confirmation Actions */}
          <Flex flexDirection='column' borderBlock='1px solid var(--gemcrm-border-color)' paddingBlock={6}>
            <Text as='label' margin={0} fontSize='1rem' fontWeight='500'>
              {__('After Confirmation Actions', 'gemcrm')}
            </Text>
          </Flex>

          {/* After Confirmation Type */}
          <Flex flexDirection='column' gap={2}>
            <Text as='label' margin={0} className='gemcrm-title'>
              {__('After Confirmation Type', 'gemcrm')}
            </Text>
            <RadioGroup.Root defaultValue="1" colorPalette='blue' size='sm'>
              <HStack gap="6">
                {items.map((item) => (
                  <RadioGroup.Item key={item.value} value={item.value}>
                    <RadioGroup.ItemHiddenInput />
                    <RadioGroup.ItemIndicator />
                    <RadioGroup.ItemText>{item.label}</RadioGroup.ItemText>
                  </RadioGroup.Item>
                ))}
              </HStack>
            </RadioGroup.Root>

            <Flex>

            </Flex>
          </Flex>

          {/* Add Body */}
          <Flex flexDirection='column' gap={2}>
            <Text as='label' margin={0} className='gemcrm-title'>
              {__('Add Body', 'gemcrm')}
            </Text>
            <Editor
              name="list_label"
              // defaultValue={values?.lesson_content}
              // saveValueHandler={setFieldValue}
              suffix="list_setting_body"
            />

          </Flex>
        </Flex>
      }
    </Flex>
  );
};

export default ListSettingsFormInner;
