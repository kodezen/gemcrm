import { Box, Button, Flex, Icon, Span } from '@chakra-ui/react';
import React, { useState } from 'react';
// import SubTopBar from '../../Components/SubTopBar';
import { __ } from '@wordpress/i18n';
import ContactTopCards from './ContactTopCards';
import ContactTable from './ContactTable';
import ContactModal from './ContactModal';
import SubTopBar from '@Components/SubTopBar';
import TopBar from '@Components/TopBar';
import { primaryBtn, settingsContent } from '../../../../assets/chakra'
import { deleteContact } from '@Redux/Slices/contactSlice/contactSlice';
import { useDispatch } from 'react-redux';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';

const Contacts = () => {
  const [openContactModal, setOpenContactModal] = useState(false);
  const [editCompanyData, setEditCompanyData] = useState(false);
  const dispatch = useDispatch();

  const contactFormOpenHandler = (params = null) => {
    if (params) {
      setEditCompanyData(params);
    }
    setOpenContactModal(true);
  };

  const openModal = () => {
    setEditCompanyData(false);
    setOpenContactModal(true);
  }
  const onRequestClose = () => {
    setOpenContactModal(false)
    setEditCompanyData(false);
  }

  const deleteHandler = (ID) => {
    dispatch(deleteContact(ID));
  };
  return (
    <>
      <TopBar path={__('Contacts', 'gemcrm')} />

      <div className='gemcrm-page-content'>
        <HeadingTopbar
          label={__('Contacts', 'gemcrm')}
          rightContent={
            <Button
              {...primaryBtn}
              onClick={openModal}
            >
              <Span className='gemcrm-icon--plus' fontSize='16px' />
              {__('Add New Contact', 'gemcrm')}
            </Button>
          }
        />

        <ContactTopCards />

        <ContactTable
          contactFormOpenHandler={contactFormOpenHandler}
          deleteHandler={deleteHandler}
        />

        {openContactModal && editCompanyData !== undefined &&
          <ContactModal
            onRequestClose={onRequestClose}
            isOpen={openContactModal}
            formData={editCompanyData}
          />
        }
      </div>
    </>
  );
};

export default Contacts;
