import { createAsyncThunk, createSlice, current } from "@reduxjs/toolkit";
import { API, namespace } from "@Utils/helper";
import { showNotification } from "../notificationSlice/notificationSlice";
import { __ } from '@wordpress/i18n';

export const fetchRecurringCampaigns = createAsyncThunk(
    "gemcrm/fetchRecurringCampaigns",
    async (
        { page = 1, per_page = 10, search = "", status = "", order = "desc", order_by = "created_at", search_col = "" } = {},
        thunkApi
    ) => {
        let params = { page, per_page, order, order_by };
        if (search) params.search = search;
        if (status) params.status = status;
        if (search_col) params.search_col = search_col;

        try {
            const res = await API.get(`${namespace}/recurring/campaigns`, { params });
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const createRecurringCampaign = createAsyncThunk(
    "gemcrm/createRecurringCampaign",
    async (formData, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/recurring/campaigns`, formData);
            thunkApi.dispatch(
                showNotification({
                    message: __('Recurring campaign created successfully.', 'gemcrm'),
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
            return thunkApi.rejectWithValue(error.message);
        }
    }
);

/* Fetch single campaign */
export const fetchRecurringCampaignById = createAsyncThunk(
    "gemcrm/fetchRecurringCampaignById",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/recurring/campaign/${id}`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

//fetch Campaign Mails
export const fetchRecurringCampignEmails = createAsyncThunk(
    'gemcrm/fetchRecurringCampignEmails',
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

            const url = `${namespace}/recurring/campaign/${campaignId}/log/all/emails`;

            const response = await API.get(`${url}?${params.toString()}`);

            return response.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchRecurringCampaignLinks = createAsyncThunk(
    "gemcrm/fetchCampaignLinks",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/recurring/campaign/${id}/log/all/links`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchRecurringStats = createAsyncThunk(
    "gemcrm/fetchRecurringStats",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/recurring/campaign/${id}/log/all/stats`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const updateRecurringCampaign = createAsyncThunk(
    "gemcrm/updateRecurringCampaign",
    async ({ id, data }, thunkApi) => {
        try {
            let label_fields = [
                'include_list_ids',
                'exclude_list_ids',
                'include_tag_ids',
                'exclude_tag_ids',
            ];
            label_fields.forEach(function (field) {
                if (
                    field in data &&
                    Array.isArray(data[field]) &&
                    data[field].length === 0
                )
                    delete data[field];
            });

            const res = await API.post(`${namespace}/recurring/campaign/${id}`, data);
            thunkApi.dispatch(
                showNotification({
                    message: __('Recurring campaign updated successfully.', 'gemcrm'),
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

export const deleteRecurringCampaign = createAsyncThunk(
    "gemcrm/deleteRecurringCampaign",
    async (id, thunkApi) => {
        try {
            await API.delete(`${namespace}/recurring/campaign/${id}`);
            thunkApi.dispatch(
                showNotification({
                    message: __('Recurring campaign deleted successfully.', 'gemcrm'),
                    isShow: true,
                    type: 'success',
                })
            );
            return id;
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

export const duplicateRecurring = createAsyncThunk(
    "campaigns/duplicateRecurring",
    async (campaignId, { rejectWithValue }) => {
        try {
            const { data: originalCampaign } = await API.get(`${namespace}/recurring/campaign/${campaignId}`);

            const {
                id,
                created_at,
                updated_at,
                ...newCampaignData
            } = originalCampaign;

            newCampaignData.title = newCampaignData.title + " (copy)";
            newCampaignData.status = "draft";
            newCampaignData.scheduled_at = "";

            const { data: newCampaign } = await API.post(`${namespace}/recurring/campaigns`, newCampaignData);

            return newCampaign;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const attachRecurringLabel = createAsyncThunk(
    'gemcrm/attachRecurringLabel',
    async ({ recurringId, labelId }, { rejectWithValue }) => {
        try {
            const res = await API.post(
                `${namespace}/recurring/campaign/${recurringId}/label/${labelId}/attach`
            );
            return { recurringId, labelId, data: res.data };
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

export const detachRecurringLabel = createAsyncThunk(
    'gemcrm/detachRecurringLabel',
    async ({ recurringId, labelId }, { rejectWithValue }) => {
        try {
            const res = await API.post(
                `${namespace}/recurring/campaign/${recurringId}/label/${labelId}/detach`
            );
            return { recurringId, labelId, data: res.data };
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

export const recurringTestMail = createAsyncThunk(
    "gemcrm/recurringTestMail",
    async ({ id, email }, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/recurring/campaign/${id}/test-email`, {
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

const initialState = {
    records: [],
    emails: [],
    page: 1,
    per_page: 10,
    pages: 0,
    total: 0,
    loading: false,
    error: null,
    currentRecurringCampaign: null,
};

const recurringCampaignsSlice = createSlice({
    name: "recurringCampaigns",
    initialState,
    reducers: {
        updateCurrentPage: (state, action) => {
            state.page = action.payload;
        },
        updateItemPerPage: (state, action) => {
            state.per_page = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchRecurringCampaigns.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchRecurringCampaigns.fulfilled, (state, action) => {
                state.loading = false;
                state.records = action.payload.records || [];
                state.page = action.payload.page ?? 1;
                state.pages = action.payload.pages ?? 0;
                state.per_page = action.payload.per_page ?? 10;
                state.total = action.payload.total ?? 0;
            })
            .addCase(fetchRecurringCampaigns.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(createRecurringCampaign.pending, (state) => {
                state.loading = true;
            })
            .addCase(createRecurringCampaign.fulfilled, (state, action) => {
                state.loading = false;
                state.records = [action.payload, ...state.records];
                state.total += 1;
            })
            .addCase(createRecurringCampaign.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(fetchRecurringCampaignById.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchRecurringCampaignById.fulfilled, (state, action) => {
                state.loading = false;
                state.currentRecurringCampaign = action.payload;
            })
            .addCase(fetchRecurringCampaignById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(updateRecurringCampaign.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateRecurringCampaign.fulfilled, (state, action) => {
                state.loading = false;
                const updated = action.payload;
                const index = state.records.findIndex((c) => c.id === updated.id);
                if (index !== -1) state.records[index] = updated;
            })
            .addCase(updateRecurringCampaign.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(deleteRecurringCampaign.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteRecurringCampaign.fulfilled, (state, action) => {
                state.loading = false;
                state.records = state.records.filter((c) => c.id !== action.payload);
                state.total -= 1;
            })
            .addCase(deleteRecurringCampaign.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(duplicateRecurring.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.duplicatedCampaign = null;
            })
            .addCase(duplicateRecurring.fulfilled, (state, action) => {
                state.loading = false;
                state.duplicatedCampaign = action.payload;
                state.records = [action.payload, ...state.records];
            })
            .addCase(duplicateRecurring.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(fetchRecurringCampignEmails.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.emails = [];
            })
            .addCase(fetchRecurringCampignEmails.fulfilled, (state, action) => {
                state.loading = false;
                state.emails = action.payload;
            })
            .addCase(fetchRecurringCampignEmails.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { updateCurrentPage, updateItemPerPage } = recurringCampaignsSlice.actions;
export default recurringCampaignsSlice.reducer;
