import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useToastNotification } from '../hooks/useToastNotification';
import './SupportDashboard.css';

const SupportDashboard = () => {
  const { success, error: showError, warning } = useToastNotification();
  
  const [tickets, setTickets] = useState([]);

  const [stats, setStats] = useState({
    openTickets: 12,
    inProgress: 5,
    resolvedToday: 8,
    avgResponse: '2m'
  });

  const [messages, setMessages] = useState([
    { id: 1, from: 'John Doe', text: 'Can\'t login to my account', time: '5 min ago', isUser: true },
    { id: 2, from: 'Support Agent', text: 'Have you tried resetting your password?', time: '2 min ago', isUser: false }
  ]);

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    loadSupportData();
  }, []);

  const loadSupportData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.getAllTickets();
      setTickets(response.tickets || []);
      success('Support tickets loaded');
    } catch (err) {
      showError('Failed to load tickets. Showing cached data.');
      const savedTickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
      if (savedTickets.length === 0) {
        // Set default mock data if no cache
        setTickets([
          { id: 1, title: 'Payment issue', user: 'John Doe', priority: 'high', status: 'open', createdAt: '2025-11-30T10:00:00' },
          { id: 2, title: 'Account help', user: 'Jane Smith', priority: 'medium', status: 'open', createdAt: '2025-11-30T09:30:00' },
          { id: 3, title: 'Service dispute', user: 'Mike Johnson', priority: 'high', status: 'in-progress', createdAt: '2025-11-30T08:00:00' }
        ]);
      } else {
        setTickets(savedTickets);
      }
    } finally {
      setIsLoading(false);
    }
  }, [success, showError]);

  const handleResolveTicket = useCallback(async (ticketId) => {
    try {
      await api.resolveTicket(ticketId);
      setTickets(prev => prev.map(t =>
        t.id === ticketId ? { ...t, status: 'resolved' } : t
      ));
      success('Ticket resolved successfully!');
    } catch (err) {
      showError(err.message || 'Failed to resolve ticket');
    }
  }, [success, showError]);

  const handleSendMessage = useCallback(async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      if (selectedTicket) {
        await api.addMessage(selectedTicket.id, newMessage);
      }
      const message = {
        id: Date.now(),
        from: 'Support Agent',
        text: newMessage,
        time: 'now',
        isUser: false
      };
      setMessages(prev => [...prev, message]);
      setNewMessage('');
      success('Message sent!');
    } catch (err) {
      showError(err.message || 'Failed to send message');
    }
  }, [newMessage, selectedTicket, success, showError]);

  const handleActionClick = useCallback((action) => {
    console.log(`Support action: ${action}`);
    warning(`${action} - Coming soon!`);
  }, [warning]);

  const statsList = [
    { label: 'Open Tickets', value: stats.openTickets, icon: '🎫' },
    { label: 'In Progress', value: stats.inProgress, icon: '⏳' },
    { label: 'Resolved Today', value: stats.resolvedToday, icon: '✅' },
    { label: 'Avg Response', value: stats.avgResponse, icon: '⚡' }
  ];

  return (
    <div className="support-dashboard">
      <div className="support-header">
        <h2>🎧 Customer Support Dashboard</h2>
        <p>Manage inquiries, resolve issues, and ensure smooth experience</p>
      </div>

      {/* Stats */}
      <div className="support-stats">
        {statsList.map((stat, idx) => (
          <div key={idx} className="support-stat">
            <div className="support-stat-icon">{stat.icon}</div>
            <div className="support-stat-content">
              <div className="support-stat-value">{stat.value}</div>
              <div className="support-stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {successMessage && (
        <div style={{
          padding: '12px 16px',
          background: 'rgba(46, 204, 113, 0.1)',
          color: '#2ECC71',
          borderRadius: '6px',
          marginBottom: '20px',
          fontWeight: '600'
        }}>
          ✓ {successMessage}
        </div>
      )}

      <div className="support-sections">
        
        {/* Active Tickets */}
        <div className="support-section">
          <h3>🎫 Active Support Tickets</h3>
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div className="loading-spinner"></div>
              <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading tickets...</p>
            </div>
          ) : tickets.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              No active tickets
            </div>
          ) : (
            <div className="tickets-list">
              {tickets.map(ticket => (
                <div 
                  key={ticket.id} 
                  className={`ticket-item priority-${ticket.priority}`}
                  style={{
                    cursor: 'pointer',
                    border: selectedTicket?.id === ticket.id ? '2px solid var(--primary-color)' : ''
                  }}
                  onClick={() => setSelectedTicket(ticket)}
                >
                  <div className="ticket-header">
                    <div className="ticket-title">{ticket.title}</div>
                    <span className={`ticket-status ${ticket.status}`}>
                      {ticket.status}
                    </span>
                  </div>
                  <div className="ticket-user">👤 {ticket.user}</div>
                  <div className="ticket-actions">
                    <button 
                      className="ticket-btn view"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTicket(ticket);
                      }}
                    >
                      View
                    </button>
                    <button 
                      className="ticket-btn respond"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTicket(ticket);
                      }}
                    >
                      Respond
                    </button>
                    <button 
                      className="ticket-btn resolve"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleResolveTicket(ticket.id);
                      }}
                    >
                      Resolve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Message Thread */}
        {selectedTicket && (
          <div className="support-section">
            <h3>💬 Ticket #{selectedTicket.id} - {selectedTicket.title}</h3>
            <div className="messages-list" style={{ maxHeight: '400px', minHeight: '300px' }}>
              {messages.map(msg => (
                <div 
                  key={msg.id} 
                  className="message-item"
                  style={{
                    marginLeft: msg.isUser ? 'auto' : '0',
                    marginRight: msg.isUser ? '0' : 'auto',
                    maxWidth: '70%',
                    background: msg.isUser ? 'var(--primary-light)' : 'var(--background-light)',
                    color: msg.isUser ? 'white' : 'var(--text-primary)'
                  }}
                >
                  <div className="message-from" style={{ fontWeight: '600' }}>{msg.from}</div>
                  <div className="message-text">{msg.text}</div>
                  <div className="message-time" style={{ fontSize: '0.75rem', opacity: 0.7 }}>{msg.time}</div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendMessage} style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your response..."
                rows="3"
                style={{
                  flex: 1,
                  padding: '10px',
                  border: '2px solid var(--border-color)',
                  borderRadius: '6px',
                  fontFamily: 'inherit',
                  resize: 'vertical'
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '10px 16px',
                  background: 'var(--primary-color)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  alignSelf: 'flex-end'
                }}
              >
                Send
              </button>
            </form>
          </div>
        )}

        {/* Quick Actions */}
        <div className="support-section">
          <h3>📞 Quick Actions</h3>
          <button 
            className="support-action-btn"
            onClick={() => handleActionClick('Send Mass Email')}
          >
            📧 Send Mass Email
          </button>
          <button 
            className="support-action-btn"
            onClick={() => handleActionClick('Create FAQ')}
          >
            📋 Create FAQ
          </button>
          <button 
            className="support-action-btn"
            onClick={() => handleActionClick('View Reports')}
          >
            📊 View Reports
          </button>
          <button 
            className="support-action-btn"
            onClick={() => handleActionClick('Send Notification')}
          >
            🔔 Send Notification
          </button>
        </div>

      </div>
    </div>
  );
};

export default SupportDashboard;
