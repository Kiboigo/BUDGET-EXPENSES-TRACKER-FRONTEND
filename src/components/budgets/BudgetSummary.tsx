import React from 'react';
import { Wallet, TrendingUp, TrendingDown } from 'lucide-react';

interface BudgetSummaryProps {
  income?: number;
  expenses?: number;
  balance?: number;
}

const BudgetSummary = ({ 
  income = 5000, 
  expenses = 3200, 
  balance = 1800 
}: BudgetSummaryProps) => {
  const summary = { income, expenses, balance };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="budget-summary">
      <h3>Financial Summary</h3>
      
      <div className="summary-cards">
        <div className="summary-card balance">
          <div className="card-icon">
            <Wallet size={24} />
          </div>
          <div className="card-content">
            <span className="card-label">Current Balance</span>
            <span className={`card-amount ${summary.balance >= 0 ? 'positive' : 'negative'}`}>
              {formatCurrency(summary.balance)}
            </span>
          </div>
        </div>

        <div className="summary-card income">
          <div className="card-icon">
            <TrendingUp size={24} />
          </div>
          <div className="card-content">
            <span className="card-label">Total Income</span>
            <span className="card-amount positive">
              {formatCurrency(summary.income)}
            </span>
          </div>
        </div>

        <div className="summary-card expense">
          <div className="card-icon">
            <TrendingDown size={24} />
          </div>
          <div className="card-content">
            <span className="card-label">Total Expenses</span>
            <span className="card-amount negative">
              {formatCurrency(summary.expenses)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetSummary;