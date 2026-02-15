
export const getDefaultValues = () => ({
    settings: {
        general: {
            woo_customer_sync: true,
            woo_customer_lists: [],
            woo_customer_tags: [],
            woo_customer_status: "draft",
            wp_user_sync: false,
            wp_user_sync_lists: [],
            wp_user_sync_tags: [],
            wp_user_sync_status: "draft",
            del_users_on_del_from_wp: false,
            role_based_tag_mapping: false,
            role_based_tag_mapping_settings: [
                {
                    role: "author",
                    tags_added: [],
                    tags_removed: []
                }
            ],
            add_comment_author_in_contact: false,
            add_comment_author_in_contact_settings: {
                checkbox_label: "Subscribe to newsletter",
                autocheck_subscription: false,
                do_not_show_checkbox_if_already_subscribed: true,
                email_confirmation: true,
                lists: [],
                tags: []
            },
            "create_contact_on_signup": {
                "status": true,
                "contact_status": "draft",
                "tags": [],
                "lists": []
            }
        },

        business: {
            name: "",
            address: "",
            admin_email: "{{admin_email}}"
        },

        email: {
            from: {
                name: "",
                email: ""
            },
            reply: {
                name: "",
                email: ""
            },
            max_email_limit_per_sec: 12,
            max_retry: 3,
            footer: `
                <table role="presentation" style="width:100%;border-top: 1px solid #ddd;padding-top: 20px;font-family: Arial, sans-serif;color: #555">
                    <tr>
                        <td style="text-align: center;padding: 10px">
                            <p style="font-size: 14px;margin: 0">&copy; 2025 Your Company Name. All rights reserved.</p>
                            <p style="font-size: 12px;margin: 5px 0 0">1234 Your Street, City, Country</p>
                        </td>
                    </tr>
                </table>
            `
        },

        additional_fields: {
            status: true,
            fields: [
                {
                    name: "field-name",
                    label: "Label name",
                    type: "text",
                    default: ""
                }
            ]
        },

        double_opt_in_email_settings: {
            subject: "",
            pre_header: "",
            body: "",
            template: "simple_boxed",

            after_confirmation: {
                type: "show_message",
                conf_redirect_url: '',
                message_content: `
                    <p>Dear {{name}},</p>
                    <p>Please confirm your subscription by clicking the link below:</p>
                    <p><a href="{{subs_link}}" style="color: #0066cc;text-decoration: none;font-weight: bold">Confirm your subscription</a></p>
                    <p>If you did not request this, you can safely ignore this message.</p>
                `
            },

            compliance_settings: {
                annonymous_ip_for_associate_contact: true,
                delete_conn_contacts_if_user_deleted: true,
                include_contact_info_ondata_export: false,
                one_click_unsubscribe: true,
                use_gravatar_photo_for_contact: false
            }
        }
    },

    roles: {
        administrator: "Administrator",
        editor: "Editor",
        author: "Author",
        contributor: "Contributor",
        subscriber: "Subscriber",
        tutor_instructor: "Tutor Instructor",
        gemcrm_manager: "gemcrm Manager",
        storeengine_affiliate: "StoreEngine Affiliate",
        storeengine_customer: "StoreEngine Customer",
        storeengine_shop_manager: "StoreEngine Shop manager",
        academy_student: "Academy Student",
        academy_instructor: "Academy Instructor"
    }
});

export const getInitialValues = (data) => {
    if (data && data.data && Object.keys(data.data).length > 0) {
        return data.data;
    }

    return getDefaultValues();
};


export const updateRoleSetting = (settings, role, newData) => {
    const index = settings.findIndex(r => r.role === role);

    if (index > -1) {
        const updated = [...settings];
        updated[index] = {
            ...updated[index],
            ...newData
        };
        return updated;
    }

    return [
        ...settings,
        {
            role,
            tags_added: [],
            tags_removed: [],
            ...newData
        }
    ];
};

export const addNewRoleMapping = (values, setFieldValue) => {
    const current =
        values.settings.general.role_based_tag_mapping_settings || [];

    setFieldValue(
        'settings.general.role_based_tag_mapping_settings',
        [
            ...current,
            {
                role: '',
                tags_added: [],
                tags_removed: []
            }
        ]
    );
};

