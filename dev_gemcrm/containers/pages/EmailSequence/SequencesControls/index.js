import React from 'react';
import { __ } from '@wordpress/i18n';
import TopBar from '@Components/TopBar';
import { Button, Flex, Span } from '@chakra-ui/react';
import { primaryBtn, settingsContent } from '../../../../../assets/chakra';
import SubTopBar from '@Components/SubTopBar';
import { ReadSequences } from './ReadSequences';

const SequencesControls = ({ id }) => {
    return (
        <React.Fragment>
            <TopBar />
            <Flex
                {...settingsContent}
                maxWidth='100%'
                flexDirection='column'
                width={{ base: '98%', lg: '98%', xl: '85%' }}
                mx='auto'
                height='100%'
            >
                <Flex padding='24px 0px 40px 0px' flexDir='column' gap={6}>
                    <ReadSequences id={id} />
                </Flex>
            </Flex>
        </React.Fragment>
    );
};

export default SequencesControls;