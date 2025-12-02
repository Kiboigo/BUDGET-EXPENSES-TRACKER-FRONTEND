import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Sync with user data when user changes
  useEffect(() => {
    if (user) {
      setTransactions(user.transactions || []);
      setAccounts(user.accounts || []);
      setBudgets(user.budgets || []);
      setGoals(user.goals || []);
    } else {
      // Reset when user logs out
      setTransactions([]);
      setAccounts([]);
      setBudgets([]);
      setGoals([]);
    }
  }, [user]);

  // Update user data in localStorage whenever state changes
  useEffect(() => {
    if (user) {
      const updatedUser = {
        ...user,
        transactions,
        accounts,
        budgets,
        goals
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  }, [transactions, accounts, budgets, goals, user]);

  // Calculate financial summary
  const financialSummary = {
    totalIncome: transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0),
    totalExpenses: transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0),
    balance: accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0)
  };

  // Add transaction
  const addTransaction = (transaction) => {
    const newTransaction = {
      id: Date.now().toString(),
      ...transaction,
      date: new Date().toISOString()
    };
    
    setTransactions(prev => [newTransaction, ...prev]);
    
    // Update account balance
    if (transaction.accountId) {
      setAccounts(prev => prev.map(acc => 
        acc.id === transaction.accountId 
          ? { 
              ...acc, 
              balance: (acc.balance || 0) + (transaction.type === 'income' ? transaction.amount : -transaction.amount)
            } 
          : acc
      ));
    }
  };

  // Add account
  const addAccount = (account) => {
    const newAccount = {
      id: Date.now().toString(),
      balance: 0,
      ...account
    };
    setAccounts(prev => [...prev, newAccount]);
  };

  // Add budget
  const addBudget = (budget) => {
    const newBudget = {
      id: Date.now().toString(),
      spent: 0,
      ...budget
    };
    setBudgets(prev => [...prev, newBudget]);
  };

  // Add goal
  const addGoal = (goal) => {
    const newGoal = {
      id: Date.now().toString(),
      currentAmount: 0,
      ...goal
    };
    setGoals(prev => [...prev, newGoal]);
  };

  const value = {
    transactions,
    accounts,
    budgets,
    goals,
    notifications,
    financialSummary,
    addTransaction,
    addAccount,
    addBudget,
    addGoal,
    setTransactions,
    setAccounts,
    setBudgets,
    setGoals
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};