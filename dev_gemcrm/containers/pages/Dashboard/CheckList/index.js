import React from 'react';
import { Checkbox, Flex, Progress, Text } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { admin_url } from '@Utils/helper';

const CheckList = ({ total = {} }) => {
  const checklist = [
    {
      key: 'lists',
      title: __('Create a List', 'gemcrm'),
      link: '/admin.php?page=gemcrm-contacts&path=lists'
    },
    {
      key: 'contacts',
      title: __('Create or Import Contacts', 'gemcrm'),
      link: '/admin.php?page=gemcrm-contacts'
    },
    {
      key: 'campaigns',
      title: __('Create a Campaign', 'gemcrm'),
      link: '/admin.php?page=gemcrm-campaigns'
    },
    {
      key: 'tags',
      title: __('Create a Tag', 'gemcrm'),
      link: '/admin.php?page=gemcrm-contacts&path=tags'
    }
  ];

  const completedCount = checklist.filter(
    item => (total[item.key] || 0) > 0
  ).length;

  const progressPercent = (completedCount / checklist.length) * 100;

  const handleClick = (item) => {
    if ((total[item.key] || 0) === 0) {
      window.location.href = admin_url + item.link;
    }
  };

  return (
    <Flex
      flexDirection='column'
      width={{ base: '100%', lg: '30%', xl: '25%' }}
      background='#FFF'
      boxShadow="var(--gemcrm-shadow)"
      borderRadius='4px'
      padding={6}
    >
      <Text fontSize="16px" fontWeight='600' lineHeight="24px" borderBottom='1px solid var(--gemcrm-border-color)' m="0 0 16px 0" pb={4}>
        {__('Onboarding Checklist', 'gemcrm')}
      </Text>

      <Progress.Root value={progressPercent} max={100} colorPalette="blue" borderRadius="md">
        <Progress.Track>
          <Progress.Range />
        </Progress.Track>
      </Progress.Root>

      <Flex flexDirection='column' gap={4} mt={4}>
        {checklist.map(item => {
          const isCompleted = (total[item.key] || 0) > 0;

          return (
            <Flex
              key={item.key}
              alignItems="center"
              gap={4}
              cursor={isCompleted ? 'default' : 'pointer'}
              onClick={() => handleClick(item)}
            >
              <Checkbox.Root
                checked={isCompleted}
                readOnly
                colorPalette='blue'
                size='sm'
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control borderRadius='100%' />
              </Checkbox.Root>

              <Text opacity={isCompleted ? "1" : "0.5"} color="var(--gemcrm-font-color)" margin={0} fontSize="14px" fontWeight="400" lineHeight="20px">
                {item.title}
              </Text>
            </Flex>
          );
        })}
      </Flex>
    </Flex>
  );
};

export default CheckList;
