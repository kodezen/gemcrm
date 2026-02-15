import React, { useEffect, useRef } from 'react';
import { useFormikContext } from 'formik';
import { useDispatch, useSelector } from 'react-redux';
import { Table, Flex, Text, IconButton, Span } from '@chakra-ui/react';
import Select from 'react-select';
import { __ } from '@wordpress/i18n';
import HeadingTopbar from '@Components/TopBar/HeadingTopbar';
import SubTopBar from '@Components/SubTopBar';
import {
  CustomOption,
  CustomSingleValue,
  PriorityPlaceholder
} from '@Components/GEMCRMSelects';
import { fetchLists } from '@Redux/Slices/ListsSlice/ListsSlice';
import { fetchTags } from '@Redux/Slices/TagsSlice/TagsSlice';
import Preloader from '@Components/Loader/Preloader';

const Recipients = () => {
  const { values, setFieldValue } = useFormikContext();
  const dispatch = useDispatch();

  const { currentRecurringCampaign: initialData, loading } = useSelector(
    state => state.recurringCampaign
  );

  const lists = useSelector(state => state.lists.records);
  const tags = useSelector(state => state.tags.records);

  const isInitialized = useRef(false);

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
  }, [initialData, setFieldValue]);

  const listOptions = lists.map(l => ({ value: l.id, label: l.title }));
  const tagOptions = tags.map(t => ({ value: t.id, label: t.title }));

  const buildRows = (listIds = [], tagIds = []) => {
    const checkArray = arr => (Array.isArray(arr) ? arr : []);
    const listIdsSafe = checkArray(listIds);
    const tagIdsSafe = checkArray(tagIds);

    const max = Math.max(listIdsSafe.length, tagIdsSafe.length, 1);
    return Array.from({ length: max }).map((_, i) => ({
      list_id: listIdsSafe[i] || null,
      tag_id: tagIdsSafe[i] || null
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

  const RecipientTable = ({
    rows,
    listField,
    tagField,
    title,
    description,
    menuPlacement = "bottom"
  }) => (
    <Flex flexDirection="column" gap={6} marginBottom={6}>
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
                    onChange={s =>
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
                    onChange={s =>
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
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          removeRow(listField, tagField, index)
                        }
                      >
                        <Span className="gemcrm-icon--minus" />
                      </IconButton>
                    )}
                    <IconButton
                      size="sm"
                      variant="outline"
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
        <Flex
          minHeight={'400px'}
        >
          <Preloader />
        </Flex>
      ) : (
        <>
          <RecipientTable
            rows={includeRows}
            listField="include_list_ids"
            tagField="include_tag_ids"
            title={__('Included Contacts', 'gemcrm')}
            description={__(
              'Select Lists and Tags that you want to send emails for this campaign.',
              'gemcrm'
            )}
          />

          <RecipientTable
            rows={excludeRows}
            listField="exclude_list_ids"
            tagField="exclude_tag_ids"
            title={__('Excluded Contacts', 'gemcrm')}
            description={__(
              'Select Lists and Tags that you want to exclude from this campaign.',
              'gemcrm'
            )}
            menuPlacement='top'
          />
        </>
      )
      }
    </>
  );
};

export default Recipients;