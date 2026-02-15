import { Badge, Box, Flex, SimpleGrid, Span, Text, Button, HStack } from "@chakra-ui/react";
import OptionMenu from "@Components/OptionMenu";
import { deleteSequenceCampaign, fetchSequenceCampaigns } from "@Redux/Slices/SequenceSlice/SequenceSlice";
import { admin_url, useQuery } from "@Utils/helper";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { __ } from "@wordpress/i18n";
import Preloader from "@Components/Loader/Preloader";

const StatItem = ({ value, label }) => (
    <Flex direction="column" align="center">
        <Text fontWeight="bold" fontSize="lg" margin={0}>{value}</Text>
        <Text fontSize="sm" color="gray.500" margin={0}>{label}</Text>
    </Flex>
);

const EmailCard = () => {
    const dispatch = useDispatch();
    const query = useQuery();
    const queryId = query.get("id");
    const Navigate = useNavigate();

    const { campaigns: emailSequences, total = 0, per_page = 10, loading } = useSelector(state => state.emailSequences);

    const [page, setPage] = useState(1);

    useEffect(() => {
        dispatch(fetchSequenceCampaigns({ id: queryId, page, per_page }));
    }, [dispatch, queryId, page, per_page]);

    const totalPages = Math.ceil(total / per_page);

    const handlePrev = () => setPage(prev => Math.max(prev - 1, 1));
    const handleNext = () => setPage(prev => Math.min(prev + 1, totalPages));

    if (loading) {
        return <Preloader />;
    }

    return (
        <React.Fragment>
            {emailSequences.length === 0 ? (
                <Span>No Campaign Found In this Sequence</Span>
            ) : (
                <>
                    {emailSequences.map(sequence => (
                        <Box
                            key={sequence.id}
                            border="1px solid var(--gemcrm-border-color)"
                            borderRadius="md"
                            bg="white"
                            width="100%"
                            mb={4}
                        >
                            <Flex
                                align="center"
                                gap={2}
                                justify="space-between"
                                borderBottom="1px solid var(--gemcrm-border-color)"
                                padding={4}
                            >
                                <Text
                                    fontSize="16px"
                                    fontWeight="700"
                                    color="var(--gemcrm-primary-color)"
                                    margin={0}
                                    display="flex"
                                    gap={2}
                                    lineHeight="24px"
                                    onClick={() => {
                                        window.location.href =
                                            `${admin_url}admin.php?page=gemcrm-campaigns&path=email-sequences&sub=campaign&sequence_id=${sequence.parent_id}&action=edit&id=${sequence.id}`
                                    }}
                                    cursor={'pointer'}
                                >
                                    <Span className="gemcrm-icon gemcrm-icon--mail-1" />
                                    {sequence.title}
                                </Text>
                                <OptionMenu
                                    options={[
                                        {
                                            type: 'button',
                                            label: __('Edit', 'gemcrm'),
                                            icon: (
                                                <Span
                                                    className="gemcrm-icon gemcrm-icon--edit"
                                                    color="#000"
                                                />
                                            ),
                                            onClick: () => {
                                                window.location.href = `${admin_url}admin.php?page=gemcrm-campaigns&path=email-sequences&sub=campaign&sequence_id=${sequence.parent_id}&action=edit&id=${sequence.id}`;
                                            },
                                        },
                                        {
                                            type: 'button',
                                            label: __('View Details', 'gemcrm'),
                                            icon: (
                                                <Span
                                                    className="gemcrm-icon gemcrm-icon--eye"
                                                    color="#000"
                                                />
                                            ),
                                            onClick: () => {
                                                window.location.href =
                                                    `${admin_url}admin.php?page=gemcrm-campaigns&path=sequence-reports&sub=campaign&sequence_id=${sequence.parent_id}&id=${sequence.id}`;
                                            },
                                        },
                                        {
                                            type: 'button',
                                            suffix: 'trash',
                                            label: __('Delete', 'gemcrm'),
                                            icon: (
                                                <span className="gemcrm-icon gemcrm-icon--trash-two" />
                                            ),
                                            onClick: () => dispatch(deleteSequenceCampaign({ id: sequence.id })),
                                        },
                                    ]}
                                />
                            </Flex>

                            <Flex
                                justify="space-between"
                                align="center"
                                p={4}
                                borderBottom="1px solid var(--gemcrm-border-color)"
                            >
                                <Box>
                                    <Text fontSize="sm" color="gray.500" margin={0}>
                                        {sequence.pre_header || "No Pre-header Text Provided"}
                                    </Text>
                                    <Text fontWeight="extrabold" fontSize="md" margin={0}>
                                        {sequence.subject}
                                    </Text>
                                </Box>

                                {/* <Text colorScheme="blue" variant="subtle" margin={0}>
                                    Starts
                                    <Span className="gemcrm-icon gemcrm-icon--down" />
                                </Text> */}
                            </Flex>
                        </Box>
                    ))}

                    {totalPages > 1 && (
                        <HStack spacing={2} justify="center" mt={4}>
                            <Button onClick={handlePrev} isDisabled={page === 1}>Prev</Button>
                            {[...Array(totalPages)].map((_, idx) => (
                                <Button
                                    key={idx}
                                    size="sm"
                                    colorScheme={page === idx + 1 ? "blue" : "gray"}
                                    onClick={() => setPage(idx + 1)}
                                >
                                    {idx + 1}
                                </Button>
                            ))}
                            <Button onClick={handleNext} isDisabled={page === totalPages}>Next</Button>
                        </HStack>
                    )}
                </>
            )
            }
        </React.Fragment >
    );
};

export default EmailCard;
