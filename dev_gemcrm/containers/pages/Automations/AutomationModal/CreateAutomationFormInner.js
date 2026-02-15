import React from 'react';
import { Box, Button, Flex, Grid, Span, Text } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import { useFormikContext } from 'formik';
import { route_path } from '@Utils/helper';
import { useNavigate } from 'react-router-dom';

const CreateAutomationFormInner = () => {
  const { setFieldValue, handleSubmit, isSubmitting, dirty, values, } = useFormikContext();
  const navigate = useNavigate()
  const templates = [
    {
      id: 1,
      title: __('Create from Scratch', 'gemcrm'),
      subtitle: '',
      icon: <Box className='gemcrm-icon--circle-plus' color="#000" fontSize="25px" />,
      onClick: () => {
        navigate(`${route_path}admin.php?page=gemcrm-automations&path=funnels`);
      },
    },
    {
      id: 2,
      title: __('Inactive Customer Automation', 'gemcrm'),
      subtitle: 'This will run when selected lists have been removed from a contact',
      icon: <Span className='gemcrm-icon--square-activity' fontSize='25px' />
    },
    {
      id: 3,
      title: __('Tag Applied', 'gemcrm'),
      subtitle: 'This will run when selected tags have been applied to a contact',
      icon: <Span className='gemcrm-icon--tag' fontSize='25px' />
    },
    {
      id: 4,
      title: __('Tag Removed', 'gemcrm'),
      subtitle: 'This will run when selected lists have been applied to a contact',
      icon: <Span className='gemcrm-icon--tags' fontSize='25px' />
    },
    {
      id: 5,
      title: __("Contact's Birthday", 'gemcrm'),
      subtitle: 'This will run when selected lists have been applied to a contact',
      icon: <Span className='gemcrm-icon--gift' fontSize='25px' />
    },
  ]
  return (
    <>
      <Flex flexDirection='column' gap={6}>
        <Text margin={0} paddingBottom={6} borderBottom='1px solid var(--gemcrm-border-color)' fontSize='20px' fontWeight='500'>
          {__('Popular pre-built funnel templates', 'gemcrm')}
        </Text>

        <Grid 
        templateColumns="repeat(2, 1fr)"
         gap={3}
         >
          {
            templates.map(item => {
              return (
                <Flex
                  padding='16px 8px'
                  flexDirection='column'
                  gap={4}
                  border={values.designTemplate === item.id ? '1px solid var(--gemcrm-primary-color)' : '1px solid var(--gemcrm-border-color)'}
                  alignItems='center'
                  justifyContent='center'
                  background={values.designTemplate === item.id ? '#F3F5FF' : '#FFF'}
                  cursor='pointer'
                  onClick={() => {
                    setFieldValue('designTemplate', item.id)
                    if (item.onClick) item.onClick();
                  }}
                  borderRadius='4px'
                >
                  <Box>
                    {item.icon}
                  </Box>
                  <Button margin={0} fontWeight='600' background={values.designTemplate === item.id ? 'var(--gemcrm-primary-color)' : 'white'} border='none'
                    color={values.designTemplate === item.id ? '#FFF' : 'black'}>
                    {item.title}
                  </Button>
                  <Text margin={0} textAlign='center' className='gemcrm-subtitle'>
                    {item.subtitle}
                  </Text>
                </Flex>
              )
            })
          }
        </Grid>
      </Flex>
    </>
  );
};

export default CreateAutomationFormInner;