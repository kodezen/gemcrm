import { Button, Flex, Span } from '@chakra-ui/react'
import SubTopBar from '@Components/SubTopBar'
import React from 'react'
import { primaryBtn } from '../../../../../../assets/chakra'
import { __ } from '@wordpress/i18n';
import { EmailCards } from '../EmailCards';
import { admin_url } from '@Utils/helper';


export const ReadSequences = ({ id }) => {
    return (
        <React.Fragment>
            <Flex
                bg={'var(--gemcrm-background)'}
                padding={'36px 24px'}
                pt={'0'}
                borderRadius={'4px'}
                gap={'20px'}
                flexDirection={'column'}
            >
                <SubTopBar
                    borderBottom
                    title={__('Email Sequences', 'gemcrm')}
                    titleSize='20px'
                    titleWeight='500'
                    titleColor='#141A24'
                    rightContent={
                        <Flex gap={'8px'}>
                            <Button
                                color={'#141A24'}
                                // onClick={isOpen}
                                display='flex'
                                alignItems='center'
                                onClick={() => {
                                    window.location.href = `${admin_url}/admin.php?page=gemcrm-campaigns&path=email-sequences&sub=subscriber&sequence_id=${id}`;

                                }}
                                bg={'transparent'}
                                border={'1px solid var(--gemcrm-border-color)'}
                            >
                                <Span className='gemcrm-icon gemcrm-icon--plus' fontSize='18px' />
                                <Span>{__('View Subscribers', 'gemcrm')}</Span>
                            </Button>
                        </Flex>
                    }
                />
                <Flex>
                    <EmailCards id={id} />
                </Flex>
            </Flex>
        </React.Fragment>
    )
}
