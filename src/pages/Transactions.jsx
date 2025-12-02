import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext'; // Fixed import path
import { Plus, Search, Filter, Edit, Trash2, TrendingUp, TrendingDown, Download, Upload, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const Transactions = () => {
  const { transactions, accounts, addTransaction, setTransactions, financialSummary } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  const [newTransaction, setNewTransaction] = useState({
    type: 'expense',
    amount: '',
    category: '',
    description: '',
    accountId: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Initialize with first account if available
  useEffect(() => {
    if (accounts.length > 0 && !newTransaction.accountId) {
      setNewTransaction(prev => ({ ...prev, accountId: accounts[0].id }));
    }
  }, [accounts]);

  // Filter transactions
  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.category?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || transaction.type === filterType;
    return matchesSearch && matchesType;
  });

  const categories = {
    income: ['salary', 'freelance', 'investment', 'bonus', 'other'],
    expense: ['food', 'transport', 'entertainment', 'shopping', 'bills', 'healthcare', 'education', 'other']
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const transactionData = {
      ...newTransaction,
      amount: parseFloat(newTransaction.amount),
      date: new Date(newTransaction.date).toISOString()
    };

    if (editingTransaction) {
      // Update existing transaction
      setTransactions(prev => prev.map(t => 
        t.id === editingTransaction.id ? { ...t, ...transactionData } : t
      ));
      setEditingTransaction(null);
    } else {
      // Add new transaction
      addTransaction(transactionData);
    }

    setShowAddModal(false);
    resetForm();
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
    setNewTransaction({
      type: transaction.type,
      amount: transaction.amount.toString(),
      category: transaction.category,
      description: transaction.description,
      accountId: transaction.accountId || accounts[0]?.id || '',
      date: transaction.date.split('T')[0]
    });
    setShowAddModal(true);
  };

  const handleDelete = (transactionId) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      setTransactions(prev => prev.filter(t => t.id !== transactionId));
    }
  };

  const resetForm = () => {
    setNewTransaction({
      type: 'expense',
      amount: '',
      category: '',
      description: '',
      accountId: accounts[0]?.id || '',
      date: new Date().toISOString().split('T')[0]
    });
    setEditingTransaction(null);
  };

  // Calculate totals
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const netFlow = totalIncome - totalExpenses;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <Link to="/app" className="btn btn-secondary" style={{ padding: '0.5rem' }}>
              <ArrowLeft size={20} />
            </Link>
            <h1>Transactions</h1>
          </div>
          <p>Manage your income and expenses • {transactions.length} total transactions</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button 
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
          >
            <Plus size={20} />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card income">
          <div className="summary-content">
            <div className="summary-icon">
              <TrendingUp size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Income</span>
              <span className="summary-amount positive">
                ${totalIncome.toLocaleString()}
              </span>
              <span className="summary-trend">
                {transactions.filter(t => t.type === 'income').length} income transactions
              </span>
            </div>
          </div>
        </div>

        <div className="summary-card expense">
          <div className="summary-content">
            <div className="summary-icon">
              <TrendingDown size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Expenses</span>
              <span className="summary-amount negative">
                ${totalExpenses.toLocaleString()}
              </span>
              <span className="summary-trend">
                {transactions.filter(t => t.type === 'expense').length} expense transactions
              </span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <div className={netFlow >= 0 ? 'positive' : 'negative'}>
                {netFlow >= 0 ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
              </div>
            </div>
            <div className="summary-info">
              <span className="summary-label">Net Cash Flow</span>
              <span className={`summary-amount ${netFlow >= 0 ? 'positive' : 'negative'}`}>
                ${Math.abs(netFlow).toLocaleString()}
              </span>
              <span className="summary-trend">
                {netFlow >= 0 ? 'Positive' : 'Negative'} this month
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search transactions..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filterType === 'all' ? 'active' : ''}`}
            onClick={() => setFilterType('all')}
          >
            All
          </button>
          <button
            className={`filter-btn ${filterType === 'income' ? 'active' : ''}`}
            onClick={() => setFilterType('income')}
          >
            Income
          </button>
          <button
            className={`filter-btn ${filterType === 'expense' ? 'active' : ''}`}
            onClick={() => setFilterType('expense')}
          >
            Expenses
          </button>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            {filteredTransactions.length} {filterType === 'all' ? '' : filterType} Transactions
          </h3>
        </div>

        <div className="table">
          <div className="table-row header">
            <div className="table-cell">Type</div>
            <div className="table-cell">Description</div>
            <div className="table-cell">Category</div>
            <div className="table-cell">Amount</div>
            <div className="table-cell">Date</div>
            <div className="table-cell">Actions</div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="empty-state">
              <p>No transactions found</p>
              <span>
                {transactions.length === 0 
                  ? 'Add your first transaction to get started!' 
                  : 'Try adjusting your search or filters'}
              </span>
            </div>
          ) : (
            filteredTransactions.map(transaction => (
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
                  {transaction.description || 'No description'}
                </div>
                
                <div className="table-cell">
                  <span className="category-tag">
                    {transaction.category || 'Uncategorized'}
                  </span>
                </div>
                
                <div className="table-cell">
                  <span className={`amount ${transaction.type}`}>
                    {transaction.type === 'income' ? '+' : '-'}
                    ${transaction.amount}
                  </span>
                </div>
                
                <div className="table-cell">
                  {new Date(transaction.date).toLocaleDateString()}
                </div>
                
                <div className="table-cell">
                  <div className="action-buttons">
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

      {/* Add/Edit Transaction Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3>
                  {editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}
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
                    className={`type-btn income ${newTransaction.type === 'income' ? 'active' : ''}`}
                    onClick={() => setNewTransaction(prev => ({ ...prev, type: 'income' }))}
                  >
                    Income
                  </button>
                  <button
                    type="button"
                    className={`type-btn expense ${newTransaction.type === 'expense' ? 'active' : ''}`}
                    onClick={() => setNewTransaction(prev => ({ ...prev, type: 'expense' }))}
                  >
                    Expense
                  </button>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newTransaction.description}
                    onChange={(e) => setNewTransaction(prev => ({ ...prev, description: e.target.value }))}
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
                      value={newTransaction.amount}
                      onChange={(e) => setNewTransaction(prev => ({ ...prev, amount: e.target.value }))}
                      placeholder="0.00"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={newTransaction.date}
                      onChange={(e) => setNewTransaction(prev => ({ ...prev, date: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-input"
                    value={newTransaction.category}
                    onChange={(e) => setNewTransaction(prev => ({ ...prev, category: e.target.value }))}
                    required
                  >
                    <option value="">Select category</option>
                    {categories[newTransaction.type]?.map(category => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                {accounts.length > 0 && (
                  <div className="form-group">
                    <label className="form-label">Account</label>
                    <select
                      className="form-input"
                      value={newTransaction.accountId}
                      onChange={(e) => setNewTransaction(prev => ({ ...prev, accountId: e.target.value }))}
                      required
                    >
                      <option value="">Select account</option>
                      {accounts.map(account => (
                        <option key={account.id} value={account.id}>
                          {account.name} (${account.balance})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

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
                    {editingTransaction ? 'Update Transaction' : 'Add Transaction'}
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

export default Transactions;