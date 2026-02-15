import React, { useEffect, useState } from 'react';
import { __, sprintf } from '@wordpress/i18n';
import { Button, Flex, Input, SwitchControl, SwitchHiddenInput, SwitchLabel, SwitchRoot, Text, } from '@chakra-ui/react';
import { Field, useFormikContext } from 'formik';
import Select from 'react-select';
import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTags } from '@Redux/Slices/TagsSlice/TagsSlice';
import { fetchLists } from '@Redux/Slices/ListsSlice/ListsSlice';
import SettingsHeader from '../../components/SettingsHeader';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';
import { fetchRoles } from '@Redux/Slices/SettingsSlice/SettingsSlice';
import { updateRoleSetting } from '../../helper';
import Preloader from '@Components/Loader/Preloader';

import './styles.scss'
import Checkbox from '@Components/Formik/Checkbox';

const status = [
    {
        label: "Subscribed",
        value: 'subscribed'
    },
    {
        label: "Pending",
        value: "pending"
    },
    {
        label: "Draft",
        value: "draft"
    },
]

const General = () => {
    const dispatch = useDispatch();
    const { setFieldValue, handleSubmit, isSubmitting, dirty, values } = useFormikContext();
    const { records: tagRecords, loading } = useSelector(state => state.tags);
    const { records: listRecords } = useSelector(state => state.lists);
    const { roles, loading: rolesLoading } = useSelector(state => state.settings);

    useEffect(() => {
        if (listRecords.length === 0) {
            dispatch(fetchLists())
        }
        if (tagRecords.length === 0) {
            dispatch(fetchTags())
        }
    }, [])


    const lists = (listRecords || []).map(item => ({
        value: item.id,
        label: item.title,
    }));
    const tags = (tagRecords || []).map(item => ({
        value: item.id,
        label: item.title,
    }));

    useEffect(() => {
        if (!roles) {
            dispatch(fetchRoles());
        }
    }, [])

    const roleOptions = Object.keys(roles).map(roleKey => ({
        value: roleKey,
        label: roles[roleKey],
    }));

    return (
        <>
            <HeadingTopbar label={__('General', 'gemcrm')} suffix="settings" />

            {/* <SettingsHeader
                label={__('Auto Sync User Data and Contact Data', 'gemcrm')}
                subLabel={__('Automatically Sync your WP User Data and Gem CRM Contact Data', 'gemcrm')}
            /> */}

            <Flex
                flexDirection='column'
                gap={6}
                borderBottom='1px solid var(--gemcrm-border-color)'
                p="24px 0"
                m="0 0 24px 0"
            >
                <Checkbox
                    name="settings.general.wp_user_sync"
                    title={__('Auto Sync User & Contact Data', 'gemcrm')}
                    subtitle={__(
                        'Automatically keep WordPress user data and GemCRM contact data in sync.', 'gemcrm'
                    )}
                />
                {values?.settings?.general.wp_user_sync && (
                    <>
                        <Flex flexDirection='row' gap={4} width="100%">
                            <GemCRMInput label={__('Assign List', 'gemcrm')} width='50%'>
                                <Select
                                    className='gemcrm-select gemcrm-select--width-full'
                                    classNamePrefix='gemcrm-select'
                                    name="settings.general.wp_user_sync_lists"
                                    options={lists}
                                    value={lists.filter(opt =>
                                        (values?.settings.general.wp_user_sync_lists || []).includes(opt.value)
                                    )}
                                    isMulti
                                    onChange={(select) =>
                                        setFieldValue(
                                            'settings.general.wp_user_sync_lists',
                                            select ? select.map(i => i.value) : []
                                        )
                                    }
                                />
                            </GemCRMInput>
                            <GemCRMInput label={__('Assign Tag', 'gemcrm')} width='50%'>
                                <Select
                                    className='gemcrm-select gemcrm-select--width-full'
                                    classNamePrefix='gemcrm-select'
                                    name="settings.general.wp_user_sync_tags"
                                    options={tags}
                                    value={tags.filter(opt =>
                                        (values?.settings.general.wp_user_sync_tags || []).includes(opt.value)
                                    )}
                                    isMulti
                                    onChange={(select) =>
                                        setFieldValue(
                                            'settings.general.wp_user_sync_tags',
                                            select ? select.map(i => i.value) : []
                                        )
                                    }
                                />
                            </GemCRMInput>

                        </Flex>
                        <GemCRMInput label={__('Status', "gemcrm")}>
                            <Select
                                className='gemcrm-select gemcrm-select--width-full'
                                classNamePrefix='gemcrm-select'
                                name="settings.general.wp_user_sync_status"
                                options={status}
                                value={status.find(
                                    opt => opt.value === values?.settings.general.wp_user_sync_status
                                )}
                                onChange={(select) =>
                                    setFieldValue(
                                        'settings.general.wp_user_sync_status',
                                        select ? select.value : ''
                                    )
                                }
                            />

                        </GemCRMInput>
                    </>
                )}
                <Checkbox
                    name="settings.general.del_users_on_del_from_wp"
                    title={__('Delete Contact When WP User Is Deleted', 'gemcrm')}
                    subtitle={__(
                        'Automatically remove the GemCRM contact when a WordPress user account is deleted', 'gemcrm'
                    )}
                />
            </Flex>

            {/* <SettingsHeader
                label={__('User Role Based Tag Mapping', 'gemcrm')}
                subLabel={__('Automatically Sync your WP User Data and Gem CRM Contact Data', 'gemcrm')}
            /> */}

            <Flex
                flexDirection='column'
                gap={6}
                borderBottom='1px solid var(--gemcrm-border-color)'
                p="24px 0"
                m="0 0 24px 0"
            >
                <Checkbox
                    name="settings.general.role_based_tag_mapping"
                    title={__('Enable Role-Based Tag Mapping', 'gemcrm')}
                    subtitle={__(
                        'Apply specific tags to contacts when their WordPress role changes.', 'gemcrm'
                    )}
                    isPro={true}
                />
                {values.settings.general.role_based_tag_mapping && (
                    <Flex direction="column" gap={4} w="100%" border="1px solid var(--gemcrm-border-color)" borderRadius="4px" pb="16px">
                        <Flex
                            gap={4}
                            fontSize="12px"
                            fontWeight="600"
                            color="var(--gemcrm-font-color)"
                            bg="var(--gemcrm-secondary-color)"
                            justifyContent="space-between"
                            p="12px 16px"
                        >
                            <Text textAlign="start" m={0}>{__('Role', 'gemcrm')}</Text>
                            <Text textAlign="center" m={0}>{__('Tags Added', 'gemcrm')}</Text>
                            <Text textAlign="end" m={0}>{__('Tags Removed', 'gemcrm')}</Text>
                        </Flex>

                        {roleOptions.map((role) => {
                            const roleSetting =
                                values.settings.general.role_based_tag_mapping_settings.find(
                                    r => r.role === role.value
                                ) || {
                                    role: role.value,
                                    tags_added: [],
                                    tags_removed: []
                                };

                            if (rolesLoading) <Preloader />;

                            return (
                                <Flex
                                    key={role.value}
                                    direction={{ base: 'column', lg: 'row' }}
                                    gap={4}
                                    borderRadius="6px"
                                    alignItems={{ lg: 'center' }}
                                    justifyContent="space-between"
                                    width="100%"
                                    p="0 16px"
                                >
                                    <Text fontSize="14px" fontWeight="600" minW='calc((100% / 3) - 8px)' m={0}>{role.label}</Text>

                                    <Select
                                        className='gemcrm-select gemcrm-select--width-full'
                                        classNamePrefix='gemcrm-select'
                                        isMulti
                                        options={tags}
                                        value={tags.filter(t =>
                                            roleSetting.tags_added.includes(t.value)
                                        )}
                                        onChange={(selected) => {
                                            const updated = selected ? selected.map(s => s.value) : [];

                                            setFieldValue(
                                                'settings.general.role_based_tag_mapping_settings',
                                                updateRoleSetting(
                                                    values.settings.general.role_based_tag_mapping_settings,
                                                    role.value,
                                                    { tags_added: updated }
                                                )
                                            );
                                        }}
                                        placeholder="Select tags"
                                    />

                                    <Select
                                        className='gemcrm-select gemcrm-select--width-full'
                                        classNamePrefix='gemcrm-select'
                                        isMulti
                                        options={tags}
                                        value={tags.filter(t =>
                                            roleSetting.tags_removed.includes(t.value)
                                        )}
                                        onChange={(selected) => {
                                            const updated = selected ? selected.map(s => s.value) : [];

                                            setFieldValue(
                                                'settings.general.role_based_tag_mapping_settings',
                                                updateRoleSetting(
                                                    values.settings.general.role_based_tag_mapping_settings,
                                                    role.value,
                                                    { tags_removed: updated }
                                                )
                                            );
                                        }}
                                        placeholder="Select tags"
                                    />
                                </Flex>
                            );
                        })}
                    </Flex>
                )}
            </Flex>

            <Checkbox
                name="settings.general.add_comment_author_in_contact"
                title={__('Comment Form Subscription', 'gemcrm')}
                subtitle={__(
                    'Automatically subscribe commenters to GemCRM lists and tags.', 'gemcrm'
                )}
            />

            <Flex
                flexDirection='column'
                gap={6}
                p="24px 0 0 0"
            >
                <Checkbox
                    name="settings.general.add_comment_author_in_contact_settings.autocheck_subscription"
                    title={__('Subscription Checkbox Label', 'gemcrm')}
                    subtitle={__(
                        'Automatically check the subscription box when the comment form loads.', 'gemcrm'
                    )}
                />


                {values.settings.general.add_comment_author_in_contact_settings.autocheck_subscription &&
                    <Flex direction="column" gap={6}>
                        <GemCRMInput label={__('Checkbox Label for Comment Form', 'gemcrm')}>
                            <Field
                                as={Input}
                                name="settings.general.add_comment_author_in_contact_settings.checkbox_label"
                                placeholder={__('Subscription Checkbox Label', 'gemcrm')}
                                className='gemcrm-input'
                                type='text'
                            />
                        </GemCRMInput>

                        {loading ? <Preloader /> : (
                            <Flex flexDirection='row' gap={4} width="100%">
                                <GemCRMInput label={__('Assign List', 'gemcrm')} width='50%'>
                                    <Select
                                        options={lists}
                                        isMulti
                                        isClearable={true}
                                        value={lists.filter(opt => {
                                            let selectedItems = values.settings.general.add_comment_author_in_contact_settings.lists
                                            return selectedItems.map(item => Number(item)).includes(Number(opt.value))
                                        })}
                                        onChange={(selected) => {
                                            const arr = selected ? selected.map(item => item.value) : [];
                                            setFieldValue(
                                                'settings.general.add_comment_author_in_contact_settings.lists',
                                                arr
                                            );
                                        }}
                                        placeholder="Select Lists"
                                        isSearchable={false}
                                        name='lists'
                                    />
                                </GemCRMInput>

                                <GemCRMInput label={__('Assign Tags', 'gemcrm')} width='50%'>
                                    <Select
                                        options={tags}
                                        isMulti
                                        isClearable={true}
                                        value={tags.filter(opt => {
                                            let selectedItems = values.settings.general.add_comment_author_in_contact_settings.tags
                                            return selectedItems.map(item => Number(item)).includes(Number(opt.value))
                                        })}
                                        onChange={(selected) => {
                                            const arr = selected ? selected.map(item => item.value) : [];
                                            setFieldValue(
                                                'settings.general.add_comment_author_in_contact_settings.tags',
                                                arr
                                            );
                                        }}
                                        placeholder="Select Tags"
                                        isSearchable={false}
                                        name='tags'
                                        components={{
                                            Option: CustomOption,
                                            SingleValue: CustomSingleValue,
                                            Placeholder: PriorityPlaceholder,
                                            IndicatorSeparator: () => null
                                        }}
                                    />
                                </GemCRMInput>

                            </Flex>
                        )}
                    </Flex>
                }

                <Checkbox
                    name="settings.general.add_comment_author_in_contact_settings.email_confirmation"
                    title={__('Enable Email Confirmation', 'gemcrm')}
                    subtitle={__(
                        'Send a confirmation email before adding the commenter as a subscriber.', 'gemcrm'
                    )}
                />

                <Checkbox
                    name="settings.general.add_comment_author_in_contact_settings.do_not_show_checkbox_if_already_subscribed"
                    title={__('Hide subscription checkbox for existing subscribers', 'gemcrm')}
                    subtitle={__(
                        'Do not show the checkbox if the commenter is already subscribed.', 'gemcrm'
                    )}
                />
            </Flex>
        </>
    );
};

export default General;
