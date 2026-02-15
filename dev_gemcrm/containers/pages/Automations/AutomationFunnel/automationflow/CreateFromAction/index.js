import { Box, Button, Flex, Input, Tabs, Text} from '@chakra-ui/react';
import React, { useState } from 'react';
import { FaArrowLeft } from "react-icons/fa6";
import { __ } from '@wordpress/i18n';
import { Field } from 'formik';
import { Link } from 'react-router-dom';
import GemCrm from './TriggerTabs/Action';

const CreateFromAction = () => {
  const [value, setValue] = useState("action");
  const tabs = [
    { value: 'action', content: <GemCrm />, title: 'Action' },
    { value: 'wordpress', content: <Text>Wordpress</Text>, title: 'WordPress' },
    { value: 'academylms', content: <Text>Academy LMS</Text>, title: 'Academy LMS' },
    { value: 'storeengine', content: <Text>StoreEngine</Text>, title: 'StoreEngine' },
  ]
  return (
    <Flex flexDirection='column' gap={6}>
      <Button
        display='flex'
        gap={2}
        variant='plain'
        className='gemcrm-title'
        justifyContent='flex-start'
        padding={0}
      >
        <FaArrowLeft size={13} />
        {__('Back to Templates', 'gemcrm')}
      </Button>

      <Flex flexDirection='column' gap={2}>
        <Text margin={0} className='gemcrm-title'>
          {__('Internal Label', 'gemcrm')}
        </Text>
        <Field
          className='gemcrm-input'
          name='internal_label'
          placeholder='Hello'
          as={Input}
          type='text'
        />
      </Flex>

      <Flex flexDirection='column' gap={2}>
        <Text margin={0} className='gemcrm-title'>
          {__('Select the trigger for this automation', 'gemcrm')}
        </Text>

        <Tabs.Root
          value={value}
          onValueChange={(e) => setValue(e.value)}
          colorPalette='blue'
        >
          <Tabs.List>
            {tabs.map((item) => (
              <Tabs.Trigger 
              key={item.value} value={item.value}
              color='WordPress'
                _selected={{
                      color: 'var(--gemcrm-primary-color)',
                    }}
              >
                {item.title}
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          {tabs.map((item) => (
            <Tabs.Content key={item.value} value={item.value}>
              {item.content}
            </Tabs.Content>
          ))}
        </Tabs.Root>

      </Flex>
    </Flex>
  );
};

export default CreateFromAction;