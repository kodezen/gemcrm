import React, { useState } from 'react';
import { Button, Span } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import TopBar from '@Components/TopBar';
import { primaryBtn, } from '../../../../assets/chakra';
import { EmailSequenceModal } from './EmailSequenceModal';
import EmailSequenceTable from './EmailSequenceTable';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import UpgradePro from '@Components/UpgradPro';
import { is_pro_active } from '@Utils/helper';

const EmailSequence = () => {
  const [openListModal, setOpenListModal] = useState(false);
  const isOpen = () => {
    setOpenListModal(true);
  }
  const onRequestClose = () => {
    setOpenListModal(false);
  }

  return (
    <>
      <TopBar path={__('Email Sequence', 'gemcrm')} />

      {is_pro_active ? (
        <div className='gemcrm-page-content'>
          <HeadingTopbar
            label={__('Email Sequence', 'gemcrm')}
            rightContent={
              <Button
                {...primaryBtn}
                onClick={isOpen}
              >
                <Span className='gemcrm-icon--plus' fontSize='16px' />
                {__('Create Sequence', 'gemcrm')}
              </Button>
            }
          />

          <EmailSequenceTable />
          <EmailSequenceModal
            isOpen={openListModal}
            onRequestClose={onRequestClose}
          />

        </div>) : (
        <UpgradePro
          title={__('Email Sequence is a pro feature', 'gemcrm')}
          description={__('Run automated email sequences that keep your audience engaged consistently, without manual work.', 'gemcrm')}
          ButtonText={__('Get GemCRM Pro', 'gemcrm')}
        />
      )}
    </>
  );
};

export default EmailSequence;