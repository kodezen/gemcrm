import { route_path } from '@Utils/helper';
import { Grid, Box, Flex, Text, Span } from '@chakra-ui/react';
import React from 'react';
import { useNavigate } from 'react-router-dom';


const GemCrm = () => {
  const navigate = useNavigate()
  const cards = [
    {
      id: 'create',
      title: 'Create from Scratch',
      subtitle: 'Initialize a brand-new process',
      icon:
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none">
          <path d="M28.0006 16C28.0006 9.37256 22.6281 3.99998 16.0007 3.99998C9.37323 3.99998 4.00065 9.37256 4.00065 16C4.00065 22.6274 9.37323 28 16.0007 28C22.6281 28 28.0006 22.6274 28.0006 16ZM14.6673 21.3333V17.3333H10.6673C9.93094 17.3333 9.33398 16.7364 9.33398 16C9.33398 15.2636 9.93094 14.6666 10.6673 14.6666H14.6673V10.6666C14.6673 9.93027 15.2643 9.33331 16.0007 9.33331C16.737 9.33331 17.334 9.93027 17.334 10.6666V14.6666H21.334C22.0704 14.6666 22.6673 15.2636 22.6673 16C22.6673 16.7364 22.0704 17.3333 21.334 17.3333H17.334V21.3333C17.334 22.0697 16.737 22.6666 16.0007 22.6666C15.2643 22.6666 14.6673 22.0697 14.6673 21.3333ZM30.6673 16C30.6673 24.1002 24.1008 30.6666 16.0007 30.6666C7.90047 30.6666 1.33398 24.1002 1.33398 16C1.33398 7.8998 7.90047 1.33331 16.0007 1.33331C24.1008 1.33331 30.6673 7.8998 30.6673 16Z" fill="#006BFF" />
        </svg>
    },
    {
      title: 'List Applied',
      subtitle: 'This will run when selected lists have been applied to a contact',
      icon:
        <Span className='gemcrm-icon--list-check' color='#000' fontSize='30px' />
    },
    {
      title: 'List Removed',
      subtitle: 'This will run when selected lists have been removed from a contact',
      icon:
        <Span className='gemcrm-icon--list' color='#000' fontSize='30px' />
    },
    {
      title: 'Tag Applied',
      subtitle: 'This will run when selected tags have been applied to a contact',
      icon:
        <Span className='gemcrm-icon--tag' color='#000' fontSize='30px' />
    },
    {
      title: 'Tag Removed',
      subtitle: 'This will run when selected lists have been applied to a contact',
      icon:
        <Span className='gemcrm-icon--tags' color='#000' fontSize='30px'/>
    },
    {
      title: "Contact's Birthday",
      subtitle: 'This will run when selected lists have been applied to a contact',
      icon:
       <Span className='gemcrm-icon--gift' color='#000' fontSize='30px'/>
    },
    {
      title: "Contact Created",
      subtitle: 'This will run when selected lists have been applied to a contact',
      icon:
       <Span className='gemcrm-icon--contact' fontSize='30px' color='#000'/>,
    },
    {
      title: "Tag Applied",
      subtitle: 'This will run when selected tags have been applied to a contact',
      icon:
        <Span className='gemcrm-icon--tag' color='#000' fontSize='30px' />
    },
    {
      title: "List Removed",
      subtitle: 'This will run when selected lists have been removed from a contact',
      icon:
      <Span className='gemcrm-icon--list' color='#000' fontSize='30px' />
    },
  ]
  return (
    <Grid templateColumns="repeat(3, 1fr)" rowGap={6} columnGap={4}>
      {
        cards.map(item => {

          return (
            <Flex
              border='1px solid var(--gemcrm-border-color)'
              borderRadius='4px'
              flexDirection='column'
              gap={4}
              as="button"
              alignItems='center'
              padding='25px'
              _focus={
                {
                  border: '2px solid var(--gemcrm-primary-color)',
                  padding: '24px'
                }}
              onClick={() => {
                if (item.id === 'create') {
                  navigate(`${route_path}admin.php?page=gemcrm-automations&path=funnels`);
                }
              }}
            >
              <Box>
                {item.icon}
              </Box>
              <Text margin={0} className='gemcrm-title'>
                {item.title}
              </Text>
              <Text margin={0} textAlign='center' className='gemcrm-subtitle'>
                {item.subtitle}
              </Text>
            </Flex>
          )
        })
      }
    </Grid>
  );
};

export default GemCrm;