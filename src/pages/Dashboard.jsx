import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Plus, TrendingUp, TrendingDown, Target, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const { financialSummary, transactions, accounts, goals } = useApp();

  const recentTransactions = transactions.slice(0, 5);
  const totalGoals = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const savedAmount = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);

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
        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <Wallet size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Balance</span>
              <span className="summary-amount">
                ${financialSummary.balance.toLocaleString()}
              </span>
              <span className="summary-trend">{accounts.length} accounts</span>
            </div>
          </div>
        </div>

        <div className="summary-card income">
          <div className="summary-content">
            <div className="summary-icon">
              <TrendingUp size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Income</span>
              <span className="summary-amount positive">
                ${financialSummary.totalIncome.toLocaleString()}
              </span>
              <span className="summary-trend">This month</span>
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
                ${financialSummary.totalExpenses.toLocaleString()}
              </span>
              <span className="summary-trend">This month</span>
            </div>
          </div>
        </div>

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
              <span className="summary-trend">{goals.length} goals</span>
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
                  <span>Add your first transaction to get started!</span>
                </div>
              ) : (
                recentTransactions.map(transaction => (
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
                      {transaction.type === 'income' ? '+' : '-'}
                      ${transaction.amount}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="dashboard-sidebar">
          {/* Quick Stats */}
          <div className="card">
            <h3 className="card-title">Quick Stats</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">Accounts</span>
                <span className="stat-value">{accounts.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Transactions</span>
                <span className="stat-value">{transactions.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Goals</span>
                <span className="stat-value">{goals.length}</span>
              </div>
            </div>
          </div>

          {/* Goals Progress */}
          <div className="card">
            <h3 className="card-title">Goals Progress</h3>
            <div className="goals-list">
              {goals.slice(0, 3).map(goal => {
                const progress = (goal.currentAmount / goal.targetAmount) * 100;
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
              {goals.length === 0 && (
                <div className="empty-state">
                  <p>No goals set</p>
                  <span>Create your first savings goal!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
// In your Dashboard.jsx, update the Recent Transactions section:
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
          <Link to="/app/transactions" style={{color: 'var(--primary)'}}>
            Add your first transaction
          </Link> to get started!
        </span>
      </div>
    ) : (
      recentTransactions.map(transaction => (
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
            {transaction.type === 'income' ? '+' : '-'}
            ${transaction.amount}
          </div>
        </div>
      ))
    )}
  </div>
</div>