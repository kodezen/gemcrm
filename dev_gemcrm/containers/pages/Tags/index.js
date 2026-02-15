import React, { useState } from 'react';
import TopBar from '@Components/TopBar';
import { __ } from '@wordpress/i18n';
import { Button,  Span } from '@chakra-ui/react';
import { primaryBtn,  } from '../../../../assets/chakra';
import TagTable from './TagTable';
import TagsModal from './TagsModal';
import { deleteTag } from '@Redux/Slices/TagsSlice/TagsSlice';
import { useDispatch } from 'react-redux';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';

const Tags = () => {
  const [openTagsModal, setOpenTagsModal] = useState();
  const dispatch = useDispatch();

  const opeModal = () => {
    setOpenTagsModal(true);
  }

  const onRequestClose = () => {
    setOpenTagsModal(false);
  }

  const deleteHandler = (ID) => {
    dispatch(deleteTag(ID));
  };
  return (
    <>
      <TopBar path={__('Tags', 'gemcrm')} />

      <div className='gemcrm-page-content'>
        <HeadingTopbar
          label={__('Tags', 'gemcrm')}
          rightContent={
            <Button
              {...primaryBtn}
              onClick={opeModal}
            >
              <Span className='gemcrm-icon--plus' fontSize='16px' />
              {__('Add Tags', 'gemcrm')}
            </Button>
          }
        />

        <TagTable deleteHandler={deleteHandler} />
      </div>

      {openTagsModal &&
        <TagsModal
          isOpen={opeModal}
          onRequestClose={onRequestClose}
        />}
    </>
  );
};

export default Tags;
