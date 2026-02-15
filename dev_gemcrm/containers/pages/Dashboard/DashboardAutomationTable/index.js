import { Badge, Box, Button, Flex, Span, Table, Text } from '@chakra-ui/react';
import React from 'react';
import { __ } from '@wordpress/i18n';

const DashboardAutomationTable = () => {
  const items = [
    { id: 1, name: "Early Bard Offer", entered: 20, processing: 99, completed: 10 },
    { id: 2, name: "Black Friday Deal", entered: 10, processing: 49.99, completed: 20 },
    { id: 3, name: "New Year Sale", entered: 5, processing: 15, completed: 30 },
  ]
  return (
    <Box
      width={{base: '100%',lg:'100%' ,xl:'50%'}}
      height={{base:'300px' , lg: ''}}
      background='#FFF'
      padding={6}
      borderRadius='4px'
      boxShadow='0 0 1px 0 rgba(20, 26, 36, 0.20), 0 1px 2px 0 rgba(20, 26, 36, 0.10)'
    >
      <Table.Root size="sm">
        <Table.Header>
          <Table.Cell colSpan={4} paddingBlock={3} borderBottom='1px solid var(--gemcrm-border-color)'
          >
            <Flex
              width='100%'
              alignItems='center'
              // justifyContent='space-between'
              paddingBlock={2}
              gap={1}
            >
              <Text className='gemcrm-title' fontWeight='600'>
                {__('Recent Automation Performance', 'gemcrm')}
              </Text>
               <Badge size='xs' colorPalette='green'>{__('COMING SOON')}</Badge>
              {/* <Button
                size="xs"
                variant="plain"
                background="#EDEFFF"
                fontSize="12px"
                fontWeight="500"
                color="var(--gemcrm-primary-color)"
                display='flex'
                alignItems='center'
              >
                <Text margin={0}>{__('All Times', 'gemcrm')}</Text>
                <Span className='gemcrm-icon--chevron-down' fontSize='16px' />
              </Button> */}
            </Flex>
          </Table.Cell>
        </Table.Header>
        <Table.Header><Table.Cell colSpan={4} paddingBlock={3} border='none' /></Table.Header>
        {/* <Table.Header>
          <Table.Row background='#F6F7F8'>
            <Table.Cell paddingBlock={4} border='none' className='gemcrm-title'>{__('Name', 'gemcrm')}</Table.Cell>
            <Table.Cell paddingBlock={4} border='none' className='gemcrm-title'>{__('Entered', 'gemcrm')}</Table.Cell>
            <Table.Cell paddingBlock={4} border='none' className='gemcrm-title'>{__('Processing', 'gemcrm')}</Table.Cell>
            <Table.Cell paddingBlock={4} border='none' className='gemcrm-title'>{__('Completed', 'gemcrm')}</Table.Cell>
          </Table.Row>
        </Table.Header> */}
        {/* <Table.Body>
          {items.map((item, index) => (
            <Table.Row key={item.id}>
              <Table.Cell
                color='var(--gemcrm-primary-color)'
                borderBottom='none'
                paddingBlock={4}
                borderTop={index === 0 ? 'none' : '1px solid var(--gemcrm-border-color)'}
              >
                {item.name}
              </Table.Cell>
              <Table.Cell
                borderTop={index === 0 ? 'none' : '1px solid var(--gemcrm-border-color)'}
                borderBottom='none'
                paddingBlock={4}
              >
                {item.entered}
              </Table.Cell>
              <Table.Cell
                borderTop={index === 0 ? 'none' : '1px solid var(--gemcrm-border-color)'}
                borderBottom='none'
                paddingBlock={4}
              >
                {item.processing}
              </Table.Cell>
              <Table.Cell
                borderTop={index === 0 ? 'none' : '1px solid var(--gemcrm-border-color)'}
                borderBottom='none'
                paddingBlock={4}
              >
                {item.completed}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body> */}
      </Table.Root>
    </Box>
  );
};

export default DashboardAutomationTable;