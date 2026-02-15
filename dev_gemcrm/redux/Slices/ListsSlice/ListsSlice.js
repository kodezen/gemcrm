import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { API, namespace } from "@Utils/helper";
import { __ } from '@wordpress/i18n';
import { showNotification } from "../notificationSlice/notificationSlice";

export const fetchLists = createAsyncThunk(
    "gemcrm/fetchLists",
    async (
        { page = 1, per_page = 10, search = "", status = "", order = "desc", order_by = "created_at", search_col = "" } = {},
        thunkApi
    ) => {
        let params = { page, per_page, order, order_by };

        if (search) params.search = search;
        if (status) params.status = status;
        if (search_col) params.search_col = search_col;

        try {
            const res = await API.get(`${namespace}/lists`, { params });
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const createList = createAsyncThunk(
    "gemcrm/createList",
    async (formData, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/lists`, formData);
            thunkApi.dispatch(
                showNotification({
                    message: __('List created successfully.', 'gemcrm'),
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

export const fetchListById = createAsyncThunk(
    "gemcrm/fetchListById",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/list/${id}`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const updateList = createAsyncThunk(
    "gemcrm/updateList",
    async ({ id, data }, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/list/${id}`, data);
            thunkApi.dispatch(
                showNotification({
                    message: __('List updated successfully.', 'gemcrm'),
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

export const deleteList = createAsyncThunk(
    "gemcrm/deleteList",
    async (id, thunkApi) => {
        try {
            await API.delete(`${namespace}/list/${id}`);
            thunkApi.dispatch(
                showNotification({
                    message: __('List deleted successfully.', 'gemcrm'),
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

const listsSlice = createSlice({
    name: "lists",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            /* Fetch All Lists */
            .addCase(fetchLists.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchLists.fulfilled, (state, action) => {
                state.loading = false;
                state.records = action.payload.records || [];
                state.page = action.payload.page ?? 1;
                state.pages = action.payload.pages ?? 0;
                state.per_page = action.payload.per_page ?? 10;
                state.total = action.payload.total ?? 0;
            })
            .addCase(fetchLists.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            /* Create List */
            .addCase(createList.pending, (state) => {
                state.loading = true;
            })
            .addCase(createList.fulfilled, (state, action) => {
                state.loading = false;
                state.records = [action.payload, ...state.records];
                 state.total += 1;

            })
            .addCase(createList.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            /* Fetch Single */
            .addCase(fetchListById.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchListById.fulfilled, (state, action) => {
                state.loading = false;
                state.single = action.payload;
            })
            .addCase(fetchListById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            /* Update List */
            .addCase(updateList.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateList.fulfilled, (state, action) => {
                state.loading = false;
                const updated = action.payload;
                const index = state.records.findIndex((item) => item.id === updated.id);
                if (index !== -1) {
                    state.records[index] = updated;
                }
            })
            .addCase(updateList.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            /* Delete List */
            .addCase(deleteList.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteList.fulfilled, (state, action) => {
                state.loading = false;
                state.records = state.records.filter((item) => item.id !== action.payload);
                state.total -= 1;
            })
            .addCase(deleteList.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export default listsSlice.reducer;
