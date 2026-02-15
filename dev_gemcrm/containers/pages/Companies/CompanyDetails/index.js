import React, { useEffect, useState } from "react";
import { Box, Flex } from "@chakra-ui/react";
import TopBar from "@Components/TopBar";
import { useDispatch } from "react-redux";
import { fetchCompanyById } from "@Redux/Slices/CompaniesSlice/CompaniesSlice";
import { CompanyProfileView } from "./ProfileView";
import { DetailsTab } from "./DetailsTab";
import Preloader from "@Components/Loader/Preloader";

const CompanyDetails = ({ id }) => {
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    useEffect(() => {
        if (!id) return;

        setLoading(true);
        dispatch(fetchCompanyById(id))
            .then(({ payload }) => {
                setData(payload);
            })
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <Preloader />;
    if (!data) return <div>No data found</div>;

    return (
        <Flex flexDirection="column" gap="12px">
            <TopBar />
            <Flex
                width={{ base: '98%', lg: '98%', xl: '85%' }}
                maxWidth='100%'
                flexDirection='column'
                mx='auto'
                alignItems={'center'}
                justifyContent={'center'}
                padding={'24px'}
                border="1px solid var(--gemcrm-border-color)"
                borderRadius="md"
                background='var(--gemcrm-background)'
            >
                <CompanyProfileView
                    id={id}
                />
                <DetailsTab />
            </Flex>
        </Flex>
    );
};

export default CompanyDetails;
