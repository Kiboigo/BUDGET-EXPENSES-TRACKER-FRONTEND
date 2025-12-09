import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Edit, Trash2, Calendar, TrendingUp, TrendingDown, Play, Pause } from 'lucide-react';
import { RecurringTransaction } from '../types/types';

const RecurringTransactions = () => {
  const { recurringTransactions, setRecurringTransactions, categories, accounts, addTransaction, getCategoriesByType } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<RecurringTransaction | null>(null);

  const [newRecurring, setNewRecurring] = useState({
    description: '',
    amount: '',
    type: 'expense' as 'income' | 'expense',
    category: '',
    frequency: 'monthly' as RecurringTransaction['frequency'],
    nextDueDate: new Date().toISOString().split('T')[0],
    accountId: '',
    isActive: true
  });

  const incomeCategories = getCategoriesByType('income');
  const expenseCategories = getCategoriesByType('expense');

  // Initialize with first account if available
  useEffect(() => {
    if (accounts.length > 0 && !newRecurring.accountId) {
      setNewRecurring((prev: any) => ({ ...prev, accountId: accounts[0].id }));
    }
  }, [accounts]);

  const handleSubmit = (e: any) => {
    e.preventDefault();

    const recurringData: RecurringTransaction = {
      id: editingTransaction ? editingTransaction.id : Date.now().toString(),
      description: newRecurring.description,
      amount: parseFloat(newRecurring.amount),
      type: newRecurring.type,
      category: newRecurring.category,
      frequency: newRecurring.frequency,
      nextDueDate: new Date(newRecurring.nextDueDate).toISOString(),
      accountId: newRecurring.accountId,
      isActive: newRecurring.isActive,
      created_at: editingTransaction ? editingTransaction.created_at : new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (editingTransaction) {
      setRecurringTransactions((prev: any) =>
        prev.map((t: any) => t.id === editingTransaction.id ? recurringData : t)
      );
    } else {
      setRecurringTransactions((prev: any) => [...prev, recurringData]);
    }

    setShowAddModal(false);
    resetForm();
  };

  const handleEdit = (transaction: RecurringTransaction) => {
    setEditingTransaction(transaction);
    setNewRecurring({
      description: transaction.description,
      amount: transaction.amount.toString(),
      type: transaction.type,
      category: transaction.category,
      frequency: transaction.frequency,
      nextDueDate: transaction.nextDueDate.split('T')[0],
      accountId: transaction.accountId,
      isActive: transaction.isActive
    });
    setShowAddModal(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this recurring transaction?')) {
      setRecurringTransactions((prev: any) => prev.filter((t: any) => t.id !== id));
    }
  };

  const toggleActive = (id: string) => {
    setRecurringTransactions((prev: any) =>
      prev.map((t: any) =>
        t.id === id ? { ...t, isActive: !t.isActive, updated_at: new Date().toISOString() } : t
      )
    );
  };

  const generateTransaction = (recurring: RecurringTransaction) => {
    const transaction = {
      id: Date.now().toString(),
      description: recurring.description,
      amount: recurring.amount,
      type: recurring.type,
      category: recurring.category,
      accountId: recurring.accountId,
      date: recurring.nextDueDate,
      notes: `Auto-generated from recurring transaction`,
      tags: ['recurring'],
      isRecurring: true,
      recurringId: recurring.id
    };

    addTransaction(transaction);

    // Calculate next due date
    const nextDate = new Date(recurring.nextDueDate);
    switch (recurring.frequency) {
      case 'weekly':
        nextDate.setDate(nextDate.getDate() + 7);
        break;
      case 'biweekly':
        nextDate.setDate(nextDate.getDate() + 14);
        break;
      case 'monthly':
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
      case 'quarterly':
        nextDate.setMonth(nextDate.getMonth() + 3);
        break;
      case 'yearly':
        nextDate.setFullYear(nextDate.getFullYear() + 1);
        break;
    }

    setRecurringTransactions((prev: any) =>
      prev.map((t: any) =>
        t.id === recurring.id
          ? { ...t, nextDueDate: nextDate.toISOString(), updated_at: new Date().toISOString() }
          : t
      )
    );
  };

  const resetForm = () => {
    setNewRecurring({
      description: '',
      amount: '',
      type: 'expense',
      category: '',
      frequency: 'monthly',
      nextDueDate: new Date().toISOString().split('T')[0],
      accountId: accounts[0]?.id || '',
      isActive: true
    });
    setEditingTransaction(null);
  };

  const getFrequencyLabel = (frequency: RecurringTransaction['frequency']) => {
    const labels = {
      weekly: 'Weekly',
      biweekly: 'Bi-weekly',
      monthly: 'Monthly',
      quarterly: 'Quarterly',
      yearly: 'Yearly'
    };
    return labels[frequency];
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Recurring Transactions</h1>
          <p>Manage transactions that repeat automatically • {recurringTransactions.length} recurring transactions</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary"
        >
          <Plus size={20} />
          Add Recurring
        </button>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <Calendar size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Active Recurring</span>
              <span className="summary-amount">
                {recurringTransactions.filter((t: any) => t.isActive).length}
              </span>
              <span className="summary-trend">Currently active</span>
            </div>
          </div>
        </div>

        <div className="summary-card income">
          <div className="summary-content">
            <div className="summary-icon">
              <TrendingUp size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Monthly Income</span>
              <span className="summary-amount positive">
                ${recurringTransactions
                  .filter((t: any) => t.isActive && t.type === 'income')
                  .reduce((sum: number, t: any) => sum + t.amount, 0)
                  .toLocaleString()}
              </span>
              <span className="summary-trend">From recurring</span>
            </div>
          </div>
        </div>

        <div className="summary-card expense">
          <div className="summary-content">
            <div className="summary-icon">
              <TrendingDown size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Monthly Expenses</span>
              <span className="summary-amount negative">
                ${recurringTransactions
                  .filter((t: any) => t.isActive && t.type === 'expense')
                  .reduce((sum: number, t: any) => sum + t.amount, 0)
                  .toLocaleString()}
              </span>
              <span className="summary-trend">From recurring</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recurring Transactions Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recurring Transactions</h3>
        </div>

        <div className="table">
          <div className="table-row header">
            <div className="table-cell">Type</div>
            <div className="table-cell">Description</div>
            <div className="table-cell">Category</div>
            <div className="table-cell">Amount</div>
            <div className="table-cell">Frequency</div>
            <div className="table-cell">Next Due</div>
            <div className="table-cell">Status</div>
            <div className="table-cell">Actions</div>
          </div>

          {recurringTransactions.length === 0 ? (
            <div className="empty-state">
              <p>No recurring transactions yet</p>
              <span>
                Create your first recurring transaction to automate your finances!
              </span>
            </div>
          ) : (
            recurringTransactions.map((transaction: any) => (
              <div key={transaction.id} className="table-row">
                <div className="table-cell">
                  <div className="transaction-info">
                    <div className={`transaction-type ${transaction.type}`}>
                      {transaction.type === 'income' ?
                        <TrendingUp size={16} /> :
                        <TrendingDown size={16} />
                      }
                    </div>
                    <span style={{ textTransform: 'capitalize' }}>
                      {transaction.type}
                    </span>
                  </div>
                </div>

                <div className="table-cell">
                  {transaction.description}
                </div>

                <div className="table-cell">
                  <span className="category-tag">
                    {categories.find((c: any) => c.id === transaction.category)?.name || transaction.category || 'Uncategorized'}
                  </span>
                </div>

                <div className="table-cell">
                  <span className={`amount ${transaction.type}`}>
                    {transaction.type === 'income' ? '+' : '-'}${transaction.amount}
                  </span>
                </div>

                <div className="table-cell">
                  {getFrequencyLabel(transaction.frequency)}
                </div>

                <div className="table-cell">
                  {new Date(transaction.nextDueDate).toLocaleDateString()}
                </div>

                <div className="table-cell">
                  <span className={`status ${transaction.isActive ? 'active' : 'inactive'}`}>
                    {transaction.isActive ? 'Active' : 'Paused'}
                  </span>
                </div>

                <div className="table-cell">
                  <div className="action-buttons">
                    <button
                      className="action-btn"
                      onClick={() => generateTransaction(transaction)}
                      title="Generate transaction now"
                    >
                      <Play size={16} />
                    </button>
                    <button
                      className="action-btn"
                      onClick={() => toggleActive(transaction.id)}
                      title={transaction.isActive ? 'Pause' : 'Activate'}
                    >
                      {transaction.isActive ? <Pause size={16} /> : <Play size={16} />}
                    </button>
                    <button
                      className="action-btn edit"
                      onClick={() => handleEdit(transaction)}
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      className="action-btn delete"
                      onClick={() => handleDelete(transaction.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3>
                  {editingTransaction ? 'Edit Recurring Transaction' : 'Add Recurring Transaction'}
                </h3>
                <button
                  className="close-btn"
                  onClick={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit} className="modal-form">
                <div className="type-buttons">
                  <button
                    type="button"
                    className={`type-btn income ${newRecurring.type === 'income' ? 'active' : ''}`}
                    onClick={() => setNewRecurring((prev: any) => ({ ...prev, type: 'income' }))}
                  >
                    Income
                  </button>
                  <button
                    type="button"
                    className={`type-btn expense ${newRecurring.type === 'expense' ? 'active' : ''}`}
                    onClick={() => setNewRecurring((prev: any) => ({ ...prev, type: 'expense' }))}
                  >
                    Expense
                  </button>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newRecurring.description}
                    onChange={(e: any) => setNewRecurring((prev: any) => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter description"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Amount</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      value={newRecurring.amount}
                      onChange={(e: any) => setNewRecurring((prev: any) => ({ ...prev, amount: e.target.value }))}
                      placeholder="0.00"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Frequency</label>
                    <select
                      className="form-input"
                      value={newRecurring.frequency}
                      onChange={(e: any) => setNewRecurring((prev: any) => ({ ...prev, frequency: e.target.value }))}
                      required
                    >
                      <option value="weekly">Weekly</option>
                      <option value="biweekly">Bi-weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-input"
                    value={newRecurring.category}
                    onChange={(e: any) => setNewRecurring((prev: any) => ({ ...prev, category: e.target.value }))}
                    required
                  >
                    <option value="">Select category</option>
                    {(newRecurring.type === 'income' ? incomeCategories : expenseCategories).map((category: any) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Next Due Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={newRecurring.nextDueDate}
                      onChange={(e: any) => setNewRecurring((prev: any) => ({ ...prev, nextDueDate: e.target.value }))}
                      required
                    />
                  </div>

                  {accounts.length > 0 && (
                    <div className="form-group">
                      <label className="form-label">Account</label>
                      <select
                        className="form-input"
                        value={newRecurring.accountId}
                        onChange={(e: any) => setNewRecurring((prev: any) => ({ ...prev, accountId: e.target.value }))}
                        required
                      >
                        <option value="">Select account</option>
                        {accounts.map((account: any) => (
                          <option key={account.id} value={account.id}>
                            {account.name} (${account.balance})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowAddModal(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingTransaction ? 'Update Recurring' : 'Add Recurring'}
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

export default RecurringTransactions;