export const tagInatialValues = (data = {}) => {
    if (data) {
        return data;
    }

    return {
        title: '',
        slug: '',
        internal_subtitle: '',
        status: 'draft',
    }
}