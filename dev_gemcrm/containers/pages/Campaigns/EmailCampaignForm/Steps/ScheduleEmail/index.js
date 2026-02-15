import React, { useState } from 'react';
import { Flex, RadioGroup, Text, Input } from '@chakra-ui/react';
import { useFormikContext } from 'formik';
import { __ } from '@wordpress/i18n';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';

import './styles.scss';

const getLocalDateTimePlusMinutes = (minutes = 0) => {
  const now = new Date();
  now.setMinutes(now.getMinutes() + minutes);
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};

const ScheduleEmail = () => {
  const { values, setFieldValue } = useFormikContext();
  const [sendType, setSendType] = useState('');

  const isScheduled = sendType === 'schedule';

  const items = [
    { label: "Send the emails right now", value: "now" },
    { label: "Schedule the emails", value: "schedule" },
  ];

  return (
    <>
      <HeadingTopbar
        label={__("Schedule This Email Campaign Now", "gemcrm")}
        subLabel={__("If you think everything is alright. You can broadcast/Schedule the emails now.", "gemcrm")}
        suffix="campaign-compose"
      />

      <GemCRMInput label={__('When you send the emails?', 'gemcrm')}>
        <Flex justifyContent='flex-start'>
          <RadioGroup.Root
            value={sendType}
            onValueChange={(val) => {
              setSendType(val.value);
              if (val.value === "now") {
                setFieldValue("status", "pending");
              } else {
                setFieldValue("status", "scheduled");
                const date = getLocalDateTimePlusMinutes(30);
                setFieldValue("scheduled_at", date);
              }
            }}
            colorPalette='blue'
          >
            <Flex gap={2} flexDirection='column' alignItems='flex-start' className="radio-group">
              {items.map((item) => (
                <RadioGroup.Item
                  key={item.value}
                  value={item.value}
                  className={`radio-item ${(isScheduled && item.value === "schedule") ||
                    (!isScheduled && item.value === "now")
                    ? "selected"
                    : ""
                    }`}
                >
                  <RadioGroup.ItemHiddenInput />
                  <RadioGroup.ItemIndicator />
                  <RadioGroup.ItemText className="radio-text">
                    {item.label}
                  </RadioGroup.ItemText>
                </RadioGroup.Item>
              ))}
            </Flex>
          </RadioGroup.Root>
        </Flex>

        {isScheduled && (
          <Flex flexDirection='column' gap={2} alignItems='flex-start' width='25%'>
            <Text margin={0} className='gemcrm-title'>
              {__("Select Date & Time", "gemcrm")}
            </Text>

            <Input
              type="datetime-local"
              value={values.scheduled_at || ""}
              min={getLocalDateTimePlusMinutes(1)}
              onChange={(e) => {
                setFieldValue("scheduled_at", e.target.value);
                setFieldValue("status", "scheduled");
              }}
              className='gemcrm-scheduled'
            />
          </Flex>
        )}
      </GemCRMInput>
    </>
  );
};

export default ScheduleEmail;
