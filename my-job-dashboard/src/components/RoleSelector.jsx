import React, { useState } from 'react';
import './RoleSelector.css';

const RoleSelector = ({ currentRole, onRoleChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const roles = [
    {
      id: 'user',
      name: 'User',
      icon: '👤',
      description: 'Search and hire professionals',
      color: '#5B63FF'
    },
    {
      id: 'professional',
      name: 'Professional',
      icon: '💼',
      description: 'Create profile & manage services',
      color: '#4ECDC4'
    },
    {
      id: 'admin',
      name: 'Admin',
      icon: '⚙️',
      description: 'Manage platform & users',
      color: '#FF6B6B'
    },
    {
      id: 'support',
      name: 'Support',
      icon: '🎧',
      description: 'Customer assistance',
      color: '#F39C12'
    }
  ];

  const currentRoleData = roles.find(r => r.id === currentRole);

  const handleRoleChange = (roleId) => {
    onRoleChange(roleId);
    setIsOpen(false);
    localStorage.setItem('userRole', roleId);
  };

  return (
    <div className="role-selector">
      <button
        className="role-toggle"
        onClick={() => setIsOpen(!isOpen)}
        style={{ borderColor: currentRoleData?.color }}
      >
        <span className="role-icon">{currentRoleData?.icon}</span>
        <span className="role-text">{currentRoleData?.name}</span>
        <span className={`role-arrow ${isOpen ? 'open' : ''}`}>▼</span>
      </button>

      {isOpen && (
        <div className="role-dropdown">
          {roles.map(role => (
            <button
              key={role.id}
              className={`role-option ${currentRole === role.id ? 'active' : ''}`}
              onClick={() => handleRoleChange(role.id)}
              style={{
                borderLeft: `4px solid ${role.color}`
              }}
            >
              <span className="role-option-icon">{role.icon}</span>
              <div className="role-option-info">
                <div className="role-option-name">{role.name}</div>
                <div className="role-option-desc">{role.description}</div>
              </div>
              {currentRole === role.id && (
                <span className="role-option-check">✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default RoleSelector;
