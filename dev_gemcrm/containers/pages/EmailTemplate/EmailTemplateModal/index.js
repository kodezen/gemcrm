import { Flex, Button } from '@chakra-ui/react';
import TopBar from '@Components/TopBar';
import React, { useEffect, useState } from 'react';
import { settingsContent } from '../../../../../assets/chakra';
import SubTopBar from '@Components/SubTopBar';
import TemplateFormInner from './TemplateFormInner';
import { Form, Formik } from 'formik';
import { __ } from '@wordpress/i18n';
import { createEmailTemplate, fetchEmailTemplateById, updateEmailTemplate } from '@Redux/Slices/EmailTemplateSlice/EmailTemplateSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useQuery } from '@Utils/helper';
import { emailTemplateDefaultValues } from './helper';

const EmailTemplateModal = () => {

  const query = useQuery();
  const templateId = query.get('id');
  const dispatch = useDispatch();
  const { single: templateData, loading } = useSelector((state) => state.emailTemplates);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (templateId) {
      dispatch(fetchEmailTemplateById(templateId));
    }
  }, [templateId]);

  const onSubmitHandler = (values, { setSubmitting }) => {
    setIsLoading(true)

    const action = templateId
      ? updateEmailTemplate({ id: templateId, data: values })
      : createEmailTemplate(values);

    dispatch(action).finally(() => {
      setIsLoading(false);
      setSubmitting(false);
    });
  };


  return (
    <>
      <Flex flexDirection='column' gap={6}>
        <TopBar />
        <Flex
          {...settingsContent}
          maxWidth='100%'
          flexDirection='column'
          width={{ base: '98%', lg: '98%', xl: '85%' }}
          mx='auto'
          height='100%'
          background="#FFF"
          boxShadow="0 0 1px 0 rgba(20, 26, 36, 0.20), 0 1px 2px 0 rgba(20, 26, 36, 0.10)"
          padding={6}
          borderRadius='4px'
        >
          <Formik
            enableReinitialize
            initialValues={emailTemplateDefaultValues(templateData)}
            onSubmit={onSubmitHandler}
          >
            {({ resetForm }) => {
              useEffect(() => {
                if (!templateId) {
                  resetForm({ values: emailTemplateDefaultValues(null) });
                }
              }, [templateId]);

              return (
                <Form>
                  <TemplateFormInner />

                  <Flex
                    justifyContent='flex-end'
                    borderTop='1px solid var(--gemcrm-border-color)'
                    paddingTop={6}
                  >
                    <Button
                      background='#006BFF'
                      color='#FFF'
                      variant='plain'
                      type='submit'
                      isLoading={isLoading}
                    >
                      {templateId ? __('Update Template') : __('Create Template')}
                    </Button>
                  </Flex>
                </Form>
              );
            }}
          </Formik>
        </Flex>
      </Flex>
    </>
  );
};

export default EmailTemplateModal;