import React, { useState } from 'react';
import { Box, Button, Flex, Image, Span, Text } from '@chakra-ui/react';
import TopBar from '@Components/TopBar';
import { primaryBtn, secondaryBtn, } from '../../../../assets/chakra';
import { __ } from '@wordpress/i18n';

import AutomationModal from './AutomationModal';
import AutomationTable from './AutomationTable';
import CustomTableMessage from '@Components/ListTable/CustomTableMessage';
import { admin_url, plugin_root_url } from '@Utils/helper';
import { Link } from 'react-router-dom';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';

const Automations = () => {
  const [openAutomationModal, setOpenAutomationModal] = useState(false);

  const isOpen = () => {
    setOpenAutomationModal(true);
  }
  const onRequestClose = () => {
    setOpenAutomationModal(false)
  }
  return (
    <>
      <TopBar path={__('Automation Funnel', 'gemcrm')} />

      <div className='gemcrm-page-content'>
        <HeadingTopbar
          label={__('Automation Funnel', 'gemcrm')}
        // rightContent={
        //   <Button
        //     {...primaryBtn}
        //     onClick={isOpen}
        //     display='flex'
        //     alignItems='center'
        //   >
        //     <Span className='gemcrm-icon--plus' fontSize='16px' />
        //     <Span>{__('New Autonation', 'gemcrm')}</Span>
        //   </Button>
        // }
        />

        {/* <AutomationTable /> */}

        <Box className='gemcrm-inner-page-content' position="relative">
          <Image src={`${plugin_root_url}/assets/images/comingSoon.svg`} />

          <Flex flexDirection="column" alignItems="center" textAlign="center" w={'60%'} justifyContent={'flex-start'} position="absolute" top="24px" left="50%" transform="translate(-50%, 0%)">
            <Text fontSize="36px" fontWeight="500" lineHeight="44px" color="var(--gemcrm-text-secondary)" margin={'0 0 12px 0'}>
              {__('Automation Funnels — Available 26 February 2026', 'gemcrm')}
            </Text>
            <Span fontSize="16px" fontWeight="400" lineHeight="24px" margin={'0'}>
              {__('This feature is still in development and will be released on 26 February. Once available, you’ll be able to build automated workflows with triggers, actions, and conditions to run emails, update contacts, and automate tasks inside GemCRM — all with just a few clicks.', 'gemcrm')}
            </Span>
            <Flex gap={2} mt="20px">
              <Link to={`${admin_url}admin.php?page=gemcrm`}>
                <Button
                  {...secondaryBtn}
                  border={'1px solid var(--gemcrm-border-color)'}
                >
                  {__('Go to Dashboard', 'gemcrm')}
                </Button>

              </Link>
              <Button
                {...primaryBtn}
                href={'https://gemcrm.net/'}
                target="_blank"
                rel="noopener noreferrer"
                color={'#fff'}
                _hover={{
                  color: '#fff',
                }}
                _selected={{
                  color: '#fff',
                  borderColor: 'none',
                }}
                _focus={{
                  outline: 'none'
                }}
                as={'a'}
              >
                {__('Visit GemCRM Website', 'gemcrm')}
              </Button>
            </Flex>
          </Flex>
        </Box>
      </div>

      {openAutomationModal &&
        <AutomationModal
          onRequestClose={onRequestClose}
          isOpen={openAutomationModal}
        />
      }
    </>
  );
};

export default Automations;
