import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, History, RefreshCw } from 'lucide-react';

export default function HistoryTable() {
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/history');
      setHistory(res.data);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filteredHistory = history.filter((item) =>
    item.vehicle_number.toLowerCase().includes(search.toLowerCase()) ||
    (item.driver_name && item.driver_name.toLowerCase().includes(search.toLowerCase())) ||
    item.slot_number.toLowerCase().includes(search.toLowerCase())
  );

  const calculateDuration = (entryStr, exitStr) => {
    if (!exitStr) return 'Active';
    const diffMs = new Date(exitStr) - new Date(entryStr);
    const mins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
    if (mins < 60) return `${mins} mins`;
    return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  };

  return (
    <div className="table-container">
      <div className="table-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <History size={22} color="#2563eb" />
          <h3 style={{ fontFamily: 'Outfit', fontSize: '1.25rem', margin: 0 }}>
            Complete Parking Audit Log
          </h3>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              className="search-input"
              placeholder="Search vehicle, driver or slot..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            onClick={fetchHistory}
            style={{
              padding: '0.6rem 0.8rem',
              background: '#f1f5f9',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontWeight: 600,
              color: '#475569'
            }}
            title="Refresh History"
          >
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Vehicle Number</th>
              <th>Driver Name</th>
              <th>Slot</th>
              <th>Entry Time</th>
              <th>Exit Time</th>
              <th>Duration</th>
              <th>Fee</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                  Loading parking records...
                </td>
              </tr>
            ) : filteredHistory.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                  No parking records match your query.
                </td>
              </tr>
            ) : (
              filteredHistory.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{item.vehicle_number}</td>
                  <td>{item.driver_name || '-'}</td>
                  <td style={{ fontWeight: 700, color: '#2563eb' }}>{item.slot_number}</td>
                  <td>{new Date(item.entry_time).toLocaleString()}</td>
                  <td>{item.exit_time ? new Date(item.exit_time).toLocaleString() : '-'}</td>
                  <td>{calculateDuration(item.entry_time, item.exit_time)}</td>
                  <td style={{ fontWeight: 700, color: item.fee ? '#16a34a' : '#64748b' }}>
                    {item.fee ? `₹${item.fee}` : '-'}
                  </td>
                  <td>
                    <span className={`badge badge-${item.status}`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
