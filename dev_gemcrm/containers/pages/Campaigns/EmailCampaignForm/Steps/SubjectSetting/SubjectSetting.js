import React, { useState, useEffect } from 'react';
import { Flex, SwitchRoot, SwitchHiddenInput, SwitchControl, SwitchLabel, Table, Text, Box, Textarea, Button, Span, Grid, IconButton } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { Field, useFormikContext } from 'formik';
import SendEmailModal from './SendEmailModal';
import ErrorMessage from '@Components/ErrorMessage';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';
import ShortcodeInput from '@Components/ShortCodeInput';

import './styles.scss'
import { primaryBtn, secondaryBtn } from '../../../../../../../assets/chakra';
import { useDispatch } from 'react-redux';
import { updateCampaign } from '@Redux/Slices/campaignsSlice/campaignsSlice';

const SubjectSetting = () => {
  const { values, setFieldValue } = useFormikContext();
  const [emailModal, setEmailModal] = useState(false);
  const dispatch = useDispatch();

  const openEmailModal = () => setEmailModal(true);
  const closeEmailModal = () => setEmailModal(false);

  const addAbTestingRow = () => {
    const newRows = [...(values.meta.ab_testing || []), { subject: '', priority: '70' }];
    setFieldValue('meta.ab_testing', newRows);
  };

  const hadleTest = (id) => {
    dispatch(updateCampaign({ id: id, data: values })).then((res) => {
      openEmailModal();
    })

  }
  const deleteAbTestingRow = (index) => {
    const newRows = [...values.meta.ab_testing];
    newRows.splice(index, 1);
    setFieldValue('meta.ab_testing', newRows);
  };

  const updateAbTestingRow = (index, key, value) => {
    const newRows = [...values.meta.ab_testing];
    newRows[index][key] = value;
    setFieldValue('meta.ab_testing', newRows);
  };

  useEffect(() => {
    if (values.meta.enable_ab_testing && (!values.meta.ab_testing || values.meta.ab_testing.length === 0)) {
      setFieldValue('meta.ab_testing', [
        { subject: '', priority: '70' },
        { subject: '', priority: '70' },
      ]);
    }
  }, [values.meta.enable_ab_testing, setFieldValue, values.meta.ab_testing]);

  return (
    <>
      <HeadingTopbar label={__('Subject and Settings', 'gemcrm')} suffix="campaign-compose" />

      <GemCRMInput label={__('Email Subject', 'gemcrm')} position="relative" required={true} desc={<ErrorMessage name={'subject'} />}>
        <ShortcodeInput
          value={values.subject}
          onChange={(value) => setFieldValue('subject', value)}
          placeholder="Email subject"
        />
      </GemCRMInput>

      <Flex direction="column" gap={6} m="24px 0">
        <SwitchRoot
          onCheckedChange={(e) => setFieldValue('meta.enable_ab_testing', e.checked)}
          size='md'
          colorPalette='blue'
          className='role-switch'
          checked={values.meta.enable_ab_testing}
        >
          <SwitchHiddenInput checked={values.meta.enable_ab_testing} />
          <SwitchControl />
          <SwitchLabel color={'var(--gemcrm-font-color)'} _checked={{
            color: 'var(--gemcrm-font-color)',
          }} fontWeight='400'>
            {__('Enable A/B testing for email subjects', 'gemcrm')}
          </SwitchLabel>
        </SwitchRoot>

        {values.meta.enable_ab_testing && (
          <GemCRMInput label={__('Your provided priority will be converted to percent and it’s relative', 'gemcrm')}>
            <Box borderRadius="4px">
              <Table.Root size="sm" variant='unstyled'>
                <Table.Header>
                  <Table.Row>
                    <Table.Cell background='#F6F7F8' paddingBlock={3} borderLeftRadius='4px' width='60%'>
                      {__('Subject', 'gemcrm')}
                    </Table.Cell>
                    <Table.Cell background='#F6F7F8' paddingBlock={3} width='20%'>
                      {__('Priority (%)', 'gemcrm')}
                    </Table.Cell>
                    <Table.Cell background='#F6F7F8' paddingBlock={3}>
                      {__('Actions', 'gemcrm')}
                    </Table.Cell>
                  </Table.Row>
                </Table.Header>

                <Table.Body>
                  {(values.meta.ab_testing || []).map((row, index) => (
                    <Table.Row key={index}>
                      <Table.Cell background='#FFF' padding={2}>
                        <Field
                          value={row.subject}
                          placeholder={__('Email subject', 'gemcrm')}
                          className='gemcrm-input'
                          onChange={(e) => updateAbTestingRow(index, 'subject', e.target.value)}
                        />
                      </Table.Cell>

                      <Table.Cell background='#FFF' padding={2}>
                        <Field
                          type='number'
                          value={row.priority}
                          placeholder={__('Priority', 'gemcrm')}
                          className='gemcrm-input'
                          onChange={(e) => updateAbTestingRow(index, 'priority', e.target.value)}
                        />
                      </Table.Cell>

                      <Table.Cell background='#FFF' padding={2}>
                        <IconButton
                          aria-label="Delete row"
                          size='sm'
                          onClick={() => deleteAbTestingRow(index)}
                          {...secondaryBtn}
                          className='gemcrm-icon gemcrm-icon--trash-two'
                        />
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>

              <Button mt={3} size='sm' onClick={addAbTestingRow} {...primaryBtn}>
                {__('Add Subject', 'gemcrm')}
              </Button>
            </Box>
          </GemCRMInput>
        )}
      </Flex>

      <GemCRMInput label={__('Email Pre-Header', 'gemcrm')}>
        <Field name="pre_header">
          {({ field }) => (
            <Textarea {...field}
              placeholder="Email Pre-Header"
              className="gemcrm-input"
              padding={2}
              rows={10}
              height='100px'
            />
          )}
        </Field>
      </GemCRMInput>

      <Flex direction="column" gap={6} m="24px 0">
        <SwitchRoot
          onCheckedChange={(e) => {
            setFieldValue('meta.set_custom_from_and_replyto', e.checked)
          }}
          size='md'
          colorPalette='blue'
          className='role-switch'
          checked={values.meta.set_custom_from_and_replyto}
        >
          <SwitchHiddenInput
            checked={values.meta.set_custom_from_and_replyto}
          />
          <SwitchControl />
          <SwitchLabel color={'var(--gemcrm-font-color)'} _checked={{
            color: 'var(--gemcrm-font-color)',
          }}
            // color="gray.500"
            fontWeight='400'
          >
            {__('Set Custom From Name and Email', 'gemcrm')}
          </SwitchLabel>
        </SwitchRoot>

        {values.meta.set_custom_from_and_replyto &&
          <Flex
            padding={6}
            border='1px solid var(--gemcrm-border-color)'
            borderRadius='4px'
            flexDirection='column'
            gap={6}
          >
            <Flex gap={4} width='100%'>
              <Flex flexDirection='column' gap={2} flex={1}>
                <Flex className='gemcrm-title'>
                  {__('From Name', 'gemcrm')}
                </Flex>
                <Field
                  name='meta.custom_from.name'
                  placeholder={__('Enter your first name', 'gemcrm')}
                  className='gemcrm-input'
                />
              </Flex>

              <Flex flexDirection='column' gap={2} flex={1}>
                <Flex className='gemcrm-title'>
                  {__('From Email', 'gemcrm')}
                </Flex>
                <Field
                  name='meta.custom_from.email'
                  placeholder={__('Enter your first name', 'gemcrm')}
                  className='gemcrm-input'
                />
              </Flex>
            </Flex>

            <Flex gap={4} width='100%'>
              <Flex flexDirection='column' gap={2} flex={1}>
                <Flex>
                  <Text className='gemcrm-title' margin={0}>{__('Reply To Name', 'gemcrm')}</Text>
                </Flex>
                <Field
                  name='meta.custom_replyto.name'
                  placeholder={__('Enter your first name', 'gemcrm')}
                  className='gemcrm-input'
                />
              </Flex>

              <Flex flexDirection='column' gap={2} flex={1}>
                <Flex className='gemcrm-title'>
                  {__('Reply To Email', 'gemcrm')}
                </Flex>
                <Field
                  name='meta.custom_replyto.email'
                  placeholder={__('Enter your first name', 'gemcrm')}
                  className='gemcrm-input'
                />
              </Flex>
            </Flex>
          </Flex>
        }
      </Flex>

      <Flex direction="column" gap={6} m="24px 0">
        <SwitchRoot
          onCheckedChange={(e) => {
            setFieldValue('meta.enable_utm_params', e.checked)
          }}
          size='md'
          colorPalette='blue'
          className='role-switch'
          checked={values.meta.enable_utm_params}
        >
          <SwitchHiddenInput
            checked={values.meta.enable_utm_params}
          />
          <SwitchControl />
          <SwitchLabel color={'var(--gemcrm-font-color)'} _checked={{
            color: 'var(--gemcrm-font-color)',
          }}
            // color="gray.500"
            fontWeight='400'
          >
            {__('Add UTM Parameters For URLs', 'gemcrm')}
          </SwitchLabel>
        </SwitchRoot>

        {values.meta.enable_utm_params &&
          <>
            <Grid
              templateColumns={{ base: '1fr', md: '1fr', lg: '1fr 1fr' }}
              padding={6}
              border='1px solid var(--gemcrm-border-color)'
              borderRadius='4px'
              flexDirection='column'
              // gap={6}
              gapX={4}
              gapY={6}
            >
              <Flex flexDirection='column' gap={2} flex={1}>
                <Text className='gemcrm-title' margin={0}>
                  {__('Campaign Source', 'gemcrm')}
                </Text>
                <Field
                  name='meta.utm_params.source'
                  placeholder={__('Source', 'gemcrm')}
                  className='gemcrm-input'
                />
              </Flex>

              <Flex flexDirection='column' gap={2} flex={1}>
                <Text margin={0} className='gemcrm-title'>
                  {__('Campaign Medium', 'gemcrm')}
                </Text>
                <Field
                  name='meta.utm_params.medium'
                  placeholder={__('Medium', 'gemcrm')}
                  className='gemcrm-input'
                />
              </Flex>

              <Flex flexDirection='column' gap={2} flex={1}>
                <Text margin={0} className='gemcrm-title' >
                  {__('Campaign Name', 'gemcrm')}
                </Text>
                <Field
                  name='meta.utm_params.name'
                  placeholder={__('Name', 'gemcrm')}
                  className='gemcrm-input'
                />
              </Flex>

              <Flex flexDirection='column' gap={2} flex={1}>
                <Text className='gemcrm-title' margin={0}>
                  {__('Campaign Term', 'gemcrm')}
                </Text>
                <Field
                  name='meta.utm_params.term'
                  placeholder={__('Term', 'gemcrm')}
                  className='gemcrm-input'
                />
              </Flex>

              <Flex flexDirection='column' gap={2} flex={1}>
                <Text className='gemcrm-title'>
                  {__('Campaign Content', 'gemcrm')}
                </Text>
                <Field
                  name='meta.utm_params.content'
                  placeholder={__('Content', 'gemcrm')}
                  className='gemcrm-input'
                />
              </Flex>
            </Grid>
          </>
        }
      </Flex>

      <Button
        variant='outline'
        fontWeight='600'
        color='#454F59'
        colorPalette='gray'
        onClick={() => hadleTest(values.id)}
      >
        {__('Send a test email', 'gemcrm')}
      </Button>

      <SendEmailModal isOpen={emailModal} onRequestClose={closeEmailModal} values={values} />
    </>
  );
};

export default SubjectSetting;
