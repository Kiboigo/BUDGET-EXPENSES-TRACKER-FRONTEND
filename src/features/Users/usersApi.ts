import { createApi } from '@reduxjs/toolkit/query/react';
import type { TUser, User } from '../../types/types';
import { baseQueryWithAuth } from '../../utils/baseQuery';

export const usersAPI = createApi({
    reducerPath: 'usersAPI',
    baseQuery: baseQueryWithAuth,
    tagTypes: ['getUsers', 'User'],
    endpoints: (builder) => ({
        getUsers: builder.query<TUser[], void>({
            query: () => '/users/get-all',
            providesTags: ['getUsers'],
        }),

        getUser: builder.query<TUser, number>({
            query: (user_id) => `/users/get-user/${user_id}`,
            providesTags: ['getUsers'],
        }),

        createUser: builder.mutation<User, Partial<User>>({
            query: (newUser) => ({
                url: '/users/create-user',
                method: 'POST',
                body: newUser,
            }),
            invalidatesTags: ['getUsers', 'User'],
        }),
        updateUser: builder.mutation<TUser, { id: number; data: Partial<TUser> }>({
            query: ({ id, data }) => ({
                url: `/users/update-user/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['getUsers', 'User'],
        }),
        deleteUser: builder.mutation<{ success: boolean; id: number }, number>({
            query: (id) => ({
                url: `/users/delete-user/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['getUsers', 'User'],
        }),
    }),
});

export const {
    useGetUsersQuery,
    useGetUserQuery,
    useCreateUserMutation,
    useUpdateUserMutation,
    useDeleteUserMutation,
} = usersAPI;

export default usersAPI;
