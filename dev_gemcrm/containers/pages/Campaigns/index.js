import React, { useState } from 'react';
import { Button, Span } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import TopBar from '@Components/TopBar';
import { primaryBtn } from '../../../../assets/chakra';
import EmailCampaignTable from './EmailCampaignTable';
import { useNavigate } from 'react-router-dom';
import { route_path } from '@Utils/helper';
import { createCampaign, deleteCampaign } from '@Redux/Slices/campaignsSlice/campaignsSlice';
import { useDispatch } from 'react-redux';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import CreateModal from './EmailCampaignForm/Steps/CreateModal';

const Campaigns = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate()
  const [campaignModal, setCampaignModal] = useState();

  const deleteHandler = (ID) => {
    dispatch(deleteCampaign(ID));
  };

  const close = () => {
    setCampaignModal(false)
  }

  const createHandler = (values) => {
    dispatch(createCampaign(values)).then((res) => {
      setCampaignModal(false);
      window.location.href = `${route_path}admin.php?page=gemcrm-campaigns&action=edit&id=${res.payload.id}`;
    });
  };


  return (
    <>
      <TopBar path={__('All campaigns', 'gemcrm')} />

      <div className='gemcrm-page-content'>
        <HeadingTopbar
          label={__('All campaigns', 'gemcrm')}
          rightContent={
            <Button
              onClick={() =>
                // navigate(`${route_path}admin.php?page=gemcrm-campaigns&action=new`)
                setCampaignModal(true)
              }
              {...primaryBtn}
            >
              <Span className='gemcrm-icon--plus' fontSize='16px' />
              {__('Create New Campaign', 'gemcrm')}
            </Button>
          }
        />

        <EmailCampaignTable deleteHandler={deleteHandler} />
      </div>
      {campaignModal && (
        <CreateModal
          open={campaignModal}
          onRequestClose={close}
          onSubmit={createHandler}
        />
      )}

    </>
  );
};

export default Campaigns;
