import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Search, Filter, Edit, Trash2, TrendingUp, TrendingDown, Download, Upload, ArrowLeft, CheckSquare, Square, MoreHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import '../App.css';

const exportToCSV = (transactions: any[], filename: string) => {
  const headers = ['Date', 'Type', 'Description', 'Category', 'Amount', 'Account', 'Notes', 'Tags'];
  const csvContent = [
    headers.join(','),
    ...transactions.map((t: any) => [
      new Date(t.date).toLocaleDateString(),
      t.type,
      `"${t.description || ''}"`,
      t.category || '',
      t.amount,
      t.accountId || '',
      `"${t.notes || ''}"`,
      `"${t.tags?.join(', ') || ''}"`
    ].join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
};

const importFromCSV = (file: File, addTransaction: any, categories: any[], accounts: any[]) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const csv = e.target?.result as string;
        const lines = csv.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());

        const transactions = [];
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.replace(/"/g, '').trim());
          if (values.length >= 5) {
            const [dateStr, type, description, category, amountStr] = values;
            const amount = parseFloat(amountStr);

            if (!isNaN(amount) && (type === 'income' || type === 'expense')) {
              // Find matching category
              const matchingCategory = categories.find(c =>
                c.name.toLowerCase() === category.toLowerCase() &&
                c.type === type
              );

              const transaction = {
                id: Date.now() + Math.random().toString(36).substr(2, 9),
                type,
                amount,
                category: matchingCategory?.id || category,
                description: description || 'Imported transaction',
                accountId: accounts[0]?.id || '',
                date: new Date(dateStr).toISOString(),
                notes: values[6] || '',
                tags: values[7] ? values[7].split(',').map((t: string) => t.trim()) : []
              };

              transactions.push(transaction);
            }
          }
        }

        resolve(transactions);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};

interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  accountId?: string;
  date: string;
  notes?: string;
  tags: string[];
}

interface NewTransaction {
  type: 'income' | 'expense';
  amount: string;
  category: string;
  description: string;
  accountId: string;
  date: string;
  notes: string;
  tags: string[];
}

