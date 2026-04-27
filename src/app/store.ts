import { configureStore } from "@reduxjs/toolkit";
import kanbanReducer from "@/features/kanban/slices/kanbanSlice";

export const store = configureStore({
  reducer: {
    kanban: kanbanReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
