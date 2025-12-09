import React from 'react';

interface RecentTransactionsProps {
  limit?: number;
}

const RecentTransactions = ({ limit = 5 }: RecentTransactionsProps) => {
  return (
    <div className="recent-transactions">
      <h3>Recent Transactions</h3>
      <div className="transactions-list">
        <div className="empty-state">
          <p>No recent transactions</p>
          <span>Transaction history will appear here...</span>
        </div>
      </div>
    </div>
  );
};

export default RecentTransactions;