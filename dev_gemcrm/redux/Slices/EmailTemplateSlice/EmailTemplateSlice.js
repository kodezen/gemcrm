import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { API, namespace } from "@Utils/helper";
import { __ } from '@wordpress/i18n';
import { showNotification } from "../notificationSlice/notificationSlice";

export const fetchEmailTemplates = createAsyncThunk(
    "gemcrm/fetchEmailTemplates",
    async (
        {
            page = 1,
            per_page = 10,
            search = "",
            status = "any",
            order = "desc",
            order_by = "created_at",
            search_col = "",
        } = {},
        thunkApi
    ) => {
        let params = { page, per_page, order, order_by };
        if (search) params.search = search;
        if (status) params.status = status;
        if (search_col) params.search_col = search_col;

        try {
            const res = await API.get(`${namespace}/email_templates`, { params });
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Create a new email template
export const createEmailTemplate = createAsyncThunk(
    "gemcrm/createEmailTemplate",
    async (formData, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/email_templates`, formData);
            thunkApi.dispatch(
                showNotification({
                    message: __('Template created successfully.', 'gemcrm'),
                    isShow: true,
                    type: 'success',
                })
            );
            return res.data;
        } catch (error) {
            thunkApi.dispatch(
                showNotification({
                    message: error?.response?.data?.message || error.message,
                    isShow: true,
                    type: 'error',
                })
            );
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Fetch single email template by ID
export const fetchEmailTemplateById = createAsyncThunk(
    "gemcrm/fetchEmailTemplateById",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/email_templates/${id}`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Update email template
export const updateEmailTemplate = createAsyncThunk(
    "gemcrm/updateEmailTemplate",
    async ({ id, data }, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/email_templates/${id}`, data);
            thunkApi.dispatch(
                showNotification({
                    message: __('Template updated successfully.', 'gemcrm'),
                    isShow: true,
                    type: 'success',
                })
            );
            return res.data;
        } catch (error) {
            thunkApi.dispatch(
                showNotification({
                    message: error?.response?.data?.message || error.message,
                    isShow: true,
                    type: 'error',
                })
            );
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Delete email template
export const deleteEmailTemplate = createAsyncThunk(
    "gemcrm/deleteEmailTemplate",
    async (id, thunkApi) => {
        try {
            const res = await API.delete(`${namespace}/email_templates/${id}`);

            thunkApi.dispatch(
                showNotification({
                    message: __('Template deleted successfully.', 'gemcrm'),
                    isShow: true,
                    type: 'success',
                })
            );

            return res.data;
        } catch (error) {
            const errorMessage =
                (error?.response?.data?.message) ||
                error?.message ||
                __('Something went wrong', 'gemcrm');

            thunkApi.dispatch(
                showNotification({
                    message: errorMessage,
                    isShow: true,
                    type: 'error',
                })
            );

            return thunkApi.rejectWithValue(errorMessage);
        }
    }
);


//template get from template_id after create campaign
export const getTempleateById = createAsyncThunk(
    "gemcrm/getTempleateById",
    async (
        id,
        thunkApi
    ) => {
        try {
            const res = await API.get(`${namespace}/email_campaign_templates/${id}`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const updateTempleateById = createAsyncThunk(
    "gemcrm/updateTempleateById",
    async ({ id, content }, thunkApi) => {
        try {
            const res = await API.post(
                `${namespace}/email_campaign_templates/${id}`,
                { content }
            );
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchAllCampaigns = createAsyncThunk(
    "gemcrm/fetchAllCampaigns",
    async (_, thunkApi) => {
        try {
            const res = await API.get(
                `${namespace}/email_templates`,
            );
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);



const initialState = {
    templates: [],
    single: null,
    campaignTemplate: {},
    page: 1,
    per_page: 10,
    pages: 0,
    total: 0,
    loading: false,
    error: null,
};

const emailTemplatesSlice = createSlice({
    name: "emailTemplates",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch Templates
            .addCase(fetchAllCampaigns.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAllCampaigns.fulfilled, (state, action) => {
                state.loading = false;
                state.campaignTemplate = action.payload || [];
            })
            .addCase(fetchAllCampaigns.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(fetchEmailTemplates.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchEmailTemplates.fulfilled, (state, action) => {
                state.loading = false;
                state.templates = action.payload || [];
            })
            .addCase(fetchEmailTemplates.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Create Template
            .addCase(createEmailTemplate.pending, (state) => {
                state.loading = true;
            })
            .addCase(createEmailTemplate.fulfilled, (state, action) => {
                state.loading = false;
                state.templates = [action.payload, ...state.templates];
                state.total += 1;
            })
            .addCase(createEmailTemplate.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Fetch Single Template
            .addCase(fetchEmailTemplateById.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchEmailTemplateById.fulfilled, (state, action) => {
                state.loading = false;
                state.single = action.payload;
            })
            .addCase(fetchEmailTemplateById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Update Template
            .addCase(updateEmailTemplate.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateEmailTemplate.fulfilled, (state, action) => {
                state.loading = false;
                const updated = action.payload;

                const index = state.templates.findIndex(
                    (item) => item.id === updated.id
                );

                if (index !== -1) {
                    state.templates[index] = updated;
                }
            })
            .addCase(updateEmailTemplate.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Delete Template
            .addCase(deleteEmailTemplate.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteEmailTemplate.fulfilled, (state, action) => {
                state.loading = false;
                const deletedId = action.payload?.id;
                if (deletedId) {
                    state.templates = state.templates.filter(item => item.id !== deletedId);
                    state.total -= 1;
                }
            })
            .addCase(deleteEmailTemplate.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(getTempleateById.pending, (state) => {
                state.loading = true;
            })
            .addCase(getTempleateById.fulfilled, (state, action) => {
                state.loading = false;
                state.campaignTemplate = action.payload
            })
            .addCase(getTempleateById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export default emailTemplatesSlice.reducer;
