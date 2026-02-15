import React from 'react';
import { Button, Span } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import ListsTable from './ListsTable';
import { useState } from 'react';
import ListModal from './ListModal';
import TopBar from '@Components/TopBar';
import { primaryBtn } from '../../../../assets/chakra';
import { useDispatch } from 'react-redux';
import { deleteList } from '@Redux/Slices/ListsSlice/ListsSlice';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';

const Lists = () => {
  const [openListModal, setOpenListModal] = useState(false);
  const dispatch = useDispatch();
  const isOpen = () => {
    setOpenListModal(true);
  }
  const onRequestClose = () => {
    setOpenListModal(false);
  }

  const deleteHandler = (ID) => {
    dispatch(deleteList(ID));
  };

  return (
    <>
      <TopBar path={__('Lists', 'gemcrm')} />

      <div className='gemcrm-page-content'>
        <HeadingTopbar
          label={__('Lists', 'gemcrm')}
          rightContent={
            <Button
              {...primaryBtn}
              onClick={isOpen}
            >
              <Span className='gemcrm-icon--plus' fontSize='16px' />
              {__('Create List', 'gemcrm')}
            </Button>
          }
        />

        <ListsTable
          deleteHandler={deleteHandler}
        />
      </div>

      {openListModal && (
        <ListModal
          isOpen={isOpen}
          onRequestClose={onRequestClose}

        />
      )}
    </>
  );
};

export default Lists;
