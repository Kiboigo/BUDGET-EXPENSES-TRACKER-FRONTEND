import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Plus,
  Edit,
  Trash2,
  Users,
  UserPlus,
  UserMinus,
  Crown,
  DollarSign,
  Target,
  Calendar,
  Settings
} from 'lucide-react';
import type { Group, GroupMember } from '../types/types';

const Groups = () => {
  const { groups, addGroup, updateGroup, deleteGroup, budgets } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    totalBudget: ''
  });

  const [memberForm, setMemberForm] = useState({
    userId: '',
    role: 'member' as 'admin' | 'member'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const groupData: Omit<Group, 'id' | 'members' | 'budgets' | 'created_at' | 'updated_at'> = {
      name: formData.name,
      description: formData.description,
      totalBudget: parseFloat(formData.totalBudget) || 0,
      isActive: true
    };

    if (editingGroup) {
      updateGroup(editingGroup.id, groupData);
      setEditingGroup(null);
    } else {
      addGroup(groupData);
    }

    setFormData({ name: '', description: '', totalBudget: '' });
    setShowAddModal(false);
  };

  const handleEdit = (group: Group) => {
    setEditingGroup(group);
    setFormData({
      name: group.name,
      description: group.description || '',
      totalBudget: group.totalBudget?.toString() || ''
    });
    setShowAddModal(true);
  };

  const handleDelete = (groupId: string, groupName: string) => {
    if (window.confirm(`Are you sure you want to delete the "${groupName}" group? This will remove all associated budgets and members.`)) {
      deleteGroup(groupId);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', totalBudget: '' });
    setEditingGroup(null);
    setShowAddModal(false);
  };

  const openMemberModal = (group: Group) => {
    setSelectedGroup(group);
    setShowMemberModal(true);
  };

  const closeMemberModal = () => {
    setSelectedGroup(null);
    setShowMemberModal(false);
    setMemberForm({ userId: '', role: 'member' });
  };

  const addMember = () => {
    if (!selectedGroup || !memberForm.userId.trim()) return;

    const newMember: GroupMember = {
      userId: memberForm.userId.trim(),
      role: memberForm.role,
      joined_at: new Date().toISOString()
    };

    const updatedMembers = [...(selectedGroup.members || []), newMember];
    updateGroup(selectedGroup.id, { members: updatedMembers });

    setMemberForm({ userId: '', role: 'member' });
  };

  const removeMember = (userId: string) => {
    if (!selectedGroup) return;

    const updatedMembers = selectedGroup.members?.filter(m => m.userId !== userId) || [];
    updateGroup(selectedGroup.id, { members: updatedMembers });
  };

  const getGroupStats = (groupId: string) => {
    const groupBudgets = budgets.filter((b: any) => b.groupId === groupId);
    const totalBudgeted = groupBudgets.reduce((sum: number, b: any) => sum + b.amount, 0);
    const totalSpent = groupBudgets.reduce((sum: number, b: any) => sum + (b.spent || 0), 0);

    return {
      budgetCount: groupBudgets.length,
      totalBudgeted,
      totalSpent,
      remaining: totalBudgeted - totalSpent
    };
  };

  const activeGroups = groups.filter(group => group.isActive);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Financial Groups</h1>
          <p>Manage shared budgets and collaborative financial goals • {activeGroups.length} active groups</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary"
        >
          <Plus size={20} />
          Create Group
        </button>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <Users size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Groups</span>
              <span className="summary-amount">
                {activeGroups.length}
              </span>
              <span className="summary-trend">Active groups</span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <Target size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Group Budgets</span>
              <span className="summary-amount">
                {budgets.filter((b: any) => b.groupId).length}
              </span>
              <span className="summary-trend">Shared budgets</span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <DollarSign size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Budgeted</span>
              <span className="summary-amount">
                ${groups.reduce((sum, group) => sum + (group.totalBudget || 0), 0).toLocaleString()}
              </span>
              <span className="summary-trend">Across all groups</span>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-content">
            <div className="summary-icon">
              <Calendar size={24} />
            </div>
            <div className="summary-info">
              <span className="summary-label">Total Members</span>
              <span className="summary-amount">
                {groups.reduce((sum, group) => sum + (group.members?.length || 0), 0)}
              </span>
              <span className="summary-trend">Collaborators</span>
            </div>
          </div>
        </div>
      </div>

      {/* Groups Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
        gap: '1.5rem',
        marginTop: '2rem'
      }}>
        {groups.length === 0 ? (
          <div className="card" style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '3rem'
          }}>
            <Users size={48} style={{ color: 'var(--text-secondary)', margin: '0 auto 1rem' }} />
            <h3>No groups yet</h3>
            <p style={{ color: 'var(--text-secondary)' }}>
              Create your first financial group to collaborate on shared budgets and goals.
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn btn-primary"
            >
              Create Your First Group
            </button>
          </div>
        ) : (
          groups.map((group) => {
            const stats = getGroupStats(group.id);
            const memberCount = group.members?.length || 0;

            return (
              <div
                key={group.id}
                className="card"
                style={{
                  borderLeft: `4px solid ${group.isActive ? '#8b5cf6' : '#6b7280'}`,
                  opacity: group.isActive ? 1 : 0.7
                }}
              >
                {/* Header */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '1rem'
                }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{group.name}</h3>
                    {group.description && (
                      <p style={{
                        margin: '0.25rem 0 0 0',
                        color: 'var(--text-secondary)',
                        fontSize: '0.9rem'
                      }}>
                        {group.description}
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => openMemberModal(group)}
                      className="icon-btn"
                      title="Manage members"
                    >
                      <UserPlus size={16} />
                    </button>
                    <button
                      onClick={() => handleEdit(group)}
                      className="icon-btn"
                      title="Edit group"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(group.id, group.name)}
                      className="icon-btn danger"
                      title="Delete group"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '1rem',
                  marginBottom: '1.5rem'
                }}>
                  <div className="info-box">
                    <div className="info-label">
                      <Users size={14} /> Members
                    </div>
                    <strong>{memberCount}</strong>
                  </div>
                  <div className="info-box">
                    <div className="info-label">
                      <Target size={14} /> Budgets
                    </div>
                    <strong>{stats.budgetCount}</strong>
                  </div>
                  <div className="info-box">
                    <div className="info-label">
                      <DollarSign size={14} /> Total Budget
                    </div>
                    <strong>${(group.totalBudget || 0).toLocaleString()}</strong>
                  </div>
                  <div className="info-box">
                    <div className="info-label">
                      <DollarSign size={14} /> Remaining
                    </div>
                    <strong style={{ color: stats.remaining >= 0 ? 'var(--success)' : 'var(--error)' }}>
                      ${stats.remaining.toLocaleString()}
                    </strong>
                  </div>
                </div>

                {/* Members List */}
                {memberCount > 0 && (
                  <div style={{ marginBottom: '1rem' }}>
                    <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      Members
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {group.members?.slice(0, 4).map((member) => (
                        <div
                          key={member.userId}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            padding: '0.25rem 0.5rem',
                            background: 'rgba(139, 92, 246, 0.1)',
                            borderRadius: '12px',
                            fontSize: '0.8rem'
                          }}
                        >
                          {member.role === 'admin' && <Crown size={12} style={{ color: '#f59e0b' }} />}
                          <span>{member.userId}</span>
                        </div>
                      ))}
                      {memberCount > 4 && (
                        <div style={{
                          padding: '0.25rem 0.5rem',
                          background: 'var(--border)',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          color: 'var(--text-secondary)'
                        }}>
                          +{memberCount - 4} more
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Status */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--border)'
                }}>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    background: group.isActive ? '#8b5cf6' : 'var(--text-secondary)',
                    color: 'white',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold'
                  }}>
                    {group.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                    Created {new Date(group.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add/Edit Group Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3>{editingGroup ? 'Edit Group' : 'Create New Group'}</h3>
                <button className="close-btn" onClick={resetForm}>×</button>
              </div>

              <form onSubmit={handleSubmit} className="modal-form">
                <div className="form-group">
                  <label className="form-label">Group Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Family Budget, Business Team"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description (Optional)</label>
                  <textarea
                    className="form-input"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe the purpose of this group"
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Total Budget (Optional)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={formData.totalBudget}
                    onChange={(e) => setFormData(prev => ({ ...prev, totalBudget: e.target.value }))}
                    placeholder="0.00"
                  />
                  <small style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', display: 'block' }}>
                    Set an overall budget limit for the group
                  </small>
                </div>

                <div className="form-actions">
                  <button type="button" className="btn btn-secondary" onClick={resetForm}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingGroup ? 'Update Group' : 'Create Group'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Members Management Modal */}
      {showMemberModal && selectedGroup && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-content" style={{ maxWidth: '600px' }}>
              <div className="modal-header">
                <h3>Manage Members - {selectedGroup.name}</h3>
                <button className="close-btn" onClick={closeMemberModal}>×</button>
              </div>

              <div className="modal-form">
                {/* Current Members */}
                <div className="form-group">
                  <label className="form-label">Current Members ({selectedGroup.members?.length || 0})</label>
                  <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    {selectedGroup.members && selectedGroup.members.length > 0 ? (
                      selectedGroup.members.map((member) => (
                        <div
                          key={member.userId}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.75rem',
                            background: 'var(--surface)',
                            borderRadius: '8px',
                            marginBottom: '0.5rem',
                            border: '1px solid var(--border)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{
                              width: '32px',
                              height: '32px',
                              background: member.role === 'admin' ? '#f59e0b' : '#8b5cf6',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontSize: '0.8rem',
                              fontWeight: 'bold'
                            }}>
                              {member.userId.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div style={{ fontWeight: 'bold' }}>{member.userId}</div>
                              <div style={{
                                fontSize: '0.8rem',
                                color: 'var(--text-secondary)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem'
                              }}>
                                {member.role === 'admin' && <Crown size={12} />}
                                {member.role === 'admin' ? 'Administrator' : 'Member'}
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => removeMember(member.userId)}
                            className="btn"
                            style={{
                              padding: '0.25rem 0.5rem',
                              background: 'var(--error)',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '0.8rem'
                            }}
                          >
                            <UserMinus size={14} />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div style={{
                        textAlign: 'center',
                        padding: '2rem',
                        color: 'var(--text-secondary)'
                      }}>
                        No members yet. Add your first member below.
                      </div>
                    )}
                  </div>
                </div>

                {/* Add New Member */}
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                  <h4 style={{ margin: '0 0 1rem 0' }}>Add New Member</h4>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">User ID</label>
                      <input
                        type="text"
                        className="form-input"
                        value={memberForm.userId}
                        onChange={(e) => setMemberForm(prev => ({ ...prev, userId: e.target.value }))}
                        placeholder="Enter user ID or email"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Role</label>
                      <select
                        className="form-input"
                        value={memberForm.role}
                        onChange={(e) => setMemberForm(prev => ({ ...prev, role: e.target.value as 'admin' | 'member' }))}
                      >
                        <option value="member">Member</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={addMember}
                    className="btn btn-primary"
                    disabled={!memberForm.userId.trim()}
                    style={{ width: '100%' }}
                  >
                    <UserPlus size={16} style={{ marginRight: '0.5rem' }} />
                    Add Member
                  </button>
                </div>

                <div className="form-actions" style={{ marginTop: '2rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={closeMemberModal}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Groups;