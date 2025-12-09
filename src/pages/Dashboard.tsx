import React, { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Plus, TrendingUp, TrendingDown, Target, Wallet, AlertTriangle, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';
import BudgetWidget from '../components/budgets/BudgetWidget';
import SpendingInsights from '../components/dashboard/SpendingInsights';

/* -----------------------------
   Types inferred from context
------------------------------ */

interface Transaction {
  id: string;
  type: 'income' | 'expense';
  description: string;
  category: string;
  amount: number;
}

interface Goal {
  id: string;
  name: string;
  currentAmount: number;
  targetAmount: number;
}

interface FinancialSummary {
  balance: number;
  totalIncome: number;
  totalExpenses: number;
}

interface Account {
  id: string;
  name: string;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { financialSummary, transactions, accounts, goals, budgets } = useApp();

  // Ensure types
  const typedTransactions = transactions as Transaction[];
  const typedGoals = goals as Goal[];
  const typedAccounts = accounts as Account[];
  const summary = financialSummary as FinancialSummary;

  const recentTransactions = typedTransactions.slice(0, 5);

  const totalGoals = typedGoals.reduce(
    (sum, goal) => sum + goal.targetAmount,
    0
  );

  const savedAmount = typedGoals.reduce(
    (sum, goal) => sum + goal.currentAmount,
    0
  );

  // Spending trend data for the last 6 months
  const spendingTrendData = useMemo(() => {
    const now = new Date();
    const startDate = subMonths(now, 5); // Last 6 months
    const months = eachMonthOfInterval({ start: startDate, end: now });

    return months.map(month => {
      const monthTransactions = typedTransactions.filter((t: any) => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === month.getMonth() &&
               tDate.getFullYear() === month.getFullYear() &&
               t.type === 'expense';
      });

      const totalSpent = monthTransactions.reduce((sum: number, t: any) => sum + t.amount, 0);

      return {
        month: format(month, 'MMM'),
        spent: totalSpent
      };
    });
  }, [typedTransactions]);

  // Calculate budget alerts
  const budgetAlerts = budgets
    .filter((budget: any) => budget.isActive)
    .map((budget: any) => {
      const spent = transactions
        .filter((t: any) => t.category === budget.category && t.type === 'expense')
        .reduce((sum: number, t: any) => sum + t.amount, 0);

      const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

      return {
        ...budget,
        spent,
        percentage,
        status: percentage >= 100 ? 'over' : percentage >= 80 ? 'warning' : 'good'
      };
    })
    .filter((alert: any) => alert.status !== 'good')
    .slice(0, 3); // Show top 3 alerts

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Welcome back, {user?.name}!</h1>
          <p>Here's your financial overview for today</p>
        </div>
        <Link to="/app/transactions" className="btn btn-primary">
          <Plus size={20} />
          Add Transaction
        </Link>
      </div>

      {/* Financial Summary */}
      <div className="summary-grid">
        {/* Balance */}
        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <Wallet size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Balance</span>
              <span className="summary-amount">
                ${summary.balance.toLocaleString()}
              </span>
              <span className="summary-trend">
                {typedAccounts.length} accounts
              </span>
            </div>
          </div>
        </div>

        {/* Income */}
        <div className="summary-card income">
          <div className="summary-content">
            <div className="summary-icon">
              <TrendingUp size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Income</span>
              <span className="summary-amount positive">
                ${summary.totalIncome.toLocaleString()}
              </span>
              <span className="summary-trend">This month</span>
            </div>
          </div>
        </div>

        {/* Expenses */}
        <div className="summary-card expense">
          <div className="summary-content">
            <div className="summary-icon">
              <TrendingDown size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Expenses</span>
              <span className="summary-amount negative">
                ${summary.totalExpenses.toLocaleString()}
              </span>
              <span className="summary-trend">This month</span>
            </div>
          </div>
        </div>

        {/* Goals */}
        <div className="summary-card goal">
          <div className="summary-content">
            <div className="summary-icon">
              <Target size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Goals Progress</span>
              <span className="summary-amount">
                ${savedAmount.toLocaleString()} / ${totalGoals.toLocaleString()}
              </span>
              <span className="summary-trend">{typedGoals.length} goals</span>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          {/* Recent Transactions */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Recent Transactions</h3>
              <Link to="/app/transactions" className="auth-link">
                View All
              </Link>
            </div>

            <div className="transactions-list">
              {recentTransactions.length === 0 ? (
                <div className="empty-state">
                  <p>No transactions yet</p>
                  <span>
                    <Link
                      to="/app/transactions"
                      style={{ color: 'var(--primary)' }}
                    >
                      Add your first transaction
                    </Link>{' '}
                    to get started!
                  </span>
                </div>
              ) : (
                recentTransactions.map((transaction) => (
                  <div key={transaction.id} className="transaction-item">
                    <div className="transaction-icon">
                      {transaction.type === 'income' ? (
                        <TrendingUp size={20} className="income" />
                      ) : (
                        <TrendingDown size={20} className="expense" />
                      )}
                    </div>

                    <div className="transaction-details">
                      <div className="transaction-description">
                        {transaction.description}
                      </div>
                      <div className="transaction-category">
                        {transaction.category}
                      </div>
                    </div>

                    <div className={`transaction-amount ${transaction.type}`}>
                      {transaction.type === 'income' ? '+' : '-'}$
                      {transaction.amount}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="dashboard-sidebar">
          {/* Quick Stats */}
          <div className="card">
            <h3 className="card-title">Quick Stats</h3>
            <div className="stats-grid">
              <Link to="/app/accounts" className="stat-item hover:bg-gray-50 transition-colors">
                <span className="stat-label">Accounts</span>
                <span className="stat-value">{typedAccounts.length}</span>
              </Link>

              <Link to="/app/transactions" className="stat-item hover:bg-gray-50 transition-colors">
                <span className="stat-label">Transactions</span>
                <span className="stat-value">{typedTransactions.length}</span>
              </Link>

              <Link to="/app/categories" className="stat-item hover:bg-gray-50 transition-colors">
                <span className="stat-label">Categories</span>
                <span className="stat-value">Manage</span>
              </Link>

              <Link to="/app/goals" className="stat-item hover:bg-gray-50 transition-colors">
                <span className="stat-label">Goals</span>
                <span className="stat-value">{typedGoals.length}</span>
              </Link>

              <Link to="/app/templates" className="stat-item hover:bg-gray-50 transition-colors">
                <span className="stat-label">Templates</span>
                <span className="stat-value">Manage</span>
              </Link>

              <Link to="/app/bills" className="stat-item hover:bg-gray-50 transition-colors">
                <span className="stat-label">Bill Reminders</span>
                <span className="stat-value">Set Up</span>
              </Link>
            </div>
          </div>

          {/* Budget Overview */}
          <BudgetWidget />

          {/* Goals Progress */}
          <div className="card">
            <h3 className="card-title">Goals Progress</h3>
            <div className="goals-list">
              {typedGoals.slice(0, 3).map((goal) => {
                const progress =
                  (goal.currentAmount / goal.targetAmount) * 100;

                return (
                  <div key={goal.id} className="goal-item">
                    <div className="goal-header">
                      <span className="goal-name">{goal.name}</span>
                      <span className="goal-amount">
                        ${goal.currentAmount} / ${goal.targetAmount}
                      </span>
                    </div>

                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {typedGoals.length === 0 && (
                <div className="empty-state">
                  <p>No goals set</p>
                  <span>Create your first savings goal!</span>
                </div>
              )}
            </div>
          </div>

          {/* AI Spending Insights */}
          <SpendingInsights />

          {/* Budget Alerts */}
          {budgetAlerts.length > 0 && (
            <div className="card">
              <h3 className="card-title flex items-center gap-2">
                <AlertTriangle className="text-orange-600" size={20} />
                Budget Alerts
              </h3>
              <div className="space-y-3">
                {budgetAlerts.map((alert: any) => (
                  <div key={alert.id} className="alert-item">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{alert.name}</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        alert.status === 'over'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-orange-100 text-orange-700'
                      }`}>
                        {alert.percentage.toFixed(0)}%
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      ${alert.spent} of ${alert.amount} spent
                    </div>
                    <div className="progress-bar mt-2">
                      <div
                        className={`progress-fill ${alert.status === 'over' ? 'bg-red-500' : 'bg-orange-500'}`}
                        style={{ width: `${Math.min(alert.percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/app/budgets" className="text-sm text-blue-600 hover:text-blue-700 mt-3 inline-block">
                Manage Budgets →
              </Link>
            </div>
          )}

          {/* Spending Trend Chart */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Spending Trend</h3>
              <Link to="/app/reports" className="text-sm text-blue-600 hover:text-blue-700">
                View Details →
              </Link>
            </div>
            <div style={{ width: '100%', height: '200px' }}>
              <ResponsiveContainer>
                <LineChart data={spendingTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip
                    formatter={(value: any) => [`$${value.toLocaleString()}`, 'Spent']}
                    labelStyle={{ color: '#000' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="spent"
                    stroke="#ef4444"
                    strokeWidth={2}
                    dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#ef4444', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* No Alerts Message */}
          {budgets.length > 0 && budgetAlerts.length === 0 && (
            <div className="card">
              <div className="text-center py-4">
                <CheckCircle className="text-green-600 mx-auto mb-2" size={24} />
                <p className="text-sm text-gray-600">All budgets on track!</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