const Transactions = () => {
  const { transactions, accounts, categories, addTransaction, setTransactions, financialSummary, getCategoriesByType, addTransactionTemplate, transactionTemplates, useTransactionTemplate } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  const [newTransaction, setNewTransaction] = useState({
    type: 'expense',
    amount: '',
    category: '',
    description: '',
    accountId: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
    tags: []
  });

  const [tagInput, setTagInput] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedTransactions, setSelectedTransactions] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [bulkCategory, setBulkCategory] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importPreview, setImportPreview] = useState<any[]>([]);

  // Initialize with first account if available
  useEffect(() => {
    if (accounts.length > 0 && !newTransaction.accountId) {
      setNewTransaction((prev: any) => ({ ...prev, accountId: accounts[0].id }));
    }
  }, [accounts]);

  // Filter transactions
  const filteredTransactions = transactions.filter((transaction: any) => {
    const matchesSearch = transaction.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.category?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || transaction.type === filterType;
    return matchesSearch && matchesType;
  });

  // Get dynamic categories from context
  const incomeCategories = getCategoriesByType('income');
  const expenseCategories = getCategoriesByType('expense');

  const handleSubmit = (e: any) => {
    e.preventDefault();

    const transactionData: Transaction = {
      id: editingTransaction ? editingTransaction.id : Date.now().toString(),
      type: newTransaction.type as 'income' | 'expense',
      amount: parseFloat(newTransaction.amount),
      category: newTransaction.category,
      description: newTransaction.description,
      accountId: newTransaction.accountId,
      date: new Date(newTransaction.date).toISOString(),
      notes: newTransaction.notes,
      tags: selectedTags
    };

    if (editingTransaction) {
      // Update existing transaction
      setTransactions((prev: any) => prev.map((t: any) => 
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

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setNewTransaction({
      type: transaction.type,
      amount: transaction.amount.toString(),
      category: transaction.category,
      description: transaction.description,
      accountId: transaction.accountId || accounts[0]?.id || '',
      date: transaction.date.split('T')[0],
      notes: transaction.notes || '',
      tags: transaction.tags || []
    });
    setSelectedTags(transaction.tags || []);
    setShowAddModal(true);
  };

  const handleDelete = (transactionId: string) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      setTransactions((prev: any) => prev.filter((t: any) => t.id !== transactionId));
    }
  };

  const resetForm = () => {
    setNewTransaction({
      type: 'expense',
      amount: '',
      category: '',
      description: '',
      accountId: accounts[0]?.id || '',
      date: new Date().toISOString().split('T')[0],
      notes: '',
      tags: []
    });
    setEditingTransaction(null);
    setTagInput('');
    setSelectedTags([]);
  };

  // Bulk actions
  const handleSelectAll = () => {
    if (selectedTransactions.length === filteredTransactions.length) {
      setSelectedTransactions([]);
    } else {
      setSelectedTransactions(filteredTransactions.map(t => t.id));
    }
  };

  const handleSelectTransaction = (transactionId: string) => {
    setSelectedTransactions(prev =>
      prev.includes(transactionId)
        ? prev.filter(id => id !== transactionId)
        : [...prev, transactionId]
    );
  };

  const handleBulkDelete = () => {
    if (selectedTransactions.length === 0) return;

    if (window.confirm(`Are you sure you want to delete ${selectedTransactions.length} transaction(s)?`)) {
      setTransactions(prev => prev.filter(t => !selectedTransactions.includes(t.id)));
      setSelectedTransactions([]);
      setShowBulkActions(false);
    }
  };

  const handleBulkCategorize = () => {
    if (selectedTransactions.length === 0 || !bulkCategory) return;

    setTransactions(prev =>
      prev.map(t =>
        selectedTransactions.includes(t.id)
          ? { ...t, category: bulkCategory }
          : t
      )
    );
    setSelectedTransactions([]);
    setBulkCategory('');
    setShowBulkActions(false);
  };

  const clearSelection = () => {
    setSelectedTransactions([]);
    setShowBulkActions(false);
  };

  // Save current transaction as template
  const saveAsTemplate = () => {
    const templateName = prompt('Enter a name for this template:');
    if (!templateName || !templateName.trim()) return;

    const template = {
      name: templateName.trim(),
      description: newTransaction.description,
      amount: parseFloat(newTransaction.amount),
      type: newTransaction.type,
      category: newTransaction.category,
      accountId: newTransaction.accountId,
      notes: newTransaction.notes,
      tags: selectedTags
    };

    addTransactionTemplate(template);
    alert('Transaction template saved successfully!');
  };

  // Load template data
  const loadTemplate = (templateId: string) => {
    const templateData = useTransactionTemplate(templateId);
    if (templateData) {
      setNewTransaction(prev => ({
        ...prev,
        ...templateData,
        amount: templateData.amount.toString(),
        date: new Date().toISOString().split('T')[0]
      }));
      setSelectedTags(templateData.tags || []);
    }
  };

  // Import functions
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'text/csv') {
      setImportFile(file);
      try {
        const preview = await importFromCSV(file, () => {}, categories, accounts);
        setImportPreview(preview as any[]);
      } catch (error) {
        alert('Error reading CSV file: ' + error.message);
      }
    } else {
      alert('Please select a valid CSV file');
    }
  };

  const handleImportConfirm = () => {
    if (importPreview.length > 0) {
      importPreview.forEach(transaction => addTransaction(transaction));
      setShowImportModal(false);
      setImportFile(null);
      setImportPreview([]);
      alert(`Successfully imported ${importPreview.length} transactions`);
    }
  };

  const resetImport = () => {
    setImportFile(null);
    setImportPreview([]);
  };

  // Calculate totals
  const totalIncome = transactions
    .filter((t: any) => t.type === 'income')
    .reduce((sum: number, t: any) => sum + (t.amount || 0), 0);

  const totalExpenses = transactions
    .filter((t: any) => t.type === 'expense')
    .reduce((sum: number, t: any) => sum + (t.amount || 0), 0);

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
          {selectedTransactions.length > 0 ? (
            <>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {selectedTransactions.length} selected
              </span>
              <button
                onClick={() => setShowBulkActions(!showBulkActions)}
                className="btn btn-secondary"
              >
                <MoreHorizontal size={20} />
                Bulk Actions
              </button>
              <button
                onClick={clearSelection}
                className="btn btn-secondary"
              >
                Clear Selection
              </button>
            </>
          ) : (
            <>
              <Link
                to="/app/transactions/search"
                className="btn btn-secondary"
              >
                <Search size={20} />
                Search & Filter
              </Link>
              <button
                onClick={() => setShowImportModal(true)}
                className="btn btn-secondary"
              >
                <Upload size={20} />
                Import
              </button>
              <button
                onClick={() => exportToCSV(filteredTransactions, `transactions-${new Date().toISOString().split('T')[0]}.csv`)}
                className="btn btn-secondary"
                disabled={filteredTransactions.length === 0}
              >
                <Download size={20} />
                Export
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="btn btn-primary"
              >
                <Plus size={20} />
                Add Transaction
              </button>
            </>
          )}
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
                {transactions.filter((t: any) => t.type === 'income').length} income transactions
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
                {transactions.filter((t: any) => t.type === 'expense').length} expense transactions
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

      {/* Bulk Actions Panel */}
      {showBulkActions && selectedTransactions.length > 0 && (
        <div className="card" style={{ marginBottom: '1rem', backgroundColor: 'var(--background-secondary)' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.9rem', fontWeight: 500 }}>Change Category:</label>
              <select
                className="form-input"
                value={bulkCategory}
                onChange={(e) => setBulkCategory(e.target.value)}
                style={{ width: 'auto', minWidth: '150px' }}
              >
                <option value="">Select category</option>
                {(newTransaction.type === 'income' ? incomeCategories : expenseCategories).map((category: any) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <button
                onClick={handleBulkCategorize}
                className="btn btn-primary"
                disabled={!bulkCategory}
                style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}
              >
                Apply
              </button>
            </div>

            <div style={{ borderLeft: '1px solid var(--border)', height: '30px', margin: '0 0.5rem' }} />

            <button
              onClick={handleBulkDelete}
              className="btn"
              style={{
                backgroundColor: '#dc2626',
                color: 'white',
                fontSize: '0.85rem',
                padding: '0.4rem 0.8rem'
              }}
            >
              <Trash2 size={16} style={{ marginRight: '0.25rem' }} />
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Transactions Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            {filteredTransactions.length} {filterType === 'all' ? '' : filterType} Transactions
          </h3>
        </div>

        <div className="table">
          <div className="table-row header">
            <div className="table-cell" style={{ width: '40px' }}>
              <button
                onClick={handleSelectAll}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                  padding: '0.25rem'
                }}
              >
                {selectedTransactions.length === filteredTransactions.length && filteredTransactions.length > 0 ? (
                  <CheckSquare size={16} />
                ) : (
                  <Square size={16} />
                )}
              </button>
            </div>
            <div className="table-cell">Type</div>
            <div className="table-cell">Description</div>
            <div className="table-cell">Category</div>
            <div className="table-cell">Amount</div>
            <div className="table-cell">Date</div>
            <div className="table-cell">Tags</div>
            <div className="table-cell">Actions</div>
          </div>

          {filteredTransactions.map((transaction: any) => (
            <div key={transaction.id} className="table-row">
              <div className="table-cell" style={{ width: '40px' }}>
                <button
                  onClick={() => handleSelectTransaction(transaction.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                    padding: '0.25rem'
                  }}
                >
                  {selectedTransactions.includes(transaction.id) ? (
                    <CheckSquare size={16} />
                  ) : (
                    <Square size={16} />
                  )}
                </button>
              </div>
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
                  {categories.find((c: any) => c.id === transaction.category)?.name || transaction.category || 'Uncategorized'}
                </span>
              </div>

              <div className="table-cell">
                <span className={`amount ${transaction.type}`}>
                  {transaction.type === 'income' ? '+' : '-'}${transaction.amount}
                </span>
              </div>

              <div className="table-cell">
                {new Date(transaction.date).toLocaleDateString()}
              </div>

              <div className="table-cell">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                  {transaction.tags && transaction.tags.length > 0 ? (
                    transaction.tags.map((tag: any, idx: any) => (
                      <span key={idx} style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', borderRadius: '4px' }}>
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>-</span>
                  )}
                </div>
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
          ))}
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

              {!editingTransaction && transactionTemplates.length > 0 && (
                <div className="form-group" style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: 'var(--background-secondary)', borderRadius: '8px' }}>
                  <label className="form-label" style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>📋 Use Template (Optional)</label>
                  <select
                    className="form-input"
                    onChange={(e) => {
                      if (e.target.value) {
                        loadTemplate(e.target.value);
                        e.target.value = ''; // Reset selection
                      }
                    }}
                    style={{ fontSize: '0.9rem' }}
                  >
                    <option value="">Choose a template to load...</option>
                    {transactionTemplates
                      .sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0)) // Sort by usage
                      .map((template: any) => (
                      <option key={template.id} value={template.id}>
                        {template.isFavorite ? '⭐ ' : ''}{template.name} - ${template.amount} ({template.type})
                      </option>
                    ))}
                  </select>
                  <small style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                    Templates are sorted by most frequently used
                  </small>
                </div>
              )}

              <form onSubmit={handleSubmit} className="modal-form">
                <div className="type-buttons">
                  <button
                    type="button"
                    className={`type-btn income ${newTransaction.type === 'income' ? 'active' : ''}`}
                    onClick={() => setNewTransaction((prev: any) => ({ ...prev, type: 'income' }))}
                  >
                    Income
                  </button>
                  <button
                    type="button"
                    className={`type-btn expense ${newTransaction.type === 'expense' ? 'active' : ''}`}
                    onClick={() => setNewTransaction((prev: any) => ({ ...prev, type: 'expense' }))}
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
                    onChange={(e: any) => setNewTransaction((prev: any) => ({ ...prev, description: e.target.value }))}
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
                      onChange={(e: any) => setNewTransaction((prev: any) => ({ ...prev, amount: e.target.value }))}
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
                      onChange={(e: any) => setNewTransaction((prev: any) => ({ ...prev, date: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-input"
                    value={newTransaction.category}
                    onChange={(e: any) => setNewTransaction((prev: any) => ({ ...prev, category: e.target.value }))}
                    required
                  >
                    <option value="">Select category</option>
                    {(newTransaction.type === 'income' ? incomeCategories : expenseCategories).map((category: any) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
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
                      onChange={(e: any) => setNewTransaction((prev: any) => ({ ...prev, accountId: e.target.value }))}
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

                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-input"
                    value={newTransaction.notes}
                    onChange={(e: any) => setNewTransaction((prev: any) => ({ ...prev, notes: e.target.value }))}
                    placeholder="Add notes about this transaction (optional)"
                    rows={3}
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Tags</label>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <input
                      type="text"
                      className="form-input"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (tagInput.trim() && !selectedTags.includes(tagInput.trim())) {
                            setSelectedTags([...selectedTags, tagInput.trim()]);
                            setTagInput('');
                          }
                        }
                      }}
                      placeholder="Add tag and press Enter"
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (tagInput.trim() && !selectedTags.includes(tagInput.trim())) {
                          setSelectedTags([...selectedTags, tagInput.trim()]);
                          setTagInput('');
                        }
                      }}
                      style={{ padding: '0.5rem 1rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}
                    >
                      Add
                    </button>
                  </div>
                  {selectedTags.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {selectedTags.map((tag: string, idx: number) => (
                        <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', borderRadius: '4px', fontSize: '0.85rem' }}>
                          {tag}
                          <button
                            type="button"
                            onClick={() => setSelectedTags(selectedTags.filter((_: any, i: number) => i !== idx))}
                            style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '1rem', padding: 0 }}
                          >
                            ×
                          </button>
                        </span>
                      ))}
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
                  {!editingTransaction && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={saveAsTemplate}
                      style={{ marginRight: '0.5rem' }}
                    >
                      💾 Save as Template
                    </button>
                  )}
                  <button type="submit" className="btn btn-primary">
                    {editingTransaction ? 'Update Transaction' : 'Add Transaction'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3>Import Transactions from CSV</h3>
                <button
                  className="close-btn"
                  onClick={() => {
                    setShowImportModal(false);
                    resetImport();
                  }}
                >
                  ×
                </button>
              </div>

              <div className="modal-form">
                <div className="form-group">
                  <label className="form-label">Select CSV File</label>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileSelect}
                    className="form-input"
                  />
                  <small style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', display: 'block' }}>
                    CSV should have columns: Date, Type, Description, Category, Amount, Account, Notes, Tags
                  </small>
                </div>

                {importPreview.length > 0 && (
                  <div className="form-group">
                    <label className="form-label">Preview ({importPreview.length} transactions)</label>
                    <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: '4px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '0.5rem', padding: '0.5rem', backgroundColor: 'var(--background-secondary)', fontSize: '0.85rem', fontWeight: 'bold' }}>
                        <div>Date</div>
                        <div>Type</div>
                        <div>Description</div>
                        <div>Amount</div>
                      </div>
                      {importPreview.slice(0, 5).map((transaction: any, index: number) => (
                        <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '0.5rem', padding: '0.5rem', borderBottom: '1px solid var(--border)' }}>
                          <div>{new Date(transaction.date).toLocaleDateString()}</div>
                          <div style={{ textTransform: 'capitalize' }}>{transaction.type}</div>
                          <div>{transaction.description}</div>
                          <div>${transaction.amount}</div>
                        </div>
                      ))}
                      {importPreview.length > 5 && (
                        <div style={{ padding: '0.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                          ... and {importPreview.length - 5} more transactions
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowImportModal(false);
                      resetImport();
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleImportConfirm}
                    disabled={importPreview.length === 0}
                  >
                    Import {importPreview.length} Transactions
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;