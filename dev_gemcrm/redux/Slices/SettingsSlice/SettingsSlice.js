import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { API, makeRequest, namespace } from '@Utils/helper';
import { showNotification } from '../notificationSlice/notificationSlice';
import { __ } from '@wordpress/i18n';

export const fetchSettings = createAsyncThunk(
    'gemcrm/fetchSettings',
    async (thunkApi) => {
        try {
            return API.get(namespace + '/settings').then((res) => {
                return res.data;
            });

        } catch (error) {
            console.log({ error });
        }

    })

export const fetchRoles = createAsyncThunk(
    'gemcrm/fetchRoles',
    async (thunkApi) => {
        try {
            return API.get(namespace + '/roles').then((res) => {
                return res.data;
            });

        } catch (error) {
            console.log({ error });
        }

    })

export const updateSettings = createAsyncThunk(
    'gemcrm/updateSettings',
    async (formData, thunkApi) => {
        try {
            const res = await API.post(`${namespace}/settings`, formData);
            thunkApi.dispatch(
                showNotification({
                    message: __('Settings updated successfully.', 'gemcrm'),
                    isShow: true,
                    type: 'success',
                })
            );
            return res.data;
        } catch (error) {
            console.error('Update settings error:', error);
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




const settingsSlice = createSlice({
    name: 'settings',
    initialState: {
        data: false,
        loading: true,
        roles: false,
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchSettings.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchSettings.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchSettings.rejected, (state) => {
                state.loading = false;
            })
            .addCase(updateSettings.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateSettings.fulfilled, (state, action) => {
                state.loading = false;
                state.data = {
                    ...state.data,
                    ...action.payload
                };
            })
            .addCase(updateSettings.rejected, (state) => {
                state.loading = false;
            })
            .addCase(fetchRoles.fulfilled, (state, action) => {
                state.roles = action.payload;
            });
    }
})

export default settingsSlice.reducer;
