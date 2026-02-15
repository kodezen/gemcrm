import React from 'react';
import { Button, Span } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import TopBar from '@Components/TopBar';
import { primaryBtn, } from '../../../../assets/chakra';
import EmailTemplateTable from './EmailTemplateTable';
import { useNavigate } from 'react-router-dom';
import { route_path } from '@Utils/helper';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';

const EmailTemplate = () => {
  const navigate = useNavigate();
  return (
    <>
      <TopBar path={__('Email Templates', 'gemcrm')} />

      <div className='gemcrm-page-content'>
        <HeadingTopbar
          label={__('Email Templates', 'gemcrm')}
          rightContent={
            <Button
              {...primaryBtn}
              onClick={() =>
                navigate(
                  `${route_path}admin.php?page=gemcrm-campaigns&path=email-templates&action=new`
                )
              }
            >
              <Span className='gemcrm-icon--plus' fontSize='16px' />
              {__('Create New Template', 'gemcrm')}
            </Button>
          }
        />

        <EmailTemplateTable />
      </div>
    </>
  );
};

export default EmailTemplate;
