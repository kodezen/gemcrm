import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { API, namespace } from "@Utils/helper";
import { showNotification } from "../notificationSlice/notificationSlice";
import { __ } from '@wordpress/i18n';

export const fetchTags = createAsyncThunk(
    "gemcrm/fetchTags",
    async (
        { page = 1, per_page = 10, search = "", status = "", order = "desc", order_by = "created_at", search_col = "" } = {},
        thunkApi
    ) => {
        let params = { page, per_page, order, order_by };
        if (search) params.search = search;
        if (status) params.status = status;
        if (search_col) params.search_col = search_col;

        try {
            const res = await API.get(`${namespace}/tags`, { params });
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const createTag = createAsyncThunk(
    "gemcrm/createTag",
    async (formData, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/tags`, formData);
            thunkApi.dispatch(showNotification({
                message: __('Tag created successfully', 'gemcrm'),
                isShow: true,
                type: 'success'
            }))
            return res.data;
        } catch (error) {
            thunkApi.dispatch(showNotification({
                message: error?.response?.data?.message || error.message,
                isShow: true,
                type: 'error',
            }));
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchTagById = createAsyncThunk(
    "gemcrm/fetchTagById",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/tag/${id}`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const updateTag = createAsyncThunk(
    "gemcrm/updateTag",
    async (formData, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/tag/${formData.id}`, formData);
            thunkApi.dispatch(showNotification({
                message: __('Tag updated successfully', 'gemcrm'),
                isShow: true,
                type: 'success'
            }))
            return res.data;
        } catch (error) {
            thunkApi.dispatch(showNotification({
                message: error?.response?.data?.message || error.message,
                isShow: true,
                type: 'error',
            }));
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const deleteTag = createAsyncThunk(
    "gemcrm/deleteTag",
    async (id, thunkApi) => {
        try {
            await API.delete(`${namespace}/tag/${id}`);
            thunkApi.dispatch(
                showNotification({
                    message: __('Tag deleted successfully.', 'gemcrm'),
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

const tagsSlice = createSlice({
    name: "tags",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch Tags
            .addCase(fetchTags.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTags.fulfilled, (state, action) => {
                state.loading = false;
                state.records = action.payload.records || [];
                state.page = action.payload.page ?? 1;
                state.pages = action.payload.pages ?? 0;
                state.per_page = action.payload.per_page ?? 10;
                state.total = action.payload.total ?? 0;
            })
            .addCase(fetchTags.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Create Tag
            .addCase(createTag.pending, (state) => {
                state.loading = true;
            })
            .addCase(createTag.fulfilled, (state, action) => {
                state.loading = false;
                state.records.unshift(action.payload);
                state.total += 1;
            })
            .addCase(createTag.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Fetch Single Tag
            .addCase(fetchTagById.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchTagById.fulfilled, (state, action) => {
                state.loading = false;
                state.single = action.payload;
            })
            .addCase(fetchTagById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Update Tag
            .addCase(updateTag.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateTag.fulfilled, (state, action) => {
                state.loading = false;
                const updated = action.payload;
                const index = state.records.findIndex((item) => item.id === updated.id);
                if (index !== -1) {
                    state.records[index] = updated;
                }
            })
            .addCase(updateTag.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Delete Tag
            .addCase(deleteTag.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteTag.fulfilled, (state, action) => {
                state.loading = false;
                state.records = state.records.filter((item) => item.id !== action.payload);
                state.total -= 1;
            })
            .addCase(deleteTag.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export default tagsSlice.reducer;
