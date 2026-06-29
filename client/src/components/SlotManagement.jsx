import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Settings, Wrench, CheckCircle, Car, Search } from 'lucide-react';

export default function SlotManagement({ onUpdate }) {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchSlots = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/slots');
      setSlots(res.data);
    } catch (err) {
      console.error('Failed to fetch slots:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, []);

  const toggleMaintenance = async (slot) => {
    const newStatus = slot.status === 'maintenance' ? 'free' : 'maintenance';
    try {
      await axios.put(`/api/slots/${slot.id}/maintenance`, { status: newStatus });
      fetchSlots();
      if (onUpdate) onUpdate();
    } catch (err) {
      console.error('Failed to toggle maintenance mode:', err);
    }
  };

  const filteredSlots = slots.filter((slot) => {
    const matchesSearch = slot.slot_number.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || slot.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="table-container" style={{ padding: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Settings size={26} color="#2563eb" />
          <div>
            <h3 style={{ fontFamily: 'Outfit', fontSize: '1.25rem', margin: 0 }}>
              Mall Parking Slot Controls
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Toggle out-of-service maintenance status for individual slots
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <input
            type="text"
            className="search-input"
            placeholder="Filter slot (e.g. A1)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.9rem', outline: 'none' }}
          >
            <option value="all">All Statuses</option>
            <option value="free">Free Only</option>
            <option value="occupied">Occupied Only</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
        {loading ? (
          <p style={{ color: '#64748b' }}>Loading slot inventory...</p>
        ) : (
          filteredSlots.map((slot) => (
            <div
              key={slot.id}
              style={{
                background: slot.status === 'free' ? '#f0fdf4' : slot.status === 'occupied' ? '#fef2f2' : '#fff7ed',
                border: `1px solid ${slot.status === 'free' ? '#bbf7d0' : slot.status === 'occupied' ? '#fecaca' : '#fed7aa'}`,
                borderRadius: '12px',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                gap: '0.75rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: 'Outfit', fontSize: '1.25rem', fontWeight: 700 }}>
                  Slot {slot.slot_number}
                </span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', padding: '2px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.8)' }}>
                  {slot.status}
                </span>
              </div>

              {slot.status === 'occupied' ? (
                <div style={{ fontSize: '0.85rem', color: '#dc2626', fontWeight: 600 }}>
                  🚗 {slot.vehicle_number}
                </div>
              ) : slot.status === 'maintenance' ? (
                <div style={{ fontSize: '0.85rem', color: '#c2410c', fontWeight: 600 }}>
                  🔧 Out of Service
                </div>
              ) : (
                <div style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 600 }}>
                  ✅ Available
                </div>
              )}

              {slot.status !== 'occupied' && (
                <button
                  onClick={() => toggleMaintenance(slot)}
                  style={{
                    padding: '0.5rem',
                    borderRadius: '6px',
                    border: 'none',
                    background: slot.status === 'maintenance' ? '#22c55e' : '#ea580c',
                    color: '#fff',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem'
                  }}
                >
                  {slot.status === 'maintenance' ? <CheckCircle size={14} /> : <Wrench size={14} />}
                  {slot.status === 'maintenance' ? 'Set Available' : 'Set Maintenance'}
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
