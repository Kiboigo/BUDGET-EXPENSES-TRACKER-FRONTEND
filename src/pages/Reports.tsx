import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import {
  Calendar,
  TrendingUp,
  TrendingDown,
  PieChart as PieChartIcon,
  BarChart3,
  Download,
  Filter
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';

const Reports = () => {
  const { transactions, categories, budgets, goals } = useApp();
  const [dateRange, setDateRange] = useState('6months'); // 1month, 3months, 6months, 1year

  // Get date range for filtering
  const getDateRange = () => {
    const now = new Date();
    let startDate;

    switch (dateRange) {
      case '1month':
        startDate = startOfMonth(now);
        break;
      case '3months':
        startDate = subMonths(now, 3);
        break;
      case '6months':
        startDate = subMonths(now, 6);
        break;
      case '1year':
        startDate = subMonths(now, 12);
        break;
      default:
        startDate = subMonths(now, 6);
    }

    return { startDate, endDate: now };
  };

  const { startDate, endDate } = getDateRange();

  // Filter transactions by date range
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t: any) => {
      const transactionDate = new Date(t.date);
      return transactionDate >= startDate && transactionDate <= endDate;
    });
  }, [transactions, startDate, endDate]);

  // Monthly spending data
  const monthlyData = useMemo(() => {
    const months = eachMonthOfInterval({ start: startDate, end: endDate });

    return months.map(month => {
      const monthTransactions = filteredTransactions.filter((t: any) => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === month.getMonth() && tDate.getFullYear() === month.getFullYear();
      });

      const income = monthTransactions
        .filter((t: any) => t.type === 'income')
        .reduce((sum: number, t: any) => sum + t.amount, 0);

      const expenses = monthTransactions
        .filter((t: any) => t.type === 'expense')
        .reduce((sum: number, t: any) => sum + t.amount, 0);

      return {
        month: format(month, 'MMM yyyy'),
        income,
        expenses,
        net: income - expenses
      };
    });
  }, [filteredTransactions, startDate, endDate]);

  // Category spending data
  const categoryData = useMemo(() => {
    const categoryTotals: { [key: string]: number } = {};

    filteredTransactions
      .filter((t: any) => t.type === 'expense')
      .forEach((t: any) => {
        const categoryName = categories.find((c: any) => c.id === t.category)?.name || t.category || 'Uncategorized';
        categoryTotals[categoryName] = (categoryTotals[categoryName] || 0) + t.amount;
      });

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10); // Top 10 categories
  }, [filteredTransactions, categories]);

  // Budget vs Actual data
  const budgetData = useMemo(() => {
    return budgets
      .filter((b: any) => b.isActive)
      .map((budget: any) => {
        const spent = filteredTransactions
          .filter((t: any) => t.category === budget.category && t.type === 'expense')
          .reduce((sum: number, t: any) => sum + t.amount, 0);

        const categoryName = categories.find((c: any) => c.id === budget.category)?.name || budget.category;

        return {
          category: categoryName,
          budgeted: budget.amount,
          spent,
          remaining: budget.amount - spent,
          percentage: budget.amount > 0 ? (spent / budget.amount) * 100 : 0
        };
      })
      .filter(item => item.budgeted > 0);
  }, [budgets, filteredTransactions, categories]);

  // Goal progress data
  const goalData = useMemo(() => {
    return goals.map((goal: any) => ({
      name: goal.name,
      current: goal.currentAmount,
      target: goal.targetAmount,
      progress: (goal.currentAmount / goal.targetAmount) * 100
    }));
  }, [goals]);

  // Colors for charts
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C'];

  // Export data to CSV
  const exportData = () => {
    const csvContent = [
      ['Month', 'Income', 'Expenses', 'Net'],
      ...monthlyData.map(d => [d.month, d.income, d.expenses, d.net])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financial-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Financial Reports & Analytics</h1>
          <p>Analyze your spending patterns and financial trends</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={20} />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="form-input"
              style={{ width: 'auto', minWidth: '120px' }}
            >
              <option value="1month">Last Month</option>
              <option value="3months">Last 3 Months</option>
              <option value="6months">Last 6 Months</option>
              <option value="1year">Last Year</option>
            </select>
          </div>
          <button onClick={exportData} className="btn btn-secondary">
            <Download size={20} />
            Export
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <TrendingUp size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Income</span>
              <span className="summary-amount positive">
                ${filteredTransactions
                  .filter((t: any) => t.type === 'income')
                  .reduce((sum: number, t: any) => sum + t.amount, 0)
                  .toLocaleString()}
              </span>
              <span className="summary-trend">In selected period</span>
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
                ${filteredTransactions
                  .filter((t: any) => t.type === 'expense')
                  .reduce((sum: number, t: any) => sum + t.amount, 0)
                  .toLocaleString()}
              </span>
              <span className="summary-trend">In selected period</span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <BarChart3 size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Net Cash Flow</span>
              <span className={`summary-amount ${
                monthlyData.reduce((sum, d) => sum + d.net, 0) >= 0 ? 'positive' : 'negative'
              }`}>
                ${Math.abs(monthlyData.reduce((sum, d) => sum + d.net, 0)).toLocaleString()}
              </span>
              <span className="summary-trend">
                {monthlyData.reduce((sum, d) => sum + d.net, 0) >= 0 ? 'Positive' : 'Negative'}
              </span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <PieChartIcon size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Active Budgets</span>
              <span className="summary-amount">
                {budgets.filter((b: any) => b.isActive).length}
              </span>
              <span className="summary-trend">Categories tracked</span>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Monthly Trends */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Monthly Income vs Expenses</h3>
          </div>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer>
              <AreaChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: any) => [`$${value.toLocaleString()}`, '']} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="income"
                  stackId="1"
                  stroke="#00C49F"
                  fill="#00C49F"
                  fillOpacity={0.6}
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stackId="2"
                  stroke="#FF8042"
                  fill="#FF8042"
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Spending by Category */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Spending by Category</h3>
          </div>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => [`$${value.toLocaleString()}`, 'Amount']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Budget vs Actual */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Budget vs Actual Spending</h3>
          </div>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer>
              <BarChart data={budgetData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip formatter={(value: any) => [`$${value.toLocaleString()}`, '']} />
                <Legend />
                <Bar dataKey="budgeted" fill="#8884d8" name="Budgeted" />
                <Bar dataKey="spent" fill="#82ca9d" name="Spent" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Goal Progress */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Goal Progress</h3>
          </div>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer>
              <BarChart data={goalData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip formatter={(value: any) => [`$${value.toLocaleString()}`, '']} />
                <Bar dataKey="current" fill="#ffc658" name="Current" />
                <Bar dataKey="target" fill="#8884d8" name="Target" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Net Cash Flow Trend */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Net Cash Flow Trend</h3>
          </div>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: any) => [`$${value.toLocaleString()}`, 'Net Flow']} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="net"
                  stroke="#8884d8"
                  strokeWidth={3}
                  dot={{ fill: '#8884d8', strokeWidth: 2, r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Spending Categories Table */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Top Spending Categories</h3>
          </div>
          <div className="table">
            <div className="table-row header">
              <div className="table-cell">Category</div>
              <div className="table-cell">Amount</div>
              <div className="table-cell">% of Total</div>
            </div>
            {categoryData.slice(0, 5).map((category, index) => {
              const totalExpenses = categoryData.reduce((sum, cat) => sum + cat.value, 0);
              const percentage = totalExpenses > 0 ? (category.value / totalExpenses) * 100 : 0;

              return (
                <div key={index} className="table-row">
                  <div className="table-cell">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: COLORS[index % COLORS.length]
                        }}
                      />
                      {category.name}
                    </div>
                  </div>
                  <div className="table-cell">${category.value.toLocaleString()}</div>
                  <div className="table-cell">{percentage.toFixed(1)}%</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;