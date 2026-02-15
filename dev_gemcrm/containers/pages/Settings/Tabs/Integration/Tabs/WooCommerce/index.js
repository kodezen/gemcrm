import { Flex, useSelect } from '@chakra-ui/react';
import Checkbox from '@Components/Formik/Checkbox';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';
import { useFormikContext } from 'formik'
import React from 'react';
import Select from 'react-select';
import { __ } from '@wordpress/i18n';
import { useSelector } from 'react-redux';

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

export const WooCommerce = () => {
    const { values, setFieldValue } = useFormikContext();
    const { records: listRecords } = useSelector(state => state.lists);
    const { records: tagRecords } = useSelector(state => state.tags);

    const lists = (listRecords || []).map(item => ({
        value: item.id,
        label: item.title,
    }));
    const tags = (tagRecords || []).map(item => ({
        value: item.id,
        label: item.title,
    }));

    return (
        <React.Fragment>
            <Flex
                flexDirection='column'
                gap={6}
                // borderBottom='1px solid var(--gemcrm-border-color)'
                p="24px 0"
                m="0 0 24px 0"
            >
                <Checkbox
                    name="settings.general.woo_customer_sync"
                    title={__('Enable WooCommerce Auto Sync for Users', 'gemcrm')}
                    subtitle={__(
                        'Automatically sync WooCommerce customers with GemCRM contacts to keep data up-to-date.', 'gemcrm'
                    )}
                />
                {values?.settings?.general.woo_customer_sync && (
                    <>
                        <Flex flexDirection='row' gap={4} width="100%">
                            <GemCRMInput label={__('Assign List', 'gemcrm')} width='50%'>
                                <Select
                                    className='gemcrm-select gemcrm-select--width-full'
                                    classNamePrefix='gemcrm-select'
                                    name="settings.general.woo_customer_lists"
                                    options={lists}
                                    value={lists.filter(opt =>
                                        (values?.settings.general.woo_customer_lists || []).includes(opt.value)
                                    )}
                                    isMulti
                                    onChange={(select) =>
                                        setFieldValue(
                                            'settings.general.woo_customer_lists',
                                            select ? select.map(i => i.value) : []
                                        )
                                    }
                                />
                            </GemCRMInput>
                            <GemCRMInput label={__('Assign Tag', 'gemcrm')} width='50%'>
                                <Select
                                    className='gemcrm-select gemcrm-select--width-full'
                                    classNamePrefix='gemcrm-select'
                                    name="settings.general.woo_customer_tags"
                                    options={tags}
                                    value={tags.filter(opt =>
                                        (values?.settings.general.woo_customer_tags || []).includes(opt.value)
                                    )}
                                    isMulti
                                    onChange={(select) =>
                                        setFieldValue(
                                            'settings.general.woo_customer_tags',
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
                                menuPlacement='top'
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
            </Flex>
        </React.Fragment>
    )
}
