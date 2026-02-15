import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { API, namespace } from "@Utils/helper";
import { showNotification } from "../notificationSlice/notificationSlice";
import { __ } from '@wordpress/i18n';

export const fetchCampaigns = createAsyncThunk(
    "gemcrm/fetchCampaigns",
    async (
        {
            page = 1,
            per_page = 10,
            search = "",
            status = "",
            order = "desc",
            order_by = "created_at",
            search_col = "",
            label_ids = 0
        } = {},
        thunkApi
    ) => {
        let params = { page, per_page, order, order_by };
        if (search) params.search = search;
        if (status) params.status = status;
        if (search_col) params.search_col = search_col;
        if (label_ids && Number(label_ids) > 0) {
            params["label_ids[0]"] = label_ids;
        }

        try {
            const res = await API.get(`${namespace}/campaigns`, { params });
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Create campaign
export const createCampaign = createAsyncThunk(
    "gemcrm/createCampaign",
    async (formData, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/campaigns`, formData);
            thunkApi.dispatch(
                showNotification({
                    message: __('Campaign created successfully.', 'gemcrm'),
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

// Fetch campaign by ID
export const fetchCampaignById = createAsyncThunk(
    "gemcrm/fetchCampaignById",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/campaign/${id}`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchCampaignLinks = createAsyncThunk(
    "gemcrm/fetchCampaignLinks",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/campaign/${id}/log/all/links`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchCampaignStats = createAsyncThunk(
    "gemcrm/fetchCampaignStats",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/campaign/${id}/log/all/stats`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

// export const getPing = createAsyncThunk(
//     "gemcrm/getPing",
//     async (id, thunkApi) => {
//         try {
//             const res = await API.get(`${namespace}/campaign/`);
//             return res.data;
//         } catch (error) {
//             return thunkApi.rejectWithValue(error.response?.data || error.message);
//         }
//     }
// );

export const fetchCampaignEmails = createAsyncThunk(
    'gemcrm/fetchCampaignEmails',
    async (
        { campaignId, page = 1, per_page = 10, search = '', opened = null, clicked = null },
        thunkApi
    ) => {
        try {
            const params = new URLSearchParams();
            params.append('page', page);
            params.append('per_page', per_page);
            if (search) params.append('search', search);
            if (opened !== null) params.append('opened', opened);
            if (clicked !== null) params.append('clicked', clicked);

            const url = `${namespace}/campaign/${campaignId}/log/all/emails`;

            const response = await API.get(url, {params});
            return response.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const sendTestMail = createAsyncThunk(
    "gemcrm/sendTestMail",
    async ({ id, email }, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/campaign/${id}/test-email`, {
                email: email
            });
            thunkApi.dispatch(
                showNotification({
                    message: __('Test Mail Send Successfully', 'gemcrm'),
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

// Update campaign by ID
export const updateCampaign = createAsyncThunk(
    "gemcrm/updateCampaign",
    async ({ id, data, isBody = false }, thunkApi) => {
        try {
            let payload = { ...data };

            let label_fields = [
                'include_list_ids',
                'exclude_list_ids',
                'include_tag_ids',
                'exclude_tag_ids',
            ];
            label_fields.forEach(function (field) {
                if (
                    field in payload &&
                    Array.isArray(payload[field]) &&
                    payload[field].length === 0
                )
                    delete payload[field];
            });
            if (!isBody) {
                if ('body' in payload) delete payload.body;
                if ('body_rendered' in payload) delete payload.body_rendered;
            }

            const res = await API.post(`${namespace}/campaign/${id}`, payload);

            thunkApi.dispatch(
                showNotification({
                    message: __('Campaign updated successfully.', 'gemcrm'),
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



// Delete campaign
export const deleteCampaign = createAsyncThunk(
    "gemcrm/deleteCampaign",
    async (id, thunkApi) => {
        try {
            await API.delete(`${namespace}/campaign/${id}`);
            thunkApi.dispatch(
                showNotification({
                    message: __('Campaign deleted successfully.', 'gemcrm'),
                    isShow: true,
                    type: 'success',
                })
            );
            return id;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const duplicateCampaign = createAsyncThunk(
    "gemcrm/duplicateCampaign",
    async (campaignId, { rejectWithValue }) => {
        try {
            const { data: originalCampaign } = await API.get(`/gemcrm/v1/campaign/${campaignId}`);

            const {
                id,
                created_at,
                updated_at,
                ...newCampaignData
            } = originalCampaign;

            newCampaignData.title = newCampaignData.title + " (copy)";
            newCampaignData.status = "draft";
            // newCampaignData.meta.custom_from = {};

            const { data: newCampaign } = await API.post(`/gemcrm/v1/campaigns`, newCampaignData);

            return newCampaign;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);


const initialState = {
    records: [],
    currentCampaign: null,
    emails: [],
    page: 1,
    per_page: 10,
    pages: 0,
    total: 0,
    loading: false,
    error: null,
};

const campaignsSlice = createSlice({
    name: "campaigns",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch Campaigns
            .addCase(fetchCampaigns.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchCampaigns.fulfilled, (state, action) => {
                state.loading = false;
                state.records = action.payload.records || [];
                state.page = action.payload.page ?? 1;
                state.pages = action.payload.pages ?? 0;
                state.per_page = action.payload.per_page ?? 10;
                state.total = action.payload.total ?? 0;
            })
            .addCase(fetchCampaigns.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Create Campaign
            .addCase(createCampaign.pending, (state) => {
                state.loading = true;
            })
            .addCase(createCampaign.fulfilled, (state, action) => {
                state.loading = false;
                state.records = [action.payload, ...state.records];
            })
            .addCase(createCampaign.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Fetch Single Campaign
            .addCase(fetchCampaignById.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchCampaignById.fulfilled, (state, action) => {
                state.loading = false;
                state.currentCampaign = action.payload;
            })
            .addCase(fetchCampaignById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Update Campaign
            .addCase(updateCampaign.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateCampaign.fulfilled, (state, action) => {
                state.loading = false;
                const updated = action.payload;

                const index = state.records.findIndex(
                    (item) => item.id === updated.id
                );

                if (index !== -1) {
                    state.records[index] = updated;
                }
            })
            .addCase(updateCampaign.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Delete Campaign
            .addCase(deleteCampaign.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteCampaign.fulfilled, (state, action) => {
                state.loading = false;
                state.records = state.records.filter(
                    (item) => item.id !== action.payload
                );
                state.total -= 1;
            })
            .addCase(deleteCampaign.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(duplicateCampaign.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.duplicatedCampaign = null;
            })
            .addCase(duplicateCampaign.fulfilled, (state, action) => {
                state.loading = false;
                state.duplicatedCampaign = action.payload;
                state.records = [action.payload, ...state.records];
            })
            .addCase(duplicateCampaign.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(fetchCampaignEmails.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.emails = [];
            })
            .addCase(fetchCampaignEmails.fulfilled, (state, action) => {
                state.loading = false;
                state.emails = action.payload;
            })
            .addCase(fetchCampaignEmails.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

    },
});

export default campaignsSlice.reducer;
