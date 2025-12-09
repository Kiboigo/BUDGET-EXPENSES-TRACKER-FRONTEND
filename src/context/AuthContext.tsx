import React, { createContext, useState, useContext, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import type { User, LoginRequest, RegisterRequest, RegisterResponse } from '../types/types';
import { RootState } from '../app/store';
import { setUserData, clearUser } from '../features/Auth/UserAuthSlice';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (userData: RegisterRequest) => Promise<User>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: any;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const dispatch = useDispatch();
  const userState = useSelector((state: RootState) => state.userAuth);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      try {
        const userData = JSON.parse(storedUser);
        dispatch(setUserData({ user: userData, token }));
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, [dispatch]);

  const login = async (email: string, password: string): Promise<User> => {
    setLoading(true);

    // Always try local storage first (for development/demo)
    console.log('Checking local storage for user:', email);
    const storedUsers = JSON.parse(localStorage.getItem('localUsers') || '[]');
    const localUser = storedUsers.find((u: any) => u.email === email.trim());

    if (localUser) {
      console.log('Found user in local storage, logging in locally');
      // Set user data for local storage mode
      localStorage.setItem('user', JSON.stringify(localUser));
      localStorage.setItem('token', 'local-token-' + Date.now());
      localStorage.setItem('localMode', 'true');

      dispatch(setUserData({ user: localUser, token: 'local-token-' + Date.now() }));

      toast.success('Logged in successfully!');
      setLoading(false);
      return localUser;
    }

    // If no local user found, show error (don't try API since it's not available)
    console.log('No local user found for:', email);
    toast.error('Account not found. Please register first.');
    setLoading(false);
    throw new Error('User not found');
  };

  const register = async (userData: RegisterRequest): Promise<User> => {
    setLoading(true);

    // Always use local storage for registration (for development/demo)
    console.log('Creating user in local storage:', userData.email);

    // Get existing users from localStorage
    const storedUsers = JSON.parse(localStorage.getItem('localUsers') || '[]');

    // Check if user already exists
    const existingUser = storedUsers.find((u: any) => u.email === userData.email.trim());
    if (existingUser) {
      toast.error('An account with this email already exists.');
      setLoading(false);
      throw new Error('User already exists in local storage');
    }

    // Create new user for local storage
    const newUser: User = {
      id: 'local-user-' + Date.now(),
      name: userData.name,
      email: userData.email.trim(),
      phone: userData.phone || '',
      currency: userData.currency || 'USD',
      preferences: {},
      accounts: [],
      transactions: [],
      budgets: [],
      goals: [],
      transactionTemplates: [],
      billReminders: []
    };

    // Save to local storage
    storedUsers.push(newUser);
    localStorage.setItem('localUsers', JSON.stringify(storedUsers));

    toast.success('Account created successfully! Please sign in to continue.');
    setLoading(false);
    return newUser;
  };

  const logout = () => {
    dispatch(clearUser());
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('localMode');
    toast.success('Logged out successfully');
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!userState.user) return;
    const updatedUser = { ...userState.user, ...updates };
    dispatch(setUserData({ user: updatedUser, token: userState.token || '' }));
    toast.success('Profile updated');
  };

  const value = {
    user: userState.user,
    login,
    register,
    logout,
    updateProfile,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;