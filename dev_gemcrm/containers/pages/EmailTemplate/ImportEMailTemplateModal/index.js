import React, { useEffect } from 'react';
import ReactModal from '@Components/Modal/ReactModal';
import { __ } from '@wordpress/i18n';
import { Box, Flex, Table, Button, Text } from '@chakra-ui/react';
import Search from '@Components/Search';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllCampaigns, fetchEmailTemplates } from '@Redux/Slices/EmailTemplateSlice/EmailTemplateSlice';

const ImportEMailTemplateModal = ({ isOpen, onRequestClose, onImport }) => {
  const dispatch = useDispatch();

  const { templates, loading } = useSelector((state) => state.emailTemplates);

  useEffect(() => {
    dispatch(fetchEmailTemplates());

  }, []);

  const handleImport = (template) => {
    if (onImport) {
      onImport(template);
    }

    onRequestClose();
  };

  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      title={__('Import Template', 'gemcrm')}
      isEnabledResizer={false}
      size="small"
      suffix="import-template"
    >
      <Flex flexDirection="column" gap={6}>
        <Flex justifyContent="flex-end">
          <Search />
        </Flex>

        <Box>
          <Box border="1px solid var(--gemcrm-border-color)">
            <Table.Root size="sm" variant="unstyled">
              <Table.Header>
                <Table.Row>
                  <Table.Cell
                    background="#F6F7F8"
                    paddingBlock={3}
                    borderLeftRadius="4px"
                    className="gemcrm-title"
                    width="80px"
                    textAlign="center"
                  >
                    {__('ID', 'gemcrm')}
                  </Table.Cell>

                  <Table.Cell
                    background="#F6F7F8"
                    paddingBlock={2}
                    className="gemcrm-title"
                  >
                    {__('Title', 'gemcrm')}
                  </Table.Cell>

                  <Table.Cell
                    background="#F6F7F8"
                    paddingBlock={2}
                    className="gemcrm-title"
                    width="120px"
                  >
                    {__('Actions', 'gemcrm')}
                  </Table.Cell>
                </Table.Row>
              </Table.Header>

              <Table.Body>
                {loading && (
                  <Table.Row>
                    <Table.Cell colSpan={3} textAlign="center" padding={6}>
                      {__('Loading...', 'gemcrm')}
                    </Table.Cell>
                  </Table.Row>
                )}

                {!loading && templates?.length === 0 && (
                  <Table.Row>
                    <Table.Cell colSpan={3} textAlign="center" padding={6}>
                      {__('No template found', 'gemcrm')}
                    </Table.Cell>
                  </Table.Row>
                )}

                {!loading &&
                  templates?.map((item) => (
                    <Table.Row key={item.id}>
                      <Table.Cell
                        background="#FFF"
                        borderBottom="1px solid var(--gemcrm-border-color)"
                        textAlign="center"
                      >
                        {item.id}
                      </Table.Cell>

                      <Table.Cell
                        background="#FFF"
                        borderBottom="1px solid var(--gemcrm-border-color)"
                        color="var(--gemcrm-primary-color)"
                      >
                        {item.title?.rendered}
                      </Table.Cell>

                      <Table.Cell
                        background="#FFF"
                        borderBottom="1px solid var(--gemcrm-border-color)"
                      >
                        <Button
                          size="sm"
                          background="#006BFF"
                          color="#FFF"
                          fontSize="12px"
                          onClick={() => handleImport(item)}
                        >
                          {__('Import', 'gemcrm')}
                        </Button>
                      </Table.Cell>
                    </Table.Row>
                  ))}
              </Table.Body>
            </Table.Root>
          </Box>
        </Box>
      </Flex>
    </ReactModal>
  );
};

export default ImportEMailTemplateModal;