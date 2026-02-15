import React, { useEffect } from 'react';
import { Button, Flex, Span, Tabs, Text } from "@chakra-ui/react"
import { Formik } from 'formik';
import { __ } from '@wordpress/i18n';
import TopBar from '@Components/TopBar';
import { primaryBtn, } from '../../../../assets/chakra';
import BusinessSettings from './Tabs/BusinessSettings';
import ComplianceSettings from './Tabs/ComplianceSettings';
import CustomFields from './Tabs/CustomFields';
import General from './Tabs/General';
import DoubleOptSettings from './Tabs/DoubleOptSettings';
import EmailSettings from './Tabs/EmailSettings';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSettings, updateSettings } from '@Redux/Slices/SettingsSlice/SettingsSlice';
import { is_pro_active, route_path, useQuery } from '@Utils/helper';
import { useNavigate } from 'react-router-dom';
import { getInitialValues } from './helper';
import Integration from './Tabs/Integration';
import { SmartLinks } from './Tabs/SmartLinks';
import { WebHooks } from './Tabs/WebHooks';
import { AbandonedCart } from './Tabs/AbandonedCart';

const SettingArray = [
  {
    label: "Genaral",
    value: "general",
    subtitle: 'Basic plugin settings',
    component: <General />,
    icon: 'general'
  },
  {
    label: "Magic Link",
    value: "magic_link",
    subtitle: 'Track user actions instantly',
    component: <SmartLinks />,
    icon: 'link',
    isPro: true
  },
  {
    label: "Abandoned Cart",
    value: "abandoned_cart_settings",
    subtitle: 'Recover lost sales',
    component: <AbandonedCart />,
    icon: 'cart',
    isPro: true
  },
  {
    label: "Business Settings",
    value: "business_settings",
    subtitle: 'Manage Company Details',
    component: <BusinessSettings />,
    icon: 'business'
  },
  {
    label: "Email Settings",
    value: "email_settings",
    subtitle: 'Configure Email Alerts',
    component: <EmailSettings />,
    icon: 'mail'
  },
  {
    label: "Incomeing WebHooks",
    value: "webhooks",
    subtitle: 'Sync actions instantly',
    component: <WebHooks />,
    icon: 'webhook',
    isPro: true
  },
  // {
  //   label: "Custom Fields",
  //   value: "custom_fields",
  //   subtitle: 'Add Extra Contact Data',
  //   component: <CustomFields />,
  //   icon: 'custom-fields'
  // },
  {
    label: "Double Opt-in Settings",
    value: "double_opt_in_settings",
    subtitle: 'Confirm User Subscriptions',
    component: <DoubleOptSettings />,
    icon: 'mail-check'
  },
  {
    label: "Integration",
    value: "integration",
    subtitle: 'Integration with other Plugin',
    component: <Integration />,
    icon: 'settings',
    // children: [
    //   { label: "WOOcommerce", value: "woo", component: <></> },
    //   { label: "storeengine", value: "storeengine", component: <></> },
    //   { label: "Academy LMS", value: "academy_lms", component: <></> }
    // ]
  },
  // {
  //   label: "Compliance Settings",
  //   value: "compliance_settings",
  //   subtitle: 'Privacy & Legal Settings',
  // component: <ComplianceSettings />,
  //   icon: 'compliance'
  // },
]

