import React from 'react';
import { Flex, Text } from '@chakra-ui/react';

const SettingsHeader = ({label, subLabel}) => {
    return (
        <Flex flexDirection='column'>
            <Text m={0} fontSize='16px' fontWeight='600' lineHeight="24px" color="var(--gemcrm-font-color)">
                {label}
            </Text>
            <Text m={0} fontSize='14px' fontWeight='600' lineHeight="24px" color='#738496'>
                {subLabel}
            </Text>
        </Flex>
    );
};

export default SettingsHeader;
