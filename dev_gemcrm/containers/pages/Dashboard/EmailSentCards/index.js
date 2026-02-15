import { Box, Button, Flex, Icon, Span, Text } from '@chakra-ui/react';
import React from 'react';
import { __ } from '@wordpress/i18n';

const EmailSentCards = ({unsubscribes}) => {
  const emails = [
    { id: 1, title: 'Email Sent', count: 20 },
    { id: 1, title: 'Open', count: 20 },
    { id: 1, title: 'Unsubscribe', count: unsubscribes.length },
  ]
  return (
    <Box
      width={{base: '100%',lg:'100%' ,xl:'50%'}}
      padding={6}
      background='#FFF'
      height='fit-content'
      borderRadius='4px'
      boxShadow=' 0 0 1px 0 rgba(20, 26, 36, 0.20), 0 1px 2px 0 rgba(20, 26, 36, 0.10)'
    >
      <Flex
        justifyContent='space-between'
        alignItems='center'
        borderBottom='1px solid var(--gemcrm-border-color)'
        paddingBlock={3}
      >
        <Text fontSize='16px' fontWeight='600'>
          {__('Email Sent', 'gemcrm')}
        </Text>
        {/* <Button
          variant='outline'
          size='sm'
          padding={1.5}
          background='#FFF'
          display='flex'
          alignItems='center'
        >
          <Span className='gemcrm-icon--calendar-days' />
          <Flex
            alignItems='center'
            gap={1} fontSize='10px'
            color='var(--gemcrm-text-color-black)'
          >
            <Text>
              {__('End Date', 'gemcrm')}
            </Text>
            <Box
              width='6px'
              background='var(--gemcrm-text-color-black)'
              height='2px'
            />
            <Text>
              {__('End Date', 'gemcrm')}
            </Text>
          </Flex>
        </Button> */}
      </Flex>
      <Flex gap={3} paddingTop={6}>
        {
          emails.map(item => {
            return (
              <Flex
                flexDirection='column'
                flex={1}
                gap={3}
                boxShadow='0 0 1px 0 rgba(20, 26, 36, 0.20), 0 1px 2px 0 rgba(20, 26, 36, 0.10)'
                padding={6}
                borderRadius='4px'
              >
                <Text fontSize='16px' fontWeight='600' margin={0}>
                  {item.title}
                </Text>
                <Text fontWeight='700' fontSize='24px' margin={0}>
                  {item.count}
                </Text>
              </Flex>
            )
          })
        }
      </Flex>
    </Box>
  );
};

export default EmailSentCards;