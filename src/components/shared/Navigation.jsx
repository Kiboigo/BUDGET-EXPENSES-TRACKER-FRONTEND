import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navigation = () => {
  const location = useLocation();

  const navItems = [
    { path: '/app', label: 'Dashboard' },
    { path: '/app/transactions', label: 'Transactions' },
    { path: '/app/accounts', label: 'Accounts' },
    { path: '/app/budgets', label: 'Budgets' },
    { path: '/app/profile', label: 'Profile' },
  ];

  return (
    <nav style={{
      width: '250px',
      background: '#1e293b',
      color: 'white',
      height: '100vh',
      padding: '1rem',
      position: 'fixed',
      left: 0,
      top: 0
    }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2>BudgetTracker</h2>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            style={{
              padding: '0.75rem 1rem',
              color: location.pathname === item.path ? 'white' : '#94a3b8',
              background: location.pathname === item.path ? '#6366f1' : 'transparent',
              borderRadius: '8px',
              textDecoration: 'none',
              transition: 'all 0.3s ease'
            }}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default Navigation;