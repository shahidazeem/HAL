import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import lawyersReducer from './slices/lawyersSlice'
import casesReducer from './slices/casesSlice'
import chatReducer from './slices/chatSlice'
import notificationsReducer from './slices/notificationsSlice'
import uiReducer from './slices/uiSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    lawyers: lawyersReducer,
    cases: casesReducer,
    chat: chatReducer,
    notifications: notificationsReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
})

