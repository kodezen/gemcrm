import React, { useEffect } from 'react';
// import SubTopBar from '../../Components/SubTopBar';
import { Button, Flex, Icon, Span } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import CompanyTable from './CompanyTable';
import { useState } from 'react';
import CompanyModal from './CompanyModal';
import SubTopBar from '@Components/SubTopBar';
import TopBar from '@Components/TopBar';
import { primaryBtn, settingsContent } from '../../../../assets/chakra';
import { useDispatch } from 'react-redux';
import { deleteCompany, fetchCompanies } from '@Redux/Slices/CompaniesSlice/CompaniesSlice';

const Companies = () => {
  const [openModal, setOpenModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const dispatch = useDispatch();

  //FOpen modal for Add
  const openAddModal = () => {
    setSelectedCompany(null);
    setOpenModal(true);
  };

  //Open modal for Edit
  const openEditModal = (company) => {
    setSelectedCompany(company);
    setOpenModal(true);
  };

  // Close modal
  const closeModal = () => {
    setSelectedCompany(null);
    setOpenModal(false);
  };

  useEffect(() => {
    dispatch(fetchCompanies())

  }, [])

  const deleteHandler = (ID) => {
    dispatch(deleteCompany(ID));
  };

  return (
    <>
      <TopBar />
      <Flex
        {...settingsContent}
        maxWidth='100%'
        flexDirection='column'
        width={{base: '98%' , lg:'98%' , xl: '85%'}}
        mx='auto'
        height='100%'
        gap={6}
      >
        <SubTopBar
          borderBottom
          title={__('Company', 'gemcrm')}
          rightContent={
            <Button
              {...primaryBtn}
              onClick={openAddModal}
            >
              <Span className='gemcrm-icon--plus' fontSize='16px' />
              {__('Add Company', 'gemcrm')}
            </Button>
          }
        />
        <Flex 
         flexDir='column' gap={6}>
          <CompanyTable
            deleteHandler={deleteHandler}
            onEdit={openEditModal}
          />
        </Flex>

        {openModal && (
          <CompanyModal
            isOpen={true}
            onRequestClose={closeModal}
            initialValues={selectedCompany}
          />
        )}
      </Flex>
    </>
  );
};

export default Companies;