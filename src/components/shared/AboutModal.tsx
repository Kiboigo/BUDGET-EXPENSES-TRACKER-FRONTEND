import React from 'react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AboutModal = ({ isOpen, onClose }: AboutModalProps) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '12px',
          maxWidth: '500px',
          width: '90%',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ marginBottom: '1rem', color: '#1e293b' }}>About Budget Tracker</h2>
        <p style={{ marginBottom: '1rem', color: '#64748b', lineHeight: '1.6' }}>
          Budget Tracker is a comprehensive personal finance management application designed to help you:
        </p>
        <ul style={{ marginBottom: '1.5rem', color: '#64748b', lineHeight: '1.6' }}>
          <li>Track your income and expenses</li>
          <li>Create and manage budgets</li>
          <li>Set and monitor financial goals</li>
          <li>View detailed reports and analytics</li>
          <li>Manage recurring transactions</li>
        </ul>
        <button
          onClick={onClose}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#6366f1',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 500,
          }}
        >
          Got it!
        </button>
      </div>
    </div>
  );
};

export default AboutModal;