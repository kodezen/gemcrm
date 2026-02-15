import ReactModal from '@Components/Modal/ReactModal';
import React, { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Button, Flex, Input, Text } from '@chakra-ui/react';
import { primaryBtn } from '../../../../../../../assets/chakra';
import { useDispatch } from 'react-redux';
import { recurringTestMail } from '@Redux/Slices/recurringCampaignSlice/recurringCampaignSlice';

const RecurringTestMail = ({ isOpen, onRequestClose, values }) => {
    const dispatch = useDispatch();
    const [email, setEmail] = useState('');

    const testMailHandler = () => {
        dispatch(recurringTestMail({
            id: values?.id,
            email: email
        })).then(() => {
            onRequestClose(false)
        })
    }

    return (
        <React.Fragment>
            <ReactModal
                title={__('Send test email', 'gemcrm')}
                isOpen={isOpen}
                onRequestClose={onRequestClose}
                suffix="campaign-send-email"
                size="small"
                style={{
                    overlay: {
                        background: "transparent",
                        display: "flex",
                        justifyContent: "flex-start",
                        alignItems: "flex-end",
                    },
                    content: {
                        inset: "unset",
                        padding: 0,
                        border: 0,
                        marginLeft: "200px",
                        marginBottom: "170px",
                        boxShadow: '0 0 1px 0 rgba(20, 26, 36, 0.30), 0 8px 16px 0 rgba(20, 26, 36, 0.10)'
                    },
                }}
            >
                <>
                    <Flex flexDirection='column' gap={6}>
                        <Text color='#738496' margin={0} fontSize='14px'>
                            {__('Type custom email to send test or leave blank to send current user email', 'gemcrm')}
                        </Text>
                        <Flex gap={3}>
                            <Input
                                type='email'
                                name='email'
                                placeholder='example@email.com'
                                className='gemcrm-input'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            <Button {...primaryBtn} padding='19px' onClick={testMailHandler}>
                                {__('Send Email', 'gemcrm')}
                            </Button>
                        </Flex>
                        <Text color='#738496' margin={0} fontSize='14px'>
                            {__('Please note, some smart codes like footer links may not work on test email', 'gemcrm')}
                        </Text>
                    </Flex>

                </>
            </ReactModal>
        </React.Fragment>
    );
};

export default RecurringTestMail;