import React, { useEffect, useState } from 'react';
import { Table, Checkbox, Spinner, Box, Flex, Text } from '@chakra-ui/react';
import ReactModal from '@Components/Modal/ReactModal';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRecurringCampaignById, attachRecurringLabel, detachRecurringLabel } from '@Redux/Slices/recurringCampaignSlice/recurringCampaignSlice';
import { fetchLabels } from '@Redux/Slices/LabelSlice/LabelSlice';
import { __ } from '@wordpress/i18n';
import StatusOptions from '@Components/StatusOptions';

const statusArray = [
    { label: __('Draft', 'gemcrm'), value: 'draft' },
    { label: __('Published', 'gemcrm'), value: 'published' },
];

export const ApplyLabel = ({ RecurringId, isOpen, onClose }) => {
    const dispatch = useDispatch();
    const [selectedLabels, setSelectedLabels] = useState([]);
    const { records: labels, loading } = useSelector(state => state.label);

    useEffect(() => {
        if (isOpen) {
            dispatch(fetchLabels());
            dispatch(fetchRecurringCampaignById(RecurringId)).then(({ payload }) => {
                setSelectedLabels(payload.labels.map(item => item.id));
            })
        }
    }, []);

    const handleCheckboxChange = (labelId, checked) => {
        let isChecked = checked.checked;
        let updated;

        if (isChecked) {
            updated = [...selectedLabels, labelId];
            dispatch(attachRecurringLabel({
                recurringId: RecurringId,
                labelId: labelId
            }));
        } else {
            updated = selectedLabels.filter(id => id !== labelId);
            dispatch(detachRecurringLabel({
                recurringId: RecurringId,
                labelId: labelId
            }));
        }
        setSelectedLabels(updated);
    };



    return (
        <ReactModal isOpen={isOpen} onRequestClose={onClose} title="Apply Labels">
            {loading && <Spinner />}
            <Box border='1px solid var(--gemcrm-border-color)'>
                <Table.Root size="sm" variant='unstyled'>
                    <Table.Header>
                        <Table.Row>
                            <Table.Cell
                                background='#F6F7F8'
                                paddingBlock={3}
                                borderLeftRadius='4px'
                                className='gemcrm-title'
                                // width='3/7'
                                paddingLeft={2}
                            >
                                {__('Attach', 'gemcrm')}
                            </Table.Cell>
                            <Table.Cell
                                background='#F6F7F8'
                                paddingBlock={3}
                                borderLeftRadius='4px'
                                className='gemcrm-title'
                                // width='3/7'
                                paddingLeft={2}
                            >
                                {__(' Label Title', 'gemcrm')}
                            </Table.Cell>
                            <Table.Cell
                                border='none'
                                background='#F6F7F8'
                                paddingBlock={2}
                                className='gemcrm-title'
                            // width='2/7'

                            >
                                {__('Slug', 'gemcrm')}
                            </Table.Cell>

                            <Table.Cell
                                background='#F6F7F8'
                                border='none'
                                paddingBlock={2}
                                className='gemcrm-title'
                                width='20%'
                                paddingLeft={10}
                            >
                                {__('Status', 'gemcrm')}
                            </Table.Cell>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        {
                            labels.length === 0 ?
                                <Table.Row>
                                    <Table.Cell
                                        colSpan={4}
                                        paddingBlock={10}

                                    >
                                        <Flex
                                            flexDirection='column'
                                            alignItems='center'
                                            gap={2}

                                        >
                                            <Text margin={0} className='gemcrm-title'>
                                                {__('  No Data Available!!!', 'gemcrm')}
                                            </Text>
                                            <Text margin={0} className='gemcrm-sub-title'>
                                                {__("Please, create label to see the available list here.", 'gemcrm')}
                                            </Text>
                                        </Flex>
                                    </Table.Cell>
                                </Table.Row>

                                :
                                (
                                    labels.map(item =>
                                        <Table.Row key={item.id}>
                                            <Table.Cell background='#FFF'
                                                borderBottom='1px solid var(--gemcrm-border-color)'
                                                paddingBlock={6} color='var(--gemcrm-primary-color)'
                                                paddingLeft={2}
                                            >
                                                <Checkbox.Root
                                                    checked={selectedLabels.includes(item.id)}
                                                    onCheckedChange={(checked) => handleCheckboxChange(item.id, checked)}
                                                >
                                                    <Checkbox.Control />
                                                    <Checkbox.HiddenInput />
                                                </Checkbox.Root>

                                            </Table.Cell>
                                            <Table.Cell background='#FFF'
                                                borderBottom='1px solid var(--gemcrm-border-color)'
                                                paddingBlock={6} color='var(--gemcrm-primary-color)'
                                                paddingLeft={2}
                                            >
                                                {__(item.title, 'gemcrm')}
                                            </Table.Cell>
                                            <Table.Cell
                                                background='#FFF'
                                                borderBottom='1px solid var(--gemcrm-border-color)'
                                            >
                                                {__(item.slug, 'gemcrm')}
                                            </Table.Cell>
                                            <Table.Cell
                                                background='#FFF'
                                                borderBottom='1px solid var(--gemcrm-border-color)'
                                                textAlign='center'
                                                width='30%' F

                                            >
                                                <StatusOptions
                                                    value={item.status}
                                                    options={{ items: statusArray }}
                                                    onChangeHandler={(newStatus) => {
                                                        dispatch(updateLabel({ id: item.id, data: { status: newStatus } }));
                                                    }}
                                                    suffix="label-dropdown"
                                                />
                                            </Table.Cell>
                                        </Table.Row>
                                    )
                                )
                        }
                    </Table.Body>
                </Table.Root>
            </Box>
        </ReactModal>
    );
};
