import { Box, Breadcrumb, Flex, Button, Tag, Text, Avatar, Image } from '@chakra-ui/react';
import { UploadImage } from '@Components/UploadImage';
import { fetchCompanyById } from '@Redux/Slices/CompaniesSlice/CompaniesSlice';
import { deleteContact } from '@Redux/Slices/contactSlice/contactSlice';
import { getImageUrlById } from '@Utils/helper';
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

export const CompanyProfileView = ({ id }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [logoUrl, setLogoUrl] = useState(null);
    const [data, setData] = useState();

    useEffect(() => {
        dispatch(fetchCompanyById(id)).then(({ payload }) => setData(payload))
    }, [])


    const handleBackToContacts = () => {
        const currentPath = window.location.pathname;
        navigate(`${currentPath}?page=gemcrm-contacts`);
    };

    const handleDelete = (id) => {
        dispatch(deleteContact(id)).then(() => {
            const currentPath = window.location.pathname;
            navigate(`${currentPath}?page=gemcrm-contacts&path=cmp`);
        });
    };

    const companyInfoFields = [
        {
            label: "Owner",
            value: data?.owner,
            fallback: "No owner assigned",
        },
        {
            label: "Industry",
            value: data?.industry,
            fallback: "Industry not specified",
        },
        {
            label: "Type",
            value: data?.type,
            fallback: "Type not defined",
        },
        {
            label: "Phone",
            value: data?.phone,
            fallback: "Phone number not added",
        },
    ];


    useEffect(() => {
        if (data?.logo_id) {
            getImageUrlById(data.logo_id).then((url) => {
                setLogoUrl(url);
            });
        }
    }, [data?.logo_id]);

    return (
        <Box
            width="100%"
            borderRadius="md"
            background='var(--gemcrm-background)'
            alignItems={'center'}
        >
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
                        <Breadcrumb.Link onClick={handleBackToContacts}>Company</Breadcrumb.Link>
                    </Breadcrumb.Item>
                    /
                    <Breadcrumb.Item isCurrentPage>
                        <Breadcrumb.Link>{data?.name}</Breadcrumb.Link>
                    </Breadcrumb.Item>
                </Breadcrumb.Root>

                <Flex gap={2}>
                    <Button
                        colorScheme="red"
                        onClick={() => handleDelete(data.id)}
                    >Delete</Button>
                </Flex>
            </Flex> */}

            <Flex justifyContent="space-between" alignItems="flex-start" padding={'12px'} >
                <Flex justifyContent={'center'} alignItems={'center'} gap={4}>
                    <Box>
                        <Image width={'80px'} height={'80px'} borderRadius={'50%'} src={logoUrl} />
                    </Box>
                    <Box display={'flex'} flexDir={'column'} >
                        <Text fontSize="2xl" fontWeight="bold" margin={0}>
                            {data?.name}
                        </Text>
                        <Text fontSize="md" color="gray.600" margin={0}>
                            {data?.email}
                        </Text>
                        <Text m={0} fontSize="md" color={data?.status === 'subscribed' ? 'green.500' : 'gray.500'}>
                            Status: {data?.status}
                        </Text>
                    </Box>
                </Flex>

                <Box display="flex" gap={4}>
                    <Box display={'flex'} flexDir={'column'} gap={3}>
                        {companyInfoFields.map((field, index) => {
                            const { label, value, fallback } = field;
                            const isEmpty = value === null || value === undefined || value === "";

                            return (
                                <Flex gap={2} key={index} flexDirection={'column'}>
                                    <Flex gap={2}>
                                        <Text margin={0} fontSize="md" fontWeight="600" color="gray.600" minW="90px">
                                            {label}:
                                        </Text>
                                        <Text
                                            margin={0}
                                            fontSize="md"
                                            color={isEmpty ? "gray.400" : "gray.800"}
                                            fontStyle={isEmpty ? "italic" : "normal"}
                                        >
                                            {isEmpty ? fallback : value}
                                        </Text>
                                    </Flex>
                                </Flex>
                            );
                        })}
                    </Box>
                </Box>
            </Flex>
        </Box >
    );
};
