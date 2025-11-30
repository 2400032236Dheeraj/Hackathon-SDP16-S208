import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobSearchers } from '../data/mockData';
import './ProfileDetails.css';

const ProfileDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const searcher = jobSearchers.find(s => s.id === parseInt(id));

  if (!searcher) {
    return (
      <div className="profile-container">
        <div className="profile-wrapper">
          <button className="profile-back-button" onClick={() => navigate('/')}>
            ← Back to Dashboard
          </button>
          <div className="profile-section">
            <h2>User Not Found</h2>
            <p>We couldn't find the profile you're looking for.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-wrapper">
        <button className="profile-back-button" onClick={() => navigate(-1)}>
          ← Back
        </button>

        <div className="profile-header">
          <div className="profile-avatar-section">
            <img
              src={searcher.profilePic || '/default-avatar.png'}
              alt={searcher.name}
              className="profile-avatar"
            />
          </div>

          <div className="profile-info">
            <h1 className="profile-name">{searcher.name}</h1>
            <p className="profile-email">📧 {searcher.email || 'contact@example.com'}</p>

            <div className="profile-stats">
              <div className="stat-box">
                <div className="stat-value">₹{searcher.hourlyRate?.toLocaleString('en-IN')}</div>
                <div className="stat-label">Hourly Rate</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">{searcher.availability}h</div>
                <div className="stat-label">Hours/Week</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">{searcher.skills?.length}</div>
                <div className="stat-label">Skills</div>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-content">
          <div className="profile-section">
            <h2>💼 Portfolio Summary</h2>
            <p className="portfolio-text">
              {searcher.portfolioSummary}
            </p>
          </div>

          <div className="profile-section">
            <h2>🛠️ Skills & Expertise</h2>
            <div className="skills-container">
              {searcher.skills?.map((skill, index) => (
                <div key={index} className="skill-badge">
                  {skill}
                </div>
              ))}
            </div>
          </div>

          <div className="profile-section">
            <h2>📋 Employment Details</h2>
            <div className="profile-details-grid">
              <div className="detail-item">
                <div className="detail-label">Status</div>
                <div className="detail-value">Available</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Availability</div>
                <div className="detail-value">{searcher.availability}h/week</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Rate</div>
                <div className="detail-value">₹{searcher.hourlyRate}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Experience Level</div>
                <div className="detail-value">Professional</div>
              </div>
            </div>
          </div>

          <div className="profile-actions">
            <button className="hire-button" onClick={() => navigate('/')}>
              🎯 Hire Now
            </button>
            <button className="contact-button">
              💬 Send Message
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileDetails;