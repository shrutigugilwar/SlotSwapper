import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventAPI } from '../services/api';

function Dashboard() {
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: '', startTime: '', endTime: '', status: 'BUSY' });
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const response = await eventAPI.getMyEvents();
      setEvents(response.data);
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      await eventAPI.createEvent(newEvent);
      setNewEvent({ title: '', startTime: '', endTime: '', status: 'BUSY' });
      setShowModal(false);
      loadEvents();
    } catch (error) {
      alert('Error creating event: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleStatusChange = async (eventId, newStatus) => {
    try {
      await eventAPI.updateEventStatus(eventId, newStatus);
      loadEvents();
    } catch (error) {
      alert('Error updating status');
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await eventAPI.deleteEvent(eventId);
        loadEvents();
      } catch (error) {
        alert('Error deleting event');
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Welcome, {user?.name}!</h1>
        <div style={styles.nav}>
          <button onClick={() => navigate('/marketplace')} style={styles.navButton}>Marketplace</button>
          <button onClick={() => navigate('/requests')} style={styles.navButton}>Requests</button>
          <button onClick={handleLogout} style={styles.logoutButton}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2>My Events</h2>
            <button onClick={() => setShowModal(true)} style={styles.addButton}>+ Add Event</button>
          </div>
          
          {events.length === 0 ? (
            <p style={styles.emptyText}>No events yet. Create one to get started!</p>
          ) : (
            <div style={styles.eventList}>
              {events.map(event => (
                <div key={event.id} style={styles.eventCard}>
                  <h3>{event.title}</h3>
                  <p><strong>Start:</strong> {new Date(event.startTime).toLocaleString()}</p>
                  <p><strong>End:</strong> {new Date(event.endTime).toLocaleString()}</p>
                  <p><strong>Status:</strong> <span style={getStatusStyle(event.status)}>{event.status}</span></p>
                  
                  <div style={styles.buttonGroup}>
                    {event.status === 'BUSY' && (
                      <button onClick={() => handleStatusChange(event.id, 'SWAPPABLE')} style={styles.swapButton}>
                        Make Swappable
                      </button>
                    )}
                    {event.status === 'SWAPPABLE' && (
                      <button onClick={() => handleStatusChange(event.id, 'BUSY')} style={styles.busyButton}>
                        Mark as Busy
                      </button>
                    )}
                    {event.status !== 'SWAP_PENDING' && (
                      <button onClick={() => handleDeleteEvent(event.id)} style={styles.deleteButton}>
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h2>Create New Event</h2>
            <form onSubmit={handleCreateEvent}>
              <div style={styles.formGroup}>
                <label>Title</label>
                <input
                  type="text"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                  required
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label>Start Time</label>
                <input
                  type="datetime-local"
                  value={newEvent.startTime}
                  onChange={(e) => setNewEvent({...newEvent, startTime: e.target.value})}
                  required
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label>End Time</label>
                <input
                  type="datetime-local"
                  value={newEvent.endTime}
                  onChange={(e) => setNewEvent({...newEvent, endTime: e.target.value})}
                  required
                  style={styles.input}
                />
              </div>
              <div style={styles.modalButtons}>
                <button type="submit" style={styles.submitButton}>Create</button>
                <button type="button" onClick={() => setShowModal(false)} style={styles.cancelButton}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const getStatusStyle = (status) => {
  const colors = { BUSY: '#ff9800', SWAPPABLE: '#4caf50', SWAP_PENDING: '#2196f3' };
  return { color: colors[status], fontWeight: 'bold' };
};

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#4CAF50', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  nav: { display: 'flex', gap: '1rem' },
  navButton: { padding: '0.5rem 1rem', backgroundColor: 'white', color: '#4CAF50', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  logoutButton: { padding: '0.5rem 1rem', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  content: { padding: '2rem', maxWidth: '1200px', margin: '0 auto' },
  section: { backgroundColor: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  addButton: { padding: '0.75rem 1.5rem', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem' },
  emptyText: { textAlign: 'center', color: '#999', padding: '2rem' },
  eventList: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' },
  eventCard: { border: '1px solid #ddd', borderRadius: '8px', padding: '1rem', backgroundColor: '#fafafa' },
  buttonGroup: { display: 'flex', gap: '0.5rem', marginTop: '1rem' },
  swapButton: { padding: '0.5rem 1rem', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem' },
  busyButton: { padding: '0.5rem 1rem', backgroundColor: '#ff9800', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem' },
  deleteButton: { padding: '0.5rem 1rem', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem' },
  modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalContent: { backgroundColor: 'white', padding: '2rem', borderRadius: '8px', width: '90%', maxWidth: '500px' },
  formGroup: { marginBottom: '1rem' },
  input: { width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' },
  modalButtons: { display: 'flex', gap: '1rem', marginTop: '1.5rem' },
  submitButton: { flex: 1, padding: '0.75rem', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  cancelButton: { flex: 1, padding: '0.75rem', backgroundColor: '#999', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }
};

export default Dashboard;
