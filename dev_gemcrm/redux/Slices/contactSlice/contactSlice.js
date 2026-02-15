import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { API, namespace } from "@Utils/helper";
import { showNotification } from "../notificationSlice/notificationSlice";
import { __ } from '@wordpress/i18n';

export const fetchContacts = createAsyncThunk(
  "contacts/fetchContacts",
  async (
    {
      page = 1,
      per_page = 10,
      search = "",
      status = "",
      order = "desc",
      order_by = "created_at",
      search_col = "",
      list_id = 0,
      tag_id = 0
    } = {},
    thunkApi
  ) => {
    let params = { page, per_page, order, order_by };

    if (search) params.search = search;
    if (status) params.status = status;
    if (search_col) params.search_col = search_col;

    if (list_id && Number(list_id) > 0) {
      params["label_ids[0]"] = list_id;
    }

    if (tag_id && Number(tag_id) > 0) {
      params["label_ids[1]"] = tag_id;
    }
    try {
      const res = await API.get(`${namespace}/contacts`, { params });
      return res.data;
    } catch (error) {
      return thunkApi.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createContact = createAsyncThunk(
  "contacts/createContact",
  async (formData, thunkApi) => {
    try {
      const res = await API.post(`${namespace}/contacts`, formData);
      thunkApi.dispatch(
        showNotification({
          message: __('Contact created successfully.', 'gemcrm'),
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

export const resendContactMail = createAsyncThunk(
  "contacts/resendContactMail",
  async ({campaignId, contactId, logId}, thunkApi) => {
    try {
      const res = await API.post(`${namespace}/campaign/${campaignId}/log/${logId}/contact/${contactId}/send-email`);
      thunkApi.dispatch(
        showNotification({
          message: __('Email Send successfully.', 'gemcrm'),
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

export const fetchContactById = createAsyncThunk(
  "contacts/fetchContactById",
  async (id, thunkApi) => {
    try {
      const res = await API.get(`${namespace}/contact/${id}`);
      return res.data;
    } catch (error) {
      return thunkApi.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchContactEmail = createAsyncThunk(
  "contacts/fetchContactEmail",
  async (id, thunkApi) => {
    try {
      const res = await API.get(`${namespace}/contact/${id}/emails`);
      return res.data;
    } catch (error) {
      return thunkApi.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateContact = createAsyncThunk(
  "contacts/updateContact",
  async ({ id, data }, thunkApi) => {
    try {
      const res = await API.post(`${namespace}/contact/${id}`, data);
      thunkApi.dispatch(
        showNotification({
          message: __('Contact updated successfully.', 'gemcrm'),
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

export const deleteContact = createAsyncThunk(
  "contacts/deleteContact",
  async (id, thunkApi) => {
    try {
      await API.delete(`${namespace}/contact/${id}`);
      thunkApi.dispatch(
        showNotification({
          message: __('Contact deleted successfully..', 'gemcrm'),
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

const contactsSlice = createSlice({
  name: "contacts",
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
      /* Fetch Contacts */
      .addCase(fetchContacts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchContacts.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload.records || [];
        state.page = action.payload.page ?? 1;
        state.pages = action.payload.pages ?? 0;
        state.per_page = action.payload.per_page ?? 10;
        state.total = action.payload.total ?? 0;
      })
      .addCase(fetchContacts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* Create Contact */
      .addCase(createContact.pending, (state) => {
        state.loading = true;
      })
      .addCase(createContact.fulfilled, (state, action) => {
        state.loading = false;
        state.records = [action.payload, ...state.records];
        state.total += 1;
      })
      .addCase(createContact.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* Fetch Single */
      .addCase(fetchContactById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchContactById.fulfilled, (state, action) => {
        state.loading = false;
        state.single = action.payload;
      })
      .addCase(fetchContactById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* Update */
      .addCase(updateContact.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateContact.fulfilled, (state, action) => {
        state.loading = false;
        const updated = action.payload;
        const index = state.records.findIndex((c) => c.id === updated.id);
        if (index !== -1) state.records[index] = updated;
      })
      .addCase(updateContact.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* Delete */
      .addCase(deleteContact.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteContact.fulfilled, (state, action) => {
        state.loading = false;
        state.records = state.records.filter((c) => c.id !== action.payload);
        state.total -= 1;
      })
      .addCase(deleteContact.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});
export const { updateCurrentPage, updateItemPerPage } = contactsSlice.actions;
export default contactsSlice.reducer;
