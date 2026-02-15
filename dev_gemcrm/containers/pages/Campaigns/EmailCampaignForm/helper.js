
import * as Yup from 'yup';
import { __ } from '@wordpress/i18n';

export const campaignValidationSchemas = [
    Yup.object({
        title: Yup.string()
            .required(__('Campaign title is required', 'gemcrm'))
            .min(3, __('Title must be at least 3 characters', 'gemcrm')),
    }),

    Yup.object({
        subject: Yup.string()
            .required(__('Email subject is required', 'gemcrm'))
            .min(3, __('Subject must be at least 3 characters', 'gemcrm')),
    }),

    Yup.object({}),

    Yup.object({}),
];


export const campaignDefaultValues = (data) => {
    if (data) {
        return data;
    }
    return {
        status: '' || 'draft',
        type: '',
        title: '',
        subject: '',
        pre_header: '',
        scheduled_at: '',
        // body: '',
        include_tag_ids: [],
        include_list_ids: [],
        exclude_tag_ids: [],
        exclude_list_ids: [],
        meta: {
            enable_ab_testing: false,
            set_custom_from_and_replyto: false,
            ab_testing: [],
            custom_from: [],
            custom_replyto: [],
            enable_utm_params: false,
            utm_params: []
        }
    }
}