const Settings = (props) => {
  const settings = useSelector(state => state.settings)
  const dispatch = useDispatch();
  const location = useQuery();
  const currentPath = location.get('path') || 'general';
  // const currentSubPath = location.get("sub");

  useEffect(() => {
    if (!settings?.data?.length) {
      dispatch(fetchSettings());
    }
  }, []);

  // const isWooActive = settings?.data?.is_woocommerce_active;

  // const activeValue = currentSubPath
  //   ? `${currentPath}_${currentSubPath}`
  //   : currentPath === "integration" && isWooActive
  //     ? "integration"
  //     : currentPath;


  const navigate = useNavigate();

  const handleNavigate = (tabPath, subPath = null) => {
    let url = `${route_path}admin.php?page=gemcrm-settings&path=${tabPath}`;

    if (subPath) {
      url += `&sub=${subPath}`;
    }

    navigate(url);
  };


  const onSubmit = (values, { setSubmitting }) => {
    setSubmitting(true);
    dispatch(updateSettings(values.settings)).finally(() => setSubmitting(false))
  }

  return (
    <>
      <Formik
        enableReinitialize={true}
        initialValues={getInitialValues(settings)}
        onSubmit={onSubmit}
      >
        {({ handleSubmit, dirty, isSubmitting }) => (
          <>
            <TopBar
              path={__('Setting', 'gemcrm')}
              rightContent={
                <Button
                  {...primaryBtn}
                  onClick={handleSubmit}
                  disabled={!dirty || isSubmitting}
                  loading={isSubmitting}
                  loadingText={__('Saveing...')}
                >
                  {__('Save Setting', 'gemcrm')}
                </Button>
              }
            />

            <div className='gemcrm-page-content'>
              <Tabs.Root
                value={currentPath || 'general'}
                defaultValue="general"
                orientation='vertical'
                display="flex"
                flexDirection={{ base: 'column', md: 'row' }}
                gap={{ base: 3, lg: 6 }}
                width="100%"
                unstyled
              >
                <Tabs.List
                  width={{ base: '100%', md: '30%' }}
                  maxWidth={'250px'}
                  display="flex"
                  flexDirection='column'
                  overflowX={{ base: 'auto', md: 'visible' }}
                  gap={{ base: 3, md: 0 }}
                  boxShadow="var(--gemcrm-shadow)"
                  padding={3}
                  background="var(--gemcrm-background)"
                  borderRadius="4px"
                  height='fit-content'
                >
                  {SettingArray.map((item, index) => (
                    <React.Fragment key={item.value}>
                      <Tabs.Trigger
                        key={index}
                        whiteSpace="nowrap"
                        minWidth={{ base: '180px', md: '100%' }}
                        marginBlock='10px'
                        value={item.value}
                        display='flex'
                        alignItems='center'
                        border='none'
                        gap='4px'
                        boxShadow='none'
                        width='100%'
                        paddingInline='10px'
                        paddingBlock='4px'
                        borderRadius='4px'
                        _selected={{
                          color: 'var(--gemcrm-primary-color)',
                          background: '#F6F7F8',
                          paddingBlock: '4px',
                          border: 'none',
                          boxShadow: 'none',
                          width: '100%',
                          paddingInline: '10px',
                          borderRadius: '4px'
                        }}
                        cursor="pointer"
                        onClick={() => handleNavigate(item.value)}
                      >
                        <Flex
                          alignItems='flex-start'
                          whiteSpace='nowrap'
                          gap={2}
                        >
                          <Span className={`gemcrm-icon gemcrm-icon--${item.icon}`} mt={'3px'} fontSize='16px' />
                          <Flex flexDirection='column' alignItems='flex-start'>
                            <Flex
                              // justifyContent="space-between"
                              gap={2}
                              alignItems="center"
                              width="100%"
                            >
                              <Text
                                margin={0}
                                fontSize='14px'
                                fontWeight='600'
                                lineHeight='20px'
                              >
                                {__(item.label, 'gemcrm')}
                              </Text>

                              {item.isPro && !is_pro_active && (
                                <Span
                                  mt={'5px'}
                                  className='gemcrm-pro-badge'
                                // fontSize="10px"
                                // fontWeight="600"
                                // padding="2px 6px"
                                // borderRadius="20px"
                                // background="linear-gradient(90deg, #ff8a00, #e52e71)"
                                // color="#fff"
                                // textTransform="uppercase"
                                >
                                  PRO
                                </Span>
                              )}
                            </Flex>
                            <Text
                              margin={0}
                              fontSize='12px'
                              fontWeight='400'
                              color="#738496"
                              lineHeight='16px'
                            >
                              {__(item.subtitle, 'gemcrm')}
                            </Text>
                          </Flex>
                        </Flex>
                      </Tabs.Trigger>
                      {/* {item.children && currentPath === item.value && (
                        <Flex
                          flexDirection="column"
                          marginLeft="12px"
                          borderLeft="1px solid var(--gemcrm-border-color)"
                          paddingLeft="12px"
                          gap="6px"
                        >
                          {item.children.map((child, i) => (
                            <Tabs.Trigger
                              key={i}
                              whiteSpace="nowrap"
                              minWidth={{ base: '180px', md: '100%' }}
                              marginBlock='10px'
                              value={`${item.value}_${child.value}`}
                              display='flex'
                              alignItems='center'
                              border='none'
                              gap='4px'
                              boxShadow='none'
                              width='100%'
                              paddingInline='10px'
                              paddingBlock='4px'
                              borderRadius='4px'
                              _selected={{
                                color: 'var(--gemcrm-primary-color)',
                                background: '#F6F7F8',
                                paddingBlock: '4px',
                                border: 'none',
                                boxShadow: 'none',
                                width: '100%',
                                paddingInline: '10px',
                                borderRadius: '4px'
                              }}
                              cursor="pointer"
                              onClick={() =>
                                handleNavigate(item.value, child.value)
                              }
                            >
                              <Flex flexDirection='column' alignItems='flex-start'>
                                <Text
                                  margin={0}
                                  fontSize='14px'
                                  fontWeight='600'
                                  lineHeight='20px'
                                >
                                  {__(child.label, 'gemcrm')}
                                </Text>
                              </Flex>
                            </Tabs.Trigger>
                          ))}
                        </Flex>
                      )} */}
                    </React.Fragment>
                  ))}
                </Tabs.List>
                {SettingArray.map((item, index) => (
                  <React.Fragment key={item.value}>
                    <Tabs.Content
                      key={index}
                      value={item.value}
                      width={{ base: '100%', md: '70%' }}
                      padding={{ base: 4, md: 6 }}
                      background="#FFF"
                      boxShadow="var(--gemcrm-shadow)"
                      borderRadius="4px"
                    >
                      {item.component}
                    </Tabs.Content>
                    {/* {
                      item.children &&
                      item.children.map((child, i) => (
                        <Tabs.Content
                          key={i}
                          value={`${item.value}_${child.value}`}
                        >
                          {child.component}
                        </Tabs.Content>
                      ))
                    } */}
                  </React.Fragment>
                ))}
              </Tabs.Root>
            </div>
          </>
        )}
      </Formik >
    </>
  );
}

export default Settings;
