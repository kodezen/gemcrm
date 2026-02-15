import React from 'react';
import { __ } from '@wordpress/i18n';
import { useFormikContext } from 'formik';
import { Flex,  Span, } from '@chakra-ui/react';
import Checkbox from '@Components/Formik/Checkbox';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';

import './styles.scss'

const ComplianceSettings = () => {
  const { values, } = useFormikContext();
  // const data = [
  //   {
  //     lebel: __('Anonymize ip Address for associate contact data', 'gemcrm'),
  //     value: 'compliance_settings.annonymous_ip_for_associate_contact',
  //     defaultValue: values?.settings?.double_opt_in_email_settings?.compliance_settings.annonymous_ip_for_associate_contact
  //   },
  //   {
  //     lebel: __('Delete connected contact when a user get deleted', 'gemcrm'),
  //     value: 'double_opt_in_email_settings.compliance_settings.delete_conn_contacts_if_user_deleted',
  //     defaultValue: values?.settings?.double_opt_in_email_settings?.compliance_settings?.delete_conn_contacts_if_user_deleted
  //   },
  //   {
  //     label: __('Include Contact Info in Personal Data export by WP', 'gemcrm'),
  //     value: 'double_opt_in_email_settings.compliance_settings.include_contact_info_ondata_export',
  //     defaultValue: values?.settings?.double_opt_in_email_settings?.compliance_settings?.include_contact_info_ondata_export
  //   },
  //   {
  //     label: __('Enable one-click unsubscribe (if enabled then no feedback will be asked)', 'gemcrm'),
  //     value: 'double_opt_in_email_settings.compliance_settings.one_click_unsubscribe',
  //     defaultValue: values?.settings?.double_opt_in_email_settings?.compliance_settings?.one_click_unsubscribe
  //   },
  //   {
  //     label: __('Enable Gravatar Photo Service for Contact Photo', 'gemcrm'),
  //     value: 'double_opt_in_email_settings.compliance_settings.use_gravatar_photo_for_contact',
  //     defaultValue: values?.settings?.double_opt_in_email_settings?.compliance_settings?.use_gravatar_photo_for_contact

  //   },
  // ]

  const complianceFields = [
    {
      label: __('Anonymize IP Address for associate contact data', 'gemcrm'),
      name: 'settings.double_opt_in_email_settings.compliance_settings.annonymous_ip_for_associate_contact',
    },
    {
      label: __('Delete connected contact when a user gets deleted', 'gemcrm'),
      name: 'settings.double_opt_in_email_settings.compliance_settings.delete_conn_contacts_if_user_deleted',
    },
    {
      label: __('Include Contact Info in Personal Data export by WP', 'gemcrm'),
      name: 'settings.double_opt_in_email_settings.compliance_settings.include_contact_info_ondata_export',
    },
    {
      label: __('Enable one-click unsubscribe (if enabled then no feedback will be asked)', 'gemcrm'),
      name: 'settings.double_opt_in_email_settings.compliance_settings.one_click_unsubscribe',
    },
    {
      label: __('Enable Gravatar Photo Service for Contact Photo', 'gemcrm'),
      name: 'settings.double_opt_in_email_settings.compliance_settings.use_gravatar_photo_for_contact',
    },
  ];

  return (
    <>
      <HeadingTopbar label={__('Compliance Settings', 'gemcrm')} suffix="settings" />

      {/* <Flex paddingBlock={6} flexDirection='column' gap={6} borderBottom='1px solid var(--gemcrm-border-color)'>
        {
          data.map(item => {
            return (
              <SwitchRoot
                onCheckedChange={(e) => {
                  setFieldValue(item.value, e.checked)
                }}
                size='md'
                colorPalette='blue'
                className='role-switch'
                checked={item.defaultValue}
              >
                <SwitchHiddenInput
                  checked={item.defaultValue}
                />
                <SwitchControl />
                <SwitchLabel
                  // color="gray.500"
                  fontWeight='400'
                >
                  {item.label}
                </SwitchLabel >
              </SwitchRoot >
            )
          })
        }

      </Flex > */}

      <Flex flexDirection="column" gap={6}>
        {complianceFields.map((field) => {
          const isChecked = !!field.name
            .split('.')
            .reduce((acc, key) => acc?.[key], values);

          return (
            <Flex key={field.name} alignItems="center" gap={4}>
              <Checkbox name={field.name} suffix='compliance-settings' />
              <Span
                fontSize="14px"
                fontWeight="500"
                color={isChecked ? 'var(--gemcrm-primary-color)' : '#141A24'}
                transition="color 0.2s"
              >
                {field.label}
              </Span>
            </Flex>
          );
        })}
      </Flex>
    </>
  );
};

export default ComplianceSettings;
