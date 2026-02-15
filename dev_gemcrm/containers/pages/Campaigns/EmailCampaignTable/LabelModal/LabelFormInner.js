import { __ } from '@wordpress/i18n';
import { Flex, Input, Text } from '@chakra-ui/react';
import { Field, useFormikContext } from 'formik';
import { generateSlug } from '@Utils/helper';
import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';
import React from 'react';
import Select from 'react-select';

const statusArray = [
  { label: __('Draft', 'gemcrm'), value: 'draft' },
  { label: __('Published', 'gemcrm'), value: 'published' },
];

const LabelFormInner = () => {
  const { setFieldValue, values } = useFormikContext();
  return (
    <Flex flexDirection="column" gap={6}>
      <Flex flexDirection="column" gap={2}>
        <Text as="label" margin={0} className="gemcrm-title">
          {__('Label Title', 'gemcrm')}
        </Text>
        <Field
          className="gemcrm-input"
          placeholder="Label Title"
          as={Input}
          name="title"
          type="text"
          onBlur={(e) =>
            setFieldValue('slug', generateSlug(e.target.value))
          }
        />
      </Flex>

      <Flex flexDirection="column" gap={2}>
        <Text as="label" margin={0} className="gemcrm-title">
          {__('Slug', 'gemcrm')}
        </Text>
        <Field
          className="gemcrm-input"
          placeholder="Slug"
          name="slug"
          as={Input}
          type='text'
        />
      </Flex>

      <Flex flexDirection="column" gap={2}>
        <Text as="label" margin={0} className="gemcrm-title">
          {__('Status', 'gemcrm')}
        </Text>

        <Select
          options={statusArray}
          value={statusArray.find(opt => opt.value === values.status)}
          onChange={(selected) => setFieldValue('status', selected?.value || 'draft')}
          placeholder={__('Select Status', 'gemcrm')}
          isSearchable={false}
          menuPlacement="top"
          menuPosition="fixed"
          components={{
            Option: CustomOption,
            SingleValue: CustomSingleValue,
            Placeholder: PriorityPlaceholder,
            IndicatorSeparator: () => null,
          }}
          styles={{
            control: (provided, state) => ({
              ...provided,
              borderColor: state.isFocused ? 'var(--gemcrm-primary-color)' : provided.borderColor,
              '&:hover': { borderColor: 'var(--gemcrm-primary-color)' },
            }),
            menu: (provided) => ({
              ...provided,
              width: '100%',
            }),
          }}
        />
      </Flex>

    </Flex>
  );
};

export default LabelFormInner;