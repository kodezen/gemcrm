export const recurringCampaignInitalValues = (id, data) => {
    if (id && data) {
        return data;
    }
    return {
        status: "draft",
        title: "",
        subject: "",
        pre_header: "",
        scheduled_at: "",
        body: "",

        include_tag_ids: [],
        include_list_ids: [],
        exclude_tag_ids: [],
        exclude_list_ids: [],

        meta: {
            
            enable_ab_testing: false,
            ab_testing: [
                {
                    subject: "",
                    priority: 1,
                },
            ],

            set_custom_from_and_replyto: false,

            custom_from: [
                {
                    name: "",
                    email: "",
                },
            ],

            custom_replyto: [
                {
                    name: "",
                    email: "",
                },
            ],

            enable_utm_params: false,

            utm_params: [
                {
                    source: "",
                    medium: "",
                    name: "",
                    term: "",
                    content: "",
                },
            ],

            enable_auto_send: true,

            schedule: {
                type: 'weekly',
                day: 1,
                time: '12:00'
            },

            condition: [
                {
                    type: "",
                    cpt: "",
                    days: 0,
                },
            ],
        },
    }

}