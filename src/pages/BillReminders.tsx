import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Edit, Trash2, Bell, BellOff, CheckCircle, AlertTriangle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format, isAfter, isBefore, addDays } from 'date-fns';

const BillReminders = () => {
  const {
    billReminders,
    addBillReminder,
    updateBillReminder,
    deleteBillReminder,
    markBillAsPaid,
    categories,
    accounts
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [newReminder, setNewReminder] = useState({
    name: '',
    description: '',
    amount: '',
    dueDate: '',
    category: '',
    accountId: '',
    isRecurring: false,
    frequency: 'monthly',
    reminderDays: '3'
  });

  const resetForm = () => {
    setNewReminder({
      name: '',
      description: '',
      amount: '',
      dueDate: '',
      category: '',
      accountId: '',
      isRecurring: false,
      frequency: 'monthly',
      reminderDays: '3'
    });
    setEditingReminder(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const reminderData = {
      ...newReminder,
      amount: parseFloat(newReminder.amount),
      reminderDays: parseInt(newReminder.reminderDays),
      isRecurring: Boolean(newReminder.isRecurring),
      frequency: newReminder.frequency as 'weekly' | 'monthly' | 'quarterly' | 'yearly'
    };

    if (editingReminder) {
      updateBillReminder(editingReminder.id, reminderData);
      setEditingReminder(null);
    } else {
      addBillReminder(reminderData);
    }

    setShowAddModal(false);
    resetForm();
  };

  const handleEdit = (reminder) => {
    setEditingReminder(reminder);
    setNewReminder({
      name: reminder.name,
      description: reminder.description || '',
      amount: reminder.amount.toString(),
      dueDate: reminder.dueDate.split('T')[0],
      category: reminder.category,
      accountId: reminder.accountId || '',
      isRecurring: reminder.isRecurring,
      frequency: reminder.frequency || 'monthly',
      reminderDays: reminder.reminderDays.toString()
    });
    setShowAddModal(true);
  };

  const handleDelete = (reminderId) => {
    if (window.confirm('Are you sure you want to delete this bill reminder?')) {
      deleteBillReminder(reminderId);
    }
  };

  const getStatusInfo = (reminder) => {
    const now = new Date();
    const dueDate = new Date(reminder.dueDate);
    const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (reminder.isPaid) {
      return { status: 'paid', text: 'Paid', color: 'text-green-600 bg-green-50' };
    }

    if (daysUntilDue < 0) {
      return { status: 'overdue', text: 'Overdue', color: 'text-red-600 bg-red-50' };
    }

    if (daysUntilDue <= reminder.reminderDays) {
      return { status: 'due-soon', text: `Due in ${daysUntilDue} day${daysUntilDue !== 1 ? 's' : ''}`, color: 'text-orange-600 bg-orange-50' };
    }

    return { status: 'upcoming', text: `Due ${format(dueDate, 'MMM d')}`, color: 'text-blue-600 bg-blue-50' };
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : categoryId;
  };

  const getAccountName = (accountId) => {
    const account = accounts.find(a => a.id === accountId);
    return account ? account.name : 'Default Account';
  };

  // Sort reminders by due date
  const sortedReminders = [...billReminders].sort((a, b) => {
    const aDate = new Date(a.dueDate);
    const bDate = new Date(b.dueDate);
    return aDate.getTime() - bDate.getTime();
  });

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/app" className="btn btn-secondary" style={{ padding: '0.5rem' }}>
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>Bill Reminders</h1>
            <p>Never miss a bill payment • {billReminders.length} reminder{billReminders.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary"
        >
          <Plus size={20} />
          Add Reminder
        </button>
      </div>

      {/* Bill Reminders List */}
      <div className="reminders-grid">
        {sortedReminders.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔔</div>
            <h3>No bill reminders yet</h3>
            <p>Set up reminders for your bills so you never miss a payment.</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn btn-primary"
              style={{ marginTop: '1rem' }}
            >
              <Plus size={20} />
              Create Your First Reminder
            </button>
          </div>
        ) : (
          sortedReminders.map((reminder) => {
            const statusInfo = getStatusInfo(reminder);
            return (
              <div key={reminder.id} className="reminder-card">
                <div className="reminder-header">
                  <div className="reminder-title">
                    <h4>{reminder.name}</h4>
                    <span className={`status-badge ${statusInfo.color}`}>
                      {statusInfo.text}
                    </span>
                  </div>
                  <div className="reminder-actions">
                    {!reminder.isPaid && (
                      <button
                        onClick={() => markBillAsPaid(reminder.id)}
                        className="action-btn"
                        title="Mark as paid"
                        style={{ color: 'var(--success)' }}
                      >
                        <CheckCircle size={16} />
                      </button>
                    )}
                    <button
                      onClick={() => handleEdit(reminder)}
                      className="action-btn edit"
                      title="Edit reminder"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(reminder.id)}
                      className="action-btn delete"
                      title="Delete reminder"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="reminder-content">
                  <div className="reminder-amount">
                    <span className="amount">${reminder.amount}</span>
                    {reminder.isRecurring && (
                      <span className="recurring-badge">
                        {reminder.frequency}
                      </span>
                    )}
                  </div>

                  <div className="reminder-details">
                    <div className="reminder-detail">
                      <strong>Due:</strong> {format(new Date(reminder.dueDate), 'MMM d, yyyy')}
                    </div>
                    <div className="reminder-detail">
                      <strong>Category:</strong> {getCategoryName(reminder.category)}
                    </div>
                    <div className="reminder-detail">
                      <strong>Account:</strong> {getAccountName(reminder.accountId)}
                    </div>
                    {reminder.description && (
                      <div className="reminder-detail">
                        <strong>Note:</strong> {reminder.description}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add/Edit Reminder Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3>
                  {editingReminder ? 'Edit Bill Reminder' : 'Add Bill Reminder'}
                </h3>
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
                  <label className="form-label">Bill Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newReminder.name}
                    onChange={(e) => setNewReminder(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Electricity Bill, Rent, Internet"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Amount</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      value={newReminder.amount}
                      onChange={(e) => setNewReminder(prev => ({ ...prev, amount: e.target.value }))}
                      placeholder="0.00"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Due Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={newReminder.dueDate}
                      onChange={(e) => setNewReminder(prev => ({ ...prev, dueDate: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-input"
                    value={newReminder.category}
                    onChange={(e) => setNewReminder(prev => ({ ...prev, category: e.target.value }))}
                    required
                  >
                    <option value="">Select category</option>
                    {categories
                      .filter(cat => cat.type === 'expense')
                      .map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                  </select>
                </div>

                {accounts.length > 0 && (
                  <div className="form-group">
                    <label className="form-label">Account (Optional)</label>
                    <select
                      className="form-input"
                      value={newReminder.accountId}
                      onChange={(e) => setNewReminder(prev => ({ ...prev, accountId: e.target.value }))}
                    >
                      <option value="">Use default account</option>
                      {accounts.map((account) => (
                        <option key={account.id} value={account.id}>
                          {account.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Description (Optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newReminder.description}
                    onChange={(e) => setNewReminder(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Additional notes about this bill"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Reminder Days Before</label>
                    <select
                      className="form-input"
                      value={newReminder.reminderDays}
                      onChange={(e) => setNewReminder(prev => ({ ...prev, reminderDays: e.target.value }))}
                    >
                      <option value="1">1 day</option>
                      <option value="3">3 days</option>
                      <option value="7">1 week</option>
                      <option value="14">2 weeks</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        checked={newReminder.isRecurring}
                        onChange={(e) => setNewReminder(prev => ({ ...prev, isRecurring: e.target.checked }))}
                      />
                      Recurring Bill
                    </label>
                  </div>
                </div>

                {newReminder.isRecurring && (
                  <div className="form-group">
                    <label className="form-label">Frequency</label>
                    <select
                      className="form-input"
                      value={newReminder.frequency}
                      onChange={(e) => setNewReminder(prev => ({ ...prev, frequency: e.target.value }))}
                    >
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>
                )}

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
                    {editingReminder ? 'Update Reminder' : 'Create Reminder'}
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

export default BillReminders;