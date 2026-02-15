import React, { useEffect } from 'react';
import { Flex, Input, Text } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { Field, useFormikContext } from 'formik';
import Select from 'react-select';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCompanies } from '@Redux/Slices/CompaniesSlice/CompaniesSlice';
import { fetchTags } from '@Redux/Slices/TagsSlice/TagsSlice';
import { fetchLists } from '@Redux/Slices/ListsSlice/ListsSlice';
import Checkbox from '@Components/Formik/Checkbox';
import ErrorMessage from '@Components/ErrorMessage';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';

const statuses = [
    { value: 'draft', label: 'Draft' },
    { value: 'pending', label: 'Pending' },
    { value: 'subscribed', label: 'Subscribed' },
    { value: 'unsubscribed', label: 'Unsubscribed' },
    { value: 'bounced', label: 'Bounced' },
    { value: 'complained', label: 'Complained' },
    { value: 'transactional', label: 'Transactional' },
];

const EditContactForm = () => {
    const { values, setFieldValue } = useFormikContext();
    const dispatch = useDispatch();
    // const { records: companyRecords } = useSelector(state => state.companies);
    const { records: tagRecords } = useSelector(state => state.tags);
    const { records: listRecords } = useSelector(state => state.lists);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // if (!companyRecords.length) {
                //     await dispatch(fetchCompanies()).unwrap();
                // }

                if (!tagRecords.length) {
                    await dispatch(fetchTags()).unwrap();
                }

                if (!listRecords.length) {
                    await dispatch(fetchLists()).unwrap();
                }
            } catch (err) {
                console.error('Error fetching data:', err);
            }
        };

        fetchData();
    }, [dispatch, tagRecords.length, listRecords.length]);

    useEffect(() => {
        const updates = {};

        if (values?.lists && !values?.list_ids?.length) {
            updates.list_ids = values.lists.map(l => l.id);
        }

        if (values?.tags && !values?.tag_ids?.length) {
            updates.tag_ids = values.tags.map(t => t.id);
        }

        if (values?.companies && !values?.company_ids?.length) {
            updates.company_ids = values.companies.map(c => c.id);
        }

        if (Object.keys(updates).length > 0) {
            Object.entries(updates).forEach(([key, value]) => {
                setFieldValue(key, value);
            });
        }
    }, [values.lists, values.tags, values.companies]);

    // const companyOptions = (companyRecords || []).map(item => ({ value: item.id, label: item.name }));
    const tagOptions = (tagRecords || []).map(item => ({ value: item.id, label: item.title }));
    const listOptions = (listRecords || []).map(item => ({ value: item.id, label: item.title }));

    return (
        <>
            <Flex direction="row" gap={6} width="100%">
                <Flex direction="column" gap={6} width="50%">
                    <Text fontSize="16px" fontWeight="600" lineHeight="24px" color="var(--gemcrm-font-color)" m={0}>{__('Basic Info', 'gemcrm')}</Text>

                    <Flex gap={4}>
                        <GemCRMInput position="relative" label={__('First Name', 'gemcrm')} required={true} desc={<ErrorMessage name={'first_name'} />} width='50%'>
                            <Field as={Input} name="first_name" className="gemcrm-input" />
                        </GemCRMInput>

                        <GemCRMInput position="relative" label={__('Last Name', 'gemcrm')} width='50%'>
                            <Field as={Input} name="last_name" className="gemcrm-input" />
                        </GemCRMInput>
                    </Flex>

                    <Flex gap={4}>
                        <GemCRMInput label={__('Email', 'gemcrm')} required={true} desc={<ErrorMessage name={'email'} />} width='50%'>
                            <Field as={Input} name="email" type="email" className="gemcrm-input" />
                        </GemCRMInput>

                        <GemCRMInput label={__('Phone', 'gemcrm')} width='50%'>
                            <Field as={Input} name="phone" className="gemcrm-input" />
                        </GemCRMInput>
                    </Flex>

                    {/* <GemCRMInput label={__('Website', 'gemcrm')}>
                        <Field as={Input} name="website" className="gemcrm-input" />
                    </GemCRMInput> */}
                </Flex>

                <Flex direction="column" gap={6} width="50%">
                    <Text fontSize="16px" fontWeight="600" lineHeight="24px" color="var(--gemcrm-font-color)" m={0}>{__('Identifiers', 'gemcrm')}</Text>

                    <Flex gap={4}>
                        <GemCRMInput label={__('Lists', 'gemcrm')} width='50%'>
                            <Select
                                className="gemcrm-select"
                                classNamePrefix="gemcrm-select"
                                options={listOptions}
                                isMulti
                                name="list_ids"
                                value={listOptions.filter(opt =>
                                    (values.list_ids || []).includes(opt.value)
                                )}
                                onChange={(selected) =>
                                    setFieldValue(
                                        'list_ids',
                                        selected ? selected.map(s => s.value) : []
                                    )
                                }
                                placeholder="Select List"
                                isSearchable={false}
                            />
                        </GemCRMInput>

                        <GemCRMInput label={__('Tags', 'gemcrm')} width='50%'>
                            <Select
                                className="gemcrm-select"
                                classNamePrefix="gemcrm-select"
                                options={tagOptions}
                                isMulti
                                name="tag_ids"
                                value={tagOptions.filter(opt =>
                                    (values.tag_ids || []).includes(opt.value)
                                )}
                                onChange={(selected) =>
                                    setFieldValue(
                                        'tag_ids',
                                        selected ? selected.map(s => s.value) : []
                                    )
                                }
                                placeholder="Select Tags"
                                isSearchable={false}
                            />
                        </GemCRMInput>
                    </Flex>

                    <Flex gap={4}>
                        <GemCRMInput label={__('Status', 'gemcrm')} width='50%'>
                            <Select
                                className='gemcrm-select'
                                classNamePrefix='gemcrm-select'
                                options={statuses}
                                value={statuses.find(s => s.value === values.status)}
                                onChange={(o) => setFieldValue('status', o.value)}
                            />
                        </GemCRMInput>
                    </Flex>
                </Flex>
            </Flex>

            <Flex alignItems="center" gap="12px" m="24px 0">
                <Checkbox name="meta.add_addr_info" suffix='add-address-info' />

                <Text fontSize="14px" fontWeight="400" lineHeight="20px" m={0} color={values?.meta?.add_addr_info ? 'var(--gemcrm-primary-color)' : 'var(--gemcrm-font-color)'}>{__('Add Address Info', 'gemcrm')}</Text>
            </Flex>

            {values?.meta?.add_addr_info && (
                <>
                    <Flex direction="column" gap={6} width="100%">
                        <Text fontSize="16px" fontWeight="600" lineHeight="24px" color="var(--gemcrm-font-color)" m={0}>{__('Address Info', 'gemcrm')}</Text>

                        <Flex gap={4}>
                            <GemCRMInput label={__('Country', 'gemcrm')} width='50%'>
                                <Field as={Input} name="meta.country" placeholder="Country" />
                            </GemCRMInput>

                            <GemCRMInput label={__('State', 'gemcrm')} width='50%'>
                                <Field as={Input} name="meta.state" placeholder="State" />
                            </GemCRMInput>
                        </Flex>

                        <Flex gap={4}>
                            <GemCRMInput label={__('City', 'gemcrm')} width='50%'>
                                <Field as={Input} name="meta.city" placeholder="City" />
                            </GemCRMInput>

                            <GemCRMInput label={__('ZIP', 'gemcrm')} width='50%'>
                                <Field as={Input} name="meta.zip" placeholder="ZIP" />
                            </GemCRMInput>
                        </Flex>

                        <Flex gap={4}>
                            <GemCRMInput label={__('City', 'gemcrm')} width='50%'>
                                <Field as={Input} name="meta.addr_line_1" placeholder="Address 1" />
                            </GemCRMInput>

                            <GemCRMInput label={__('ZIP', 'gemcrm')} width='50%'>
                                <Field as={Input} name="meta.addr_line_2" placeholder="Address 2" />
                            </GemCRMInput>
                        </Flex>
                    </Flex>
                </>
            )}
        </>
    );
};

export default EditContactForm;
