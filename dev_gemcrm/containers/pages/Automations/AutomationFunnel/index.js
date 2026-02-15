import { Flex, Box, Text, Button, IconButton, SwitchRoot, SwitchControl, SwitchHiddenInput, SwitchLabel, Span } from '@chakra-ui/react';
import React, { useState } from 'react';
import { settingsContent } from '../../../../../assets/chakra';
import ZCRMLabel from '@Components/Chakra/Labels';
import { __ } from '@wordpress/i18n';
import FunnelSettingModal from './FunnelSettingModal';
import ListAppliedModal from './ListAppliedModal';
import AutoMationFlow from './automationflow';

const AutomationFunnel = () => {
  const [settingModal, setSettingModal] = useState(false);
  const [listAppliedModal, setListAppliedModal] = useState(false);

  const settingModalOpen = () => {
    setSettingModal(true);
  }

  const closeSettingModal = () => {
    setSettingModal(false);
  }

  const openListAppliedModal = () => {
    setListAppliedModal(true);
  }

  const closeListAppliedModal = () => {
    setListAppliedModal(false);
  }

  return (
    <>
      <Flex
        {...settingsContent}
        width='95%'
        // maxWidth='100%'
        background='#FFF'
        boxShadow='0 0 1px 0 rgba(20, 26, 36, 0.20), 0 1px 2px 0 rgba(20, 26, 36, 0.10)'
        min-hight='100vh'
        borderRadius='4px'
        minHeight='100vh'
      >
        <Flex
          borderBottom='1px solid rgba(20, 26, 36, 0.10)'
          justifyContent='space-between'
          alignItems='center'
          padding={4}
        >
          <Flex alignItems='center' gap={3}>
            <ZCRMLabel
              label={__(' Automation Funnel', 'gemcrm')}
              fontSize='20px'
              fontWeight='500'
            />
            <Box
              as='button'
              display='flex'
              alignItems='center'
              border='1px solid var(--gemcrm-primary-color)'
              color='var(--gemcrm-primary-color)'
              borderRadius='4px'
              padding='3px'
              gap={1}
              fontSize='12px'
              fontWeight='500'
            >
              {__('HELLO', 'gemcrm')}
              <Span className='gemcrm-icon--edit' color='#000' />
            </Box>
          </Flex>

          <Flex alignItems='center' gap='18px'>
            <Box>
              <SwitchRoot
                // onCheckedChange={(e) => {
                //   setFieldValue('enabled_login_limit', e.checked)
                // }}
                size='md'
                colorPalette='blue'
              // defaultChecked={settings?.data?.enabled_login_limit}
              >
                <SwitchHiddenInput
                // defaultChecked={settings?.data?.enabled_login_limit} 
                />
                <SwitchControl />
                <SwitchLabel
                  color={'var(--gemcrm-font-color)'}
                  _checked={{
                    color: 'var(--gemcrm-font-color)',
                  }}
                  lineHeight='20px'
                >
                  {__('Settings', 'gemcrm')}
                </SwitchLabel>
              </SwitchRoot>
            </Box>
            <IconButton
              variant='outline'
              onClick={settingModalOpen}
            >
              <Span className='gemcrm-icon--settings' />
            </IconButton>
          </Flex>
        </Flex>

        <AutoMationFlow />
      </Flex>

      {
        settingModal &&
        <FunnelSettingModal
          isOpen={settingModalOpen}
          onRequestClose={closeSettingModal}
        />
      }
      {
        listAppliedModal &&
        <ListAppliedModal
          isOpen={openListAppliedModal}
          onRequestClose={closeListAppliedModal}
        />
      }
    </>
  );
};

export default AutomationFunnel;