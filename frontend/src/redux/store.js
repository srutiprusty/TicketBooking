import { configureStore } from "@reduxjs/toolkit";
import authReducer, { authListenerMiddleware } from "./authSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
  middleware: (defaultMiddleware) =>
    defaultMiddleware().prepend(authListenerMiddleware.middleware),
});
