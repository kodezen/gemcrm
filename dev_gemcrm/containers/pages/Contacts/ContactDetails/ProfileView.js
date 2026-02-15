import React, { useEffect, useState } from 'react';
import { Flex, Text, Image, Span } from '@chakra-ui/react';
import OptionMenu from '@Components/OptionMenu';
import { deleteContact, fetchContactById, updateContact } from '@Redux/Slices/contactSlice/contactSlice';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { __ } from '@wordpress/i18n';
import StatusOptions from '@Components/StatusOptions';
import Preloader from '@Components/Loader/Preloader';
import { useFormikContext } from 'formik';
import { UploadImage } from '@Components/UploadImage';
import { site_url } from '@Utils/helper';

const statusArray = [
    { value: 'draft', label: 'Draft' },
    { value: 'pending', label: 'Pending' },
    { value: 'subscribed', label: 'Subscribed' },
    { value: 'unsubscribed', label: 'Unsubscribed' },
    { value: 'bounced', label: 'Bounced' },
    { value: 'complained', label: 'Complained' },
    { value: 'transactional', label: 'Transactional' },
];

export const ProfileView = ({ id }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { values, setFieldValue } = useFormikContext();

    const handleBackToContacts = () => {
        const currentPath = window.location.pathname;
        navigate(`${currentPath}?page=gemcrm-contacts`);
    };


    const handleDelete = (id) => {
        dispatch(deleteContact(id)).then(() => {
            const currentPath = window.location.pathname;
            navigate(`${currentPath}?page=gemcrm-contacts`);
        });
    };

    return (


        <Flex justifyContent="space-between" alignItems="center" gap={2} mb="32px">
            {/* <Flex
                        justifyContent="space-between"
                        alignItems="center"
                        mb={4}
                        borderRadius="md"
                        bg='#f7fafc'
                        borderBottom='1px solid var(--gemcrm-border-color)'
                    >
                        <Breadcrumb.Root spacing="8px">
                            <Breadcrumb.Item>
                                <Breadcrumb.Link onClick={handleBackToContacts}>Contacts</Breadcrumb.Link>
                            </Breadcrumb.Item>
                            /
                            <Breadcrumb.Item isCurrentPage>
                                <Breadcrumb.Link>{values?.first_name} {values?.last_name}</Breadcrumb.Link>
                            </Breadcrumb.Item>
                        </Breadcrumb.Root>

                        <Flex gap={2}>
                            <Button
                                colorScheme="red"
                                onClick={() => handleDelete(values.id)}
                            >Delete</Button>
                        </Flex>
                    </Flex> */}

            <Flex alignItems="center" gap={4}>
                <Flex flexDirection={'column'} gap={'8px'}>
                    <UploadImage
                        className=""
                        name={'photo_id'}
                        saveValueHandler={setFieldValue}
                        imageUrl={values.meta.photo}
                    />
                </Flex>

                <Flex direction="column" gap={1}>
                    <Flex alignItems="center" gap={1}>
                        <Text fontSize="18px" fontWeight="500" lineHeight="28px" color="var(--gemcrm-font-color)" m={0}>
                            {values?.first_name} {values?.last_name}
                        </Text>
                    </Flex>

                    <Text fontSize="16px" fontWeight="400" lineHeight="24px" color="#738496" m={0}>
                        {values?.email}
                    </Text>
                    <StatusOptions
                        value={values.status}
                        options={{ items: statusArray }}
                        onChangeHandler={(newStatus) => {
                            setFieldValue('status', newStatus)
                        }}
                        suffix="campaign-dropdown"
                    />
                </Flex>
            </Flex>

            <Flex alignItems="center" gap={2}>
                <Flex direction="column" gap={3} width="250px">
                    <Text fontSize="12px" fontWeight="500" lineHeight="16px" color="var(--gemcrm-font-color)" border="1px solid var(--gemcrm-border-color)" p="6px" m="0" borderRadius="4px" width="fit-content">{__('List', 'gemcrm')}</Text>

                    {values?.lists.length === 0 ? (
                        <Text fontSize="10px" fontWeight="400" lineHeight="14px" color="#454F59" bg="var(--gemcrm-secondary-color)" p="2px 6px" m={0} borderRadius="full" width="fit-content">{__('No list assigned yet', 'gemcrm')}</Text>
                    ) : (
                        <Flex gap={2} wrap="wrap" flexDir={'column'}>
                            {values.lists.map((list) => (
                                <Flex
                                    key={list.id}
                                    justifyContent="center"
                                    flexDirection="column"
                                    gap={1}
                                >
                                    <Text fontSize="10px" fontWeight="400" lineHeight="14px" color="#454F59" bg="var(--gemcrm-secondary-color)" p="2px 6px" m={0} borderRadius="full" width="fit-content">{list?.title}</Text>
                                </Flex>
                            ))}
                        </Flex>
                    )}
                </Flex>

                <Flex direction="column" gap={3} width="250px">
                    <Text fontSize="12px" fontWeight="500" lineHeight="16px" color="var(--gemcrm-font-color)" border="1px solid var(--gemcrm-border-color)" p="6px" m="0" borderRadius="4px" width="fit-content">{__('Tags', 'gemcrm')}</Text>

                    {values?.tags.length === 0 ? (
                        <Text fontSize="10px" fontWeight="400" lineHeight="14px" color="#454F59" bg="var(--gemcrm-secondary-color)" p="2px 6px" m={0} borderRadius="full" width="fit-content">{__('No tags assigned yet', 'gemcrm')}</Text>
                    ) : (
                        <Flex gap={2} wrap="wrap" flexDir={'column'}>
                            {values?.tags.map((tag) => (
                                <Flex
                                    key={tag.id}
                                    justifyContent="center"
                                    flexDirection="column"
                                    gap={1}
                                >
                                    <Text fontSize="10px" fontWeight="400" lineHeight="14px" color="#454F59" bg="var(--gemcrm-secondary-color)" p="2px 6px" m={0} borderRadius="full" width="fit-content">{tag?.title}</Text>
                                </Flex>
                            ))}
                        </Flex>
                    )}
                </Flex>

                <OptionMenu
                    options={[
                        {
                            type: 'button',
                            label: __('Delete', 'gemcrm'),
                            icon: (
                                <Span className='gemcrm-icon gemcrm-icon--trash-two' />
                            ),
                            onClick: () => handleDelete(values.id)

                        },
                    ]}
                />
            </Flex>
        </Flex>
    )
}