import React, { useState } from "react";
import { __ } from "@wordpress/i18n";
import { useDispatch } from "react-redux";
import CreateListFormInner from "./CreateListFormInner";
import { createList, updateList } from "@Redux/Slices/ListsSlice/ListsSlice";
import { getInitialValues } from "./helper";
import ReactModalFormik from "@Components/Modal/ReactModalFormik";
import Preloader from "@Components/Loader/Preloader";

const ListModal = ({ isOpen, onRequestClose, upadatedValue }) => {
  const dispatch = useDispatch();
  const [isModalLoading, setIsModalLoading] = useState(false);

  const onSubmitHandler = (values, { setSubmitting }) => {
    setSubmitting(true);
    setIsModalLoading(true);

    const action = upadatedValue?.id
      ? updateList({ id: upadatedValue.id, data: values })
      : createList(values);

    dispatch(action).finally(() => {
      setSubmitting(false);
      setIsModalLoading(false);
      onRequestClose(false); // close modal
    });
  };

  const validateList = (values) => {
    const errors = {};

    if (!values.title) {
      errors.title = __("Title is required", "gemcrm");
    }

    if (!values.slug) {
      errors.slug = __("Slug is required", "gemcrm");
    }

    return errors;
  };

  const initialValueHandle = getInitialValues(upadatedValue);

  return (
    <ReactModalFormik
      title={
        upadatedValue?.id
          ? __("Update Existing List", "gemcrm")
          : __("Create New List", "gemcrm")
      }
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      submitButtonLabel={
        upadatedValue?.id
          ? __("Update List", "gemcrm")
          : __("Create List", "gemcrm")
      }
      suffix="list-form"
      size="small"
      formik={{
        enableReinitialize: true,
        initialValues: initialValueHandle,
        validate: validateList,
        onSubmit: onSubmitHandler,
      }}
    >
      {isModalLoading ? (
        <Preloader/>
      ) : (
        <CreateListFormInner />
      )}
    </ReactModalFormik>
  );
};

export default ListModal;
