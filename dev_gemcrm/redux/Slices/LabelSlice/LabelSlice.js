import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { API, namespace } from "@Utils/helper";
import { __ } from '@wordpress/i18n';
import { showNotification } from "../notificationSlice/notificationSlice";

export const fetchLabels = createAsyncThunk(
    "gemcrm/fetchLabels",
    async (
        {
            page = 1,
            per_page = 10,
            search = "",
            status = "",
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
            const res = await API.get(`${namespace}/labels`, { params });
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const createLabel = createAsyncThunk(
    "gemcrm/createLabel",
    async (formData, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/labels`, formData);
            thunkApi.dispatch(
                showNotification({
                    message: __('Label created successfully.', 'gemcrm'),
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

export const fetchLabelById = createAsyncThunk(
    "gemcrm/fetchLabelById",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/label/${id}`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const updateLabel = createAsyncThunk(
    "gemcrm/updateLabel",
    async ({ id, data }, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/label/${id}`, data);
            thunkApi.dispatch(
                showNotification({
                    message: __('Label updated successfully.', 'gemcrm'),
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

export const deleteLabel = createAsyncThunk(
    "gemcrm/deleteLabel",
    async (id, thunkApi) => {
        try {
            await API.delete(`${namespace}/label/${id}`);
            thunkApi.dispatch(
                showNotification({
                    message: __('Label deleted successfully.', 'gemcrm'),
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


const initialState = {
    records: [],
    single: null,
    page: 1,
    per_page: 10,
    pages: 0,
    total: 0,
    loading: false,
    error: null,
};

const labelsSlice = createSlice({
    name: "labels",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch Labels
            .addCase(fetchLabels.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchLabels.fulfilled, (state, action) => {
                state.loading = false;
                state.records = action.payload.records || [];
                state.page = action.payload.page ?? 1;
                state.pages = action.payload.pages ?? 0;
                state.per_page = action.payload.per_page ?? 10;
                state.total = action.payload.total ?? 0;
            })
            .addCase(fetchLabels.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Create Label
            .addCase(createLabel.pending, (state) => {
                state.loading = true;
            })
            .addCase(createLabel.fulfilled, (state, action) => {
                state.loading = false;
                state.records = [action.payload, ...state.records];
                state.total += 1;
            })
            .addCase(createLabel.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Fetch Single Label
            .addCase(fetchLabelById.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchLabelById.fulfilled, (state, action) => {
                state.loading = false;
                state.single = action.payload;
            })
            .addCase(fetchLabelById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Update Label
            .addCase(updateLabel.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateLabel.fulfilled, (state, action) => {
                state.loading = false;
                const updated = action.payload;

                const index = state.records.findIndex(
                    (item) => item.id === updated.id
                );

                if (index !== -1) {
                    state.records[index] = updated;
                }
            })
            .addCase(updateLabel.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Delete Label
            .addCase(deleteLabel.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteLabel.fulfilled, (state, action) => {
                state.loading = false;
                state.records = state.records.filter(
                    (item) => item.id !== action.payload
                );
                state.total -= 1;
            })
            .addCase(deleteLabel.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export default labelsSlice.reducer;
