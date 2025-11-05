import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { swapAPI, eventAPI } from '../services/api';

function Marketplace() {
  const [availableSlots, setAvailableSlots] = useState([]);
  const [mySwappableSlots, setMySwappableSlots] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [available, mySlots] = await Promise.all([
        swapAPI.getSwappableSlots(),
        eventAPI.getMySwappableSlots()
      ]);
      setAvailableSlots(available.data);
      setMySwappableSlots(mySlots.data);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleRequestSwap = (slot) => {
    if (mySwappableSlots.length === 0) {
      alert('You need to have at least one swappable slot to request a swap!');
      return;
    }
    setSelectedSlot(slot);
    setShowModal(true);
  };

  const handleConfirmSwap = async (mySlotId) => {
    try {
      await swapAPI.createSwapRequest({ mySlotId, theirSlotId: selectedSlot.id });
      alert('Swap request sent successfully!');
      setShowModal(false);
      loadData();
    } catch (error) {
      alert('Error creating swap request: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Marketplace</h1>
        <button onClick={() => navigate('/dashboard')} style={styles.backButton}>Back to Dashboard</button>
      </div>

      <div style={styles.content}>
        <h2>Available Slots for Swap</h2>
        {availableSlots.length === 0 ? (
          <p style={styles.emptyText}>No slots available for swap right now.</p>
        ) : (
          <div style={styles.slotList}>
            {availableSlots.map(slot => (
              <div key={slot.id} style={styles.slotCard}>
                <h3>{slot.title}</h3>
                <p><strong>Start:</strong> {new Date(slot.startTime).toLocaleString()}</p>
                <p><strong>End:</strong> {new Date(slot.endTime).toLocaleString()}</p>
                <button onClick={() => handleRequestSwap(slot)} style={styles.requestButton}>
                  Request Swap
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h2>Choose Your Slot to Offer</h2>
            <p style={styles.modalText}>Select one of your swappable slots to offer in exchange for:</p>
            <div style={styles.selectedSlot}>
              <strong>{selectedSlot.title}</strong>
              <p>{new Date(selectedSlot.startTime).toLocaleString()}</p>
            </div>
            
            <div style={styles.mySlotsList}>
              {mySwappableSlots.map(slot => (
                <div key={slot.id} style={styles.mySlotCard} onClick={() => handleConfirmSwap(slot.id)}>
                  <h4>{slot.title}</h4>
                  <p>{new Date(slot.startTime).toLocaleString()}</p>
                </div>
              ))}
            </div>
            
            <button onClick={() => setShowModal(false)} style={styles.cancelButton}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#4CAF50', color: 'white', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  backButton: { padding: '0.5rem 1rem', backgroundColor: 'white', color: '#4CAF50', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  content: { padding: '2rem', maxWidth: '1200px', margin: '0 auto' },
  emptyText: { textAlign: 'center', color: '#999', padding: '2rem', backgroundColor: 'white', borderRadius: '8px' },
  slotList: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' },
  slotCard: { backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '8px', padding: '1.5rem' },
  requestButton: { width: '100%', padding: '0.75rem', backgroundColor: '#2196f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginTop: '1rem' },
  modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalContent: { backgroundColor: 'white', padding: '2rem', borderRadius: '8px', width: '90%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto' },
  modalText: { marginBottom: '1rem', color: '#666' },
  selectedSlot: { backgroundColor: '#e3f2fd', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem' },
  mySlotsList: { display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' },
  mySlotCard: { backgroundColor: '#f5f5f5', padding: '1rem', borderRadius: '4px', cursor: 'pointer', border: '2px solid transparent', transition: 'all 0.2s' },
  cancelButton: { width: '100%', padding: '0.75rem', backgroundColor: '#999', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }
};

export default Marketplace;
