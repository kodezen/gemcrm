import React, { useEffect, useState } from 'react';
import { Box, Flex, Span } from '@chakra-ui/react';
import CountCard from '@Components/Cards/CountCard';
import { fetchContacts } from '@Redux/Slices/contactSlice/contactSlice';
import { useDispatch, useSelector } from 'react-redux';

const ContactTopCards = () => {
  const dispatch = useDispatch();
  const contactsState = useSelector(state => state.contact || {});
  const { records = [], loading, total } = contactsState;
  const [searchLoader, setSearchLoader] = useState(false);

  useEffect(() => {
    setSearchLoader(true);
    dispatch(fetchContacts({ page: 1, per_page: 10 }))
      .finally(() => setSearchLoader(false));
  }, [dispatch]);

  const subscribes = records.filter(item => item.status === 'subscribed');
  const unsubscribes = records.filter(item => item.status === 'unsubscribed');
  const pending = records.filter(item => item.status === 'pending');

  const cards = [
    {
      count: total,
      title: 'Total Contacts',
      icon: <Span className='gemcrm-icon--contact' fontSize='20px' color="var(--gemcrm-primary-color)" />,
    },
    {
      count: subscribes.length,
      title: 'Subscribed',
      icon: <Span className='gemcrm-icon--user-check' fontSize='20px' color="var(--gemcrm-primary-color)" />,
    },
    {
      count: unsubscribes.length,
      title: 'Unsubscribed',
      icon: <Span className='gemcrm-icon--user-round' fontSize='20px' color="var(--gemcrm-primary-color)" />,
    },
    {
      count: pending.length,
      title: 'Pending',
      icon: <Span className='gemcrm-icon--user-minus' fontSize='20px' color="var(--gemcrm-primary-color)" />,
    },
  ]

  return (
    <Flex gap="16px" flexWrap="wrap" mb="24px">
      {cards.map((item, i) => {
        return (
          <Box
            key={i}
            className='gemcrm-count-cards'
            p="16px 0px"
            w={{ base: "100%", lg: "calc((100% - 32px) / 2)", xl: "calc((100% - 48px) / 4)" }}
          >
            <CountCard count={item?.count} label={item?.title} icon={item?.icon} />
          </Box>
        )
      })}
    </Flex>
  );
};

export default ContactTopCards;
