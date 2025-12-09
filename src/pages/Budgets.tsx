import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Plus,
  Edit,
  Trash2,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Calendar,
  DollarSign,
  Target,
  Copy,
  MoreHorizontal
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfQuarter, endOfQuarter, startOfYear, endOfYear } from 'date-fns';

interface BudgetFormData {
  name: string;
  category: string;
  amount: string;
  period: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  startDate: string;
  description?: string;
}

const Budgets = () => {
  const { budgets, categories, transactions, addBudget, setBudgets } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState<any>(null);
  const [showTemplates, setShowTemplates] = useState(false);

  const [formData, setFormData] = useState<BudgetFormData>({
    name: '',
    category: '',
    amount: '',
    period: 'monthly',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    description: ''
  });

  // Get expense categories
  const expenseCategories = categories.filter(cat => cat.type === 'expense');

  // Calculate budget progress
  const getBudgetProgress = (budget: any) => {
    const now = new Date();
    let periodStart: Date;
    let periodEnd: Date;

    switch (budget.period) {
      case 'weekly':
        periodStart = startOfWeek(now);
        periodEnd = endOfWeek(now);
        break;
      case 'monthly':
        periodStart = startOfMonth(now);
        periodEnd = endOfMonth(now);
        break;
      case 'quarterly':
        periodStart = startOfQuarter(now);
        periodEnd = endOfQuarter(now);
        break;
      case 'yearly':
        periodStart = startOfYear(now);
        periodEnd = endOfYear(now);
        break;
      default:
        periodStart = startOfMonth(now);
        periodEnd = endOfMonth(now);
    }

    const periodTransactions = transactions.filter((t: any) =>
      t.type === 'expense' &&
      t.category === budget.category &&
      new Date(t.date) >= periodStart &&
      new Date(t.date) <= periodEnd
    );

    const spent = periodTransactions.reduce((sum: number, t: any) => sum + t.amount, 0);
    const remaining = budget.amount - spent;
    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

    return {
      spent,
      remaining,
      percentage,
      periodStart,
      periodEnd,
      isOverBudget: spent > budget.amount,
      status: percentage >= 100 ? 'over' : percentage >= 80 ? 'warning' : 'good'
    };
  };

  // Budget templates
  const budgetTemplates = [
    {
      name: 'Essential Expenses',
      budgets: [
        { name: 'Housing', category: 'Bills & Utilities', amount: 1200, period: 'monthly' },
        { name: 'Food & Groceries', category: 'Food & Dining', amount: 400, period: 'monthly' },
        { name: 'Transportation', category: 'Transportation', amount: 200, period: 'monthly' },
        { name: 'Utilities', category: 'Bills & Utilities', amount: 150, period: 'monthly' }
      ]
    },
    {
      name: 'Lifestyle Budget',
      budgets: [
        { name: 'Entertainment', category: 'Entertainment', amount: 150, period: 'monthly' },
        { name: 'Shopping', category: 'Shopping', amount: 200, period: 'monthly' },
        { name: 'Dining Out', category: 'Food & Dining', amount: 100, period: 'monthly' }
      ]
    },
    {
      name: 'Savings Focus',
      budgets: [
        { name: 'Emergency Fund', category: 'Other', amount: 300, period: 'monthly' },
        { name: 'Investments', category: 'Other', amount: 200, period: 'monthly' },
        { name: 'Vacation', category: 'Other', amount: 150, period: 'monthly' }
      ]
    }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const budgetData = {
      name: formData.name,
      category: formData.category,
      amount: parseFloat(formData.amount),
      period: formData.period,
      startDate: formData.startDate,
      endDate: formData.startDate, // Will be calculated based on period
      isActive: true,
      description: formData.description
    };

    if (editingBudget) {
      // Update existing budget
      setBudgets((prev: any[]) =>
        prev.map((b: any) =>
          b.id === editingBudget.id ? { ...b, ...budgetData } : b
        )
      );
      setEditingBudget(null);
    } else {
      // Add new budget
      addBudget(budgetData);
    }

    setShowAddModal(false);
    resetForm();
  };

  const handleEdit = (budget: any) => {
    setEditingBudget(budget);
    setFormData({
      name: budget.name,
      category: budget.category,
      amount: budget.amount.toString(),
      period: budget.period,
      startDate: budget.startDate,
      description: budget.description || ''
    });
    setShowAddModal(true);
  };

  const handleDelete = (budgetId: string) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      setBudgets((prev: any[]) => prev.filter((b: any) => b.id !== budgetId));
    }
  };

  const handleDuplicate = (budget: any) => {
    const duplicatedBudget = {
      ...budget,
      id: undefined,
      name: `${budget.name} (Copy)`,
      startDate: format(new Date(), 'yyyy-MM-dd')
    };
    addBudget(duplicatedBudget);
  };

  const applyTemplate = (template: any) => {
    template.budgets.forEach((budgetTemplate: any) => {
      // Find matching category
      const matchingCategory = expenseCategories.find(cat =>
        cat.name.toLowerCase().includes(budgetTemplate.category.toLowerCase())
      );

      if (matchingCategory) {
        const budgetData = {
          name: budgetTemplate.name,
          category: matchingCategory.id,
          amount: budgetTemplate.amount,
          period: budgetTemplate.period,
          startDate: format(new Date(), 'yyyy-MM-dd'),
          endDate: format(new Date(), 'yyyy-MM-dd'),
          isActive: true
        };
        addBudget(budgetData);
      }
    });
    setShowTemplates(false);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: '',
      amount: '',
      period: 'monthly',
      startDate: format(new Date(), 'yyyy-MM-dd'),
      description: ''
    });
    setEditingBudget(null);
  };

  const totalBudgeted = budgets.reduce((sum: number, b: any) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum: number, b: any) => {
    const progress = getBudgetProgress(b);
    return sum + progress.spent;
  }, 0);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Budget Management</h1>
          <p>Create and track budgets to control your spending • {budgets.length} active budgets</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={() => setShowTemplates(!showTemplates)}
            className="btn btn-secondary"
          >
            <Copy size={20} />
            Templates
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
          >
            <Plus size={20} />
            Add Budget
          </button>
        </div>
      </div>

      {/* Budget Summary */}
      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <Target size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Budgeted</span>
              <span className="summary-amount">${totalBudgeted.toLocaleString()}</span>
              <span className="summary-trend">This period</span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <TrendingDown size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Spent</span>
              <span className="summary-amount negative">${totalSpent.toLocaleString()}</span>
              <span className="summary-trend">This period</span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <DollarSign size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Remaining Budget</span>
              <span className={`summary-amount ${totalBudgeted - totalSpent >= 0 ? 'positive' : 'negative'}`}>
                ${(totalBudgeted - totalSpent).toLocaleString()}
              </span>
              <span className="summary-trend">
                {((totalBudgeted - totalSpent) / totalBudgeted * 100).toFixed(1)}% remaining
              </span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <AlertTriangle size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Budget Alerts</span>
              <span className="summary-amount">
                {budgets.filter((b: any) => getBudgetProgress(b).status !== 'good').length}
              </span>
              <span className="summary-trend">Need attention</span>
            </div>
          </div>
        </div>
      </div>

      {/* Budget Templates */}
      {showTemplates && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Budget Templates</h3>
            <button onClick={() => setShowTemplates(false)} className="text-gray-500 hover:text-gray-700">
              ✕
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {budgetTemplates.map((template, index) => (
              <div key={index} className="border rounded-lg p-4 hover:bg-gray-50">
                <h4 className="font-semibold mb-2">{template.name}</h4>
                <ul className="text-sm text-gray-600 mb-3">
                  {template.budgets.map((budget, idx) => (
                    <li key={idx}>• {budget.name}: ${budget.amount}/{budget.period.slice(0, -2)}</li>
                  ))}
                </ul>
                <button
                  onClick={() => applyTemplate(template)}
                  className="btn btn-primary text-sm"
                >
                  Apply Template
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Budgets List */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Your Budgets</h3>
        </div>

        {budgets.length === 0 ? (
          <div className="empty-state">
            <p>No budgets created yet</p>
            <span>
              Create your first budget to start tracking spending or use a template above!
            </span>
          </div>
        ) : (
          <div className="space-y-4">
            {budgets.map((budget: any) => {
              const progress = getBudgetProgress(budget);
              const categoryName = categories.find(c => c.id === budget.category)?.name || budget.category;

              return (
                <div key={budget.id} className="budget-item">
                  <div className="budget-header">
                    <div>
                      <h4 className="font-semibold">{budget.name}</h4>
                      <p className="text-sm text-gray-600">{categoryName} • {budget.period}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`status-indicator ${progress.status}`}>
                        {progress.status === 'over' && <AlertTriangle size={16} />}
                        {progress.status === 'warning' && <TrendingUp size={16} />}
                        {progress.status === 'good' && <CheckCircle size={16} />}
                      </div>
                      <div className="action-buttons">
                        <button
                          className="action-btn edit"
                          onClick={() => handleEdit(budget)}
                          title="Edit budget"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          className="action-btn"
                          onClick={() => handleDuplicate(budget)}
                          title="Duplicate budget"
                        >
                          <Copy size={16} />
                        </button>
                        <button
                          className="action-btn delete"
                          onClick={() => handleDelete(budget.id)}
                          title="Delete budget"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="budget-progress">
                    <div className="progress-info">
                      <span className="progress-text">
                        ${progress.spent.toLocaleString()} of ${budget.amount.toLocaleString()} spent
                      </span>
                      <span className="progress-percentage">
                        {progress.percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className={`progress-fill ${progress.status}`}
                        style={{ width: `${Math.min(progress.percentage, 100)}%` }}
                      />
                    </div>
                    <div className="progress-details">
                      <span className="remaining">
                        ${Math.abs(progress.remaining).toLocaleString()} {progress.remaining >= 0 ? 'remaining' : 'over budget'}
                      </span>
                      <span className="period">
                        {format(progress.periodStart, 'MMM d')} - {format(progress.periodEnd, 'MMM d, yyyy')}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Budget Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3>{editingBudget ? 'Edit Budget' : 'Create New Budget'}</h3>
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
                <div className="form-group">
                  <label className="form-label">Budget Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Monthly Food Budget"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                      className="form-input"
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                      required
                    >
                      <option value="">Select category</option>
                      {expenseCategories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Budget Amount</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      value={formData.amount}
                      onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Period</label>
                    <select
                      className="form-input"
                      value={formData.period}
                      onChange={(e) => setFormData(prev => ({ ...prev, period: e.target.value as any }))}
                    >
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.startDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description (Optional)</label>
                  <textarea
                    className="form-input"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Additional notes about this budget"
                    rows={3}
                  />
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
                    {editingBudget ? 'Update Budget' : 'Create Budget'}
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

export default Budgets;