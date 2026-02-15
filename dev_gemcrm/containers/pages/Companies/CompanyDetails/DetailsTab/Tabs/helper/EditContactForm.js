import React from 'react';
import { Flex, Box, Textarea, Span, Input } from '@chakra-ui/react';
import { Field, useFormikContext } from 'formik';
import Select from 'react-select';
import { __ } from '@wordpress/i18n';
import { SwitchRoot, SwitchControl, SwitchHiddenInput, SwitchLabel } from '@chakra-ui/react';
import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';
import Checkbox from '@Components/Formik/Checkbox';
import { UploadImage } from '@Components/UploadImage';
import ErrorMessage from '@Components/ErrorMessage';
import { industries, types } from '@Containers/pages/Companies/CompanyModal/helper';

const EditContactForm = () => {
    const { values, setFieldValue } = useFormikContext();
    return (
        <Flex flexDirection='column' gap={6}>

            {/* Basic Info */}
            <Flex flexDirection='column' borderRadius='4px' gap={6}>
                <Box fontSize='16px' fontWeight='600'>
                    {__('Basic Info', 'gemcrm')}
                </Box>

                <Flex flexDirection='column' gap={2}>
                    <Box display='flex' alignItems='center' gap={1}>{__('Company Name', 'gemcrm')}
                        <Span className='gemcrm-icon--required' fontSize='6px' color='var(--gemcrm-placing)' />
                    </Box>
                    <Field
                        name='name'
                        placeholder={__('Enter Company Name', 'gemcrm')}
                        className='gemcrm-input'
                        as={Input}
                        type='text'
                        position="relative"
                    />
                    <Box>
                        <ErrorMessage name={'name'} />
                    </Box>
                </Flex>

                <Flex gap={4} flexWrap='wrap'>
                    <Flex flexDirection='column' flex={1} gap={2}>
                        <Box display='flex' alignItems='center' gap={1}>{__('Email', 'gemcrm')}  <Span className='gemcrm-icon--required' fontSize='6px' color='var(--gemcrm-placing)' />
                        </Box>
                        <Field
                            name='email'
                            placeholder={__('Enter Company Email', 'gemcrm')}
                            className='gemcrm-input'
                            as={Input}
                            type='email'
                        />
                        <Box>
                            <ErrorMessage name={'email'} />
                        </Box>
                    </Flex>

                    <Flex flexDirection='column' flex={1} gap={2}>
                        <Box display='flex' alignItems='center' gap={1}>{__('Phone', 'gemcrm')}</Box>
                        <Field
                            name='phone'
                            placeholder={__('Enter Company Phone', 'gemcrm')}
                            className='gemcrm-input'
                            type='tel'
                            as={Input}
                        />
                    </Flex>
                </Flex>
            </Flex>
            {/* Company Logo */}
            <Flex flexDirection='column' borderRadius='4px' gap={6}>
                <Box fontSize='16px' fontWeight='600' >
                    {__('Company Logo', 'gemcrm')}
                </Box>
                <UploadImage
                    className=""
                    name={'logo_id'}
                    saveValueHandler={setFieldValue}
                    value={parseInt(
                        values.logo_id
                    )}
                />
            </Flex>

            {/* Identifiers */}
            <Flex flexDirection='column' borderRadius='4px' gap={6}>
                <Box fontSize='16px' fontWeight='600'>
                    {__('Identifiers', 'gemcrm')}
                </Box>

                <Flex gap={4} flexWrap='wrap'>
                    {/* <Flex flexDirection='column' flex={1} gap={2}>
                        <Box display='flex' alignItems='center' gap={1}>{__('Website', 'gemcrm')}</Box>
                        <Field
                            name='website'
                            placeholder={__('Website URL', 'gemcrm')}
                            className='gemcrm-input'
                            as={Input}
                            type="url"
                        />
                    </Flex> */}

                    <Flex flexDirection='column' flex={1} gap={2}>
                        <Box display='flex' alignItems='center' gap={1}>{__('Owner', 'gemcrm')}</Box>
                        <Field
                            name='owner'
                            placeholder={__('Owner Name', 'gemcrm')}
                            className='gemcrm-input'
                            as={Input}
                            type='text'
                        />
                    </Flex>
                </Flex>

                <Flex gap={4} flexWrap='wrap'>
                    <Flex flexDirection='column' flex={1} gap={2}>
                        <Box display='flex' alignItems='center' gap={1}>{__('Type', 'gemcrm')}</Box>
                        <Select
                            options={types}
                            isSearchable={false}
                            value={types.find(opt => opt.value === values.type)}
                            onChange={option => setFieldValue('type', option.value)}
                            placeholder={__('Select Type', 'gemcrm')}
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
                    </Flex>

                    <Flex flexDirection='column' flex={1} gap={2}>
                        <Box display='flex' alignItems='center' gap={1}>{__('Industry', 'gemcrm')}</Box>
                        <Select
                            options={industries}
                            isSearchable={false}
                            value={industries.find(opt => opt.value === values.industry)}
                            onChange={option => setFieldValue('industry', option.value)}
                            placeholder={__('Select Industry', 'gemcrm')}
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
                    </Flex>
                </Flex>

                <Flex flexDirection='column' gap={2}>
                    <Box display='flex' alignItems='center' gap={1}>{__('Description', 'gemcrm')}</Box>
                    <Field name='description'>
                        {({ field }) => (
                            <Textarea
                                {...field}
                                placeholder={__('Description', 'gemcrm')}
                                className="gemcrm-input"
                                height='80px'
                                resize='none'
                                p={3}
                            />
                        )}
                    </Field>
                </Flex>
            </Flex>

            {/* Switches */}
            <Flex flexDirection='column' gap={3}>
                {/* <SwitchRoot
          colorPalette='blue'
          checked={values.add_addr_info}
          onCheckedChange={(e) => setFieldValue('add_addr_info', e.target)}
        >
          <SwitchHiddenInput />
          <SwitchControl />
          <SwitchLabel fontSize='14px'>{__('Add Address Info', 'gemcrm')}</SwitchLabel>
        </SwitchRoot> */}
                <Flex alignItems="center" gap={4}>
                    <Box>
                        <Checkbox
                            name='add_addr_info'
                            defaultValue={values.add_addr_info}
                        />
                    </Box>
                    <Box>
                        <Span
                            fontSize="14px"
                            fontWeight="500"
                            color={values.add_addr_info ? 'var(--gemcrm-primary-color)' : '#141A24'}
                            transition="color 0.2s"
                        >
                            {__('Add Address Info', 'gemcrm')}
                        </Span>
                    </Box>
                </Flex>

                {/* <SwitchRoot
          colorPalette='blue'
          checked={values.add_custom_data}
          onCheckedChange={(e) => setFieldValue('add_custom_data', e.target)}
        >
          <SwitchHiddenInput />
          <SwitchControl />
          <SwitchLabel fontSize='14px'>{__('Add Custom Data', 'gemcrm')}</SwitchLabel>
        </SwitchRoot> */}
                <Flex alignItems="center" gap={4}>
                    <Box>
                        <Checkbox
                            name='add_custom_data'
                            defaultValue={values.add_custom_data}
                        />
                    </Box>
                    <Box>
                        <Span
                            fontSize="14px"
                            fontWeight="500"
                            color={'#141A24'}
                            transition="color 0.2s"
                        >
                            {__('Add Custom Data', 'gemcrm')}
                        </Span>
                    </Box>
                </Flex>
            </Flex>
        </Flex>
    );
};

export default EditContactForm;