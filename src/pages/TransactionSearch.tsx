import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Filter, Calendar, DollarSign, ArrowLeft, Download } from 'lucide-react';
import { Link } from 'react-router-dom';

const TransactionSearch = () => {
  const { transactions, categories, getCategoriesByType } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    type: '',
    category: '',
    dateFrom: '',
    dateTo: '',
    amountMin: '',
    amountMax: '',
    sortBy: 'date',
    sortOrder: 'desc'
  });
  const [showFilters, setShowFilters] = useState(false);

  const incomeCategories = getCategoriesByType('income');
  const expenseCategories = getCategoriesByType('expense');

  const filteredAndSortedTransactions = useMemo(() => {
    let filtered = transactions.filter((transaction: any) => {
      // Text search
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch =
          transaction.description?.toLowerCase().includes(searchLower) ||
          transaction.category?.toLowerCase().includes(searchLower) ||
          transaction.notes?.toLowerCase().includes(searchLower) ||
          transaction.tags?.some((tag: string) => tag.toLowerCase().includes(searchLower));

        if (!matchesSearch) return false;
      }

      // Type filter
      if (filters.type && transaction.type !== filters.type) return false;

      // Category filter
      if (filters.category && transaction.category !== filters.category) return false;

      // Date filters
      if (filters.dateFrom) {
        const transactionDate = new Date(transaction.date);
        const fromDate = new Date(filters.dateFrom);
        if (transactionDate < fromDate) return false;
      }

      if (filters.dateTo) {
        const transactionDate = new Date(transaction.date);
        const toDate = new Date(filters.dateTo);
        if (transactionDate > toDate) return false;
      }

      // Amount filters
      if (filters.amountMin && transaction.amount < parseFloat(filters.amountMin)) return false;
      if (filters.amountMax && transaction.amount > parseFloat(filters.amountMax)) return false;

      return true;
    });

    // Sort
    filtered.sort((a: any, b: any) => {
      let aValue, bValue;

      switch (filters.sortBy) {
        case 'date':
          aValue = new Date(a.date).getTime();
          bValue = new Date(b.date).getTime();
          break;
        case 'amount':
          aValue = a.amount;
          bValue = b.amount;
          break;
        case 'description':
          aValue = a.description?.toLowerCase() || '';
          bValue = b.description?.toLowerCase() || '';
          break;
        case 'category':
          aValue = a.category?.toLowerCase() || '';
          bValue = b.category?.toLowerCase() || '';
          break;
        default:
          aValue = new Date(a.date).getTime();
          bValue = new Date(b.date).getTime();
      }

      if (filters.sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [transactions, searchTerm, filters]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      type: '',
      category: '',
      dateFrom: '',
      dateTo: '',
      amountMin: '',
      amountMax: '',
      sortBy: 'date',
      sortOrder: 'desc'
    });
    setSearchTerm('');
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Type', 'Description', 'Category', 'Amount', 'Notes'];
    const csvContent = [
      headers.join(','),
      ...filteredAndSortedTransactions.map((t: any) => [
        new Date(t.date).toLocaleDateString(),
        t.type,
        `"${t.description || ''}"`,
        t.category || '',
        t.amount,
        `"${t.notes || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/app/transactions" className="btn btn-secondary" style={{ padding: '0.5rem' }}>
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>Transaction Search</h1>
            <p>Find and filter your transactions • {filteredAndSortedTransactions.length} results</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn btn-secondary"
          >
            <Filter size={20} />
            Filters
          </button>
          <button
            onClick={exportToCSV}
            className="btn btn-secondary"
            disabled={filteredAndSortedTransactions.length === 0}
          >
            <Download size={20} />
            Export
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="search-section">
        <div className="search-box" style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>
          <Search size={20} />
          <input
            type="text"
            placeholder="Search transactions by description, category, notes, or tags..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="filters-section">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Filters & Sorting</h3>
              <button onClick={clearFilters} className="text-sm text-gray-600 hover:text-gray-800">
                Clear All
              </button>
            </div>

            <div className="filters-grid">
              {/* Type Filter */}
              <div className="filter-group">
                <label className="filter-label">Type</label>
                <select
                  className="form-input"
                  value={filters.type}
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                >
                  <option value="">All Types</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>

              {/* Category Filter */}
              <div className="filter-group">
                <label className="filter-label">Category</label>
                <select
                  className="form-input"
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                >
                  <option value="">All Categories</option>
                  {[...incomeCategories, ...expenseCategories].map((cat: any) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Range */}
              <div className="filter-group">
                <label className="filter-label">Date From</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.dateFrom}
                  onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                />
              </div>

              <div className="filter-group">
                <label className="filter-label">Date To</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.dateTo}
                  onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                />
              </div>

              {/* Amount Range */}
              <div className="filter-group">
                <label className="filter-label">Min Amount</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-input"
                  value={filters.amountMin}
                  onChange={(e) => handleFilterChange('amountMin', e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="filter-group">
                <label className="filter-label">Max Amount</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-input"
                  value={filters.amountMax}
                  onChange={(e) => handleFilterChange('amountMax', e.target.value)}
                  placeholder="1000.00"
                />
              </div>

              {/* Sort Options */}
              <div className="filter-group">
                <label className="filter-label">Sort By</label>
                <select
                  className="form-input"
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                >
                  <option value="date">Date</option>
                  <option value="amount">Amount</option>
                  <option value="description">Description</option>
                  <option value="category">Category</option>
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Order</label>
                <select
                  className="form-input"
                  value={filters.sortOrder}
                  onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                >
                  <option value="desc">Newest First</option>
                  <option value="asc">Oldest First</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            Search Results ({filteredAndSortedTransactions.length})
          </h3>
        </div>

        <div className="table">
          <div className="table-row header">
            <div className="table-cell">Date</div>
            <div className="table-cell">Type</div>
            <div className="table-cell">Description</div>
            <div className="table-cell">Category</div>
            <div className="table-cell">Amount</div>
          </div>

          {filteredAndSortedTransactions.length === 0 ? (
            <div className="empty-state">
              <p>No transactions found</p>
              <span>Try adjusting your search terms or filters</span>
            </div>
          ) : (
            filteredAndSortedTransactions.map((transaction: any) => (
              <div key={transaction.id} className="table-row">
                <div className="table-cell">
                  {new Date(transaction.date).toLocaleDateString()}
                </div>
                <div className="table-cell">
                  <span className={`transaction-type ${transaction.type}`}>
                    {transaction.type === 'income' ? 'Income' : 'Expense'}
                  </span>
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
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionSearch;