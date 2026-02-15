import React, { useEffect, useState } from 'react';
import { Button, Flex, IconButton, Image, Input } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import Select from 'react-select';
import { useFormikContext, Field } from 'formik';
import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';
import trash from '../../../../../../../assets/images/trash-2.svg';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';
import { API, namespace } from '@Utils/helper';

const Conditions = () => {
  const { values, setFieldValue } = useFormikContext();
  const [postTypes, setPostTypes] = useState([]);

  useEffect(() => {
    const fetchPostTypes = async () => {
      try {
        const response = await API.get(`${namespace}/registered-post-types`);
        const data = await response.data;
        const options = Object.entries(data).map(([value, label]) => ({
          label,
          value,
        }));
        setPostTypes(options);
      } catch (error) {
        console.error('Post types fetch failed:', error);
      }
    };
    fetchPostTypes();
  }, []);

  useEffect(() => {
    if (!values?.meta?.condition || values?.meta?.condition.length === 0) {
      setFieldValue('meta.condition', [{ type: '', days: 0, cpt: '' }]);
    }
  }, []);

  const addRow = () => {
    setFieldValue('meta.condition', [
      ...values.meta.condition,
      { type: '', cpt: '', days: 0 },
    ]);
  };

  const removeRow = (index) => {
    if (values.meta.condition.length > 1) {
      const newRows = [...values.meta.condition];
      newRows.splice(index, 1);
      setFieldValue('meta.condition', newRows);
    }
  };

  return (
    <>
      <HeadingTopbar
        label={__('Conditions for sending emails weekly email', 'gemcrm')}
        suffix="recurring-email-campaigns"
      />

      {values?.meta?.condition?.map((row, index) => (
        <Flex alignItems="flex-end" gap={4} mb="24px" key={index}>
          <GemCRMInput label={__('Send emails if', 'gemcrm')} width="40%">
            <Select
              options={postTypes}
              value={postTypes.find(opt => opt.value === row.type) || null}
              onChange={(option) =>
                setFieldValue(`meta.condition[${index}].type`, option.value)
              }
              placeholder={__('Select Condition', 'gemcrm')}
              isSearchable={false}
              components={{
                Option: CustomOption,
                SingleValue: CustomSingleValue,
                Placeholder: PriorityPlaceholder,
                IndicatorSeparator: () => null,
              }}
            />
          </GemCRMInput>

          <GemCRMInput label={__('Published within days', 'gemcrm')} width="40%">
            <Field
              as={Input}
              type="number"
              name={`meta.condition[${index}].days`}
              className="gemcrm-input"
              placeholder={__('Days', 'gemcrm')}
              min={0}
            />
          </GemCRMInput>

          <GemCRMInput label={__('', 'gemcrm')} width="20%">
            <IconButton
              background="#E2483D"
              onClick={() => removeRow(index)}
              width="fit-content"
            >
              <Image src={trash} />
            </IconButton>
          </GemCRMInput>
        </Flex>
      ))}

      <Button
        variant="plain"
        border="1px solid var(--gemcrm-primary-color)"
        color="var(--gemcrm-primary-color)"
        padding="4px 8px"
        height="auto"
        minWidth="auto"
        onClick={addRow}
      >
        {__('Add Condition', 'gemcrm')}
      </Button>
    </>
  );
};

export default Conditions;
