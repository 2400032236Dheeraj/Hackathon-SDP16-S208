import React, { useState, useCallback, useMemo } from 'react';
import './HireModal.css';

const HireModal = ({ isOpen, onClose, jobSeeker = {}, onConfirm = () => {} }) => {
  const [hireDetails, setHireDetails] = useState({
    duration: '',
    durationType: 'hours',
    startDate: '',
    description: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Validate form
  const validateForm = useCallback(() => {
    const newErrors = {};
    if (!hireDetails.duration || parseInt(hireDetails.duration) <= 0) {
      newErrors.duration = 'Please enter a valid duration';
    }
    if (!hireDetails.startDate) {
      newErrors.startDate = 'Start date is required';
    }
    if (!hireDetails.description.trim()) {
      newErrors.description = 'Job description is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [hireDetails]);

  // Calculate estimated cost
  const estimatedCost = useMemo(() => {
    const rate = parseFloat(jobSeeker?.hourlyRate || 0);
    let hours = parseInt(hireDetails.duration) || 0;
    
    switch (hireDetails.durationType) {
      case 'days':
        hours *= 8;
        break;
      case 'weeks':
        hours *= 40;
        break;
      case 'months':
        hours *= 160;
        break;
    }
    
    return (rate * hours).toFixed(2);
  }, [hireDetails.duration, hireDetails.durationType, jobSeeker?.hourlyRate]);

  // Handle input change
  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setHireDetails(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }, [errors]);

  // Handle submit
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const hireRecord = {
        id: Date.now(),
        jobSeekerId: jobSeeker.id,
        name: jobSeeker.name,
        profilePic: jobSeeker.profilePic || null,
        details: { ...hireDetails },
        estimatedCost: parseFloat(estimatedCost),
        createdAt: new Date().toISOString()
      };

      const existing = JSON.parse(localStorage.getItem('hires') || '[]');
      existing.push(hireRecord);
      localStorage.setItem('hires', JSON.stringify(existing));

      if (typeof onConfirm === 'function') {
        onConfirm(hireRecord);
      }

      setSuccessMessage('Hired successfully!');
      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (err) {
      console.error('Failed to save hire:', err);
      setErrors({ submit: 'Failed to complete hire. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  }, [hireDetails, jobSeeker, estimatedCost, onConfirm, validateForm]);

  // Handle close
  const handleClose = useCallback(() => {
    setHireDetails({
      duration: '',
      durationType: 'hours',
      startDate: '',
      description: ''
    });
    setErrors({});
    setSuccessMessage('');
    onClose();
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="modal-header">
          <h2>Send Hire Request</h2>
          <button 
            className="close-button" 
            onClick={handleClose}
            aria-label="Close modal"
            type="button"
          >
            ✕
          </button>
        </div>

        {/* Job Seeker Info */}
        {jobSeeker?.id && (
          <div className="job-seeker-info">
            <img 
              src={jobSeeker?.profilePic || 'https://via.placeholder.com/90'} 
              alt={jobSeeker?.name}
              className="modal-profile-pic"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/90';
              }}
            />
            <div className="info-details">
              <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.1rem' }}>
                {jobSeeker?.name || 'N/A'}
              </h3>
              <p className="rate">
                ₹{parseFloat(jobSeeker?.hourlyRate || 0).toLocaleString('en-IN')}/hour
              </p>
              <p className="availability">
                Available: {jobSeeker?.availability || 0}h/week
              </p>
            </div>
          </div>
        )}

        {/* Success Message */}
        {successMessage && (
          <div style={{
            padding: '12px 16px',
            background: 'rgba(46, 204, 113, 0.1)',
            color: '#2ECC71',
            borderRadius: '6px',
            marginBottom: '16px',
            fontWeight: '600',
            textAlign: 'center'
          }}>
            ✓ {successMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="hire-form">
          
          {/* Duration */}
          <div className="form-group">
            <label htmlFor="duration">Duration *</label>
            <div className="duration-inputs">
              <input
                id="duration"
                type="number"
                name="duration"
                value={hireDetails.duration}
                onChange={handleInputChange}
                placeholder="Enter duration"
                min="1"
                required
                aria-label="Duration"
              />
              <select
                name="durationType"
                value={hireDetails.durationType}
                onChange={handleInputChange}
                aria-label="Duration unit"
              >
                <option value="hours">Hours</option>
                <option value="days">Days</option>
                <option value="weeks">Weeks</option>
                <option value="months">Months</option>
              </select>
            </div>
            {errors.duration && (
              <span style={{ color: 'var(--danger-color)', fontSize: '0.85rem' }}>
                {errors.duration}
              </span>
            )}
          </div>

          {/* Start Date */}
          <div className="form-group">
            <label htmlFor="startDate">Start Date *</label>
            <input
              id="startDate"
              type="date"
              name="startDate"
              value={hireDetails.startDate}
              onChange={handleInputChange}
              min={new Date().toISOString().split('T')[0]}
              required
              aria-label="Start date"
            />
            {errors.startDate && (
              <span style={{ color: 'var(--danger-color)', fontSize: '0.85rem' }}>
                {errors.startDate}
              </span>
            )}
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="description">Job Description *</label>
            <textarea
              id="description"
              name="description"
              value={hireDetails.description}
              onChange={handleInputChange}
              placeholder="Describe the job requirements, deliverables, and expectations..."
              rows="4"
              required
              aria-label="Job description"
              style={{
                padding: 'var(--spacing-md)',
                border: '2px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                fontSize: '1rem',
                fontFamily: 'inherit',
                resize: 'vertical',
                transition: 'all var(--transition-base)',
                backgroundColor: 'var(--background-white)',
                color: 'var(--text-primary)'
              }}
            />
            {errors.description && (
              <span style={{ color: 'var(--danger-color)', fontSize: '0.85rem' }}>
                {errors.description}
              </span>
            )}
          </div>

          {/* Estimated Cost */}
          <div className="estimated-cost">
            Estimated Cost: ₹{parseFloat(estimatedCost).toLocaleString('en-IN')}
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <div style={{
              padding: 'var(--spacing-md)',
              background: 'rgba(255, 71, 87, 0.1)',
              color: 'var(--danger-color)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.9rem'
            }}>
              ⚠️ {errors.submit}
            </div>
          )}

          {/* Actions */}
          <div className="modal-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="confirm-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HireModal;