import React, { useState } from 'react';
import { Car, X, Clock, User, Hash } from 'lucide-react';

export default function ParkingGrid({ slots = [] }) {
  const [selectedSlot, setSelectedSlot] = useState(null);

  // Group slots by row letter (A, B, C, D, E)
  const rows = ['A', 'B', 'C', 'D', 'E'];
  
  const getSlotsForRow = (rowLetter) => {
    return slots.filter((s) => s.slot_number.startsWith(rowLetter));
  };

  const calculateParkedDuration = (entryTimeStr) => {
    if (!entryTimeStr) return 'N/A';
    const entry = new Date(entryTimeStr);
    const now = new Date();
    const diffMs = now - entry;
    const mins = Math.max(0, Math.floor(diffMs / (1000 * 60)));
    if (mins < 60) return `${mins} mins`;
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${remMins}m`;
  };

  const handleSlotClick = (slot) => {
    if (slot.status === 'occupied') {
      setSelectedSlot(slot);
    }
  };

  return (
    <div className="lot-container">
      <div className="lot-header">
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: 'Outfit' }}>
            Live Parking Lot Map
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Click on any occupied slot (Red) to view vehicle details
          </p>
        </div>
        <div className="lot-legend">
          <div className="legend-item">
            <span className="dot free"></span> Free
          </div>
          <div className="legend-item">
            <span className="dot occupied"></span> Occupied
          </div>
        </div>
      </div>

      <div className="grid-rows">
        {rows.map((rowLetter) => (
          <div key={rowLetter} className="row-lane">
            <div className="row-label">
              <span>ROW {rowLetter}</span>
            </div>
            <div className="row-slots">
              {getSlotsForRow(rowLetter).map((slot) => (
                <div
                  key={slot.id}
                  className={`slot-box ${slot.status}`}
                  onClick={() => handleSlotClick(slot)}
                  title={
                    slot.status === 'occupied'
                      ? `Occupied by ${slot.vehicle_number}`
                      : 'Free Slot'
                  }
                >
                  <span className="slot-number">{slot.slot_number}</span>
                  {slot.status === 'occupied' ? (
                    <Car size={16} style={{ marginTop: '2px' }} />
                  ) : null}
                  <span className="slot-status-tag">{slot.status}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Occupied Vehicle Detail Modal */}
      {selectedSlot && (
        <div className="modal-overlay" onClick={() => setSelectedSlot(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedSlot(null)}>
              <X size={20} />
            </button>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{ background: '#fef2f2', color: '#ef4444', padding: '10px', borderRadius: '10px' }}>
                <Car size={24} />
              </div>
              <div>
                <h3 style={{ fontFamily: 'Outfit', fontSize: '1.25rem', margin: 0 }}>
                  Slot {selectedSlot.slot_number}
                </h3>
                <span style={{ fontSize: '0.75rem', background: '#fee2e2', color: '#dc2626', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                  OCCUPIED
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                <Hash size={18} color="#64748b" />
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>VEHICLE NUMBER</div>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>{selectedSlot.vehicle_number}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                <User size={18} color="#64748b" />
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>DRIVER NAME</div>
                  <div style={{ fontWeight: 600, color: '#0f172a' }}>{selectedSlot.driver_name || 'Not Provided'}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                <Clock size={18} color="#64748b" />
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>ENTRY TIME</div>
                  <div style={{ fontWeight: 500, color: '#0f172a' }}>
                    {new Date(selectedSlot.entry_time).toLocaleString()}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Clock size={18} color="#2563eb" />
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>PARKED DURATION</div>
                  <div style={{ fontWeight: 700, color: '#2563eb' }}>
                    {calculateParkedDuration(selectedSlot.entry_time)}
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedSlot(null)}
              style={{
                marginTop: '1.5rem',
                width: '100%',
                padding: '0.75rem',
                background: '#f1f5f9',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 600,
                color: '#475569',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
