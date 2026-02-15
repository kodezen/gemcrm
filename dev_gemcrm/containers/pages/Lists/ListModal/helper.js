export const getInitialValues = (upadatedValue = {}) => {
    return {
        title: upadatedValue.title || "",
        slug: upadatedValue.slug || "",
        internal_subtitle: upadatedValue.internal_subtitle || "",
        use_gdo_setting: upadatedValue.use_gdo_setting ?? false,
        meta: {
            after_confirmation: upadatedValue.meta?.after_confirmation || "show_message",
            template: upadatedValue.meta?.template || "simple_boxed",
            body: upadatedValue.meta?.body || "",
            pre_header: upadatedValue.meta?.pre_header || "",
            subject: upadatedValue.meta?.subject || "",
        },
    };
};