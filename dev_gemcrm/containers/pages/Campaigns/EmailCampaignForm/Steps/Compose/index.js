import React, { useEffect, useState } from 'react';
import { Button, Span, Flex } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { useFormikContext } from 'formik';
import { primaryBtn } from '../../../../../../../assets/chakra';
import Editor from '@Components/Editor';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';
import { useDispatch, useSelector } from 'react-redux';
import { getTempleateById, updateTempleateById } from '@Redux/Slices/EmailTemplateSlice/EmailTemplateSlice';
import { fetchCampaignById, updateCampaign } from '@Redux/Slices/campaignsSlice/campaignsSlice';
import ImportEMailTemplateModal from '@Containers/pages/EmailTemplate/ImportEMailTemplateModal';

const Compose = () => {
  const { values, setFieldValue } = useFormikContext();
  const dispatch = useDispatch();

  const [templatedata, setTemplateData] = useState('');
  const [importTemplate, setImportTemplate] = useState(false);

  const { campaignTemplate: templateById, loading: updateLoading } = useSelector(state => state.emailTemplates);

  const openImportTemplate = () => setImportTemplate(true);
  const closeImportTemplate = () => setImportTemplate(false);

  useEffect(() => {
    if (!values?.template_id) return;
    dispatch(getTempleateById(values.template_id));
  }, [values?.template_id]);

  useEffect(() => {
    if (templateById?.content) {
      setTemplateData(values?.body);
    }
  }, [templateById]);

  const handleUpdate = () => {
    if (!values?.id) return;

    dispatch(
      updateTempleateById({
        id: values.template_id,
        content: templatedata,
      })
    ).then(() => {
      dispatch(updateCampaign({ id: values?.id, data: values }))
    })
    setFieldValue("body", templatedata);
  };

  const handleImportTemplate = (template) => {
    setTemplateData(template?.content?.rendered || '');
    // setFieldValue('body', template?.content || '');

    // setFieldValue('title', template?.title || '');
    // setFieldValue('slug', template?.slug || '');
    setFieldValue('subject', template?.subject || '');
    setFieldValue('pre_header', template?.pre_header || '');
    // setFieldValue('template_id', template?.id || '');

    if (values?.id) {
      dispatch(
        fetchCampaignById(values.id)
      );
    }
  };


  return (
    <>
      <HeadingTopbar
        label={__('Compose', 'gemcrm')}
        suffix="campaign-compose"
        rightContent={
          <Flex gap="8px">
            <Button {...primaryBtn} onClick={handleUpdate} loading={updateLoading} loadingText={__('Saving...')}>
              {__('Save', 'gemcrm')}
            </Button>

            <Button
              {...primaryBtn}
              display="flex"
              gap={1}
              alignItems="center"
              onClick={openImportTemplate}
            >
              <Span className="gemcrm-icon--file-text" />
              <Span>{__('Import Template', 'gemcrm')}</Span>
            </Button>
          </Flex>
        }
      />
      <GemCRMInput>
        <Editor suffix="body" value={templatedata} onChange={setTemplateData} />
      </GemCRMInput>

      {importTemplate && (
        <ImportEMailTemplateModal isOpen={importTemplate} onRequestClose={closeImportTemplate} onImport={handleImportTemplate} />
      )}
    </>
  );
};

export default Compose;
