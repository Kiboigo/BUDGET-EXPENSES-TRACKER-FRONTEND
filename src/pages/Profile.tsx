import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { 
  User, 
  Mail, 
  DollarSign, 
  Bell, 
  Shield, 
  Palette,
  Download,
  Trash2,
  Save,
  Eye,
  EyeOff
} from 'lucide-react';

const Profile = () => {
  const { user, updateProfile, logout } = useAuth();
  const { transactions, accounts, goals, exportData, importData, resetAllData } = useApp();
  
  const [activeTab, setActiveTab] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currency: user?.currency || 'USD',
    theme: 'light',
    notifications: {
      email: true,
      push: true,
      monthlyReports: true,
      budgetAlerts: true
    },
    security: {
      twoFactor: false,
      biometric: false
    }
  });

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData((prev: any) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData((prev: any) => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();
    updateProfile(formData);
    alert('Profile updated successfully!');
  };

  const handleImportData = async (event: any) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      await importData(file);
      alert('Data imported successfully!');
    } catch (error) {
      alert('Error importing data: ' + error.message);
    }
    event.target.value = ''; // Reset file input
  };

  const handleResetData = () => {
    resetAllData();
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'preferences', label: 'Preferences', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'data', label: 'Data Management', icon: Download }
  ];

  const currencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' }
  ];

  const stats = [
    { label: 'Total Transactions', value: transactions.length },
    { label: 'Accounts', value: accounts.length },
    { label: 'Active Goals', value: goals.length },
    { label: 'Member Since', value: new Date().toLocaleDateString() }
  ];

  return (
    <div className="page">
      <div className="page-header">
        <h1>Account Settings</h1>
        <p>Manage your profile and application preferences</p>
      </div>

      <div style={{ display: 'flex', gap: '2rem', marginTop: '2rem' }}>
        {/* Sidebar Navigation */}
        <div style={{ width: '280px', flexShrink: 0 }}>
          <div style={{ 
            background: 'var(--surface)', 
            borderRadius: '12px', 
            padding: '1.5rem',
            border: '1px solid var(--border)'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '1rem', 
              marginBottom: '1.5rem',
              paddingBottom: '1.5rem',
              borderBottom: '1px solid var(--border)'
            }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                background: 'var(--primary)', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: 'white'
              }}>
                <User size={24} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{user?.name}</h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{user?.email}</p>
              </div>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      padding: '0.75rem 1rem',
                      border: 'none',
                      borderRadius: '8px',
                      background: activeTab === tab.id ? 'var(--primary)' : 'transparent',
                      color: activeTab === tab.id ? 'white' : 'var(--text-primary)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      fontSize: '0.9rem',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Icon size={18} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
              <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Quick Stats</h4>
              {stats.map(stat => (
                <div key={stat.label} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '0.5rem 0'
                }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{stat.label}</span>
                  <strong style={{ fontSize: '0.9rem' }}>{stat.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ flex: 1 }}>
          <form onSubmit={handleSubmit}>
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div style={{ background: 'var(--surface)', borderRadius: '12px', padding: '2rem', border: '1px solid var(--border)' }}>
                <h2 style={{ margin: '0 0 1.5rem 0' }}>Personal Information</h2>
                
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Full Name</label>
                    <div style={{ position: 'relative' }}>
                      <User size={20} style={{ 
                        position: 'absolute', 
                        left: '12px', 
                        top: '50%', 
                        transform: 'translateY(-50%)', 
                        color: 'var(--text-secondary)' 
                      }} />
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        style={{
                          width: '100%',
                          padding: '0.75rem 0.75rem 0.75rem 44px',
                          borderRadius: '8px',
                          border: '1px solid var(--border)',
                          background: 'var(--surface)',
                          color: 'var(--text-primary)',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Email Address</label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={20} style={{ 
                        position: 'absolute', 
                        left: '12px', 
                        top: '50%', 
                        transform: 'translateY(-50%)', 
                        color: 'var(--text-secondary)' 
                      }} />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        style={{
                          width: '100%',
                          padding: '0.75rem 0.75rem 0.75rem 44px',
                          borderRadius: '8px',
                          border: '1px solid var(--border)',
                          background: 'var(--surface)',
                          color: 'var(--text-primary)',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Preferred Currency</label>
                    <div style={{ position: 'relative' }}>
                      <DollarSign size={20} style={{ 
                        position: 'absolute', 
                        left: '12px', 
                        top: '50%', 
                        transform: 'translateY(-50%)', 
                        color: 'var(--text-secondary)' 
                      }} />
                      <select
                        name="currency"
                        value={formData.currency}
                        onChange={handleChange}
                        style={{
                          width: '100%',
                          padding: '0.75rem 0.75rem 0.75rem 44px',
                          borderRadius: '8px',
                          border: '1px solid var(--border)',
                          background: 'var(--surface)',
                          color: 'var(--text-primary)',
                          boxSizing: 'border-box',
                          appearance: 'none'
                        }}
                      >
                        {currencies.map(currency => (
                          <option key={currency.code} value={currency.code}>
                            {currency.name} ({currency.symbol})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <div style={{ background: 'var(--surface)', borderRadius: '12px', padding: '2rem', border: '1px solid var(--border)' }}>
                <h2 style={{ margin: '0 0 1.5rem 0' }}>Appearance & Preferences</h2>
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Theme</label>
                    <select
                      name="theme"
                      value={formData.theme}
                      onChange={handleChange}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                        background: 'var(--surface)',
                        color: 'var(--text-primary)',
                        boxSizing: 'border-box'
                      }}
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                      <option value="auto">Auto (System)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div style={{ background: 'var(--surface)', borderRadius: '12px', padding: '2rem', border: '1px solid var(--border)' }}>
                <h2 style={{ margin: '0 0 1.5rem 0' }}>Notification Preferences</h2>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {Object.entries(formData.notifications).map(([key, value]) => (
                    <div key={key} style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      padding: '1rem',
                      background: 'rgba(255,255,255,0.02)',
                      borderRadius: '8px'
                    }}>
                      <div>
                        <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '1rem' }}>
                          {key === 'email' && 'Email Notifications'}
                          {key === 'push' && 'Push Notifications'}
                          {key === 'monthlyReports' && 'Monthly Reports'}
                          {key === 'budgetAlerts' && 'Budget Alerts'}
                        </h4>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                          {key === 'email' && 'Receive updates and reports via email'}
                          {key === 'push' && 'Get instant alerts on your device'}
                          {key === 'monthlyReports' && 'Receive monthly spending summaries'}
                          {key === 'budgetAlerts' && 'Get notified when approaching budget limits'}
                        </p>
                      </div>
                      <label style={{ 
                        position: 'relative', 
                        display: 'inline-block', 
                        width: '50px', 
                        height: '24px' 
                      }}>
                        <input
                          type="checkbox"
                          name={`notifications.${key}`}
                          checked={value as boolean}
                          onChange={handleChange}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: value ? 'var(--primary)' : 'var(--border)',
                          transition: '0.4s',
                          borderRadius: '24px'
                        }} />
                        <span style={{
                          position: 'absolute',
                          content: '""',
                          height: '18px',
                          width: '18px',
                          left: value ? '26px' : '3px',
                          bottom: '3px',
                          backgroundColor: 'white',
                          transition: '0.4s',
                          borderRadius: '50%'
                        }} />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div style={{ background: 'var(--surface)', borderRadius: '12px', padding: '2rem', border: '1px solid var(--border)' }}>
                <h2 style={{ margin: '0 0 1.5rem 0' }}>Security Settings</h2>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {Object.entries(formData.security).map(([key, value]) => (
                    <div key={key} style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      padding: '1rem',
                      background: 'rgba(255,255,255,0.02)',
                      borderRadius: '8px'
                    }}>
                      <div>
                        <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '1rem' }}>
                          {key === 'twoFactor' && 'Two-Factor Authentication'}
                          {key === 'biometric' && 'Biometric Login'}
                        </h4>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                          {key === 'twoFactor' && 'Add an extra layer of security to your account'}
                          {key === 'biometric' && 'Use fingerprint or face recognition'}
                        </p>
                      </div>
                      <label style={{ 
                        position: 'relative', 
                        display: 'inline-block', 
                        width: '50px', 
                        height: '24px' 
                      }}>
                        <input
                          type="checkbox"
                          name={`security.${key}`}
                          checked={value as boolean}
                          onChange={handleChange}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: value ? 'var(--primary)' : 'var(--border)',
                          transition: '0.4s',
                          borderRadius: '24px'
                        }} />
                        <span style={{
                          position: 'absolute',
                          content: '""',
                          height: '18px',
                          width: '18px',
                          left: value ? '26px' : '3px',
                          bottom: '3px',
                          backgroundColor: 'white',
                          transition: '0.4s',
                          borderRadius: '50%'
                        }} />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Data Management Tab */}
            {activeTab === 'data' && (
              <div style={{ background: 'var(--surface)', borderRadius: '12px', padding: '2rem', border: '1px solid var(--border)' }}>
                <h2 style={{ margin: '0 0 1.5rem 0' }}>Data Management</h2>
                
                <div style={{ marginBottom: '2rem', padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 0.5rem 0' }}>Export Data</h3>
                  <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)' }}>
                    Download all your financial data as a JSON file for backup or migration.
                  </p>
                  <button 
                    type="button" 
                    onClick={exportData}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: 'var(--primary)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontWeight: 600
                    }}
                  >
                    <Download size={20} />
                    Export All Data
                  </button>
                </div>

                <div style={{ marginBottom: '2rem', padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 0.5rem 0' }}>Import Data</h3>
                  <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)' }}>
                    Restore your data from a previously exported backup file.
                  </p>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportData}
                      id="importFile"
                      style={{ display: 'none' }}
                    />
                    <label 
                      htmlFor="importFile"
                      style={{
                        padding: '0.75rem 1.5rem',
                        background: 'var(--surface-light)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontWeight: 600
                      }}
                    >
                      Choose File
                    </label>
                  </div>
                </div>

                <div style={{ padding: '1.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                  <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--error)' }}>Danger Zone</h3>
                  <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)' }}>
                    Permanently delete all your financial data. This action cannot be undone.
                  </p>
                  <button 
                    type="button" 
                    onClick={handleResetData}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: 'var(--error)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontWeight: 600
                    }}
                  >
                    <Trash2 size={20} />
                    Clear All Data
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button 
                type="submit"
                style={{
                  padding: '0.75rem 1.5rem',
                  background: 'var(--primary)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontWeight: 600
                }}
              >
                <Save size={20} />
                Save Changes
              </button>
              
              <button 
                type="button" 
                onClick={logout}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: 'var(--surface-light)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                Sign Out
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;