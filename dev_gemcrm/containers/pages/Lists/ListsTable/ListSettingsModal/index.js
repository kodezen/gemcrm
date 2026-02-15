import React, { useState } from "react";
import { __ } from "@wordpress/i18n";
import ListSettingsFormInner from "./ListSettingsFormInner";
import GEMCRMDrawer from "@Components/Chakra/GEMCRMDrawer";
import Preloader from "@Components/Loader/Preloader";

const ListSettingsModal = ({ isOpen, onRequestClose }) => {
  const [isLoading, setIsLoading] = useState(false);

  const onSubmitHandler = (values, actions) => {
    actions.setSubmitting(true);
    setIsLoading(true);

    setTimeout(() => {
      actions.setSubmitting(false);
      setIsLoading(false);
      onRequestClose(false);
    }, 500);
  };

  return (
    <GEMCRMDrawer
      title={__("Double Opt-in Email Settings", "gemcrm")}
      open={isOpen}
      close={onRequestClose}
      closeButtonLabel={__("Cancel", "gemcrm")}
      submitButtonLabel={__("Save Settings", "gemcrm")}
      suffix="list-settings-form"
      size="md"
      resize={false}
      backdrop={true}
      closeOnInteractOutside={true}
      formik={{
        enableReinitialize: true,
        initialValues: {
          global_set_up: "",
          specific_setup: "",
          designTemplate: "",
        },
        onSubmit: onSubmitHandler,
      }}
    >
      {isLoading ? (
        <Preloader />
      ) : (
        <ListSettingsFormInner />
      )}
    </GEMCRMDrawer>
  );
};

export default ListSettingsModal;
