import React, { useEffect, useMemo, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Box, Button, Flex, Select, Span, SwitchControl, SwitchLabel, SwitchRoot, Table, Text, SwitchHiddenInput } from '@chakra-ui/react';
import ListTable from '@Components/ListTable';
import OptionMenu from '@Components/OptionMenu';
import Search from '@Components/Search';
// import { useFormikContext } from 'formik';
import { primaryBtn } from '../../../../../assets/chakra';
import StatusOptions from '@Components/StatusOptions';



const statusArray = [
  {
    label: __('All', 'gemcrm'),
    value: 'all',
  },
  {
    label: __('Publish', 'gemcrm'),
    value: 'publish',
  },
  {
    label: __('Draft', 'gemcrm'),
    value: 'draft',
  },
  {
    label: __('Pending', 'gemcrm'),
    value: 'pending',
  },
  {
    label: __('Trash', 'gemcrm'),
    value: 'trash',
  },
]


const AutomationTable = () => {
  const [selectedList, setSelectedList] = useState('');

  const lists = [
    { value: 'product_launch_wishlist', label: 'Product Launch Wishlist' },
    { value: 'black_friday_early_access', label: 'Black Friday Early Access' },
    { value: 'newsletter_subscribers', label: 'Newsletter Subscribers' },
  ];
  const tags = [
    { value: 'tag_1', label: 'Tag-1' },
    { value: 'tag_2', label: 'Tag-2' },
    { value: 'tag_3', label: 'Tag-3' },
  ];
  const statuses = [
    { value: 'status_1', label: 'Status-1' },
    { value: 'status_4', label: 'Status-2' },
    { value: 'status_3', label: 'Status-3' },
  ];

  const selectItems = [
    { title: 'Filter By Lists', option: lists },
    { title: 'Filter By Tags', option: tags },
    { title: 'Filter By Status', option: statuses },
  ]

  const status = 'publish';
  return (
    <Box padding={6} background='#FFF' boxShadow='0 0 1px 0 rgba(20, 26, 36, 0.20), 0 1px 2px 0 rgba(20, 26, 36, 0.10)'
      borderRadius='4px'>
      <Table.Root size="sm" variant='unstyled'>
        <Table.Header>
          <Table.Row >
            <Table.Cell colSpan={7}>
              <Flex borderBottom='1px solid var(--gemcrm-border-color)'
                paddingBottom={4} marginBottom={4} justifyContent='flex-end'>
                <Flex flex={1} justifyContent='flex-end' alignItems='center' gap={2}>
                  <Box>
                    <Search


                    />
                  </Box>
                  {/* Select Field */}
                  <Button variant='outline'>
                    Filter by Labels
                  </Button>
                  <Button variant='outline'>
                    {__('Manage Labels', 'gemcrm')}
                  </Button>
                  <Button variant='outline'>
                    <Span className='gemcrm-icon--activity' />
                    {__('Activities', 'gemcrm')}
                  </Button>
                  <Box border='1px solid var(--gemcrm-border-color)' padding='8px' borderRadius='4px'>
                    <Span className='gemcrm-icon--columns' />
                  </Box>
                  <Button {...primaryBtn}>{__('Import', 'gemcrm')}</Button>
                </Flex>
              </Flex>
            </Table.Cell>

          </Table.Row>
        </Table.Header>
        <Table.Header>
          <Table.Row>
            <Table.Cell
              background='#F6F7F8'
              paddingBlock={3}
              borderLeftRadius='4px'
              className='gemcrm-title'
            >	ID
            </Table.Cell>
            <Table.Cell
              border='none'
              background='#F6F7F8'
              paddingBlock={2}
              className='gemcrm-title'
            >
              Title
            </Table.Cell>
            <Table.Cell
              background='#F6F7F8'
              border='none'
              paddingBlock={2}
              className='gemcrm-title'
            >
              Trigger
            </Table.Cell>
            <Table.Cell
              background='#F6F7F8'
              border='none'
              paddingBlock={2}
              className='gemcrm-title'
            >
              Starts
            </Table.Cell>
            <Table.Cell
              background='#F6F7F8'
              border='none'
              paddingBlock={2}
              className='gemcrm-title'
            >
              Pause/Run
            </Table.Cell>
            <Table.Cell
              background='#F6F7F8'
              border='none'
              paddingBlock={2}
              className='gemcrm-title'
            >
              Status
            </Table.Cell>
            <Table.Cell
              background='#F6F7F8'
              border='none'
              paddingBlock={2}
              borderRightRadius='4px'
              className='gemcrm-title'
            >
              Action
            </Table.Cell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell background='#FFF'
              borderBottom='1px solid var(--gemcrm-border-color)'
              paddingBlock={6}>
              #1
            </Table.Cell>
            <Table.Cell
              background='#FFF'
              borderBottom='1px solid var(--gemcrm-border-color)'
              color='var(--gemcrm-primary-color)'
            >
              New User Sign Up
            </Table.Cell>
            <Table.Cell
              background='#FFF'
              borderBottom='1px solid var(--gemcrm-border-color)'>
              New User Sign Up
            </Table.Cell>
            <Table.Cell background='#FFF'
              borderBottom='1px solid var(--gemcrm-border-color)'>
              236
            </Table.Cell>
            <Table.Cell background='#FFF'
              borderBottom='1px solid var(--gemcrm-border-color)'>
              <SwitchRoot
                // onCheckedChange={(e) => {
                //     setFieldValue('enabled_login_limit', e.checked)
                // }}
                size='md'
                colorPalette='blue'
                className='role-switch'
              // defaultChecked={settings?.data?.enabled_login_limit}
              >
                <SwitchHiddenInput
                // defaultChecked={settings?.data?.enabled_login_limit} 
                />
                <SwitchControl />
              </SwitchRoot>
            </Table.Cell>
            <Table.Cell background='#FFF'
              borderBottom='1px solid var(--gemcrm-border-color)'>
              <Box>
                <StatusOptions
                  value={status}
                  options={{ items: statusArray }}
                  // onChangeHandler={(newStatus) => {
                  //   handleStatusChange(studentDetails, newStatus);
                  // }}
                  suffix="automation-dropdown"
                />
              </Box>
            </Table.Cell>
            <Table.Cell background='#FFF'
              borderBottom='1px solid var(--gemcrm-border-color)'>
              <OptionMenu
                options={[
                  {
                    type: 'button',
                    label: __('Edit', 'gemcrm'),
                    icon: (
                      <Span className="gemcrm-icon gemcrm-icon--edit" color='#000' />
                    ),
                    // onClick: () => {
                    // 	navigate(
                    // 		`${ route_path }${ route_path }admin.php?page=gemcrm-question&path=category&id=${ row.id }`
                    // 	);
                    // },
                  },
                  {
                    type: 'button',
                    label: __('Delete', 'gemcrm'),
                    icon: (
                      <Span className="gemcrm-icon gemcrm-icon--trash-two" />
                    ),
                    // onClick: () => categoryDeleteHandler( row ),
                  },
                ]}
              />
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
    </Box>
  );
};

export default AutomationTable;