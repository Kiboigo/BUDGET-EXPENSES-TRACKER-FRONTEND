import { configureStore } from "@reduxjs/toolkit";
import userActionsReducer from "../features/Users/userActionsSlice";
import userAuthReducer from "../features/Auth/UserAuthSlice";

import { loginApi } from "../features/Auth/LoginApi";
import { registrationAPI } from "../features/Auth/RegistrationAPI";

export const store = configureStore({
  reducer: {
    userActions: userActionsReducer,
    userAuth: userAuthReducer,

    // RTK Query reducers
    [loginApi.reducerPath]: loginApi.reducer,
    [registrationAPI.reducerPath]: registrationAPI.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      loginApi.middleware,
      registrationAPI.middleware
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
