import { Button, Flex, InputGroup, Span, SwitchControl, SwitchHiddenInput, SwitchLabel, SwitchRoot, Text } from '@chakra-ui/react';
import TopBar from '@Components/TopBar';
import React, { useState } from 'react';
import { Field, Formik } from 'formik';
import SubTopBar from '@Components/SubTopBar';
import { __ } from '@wordpress/i18n';
import { settingsContent } from '../../../../../assets/chakra';

const REmailComposeEditor = () => {
  const [importTemplate, setImportTemplate] = useState(false);
  const types = [
    { value: 'type_1', label: 'Type-1' },
    { value: 'type_2', label: 'Type-2' },
    { value: 'type_3', label: 'Type-3' },
  ];
  const openImportTemplate = () => {
    setImportTemplate(true);
  }

  const closeImportTemplate = () => {
    setImportTemplate(false);
  }

  const onSubmitHandler = (values, actions) => {
    actions.setSubmitting(true);
    console.log('values', values);
    actions.setSubmitting(false);
  };
  return (
    <>
      <Flex flexDirection='column' gap={6}>
        <TopBar />
        <Flex flexDirection='column' {...settingsContent} padding={6} width='1150px'>
          <Formik
            initialValues={{ title: "" }}
            onSubmit={onSubmitHandler}
          >
            <>
              <Flex
                flexDirection='column'
                gap={6}
                width='100%'
                background="#FFF"
                boxShadow=" 0 0 1px 0 rgba(20, 26, 36, 0.20), 0 1px 2px 0 rgba(20, 26, 36, 0.10)"
                borderRadius='4px'
                padding={6}
              >
                <SubTopBar
                  title='Campaign Compose'
                  titleSize='20px'
                  titleWeight='500'
                  titleColor='#141A24'
                />
                <Flex gap={6}>
                  <Flex flex={1} flexDirection='column' gap={2}>
                    <Text
                      className='gemcrm-title'
                      margin={0}
                    >
                      {__('Email Subject', 'gemcrm')}
                    </Text>
                    <InputGroup endAddon={<Span className='gemcrm-icon gemcrm-icon--three-dots' fontSize='14px' />}>
                      <Field
                        placeholder="Eid Offer"
                        className='gemcrm-input'
                        name='fsdf'
                      />
                    </InputGroup>
                  </Flex>

                  <Flex flex={1} flexDirection='column' gap={2}>
                    <Text
                      className='gemcrm-title'
                      margin={0}
                    >
                      {__('Email Pre-Header', 'gemcrm')}
                    </Text>
                    <Field
                      placeholder="20% OFF"
                      className='gemcrm-input'
                      name='offer'
                    />
                  </Flex>
                </Flex>

                <SwitchRoot
                  onCheckedChange={(e) => {
                    setFieldValue('contact_on_user_delete', e.checked)
                  }}
                  size='md'
                  colorPalette='blue'
                  className='role-switch'
                // checked={values.contact_on_user_delete}
                >
                  <SwitchHiddenInput
                  // checked={values.contact_on_user_delete}
                  />
                  <SwitchControl />
                  <SwitchLabel
                    // color="gray.500"
                    fontWeight='400'
                  >
                    {__('Add UTM Parameters For URLs', 'gemcrm')}
                  </SwitchLabel>
                </SwitchRoot>

                <Flex gap={3} justifyContent='space-between'>
                  <Flex flex={1} flexDirection='column' gap={2}>
                    <Text
                      className='gemcrm-title'
                      margin={0}
                    >
                      {__('Campaign Source', 'gemcrm')}
                    </Text>
                    <Field
                      placeholder="The referrer"
                      className='gemcrm-input'
                      name='fsdf'
                    />
                  </Flex>

                  <Flex flex={1} flexDirection='column' gap={2}>
                    <Text
                      className='gemcrm-title'
                      margin={0}
                    >
                      {__('Campaign Medium', 'gemcrm')}
                    </Text>
                    <Field
                      placeholder="Marketing medium"
                      className='gemcrm-input'
                      name='fsdf'
                    />
                  </Flex>

                  <Flex flex={1} flexDirection='column' gap={2}>
                    <Text
                      className='gemcrm-title'
                      margin={0}
                    >
                      {__('Campaign Name (required)', 'gemcrm')}
                    </Text>
                    <Field
                      placeholder="Product, promo code or slogan"
                      className='gemcrm-input'
                      name='fsdf'
                    />
                  </Flex>

                </Flex>

                <Flex gap={6}>
                  <Flex flex={1} flexDirection='column' gap={2}>
                    <Text
                      className='gemcrm-title'
                      margin={0}
                    >
                      {__('Campaign Term', 'gemcrm')}
                    </Text>
                    <Field
                      placeholder="Use to differentiate ads"
                      className='gemcrm-input'
                      name='fsdf'
                    />
                  </Flex>

                  <Flex flex={1} flexDirection='column' gap={2}>
                    <Text
                      className='gemcrm-title'
                      margin={0}
                    >
                      {__('Campaign Content', 'gemcrm')}
                    </Text>
                    <Field
                      placeholder="Identify the paid keywords"
                      className='gemcrm-input'
                      name='offer'
                    />
                  </Flex>
                </Flex>

                <Flex flexDirection='column'>
                  <SubTopBar
                    title='Email Body'
                    titleSize='20px'
                    titleWeight='500'
                    titleColor='#141A24'
                    rightContent={
                      <Flex gap={3} alignItems='center'>
                        <Button variant='plain' border='1px solid var(--gemcrm-border-color)'>
                          {__('Send a test email', 'gemcrm')}
                        </Button>
                        {/* <Button
                          background='#006BFF'
                          color='#FFF'
                          variant='plain'
                          onClick={openImportTemplate}
                          alignItems='center'
                        >
                          <Span className='gemcrm-icon gemcrm-icon--file-text' paddingTop={1}/>
                           <Span>{__('Import Template', 'gemcrm')}</Span>
                        </Button> */}
                      </Flex>

                    }
                  />
                  <Text margin={0}>
                    Editor
                  </Text>
                </Flex>
              </Flex>
              <Flex
                justifyContent='flex-end'
                paddingTop={6}
              >
                <Button
                  background='#006BFF'
                  color='#FFF'
                  variant='plain'
                  type='submit'
                >
                  {__('Save Settings', 'gemcrm')}
                </Button>
              </Flex>
            </>
          </Formik>
        </Flex>
      </Flex>
    </>
  );
};

export default REmailComposeEditor;