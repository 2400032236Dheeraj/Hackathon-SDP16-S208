import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useToastNotification } from '../hooks/useToastNotification';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState([
    { label: 'Total Users', value: '2,547', icon: '👥', color: '#5B63FF' },
    { label: 'Active Services', value: '1,203', icon: '💼', color: '#4ECDC4' },
    { label: 'Revenue', value: '₹36.16L', icon: '💰', color: '#2ECC71' },
    { label: 'Support Tickets', value: '23', icon: '🎫', color: '#F39C12' }
  ]);

  const [recentActivities, setRecentActivities] = useState([
    { id: 1, action: 'New user registration', user: 'John Doe', time: '2 hours ago' },
    { id: 2, action: 'Service listing approved', user: 'Jane Smith', time: '4 hours ago' },
    { id: 3, action: 'Payment processed', user: 'Mike Johnson', time: '6 hours ago' }
  ]);

  const [users, setUsers] = useState([
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'user', status: 'active' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'professional', status: 'active' },
    { id: 3, name: 'Mike Johnson', email: 'mike@example.com', role: 'user', status: 'active' }
  ]);

  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const { success, error: showError } = useToastNotification();

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.getAllUsers();
      setUsers(response.users || []);
      // Update stats based on loaded data
      setStats(prev => prev.map(stat => 
        stat.label === 'Total Users' 
          ? { ...stat, value: String(response.users?.length || users.length) }
          : stat
      ));
      success('Admin data loaded successfully');
    } catch (err) {
      showError('Failed to load admin data. Showing cached data.');
      const savedUsers = JSON.parse(localStorage.getItem('adminUsers') || '[]');
      setUsers(savedUsers);
    } finally {
      setIsLoading(false);
    }
  }, [users.length, success, showError]);

  const handleBanUser = useCallback(async (userId) => {
    if (!window.confirm('Are you sure you want to ban this user?')) return;
    try {
      const newStatus = users.find(u => u.id === userId)?.status === 'active' ? 'banned' : 'active';
      await api.banUser(userId);
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, status: newStatus } : u
      ));
      success(`User ${newStatus === 'banned' ? 'banned' : 'unbanned'} successfully`);
    } catch (err) {
      showError(err.message || 'Failed to ban user');
    }
  }, [users, success, showError]);

  const handleDeleteUser = useCallback(async (userId) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try {
      await api.deleteUser(userId);
      setUsers(prev => prev.filter(u => u.id !== userId));
      success('User deleted successfully');
    } catch (err) {
      showError(err.message || 'Failed to delete user');
    }
  }, [success, showError]);

  const handleActionClick = useCallback((action) => {
    console.log(`Admin action: ${action}`);
    success(`${action} feature - Coming soon!`);
  }, [success]);

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h2>⚙️ Admin Dashboard</h2>
        <p>Manage platform settings, users, and services</p>
      </div>

      {/* Stats */}
      <div className="admin-stats">
        {stats.map((stat, idx) => (
          <div key={idx} className="stat-card" style={{ borderColor: stat.color }}>
            <div className="stat-icon" style={{ color: stat.color }}>{stat.icon}</div>
            <div className="stat-content">
              <div className="stat-label">{stat.label}</div>
              <div className="stat-value">{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '10px',
        marginBottom: '20px',
        borderBottom: '2px solid var(--border-color)',
        paddingBottom: '10px'
      }}>
        <button
          onClick={() => setActiveTab('overview')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'overview' ? 'var(--primary-color)' : 'transparent',
            color: activeTab === 'overview' ? 'white' : 'var(--text-secondary)',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            transition: 'all 0.2s'
          }}
        >
          📊 Overview
        </button>
        <button
          onClick={() => setActiveTab('users')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'users' ? 'var(--primary-color)' : 'transparent',
            color: activeTab === 'users' ? 'white' : 'var(--text-secondary)',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            transition: 'all 0.2s'
          }}
        >
          👥 Users
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="admin-sections">
          <div className="admin-section">
            <h3>👥 User Management</h3>
            <div className="admin-section-content">
              <button 
                className="admin-action-btn"
                onClick={() => handleActionClick('View All Users')}
              >
                View All Users
              </button>
              <button 
                className="admin-action-btn"
                onClick={() => handleActionClick('Manage Roles')}
              >
                Manage Roles
              </button>
              <button 
                className="admin-action-btn"
                onClick={() => handleActionClick('Ban/Suspend Users')}
              >
                Ban/Suspend Users
              </button>
            </div>
          </div>

          <div className="admin-section">
            <h3>💼 Service Management</h3>
            <div className="admin-section-content">
              <button 
                className="admin-action-btn"
                onClick={() => handleActionClick('Approve Services')}
              >
                Approve Services
              </button>
              <button 
                className="admin-action-btn"
                onClick={() => handleActionClick('Review Listings')}
              >
                Review Listings
              </button>
              <button 
                className="admin-action-btn"
                onClick={() => handleActionClick('Categories')}
              >
                Categories
              </button>
            </div>
          </div>

          <div className="admin-section">
            <h3>⚡ Platform Settings</h3>
            <div className="admin-section-content">
              <button 
                className="admin-action-btn"
                onClick={() => handleActionClick('Site Configuration')}
              >
                Site Configuration
              </button>
              <button 
                className="admin-action-btn"
                onClick={() => handleActionClick('Payment Settings')}
              >
                Payment Settings
              </button>
              <button 
                className="admin-action-btn"
                onClick={() => handleActionClick('Email Templates')}
              >
                Email Templates
              </button>
            </div>
          </div>

          <div className="admin-section">
            <h3>📊 Recent Activities</h3>
            <div className="activities-list">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="activity-item">
                  <div className="activity-content">
                    <div className="activity-action">{activity.action}</div>
                    <div className="activity-user">{activity.user}</div>
                  </div>
                  <div className="activity-time">{activity.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="admin-section">
          <h3>All Users</h3>
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div className="loading-spinner"></div>
              <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              No users found
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '0.9rem'
              }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-color)', background: 'var(--background-light)' }}>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Name</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Email</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Role</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '12px' }}>{user.name}</td>
                      <td style={{ padding: '12px' }}>{user.email}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '4px 8px',
                          background: 'var(--primary-light)',
                          color: 'white',
                          borderRadius: '4px',
                          fontSize: '0.8rem',
                          fontWeight: '600'
                        }}>
                          {user.role}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '4px 8px',
                          background: user.status === 'active' ? '#2ECC71' : '#E74C3C',
                          color: 'white',
                          borderRadius: '4px',
                          fontSize: '0.8rem',
                          fontWeight: '600'
                        }}>
                          {user.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <button
                          onClick={() => handleBanUser(user.id)}
                          style={{
                            padding: '4px 8px',
                            margin: '0 4px',
                            background: user.status === 'active' ? '#F39C12' : '#2ECC71',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: '600'
                          }}
                        >
                          {user.status === 'active' ? 'Ban' : 'Unban'}
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          style={{
                            padding: '4px 8px',
                            margin: '0 4px',
                            background: '#E74C3C',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: '600'
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
