import React, { useState } from 'react';
import axios from 'axios';
import { LogOut, AlertCircle, Receipt, Clock, Car } from 'lucide-react';

export default function ExitForm({ onExitSuccess }) {
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vehicleNumber.trim()) return;

    setLoading(true);
    setError(null);
    setReceipt(null);

    try {
      const res = await axios.post('/api/exit', {
        vehicle_number: vehicleNumber
      });

      setReceipt(res.data);
      setVehicleNumber('');

      if (onExitSuccess) {
        onExitSuccess();
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to process car exit';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <div className="form-container">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'inline-flex', background: '#fef2f2', color: '#ef4444', padding: '12px', borderRadius: '14px', marginBottom: '0.75rem' }}>
            <LogOut size={28} />
          </div>
          <h3 style={{ fontFamily: 'Outfit', fontSize: '1.5rem', color: '#0f172a' }}>Vehicle Check-Out</h3>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Releases the occupied slot and computes parking fee</p>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={20} />
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Vehicle Number</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. KA-01-HH-1234"
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value)}
              required
              style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}
            />
          </div>

          <button type="submit" className="btn-submit" style={{ background: '#ef4444' }} disabled={loading}>
            {loading ? 'Processing Exit...' : 'Calculate Fee & Checkout'}
          </button>
        </form>

        {/* Exit Receipt Card */}
        {receipt && (
          <div className="receipt-card">
            <div className="receipt-header">
              <div style={{ display: 'inline-flex', color: '#16a34a', marginBottom: '4px' }}>
                <Receipt size={24} />
              </div>
              <h3>Parking Exit Receipt</h3>
              <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Payment Summary</p>
            </div>

            <div className="receipt-row">
              <span style={{ color: '#64748b' }}>Vehicle Number:</span>
              <span style={{ fontWeight: 700 }}>{receipt.vehicle_number}</span>
            </div>

            <div className="receipt-row">
              <span style={{ color: '#64748b' }}>Allocated Slot:</span>
              <span style={{ fontWeight: 700, color: '#2563eb' }}>{receipt.slot_number}</span>
            </div>

            <div className="receipt-row">
              <span style={{ color: '#64748b' }}>Entry Time:</span>
              <span>{new Date(receipt.entry_time).toLocaleTimeString()}</span>
            </div>

            <div className="receipt-row">
              <span style={{ color: '#64748b' }}>Exit Time:</span>
              <span>{new Date(receipt.exit_time).toLocaleTimeString()}</span>
            </div>

            <div className="receipt-row">
              <span style={{ color: '#64748b' }}>Parked Duration:</span>
              <span style={{ fontWeight: 600 }}>{receipt.duration}</span>
            </div>

            <div className="receipt-row total">
              <span>Total Fee Due:</span>
              <span className="fee-badge">₹{receipt.fee}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
