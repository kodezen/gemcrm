export const getSequenceCampaignInitialValues = (data) => {
    return {
        title: data?.title || '',
        subject: data?.subject || '',
        pre_header: data?.pre_header || '',
        scheduled_at: data?.scheduled_at || '',
        body: data?.body || '',
        template_id: data?.template_id || '',
        meta: {
            delay_type: data?.meta?.delay_type || 'hours',
            delay_value: data?.meta?.delay_value || 1,
            enable_specific_days: data?.meta?.enable_specific_days || false,
            days: data?.meta?.days || [],
            enable_utm_params: data?.meta?.enable_utm_params || false,
            utm_params: data?.meta?.utm_params?.length
                ? data.meta.utm_params
                : [
                    {
                        source: '',
                        medium: '',
                        name: '',
                        term: '',
                        content: '',
                    },
                ],
        },
    }
}
