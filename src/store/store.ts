import { configureStore } from '@reduxjs/toolkit';
import appReducer from './slices/appSlice';
import documentsReducer from './slices/documentsSlice';
import insightsReducer from './slices/insightsSlice';

export const store = configureStore({
  reducer: {
    app: appReducer,
    documents: documentsReducer,
    insights: insightsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['documents/uploadDocument/pending', 'documents/uploadDocument/fulfilled'],
        ignoredPaths: ['documents.items', 'app.currentDocument.file'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;