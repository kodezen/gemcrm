import React, { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';
import Preloader from '@Components/Loader/Preloader';
import { AddSubscriber } from './addSubscriber';
import { Flex } from '@chakra-ui/react';
import SubTopBar from '@Components/SubTopBar';
import TopBar from '@Components/TopBar';

export const Subscribers = ({ id }) => {

  return (
    <React.Fragment>
      <Flex
        bg={'var(--gemcrm-background)'}
        // padding={'36px 24px'}
        pt={'0'}
        borderRadius={'4px'}
        gap={'20px'}
        flexDirection={'column'}
      >
        <TopBar
          borderBottom
          title={__('Email Sequences', 'gemcrm')}
          titleSize='20px'
          titleWeight='500'
          titleColor='#141A24'
        // rightContent={
        //   <Flex gap={'8px'}>
        //     <Button
        //       color={'#141A24'}
        //       // onClick={isOpen}
        //       display='flex'
        //       alignItems='center'
        //       onClick={() => {
        //         window.location.href = `${admin_url}/admin.php?page=gemcrm-campaigns&path=email-sequences&sub=subscriber&sequence_id=${id}`;

        //       }}
        //       bg={'transparent'}
        //       border={'1px solid var(--gemcrm-border-color)'}
        //     >
        //       <Span className='gemcrm-icon gemcrm-icon--plus' fontSize='18px' />
        //       <Span>{__('View Subscribers', 'gemcrm')}</Span>
        //     </Button>
        //   </Flex>
        // }
        />
        <Flex className='gemcrm-page-content'>
          <AddSubscriber id={id} />
        </Flex>
      </Flex>
    </React.Fragment>
  );
};
