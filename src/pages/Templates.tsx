import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Edit, Trash2, Star, StarOff, ArrowLeft, Copy } from 'lucide-react';
import { Link } from 'react-router-dom';

const Templates = () => {
  const {
    transactionTemplates,
    addTransactionTemplate,
    updateTransactionTemplate,
    deleteTransactionTemplate,
    toggleTemplateFavorite,
    categories,
    accounts
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    amount: '',
    type: 'expense',
    category: '',
    accountId: '',
    notes: '',
    tags: []
  });

  const resetForm = () => {
    setNewTemplate({
      name: '',
      description: '',
      amount: '',
      type: 'expense',
      category: '',
      accountId: '',
      notes: '',
      tags: []
    });
    setEditingTemplate(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const templateData = {
      ...newTemplate,
      amount: parseFloat(newTemplate.amount),
      tags: newTemplate.tags.filter(tag => tag.trim())
    };

    if (editingTemplate) {
      updateTransactionTemplate(editingTemplate.id, templateData);
      setEditingTemplate(null);
    } else {
      addTransactionTemplate(templateData);
    }

    setShowAddModal(false);
    resetForm();
  };

  const handleEdit = (template) => {
    setEditingTemplate(template);
    setNewTemplate({
      name: template.name,
      description: template.description || '',
      amount: template.amount.toString(),
      type: template.type,
      category: template.category,
      accountId: template.accountId || '',
      notes: template.notes || '',
      tags: template.tags || []
    });
    setShowAddModal(true);
  };

  const handleDelete = (templateId) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      deleteTransactionTemplate(templateId);
    }
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : categoryId;
  };

  const getAccountName = (accountId) => {
    const account = accounts.find(a => a.id === accountId);
    return account ? account.name : 'Default Account';
  };

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/app" className="btn btn-secondary" style={{ padding: '0.5rem' }}>
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>Transaction Templates</h1>
            <p>Save and manage frequently used transactions • {transactionTemplates.length} templates</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary"
        >
          <Plus size={20} />
          Create Template
        </button>
      </div>

      {/* Templates Grid */}
      <div className="templates-grid">
        {transactionTemplates.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
            <h3>No templates yet</h3>
            <p>Create your first transaction template to save time on recurring transactions.</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn btn-primary"
              style={{ marginTop: '1rem' }}
            >
              <Plus size={20} />
              Create Your First Template
            </button>
          </div>
        ) : (
          transactionTemplates.map((template) => (
            <div key={template.id} className="template-card">
              <div className="template-header">
                <div className="template-title">
                  <button
                    onClick={() => toggleTemplateFavorite(template.id)}
                    className="favorite-btn"
                    style={{ marginRight: '0.5rem' }}
                  >
                    {template.isFavorite ? <Star size={16} fill="currentColor" /> : <StarOff size={16} />}
                  </button>
                  <h4>{template.name}</h4>
                </div>
                <div className="template-actions">
                  <button
                    onClick={() => handleEdit(template)}
                    className="action-btn edit"
                    title="Edit template"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(template.id)}
                    className="action-btn delete"
                    title="Delete template"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="template-content">
                <div className="template-amount">
                  <span className={`amount ${template.type}`}>
                    ${template.amount}
                  </span>
                  <span className="template-type">{template.type}</span>
                </div>

                <div className="template-details">
                  <div className="template-detail">
                    <strong>Category:</strong> {getCategoryName(template.category)}
                  </div>
                  <div className="template-detail">
                    <strong>Account:</strong> {getAccountName(template.accountId)}
                  </div>
                  {template.description && (
                    <div className="template-detail">
                      <strong>Description:</strong> {template.description}
                    </div>
                  )}
                  {template.usageCount > 0 && (
                    <div className="template-detail">
                      <strong>Used:</strong> {template.usageCount} times
                    </div>
                  )}
                </div>

                {template.tags && template.tags.length > 0 && (
                  <div className="template-tags">
                    {template.tags.map((tag, index) => (
                      <span key={index} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Template Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3>
                  {editingTemplate ? 'Edit Template' : 'Create Transaction Template'}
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
                  <label className="form-label">Template Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Monthly Rent, Coffee Run"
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
                      value={newTemplate.amount}
                      onChange={(e) => setNewTemplate(prev => ({ ...prev, amount: e.target.value }))}
                      placeholder="0.00"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Type</label>
                    <select
                      className="form-input"
                      value={newTemplate.type}
                      onChange={(e) => setNewTemplate(prev => ({ ...prev, type: e.target.value }))}
                      required
                    >
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-input"
                    value={newTemplate.category}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, category: e.target.value }))}
                    required
                  >
                    <option value="">Select category</option>
                    {categories
                      .filter(cat => cat.type === newTemplate.type)
                      .map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                  </select>
                </div>

                {accounts.length > 0 && (
                  <div className="form-group">
                    <label className="form-label">Default Account (Optional)</label>
                    <select
                      className="form-input"
                      value={newTemplate.accountId}
                      onChange={(e) => setNewTemplate(prev => ({ ...prev, accountId: e.target.value }))}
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
                    value={newTemplate.description}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Brief description of this transaction"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Notes (Optional)</label>
                  <textarea
                    className="form-input"
                    value={newTemplate.notes}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Additional notes or reminders"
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
                    {editingTemplate ? 'Update Template' : 'Create Template'}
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

export default Templates;