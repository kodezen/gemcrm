import React, { useEffect, useRef, useState } from "react";
import { Box, Text, Flex, Button } from "@chakra-ui/react";
import { FiMove } from "react-icons/fi";
import { __ } from "@wordpress/i18n";
import {
  DndContext,
  closestCenter,
} from "@dnd-kit/core";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";
import ListAppliedModal from "../ListAppliedModal";
import ReactModalFormik from "@Components/Modal/ReactModalFormik";
import CreateFromAction from "./CreateFromAction";


const AutomationNode = (props) => {
  const [nodes, setNodes] = useState([
    // {
    //   type: 'goal',
    //   data: {
    //     automation_name
    //       : __("Hello", "gemcrm"),
    //     internal_description: __("Set Lists", "gemcrm"),
    //   },
    // },
    // {
    //   type: "condition",
    //   data: {
    //     automation_name
    //       : "Check Condition",
    //     internal_description: "Set Condition",
    //   },
    //   noCondition: [
    //     {
    //       id: '1',
    //       automation_name
    //         : __("Apply Company", "gemcrm"),
    //       internal_description: __("Set Companies", "gemcrm"),
    //     },
    //     {
    //       id: '2',
    //       automation_name
    //         : __("lol", "gemcrm"),
    //       internal_description: __("Set Companies", "gemcrm"),
    //     },
    //   ],
    //   yesCondition: [
    //     {
    //       id: '1',
    //       automation_name
    //         : __("Wait X Days/Hours", "gemcrm"),
    //       internal_description: __("Wait 3 Days", "gemcrm"),
    //     },
    //     {
    //       id: '2',
    //       automation_name
    //         : __("Apply Tag", "gemcrm"),
    //       internal_description: __("Template", "gemcrm"),
    //     },
    //   ]
    // },
  ]);
  const [openMenuIndex, setOpenMenuIndex] = useState({ no: null, yes: null });
  const [openGoalMenuIndex, setGoalOpenMenuIndex] = useState(null);
  const [addMenuIndex, setAddMenuIndex] = useState(null);
  const [listAppliedModal, setListAppliedModal] = useState(false);
  const [modalItem, setModalItem] = useState({});
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalModalNodeIndex, setGoalModalNodeIndex] = useState(null);
  const [goalFromCondition, setGoalFromCondition] = useState(null);
  const goalMenuRef = useRef(null);
  const actionMenuRef = useRef(null);
  const addMenuRef = useRef(null);

  const openGoalModal = (index) => {
    setGoalModalNodeIndex(index);
    setShowGoalModal(true);
  };

  const closeGoalModal = () => {
    setShowGoalModal(false);
    setGoalModalNodeIndex(null);
  };
  const openGoalFromCondition = (nodeIndex, conditionType) => {
    setGoalModalNodeIndex(nodeIndex);
    setGoalFromCondition(conditionType);
    setShowGoalModal(true);
  };

  const handleCreateGoal = (values) => {
    if (goalModalNodeIndex === null) return;

    const newNodes = [...nodes];
    const newGoal = {
      type: "goal",
      data: {
        id: `goal-${Date.now()}`,
        automation_name: values.automation_name || __("New Goal", "gemcrm"),
        internal_description: __("Set Lists", "gemcrm"),
      },
    };
    const conditionAction = {
      id: `goal-${Date.now()}`,
      automation_name: values.automation_name || __("New Goal", "gemcrm"),
      internal_description: __("Set Lists", "gemcrm"),
    }
    if (goalFromCondition === "no") {
      newNodes[goalModalNodeIndex].noCondition.push(
        conditionAction
      );
    } else if (goalFromCondition === "yes") {
      newNodes[goalModalNodeIndex].yesCondition.push(
        conditionAction
      );
    }
    if (goalFromCondition) {
      setNodes(newNodes)
    } else {
      setNodes((prev) => {
        const updated = [...prev];
        updated.splice(goalModalNodeIndex + 1, 0, newGoal);
        setAddMenuIndex(null)
        return updated;
      });
    }
    setModalItem(newGoal.data);
    setListAppliedModal(true);
    setGoalFromCondition(null);
    closeGoalModal();
  };



  const openListAppliedModal = () => {
    setListAppliedModal(true);
  }

  const closeListAppliedModal = () => {
    setListAppliedModal(false);
    setModalItem({})
  }
  const cloneAction = (nodeIndex, conditionType, actionIndex) => {
    setNodes((prevNodes) => {
      return prevNodes.map((node, nIdx) => {
        if (nIdx !== nodeIndex) return node;

        const targetArray =
          conditionType === "no" ? [...node.noCondition] : [...node.yesCondition];

        if (actionIndex < 0 || actionIndex >= targetArray.length) return node;

        const clonedItem = JSON.parse(JSON.stringify(targetArray[actionIndex]));
        clonedItem.id = Date.now().toString();

        targetArray.splice(actionIndex + 1, 0, clonedItem);
        setOpenMenuIndex({ no: null, yes: null })
        return {
          ...node,
          noCondition: conditionType === "no" ? targetArray : node.noCondition,
          yesCondition: conditionType === "yes" ? targetArray : node.yesCondition,

        };
      });
    });
  };

  const deleteAction = (nodeIndex, conditionType, actionIndex) => {
    setNodes((prevNodes) =>
      prevNodes.map((node, nIdx) => {
        if (nIdx !== nodeIndex) return node;
        const targetArray =
          conditionType === "no" ? [...node.noCondition] : [...node.yesCondition];

        if (actionIndex < 0 || actionIndex >= targetArray.length) return node;
        const filteredArray = targetArray.filter((_, idx) => idx !== actionIndex);

        return {
          ...node,
          noCondition: conditionType === "no" ? filteredArray : node.noCondition,
          yesCondition: conditionType === "yes" ? filteredArray : node.yesCondition,
        };
      })
    );
    setOpenMenuIndex({ no: null, yes: null });
  };

  const addNodeCondition = (index, type) => {
    const newNodes = [...nodes];
    let newNode = null;

    if (type === "condition") {
      newNode = {
        id: `condition-${Date.now()}`,
        type: "condition",
        data: {
          automation_name
            : __("New Condition", "gemcrm"),
          internal_description: __("Set Condition", "gemcrm"),
        },
        noCondition: [],
        yesCondition: [],
      };
    }

    newNodes.splice(index + 1, 0, newNode);
    setNodes(newNodes);
    setAddMenuIndex(null);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (goalMenuRef.current && !goalMenuRef.current.contains(e.target)) {
        setGoalOpenMenuIndex(null);
      }

      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
        setOpenMenuIndex({ no: null, yes: null });
      }
      if (addMenuRef.current && !addMenuRef.current.contains(e.target)) {
        setAddMenuIndex(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const SortableActionItem = ({
    id,
    children,
  }) => {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
    } = useSortable({ id });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
    };

    return (
      <Box ref={setNodeRef} style={style} position="relative">
        <Box
          position="absolute"
          left="-20px"
          top="25px"
          cursor="grab"
          {...attributes}
          {...listeners}
        >
          <FiMove />
        </Box>

        {children}
      </Box>
    );
  };

  const onDragEnd = (event, nodeIndex, type) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setNodes((prev) =>
      prev.map((node, i) => {
        if (i !== nodeIndex) return node;

        const list =
          type === "no"
            ? [...node.noCondition]
            : [...node.yesCondition];

        const oldIndex = list.findIndex((x) => x.id === active.id);
        const newIndex = list.findIndex((x) => x.id === over.id);

        const sorted = arrayMove(list, oldIndex, newIndex);

        return {
          ...node,
          noCondition: type === "no" ? sorted : node.noCondition,
          yesCondition: type === "yes" ? sorted : node.yesCondition,
        };
      })
    );
  };
  const onSubmitHandler = (values, actions) => {
    actions.setSubmitting(true);

    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        if (node.type === "goal" && node.data?.id === modalItem?.id) {
          return {
            ...node,
            data: {
              ...node.data,
              automation_name: values.automation_name,
              internal_description: values.internal_description,
            },
          };
        }
        if (node.type === "condition") {
          const updateChild = (item) =>
            item.id === modalItem?.id
              ? {
                ...item,
                automation_name: values.automation_name,
                internal_description: values.internal_description,
              }
              : item;

          return {
            ...node,
            noCondition: node.noCondition?.map(updateChild),
            yesCondition: node.yesCondition?.map(updateChild),
          };
        }

        return node;
      })
    );

    actions.setSubmitting(false);
    closeListAppliedModal();
  };
  const autoModalRef = useRef(false);
  useEffect(() => {
    if (autoModalRef.current) return;

    if (nodes.length === 0) {
      autoModalRef.current = true;
      openGoalModal(0);
    }
  }, [nodes]);
  const cloneGoalNode = (nodeIndex) => {
    setNodes((prev) => {
      const cloned = JSON.parse(JSON.stringify(prev[nodeIndex]));
      cloned.data.id = `goal-${Date.now()}`;

      const updated = [...prev];
      updated.splice(nodeIndex + 1, 0, cloned);
      return updated;
    });

    setOpenMenuIndex({ no: null, yes: null });
  };
  const deleteGoalNode = (nodeIndex) => {
    setNodes((prev) => prev.filter((_, idx) => idx !== nodeIndex));
    setOpenMenuIndex({ no: null, yes: null });
  };
  return (
    <Box width="100%" margin='20px 0'>
      {nodes.map((item, nodeIndex) => {
        if (item.type === "goal") {
          return (
            <Box key={nodeIndex} className="action" width="256px" margin="0 auto" position="relative">
              <Box
                w="250px"
                bg="purple.50"
                border="1px"
                borderColor="purple.200"
                borderRadius="md"
                p={3}
                boxShadow="sm"
                position="relative"
                onClick={() => {
                  openListAppliedModal(item);
                  setModalItem(item?.data);
                }}
              >
                <Text margin="0" textAlign="center">{item.data.automation_name}</Text>
                <Text margin="0" textAlign="center">{item.data.internal_description}</Text>
                {
                  nodeIndex !== 0 && <Box ref={goalMenuRef} position="absolute" top="15px" right="10px">
                    <Box
                      onClick={(e) => {
                        e.stopPropagation();
                        setGoalOpenMenuIndex(nodeIndex);
                      }}
                      cursor="pointer"
                    >
                      <Text margin='0' fontSize="20px">⋮</Text>
                    </Box>

                    {openGoalMenuIndex === nodeIndex && (
                      <Box
                        position="absolute"
                        top="30px"
                        right="0"
                        bg="white"
                        border="1px solid #ddd"
                        borderRadius="6px"
                        p="6px"
                        zIndex={999}
                        width="120px"
                        boxShadow="0px 2px 6px rgba(0,0,0,0.15)"
                      >
                        <Box onMouseDown={(e) => { e.stopPropagation(); cloneGoalNode(nodeIndex); }} p="6px 10px" cursor="pointer" borderBottom="1px solid #eee">
                          <Text margin="0" >Clone</Text>
                        </Box>
                        <Box onMouseDown={(e) => { e.stopPropagation(); deleteGoalNode(nodeIndex); }} p="6px 10px" cursor="pointer" color="red.500">
                          <Text margin="0">Delete</Text>
                        </Box>
                      </Box>
                    )}
                  </Box>
                }

              </Box>
              <Box className="add-item-line" height="68px" width="2px" bg="black" margin="0 auto" />
              <Flex justifyContent="center" cursor="pointer"  onClick={() => setAddMenuIndex(addMenuIndex === nodeIndex ? null : nodeIndex)}>
                {/* Plus Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <g clipPath="url(#clip0_59_201526)">
                    <path d="M13.9993 8C13.9993 4.6863 11.3131 2.00001 7.99935 2.00001C4.68564 2.00001 1.99935 4.6863 1.99935 8C1.99935 11.3137 4.68564 14 7.99935 14C11.3131 14 13.9993 11.3137 13.9993 8ZM7.33268 10.6667V8.66667H5.33268C4.96449 8.66667 4.66602 8.36819 4.66602 8C4.66602 7.63181 4.96449 7.33334 5.33268 7.33334H7.33268V5.33334C7.33268 4.96515 7.63116 4.66667 7.99935 4.66667C8.36754 4.66667 8.66602 4.96515 8.66602 5.33334V7.33334H10.666C11.0342 7.33334 11.3327 7.63181 11.3327 8C11.3327 8.36819 11.0342 8.66667 10.666 8.66667H8.66602V10.6667C8.66602 11.0349 8.36754 11.3333 7.99935 11.3333C7.63116 11.3333 7.33268 11.0349 7.33268 10.6667ZM15.3327 8C15.3327 12.0501 12.0494 15.3333 7.99935 15.3333C3.94926 15.3333 0.666016 12.0501 0.666016 8C0.666016 3.94992 3.94926 0.666672 7.99935 0.666672C12.0494 0.666672 15.3327 3.94992 15.3327 8Z" fill="#006BFF" />
                  </g>
                  <defs>
                    <clipPath id="clip0_59_201526">
                      <rect width="16" height="16" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
              </Flex>
              {addMenuIndex === nodeIndex && (
                <Box
                  position="absolute"
                  top="68px"
                  left="85%"
                  transform="translateX(-50%)"
                  width="142px"
                  bg="white"
                  border="1px solid #ddd"
                  borderRadius="6px"
                  p="6px"
                  zIndex={999}
                  boxShadow="0px 2px 6px rgba(0,0,0,0.15)"
                  ref={addMenuRef}
                >
                  <Box  p="6px 10px" cursor="pointer" onClick={() => openGoalModal(nodeIndex)}>
                    <Text margin={0}>Add Goal</Text>
                  </Box>
                  <Box p="6px 10px" cursor="pointer" onClick={() => addNodeCondition(nodeIndex, "condition")}>
                    <Text margin={0}>Add Condition</Text>
                  </Box>
                </Box>
              )}
            </Box>

          );
        }

        if (item.type === "condition") {
          return (
            <Box key={nodeIndex} className="condition" width='256px' margin='0 auto'>
              <Box
                w="250px"
                bg="purple.50"
                border="1px"
                position="relative"
                borderColor="purple.200"
                borderRadius="md"
                p={3}
                boxShadow="sm"
                onClick={() => {
                  openListAppliedModal()
                  setModalItem(item?.data)
                }}
              >
                <Text margin='0' textAlign='center'>{item.data.automation_name
                }</Text>
                <Text textAlign='center' margin='0'>{item.data.internal_description}</Text>
                <Box ref={goalMenuRef} position="absolute" top="15px" right="10px">
                  <Box
                    onClick={(e) => {
                      e.stopPropagation();
                      setGoalOpenMenuIndex(nodeIndex);
                    }}
                    cursor="pointer"
                  >
                    <Text margin='0' fontSize="20px">⋮</Text>
                  </Box>

                  {openGoalMenuIndex === nodeIndex && (
                    <Box
                      position="absolute"
                      top="30px"
                      right="0"
                      bg="white"
                      border="1px solid #ddd"
                      borderRadius="6px"
                      p="6px"
                      zIndex={999}
                      width="120px"
                      boxShadow="0px 2px 6px rgba(0,0,0,0.15)"
                    >
                      <Box  onMouseDown={(e) => { e.stopPropagation(); cloneGoalNode(nodeIndex); }} p="6px 10px" cursor="pointer" borderBottom="1px solid #eee">
                        <Text margin="0">Clone</Text>
                      </Box>
                      <Box  onMouseDown={(e) => { e.stopPropagation(); deleteGoalNode(nodeIndex); }} p="6px 10px" cursor="pointer" color="red.500">
                        <Text margin="0">Delete</Text>
                      </Box>
                    </Box>
                  )}
                </Box>
              </Box>

              <Box className="conditional-point" >
                <Box className="conditional-point-path-left"
                  borderWidth="2px 0 0 2px"
                  borderStyle="solid"
                  borderTopColor="rgb(47, 41, 37)"
                  borderLeftColor="rgb(47, 41, 37)"
                  w="81px"
                  h="140.188px"
                  p="8px 20px 0 0"
                  fontWeight="600"
                  m='-30px 0 0 -82px'
                  borderTopLeftRadius="20px"
                >
                  <Text as="span"
                    bg="#fff"
                    border="2px solid #f7adad"
                    borderRadius="50%"
                    boxShadow="0 0 10px rgba(0,0,0,.1)"
                    display="inline-block"
                    h="35px"
                    w="35px"
                    lineHeight="30px"
                    m='60px 0 0 -18px'
                    textAlign="center"
                  >
                    No
                  </Text>
                </Box>
                <Box className="conditional-point-path-right"
                  borderWidth="2px 2px 0 0"
                  borderStyle="solid"
                  borderTopColor="rgb(47, 41, 37)"
                  borderRightColor="rgb(47, 41, 37)"
                  w="81px"
                  h="140.188px"
                  p="8px 0 0 20px"
                  fontWeight="600"
                  borderTopRightRadius="20px"
                  m='-140px 0 0 251px'
                >
                  <Text as="span"
                    bg="#fff"
                    border="2px solid #f7adad"
                    borderRadius="50%"
                    boxShadow="0 0 10px rgba(0,0,0,.1)"
                    display="inline-flex"
                    alignItems="center"
                    justifyContent="center"
                    h="35px"
                    w="35px"
                    textAlign="center"
                    m='43px 0 0 45px'
                  >
                    Yes
                  </Text>
                </Box>
              </Box>

              <Flex className="condition_wrapper" marginLeft='-232px' width='900px' gap='113px'>

                {/* NO Condition */}
                <Flex className="condition-no"
                  bg="#f7fafc"
                  border="1px solid #c2c2c2"
                  borderRadius="5px"
                  boxShadow="0 0 30px rgba(22, 33, 74, 0)"
                  p="15px"
                  width='300px'
                  gap='12px'
                  flexDirection='column'
                >
                  <DndContext
                    collisionDetection={closestCenter}
                    onDragEnd={(e) => onDragEnd(e, nodeIndex, "no")}
                  >
                    <SortableContext
                      items={item.noCondition.map((x) => x.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      {item.noCondition.map((noItem, i) => (
                        <SortableActionItem key={noItem.id} id={noItem.id}>
                          <Box
                            bg="purple.50"
                            border="1px"
                            borderColor="purple.200"
                            borderRadius="md"
                            p={3}
                            boxShadow="sm"
                            onClick={() => {
                              openListAppliedModal()
                              setModalItem(noItem)
                            }}
                          >
                            <Text m="0" textAlign="center">{noItem.automation_name
                            }</Text>
                            <Text m="0" textAlign="center">{noItem.internal_description}</Text>

                            <Box position="absolute" top="-5px" right="10px">
                              <Box
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenMenuIndex({ ...openMenuIndex, no: openMenuIndex.no === i ? null : i });
                                }}
                                cursor="pointer"
                              >
                                <Text fontSize="20px">⋮</Text>
                              </Box>

                              {openMenuIndex.no === i && (
                                <Box
                                  position="absolute"
                                  top="41px"
                                  right="0"
                                  bg="white"
                                  border="1px solid #ddd"
                                  borderRadius="6px"
                                  p="6px"
                                  zIndex={999}
                                  width="auto"
                                  boxShadow="0px 2px 6px rgba(0,0,0,0.15)"
                                  pointerEvents='auto'
                                >
                                  <Box onMouseDown={(e) => {
                                      e.stopPropagation();
                                      cloneAction(nodeIndex, "no", i)
                                    }} p="6px 10px" cursor="pointer" borderBottom="1px solid #eee">
                                    <Text margin='0' >Clone</Text>
                                  </Box>
                                  <Box onMouseDown={(e) => {
                                      e.stopPropagation();
                                      deleteAction(nodeIndex, "no", i)
                                    }} p="6px 10px" cursor="pointer" color="red.500">
                                    <Text margin='0' >Delete</Text>
                                  </Box>
                                </Box>
                              )}
                            </Box>
                          </Box>
                        </SortableActionItem>
                      ))}
                    </SortableContext>
                  </DndContext>

                  <Flex justify="center" pointerEvents='auto' padding={0} mb='10px'>
                    <Button onClick={() => openGoalFromCondition(nodeIndex, 'no')}>+ Add Action</Button>
                  </Flex>
                </Flex>
                <Flex className="condition-yes"
                  bg="#f7fafc"
                  border="1px solid #c2c2c2"
                  borderRadius="5px"
                  boxShadow="0 0 30px rgba(22, 33, 74, 0)"
                  p="15px"
                  width='300px'
                  flexDirection='column'
                  gap='12px'
                >
                  <DndContext
                    collisionDetection={closestCenter}
                    onDragEnd={(e) => onDragEnd(e, nodeIndex, "yes")}
                  >
                    <SortableContext
                      items={item.yesCondition.map((x) => x.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      {item.yesCondition.map((yesItem, i) => (
                        <SortableActionItem key={yesItem.id} id={yesItem.id}>
                          <Box
                            bg="purple.50"
                            border="1px"
                            borderColor="purple.200"
                            borderRadius="md"
                            p={3}
                            boxShadow="sm"
                            onClick={() => {
                              openListAppliedModal()
                              setModalItem(yesItem)
                            }}
                          >
                            <Text m="0" textAlign="center">{yesItem.automation_name
                            }</Text>
                            <Text m="0" textAlign="center">{yesItem.internal_description}</Text>
                            <Box pointerEvents='auto' position="absolute" top="-5px" right="10px">
                              <Box
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenMenuIndex({ ...openMenuIndex, yes: openMenuIndex.yes === i ? null : i });
                                }}
                                cursor="pointer"
                              >
                                <Text fontSize="20px">⋮</Text>
                              </Box>

                              {openMenuIndex.yes === i && (
                                <Box
                                  position="absolute"
                                  top="41px"
                                  right="0"
                                  bg="white"
                                  border="1px solid #ddd"
                                  borderRadius="6px"
                                  p="6px"
                                  zIndex={999}
                                  width="auto"
                                  boxShadow="0px 2px 6px rgba(0,0,0,0.15)"
                                  pointerEvents='auto'
                                >
                                  <Box onMouseDown={(e) => {
                                      e.stopPropagation();
                                      cloneAction(nodeIndex, "yes", i)
                                    }} p="6px 10px" cursor="pointer" borderBottom="1px solid #eee">
                                    <Text margin='0' >Clone</Text>
                                  </Box>
                                  <Box onMouseDown={(e) => {
                                      e.stopPropagation();
                                      deleteAction(nodeIndex, "yes", i)
                                    }} p="6px 10px" cursor="pointer" color="red.500">
                                    <Text margin='0' >Delete</Text>
                                  </Box>
                                </Box>
                              )}
                            </Box>
                          </Box>
                        </SortableActionItem>
                      ))}
                    </SortableContext>
                  </DndContext>

                  <Flex justify="center" pointerEvents='auto' padding={0} mb='10px'>
                    <Button onClick={() => openGoalFromCondition(nodeIndex, 'yes')}>+ Add Action</Button>
                  </Flex>
                </Flex>
              </Flex>
              <Box
                border="2px solid #000"
                borderTop="0"
                borderBottomLeftRadius="20px"
                borderBottomRightRadius="20px"
                h="80px"
                w="410px"
                m="0 0 0 -78px"
              >
              </Box>
              <Box className="add-item">
                <Box margin='0 auto' height='67px' width='2px' background='black'>
                </Box>
                <Flex justifyContent='center' cursor='pointer' onClick={() => setAddMenuIndex(addMenuIndex === nodeIndex ? null : nodeIndex)}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <g clipPath="url(#clip0_59_201526)">
                      <path d="M13.9993 8C13.9993 4.6863 11.3131 2.00001 7.99935 2.00001C4.68564 2.00001 1.99935 4.6863 1.99935 8C1.99935 11.3137 4.68564 14 7.99935 14C11.3131 14 13.9993 11.3137 13.9993 8ZM7.33268 10.6667V8.66667H5.33268C4.96449 8.66667 4.66602 8.36819 4.66602 8C4.66602 7.63181 4.96449 7.33334 5.33268 7.33334H7.33268V5.33334C7.33268 4.96515 7.63116 4.66667 7.99935 4.66667C8.36754 4.66667 8.66602 4.96515 8.66602 5.33334V7.33334H10.666C11.0342 7.33334 11.3327 7.63181 11.3327 8C11.3327 8.36819 11.0342 8.66667 10.666 8.66667H8.66602V10.6667C8.66602 11.0349 8.36754 11.3333 7.99935 11.3333C7.63116 11.3333 7.33268 11.0349 7.33268 10.6667ZM15.3327 8C15.3327 12.0501 12.0494 15.3333 7.99935 15.3333C3.94926 15.3333 0.666016 12.0501 0.666016 8C0.666016 3.94992 3.94926 0.666672 7.99935 0.666672C12.0494 0.666672 15.3327 3.94992 15.3327 8Z" fill="#006BFF" />
                    </g>
                    <defs>
                      <clipPath id="clip0_59_201526">
                        <rect width="16" height="16" fill="white" />
                      </clipPath>
                    </defs>
                  </svg>
                </Flex>
              </Box>
              {addMenuIndex === nodeIndex && (
                <Box margin='-77px 0 0 145px' width='142px' bg="white" border="1px solid #ddd" borderRadius="6px" p="6px" zIndex={999} boxShadow="0px 2px 6px rgba(0,0,0,0.15)">
                  <Box p="6px 10px" cursor="pointer" onClick={() => openGoalModal(nodeIndex)}>
                    <Text margin={0}>Add Goal</Text>
                  </Box>
                  <Box p="6px 10px" cursor="pointer" onClick={() => addNodeCondition(nodeIndex, "condition")}>
                    <Text margin={0}>Add Condition</Text>
                  </Box>
                </Box>
              )}
            </Box>
          );
        }

        return null;
      })}
      {listAppliedModal && (
        <ListAppliedModal isOpen={listAppliedModal} onRequestClose={closeListAppliedModal}
          modalItem={modalItem}
          onSubmitHandler={onSubmitHandler} />
      )}
      {showGoalModal && (
        <ReactModalFormik
          title={__('Create an Automation Funnel', 'gemcrm')}
          isOpen={showGoalModal}
          onRequestClose={closeGoalModal}
          submitButtonLabel={__('Create Contact', 'gemcrm')}
          size="small"
          formik={{
            enableReinitialize: true,
            initialValues: { designTemplate: '' },
            onSubmit: handleCreateGoal,
          }}
        >
          {<CreateFromAction />}
        </ReactModalFormik>
      )}
    </Box >
  );
};

export default AutomationNode;
