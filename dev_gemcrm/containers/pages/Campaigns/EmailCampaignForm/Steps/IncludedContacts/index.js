import { Box, Flex, IconButton, Span, Table, Text } from '@chakra-ui/react';
import React, { useEffect, useRef } from 'react';
import { __ } from '@wordpress/i18n';
import SubTopBar from '@Components/SubTopBar';
import { useFormikContext } from 'formik';
import Select from 'react-select';
import {
  CustomOption,
  CustomSingleValue,
  PriorityPlaceholder
} from '@Components/GEMCRMSelects';
import { useDispatch, useSelector } from 'react-redux';
import { fetchLists } from '@Redux/Slices/ListsSlice/ListsSlice';
import { fetchTags } from '@Redux/Slices/TagsSlice/TagsSlice';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import GemCRMInput from '@Components/GemCRMInput/GemCRMInput';
import { secondaryBtn } from '../../../../../../../assets/chakra';
import Preloader from '@Components/Loader/Preloader';

const IncludedExcludedContacts = () => {
  const { values, setFieldValue } = useFormikContext();
  const dispatch = useDispatch();
  const { currentCampaign: initialData, loading } = useSelector(state => state.campaigns);
  const isInitialized = useRef(false);
  const lists = useSelector(state => state.lists.records);
  const tags = useSelector(state => state.tags.records);

  useEffect(() => {
    if (!lists.length) dispatch(fetchLists());
    if (!tags.length) dispatch(fetchTags());
  }, []);

  useEffect(() => {
    if (!initialData || isInitialized.current) return;

    setFieldValue(
      'include_list_ids',
      initialData.included_lists?.map(l => l.id) || null
    );
    setFieldValue(
      'include_tag_ids',
      initialData.included_tags?.map(t => t.id) || null
    );
    setFieldValue(
      'exclude_list_ids',
      initialData.excluded_lists?.map(l => l.id) || null
    );
    setFieldValue(
      'exclude_tag_ids',
      initialData.excluded_tags?.map(t => t.id) || null
    );
    isInitialized.current = true;
  }, [initialData]);

  const listOptions = lists.map(l => ({ value: l.id, label: l.title }));
  const tagOptions = tags.map(t => ({ value: t.id, label: t.title }));

  const buildRows = (listIds = [], tagIds = []) => {
    const safeListIds = Array.isArray(listIds) ? listIds : [];
    const safeTagIds = Array.isArray(tagIds) ? tagIds : [];

    const max = Math.max(safeListIds.length, safeTagIds.length, 1);

    return Array.from({ length: max }).map((_, i) => ({
      list_id: safeListIds[i] ?? null,
      tag_id: safeTagIds[i] ?? null,
    }));
  };

  const includeRows = buildRows(
    values.include_list_ids,
    values.include_tag_ids
  );

  const excludeRows = buildRows(
    values.exclude_list_ids,
    values.exclude_tag_ids
  );

  const updateFieldArray = (field, index, value) => {
    const arr = [...(values[field] || [])];
    arr[index] = value;
    setFieldValue(field, arr.filter(Boolean));
  };

  const addRow = (listField, tagField) => {
    setFieldValue(listField, [...(values[listField] || []), null]);
    setFieldValue(tagField, [...(values[tagField] || []), null]);
  };

  const removeRow = (listField, tagField, index) => {
    const listArr = [...(values[listField] || [])];
    const tagArr = [...(values[tagField] || [])];

    listArr.splice(index, 1);
    tagArr.splice(index, 1);

    setFieldValue(listField, listArr);
    setFieldValue(tagField, tagArr);
  };

  const renderTable = (
    rows,
    listField,
    tagField,
    title,
    description,
    menuPlacement = "bottom"
  ) => (
    <Flex flexDirection="column" gap={6}>
      <SubTopBar title={title} titleSize="20px" titleWeight="500" />
      <Text fontSize="14px" margin={0}>{description}</Text>

      <Flex border="1px solid var(--gemcrm-border-color)" borderRadius="4px">
        <Table.Root size="sm" variant="unstyled">
          <Table.Header>
            <Table.Row>
              <Table.Cell width="45%" background="#F6F7F8">
                {__('Select A List', 'gemcrm')}
              </Table.Cell>
              <Table.Cell width="45%" background="#F6F7F8">
                {__('Select Tag', 'gemcrm')}
              </Table.Cell>
              <Table.Cell width="10%" background="#F6F7F8">
                {__('Actions', 'gemcrm')}
              </Table.Cell>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {rows.map((row, index) => (
              <Table.Row key={index}>
                <Table.Cell paddingTop={3}>
                  <Select
                    options={listOptions}
                    isClearable
                    isSearchable={false}
                    menuPlacement={menuPlacement}
                    value={listOptions.find(o => o.value === row.list_id) || null}
                    onChange={(s) =>
                      updateFieldArray(
                        listField,
                        index,
                        s?.value || null
                      )
                    }
                    components={{
                      Option: CustomOption,
                      SingleValue: CustomSingleValue,
                      Placeholder: PriorityPlaceholder,
                      IndicatorSeparator: () => null
                    }}
                  />
                </Table.Cell>

                <Table.Cell paddingTop={3}>
                  <Select
                    options={tagOptions}
                    isClearable
                    menuPlacement={menuPlacement}
                    isSearchable={false}
                    value={tagOptions.find(o => o.value === row.tag_id) || null}
                    onChange={(s) =>
                      updateFieldArray(
                        tagField,
                        index,
                        s?.value || null
                      )
                    }
                    components={{
                      Option: CustomOption,
                      SingleValue: CustomSingleValue,
                      Placeholder: PriorityPlaceholder,
                      IndicatorSeparator: () => null
                    }}
                  />
                </Table.Cell>

                <Table.Cell paddingTop={3}>
                  <Flex gap={2}>
                    {rows.length > 1 && (
                      <IconButton
                        {...secondaryBtn}
                        size="sm"
                        onClick={() =>
                          removeRow(listField, tagField, index)
                        }
                      >
                        <Span className="gemcrm-icon--minus" />
                      </IconButton>
                    )}
                    <IconButton
                      size="sm"
                      {...secondaryBtn}
                      onClick={() =>
                        addRow(listField, tagField)
                      }
                    >
                      <Span className="gemcrm-icon--plus" />
                    </IconButton>
                  </Flex>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Flex>
    </Flex>
  );

  return (
    <>
      {loading ? (
        <Preloader />) :
        (
          <>
            {renderTable(
              includeRows,
              'include_list_ids',
              'include_tag_ids',
              __('Included Contacts', 'gemcrm'),
              __('Contacts you want to include', 'gemcrm')
            )}

            {renderTable(
              excludeRows,
              'exclude_list_ids',
              'exclude_tag_ids',
              __('Excluded Contacts', 'gemcrm'),
              __('Contacts you want to exclude', 'gemcrm'),
              'top'
            )}
          </>
        )}
    </>
  );
};

export default IncludedExcludedContacts;
