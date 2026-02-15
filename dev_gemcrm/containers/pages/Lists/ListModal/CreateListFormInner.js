import React from 'react';
import { Flex, Input, } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { Field, useFormikContext } from 'formik';
import box from '../../../../../assets/images/email_boxed.svg';
import centered from '../../../../../assets/images/email_left.svg';
import left from '../../../../../assets/images/email_right.svg';
import open from '../../../../../assets/images//email_opened.svg';
import { generateSlug } from '@Utils/helper';
import ErrorMessage from '@Components/ErrorMessage';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';

const CreateListFormInner = () => {
  const { values, setFieldValue } = useFormikContext();

  const items = [
    { label: "Show Message", value: "show_message" },
    { label: "Redirect to an URL", value: "redirect" },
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

  return (
    <>
      <Flex gap={4} mb={6}>
        <GemCRMInput label={__('Title', 'gemcrm')} required={true} desc={<ErrorMessage name={'title'} />} width='50%' position={'relative'}>
          <Field
            name='title'
            as={Input}
            type="text"
            placeholder={__('Enter title', 'gemcrm')}
            className='gemcrm-input'
            onBlur={(e) =>
              setFieldValue('slug', generateSlug(e.target.value))
            }
          />
        </GemCRMInput>

        <GemCRMInput label={__('Slug', 'gemcrm')} desc={<ErrorMessage name={'slug'} />} width='50%'  position={'relative'}>
          <Field
            name='slug'
            placeholder={__('Enter slug', 'gemcrm')}
            className='gemcrm-input'
            as={Input}
            type='text'
          />
        </GemCRMInput>
      </Flex>

      <GemCRMInput label={__('Internal Subtitle', 'gemcrm')}   >
        <Field
          name='internal_subtitle'
          placeholder={__('Enter internal Subtitle', 'gemcrm')}
          className='gemcrm-input'
          as={Input}
          type='text'
        />
      </GemCRMInput>
    </>
  );
};

export default CreateListFormInner;
