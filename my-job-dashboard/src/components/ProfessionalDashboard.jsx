import React, { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import { useToastNotification } from "../hooks/useToastNotification";
import "./ProfessionalDashboard.css";

const ProfessionalDashboard = () => {
  const { success, error: showError, toasts } = useToastNotification();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [stats, setStats] = useState({
    totalEarnings: "₹0",
    activeServices: 0,
    completedJobs: 0,
    rating: 0,
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [newService, setNewService] = useState({ name: "", rate: "", description: "" });
  const [errors, setErrors] = useState({});

  // Load services from API on mount
  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    setLoading(true);
    try {
      const response = await api.getServices();
      if (response && response.services) {
        setServices(response.services);
      } else {
        // Fallback to localStorage if API fails
        const savedServices = JSON.parse(localStorage.getItem("professionalServices") || "[]");
        setServices(savedServices);
      }
    } catch (err) {
      console.error("Failed to load services:", err);
      // Fallback to localStorage
      const savedServices = JSON.parse(localStorage.getItem("professionalServices") || "[]");
      setServices(savedServices);
      showError("Failed to load services. Showing cached data.");
    } finally {
      setLoading(false);
    }
  };

  // Validate form
  const validateForm = useCallback(() => {
    const newErrors = {};
    if (!newService.name?.trim()) {
      newErrors.name = "Service name is required";
    }
    if (!newService.rate || parseFloat(newService.rate) <= 0) {
      newErrors.rate = "Rate must be greater than 0";
    }
    if (!newService.description?.trim()) {
      newErrors.description = "Description is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [newService]);

  // Add service
  const addService = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const response = await api.addService(
        newService.name.trim(),
        parseFloat(newService.rate),
        newService.description.trim()
      );

      if (response && response.service) {
        setServices([...services, response.service]);
        localStorage.setItem("professionalServices", JSON.stringify([...services, response.service]));
        success("Service added successfully!");
        setNewService({ name: "", rate: "", description: "" });
        setErrors({});
        setShowAddModal(false);
      }
    } catch (err) {
      console.error("Failed to add service:", err);
      showError(err.message || "Failed to add service. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete service
  const deleteService = useCallback(async (id) => {
    if (!window.confirm("Delete this service?")) return;
    try {
      await api.deleteService(id);
      const updatedServices = services.filter(s => s.id !== id);
      setServices(updatedServices);
      localStorage.setItem("professionalServices", JSON.stringify(updatedServices));
      success("Service deleted successfully!");
    } catch (err) {
      console.error("Failed to delete service:", err);
      showError("Failed to delete service");
    }
  }, [services, success, showError]);

  // Toggle service status
  const toggleServiceStatus = useCallback((id) => {
    try {
      const updatedServices = services.map(s =>
        s.id === id ? { ...s, status: s.status === "active" ? "inactive" : "active" } : s
      );
      setServices(updatedServices);
      localStorage.setItem("professionalServices", JSON.stringify(updatedServices));
    } catch (err) {
      console.error("Failed to update service status:", err);
    }
  }, [services]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewService(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setNewService({ name: "", rate: "", description: "" });
    setErrors({});
  };

  return (
    <div className="professional-dashboard">
      {/* Header */}
      <div className="prof-header">
        <h2>💼 Professional Dashboard</h2>
        <p>Manage your services, track earnings, and grow your business</p>
      </div>

      {/* Stats */}
      <div className="prof-stats">
        <div className="prof-stat">
          <div className="prof-stat-icon">💰</div>
          <div className="prof-stat-value">{stats.totalEarnings}</div>
          <div className="prof-stat-label">Total Earnings</div>
        </div>
        <div className="prof-stat">
          <div className="prof-stat-icon">💼</div>
          <div className="prof-stat-value">{stats.activeServices}</div>
          <div className="prof-stat-label">Active Services</div>
        </div>
        <div className="prof-stat">
          <div className="prof-stat-icon">✅</div>
          <div className="prof-stat-value">{stats.completedJobs}</div>
          <div className="prof-stat-label">Completed Jobs</div>
        </div>
        <div className="prof-stat">
          <div className="prof-stat-icon">⭐</div>
          <div className="prof-stat-value">{stats.rating}</div>
          <div className="prof-stat-label">Rating</div>
        </div>
      </div>

      {/* Sections */}
      <div className="prof-sections">
        
        {/* Services Section */}
        <div className="prof-section">
          <div className="prof-section-header">
            <h3>📋 My Services</h3>
            <button 
              className="prof-add-btn"
              onClick={() => setShowAddModal(true)}
              disabled={isSubmitting}
            >
              + Add Service
            </button>
          </div>
          
          {loading ? (
            <div style={{ textAlign: "center", padding: "2rem" }}>
              <div className="loading-spinner"></div>
              <p style={{ color: "var(--text-secondary)" }}>Loading services...</p>
            </div>
          ) : services.length === 0 ? (
            <p style={{ color: "var(--text-secondary)", textAlign: "center", padding: "2rem" }}>
              No services added yet. Create your first service!
            </p>
          ) : (
            <div className="services-list">
              {services.map(service => (
                <div key={service.id} className="service-item">
                  <div className="service-info">
                    <div className="service-name">{service.name}</div>
                    <div className="service-meta">
                      <span>₹{parseFloat(service.rate).toLocaleString('en-IN')}/hr</span>
                      <span>•</span>
                      <span>{service.description}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <button
                      className="service-status"
                      style={{
                        background: service.status === "active" 
                          ? "linear-gradient(135deg, #2ECC71, #27AE60)" 
                          : "linear-gradient(135deg, #95A5A6, #7F8C8D)",
                        color: "white",
                        padding: "4px 12px",
                        borderRadius: "20px",
                        fontSize: "0.8rem",
                        fontWeight: "600",
                        border: "none",
                        cursor: "pointer"
                      }}
                      onClick={() => toggleServiceStatus(service.id)}
                    >
                      {service.status === "active" ? "Active" : "Inactive"}
                    </button>
                    <button
                      onClick={() => deleteService(service.id)}
                      style={{
                        background: "transparent",
                        border: "1px solid #E74C3C",
                        color: "#E74C3C",
                        padding: "4px 8px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "0.8rem"
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Interactions Section */}
        <div className="prof-section">
          <h3>📞 Recent Interactions</h3>
          <div className="interactions-list">
            <div className="interaction-item">
              <div className="interaction-client">Client: ABC Tech Solutions</div>
              <div className="interaction-message">Negotiating project scope and timeline</div>
              <div className="interaction-time">2 hours ago</div>
            </div>
            <div className="interaction-item">
              <div className="interaction-client">Client: XYZ Startup</div>
              <div className="interaction-message">Project delivered successfully</div>
              <div className="interaction-time">1 day ago</div>
            </div>
            <div className="interaction-item">
              <div className="interaction-client">Client: Global Enterprises</div>
              <div className="interaction-message">New service inquiry received</div>
              <div className="interaction-time">3 days ago</div>
            </div>
          </div>
          <button className="prof-section-btn">📧 View All Messages</button>
        </div>

        {/* Quick Actions */}
        <div className="prof-section">
          <h3>⚡ Quick Actions</h3>
          <button className="prof-section-btn">📊 View Analytics</button>
          <button className="prof-section-btn">⏰ Schedule Availability</button>
          <button className="prof-section-btn">💬 Send Updates to Clients</button>
          <button className="prof-section-btn">🎯 Edit Profile</button>
        </div>

      </div>

      {/* Add Service Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Service</h2>
              <button 
                className="close-button"
                onClick={handleCloseModal}
                type="button"
              >
                ✕
              </button>
            </div>

            {successMessage && (
              <div style={{
                padding: "12px",
                background: "rgba(46, 204, 113, 0.1)",
                color: "#2ECC71",
                borderRadius: "6px",
                marginBottom: "16px",
                fontSize: "0.9rem"
              }}>
                ✓ {successMessage}
              </div>
            )}

            <form onSubmit={addService} className="hire-form">
              <div className="form-group">
                <label htmlFor="name">Service Name *</label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="e.g., Web Development"
                  value={newService.name}
                  onChange={handleInputChange}
                  required
                />
                {errors.name && (
                  <span style={{ color: "var(--error-color)", fontSize: "0.85rem" }}>
                    {errors.name}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="rate">Hourly Rate (₹) *</label>
                <input
                  id="rate"
                  type="number"
                  name="rate"
                  placeholder="e.g., 3000"
                  value={newService.rate}
                  onChange={handleInputChange}
                  min="1"
                  required
                />
                {errors.rate && (
                  <span style={{ color: "var(--error-color)", fontSize: "0.85rem" }}>
                    {errors.rate}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  placeholder="Describe your service in detail..."
                  value={newService.description}
                  onChange={handleInputChange}
                  rows="4"
                  required
                  style={{
                    padding: "var(--spacing-md)",
                    border: "2px solid var(--border-color)",
                    borderRadius: "var(--radius-md)",
                    fontFamily: "inherit",
                    resize: "vertical",
                    transition: "all var(--transition-base)"
                  }}
                />
                {errors.description && (
                  <span style={{ color: "var(--error-color)", fontSize: "0.85rem" }}>
                    {errors.description}
                  </span>
                )}
              </div>

              {errors.submit && (
                <div style={{
                  padding: "var(--spacing-md)",
                  background: "rgba(255, 71, 87, 0.1)",
                  color: "var(--error-color)",
                  borderRadius: "var(--radius-md)",
                  fontSize: "0.9rem"
                }}>
                  {errors.submit}
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={handleCloseModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="confirm-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Adding..." : "Add Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfessionalDashboard;
