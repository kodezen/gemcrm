export const getContactInitialValues = (id = null, formData = null) => {
  const schema = {
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    list_ids: [],
    tag_ids: [],
    status: 'draft',
    companies: [],
    website: "",
    photo_id: 0,
    meta: {
      add_addr_info: false,
      addr_line_1: "",
      addr_line_2: "",
      city: "",
      state: "",
      photo: "",
      zip: "",
      country: "",
    },
  };

  if (!id || !formData) return schema;

  return {
    ...formData,
    list_ids: (formData.lists || []).map(l => l.id),
    tag_ids: (formData.tags || []).map(t => t.id),
  };


};
