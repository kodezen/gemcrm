import { configureStore } from '@reduxjs/toolkit';
import menuReducer from './Slices/menuSlice/menuSlice';
import settingsReducer from './Slices/SettingsSlice/SettingsSlice';
import companiesReducer from './Slices/CompaniesSlice/CompaniesSlice';
import contactReducer from './Slices/contactSlice/contactSlice';
import notificationReducer from './Slices/notificationSlice/notificationSlice'
import listsReducer from './Slices/ListsSlice/ListsSlice';
import tagsReducer from './Slices/TagsSlice/TagsSlice';
import labelReducer from './Slices/LabelSlice/LabelSlice';
import campaignsReducer from './Slices/campaignsSlice/campaignsSlice';
import emailTemplatesReducer from './Slices/EmailTemplateSlice/EmailTemplateSlice';
import recurringCampaignReducer from './Slices/recurringCampaignSlice/recurringCampaignSlice';
import emailSequenceReducer from './Slices/SequenceSlice/SequenceSlice';
import dashboardReducer from './Slices/DashboardSlice/DashboardSlice';

import logger from 'redux-logger';

let middleware = [];
if (process.env.NODE_ENV !== 'production') {
	middleware = [logger];
}

const store = configureStore({
	reducer: {
		companies: companiesReducer,
		settings: settingsReducer,
		adminmenu: menuReducer,
		contact: contactReducer,
		notification: notificationReducer,
		lists: listsReducer,
		tags: tagsReducer,
		label: labelReducer,
		campaigns: campaignsReducer,
		emailTemplates: emailTemplatesReducer,
		recurringCampaign: recurringCampaignReducer,
		emailSequences: emailSequenceReducer,
		dashboardStats: dashboardReducer,
	},
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware().concat(...middleware),
});

export default store;
