import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { UserAuthenticatedState } from '../../types/types';
import type { TUser } from '../../types/types';

const initialState: UserAuthenticatedState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const userAuthenticationSlice = createSlice({
  name: 'authUser',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setUserData: (state, action: PayloadAction<{user: TUser; token: string}>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.loading = false;
      state.error = null;
      localStorage.setItem('user', JSON.stringify(action.payload.user));
      localStorage.setItem('token', action.payload.token);
    },
    clearUser(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  },
});

export const { setLoading, setError, setUserData, clearUser } = userAuthenticationSlice.actions;
export default userAuthenticationSlice.reducer;
