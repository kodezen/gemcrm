import React from 'react';
import { __ } from '@wordpress/i18n';
import { Flex, Text, Textarea, Input } from '@chakra-ui/react';
import { Field, useFormikContext, } from 'formik';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import SettingsHeader from '../../components/SettingsHeader';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';
import Editor from '@Components/Editor';

const EmailSettings = () => {
  const { values, setFieldValue } = useFormikContext();
  return (
    <>
      <HeadingTopbar label={__('Email Settings', 'gemcrm')} suffix="settings" />

      <SettingsHeader
        label={__('Sender From settings', 'gemcrm')}
        subLabel={__('Ensure your "From Name" and "Email Address" align with your verified domain/SMTP configuration. Inconsistent settings may trigger spam filters or result in delivery failure.', 'gemcrm')}
      />

      <Flex gap={4} width="100%" m="24px 0">
        <GemCRMInput label={__('From Name', 'gemcrm')} width='50%'>
          <Field
            as={Input}
            name="email.from.name"
            placeholder={__('Email From Name', 'gemcrm')}
            className="gemcrm-input"
            type='text'
          />
        </GemCRMInput>

        <GemCRMInput label={__('From Email Address', 'gemcrm')} width='50%'>
          <Field
            as={Input}
            name="email.from.email"
            type="email"
            placeholder={__('From Email Address', 'gemcrm')}
            className="gemcrm-input"
          />
        </GemCRMInput>
      </Flex>

      <Flex gap={4} width="100%">
        <GemCRMInput label={__('Reply to Name', 'gemcrm')} width='50%'>
          <Field
            as={Input}
            type='text'
            name="email.reply.name"
            placeholder={__('Enter Reply Name', 'gemcrm')}
            className="gemcrm-input"
          />
        </GemCRMInput>

        <GemCRMInput label={__('Reply to Email (Optional)', 'gemcrm')} width='50%'>
          <Field
            as={Input}
            name="email.reply.email"
            type="email"
            placeholder={__('Enter Reply Email Address', 'gemcrm')}
            className="gemcrm-input"
          />
        </GemCRMInput>
      </Flex>

      <Flex gap={4} width="100%">
        {/* <GemCRMInput label={__('Maximum Email Limit Per Second', 'gemcrm')} width='calc(50% - 8px)' m="24px 0">
          <Field
            as={Input}
            name="email.max_email_limit_per_sec"
            type="number"
            className="gemcrm-input"
          />
        </GemCRMInput> */}
        <GemCRMInput label={__('Maximum Retry Attempts', 'gemcrm')} width='calc(50% - 8px)' m="24px 0">
          <Field
            as={Input}
            name="email.max_retry"
            type="number"
            className="gemcrm-input"
            placeholder={__('Enter Maximum Retry Attempts', 'gemcrm')}
          />
        </GemCRMInput>
      </Flex>

      <SettingsHeader
        label={__('Global Footer Settings', 'gemcrm')}
        subLabel={__('Set your default email footer and contact info. These details will appear at the bottom of all outgoing messages.', 'gemcrm')}
      />

      {/* <GemCRMInput label={__('Email Body', 'gemcrm')}>
        {({ field }) => (
          <Textarea {...field} placeholder="Email Body" className="gemcrm-input" rows={6} />
        )}
      </GemCRMInput> */}
      <Flex m="24px 0">
        <GemCRMInput label={__('Email Footer', 'gemcrm')}>
          <Editor
            suffix="email-footer"
            value={values?.settings?.email?.footer}
            onChange={(value) =>
              setFieldValue('settings.email.footer', value)
            }
          />
        </GemCRMInput>
      </Flex>
    </>
  );
};

export default EmailSettings;
