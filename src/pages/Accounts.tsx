import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Plus,
  Edit,
  Trash2,
  CreditCard,
  PiggyBank,
  Building2,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Eye,
  EyeOff
} from 'lucide-react';
import type { Account } from '../types/types';

const Accounts = () => {
  const { accounts, addAccount, updateAccount, deleteAccount, transactions } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [showBalances, setShowBalances] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    type: 'checking' as Account['type'],
    balance: '',
    currency: 'USD',
    isActive: true
  });

  const accountTypes = [
    { value: 'checking', label: 'Checking Account', icon: CreditCard, color: 'from-blue-500 to-blue-600' },
    { value: 'savings', label: 'Savings Account', icon: PiggyBank, color: 'from-green-500 to-green-600' },
    { value: 'credit', label: 'Credit Card', icon: CreditCard, color: 'from-purple-500 to-purple-600' },
    { value: 'investment', label: 'Investment Account', icon: TrendingUp, color: 'from-orange-500 to-orange-600' },
    { value: 'cash', label: 'Cash', icon: DollarSign, color: 'from-gray-500 to-gray-600' }
  ];

  const currencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const accountData: Omit<Account, 'id' | 'created_at' | 'updated_at'> = {
      name: formData.name,
      type: formData.type,
      balance: parseFloat(formData.balance) || 0,
      currency: formData.currency,
      isActive: formData.isActive
    };

    if (editingAccount) {
      updateAccount(editingAccount.id, accountData);
      setEditingAccount(null);
    } else {
      addAccount(accountData);
    }

    setFormData({ name: '', type: 'checking', balance: '', currency: 'USD', isActive: true });
    setShowAddModal(false);
  };

  const handleEdit = (account: Account) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      type: account.type,
      balance: account.balance.toString(),
      currency: account.currency,
      isActive: account.isActive
    });
    setShowAddModal(true);
  };

  const handleDelete = (accountId: string, accountName: string) => {
    // Check if account has transactions
    const accountTransactions = transactions.filter((t: any) => t.accountId === accountId);
    if (accountTransactions.length > 0) {
      alert(`Cannot delete "${accountName}" because it has ${accountTransactions.length} associated transactions. Please reassign or delete the transactions first.`);
      return;
    }

    if (window.confirm(`Are you sure you want to delete the "${accountName}" account?`)) {
      deleteAccount(accountId);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', type: 'checking', balance: '', currency: 'USD', isActive: true });
    setEditingAccount(null);
    setShowAddModal(false);
  };

  const getAccountStats = (accountId: string) => {
    const accountTransactions = transactions.filter((t: any) => t.accountId === accountId);
    const income = accountTransactions
      .filter((t: any) => t.type === 'income')
      .reduce((sum: number, t: any) => sum + t.amount, 0);
    const expenses = accountTransactions
      .filter((t: any) => t.type === 'expense')
      .reduce((sum: number, t: any) => sum + t.amount, 0);

    return {
      transactionCount: accountTransactions.length,
      totalIncome: income,
      totalExpenses: expenses,
      netFlow: income - expenses
    };
  };

  const getAccountTypeInfo = (type: Account['type']) => {
    return accountTypes.find(t => t.value === type) || accountTypes[0];
  };

  const totalBalance = accounts
    .filter(account => account.isActive)
    .reduce((sum, account) => sum + account.balance, 0);

  const activeAccounts = accounts.filter(account => account.isActive);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Financial Accounts</h1>
          <p>Manage your bank accounts, credit cards, and cash • {activeAccounts.length} active accounts</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button
            onClick={() => setShowBalances(!showBalances)}
            className="btn btn-secondary"
            style={{ padding: '0.5rem' }}
          >
            {showBalances ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
          >
            <Plus size={20} />
            Add Account
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <DollarSign size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Balance</span>
              <span className="summary-amount">
                {showBalances ? `$${totalBalance.toLocaleString()}` : '••••••'}
              </span>
              <span className="summary-trend">Across all accounts</span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <Building2 size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Active Accounts</span>
              <span className="summary-amount">
                {activeAccounts.length}
              </span>
              <span className="summary-trend">Currently active</span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <TrendingUp size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Income</span>
              <span className="summary-amount positive">
                ${transactions
                  .filter((t: any) => t.type === 'income')
                  .reduce((sum: number, t: any) => sum + t.amount, 0)
                  .toLocaleString()}
              </span>
              <span className="summary-trend">This month</span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <TrendingDown size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Expenses</span>
              <span className="summary-amount negative">
                ${transactions
                  .filter((t: any) => t.type === 'expense')
                  .reduce((sum: number, t: any) => sum + t.amount, 0)
                  .toLocaleString()}
              </span>
              <span className="summary-trend">This month</span>
            </div>
          </div>
        </div>
      </div>

      {/* Accounts Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '1.5rem',
        marginTop: '2rem'
      }}>
        {accounts.length === 0 ? (
          <div className="card" style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '3rem'
          }}>
            <Building2 size={48} style={{ color: 'var(--text-secondary)', margin: '0 auto 1rem' }} />
            <h3>No accounts yet</h3>
            <p style={{ color: 'var(--text-secondary)' }}>
              Add your first financial account to start tracking your money.
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn btn-primary"
            >
              Add Your First Account
            </button>
          </div>
        ) : (
          accounts.map((account) => {
            const typeInfo = getAccountTypeInfo(account.type);
            const Icon = typeInfo.icon;
            const stats = getAccountStats(account.id);

            return (
              <div
                key={account.id}
                className="card"
                style={{
                  borderLeft: `4px solid ${account.isActive ? '#10b981' : '#6b7280'}`,
                  opacity: account.isActive ? 1 : 0.7
                }}
              >
                {/* Header */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '1rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div className={`p-3 rounded-xl bg-gradient-to-r ${typeInfo.color} text-white shadow-lg`}>
                      <Icon size={24} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{account.name}</h3>
                      <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        {typeInfo.label}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleEdit(account)}
                      className="icon-btn"
                      title="Edit account"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(account.id, account.name)}
                      className="icon-btn danger"
                      title="Delete account"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Balance */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{
                    fontSize: '2rem',
                    fontWeight: 'bold',
                    color: account.balance >= 0 ? 'var(--success)' : 'var(--error)',
                    fontFamily: 'monospace'
                  }}>
                    {showBalances ? (
                      `${account.currency === 'USD' ? '$' : account.currency} ${Math.abs(account.balance).toLocaleString()}`
                    ) : (
                      '••••••'
                    )}
                  </div>
                  <div style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.9rem',
                    marginTop: '0.25rem'
                  }}>
                    Current Balance
                  </div>
                </div>

                {/* Stats */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '1rem',
                  marginBottom: '1rem'
                }}>
                  <div className="info-box">
                    <div className="info-label">Transactions</div>
                    <strong>{stats.transactionCount}</strong>
                  </div>
                  <div className="info-box">
                    <div className="info-label">Net Flow</div>
                    <strong style={{ color: stats.netFlow >= 0 ? 'var(--success)' : 'var(--error)' }}>
                      ${stats.netFlow.toLocaleString()}
                    </strong>
                  </div>
                </div>

                {/* Status */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--border)'
                }}>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    background: account.isActive ? 'var(--success)' : 'var(--text-secondary)',
                    color: 'white',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold'
                  }}>
                    {account.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                    {account.currency}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3>{editingAccount ? 'Edit Account' : 'Add New Account'}</h3>
                <button className="close-btn" onClick={resetForm}>×</button>
              </div>

              <form onSubmit={handleSubmit} className="modal-form">
                <div className="form-group">
                  <label className="form-label">Account Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Main Checking Account"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Account Type</label>
                  <select
                    className="form-input"
                    value={formData.type}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as Account['type'] }))}
                    required
                  >
                    {accountTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Current Balance</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      value={formData.balance}
                      onChange={(e) => setFormData(prev => ({ ...prev, balance: e.target.value }))}
                      placeholder="0.00"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Currency</label>
                    <select
                      className="form-input"
                      value={formData.currency}
                      onChange={(e) => setFormData(prev => ({ ...prev, currency: e.target.value }))}
                    >
                      {currencies.map(currency => (
                        <option key={currency.code} value={currency.code}>
                          {currency.name} ({currency.symbol})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                    />
                    <span>Account is active</span>
                  </label>
                </div>

                <div className="form-actions">
                  <button type="button" className="btn btn-secondary" onClick={resetForm}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingAccount ? 'Update Account' : 'Add Account'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accounts;