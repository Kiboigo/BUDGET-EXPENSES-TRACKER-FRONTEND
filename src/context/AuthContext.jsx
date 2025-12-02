import React, { createContext, useState, useContext, useEffect } from 'react';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const userData = {
        id: '1',
        email,
        name: email.split('@')[0],
        currency: 'USD',
        preferences: {},
        accounts: [
          {
            id: '1',
            name: 'Main Bank Account',
            type: 'checking',
            balance: 5000,
            currency: 'USD'
          }
        ],
        transactions: [
          {
            id: '1',
            type: 'expense',
            amount: 45.50,
            category: 'food',
            description: 'Groceries',
            date: new Date().toISOString(),
            accountId: '1'
          }
        ],
        budgets: [
          {
            id: '1',
            category: 'food',
            amount: 300,
            period: 'monthly',
            spent: 45.50
          }
        ],
        goals: [
          {
            id: '1',
            name: 'Emergency Fund',
            targetAmount: 5000,
            currentAmount: 1500,
            deadline: '2024-12-31',
            color: '#6366f1'
          }
        ]
      };
      
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      toast.success('Welcome back!');
      return userData;
    } catch (error) {
      toast.error('Login failed');
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newUser = {
        id: Date.now().toString(),
        ...userData,
        accounts: [],
        transactions: [],
        budgets: [],
        goals: [],
        groups: []
      };
      
      setUser(newUser);
      localStorage.setItem('user', JSON.stringify(newUser));
      toast.success('Account created successfully!');
      return newUser;
    } catch (error) {
      toast.error('Registration failed');
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
  };

  const updateProfile = (updates) => {
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
    toast.success('Profile updated');
  };

  const value = {
    user,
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