import { Flex, Text } from '@chakra-ui/react';
import React from 'react';
import { __ } from '@wordpress/i18n';
import Select from 'react-select';
import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';
import { useFormikContext } from 'formik';

const FunnelSettingFormInner = () => {
  const { values, setFieldValue } = useFormikContext();
  const lists = [
    { value: 'product_launch_wishlist', label: 'Product Launch Wishlist' },
    { value: 'black_friday_early_access', label: 'Black Friday Early Access' },
    { value: 'newsletter_subscribers', label: 'Newsletter Subscribers' },
  ];
  return (
    <Flex flexDirection='column' gap={2} maxHeight='500px'>
      <Text as='label' margin={0} className='gemcrm-title'>
        {__('Select New Automation Trigger')}
      </Text>
      <Select
        options={lists}
        value={lists.find(opt => opt.value === values.trigger)}
        onChange={(option) => setFieldValue('trigger', option.value)}
        placeholder="Academy LMS"
        isSearchable={false}
        components={{
          Option: CustomOption,
          SingleValue: CustomSingleValue,
          Placeholder: PriorityPlaceholder,
          IndicatorSeparator: () => null,
        }}
        className='gemcrm-select gemcrm-react-select'
      />
    </Flex>
  );
};

export default FunnelSettingFormInner;