import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { API, namespace } from '@Utils/helper';
import { showNotification } from '../notificationSlice/notificationSlice';
import { __ } from '@wordpress/i18n';


export const createCompanies = createAsyncThunk(
    'gemcrm/createCompanies',
    async (formData, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/companies`, formData);
            thunkApi.dispatch(
                showNotification({
                    message: __('Company created successfully.', 'gemcrm'),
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

export const fetchCompanies = createAsyncThunk(
    'gemcrm/fetchCompanies',
    async ({ page = 1, per_page = 10, search = '' } = {}, thunkApi) => {
        let params = {
            per_page,
            page,
        };
        if (search) params = { ...params, search };
        try {
            const res = await API.get(`${namespace}/companies`, {
                params
            });
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

export const updateCompany = createAsyncThunk(
    'gemcrm/updateCompany',
    async ({ id, data }, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/company/${id}`, data);
            thunkApi.dispatch(
                showNotification({
                    message: __('Company updated successfully.', 'gemcrm'),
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

export const deleteCompany = createAsyncThunk(
    'gemcrm/deleteCompany',
    async (id, thunkApi) => {
        try {
            await API.delete(`${namespace}/company/${id}`);
            thunkApi.dispatch(
                showNotification({
                    message: __('Company deleted successfully.', 'gemcrm'),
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

export const fetchCompanyById = createAsyncThunk(
    "gemcrm/fetchCompanyById",
    async (id, thunkApi) => {
        try {
            const res = await API.get(`${namespace}/company/${id}`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);


const initialState = {
    records: [],
    page: 1,
    per_page: 15,
    total: 0,
    loading: false,
    error: null,
};

const CompaniesSlice = createSlice({
    name: 'companies',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            //companies get endpoint hits
            .addCase(fetchCompanies.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchCompanies.fulfilled, (state, action) => {
                state.loading = false;
                state.records = action.payload.records || [];
                state.page = action.payload.page ?? 1;
                state.pages = action.payload.pages ?? 0;
                state.per_page = action.payload.per_page ?? 15;
                state.total = action.payload.total ?? 0;
            })
            .addCase(fetchCompanies.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            //companies post action
            .addCase(createCompanies.pending, (state) => {
                state.loading = true;
            })
            .addCase(createCompanies.fulfilled, (state, action) => {
                state.loading = false;
                state.records = [action.payload, ...state.records];
                state.total += 1;

            })
            .addCase(createCompanies.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(updateCompany.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateCompany.fulfilled, (state, action) => {
                state.loading = false;
                const updated = action.payload;
                const index = state.records.findIndex((item) => item.id === updated.id);
                if (index !== -1) {
                    state.records[index] = updated; // Replace updated record
                }
            })
            .addCase(updateCompany.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(deleteCompany.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteCompany.fulfilled, (state, action) => {
                state.loading = false;
                state.records = state.records.filter((item) => item.id !== action.payload);
                state.total -= 1;
            })
            .addCase(deleteCompany.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });

    }
});

export default CompaniesSlice.reducer;
