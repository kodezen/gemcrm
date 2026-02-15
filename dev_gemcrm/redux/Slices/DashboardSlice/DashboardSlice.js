import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { API, namespace } from "@Utils/helper";
import { __ } from '@wordpress/i18n';
import { showNotification } from "../notificationSlice/notificationSlice";

export const fetchStats = createAsyncThunk(
    "gemcrm/fetchStats",
    async (
        _,
        thunkApi
    ) => {
        try {
            const res = await API.get(`${namespace}/dashboard/stats`);
            return res.data;
        } catch (error) {
            return thunkApi.rejectWithValue(error.response?.data || error.message);
        }
    }
);

const dashboardSlice = createSlice({
    name: "dashboard",
    initialState: {},
    reducers: {},
    extraReducers: (builder) => { }
});

export default dashboardSlice.reducer;