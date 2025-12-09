# Budget Tracker Frontend - How the Code Works

This document explains the workflow and interactions of the Budget Tracker frontend application.

## Application Architecture

The app follows a modern React architecture with:
- **Frontend**: React + TypeScript + Vite
- **State Management**: Redux Toolkit + RTK Query
- **Routing**: React Router
- **Styling**: Tailwind CSS
- **Backend**: Node.js/Express + MongoDB (optional, supports local storage mode)

## App Startup Flow

1. **index.html** loads and mounts the React app in the `#root` div
2. **main.tsx** initializes React, wraps App with providers:
   - Redux Provider (store)
   - AuthProvider (authentication context)
   - AppProvider (app data context)
3. **App.tsx** sets up routing with public and protected routes

## Authentication Flow

### Local Storage Mode (Demo)
```
User visits /login
  ↓
Login.tsx form submits
  ↓
AuthContext.login() checks localStorage for user
  ↓
If found: set user/token in Redux + localStorage
  ↓
Navigate to /app/dashboard
```

### API Mode
```
Login form → AuthContext.login() → loginApi mutation → Backend /auth/signin
  ↓
Receive token → Store in Redux + localStorage
  ↓
Authenticated requests include Bearer token
```

## Data Management Flow

### Adding a Transaction
```
User clicks "Add Transaction" in Transactions page
  ↓
TransactionForm component renders
  ↓
User fills form → onSubmit calls AppContext.addTransaction()
  ↓
addTransaction() creates transaction object with ID/timestamp
  ↓
Updates transactions state via setTransactions()
  ↓
If account specified: updates account balance
  ↓
Persists to localStorage (in local mode)
  ↓
Optional: syncs with backend API
```

### State Persistence
```
App loads → AppContext useEffect checks localStorage
  ↓
Loads user data (transactions, accounts, budgets, etc.)
  ↓
If API available: fetches fresh data and merges
  ↓
Data stored in React state via useState hooks
  ↓
Changes auto-save to localStorage per user
```

## Component Hierarchy

```
App (Router)
├── Landing (public)
├── Login/Register (public)
└── /app (ProtectedRoute)
    └── Layout
        ├── Sidebar (navigation)
        ├── Dashboard
        │   ├── SavingsCard
        │   ├── SpendingInsights
        │   └── RecentTransactions
        ├── Transactions
        │   ├── TransactionForm
        │   └── TransactionList
        ├── Budgets
        │   ├── BudgetWidget
        │   └── ExpenseChart
        └── [Other pages: Accounts, Goals, etc.]
```

## Redux State Structure

```
store = {
  authUser: {
    user: User | null,
    token: string | null,
    isAuthenticated: boolean,
    loading: boolean,
    error: string | null
  },
  userActions: {
    selectedUserId: number | null,
    isEditMode: boolean,
    filters: { role: string, search: string }
  },
  [RTK Query caches]
}
```

## Context State Structure

```
AuthContext: {
  user, loading, login(), register(), logout(), updateProfile()
}

AppContext: {
  transactions[], accounts[], budgets[], goals[],
  addTransaction(), addAccount(), addBudget(), addGoal(),
  financialSummary, isDarkMode, toggleDarkMode(),
  exportData(), importData(), resetAllData()
}
```

## API Integration Flow

### RTK Query Request
```
Component calls useLoginMutation()
  ↓
Dispatches action to RTK Query
  ↓
baseQueryWithAuth adds Authorization header
  ↓
Fetches from VITE_API_BASE_URL + endpoint
  ↓
On success: updates cache, invalidates tags
  ↓
On error: handles via try/catch or error states
```

### Data Synchronization
```
Local changes → Update React state
  ↓
Persist to localStorage
  ↓
If API available: send to backend
  ↓
Backend responds → Update local state if needed
```

## Theme System

```
User clicks theme toggle
  ↓
AppContext.toggleDarkMode() updates isDarkMode state
  ↓
useEffect adds/removes 'dark' class on document.documentElement
  ↓
Tailwind dark: class applies dark styles
  ↓
Persists preference to localStorage
```

## Notification System

```
Action triggers (e.g., goal completed)
  ↓
AppContext adds notification to notifications[]
  ↓
Toaster component displays via react-hot-toast
  ↓
User can mark as read or clear
```

## Recurring Transactions

```
App loads → AppContext.processRecurringTransactions()
  ↓
Checks each recurring transaction's nextDueDate
  ↓
If due: creates new transaction, updates nextDueDate
  ↓
Persists changes
```

## Bill Reminders

```
App loads → checkBillReminders() runs
  ↓
For each bill: calculate days until due
  ↓
If within reminder window: create notification
  ↓
User can mark bill as paid → update due date for recurring
```

## Data Export/Import

```
User clicks Export
  ↓
AppContext.exportData() collects all data
  ↓
Creates JSON blob, triggers download
  ↓
Import: reads file, validates, updates state
```

## Error Handling

```
API fails → Fallback to local data
  ↓
User sees toast error message
  ↓
App continues with cached data
```

## Performance Optimizations

- RTK Query caching and tag invalidation
- Local storage for offline functionality
- Lazy loading of routes (not implemented yet)
- Memoized selectors (not implemented yet)

## Development vs Production

**Development**:
- Local storage mode enabled
- API calls optional
- Debug logging enabled
- Hot reload via Vite

**Production**:
- API required
- Environment variables set
- Optimized build
- Error boundaries (not implemented)

This workflow ensures the app works seamlessly in both demo and full-stack modes, with robust state management and user experience.