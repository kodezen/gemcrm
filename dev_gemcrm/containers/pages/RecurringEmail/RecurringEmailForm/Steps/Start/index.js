import React from 'react';
import { Button, Flex, SwitchControl, SwitchHiddenInput, SwitchRoot, SwitchLabel, Input } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { Field, useFormikContext } from 'formik';
import Select from 'react-select';
import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';
import ErrorMessage from '@Components/ErrorMessage';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';

const Start = () => {
  const { values, setFieldValue } = useFormikContext();

  const options = [
    { type: 'Daily', value: 'daily' },
    { type: 'Weekly', value: 'weekly' },
    { type: 'Monthly', value: 'monthly' },
  ]

  const days = [
    { value: 6, label: 'Every Saturday' },
    { value: 7, label: 'Every Sunday' },
    { value: 1, label: 'Every Monday' },
    { value: 2, label: 'Every Tuesday' },
    { value: 3, label: 'Every Wednesday' },
    { value: 4, label: 'Every Thursday' },
    { value: 5, label: 'Every Friday' },
  ];

  return (
    <>
      <HeadingTopbar label={__('Provide the basic information of your recurring email campaign', 'gemcrm')} suffix="recurring-email-campaigns" />

      <GemCRMInput position="relative" label={__('Title of the Recurring Campaign', 'gemcrm')} required={true} desc={<ErrorMessage name={'title'} />} mb="24px">
        <Field
          name='title'
          as={Input}
          className='gemcrm-input'
          placeholder='Early Bird 60%'
        />
      </GemCRMInput>

      <GemCRMInput label={__('How often you want to send this email?', 'gemcrm')}>
        <Flex gap={2}
          background='#E0E4E8'
          width='25%'
          justifyContent='space-between'
          borderRadius="4px"
        >
          {options.map((opt) => (
            <Button
              key={opt.value}
              flex={1}
              onClick={() => setFieldValue('meta.schedule.type', opt.value)}
              background={values?.meta?.schedule?.type === opt.value ? '#FFF' : '#E0E4E8'}
              color='#141A24'
              borderRadius="4px"
              boxShadow={
                values?.meta?.schedule.type === opt.value
                  ? '0 0 1px rgba(20,26,36,0.3), 0 2px 4px rgba(20,26,36,0.1)'
                  : 'none'
              }
              padding="6px 12px"
            >
              {opt.type}
            </Button>
          ))}
        </Flex>
      </GemCRMInput>

      <Flex gap={4} m="24px 0">
        <GemCRMInput label={__('Select which day you want to send email', 'gemcrm')} width='50%'>
          <Select
            className='gemcrm-select'
            classNamePrefix='gemcrm-select'
            options={days}
            value={days.find(opt => opt.value === values?.meta?.schedule?.day)}
            onChange={(option) => setFieldValue('meta.schedule.day', option.value)}
            placeholder="Day"
            isSearchable={false}
            name='day'
            components={{
              Option: CustomOption,
              SingleValue: CustomSingleValue,
              Placeholder: PriorityPlaceholder,
              IndicatorSeparator: () => null,
            }}
          />
        </GemCRMInput>

        <GemCRMInput label={__('Which time you would like to schedule', 'gemcrm')} width='50%'>
          <Field
            type="time"
            name="meta.schedule.time"
            className="gemcrm-input"
            value={values?.meta?.schedule?.time || ''}
            onChange={(e) => setFieldValue('meta.schedule.time', e.target.value)}
          />
        </GemCRMInput>
      </Flex>

      <SwitchRoot
        onCheckedChange={(e) => {
          setFieldValue('meta.set_custom_from_and_replyto', e.checked)
        }}
        size='md'
        colorPalette='blue'
        checked={values?.meta?.set_custom_from_and_replyto}
      >
        <SwitchHiddenInput
          checked={values?.meta?.set_custom_from_and_replyto}
        />
        <SwitchControl />
        <SwitchLabel
          // color="gray.500"
          fontWeight='400'
        >
          {__('Send Emails automatically to the selected day and time', 'gemcrm')}
        </SwitchLabel>
      </SwitchRoot>
    </>
  );
};

export default Start;
