import React from 'react';
import { __ } from '@wordpress/i18n';
import {
  Box,
  Flex,
  Text,
  // Divider,
} from '@chakra-ui/react';

const Row = ({ label, value }) => {
  return (
    <Flex gap="12px" fontSize="14px">
      <Text fontSize={'16px'} fontWeight={'500'} minW="140px" m={'0'}>
        {label}
      </Text>
      <Text fontSize={'16px'} fontWeight={'400'} m={'0'}>:</Text>
      <Text fontSize={'16px'} fontWeight={'400'} m={'0'}>
        {value || '--'}
      </Text>
    </Flex>
  );
};

const CampaignDetails = ({ data }) => {
  if (!data) return null;
  const {
    title,
    subject,
    scheduled_at,
    creator,
    total_contacts,
    body_rendered,
    body,
  } = data;

  return (
    <Box width="100%" display={'flex'} gap={'24px'} flexDirection={'column'} >

      <Flex direction="column" gap="8px">

        <Row label={__('Title', 'gemcrm')} value={title} />

        <Row
          label={__('Scheduled on', 'gemcrm')}
          value={scheduled_at}
        />

        <Row
          label={__('Subject', 'gemcrm')}
          value={subject}
        />

        <Row
          label={__('Total Recipients', 'gemcrm')}
          value={total_contacts}
        />

        <Row
          label={__('Sent By', 'gemcrm')}
          value={`${creator?.name} (${creator?.email})`}
        />

      </Flex>

      <Box
        border="1px dashed #CBD5E0"
        borderRadius="6px"
        padding="24px"
        minHeight="300px"
        background="#F8F9FA"
      >
        <Box
          background="#FFF"
          border="1px solid #E2E8F0"
          borderRadius="6px"
          padding="16px"
          minHeight="80px"
          fontSize="14px"
          color="gray.700"
          dangerouslySetInnerHTML={{
            __html: body_rendered || body || __('No content', 'gemcrm'),
          }}
        >
        </Box>
      </Box>

    </Box>
  );
};

export default CampaignDetails;