import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/shared/ProtectedRoute';
import Layout from './components/shared/Layout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import TransactionSearch from './pages/TransactionSearch';
import Budgets from './pages/Budgets';
import Accounts from './pages/Accounts';
import Goals from './pages/Goals';
import Groups from './pages/Groups';
import Reports from './pages/Reports';
import RecurringTransactions from './pages/RecurringTransactions';
import Templates from '././pages/Templates';
import BillReminders from './pages/BillReminders';
import Profile from './pages/Profile';
import Categories from './pages/Categories';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ApiTestComponent from './components/shared/ApiTestComponent';
import Landing from './pages/Landing';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="App">
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b',
              color: '#fff',
              border: '1px solid #334155',
            },
          }}
        />
        <Routes>
          {/* Landing page - first page users see */}
          <Route path="/" element={<Landing />} />

          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes */}
          <Route path="/app" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="transactions/search" element={<TransactionSearch />} />
            <Route path="categories" element={<Categories />} />
            <Route path="budgets" element={<Budgets />} />
            <Route path="accounts" element={<Accounts />} />
            <Route path="goals" element={<Goals />} />
            <Route path="recurring" element={<RecurringTransactions />} />
            <Route path="templates" element={<Templates />} />
            <Route path="bills" element={<BillReminders />} />
            <Route path="groups" element={<Groups />} />
            <Route path="reports" element={<Reports />} />
            <Route path="profile" element={<Profile />} />
            <Route path="api-test" element={<ApiTestComponent />} />
          </Route>

          {/* Catch all route - redirect to landing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;