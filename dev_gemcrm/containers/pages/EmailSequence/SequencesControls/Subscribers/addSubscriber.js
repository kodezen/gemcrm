import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Select from 'react-select';
import { Box, Button, Flex, IconButton, Span, Table, Text } from '@chakra-ui/react';
import { __ } from '@wordpress/i18n';
import Preloader from '@Components/Loader/Preloader';
import { CustomOption, CustomSingleValue, PriorityPlaceholder } from '@Components/GEMCRMSelects';
import { primaryBtn, secondaryBtn } from '../../../../../../assets/chakra';
import { fetchLists } from '@Redux/Slices/ListsSlice/ListsSlice';
import { fetchTags } from '@Redux/Slices/TagsSlice/TagsSlice';
import { updateEmailSequence } from '@Redux/Slices/SequenceSlice/SequenceSlice';
import SubTopBar from '@Components/SubTopBar';

export const AddSubscriber = ({ id }) => {
    const dispatch = useDispatch();

    const lists = useSelector(state => state.lists.records);
    const tags = useSelector(state => state.tags.records);
    const { currentSequence: initialData, loading } = useSelector(state => state.emailSequences);

    const [includeListIds, setIncludeListIds] = useState([]);
    const [includeTagIds, setIncludeTagIds] = useState([]);
    const [excludeListIds, setExcludeListIds] = useState([]);
    const [excludeTagIds, setExcludeTagIds] = useState([]);

    useEffect(() => {
        if (!lists.length) dispatch(fetchLists());
        if (!tags.length) dispatch(fetchTags());
    }, []);

    useEffect(() => {
        if (!initialData) return;

        setIncludeListIds(initialData.included_lists?.map(l => l.id) || []);
        setIncludeTagIds(initialData.included_tags?.map(t => t.id) || []);
        setExcludeListIds(initialData.excluded_lists?.map(l => l.id) || []);
        setExcludeTagIds(initialData.excluded_tags?.map(t => t.id) || []);
    }, [initialData]);

    const listOptions = lists.map(l => ({ value: l.id, label: l.title }));
    const tagOptions = tags.map(t => ({ value: t.id, label: t.title }));

    const buildRows = (listIds = [], tagIds = []) => {
        const max = Math.max(listIds.length, tagIds.length, 1);
        return Array.from({ length: max }).map((_, i) => ({
            list_id: listIds[i] ?? null,
            tag_id: tagIds[i] ?? null,
        }));
    };

    const includeRows = buildRows(includeListIds, includeTagIds);
    const excludeRows = buildRows(excludeListIds, excludeTagIds);

    // Update array
    const updateFieldArray = (type, index, value, section) => {
        if (section === 'include') {
            if (type === 'list') {
                const arr = [...includeListIds];
                arr[index] = value;
                setIncludeListIds(arr.filter(Boolean));
            } else {
                const arr = [...includeTagIds];
                arr[index] = value;
                setIncludeTagIds(arr.filter(Boolean));
            }
        } else {
            if (type === 'list') {
                const arr = [...excludeListIds];
                arr[index] = value;
                setExcludeListIds(arr.filter(Boolean));
            } else {
                const arr = [...excludeTagIds];
                arr[index] = value;
                setExcludeTagIds(arr.filter(Boolean));
            }
        }
    };

    // Add / remove row
    const addRow = (section) => {
        if (section === 'include') {
            setIncludeListIds([...includeListIds, null]);
            setIncludeTagIds([...includeTagIds, null]);
        } else {
            setExcludeListIds([...excludeListIds, null]);
            setExcludeTagIds([...excludeTagIds, null]);
        }
    };

    const removeRow = (index, section) => {
        if (section === 'include') {
            const listArr = [...includeListIds];
            const tagArr = [...includeTagIds];
            listArr.splice(index, 1);
            tagArr.splice(index, 1);
            setIncludeListIds(listArr);
            setIncludeTagIds(tagArr);
        } else {
            const listArr = [...excludeListIds];
            const tagArr = [...excludeTagIds];
            listArr.splice(index, 1);
            tagArr.splice(index, 1);
            setExcludeListIds(listArr);
            setExcludeTagIds(tagArr);
        }
    };

    // Submit handler
    const handleSubmit = () => {
        dispatch(updateEmailSequence({
            id: id,
            data: {
                include_list_ids: includeListIds,
                include_tag_ids: includeTagIds,
                exclude_list_ids: excludeListIds,
                exclude_tag_ids: excludeTagIds,
            }
        })).then(() => {
        });
    };

    const renderTable = (rows, section, title, description) => (
        <Flex flexDirection="column" gap={6} mt={6}>
            <SubTopBar title={__(title, 'gemcrm')} titleSize="20px" titleWeight="500" />
            <Text fontSize="14px" margin={0}>{__(description, 'gemcrm')}</Text>

            <Flex border="1px solid var(--gemcrm-border-color)" borderRadius="4px">
                <Table.Root size="sm" variant="unstyled">
                    <Table.Header>
                        <Table.Row>
                            <Table.Cell width="45%" background="#F6F7F8">{__('Select A List', 'gemcrm')}</Table.Cell>
                            <Table.Cell width="45%" background="#F6F7F8">{__('Select Tag', 'gemcrm')}</Table.Cell>
                            <Table.Cell width="10%" background="#F6F7F8">{__('Actions', 'gemcrm')}</Table.Cell>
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
                                        value={listOptions.find(o => o.value === row.list_id) || null}
                                        onChange={s => updateFieldArray('list', index, s?.value || null, section)}
                                        components={{ Option: CustomOption, SingleValue: CustomSingleValue, Placeholder: PriorityPlaceholder, IndicatorSeparator: () => null }}
                                    />
                                </Table.Cell>

                                <Table.Cell paddingTop={3}>
                                    <Select
                                        options={tagOptions}
                                        isClearable
                                        isSearchable={false}
                                        value={tagOptions.find(o => o.value === row.tag_id) || null}
                                        onChange={s => updateFieldArray('tag', index, s?.value || null, section)}
                                        components={{ Option: CustomOption, SingleValue: CustomSingleValue, Placeholder: PriorityPlaceholder, IndicatorSeparator: () => null }}
                                    />
                                </Table.Cell>

                                <Table.Cell paddingTop={3}>
                                    <Flex gap={2}>
                                        {rows.length > 1 && (
                                            <IconButton {...secondaryBtn} size="sm" onClick={() => removeRow(index, section)}>
                                                <Span className="gemcrm-icon--minus" />
                                            </IconButton>
                                        )}
                                        <IconButton {...secondaryBtn} size="sm" onClick={() => addRow(section)}>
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
                <Preloader />
            ) : (
                <Flex flexDirection={'column'} width={'100%'}>
                    {renderTable(includeRows, 'include', 'Included Subscribers', 'Subscribers you want to include')}
                    {renderTable(excludeRows, 'exclude', 'Excluded Subscribers', 'Subscribers you want to exclude')}
                    <Box mt={4}>
                        <Button {...primaryBtn} onClick={handleSubmit}>{__('Save Subscribers', 'gemcrm')}</Button>
                    </Box>
                </Flex>
            )}
        </>
    );
};
