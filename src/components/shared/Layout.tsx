import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Moon, Sun, X, CheckCircle, Info, AlertTriangle, LogOut, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import AboutModal from './AboutModal';

const Layout = () => {
  console.log('Layout component rendered');
  const [showAbout, setShowAbout] = useState(false);
  const { isDarkMode, toggleDarkMode, notifications, markNotificationAsRead, clearNotifications } = useApp();
  const { user, logout } = useAuth();
  const isLocalMode = localStorage.getItem('localMode') === 'true';

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle size={20} />;
      case 'error':
        return <AlertTriangle size={20} />;
      default:
        return <Info size={20} />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'var(--success)';
      case 'error':
        return 'var(--error)';
      default:
        return 'var(--primary)';
    }
  };

  // Show about modal immediately on first app visit
  useEffect(() => {
    const hasSeenAbout = localStorage.getItem('hasSeenAboutModal');
    if (!hasSeenAbout) {
      setShowAbout(true);
      localStorage.setItem('hasSeenAboutModal', 'true');
    }
  }, []);
  
  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      background: isDarkMode ? '#1a1a1a' : '#f8fafc'
    }}>
      <AboutModal isOpen={showAbout} onClose={() => setShowAbout(false)} />

      {/* User Menu & Controls */}
      <div style={{
        position: 'fixed',
        top: '1rem',
        right: '1rem',
        zIndex: 1000,
        display: 'flex',
        gap: '0.5rem',
        alignItems: 'center'
      }}>
        {/* User Info */}
        {user && (
          <div style={{
            background: isDarkMode ? '#374151' : '#ffffff',
            border: `1px solid ${isDarkMode ? '#4b5563' : '#e5e7eb'}`,
            borderRadius: '20px',
            padding: '0.5rem 1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            color: isDarkMode ? '#ffffff' : '#374151',
            fontSize: '0.875rem'
          }}>
            <User size={16} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
              <span>{user.name}</span>
              {isLocalMode && (
                <span style={{
                  fontSize: '0.75rem',
                  color: isDarkMode ? '#9ca3af' : '#6b7280',
                  fontWeight: 'normal'
                }}>
                  Local Mode
                </span>
              )}
            </div>
          </div>
        )}

        {/* Logout Button */}
        <button
          onClick={logout}
          style={{
            background: isDarkMode ? '#dc2626' : '#ef4444',
            border: 'none',
            borderRadius: '8px',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            color: '#ffffff'
          }}
          title="Logout"
        >
          <LogOut size={18} />
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleDarkMode}
          style={{
            background: isDarkMode ? '#374151' : '#ffffff',
            border: `1px solid ${isDarkMode ? '#4b5563' : '#e5e7eb'}`,
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            color: isDarkMode ? '#ffffff' : '#374151'
          }}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      {/* Notifications */}
      {notifications.filter((n: any) => !n.read).length > 0 && (
        <div style={{
          position: 'fixed',
          top: '80px',
          right: '1rem',
          zIndex: 1000,
          maxWidth: '400px',
          width: '100%'
        }}>
          {notifications
            .filter((n: any) => !n.read)
            .slice(0, 3) // Show max 3 notifications
            .map((notification: any) => (
              <div
                key={notification.id}
                style={{
                  background: isDarkMode ? 'var(--surface)' : 'white',
                  border: `1px solid var(--border)`,
                  borderRadius: '8px',
                  padding: '1rem',
                  marginBottom: '0.5rem',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  animation: 'slideInRight 0.3s ease-out'
                }}
              >
                <div style={{
                  color: getNotificationColor(notification.type),
                  marginTop: '0.125rem'
                }}>
                  {getNotificationIcon(notification.type)}
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    margin: '0 0 0.25rem 0',
                    color: 'var(--text-primary)'
                  }}>
                    {notification.title}
                  </h4>
                  <p style={{
                    fontSize: '0.8125rem',
                    color: 'var(--text-secondary)',
                    margin: 0,
                    lineHeight: 1.4
                  }}>
                    {notification.message}
                  </p>
                </div>
                <button
                  onClick={() => markNotificationAsRead(notification.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '0.25rem',
                    borderRadius: '4px'
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          {notifications.filter((n: any) => !n.read).length > 3 && (
            <button
              onClick={clearNotifications}
              style={{
                background: 'var(--primary)',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                padding: '0.5rem 1rem',
                fontSize: '0.8125rem',
                cursor: 'pointer',
                width: '100%'
              }}
            >
              Clear All Notifications
            </button>
          )}
        </div>
      )}

      <main style={{
        padding: '2rem',
        flex: 1,
        minHeight: '100vh'
      }}>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;