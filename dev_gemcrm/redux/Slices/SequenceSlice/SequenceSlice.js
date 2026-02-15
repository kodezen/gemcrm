import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { API, namespace } from "@Utils/helper";
import { showNotification } from "../notificationSlice/notificationSlice";
import { __ } from "@wordpress/i18n";

export const fetchEmailSequences = createAsyncThunk(
    "gemcrm/fetchEmailSequences",
    async (
        { page = 1, per_page = 10, search = "", status = "", order = "desc", order_by = "created_at", search_col = "" } = {},
        thunkApi
    ) => {
        let params = { page, per_page, order, order_by };
        if (search) params.search = search;
        if (status) params.status = status;
        if (search_col) params.search_col = search_col;

        try {
            const res = await API.get(`${namespace}/email_sequences`, { params });
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const createEmailSequence = createAsyncThunk(
    "gemcrm/createEmailSequence",
    async (data, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/email_sequences`, data);

            thunkApi.dispatch(
                showNotification({
                    message: __("Email sequence created successfully.", "gemcrm"),
                    isShow: true,
                    type: "success",
                })
            );

            return res.data;
        } catch (error) {
            thunkApi.dispatch(
                showNotification({
                    message: error?.response?.data?.message || error.message,
                    isShow: true,
                    type: "error",
                })
            );
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchEmailSequenceById = createAsyncThunk(
    "gemcrm/fetchEmailSequenceById",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/email_sequence/${id}`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const updateEmailSequence = createAsyncThunk(
    "gemcrm/updateEmailSequence",
    async ({ id, data }, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/email_sequence/${id}`, data);

            thunkApi.dispatch(
                showNotification({
                    message: __("Email sequence updated successfully.", "gemcrm"),
                    isShow: true,
                    type: "success",
                })
            );

            return res.data;
        } catch (error) {
            thunkApi.dispatch(
                showNotification({
                    message: error?.response?.data?.message || error.message,
                    isShow: true,
                    type: "error",
                })
            );
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const deleteEmailSequence = createAsyncThunk(
    "gemcrm/deleteEmailSequence",
    async (id, thunkApi) => {
        try {
            await API.delete(`${namespace}/email_sequence/${id}`);

            thunkApi.dispatch(
                showNotification({
                    message: __("Email sequence deleted successfully.", "gemcrm"),
                    isShow: true,
                    type: "success",
                })
            );

            return id;
        } catch (error) {
            thunkApi.dispatch(
                showNotification({
                    message: error?.response?.data?.message || error.message,
                    isShow: true,
                    type: "error",
                })
            );
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchSequencesEmails = createAsyncThunk(
    'gemcrm/fetchSequencesEmails',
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

            const url = `${namespace}/email_sequence_campaign/${campaignId}/log/all/emails`;

            const response = await API.get(url);
            return response.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchSequenceLinks = createAsyncThunk(
    "gemcrm/fetchCampaignLinks",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/email_sequence_campaign/${id}/log/all/links`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);


//email sequence capaign Handler

export const fetchSequenceCampaigns = createAsyncThunk(
    "gemcrm/fetchSequenceCampaigns",
    async (
        {
            id,
            page = 1,
            per_page = 10,
            search = "",
            status = "",
            order = "desc",
            order_by = "created_at",
            search_col = "",
        },
        thunkApi
    ) => {
        let params = { page, per_page, order, order_by };

        if (search) params.search = search;
        if (status) params.status = status;
        if (search_col) params.search_col = search_col;

        try {
            const res = await API.get(
                `${namespace}/email_sequence/${id}/campaigns`,
                { params }
            );
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

export const createSequenceCampaign = createAsyncThunk(
    "gemcrm/createSequenceCampaign",
    async ({ id, data }, thunkApi) => {
        try {
            const res = await API.post(
                `${namespace}/email_sequence/${id}/campaigns`,
                data
            );

            thunkApi.dispatch(
                showNotification({
                    message: __("Campaign created successfully.", "gemcrm"),
                    isShow: true,
                    type: "success",
                })
            );

            return res.data;
        } catch (error) {
            thunkApi.dispatch(
                showNotification({
                    message:
                        error?.response?.data?.message || error.message,
                    isShow: true,
                    type: "error",
                })
            );

            return thunkApi.rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

export const fetchSequenceCampaignById = createAsyncThunk(
    "gemcrm/fetchSequenceCampaignById",
    async (id, thunkApi) => {
        try {
            const res = await API.get(
                `${namespace}/email_sequence_campaign/${id}`
            );
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

export const fetchSequenceStats = createAsyncThunk(
    "gemcrm/fetchSequenceStats",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/email_sequence_campaign/${id}/log/all/stats`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const saveSequenceCampaign = createAsyncThunk(
    "gemcrm/saveSequenceCampaign",
    async ({ id, data }, thunkApi) => {
        try {
            const res = await API.post(
                `${namespace}/email_sequence_campaign/${id}`,
                data
            );

            thunkApi.dispatch(
                showNotification({
                    message: __("Campaign saved successfully.", "gemcrm"),
                    isShow: true,
                    type: "success",
                })
            );

            return res.data;
        } catch (error) {
            thunkApi.dispatch(
                showNotification({
                    message:
                        error?.response?.data?.message || error.message,
                    isShow: true,
                    type: "error",
                })
            );

            return thunkApi.rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

export const deleteSequenceCampaign = createAsyncThunk(
    "gemcrm/deleteSequenceCampaign",
    async (id, thunkApi) => {
        try {
            await API.delete(
                `${namespace}/email_sequence_campaign/${id}`
            );

            thunkApi.dispatch(
                showNotification({
                    message: __("Campaign deleted successfully.", "gemcrm"),
                    isShow: true,
                    type: "success",
                })
            );

            return id;
        } catch (error) {
            thunkApi.dispatch(
                showNotification({
                    message:
                        error?.response?.data?.message || error.message,
                    isShow: true,
                    type: "error",
                })
            );

            return thunkApi.rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

export const SequenceTestMail = createAsyncThunk(
    "gemcrm/SequenceTestMail",
    async ({ id, email }, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/email_sequence_campaign/${id}/test-email`, {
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
    campaigns: [],
    emails: [],
    campaigns_page: 1,
    campaigns_per_page: 10,
    campaigns_pages: 0,
    campaigns_total: 0,
    currentCampaign: null,
    page: 1,
    per_page: 10,
    pages: 0,
    total: 0,
    loading: false,
    error: null,
};


const emailSequenceSlice = createSlice({
    name: "emailSequences",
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
            .addCase(fetchEmailSequences.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchEmailSequences.fulfilled, (state, action) => {
                state.loading = false;
                state.records = action.payload.records || [];
                state.page = action.payload.page ?? 1;
                state.pages = action.payload.pages ?? 0;
                state.per_page = action.payload.per_page ?? 10;
                state.total = action.payload.total ?? 0;
            })
            .addCase(fetchEmailSequences.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(createEmailSequence.pending, (state) => {
                state.loading = true;
            })
            .addCase(createEmailSequence.fulfilled, (state, action) => {
                state.loading = false;
                state.records = [action.payload, ...state.records];
                state.total += 1;
            })
            .addCase(createEmailSequence.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(updateEmailSequence.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateEmailSequence.fulfilled, (state, action) => {
                state.loading = false;
                const updated = action.payload;
                const index = state.records.findIndex((i) => i.id === updated.id);
                if (index !== -1) state.records[index] = updated;
            })
            .addCase(updateEmailSequence.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(deleteEmailSequence.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteEmailSequence.fulfilled, (state, action) => {
                state.loading = false;
                state.records = state.records.filter((i) => i.id !== action.payload);
                state.total -= 1;
            })
            .addCase(deleteEmailSequence.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(fetchSequenceCampaigns.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSequenceCampaigns.fulfilled, (state, action) => {
                state.loading = false;

                state.campaigns = action.payload.records || [];
                state.campaigns_page = action.payload.page ?? 1;
                state.campaigns_pages = action.payload.pages ?? 0;
                state.campaigns_per_page = action.payload.per_page ?? 10;
                state.campaigns_total = action.payload.total ?? 0;
            })
            .addCase(fetchSequenceCampaigns.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(createSequenceCampaign.pending, (state) => {
                state.loading = true;
            })
            .addCase(createSequenceCampaign.fulfilled, (state, action) => {
                state.loading = false;

                state.campaigns = [action.payload, ...state.campaigns];
                state.campaigns_total += 1;
            })
            .addCase(createSequenceCampaign.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(fetchSequenceCampaignById.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchSequenceCampaignById.fulfilled, (state, action) => {
                state.loading = false;
                state.currentCampaign = action.payload;
            })
            .addCase(fetchSequenceCampaignById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(saveSequenceCampaign.pending, (state) => {
                state.loading = true;
            })
            .addCase(saveSequenceCampaign.fulfilled, (state, action) => {
                state.loading = false;

                const updated = action.payload;

                // update in list if exists
                const index = state.campaigns.findIndex(
                    (i) => i.id === updated.id
                );

                if (index !== -1) {
                    state.campaigns[index] = updated;
                } else {
                    state.campaigns = [updated, ...state.campaigns];
                    state.campaigns_total += 1;
                }

                state.currentCampaign = updated;
            })
            .addCase(saveSequenceCampaign.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(deleteSequenceCampaign.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteSequenceCampaign.fulfilled, (state, action) => {
                state.loading = false;

                state.campaigns = state.campaigns.filter(
                    (i) => i.id !== action.payload
                );

                state.campaigns_total -= 1;

                if (state.currentCampaign?.id === action.payload) {
                    state.currentCampaign = null;
                }
            })
            .addCase(deleteSequenceCampaign.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(fetchSequencesEmails.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.emails = [];
            })
            .addCase(fetchSequencesEmails.fulfilled, (state, action) => {
                state.loading = false;
                state.emails = action.payload;
            })
            .addCase(fetchSequencesEmails.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { updateCurrentPage, updateItemPerPage } = emailSequenceSlice.actions;
export default emailSequenceSlice.reducer;
