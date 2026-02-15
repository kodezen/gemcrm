
import AutomationNode from "./AutomationNode";
import { __ } from "@wordpress/i18n";
import { Box, Flex } from "@chakra-ui/react";
const AutomationFlow = () => {
  return (
    <>
      <Flex justifyContent='center'>
        <Box width='100%' >
          <AutomationNode />
        </Box>
      </Flex>
    
    </>
  );
};

export default AutomationFlow;
