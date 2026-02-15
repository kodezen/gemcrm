import React, { useState } from 'react';
import { Box, Flex, Separator, Span, Text } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { Link } from 'react-router-dom';
import ImportMedia from '@Components/ImportMedia';
import CountCard from '@Components/Cards/CountCard';

import '../styles.scss';
import { fetchContacts } from '@Redux/Slices/contactSlice/contactSlice';

const DashboardTopCards = ({ total }) => {
  const [importContactModalOpen, setImportContactModalOpen] = useState(false);

  const cards = [
    {
      count: total.contacts,
      title: __('Contacts', 'gemcrm'),
      icon: <Span className='gemcrm-icon--contact' fontSize='20px' color="var(--gemcrm-primary-color)" />,
      import_contact: { text: __('Import Contact', 'gemcrm') },
      link: `wp-admin/admin.php?page=gemcrm-contacts`
    },
    {
      count: total.campaigns,
      title: __('Campaigns', 'gemcrm'),
      icon: <Span className='gemcrm-icon--mail-check-1' fontSize='20px' color="var(--gemcrm-primary-color)" />,
      link: 'wp-admin/admin.php?page=gemcrm-campaigns'
    },
    {
      count: total.email_sequences,
      title: __('Email Sequences', 'gemcrm'),
      icon: <Span className='gemcrm-icon--mail' fontSize='20px' color="var(--gemcrm-primary-color)" />,
      link: 'wp-admin/admin.php?page=gemcrm-campaigns&path=email-sequences'
    },
    {
      count: total.lists,
      title: __('Lists', 'gemcrm'),
      icon: <Span className='gemcrm-icon--list' fontSize='20px' color="var(--gemcrm-primary-color)" />,
      link: 'wp-admin/admin.php?page=gemcrm-contacts&path=lists'
    },
    {
      count: total.tags,
      title: __('Tags', 'gemcrm'),
      icon: <Span className='gemcrm-icon--tag' fontSize='20px' color="var(--gemcrm-primary-color)" />,
      link: 'wp-admin/admin.php?page=gemcrm-contacts&path=tags'
    },
    {
      count: total.recurring_campaign,
      title: __('Recurring Campaign', 'gemcrm'),
      icon: <Span className='gemcrm-icon--repeat-2' fontSize='20px' color="var(--gemcrm-primary-color)" />,
      link: 'wp-admin/admin.php?page=gemcrm-campaigns&path=rcmg'
    },
  ];

  const importModal = () => {
    setImportContactModalOpen(true);
  }

  return (
    <>
      <Flex gap="16px" flexWrap="wrap">
        {cards.map((card, i) => (
          <Box
            key={i}
            className='gemcrm-count-cards'
            p="16px 0px"
            w={{ base: "100%", lg: "calc((100% - 32px) / 2)", xl: "calc((100% - 32px) / 3)" }}
          >
            <Flex direction="column" width="100%">
              <CountCard count={card?.count} label={card?.title} icon={card?.icon} />

              <Separator m="16px 0" />

              <Flex
                p="0px 24px"
                alignItems={{ base: '', lg: "center" }}
                justifyContent={{ base: '', lg: "space-between" }}
                flexDirection={{ base: 'column', lg: 'row' }}
                gap={1}
              >
                <Link
                  className='gemcrm-link'
                  to={card.link}
                >
                  <Flex alignItems='flex-start' gap={1}>
                    <Span className="gemcrm-icon--plus" fontSize="16px" color='#454F59' />
                    <Text color='#454F59' fontSize="12px" fontWeight="500" lineHeight="16px" m={0}>{__('Add', 'gemcrm')} {card.title}</Text>
                  </Flex>
                </Link>

                {card.import_contact && (
                  <Flex alignItems="flex-start" gap={1} onClick={importModal} cursor={'pointer'}>
                    <Span className="gemcrm-icon--import" fontSize="16px" color='#454F59' />
                    <Text color='#454F59' fontSize="12px" fontWeight="500" lineHeight="16px" m={0}>{card.import_contact.text}</Text>
                  </Flex>
                )}
              </Flex>
            </Flex>
          </Box>
        ))}
      </Flex>

      {importContactModalOpen && (
        <ImportMedia
          isOpen={importContactModalOpen}
          onRequestClose={() => setImportContactModalOpen(false)}
          importType="contacts"
          fetchAction={fetchContacts}
        />
      )}
    </>
  );
};

export default DashboardTopCards;
