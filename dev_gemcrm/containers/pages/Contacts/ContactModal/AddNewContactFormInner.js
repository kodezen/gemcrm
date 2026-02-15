import React, { useEffect, } from 'react';
import { Box, Flex, Input, Text, } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { Field, useFormikContext } from 'formik';
import Select from 'react-select';
import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCompanies } from '@Redux/Slices/CompaniesSlice/CompaniesSlice';
import { fetchTags } from '@Redux/Slices/TagsSlice/TagsSlice';
import { fetchLists } from '@Redux/Slices/ListsSlice/ListsSlice';
import Checkbox from '@Components/Formik/Checkbox';
import ErrorMessage from '@Components/ErrorMessage';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';
import { UploadImage } from '@Components/UploadImage';

const statuses = [
  { value: 'draft', label: 'Draft' },
  { value: 'pending', label: 'Pending' },
  { value: 'subscribed', label: 'Subscribed' },
  { value: 'unsubscribed', label: 'Unsubscribed' },
  { value: 'bounced', label: 'Bounced' },
  { value: 'complained', label: 'Complained' },
  { value: 'transactional', label: 'Transactional' },
];

const AddNewContactFormInner = () => {
  const { values, setFieldValue, errors } = useFormikContext();
  const dispatch = useDispatch();
  const { records: companyRecords } = useSelector(state => state.companies);
  const { records: tagRecords } = useSelector(state => state.tags);
  const { records: listRecords } = useSelector(state => state.lists);

  useEffect(() => {
    dispatch(fetchCompanies());
    dispatch(fetchTags());
    dispatch(fetchLists());
  }, [dispatch]);

  const companyOptions = (companyRecords || []).map(item => ({
    value: item.id,
    label: item.name,
  }));

  const tagOptions = (tagRecords || []).map(item => ({
    value: item.id,
    label: item.title,
  }));

  const listOptions = (listRecords || []).map(item => ({
    value: item.id,
    label: item.title,
  }));

  return (
    <>
      <Flex gap={4} mb={6}>
        <GemCRMInput position="relative" label={__('First Name', 'gemcrm')} required={true} desc={<ErrorMessage name={'first_name'} />} width='50%'>
          <Field
            name='first_name'
            placeholder={__('Enter your Last Name', 'gemcrm')}
            className='gemcrm-input'
            as={Input}
            required
            type='text'
          />
        </GemCRMInput>

        <GemCRMInput label={__('Last Name', 'gemcrm')} width='50%'>
          <Field
            as={Input}
            type='text'
            name='last_name'
            placeholder={__('Enter your Last Name', 'gemcrm')}
            className='gemcrm-input'
          />
        </GemCRMInput>
      </Flex>

      <Flex gap={4} mb={6}>
        <GemCRMInput position="relative" label={__('Email', 'gemcrm')} required={true} desc={<ErrorMessage name={'email'} />} width='50%'>
          <Field
            name='email'
            placeholder={__('Enter your Email', 'gemcrm')}
            className='gemcrm-input'
            as={Input}
            type='email'
          />
        </GemCRMInput>

        <GemCRMInput label={__('Phone', 'gemcrm')} width='50%'>
          <Field
            as={Input}
            type="tel"
            name='phone'
            placeholder={__('Enter your first name', 'gemcrm')}
            className='gemcrm-input'
          />
        </GemCRMInput>
      </Flex>

      {/* <GemCRMInput label={__('Website', 'gemcrm')}>
        <Field
          as={Input}
          type='text'
          name='website'
          placeholder={__('Enter website URL', 'gemcrm')}
          className='gemcrm-input'
        />
      </GemCRMInput> */}

      <Text
        width='100%'
        margin={0}
        fontSize='16px'
        fontWeight='600'
        lineHeight='24px'
        borderBottom='1px solid var(--gemcrm-border-color)'
        pb={4}
        m="16px 0"
      >
        {__('Identifiers', 'gemcrm')}
      </Text>

      <Flex gap={4} mb={6}>
        <GemCRMInput label={__('List', 'gemcrm')} width='50%'>
          <Select
            className='gemcrm-select'
            classNamePrefix='gemcrm-select'
            options={listOptions}
            isMulti={true}
            name="list_ids"
            value={listOptions.filter(opt => values.list_ids.includes(opt.value))}
            onChange={(selected) =>
              setFieldValue('list_ids', selected ? selected.map(s => s.value) : [])
            }
            placeholder="Select List"
            isSearchable={false}
            components={{
              Option: CustomOption,
              SingleValue: CustomSingleValue,
              Placeholder: PriorityPlaceholder,
              IndicatorSeparator: () => null
            }}
            menuPlacement="top"
          />
        </GemCRMInput>

        <GemCRMInput label={__('Tags', 'gemcrm')} width='50%'>
          <Select
            className='gemcrm-select'
            classNamePrefix='gemcrm-select'
            name='tag_ids'
            options={tagOptions}
            value={tagOptions.filter(opt => (values.tag_ids ?? []).map(Number).includes(opt.value))}
            onChange={(selected) =>
              setFieldValue('tag_ids', selected ? selected.map(s => Number(s.value)) : [])
            }
            isSearchable={false}
            isMulti={true}
            placeholder="Select Tag"
            components={{
              Option: CustomOption,
              SingleValue: CustomSingleValue,
              Placeholder: PriorityPlaceholder,
              IndicatorSeparator: () => null
            }}
            menuPlacement="top"
          />
        </GemCRMInput>
      </Flex>

      <GemCRMInput label={__('Status', 'gemcrm')} required={true} desc={<ErrorMessage name={'status'} />}>
        <Select
          className='gemcrm-select'
          classNamePrefix='gemcrm-select'
          options={statuses}
          name='status'
          value={statuses.find(opt => opt.value === values.status) ?? "draft"}
          onChange={(option) => setFieldValue('status', option.value)}
          placeholder="Select Status"
          isSearchable={false}
          components={{
            Option: CustomOption,
            SingleValue: CustomSingleValue,
            Placeholder: PriorityPlaceholder,
            IndicatorSeparator: () => null
          }}
          menuPlacement="top"
        />
      </GemCRMInput>

      <Flex flexDirection='column' gap={2} mt={6} >
        <Box fontSize='16px' fontWeight='600' >
          {__('Contact Photo', 'gemcrm')}
        </Box>
        {/* <UploadImage
          className=""
          name={'photo_id'}
          saveValueHandler={setFieldValue}
          value={parseInt(
            values?.photo_id
          )}
        /> */}
      </Flex>

      {/* <GemCRMInput label={__('Company', 'gemcrm')}>
        <Select
        className='gemcrm-select'
          classNamePrefix='gemcrm-select'
              options={companyOptions}
              value={companyOptions.find(opt => opt.value === values.companies) || null}
              onChange={(selected) =>
                setFieldValue('companies', selected ? selected.value : '')
              }
              placeholder="Select Company"
              isSearchable={false}
              isMulti={false}
            />
      </GemCRMInput> */}

      <Flex alignItems="center" gap="12px" m="24px 0">
        <Checkbox
          name='meta.add_addr_info'
          defaultValue={values?.meta?.add_addr_info}
          suffix='add-address-info'
        />

        <Text fontSize="14px" fontWeight="500" lineHeight="20px" m={0} color={values?.meta?.add_addr_info ? 'var(--gemcrm-primary-color)' : 'var(--gemcrm-font-color)'}>{__('Add Address Info', 'gemcrm')}</Text>
      </Flex>

      {values?.meta?.add_addr_info && (
        <>
          <Flex gap={4} mb={6}>
            <GemCRMInput label={__('Country', 'gemcrm')} width='50%'>
              <Field
                as={Input}
                className='gemcrm-input'
                placeholder='Write'
                name='meta.country'
                type='text'
              />
            </GemCRMInput>

            <GemCRMInput label={__('State', 'gemcrm')} width='50%'>
              <Field
                as={Input}
                className='gemcrm-input'
                placeholder='Write'
                name='meta.state'
                type='text'
              />
            </GemCRMInput>
          </Flex>

          <Flex gap={4} mb={6}>
            <GemCRMInput label={__('City', 'gemcrm')} width='50%'>
              <Field
                as={Input}
                className='gemcrm-input'
                placeholder='Write'
                name='meta.city'
                type='text'
              />
            </GemCRMInput>

            <GemCRMInput label={__('ZIP', 'gemcrm')} width='50%'>
              <Field
                type='text'
                as={Input}
                className='gemcrm-input'
                placeholder='Write'
                name='meta.zip'
              />
            </GemCRMInput>
          </Flex>

          <Flex gap={4}>
            <GemCRMInput label={__('Address 1', 'gemcrm')} width='50%'>
              <Field
                as={Input}
                type='text'
                className='gemcrm-input'
                placeholder='Write'
                name='meta.addr_line_1'
              />
            </GemCRMInput>

            <GemCRMInput label={__('Address 2', 'gemcrm')} width='50%'>
              <Field
                as={Input}
                type='text'
                className='gemcrm-input'
                placeholder='Write'
                name='meta.addr_line_2'
              />
            </GemCRMInput>
          </Flex>
        </>
      )}
    </>
  );
};

export default AddNewContactFormInner;
