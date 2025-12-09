import React from 'react';
import { useApp } from '../../context/AppContext';
import { AlertTriangle, CheckCircle, TrendingUp, Target } from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from 'date-fns';
import { Link } from 'react-router-dom';

const BudgetWidget = () => {
  const { budgets, transactions, categories } = useApp();

  // Calculate budget progress for current period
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
      default:
        periodStart = startOfMonth(now);
        periodEnd = endOfMonth(now);
        break;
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
      isOverBudget: spent > budget.amount,
      status: percentage >= 100 ? 'over' : percentage >= 80 ? 'warning' : 'good'
    };
  };

  // Get active budgets with progress
  const activeBudgets = budgets
    .filter((b: any) => b.isActive)
    .map((budget: any) => ({
      ...budget,
      progress: getBudgetProgress(budget),
      categoryName: categories.find(c => c.id === budget.category)?.name || budget.category
    }))
    .sort((a, b) => b.progress.percentage - a.progress.percentage); // Sort by most critical first

  // Get budget alerts (over budget or close to limit)
  const budgetAlerts = activeBudgets.filter(b => b.progress.status !== 'good').slice(0, 3);

  if (activeBudgets.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Budget Overview</h3>
        </div>
        <div className="empty-state">
          <Target size={48} className="text-gray-400 mb-4" />
          <p>No budgets set up yet</p>
          <span>
            <Link to="/app/budgets" className="text-blue-600 hover:text-blue-700">
              Create your first budget
            </Link>{' '}
            to start tracking spending!
          </span>
        </div>
      </div>
    );
  }

  const totalBudgeted = activeBudgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = activeBudgets.reduce((sum, b) => sum + b.progress.spent, 0);
  const overallPercentage = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Budget Overview</h3>
        <Link to="/app/budgets" className="text-sm text-blue-600 hover:text-blue-700">
          Manage →
        </Link>
      </div>

      {/* Overall Budget Summary */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium">Overall Progress</span>
          <span className="text-sm text-gray-600">
            ${totalSpent.toLocaleString()} / ${totalBudgeted.toLocaleString()}
          </span>
        </div>
        <div className="progress-bar">
          <div
            className={`progress-fill ${overallPercentage >= 100 ? 'bg-red-500' : overallPercentage >= 80 ? 'bg-orange-500' : 'bg-green-500'}`}
            style={{ width: `${Math.min(overallPercentage, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-600 mt-1">
          <span>{overallPercentage.toFixed(1)}% used</span>
          <span>${(totalBudgeted - totalSpent).toLocaleString()} remaining</span>
        </div>
      </div>

      {/* Budget Alerts */}
      {budgetAlerts.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
            <AlertTriangle size={16} className="text-orange-600" />
            Budget Alerts
          </h4>
          <div className="space-y-2">
            {budgetAlerts.map((budget) => (
              <div key={budget.id} className="flex items-center justify-between p-2 bg-orange-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${budget.progress.status === 'over' ? 'bg-red-500' : 'bg-orange-500'}`} />
                  <span className="text-sm font-medium">{budget.name}</span>
                </div>
                <div className="text-xs text-gray-600">
                  ${budget.progress.spent} / ${budget.amount}
                  {budget.progress.isOverBudget && (
                    <span className="text-red-600 ml-1">
                      (${Math.abs(budget.progress.remaining)} over)
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Budgets */}
      <div>
        <h4 className="text-sm font-semibold mb-2">Active Budgets</h4>
        <div className="space-y-3">
          {activeBudgets.slice(0, 5).map((budget) => (
            <div key={budget.id} className="budget-item-compact">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium">{budget.name}</span>
                <div className="flex items-center gap-1">
                  {budget.progress.status === 'good' && <CheckCircle size={14} className="text-green-600" />}
                  {budget.progress.status === 'warning' && <TrendingUp size={14} className="text-orange-600" />}
                  {budget.progress.status === 'over' && <AlertTriangle size={14} className="text-red-600" />}
                  <span className="text-xs text-gray-600">
                    {budget.progress.percentage.toFixed(0)}%
                  </span>
                </div>
              </div>
              <div className="progress-bar-small">
                <div
                  className={`progress-fill ${budget.progress.status}`}
                  style={{ width: `${Math.min(budget.progress.percentage, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span>{budget.categoryName}</span>
                <span>${budget.progress.remaining >= 0 ? budget.progress.remaining : Math.abs(budget.progress.remaining) + ' over'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {activeBudgets.length > 5 && (
        <div className="mt-3 text-center">
          <Link to="/app/budgets" className="text-sm text-blue-600 hover:text-blue-700">
            View all {activeBudgets.length} budgets →
          </Link>
        </div>
      )}
    </div>
  );
};

export default BudgetWidget;