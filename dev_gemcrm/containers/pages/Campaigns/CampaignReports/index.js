import React, { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';
import TopBar from '@Components/TopBar';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import { Button, Flex, Span } from '@chakra-ui/react';
import { secondaryBtn } from '../../../../../assets/chakra';
import { admin_url, API, namespace } from '@Utils/helper';
import { useNavigate } from 'react-router-dom';
import TopCards from './TopCards';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCampaignById } from '@Redux/Slices/campaignsSlice/campaignsSlice';
import Preloader from '@Components/Loader/Preloader';
import EmailsStats from './EmailsStats';
import LinkOverview from './LinkOverview';
import ReportsTabs from './Tabs';

const CampaignReports = ({ id }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { currentCampaign } = useSelector((state) => state.campaigns)
    const [loading, setLoading] = useState(false)
    const [stats, setStats] = useState(null)

    const fetchCurrentCampaignStats = async () => {
        const response = await API.get(`${namespace}/campaign/${id}/log/${currentCampaign?.log_id}/stats`);
        setStats(response?.data)
    }

    useEffect(() => {
        if (currentCampaign === null) {
            setLoading(true)
            dispatch(fetchCampaignById(id))
                .finally(() => setLoading(false))
        }
    }, []);

    useEffect(() => {
        if (currentCampaign && !stats && id) {
            fetchCurrentCampaignStats()
        }
    }, [currentCampaign, stats, id]);

    return (
        <>
            <TopBar path={__('Campaign Report', 'gemcrm')} />
            {loading ? (
                <Preloader />
            ) : (
                <div className="gemcrm-page-content">
                    <HeadingTopbar
                        label={__('Campaign Overview', 'gemcrm')}
                        rightContent={
                            <Flex>
                                <Button
                                    onClick={() => {
                                        window.location.href = `${admin_url}admin.php?page=gemcrm-campaigns`;
                                    }}
                                    {...secondaryBtn}
                                    border={'1px solid var(--gemcrm-border-color)'}
                                >
                                    <Span className="gemcrm-icon gemcrm-icon--chevron-left" />
                                    {__('Back To Campaign')}
                                </Button>
                            </Flex>
                        }
                    />
                    <Flex flexDirection={'column'} gap={'24px'} width={'100%'}>
                        <TopCards id={id} data={stats} campaign={currentCampaign} />
                        <Flex
                            width="100%"
                            direction={{ base: 'column', md: 'row' }}
                            // flexWrap="wrap"
                            gap={'16px'}
                            padding={'20px'}
                        >
                            <EmailsStats data={stats} campaign={currentCampaign} />
                            <LinkOverview id={id} />
                        </Flex>
                        <Flex width={'100%'} gap={'24px'}>
                            <ReportsTabs data={currentCampaign} />
                        </Flex>
                    </Flex>
                </div>
            )}
        </>
    );
};

export default CampaignReports;