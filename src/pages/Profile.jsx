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
  const { transactions, accounts, goals, setTransactions, setAccounts, setGoals } = useApp();
  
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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile(formData);
    alert('Profile updated successfully!');
  };

  const exportData = () => {
    const data = {
      user: user,
      transactions: transactions,
      accounts: accounts,
      goals: goals,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `budget-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        
        if (data.transactions) setTransactions(data.transactions);
        if (data.accounts) setAccounts(data.accounts);
        if (data.goals) setGoals(data.goals);
        
        alert('Data imported successfully!');
      } catch (error) {
        alert('Error importing data. Please check the file format.');
      }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset file input
  };

  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      setTransactions([]);
      setAccounts([]);
      setGoals([]);
      alert('All data cleared successfully!');
    }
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
    <div className="profile-page">
      <div className="profile-header">
        <h1>Account Settings</h1>
        <p>Manage your profile and application preferences</p>
      </div>

      <div className="profile-layout">
        {/* Sidebar Navigation */}
        <div className="profile-sidebar">
          <div className="user-card">
            <div className="user-avatar">
              <User size={32} />
            </div>
            <div className="user-info">
              <h3>{user?.name}</h3>
              <p>{user?.email}</p>
            </div>
          </div>

          <nav className="sidebar-nav">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={20} />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="sidebar-stats">
            <h4>Quick Stats</h4>
            {stats.map(stat => (
              <div key={stat.label} className="stat-item">
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="profile-content">
          <form onSubmit={handleSubmit}>
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="tab-content">
                <h2>Personal Information</h2>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="name">Full Name</label>
                    <div className="input-wrapper">
                      <User size={20} />
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <div className="input-wrapper">
                      <Mail size={20} />
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="currency">Preferred Currency</label>
                    <div className="input-wrapper">
                      <DollarSign size={20} />
                      <select
                        id="currency"
                        name="currency"
                        value={formData.currency}
                        onChange={handleChange}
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
              <div className="tab-content">
                <h2>Appearance & Preferences</h2>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="theme">Theme</label>
                    <select
                      id="theme"
                      name="theme"
                      value={formData.theme}
                      onChange={handleChange}
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                      <option value="auto">Auto (System)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="language">Language</label>
                    <select id="language" name="language" onChange={handleChange}>
                      <option value="en">English</option>
                      <option value="es">Spanish</option>
                      <option value="fr">French</option>
                      <option value="de">German</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="dateFormat">Date Format</label>
                    <select id="dateFormat" name="dateFormat" onChange={handleChange}>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="tab-content">
                <h2>Notification Preferences</h2>
                <div className="preferences-grid">
                  <div className="preference-item">
                    <div className="preference-info">
                      <h4>Email Notifications</h4>
                      <p>Receive updates and reports via email</p>
                    </div>
                    <label className="toggle">
                      <input
                        type="checkbox"
                        name="notifications.email"
                        checked={formData.notifications.email}
                        onChange={handleChange}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>

                  <div className="preference-item">
                    <div className="preference-info">
                      <h4>Push Notifications</h4>
                      <p>Get instant alerts on your device</p>
                    </div>
                    <label className="toggle">
                      <input
                        type="checkbox"
                        name="notifications.push"
                        checked={formData.notifications.push}
                        onChange={handleChange}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>

                  <div className="preference-item">
                    <div className="preference-info">
                      <h4>Monthly Reports</h4>
                      <p>Receive monthly spending summaries</p>
                    </div>
                    <label className="toggle">
                      <input
                        type="checkbox"
                        name="notifications.monthlyReports"
                        checked={formData.notifications.monthlyReports}
                        onChange={handleChange}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>

                  <div className="preference-item">
                    <div className="preference-info">
                      <h4>Budget Alerts</h4>
                      <p>Get notified when approaching budget limits</p>
                    </div>
                    <label className="toggle">
                      <input
                        type="checkbox"
                        name="notifications.budgetAlerts"
                        checked={formData.notifications.budgetAlerts}
                        onChange={handleChange}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="tab-content">
                <h2>Security Settings</h2>
                <div className="preferences-grid">
                  <div className="preference-item">
                    <div className="preference-info">
                      <h4>Two-Factor Authentication</h4>
                      <p>Add an extra layer of security to your account</p>
                    </div>
                    <label className="toggle">
                      <input
                        type="checkbox"
                        name="security.twoFactor"
                        checked={formData.security.twoFactor}
                        onChange={handleChange}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>

                  <div className="preference-item">
                    <div className="preference-info">
                      <h4>Biometric Login</h4>
                      <p>Use fingerprint or face recognition</p>
                    </div>
                    <label className="toggle">
                      <input
                        type="checkbox"
                        name="security.biometric"
                        checked={formData.security.biometric}
                        onChange={handleChange}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>

                <div className="security-actions">
                  <button type="button" className="btn btn-secondary">
                    Change Password
                  </button>
                  <button type="button" className="btn btn-secondary">
                    View Login History
                  </button>
                </div>
              </div>
            )}

            {/* Data Management Tab */}
            {activeTab === 'data' && (
              <div className="tab-content">
                <h2>Data Management</h2>
                
                <div className="data-section">
                  <h3>Export Data</h3>
                  <p>Download all your financial data as a JSON file for backup or migration.</p>
                  <button type="button" onClick={exportData} className="btn btn-primary">
                    <Download size={20} />
                    Export All Data
                  </button>
                </div>

                <div className="data-section">
                  <h3>Import Data</h3>
                  <p>Restore your data from a previously exported backup file.</p>
                  <div className="file-input-wrapper">
                    <input
                      type="file"
                      id="importFile"
                      accept=".json"
                      onChange={importData}
                      className="file-input"
                    />
                    <label htmlFor="importFile" className="btn btn-secondary">
                      Choose File
                    </label>
                  </div>
                </div>

                <div className="data-section danger-zone">
                  <h3>Danger Zone</h3>
                  <p>Permanently delete all your financial data. This action cannot be undone.</p>
                  <button 
                    type="button" 
                    onClick={clearAllData}
                    className="btn btn-danger"
                  >
                    <Trash2 size={20} />
                    Clear All Data
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="profile-actions">
              <button type="submit" className="btn btn-primary">
                <Save size={20} />
                Save Changes
              </button>
              
              <button type="button" onClick={logout} className="btn btn-secondary">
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