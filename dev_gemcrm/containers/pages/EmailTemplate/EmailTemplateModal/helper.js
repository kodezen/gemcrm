export const emailTemplateDefaultValues = (data) => {
  if (data) {
    return {
      ...data,
      title: data?.title?.rendered || '',
      content: data?.content?.rendered || '',
    };
  }

  return {
    title: '',
    content: '',
    meta: {
      subject: '',
      pre_header: '',
    },
    status: 'draft',
    slug: '',
    template: '',
  };
};
