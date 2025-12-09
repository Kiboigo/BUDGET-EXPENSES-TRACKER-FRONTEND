import React, { createContext, useState, useContext, useEffect } from 'react';
import type { Category } from '../types/types';

// API utility functions
const apiAvailable = () => {
  return !!import.meta.env.VITE_API_BASE_URL;
};

const authFetch = async (endpoint: string, options: RequestInit = {}) => {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
  const token = localStorage.getItem('token');

  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  const response = await fetch(`${baseUrl}/api${endpoint}`, config);

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

const AppContext = createContext<any>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: any;
}

export const AppProvider = ({ children }: AppProviderProps) => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [budgets, setBudgets] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [recurringTransactions, setRecurringTransactions] = useState<any[]>([]);
  const [transactionTemplates, setTransactionTemplates] = useState<any[]>([]);
  const [billReminders, setBillReminders] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });
  const defaultCategories: Category[] = [
    // Default income categories
    { id: 'salary', name: 'Salary', type: 'income', isDefault: true, created_at: new Date().toISOString() },
    { id: 'freelance', name: 'Freelance', type: 'income', isDefault: true, created_at: new Date().toISOString() },
    { id: 'investment', name: 'Investment', type: 'income', isDefault: true, created_at: new Date().toISOString() },
    { id: 'bonus', name: 'Bonus', type: 'income', isDefault: true, created_at: new Date().toISOString() },
    { id: 'other-income', name: 'Other', type: 'income', isDefault: true, created_at: new Date().toISOString() },

    // Default expense categories
    { id: 'food', name: 'Food & Dining', type: 'expense', isDefault: true, created_at: new Date().toISOString() },
    { id: 'transport', name: 'Transportation', type: 'expense', isDefault: true, created_at: new Date().toISOString() },
    { id: 'entertainment', name: 'Entertainment', type: 'expense', isDefault: true, created_at: new Date().toISOString() },
    { id: 'shopping', name: 'Shopping', type: 'expense', isDefault: true, created_at: new Date().toISOString() },
    { id: 'bills', name: 'Bills & Utilities', type: 'expense', isDefault: true, created_at: new Date().toISOString() },
    { id: 'healthcare', name: 'Healthcare', type: 'expense', isDefault: true, created_at: new Date().toISOString() },
    { id: 'education', name: 'Education', type: 'expense', isDefault: true, created_at: new Date().toISOString() },
    { id: 'other-expense', name: 'Other', type: 'expense', isDefault: true, created_at: new Date().toISOString() },
  ];

  const [categories, setCategories] = useState<Category[]>(defaultCategories);

  // Theme toggle function
  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      const newMode = !prev;
      localStorage.setItem('darkMode', JSON.stringify(newMode));
      return newMode;
    });
  };

  // Apply theme to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Initialize from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const isLocalMode = localStorage.getItem('localMode') === 'true';

    if (storedUser) {
      const user = JSON.parse(storedUser);

      // Load user data
      setTransactions(user.transactions || []);
      setAccounts(user.accounts || []);
      setBudgets(user.budgets || []);
      setGoals(user.goals || []);
      setRecurringTransactions(user.recurringTransactions || []);
      setTransactionTemplates(user.transactionTemplates || []);
      setBillReminders(user.billReminders || []);

      // If in local mode, also load from user's local data storage
      if (isLocalMode && user.id) {
        const userDataKey = `userData_${user.id}`;
        const storedUserData = localStorage.getItem(userDataKey);

        if (storedUserData) {
          try {
            const userData = JSON.parse(storedUserData);
            setTransactions(userData.transactions || []);
            setAccounts(userData.accounts || []);
            setBudgets(userData.budgets || []);
            setGoals(userData.goals || []);
            setRecurringTransactions(userData.recurringTransactions || []);
            setTransactionTemplates(userData.transactionTemplates || []);
            setBillReminders(userData.billReminders || []);
          } catch (error) {
            console.error('Error loading user data from localStorage:', error);
          }
        }
      }
    }

    // If API available, try to fetch fresh data for the current user
    const tryFetchRemote = async () => {
      if (!apiAvailable()) return;
      if (!storedUser) return;
      try {
        const user = JSON.parse(storedUser);
        const [accountsRes, transactionsRes, budgetsRes, goalsRes, categoriesRes, templatesRes, remindersRes] = await Promise.all([
          authFetch(`/users/${user.id}/accounts`),
          authFetch(`/users/${user.id}/transactions`),
          authFetch(`/users/${user.id}/budgets`),
          authFetch(`/users/${user.id}/goals`),
          authFetch(`/users/${user.id}/categories`),
          authFetch(`/users/${user.id}/templates`),
          authFetch(`/users/${user.id}/bill-reminders`)
        ].map(p => p.catch(() => null))); // Handle individual failures

        if (accountsRes) setAccounts(accountsRes);
        if (transactionsRes) setTransactions(transactionsRes);
        if (budgetsRes) setBudgets(budgetsRes);
        if (goalsRes) setGoals(goalsRes);
        if (categoriesRes) setCategories(prev => [...defaultCategories, ...categoriesRes]);
        if (templatesRes) setTransactionTemplates(templatesRes);
        if (remindersRes) setBillReminders(remindersRes);
      } catch (err) {
        console.log('API fetch failed, using local data:', err);
        // keep local data if remote fails
      }
    };

    tryFetchRemote();
  }, []);

  // Save user data to localStorage when in local mode
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const isLocalMode = localStorage.getItem('localMode') === 'true';

    if (storedUser && isLocalMode) {
      const user = JSON.parse(storedUser);
      const userDataKey = `userData_${user.id}`;

      const userData = {
        transactions,
        accounts,
        budgets,
        goals,
        recurringTransactions,
        transactionTemplates,
        billReminders,
        lastUpdated: new Date().toISOString()
      };

      localStorage.setItem(userDataKey, JSON.stringify(userData));
    }
  }, [transactions, accounts, budgets, goals, recurringTransactions]);

  // Calculate financial summary
  const financialSummary = {
    totalIncome: transactions
      .filter((t: any) => t.type === 'income')
      .reduce((sum: number, t: any) => sum + t.amount, 0),
    totalExpenses: transactions
      .filter((t: any) => t.type === 'expense')
      .reduce((sum: number, t: any) => sum + t.amount, 0),
    balance: accounts.reduce((sum: number, acc: any) => sum + (acc.balance || 0), 0)
  };

  // Add transaction
  const addTransaction = (transaction: any) => {
    const newTransaction = {
      id: Date.now().toString(),
      ...transaction,
      date: new Date().toISOString(),
      notes: transaction.notes || '',
      tags: transaction.tags || []
    };
    
    setTransactions((prev: any[]) => [newTransaction, ...prev]);
    
    // Update account balance
    if (transaction.accountId) {
      setAccounts((prev: any[]) => prev.map((acc: any) => 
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
  const addAccount = (account: any) => {
    const newAccount = {
      id: Date.now().toString(),
      balance: 0,
      ...account
    };
    setAccounts((prev: any[]) => [...prev, newAccount]);
  };

  // Add budget
  const addBudget = (budget: any) => {
    const newBudget = {
      id: Date.now().toString(),
      spent: 0,
      ...budget
    };
    setBudgets((prev: any[]) => [...prev, newBudget]);
  };

  // Add goal
  const addGoal = (goal: any) => {
    const newGoal = {
      id: Date.now().toString(),
      currentAmount: 0,
      ...goal
    };
    setGoals((prev: any[]) => [...prev, newGoal]);
  };

  // Contribute to an existing goal
  const addToGoal = (goalId: string, amount: number) => {
    setGoals((prev: any[]) => {
      const updated = prev.map((g: any) =>
        g.id === goalId ? { ...g, currentAmount: (g.currentAmount || 0) + Number(amount) } : g
      );

      // persist local user copy
      try {
        const stored = localStorage.getItem('user');
        if (stored) {
          const u = JSON.parse(stored);
          const newU = { ...u, goals: updated };
          localStorage.setItem('user', JSON.stringify(newU));
        }
      } catch (e) {}

      return updated;
    });

    // Try to sync with backend if available
    // Commented out for now to avoid build errors
    /*
    if (apiAvailable()) {
      (async () => {
        try {
          const stored = localStorage.getItem('user');
          if (!stored) return;
          const u = JSON.parse(stored);
          await authFetch(`/users/${u.id}/goals/${goalId}`, {
            method: 'PATCH',
            body: JSON.stringify({ amount: Number(amount) })
          });
        } catch (err) {
          // ignore sync errors for now
        }
      })();
    }
    */
  };

  // Add recurring transaction
  const addRecurringTransaction = (recurring: any) => {
    const newRecurring = {
      id: Date.now().toString(),
      active: true,
      nextDueDate: new Date().toISOString(),
      ...recurring
    };
    
    setRecurringTransactions((prev: any[]) => [...prev, newRecurring]);

    // Persist to localStorage
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        const u = JSON.parse(stored);
        u.recurringTransactions = [...(u.recurringTransactions || []), newRecurring];
        localStorage.setItem('user', JSON.stringify(u));
      }
    } catch (e) {}
  };

  // Update recurring transaction
  const updateRecurringTransaction = (id: string, updates: any) => {
    setRecurringTransactions((prev: any[]) => {
      const updated = prev.map((r: any) => r.id === id ? { ...r, ...updates } : r);
      
      try {
        const stored = localStorage.getItem('user');
        if (stored) {
          const u = JSON.parse(stored);
          u.recurringTransactions = updated;
          localStorage.setItem('user', JSON.stringify(u));
        }
      } catch (e) {}
      
      return updated;
    });
  };

  // Delete recurring transaction
  const deleteRecurringTransaction = (id: string) => {
    setRecurringTransactions((prev: any[]) => {
      const updated = prev.filter((r: any) => r.id !== id);

      try {
        const stored = localStorage.getItem('user');
        if (stored) {
          const u = JSON.parse(stored);
          u.recurringTransactions = updated;
          localStorage.setItem('user', JSON.stringify(u));
        }
      } catch (e) {}

      return updated;
    });
  };

  // Transaction Template functions
  const addTransactionTemplate = (template: any) => {
    const newTemplate = {
      id: Date.now().toString(),
      isFavorite: false,
      usageCount: 0,
      created_at: new Date().toISOString(),
      ...template
    };
    setTransactionTemplates((prev: any[]) => [...prev, newTemplate]);
  };

  const updateTransactionTemplate = (id: string, updates: any) => {
    setTransactionTemplates((prev: any[]) =>
      prev.map((t: any) =>
        t.id === id ? { ...t, ...updates, updated_at: new Date().toISOString() } : t
      )
    );
  };

  const deleteTransactionTemplate = (id: string) => {
    setTransactionTemplates((prev: any[]) => prev.filter((t: any) => t.id !== id));
  };

  const useTransactionTemplate = (templateId: string) => {
    const template = transactionTemplates.find((t: any) => t.id === templateId);
    if (!template) return null;

    // Increment usage count
    updateTransactionTemplate(templateId, { usageCount: (template.usageCount || 0) + 1 });

    // Return template data for creating transaction
    return {
      type: template.type,
      amount: template.amount,
      category: template.category,
      subcategory: template.subcategory,
      accountId: template.accountId,
      description: template.description,
      notes: template.notes,
      tags: template.tags || []
    };
  };

  const toggleTemplateFavorite = (id: string) => {
    const template = transactionTemplates.find((t: any) => t.id === id);
    if (template) {
      updateTransactionTemplate(id, { isFavorite: !template.isFavorite });
    }
  };

  // Bill Reminder functions
  const addBillReminder = (reminder: any) => {
    const newReminder = {
      id: Date.now().toString(),
      isPaid: false,
      isActive: true,
      reminderDays: 3, // Default 3 days before
      created_at: new Date().toISOString(),
      ...reminder
    };
    setBillReminders((prev: any[]) => [...prev, newReminder]);
  };

  const updateBillReminder = (id: string, updates: any) => {
    setBillReminders((prev: any[]) =>
      prev.map((r: any) =>
        r.id === id ? { ...r, ...updates, updated_at: new Date().toISOString() } : r
      )
    );
  };

  const deleteBillReminder = (id: string) => {
    setBillReminders((prev: any[]) => prev.filter((r: any) => r.id !== id));
  };

  const markBillAsPaid = (id: string) => {
    const reminder = billReminders.find((r: any) => r.id === id);
    if (reminder && reminder.isRecurring) {
      // Calculate next due date for recurring bills
      let nextDue = new Date(reminder.dueDate);
      switch (reminder.frequency) {
        case 'weekly':
          nextDue.setDate(nextDue.getDate() + 7);
          break;
        case 'monthly':
          nextDue.setMonth(nextDue.getMonth() + 1);
          break;
        case 'quarterly':
          nextDue.setMonth(nextDue.getMonth() + 3);
          break;
        case 'yearly':
          nextDue.setFullYear(nextDue.getFullYear() + 1);
          break;
        default:
          break;
      }

      updateBillReminder(id, {
        isPaid: true,
        paidDate: new Date().toISOString(),
        dueDate: nextDue.toISOString()
      });
    } else {
      updateBillReminder(id, {
        isPaid: true,
        paidDate: new Date().toISOString()
      });
    }
  };

  // Check for bill reminders and create notifications
  const checkBillReminders = () => {
    const now = new Date();
    billReminders.forEach((reminder: any) => {
      if (!reminder.isActive || reminder.isPaid) return;

      const dueDate = new Date(reminder.dueDate);
      const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      // Create reminder notification
      if (daysUntilDue <= reminder.reminderDays && daysUntilDue >= 0) {
        const existingNotification = notifications.find((n: any) =>
          n.message.includes(reminder.name) && n.message.includes('due')
        );

        if (!existingNotification) {
          setNotifications((prev: any) => [...prev, {
            id: Date.now().toString(),
            type: daysUntilDue <= 1 ? 'error' : daysUntilDue <= 3 ? 'warning' : 'info',
            title: `Bill Due ${daysUntilDue === 0 ? 'Today' : daysUntilDue === 1 ? 'Tomorrow' : `in ${daysUntilDue} days`}`,
            message: `${reminder.name} - $${reminder.amount} is due on ${dueDate.toLocaleDateString()}`,
            timestamp: new Date().toISOString(),
            read: false,
            action: () => markBillAsPaid(reminder.id)
          }]);
        }
      }

      // Overdue notification
      if (daysUntilDue < 0) {
        const existingNotification = notifications.find((n: any) =>
          n.message.includes(reminder.name) && n.message.includes('overdue')
        );

        if (!existingNotification) {
          setNotifications((prev: any) => [...prev, {
            id: Date.now().toString(),
            type: 'error',
            title: 'Bill Overdue!',
            message: `${reminder.name} - $${reminder.amount} was due on ${dueDate.toLocaleDateString()}`,
            timestamp: new Date().toISOString(),
            read: false,
            action: () => markBillAsPaid(reminder.id)
          }]);
        }
      }
    });
  };

  // Category management functions
  const addCategory = (category: Omit<Category, 'id' | 'created_at'>) => {
    const newCategory: Category = {
      ...category,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
    };
    setCategories((prev: Category[]) => [...prev, newCategory]);
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setCategories((prev: Category[]) =>
      prev.map((cat: Category) =>
        cat.id === id ? { ...cat, ...updates, updated_at: new Date().toISOString() } : cat
      )
    );
  };

  const deleteCategory = (id: string) => {
    // Only allow deletion of non-default categories
    setCategories((prev: Category[]) => prev.filter((cat: Category) => !(cat.id === id && cat.isDefault)));
  };

  const getCategoriesByType = (type: 'income' | 'expense') => {
    return categories.filter((cat: Category) => cat.type === type);
  };

  // Process recurring transactions (check and create due transactions)
  const processRecurringTransactions = () => {
    const now = new Date();
    recurringTransactions.forEach((recurring: any) => {
      if (!recurring.active) return;

      const nextDue = new Date(recurring.nextDueDate);
      if (nextDue <= now) {
        // Create the transaction
        addTransaction({
          description: recurring.description,
          amount: recurring.amount,
          type: recurring.type,
          category: recurring.category,
          accountId: recurring.accountId
        });

        // Calculate next due date
        let newNextDue = new Date(nextDue);
        switch (recurring.frequency) {
          case 'weekly':
            newNextDue.setDate(newNextDue.getDate() + 7);
            break;
          case 'biweekly':
            newNextDue.setDate(newNextDue.getDate() + 14);
            break;
          case 'monthly':
            newNextDue.setMonth(newNextDue.getMonth() + 1);
            break;
          case 'quarterly':
            newNextDue.setMonth(newNextDue.getMonth() + 3);
            break;
          case 'yearly':
            newNextDue.setFullYear(newNextDue.getFullYear() + 1);
            break;
          default:
            break;
        }

        updateRecurringTransaction(recurring.id, { nextDueDate: newNextDue.toISOString() });
      }
    });
  };

  // Check for goal progress notifications
  const checkGoalNotifications = () => {
    goals.forEach((goal: any) => {
      const progress = (goal.currentAmount / goal.targetAmount) * 100;

      // Check for completion
      if (progress >= 100 && !goal.isCompleted) {
        setNotifications((prev: any) => [...prev, {
          id: Date.now().toString(),
          type: 'success',
          title: 'Goal Completed! 🎉',
          message: `Congratulations! You've reached your goal: ${goal.name}`,
          timestamp: new Date().toISOString(),
          read: false
        }]);

        // Mark goal as completed
        setGoals((prev: any) =>
          prev.map((g: any) =>
            g.id === goal.id ? { ...g, isCompleted: true, updated_at: new Date().toISOString() } : g
          )
        );
      }
      // Check for milestone notifications (25%, 50%, 75%)
      else if (!goal.isCompleted) {
        const milestones = [25, 50, 75];
        milestones.forEach(milestone => {
          if (progress >= milestone && progress < milestone + 5) { // Small range to avoid spam
            const existingNotification = notifications.find((n: any) =>
              n.message.includes(`${milestone}%`) && n.message.includes(goal.name)
            );

            if (!existingNotification) {
              setNotifications((prev: any) => [...prev, {
                id: Date.now().toString(),
                type: 'info',
                title: 'Goal Milestone Reached! 📈',
                message: `You've reached ${milestone}% of your goal: ${goal.name}`,
                timestamp: new Date().toISOString(),
                read: false
              }]);
            }
          }
        });
      }
    });
  };

  // Mark notification as read
  const markNotificationAsRead = (id: string) => {
    setNotifications((prev: any) =>
      prev.map((n: any) =>
        n.id === id ? { ...n, read: true } : n
      )
    );
  };

  // Clear all notifications
  const clearNotifications = () => {
    setNotifications([]);
  };

  // Data backup and restore functions
  const exportData = () => {
    const data = {
      transactions,
      accounts,
      budgets,
      goals,
      recurringTransactions,
      transactionTemplates,
      billReminders,
      categories,
      isDarkMode,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `budget-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importData = (file: File) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);

          // Validate data structure
          if (!data.transactions || !data.accounts || !data.budgets || !data.goals) {
            throw new Error('Invalid backup file format');
          }

          // Import data
          setTransactions(data.transactions || []);
          setAccounts(data.accounts || []);
          setBudgets(data.budgets || []);
          setGoals(data.goals || []);
          setRecurringTransactions(data.recurringTransactions || []);
          setTransactionTemplates(data.transactionTemplates || []);
          setBillReminders(data.billReminders || []);
          setCategories(data.categories || categories); // Keep default categories if not in backup

          // Import theme preference
          if (data.isDarkMode !== undefined) {
            setIsDarkMode(data.isDarkMode);
            localStorage.setItem('darkMode', JSON.stringify(data.isDarkMode));
          }

          resolve(data);
        } catch (error) {
          reject(new Error('Failed to import data: ' + error.message));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  const resetAllData = () => {
    if (window.confirm('Are you sure you want to reset all data? This action cannot be undone.')) {
      setTransactions([]);
      setAccounts([]);
      setBudgets([]);
      setGoals([]);
      setRecurringTransactions([]);
      setNotifications([]);
      // Keep categories as they include defaults
      localStorage.removeItem('user');
      alert('All data has been reset.');
    }
  };

  // Check notifications on app load and when goals change
  useEffect(() => {
    checkGoalNotifications();
  }, [goals]);

  // Check bill reminders periodically
  useEffect(() => {
    checkBillReminders();
    // Check every hour
    const interval = setInterval(checkBillReminders, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, [billReminders]);

  const value = {
    transactions,
    accounts,
    budgets,
    goals,
    recurringTransactions,
    transactionTemplates,
    notifications,
    categories,
    financialSummary,
    isDarkMode,
    toggleDarkMode,
    addTransaction,
    addAccount,
    addBudget,
    addGoal,
    addToGoal,
    addRecurringTransaction,
    updateRecurringTransaction,
    deleteRecurringTransaction,
    processRecurringTransactions,
    checkGoalNotifications,
    markNotificationAsRead,
    clearNotifications,
    exportData,
    importData,
    resetAllData,
    addCategory,
    updateCategory,
    deleteCategory,
    getCategoriesByType,
    addTransactionTemplate,
    updateTransactionTemplate,
    deleteTransactionTemplate,
    useTransactionTemplate,
    toggleTemplateFavorite,
    addBillReminder,
    updateBillReminder,
    deleteBillReminder,
    markBillAsPaid,
    checkBillReminders,
    billReminders,
    setTransactions,
    setAccounts,
    setBudgets,
    setGoals,
    setRecurringTransactions,
    setTransactionTemplates,
    setBillReminders,
    setCategories
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

