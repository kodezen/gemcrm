import React from 'react';
import { Button, Span } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import TopBar from '@Components/TopBar';
import { primaryBtn } from '../../../../assets/chakra';
import RecurringEmailTable from './RecurringEmailTable';
import { Link } from 'react-router-dom';
import {  is_pro_active, route_path } from '@Utils/helper';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import UpgradePro from '@Components/UpgradPro';

const RecurringEmail = () => {
  return (
    <>
      <TopBar path={__('Recurring Email Campaigns', 'gemcrm')} />

      {is_pro_active ? (
        <div className='gemcrm-page-content'>
          <HeadingTopbar
            label={__('Recurring Email Campaigns', 'gemcrm')}
            rightContent={
              <Link
                to={`${route_path}admin.php?page=gemcrm-campaigns&path=rcmg&action=new`}
              >
                <Button {...primaryBtn} marginRight='8px'>
                  <Span className='gemcrm-icon--plus' fontSize='16px' />
                  {__('Create New Recurring Campaign', 'gemcrm')}
                </Button>
              </Link>
            }
          />

          <RecurringEmailTable />
        </div>) : (
        <UpgradePro
          title={__('Recurring Campaigns is a pro feature', 'gemcrm')}
          description={__('Run automated recurring campaigns that keep your audience engaged consistently, without manual work.', 'gemcrm')}
          ButtonText={__('Get GemCRM Pro', 'gemcrm')}
        />
      )

      }

    </>
  );
};

export default RecurringEmail;
