export const initialSequenceValues = (id, data) => {
    return {
        status: id ? data?.status || '' : '',
        title: id ? data?.title || '' : '',

        include_tag_ids: id ? data?.include_tag_ids || [] : [],
        include_list_ids: id ? data?.include_list_ids || [] : [],

        exclude_tag_ids: id ? data?.exclude_tag_ids || [] : [],
        exclude_list_ids: id ? data?.exclude_list_ids || [] : [],
    };
};
