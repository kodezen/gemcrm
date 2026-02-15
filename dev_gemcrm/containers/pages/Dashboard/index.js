import React, { useCallback, useEffect, useState } from 'react';
import { Flex, Icon, } from '@chakra-ui/react';
import SubTopBar from '@Components/SubTopBar';
import { __ } from '@wordpress/i18n';
import DashboardTopCards from './DashboardTopCards';
import Chart from './Chart';
import CheckList from './CheckList';
import { settingsContent } from '../../../../assets/chakra';
import TopBar from '@Components/TopBar';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCampaigns } from '@Redux/Slices/campaignsSlice/campaignsSlice';
import { fetchContacts } from '@Redux/Slices/contactSlice/contactSlice';
import { API, namespace } from '@Utils/helper';
import { showNotification } from '@Redux/Slices/notificationSlice/notificationSlice';
import { fetchStats } from '@Redux/Slices/DashboardSlice/DashboardSlice';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import { calendar } from '@Utils/icons';

const Dashboard = () => {
  const dispatch = useDispatch();
  const campaignRecords = useSelector(state => state.campaigns?.records || []);
  const contactRecords = useSelector(state => state.contact?.records || []);

  const [selectedCampaignId, setSelectedCampaignId] = useState(null);
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [graphData, setGraphData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState({});

  useEffect(() => {
    dispatch(fetchCampaigns({ page: 1, per_page: 100 }));
    dispatch(fetchContacts({ page: 1, per_page: 100 }));
    dispatch(fetchStats()).then(({ payload }) => setTotal(payload));
  }, [dispatch]);

  useEffect(() => {
    if (!selectedCampaignId && campaignRecords.length) {
      setSelectedCampaignId(campaignRecords[0].id);
    }
    if (!selectedContactId && contactRecords.length) {
      setSelectedContactId(contactRecords[0].id);
    }
  }, [campaignRecords, contactRecords, selectedCampaignId, selectedContactId]);

  const fetchGraphData = useCallback(async (from = '', to = '') => {
    setLoading(true);
    try {
      const { data } = await API.get(`${namespace}/graph`, {
        params: { from, to },
      });
      setGraphData(data);
    } catch (err) {
      dispatch(
        showNotification({
          message:
            err.response?.data?.message ||
            __('Failed to fetch data', 'gemcrm'),
          isShow: true,
          type: 'error',
        })
      );
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchGraphData();
  }, [fetchGraphData]);

  return (
    <>
      <TopBar path={__('Dashboard', 'gemcrm')} />

      <div className='gemcrm-page-content'>
        <HeadingTopbar
          label={__('Dashboard', 'gemcrm')}
          // rightContent={
          //   <Flex align="center" gap={2} border="1px solid var(--gemcrm-border-color)" borderRadius="4px" p="10px 12px" cursor="pointer">
          //     <Icon as={calendar} />
          //     <Flex>
                
          //     </Flex>
          //   </Flex>
          // }
        />

        <Flex flexDirection='column' gap={6} pb={20}>
          <DashboardTopCards total={total} />

          <Flex gap={6} flexDirection={{ base: 'column', lg: 'row' }}>
            <Chart
              graphData={graphData}
              loading={loading}
              onDateChange={(days) => {
                if (days === 'all') {
                  fetchGraphData();
                  return;
                }

                const to = new Date();
                const from = new Date();
                from.setDate(to.getDate() - days);

                fetchGraphData(
                  from.toISOString().split('T')[0],
                  to.toISOString().split('T')[0]
                );
              }}
            />

            <CheckList total={total} />
          </Flex>

          {/* <DashboardAutomationTable /> */}
        </Flex>
      </div>
    </>
  );
};

export default Dashboard;