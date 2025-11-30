// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobSearchers } from '../data/mockData';
import HireModal from '../components/HireModal';
import RoleSelector from '../components/RoleSelector';
import AdminDashboard from '../components/AdminDashboard';
import ProfessionalDashboard from '../components/ProfessionalDashboard';
import SupportDashboard from '../components/SupportDashboard';
import './Dashboard.css';

const Dashboard = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedJobSeeker, setSelectedJobSeeker] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [allSearchers, setAllSearchers] = useState([]);
  const [hires, setHires] = useState([]);
  const [activeTab, setActiveTab] = useState('searchers');
  const [userRole, setUserRole] = useState('user');

  useEffect(() => {
    // Load user role from localStorage
    const savedRole = localStorage.getItem('userRole') || 'user';
    setUserRole(savedRole);

    try {
      const registered = JSON.parse(localStorage.getItem('registeredJobSearchers') || '[]');
      const removedDefaults = JSON.parse(localStorage.getItem('removedDefaults') || '[]');
      const filteredDefaults = jobSearchers.filter(js => !removedDefaults.includes(js.id));
      setAllSearchers([...filteredDefaults, ...registered]);
    } catch (err) {
      console.error('Failed to load registered users', err);
      setAllSearchers(jobSearchers);
    }
    try {
      const storedHires = JSON.parse(localStorage.getItem('hires') || '[]');
      setHires(storedHires);
    } catch (err) {
      console.error('Failed to load hires', err);
      setHires([]);
    }
  }, []);

  const filteredSearchers = allSearchers.filter(searcher =>
    (searcher.skills || []).some(skill =>
      skill.toLowerCase().includes(searchTerm.toLowerCase())
    ) ||
    (searcher.name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleHireClick = (jobSeeker) => {
    setSelectedJobSeeker(jobSeeker);
    setIsModalOpen(true);
  };

  const handleHireConfirm = (hireRecord) => {
    try {
      setHires(prev => [hireRecord, ...prev]);
    } catch (err) {
      console.error('Failed to update hire record:', err);
      alert('Error confirming hire. Please try again.');
    }
  };

  const handleRoleChange = (newRole) => {
    setUserRole(newRole);
    localStorage.setItem('userRole', newRole);
  };

  const handleDelete = (searcher) => {
    const confirmMsg = `Delete ${searcher.name}? This cannot be undone.`;
    if (!window.confirm(confirmMsg)) return;

    try {
      // First try removing from registered users (persistent)
      const registered = JSON.parse(localStorage.getItem('registeredJobSearchers') || '[]');
      const idx = registered.findIndex(r => r.id === searcher.id);
      if (idx !== -1) {
        registered.splice(idx, 1);
        localStorage.setItem('registeredJobSearchers', JSON.stringify(registered));
        setAllSearchers(prev => prev.filter(p => p.id !== searcher.id));
        return;
      }

      // If not in registered, assume it's a default/mock entry. Persist its id in removedDefaults
      const removedDefaults = JSON.parse(localStorage.getItem('removedDefaults') || '[]');
      if (!removedDefaults.includes(searcher.id)) {
        removedDefaults.push(searcher.id);
        localStorage.setItem('removedDefaults', JSON.stringify(removedDefaults));
      }
      setAllSearchers(prev => prev.filter(p => p.id !== searcher.id));
    } catch (err) {
      console.error('Failed to delete searcher', err);
      alert('Could not delete the searcher. See console for details.');
    }
  };

  // Render role-based dashboards
  if (userRole === 'admin') {
    return (
      <div className="dashboard-wrapper">
        <div className="role-header">
          <RoleSelector currentRole={userRole} onRoleChange={handleRoleChange} />
        </div>
        <AdminDashboard />
      </div>
    );
  }

  if (userRole === 'professional') {
    return (
      <div className="dashboard-wrapper">
        <div className="role-header">
          <RoleSelector currentRole={userRole} onRoleChange={handleRoleChange} />
        </div>
        <ProfessionalDashboard />
      </div>
    );
  }

  if (userRole === 'support') {
    return (
      <div className="dashboard-wrapper">
        <div className="role-header">
          <RoleSelector currentRole={userRole} onRoleChange={handleRoleChange} />
        </div>
        <SupportDashboard />
      </div>
    );
  }

  // Default User role - Job seeker view

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div className="header-left">
            <h1 className="dashboard-title">Job Seeker Hub</h1>
            <p className="dashboard-subtitle">Search & hire top talent</p>
          </div>
          <div className="header-right">
            <RoleSelector currentRole={userRole} onRoleChange={handleRoleChange} />
            <Link to="/register" className="register-button">+ Register</Link>
          </div>
        </div>

        <div className="search-section">
          <input
            type="text"
            className="search-input"
            placeholder="🔍 Search by skill or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="tabs-section">
          <div className="tabs">
            <button
              className={`tab-button ${activeTab === 'searchers' ? 'active' : ''}`}
              onClick={() => setActiveTab('searchers')}
            >
              👥 Searchers ({filteredSearchers.length})
            </button>
            <button
              className={`tab-button ${activeTab === 'hires' ? 'active' : ''}`}
              onClick={() => setActiveTab('hires')}
            >
              ✅ Hires ({hires.length})
            </button>
          </div>
        </div>

      {activeTab === 'searchers' && (
        <div className="searchers-list">
          {filteredSearchers.map((searcher) => (
            <div key={searcher.id} className="searcher-card">
              <div className="searcher-header">
                <img 
                  src={searcher.profilePic || '/default-avatar.png'} 
                  alt={searcher.name}
                  className="searcher-profile-pic"
                />
                <div className="searcher-info-header">
                  <h3 className="searcher-name">{searcher.name}</h3>
                  <p className="searcher-email">{searcher.email || 'contact@example.com'}</p>
                </div>
              </div>
            <div className="skills-container">
              {searcher.skills.map((skill, index) => (
                <span key={index} className="skill-tag">{skill}</span>
              ))}
            </div>
            <p className="searcher-info">{searcher.portfolioSummary}</p>
            <div className="rate-info">
              <span className="hourly-rate">💰 ₹{searcher.hourlyRate?.toLocaleString('en-IN')}/hour</span>
              <span className="availability">⏰ {searcher.availability}h/week</span>
            </div>
            <div className="card-actions">
              <Link to={`/profile/${searcher.id}`} className="view-profile-link">
                👁️ View Profile
              </Link>
              <button 
                className="hire-button"
                onClick={() => handleHireClick(searcher)}
              >
                💼 Hire Now
              </button>
              <button
                className="delete-button"
                onClick={() => handleDelete(searcher)}
                title={`Delete ${searcher.name}`}
              >
                🗑️
              </button>
            </div>
          </div>
          ))}
          {filteredSearchers.length === 0 && (
            <p className="no-results">No job searchers match your search criteria.</p>
          )}
        </div>
      )}

      {activeTab === 'hires' && (
        <div className="hires-list">
          {hires.length === 0 && <p className="no-results">You haven't hired anyone yet. Start by exploring available talent!</p>}
          {hires.map((h) => (
            <div key={h.id} className="hire-card">
              <img src={h.profilePic || '/default-avatar.png'} alt={h.name} className="hire-profile-pic" />
              <div className="hire-info">
                <div className="hire-name">👤 {h.name}</div>
                <div className="hire-meta">📅 Started: {new Date(h.createdAt).toLocaleString()}</div>
                <div className="hire-meta">⏳ Duration: {h.details.duration} {h.details.durationType}</div>
                <div className="hire-meta">💵 Estimated: ₹{h.estimatedCost}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedJobSeeker && (
        <HireModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedJobSeeker(null);
          }}
          jobSeeker={selectedJobSeeker}
          onConfirm={handleHireConfirm}
        />
      )}
    </div>
    </div>
  );
};

export default Dashboard;