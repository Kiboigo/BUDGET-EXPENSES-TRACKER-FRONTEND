import { createApi } from '@reduxjs/toolkit/query/react';
import type { LoginResponse, LoginRequest } from '../../types/types';
import { baseQueryWithAuth } from '../../utils/baseQuery';

export const loginApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Auth'],
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (user) => ({
        url: '/auth/signin',
        method: 'POST',
        body: user,
      }),
      invalidatesTags: ['Auth'],
    }),
  }),
});

export const { useLoginMutation } = loginApi;

export default loginApi;
