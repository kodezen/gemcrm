import { Button, Text, Flex, InputGroup, Span, Input } from '@chakra-ui/react';
import SubTopBar from '@Components/SubTopBar';
import React, { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Field, useFormikContext } from 'formik';
import { settingsContent } from '../../../../../assets/chakra';
import Select from 'react-select';
import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';
import { generateSlug } from '@Utils/helper';
import Editor from '@Components/Editor';
import ShortcodeInput from '@Components/ShortCodeInput';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';

const statusArray = [
  { label: __('Draft', 'gemcrm'), value: 'draft' },
  { label: __('Publish', 'gemcrm'), value: 'publish' },
  { label: __('Pending', 'gemcrm'), value: 'pending' },
  { label: __('Private', 'gemcrm'), value: 'private' },
];

const TemplateFormInner = () => {
  const { values, setFieldValue } = useFormikContext();

  return (
    <>
      <Flex
        flexDirection='column'
        gap={6}
        {...settingsContent}
        width='1150px'
        maxWidth='100%'
        height='100%'
        background="#FFF"
        marginTop={6}
      >
        <Flex flexDirection='column' gap={2}>
          <GemCRMInput label={__('Enter Title', 'gemcrm')}>
            <Field
              placeholder='Enter Title'
              name='title'
              className='gemcrm-subtitle gemcrm-input'
              onBlur={(e) =>
                setFieldValue('slug', generateSlug(e.target.value))
              }
            />
          </GemCRMInput>
        </Flex>

        <Flex gap={6} width='100%' flexDirection={{ base: 'column', md: 'row', lg: 'row' }}>
          <Flex flexDirection='column' gap={2} flex={1}>
            <GemCRMInput>
              <Field
                as={Input}
                type='text'
                placeholder='Slug'
                name='slug'
                className='gemcrm-input'
              />
            </GemCRMInput>
          </Flex>

          <Flex flexDirection='column' gap={2} flex={1}>
            <Flex className='gemcrm-title' gap={1}>
              {__('Status', 'gemcrm')}
            </Flex>
            <Select
              className='gemcrm-select gemcrm-react-select'
              options={statusArray}
              value={statusArray.find(opt => opt.value === values.status) ?? null}
              onChange={(option) => setFieldValue('status', option.value)}
              placeholder="Select Status"
              isSearchable={false}
              components={{
                Option: CustomOption,
                SingleValue: CustomSingleValue,
                Placeholder: PriorityPlaceholder,
                IndicatorSeparator: () => null
              }}
              styles={{
                control: (provided, state) => ({
                  ...provided,
                  boxShadow: 'none',
                  borderColor: state.isFocused ? 'var(--gemcrm-primary-color)' : provided.borderColor,
                  '&:hover': { borderColor: 'var(--gemcrm-primary-color)' }
                })
              }}
            />
          </Flex>
        </Flex>

        <Flex gap={6} flexDirection={{ base: 'column', md: 'row', lg: 'row' }}>
          <Flex flex={1} flexDirection='column' gap={2}>
            <GemCRMInput label={__('Email Subject', 'gemcrm')}>
              <ShortcodeInput
                value={values.meta.subject}
                onChange={(value) => setFieldValue('meta.subject', value)}
                placeholder="Email subject"
              />
            </GemCRMInput>
          </Flex>

          <Flex flex={1} flexDirection='column' gap={2}>
            <GemCRMInput label={__('Email Pre Header')}>
              <Field
                placeholder="20% OFF"
                className='gemcrm-input'
                name="meta.pre_header"
              />
            </GemCRMInput>
          </Flex>
        </Flex>

        {/* Email Body */}
        <Flex flexDirection='column'>
          <SubTopBar
            title='Email Body'
            titleSize='20px'
            titleWeight='500'
            titleColor='#141A24'
          />

          <Flex flexDirection='column' gap={2}>
            <div className="gemcrm-editor-tinymce-wrapper">
              <Editor
                suffix="template"
                value={values?.content}
                onChange={(value) =>
                  setFieldValue('content', value)
                }
              />
            </div>
          </Flex>
        </Flex>
      </Flex>
    </>
  );
};

export default TemplateFormInner;
