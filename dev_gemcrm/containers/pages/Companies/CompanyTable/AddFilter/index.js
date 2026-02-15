import React from 'react';
import {
  Button,
  Field,
  Popover,
  Portal,
  Stack,
  Flex,
  Box,
  Span
} from "@chakra-ui/react"
import { __ } from '@wordpress/i18n';
import Select from 'react-select';
import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';

const types = [
  { value: 'type_1', label: 'Type-1' },
  { value: 'type_2', label: 'Type-2' },
  { value: 'type_3', label: 'Type-3' },
];

const industries = [
  { value: 'industry_1', label: 'Industry-1' },
  { value: 'industry_4', label: 'Industry-2' },
  { value: 'industry_3', label: 'Industry-3' },
];

const AddFilter = () => {
  // const {values , setFieldValue} =useFormikContext();
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button
          fontSize='14px'
          size='sm'
          background='#FFF'
          color='#738496'
          variant='outline'
        >
          <Span className='gemcrm-icon--plus' fontSize='16px' />
          {__('Add Filter', 'gemcrm')}
        </Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content>
            <Popover.Body>
              <Stack gap="4">
                <Field.Root>
                  <Field.Label>{__('Company Type', 'gemcrm')}</Field.Label>
                  <Box width='100%' >
                    <Select
                      options={types}
                      className='gemcrm-select gemcrm-react-select '
                      // value={types.find(opt => opt.value === values.type)}
                      // onChange={(option) => setFieldValue('type', option.value)}
                      placeholder="Select Company Type"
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
                          '&:hover': {
                            borderColor: 'var(--gemcrm-primary-color)'
                          }
                        })
                      }}
                    />
                  </Box>
                </Field.Root>
                <Field.Root>
                  <Field.Label>{__('Select Search Options', 'gemcrm')}</Field.Label>
                  <Box width='100%' >
                    <Select
                      options={types}
                      // value={types.find(opt => opt.value === values.type)}
                      // onChange={(option) => setFieldValue('type', option.value)}
                      placeholder="Select Company Type"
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
                          '&:hover': {
                            borderColor: 'var(--gemcrm-primary-color)'
                          }
                        })
                      }}
                    />
                  </Box>
                </Field.Root>
                <Field.Root >
                  <Flex width='100%' borderTop='0.5px solid var(--gemcrm-border-color)'>
                  </Flex>
                </Field.Root>
                <Field.Root >
                  <Flex justifyContent='flex-end' width='100%'>
                    <Button color='var(--gemcrm-primary-color)' background='#FFF' fontSize='14px' fontWeight='500' border='1px solid var(--gemcrm-primary-color)'>
                      {__('Add Filter', 'gemcrm')}
                    </Button>
                  </Flex>
                </Field.Root>

              </Stack>
            </Popover.Body>
            <Popover.CloseTrigger />
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
};

export default AddFilter;