import React from 'react';
import { Flex, Input, } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { Field, useFormikContext } from 'formik';
import { generateSlug } from '@Utils/helper';
import ErrorMessage from '@Components/ErrorMessage';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';

const statuses = [
  {
    label: __('Published', 'gemcrm'),
    value: 'published'
  },
  {
    label: __('Draft', 'gemcrm'),
    value: 'draft'
  },
]

const TagsFormInner = () => {
  const { values, setFieldValue } = useFormikContext();

  return (
    <>
      <Flex gap={4} mb={6}>
        <GemCRMInput label={__('Title', 'gemcrm')} required={true} desc={<ErrorMessage name={'title'} />} width='50%'>
          <Field
            name="title"
            as={Input}
            type="text"
            placeholder={__('Enter title', 'gemcrm')}
            className="gemcrm-input"
            onBlur={(e) =>
              setFieldValue('slug', generateSlug(e.target.value))
            }
          />
        </GemCRMInput>

        <GemCRMInput label={__('Slug', 'gemcrm')} desc={<ErrorMessage name={'slug'} />} width='50%'>
          <Field
            name='slug'
            placeholder={__('Enter slug', 'gemcrm')}
            className='gemcrm-input'
            as={Input}
            type="text"
          />
        </GemCRMInput>
      </Flex>

      {/* <GemCRMInput label={__('Internal Subtitle', 'gemcrm')}>
        <Field
          name='internal_subtitle'
          placeholder={__('Enter internal subtitle', 'gemcrm')}
          className='gemcrm-input'
          as={Input}
          type='text'
        />
      </GemCRMInput> */}
    </>
  );
};

export default TagsFormInner;
