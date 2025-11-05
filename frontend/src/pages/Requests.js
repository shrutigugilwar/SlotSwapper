import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { swapAPI } from '../services/api';

function Requests() {
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const [incoming, outgoing] = await Promise.all([
        swapAPI.getIncomingRequests(),
        swapAPI.getOutgoingRequests()
      ]);
      setIncomingRequests(incoming.data);
      setOutgoingRequests(outgoing.data);
    } catch (error) {
      console.error('Error loading requests:', error);
    }
  };

  const handleRespond = async (requestId, accepted) => {
    try {
      await swapAPI.respondToSwapRequest(requestId, accepted);
      alert(accepted ? 'Swap accepted!' : 'Swap rejected!');
      loadRequests();
    } catch (error) {
      alert('Error responding to request: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>My Swap Requests</h1>
        <button onClick={() => navigate('/dashboard')} style={styles.backButton}>Back to Dashboard</button>
      </div>

      <div style={styles.content}>
        <div style={styles.section}>
          <h2>Incoming Requests</h2>
          {incomingRequests.length === 0 ? (
            <p style={styles.emptyText}>No incoming requests.</p>
          ) : (
            <div style={styles.requestList}>
              {incomingRequests.map(request => (
                <div key={request.id} style={styles.requestCard}>
                  <div style={styles.requestInfo}>
                    <h3>Swap Request from {request.requester.name}</h3>
                    <div style={styles.swapDetails}>
                      <div style={styles.slotBox}>
                        <h4>They Offer:</h4>
                        <p><strong>{request.requesterEvent.title}</strong></p>
                        <p>{new Date(request.requesterEvent.startTime).toLocaleString()}</p>
                        <p>to {new Date(request.requesterEvent.endTime).toLocaleString()}</p>
                      </div>
                      <div style={styles.arrow}>⇄</div>
                      <div style={styles.slotBox}>
                        <h4>For Your:</h4>
                        <p><strong>{request.requestedEvent.title}</strong></p>
                        <p>{new Date(request.requestedEvent.startTime).toLocaleString()}</p>
                        <p>to {new Date(request.requestedEvent.endTime).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                  <div style={styles.buttonGroup}>
                    <button onClick={() => handleRespond(request.id, true)} style={styles.acceptButton}>
                      Accept
                    </button>
                    <button onClick={() => handleRespond(request.id, false)} style={styles.rejectButton}>
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={styles.section}>
          <h2>Outgoing Requests</h2>
          {outgoingRequests.length === 0 ? (
            <p style={styles.emptyText}>No outgoing requests.</p>
          ) : (
            <div style={styles.requestList}>
              {outgoingRequests.map(request => (
                <div key={request.id} style={styles.requestCard}>
                  <div style={styles.requestInfo}>
                    <h3>Request to {request.requestedFrom.name}</h3>
                    <div style={styles.swapDetails}>
                      <div style={styles.slotBox}>
                        <h4>You Offer:</h4>
                        <p><strong>{request.requesterEvent.title}</strong></p>
                        <p>{new Date(request.requesterEvent.startTime).toLocaleString()}</p>
                        <p>to {new Date(request.requesterEvent.endTime).toLocaleString()}</p>
                      </div>
                      <div style={styles.arrow}>⇄</div>
                      <div style={styles.slotBox}>
                        <h4>For Their:</h4>
                        <p><strong>{request.requestedEvent.title}</strong></p>
                        <p>{new Date(request.requestedEvent.startTime).toLocaleString()}</p>
                        <p>to {new Date(request.requestedEvent.endTime).toLocaleString()}</p>
                      </div>
                    </div>
                    <p style={styles.pendingText}>Status: <strong>Pending...</strong></p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#4CAF50', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  backButton: { padding: '0.5rem 1rem', backgroundColor: 'white', color: '#4CAF50', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  content: { padding: '2rem', maxWidth: '1200px', margin: '0 auto' },
  section: { backgroundColor: 'white', padding: '2rem', borderRadius: '8px', marginBottom: '2rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
  emptyText: { textAlign: 'center', color: '#999', padding: '2rem' },
  requestList: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  requestCard: { border: '1px solid #ddd', borderRadius: '8px', padding: '1.5rem', backgroundColor: '#fafafa' },
  requestInfo: { marginBottom: '1rem' },
  swapDetails: { display: 'flex', alignItems: 'center', gap: '1rem', margin: '1rem 0', flexWrap: 'wrap' },
  slotBox: { flex: 1, minWidth: '200px', backgroundColor: '#e3f2fd', padding: '1rem', borderRadius: '4px' },
  arrow: { fontSize: '2rem', fontWeight: 'bold', color: '#2196f3' },
  buttonGroup: { display: 'flex', gap: '1rem' },
  acceptButton: { flex: 1, padding: '0.75rem', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem' },
  rejectButton: { flex: 1, padding: '0.75rem', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem' },
  pendingText: { marginTop: '1rem', color: '#ff9800', fontSize: '1.1rem' }
};

export default Requests;
