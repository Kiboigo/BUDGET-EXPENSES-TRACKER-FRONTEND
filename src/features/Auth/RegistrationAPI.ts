import { createApi } from '@reduxjs/toolkit/query/react';
import type { RegisterRequest, RegisterResponse } from '../../types/types';
import { baseQueryWithAuth } from '../../utils/baseQuery';

export const registrationAPI = createApi({
    reducerPath: 'registrationAPI',
    baseQuery: baseQueryWithAuth,
    tagTypes: ['User', 'Auth'],
    endpoints: (builder) => ({
        register: builder.mutation<RegisterResponse, RegisterRequest>({
            query: (newUser) => ({
                url: '/auth/register',
                method: 'POST',
                body: newUser,
                headers: {
                    'Content-Type': 'application/json',
                },
            }),
            invalidatesTags: ['User', 'Auth'],
        }),
    }),
});

export const { useRegisterMutation } = registrationAPI;

export default registrationAPI;
