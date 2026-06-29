import React, { useState } from 'react';
import axios from 'axios';
import { LogIn, CheckCircle2, AlertCircle, Car, User } from 'lucide-react';

export default function EntryForm({ onEntrySuccess }) {
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [driverName, setDriverName] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null); // { type: 'success' | 'error', message: '' }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vehicleNumber.trim()) return;

    setLoading(true);
    setAlert(null);

    try {
      const res = await axios.post('/api/entry', {
        vehicle_number: vehicleNumber,
        driver_name: driverName
      });

      setAlert({
        type: 'success',
        message: res.data.message || `Car ${vehicleNumber.toUpperCase()} assigned to Slot ${res.data.slot_number}`
      });

      setVehicleNumber('');
      setDriverName('');

      if (onEntrySuccess) {
        onEntrySuccess();
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to process car entry';
      setAlert({
        type: 'error',
        message: errorMsg
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <div className="form-container">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'inline-flex', background: '#eff6ff', color: '#2563eb', padding: '12px', borderRadius: '14px', marginBottom: '0.75rem' }}>
            <LogIn size={28} />
          </div>
          <h3 style={{ fontFamily: 'Outfit', fontSize: '1.5rem', color: '#0f172a' }}>Vehicle Check-In</h3>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Automatically assigns the first available free slot</p>
        </div>

        {alert && (
          <div className={`alert alert-${alert.type}`}>
            {alert.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
            <div>{alert.message}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Vehicle Number (Required)</label>
            <div style={{ position: 'relative' }}>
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
          </div>

          <div className="form-group">
            <label>Driver Name (Optional)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Rahul Sharma"
              value={driverName}
              onChange={(e) => setDriverName(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Assigning Slot...' : 'Allocate Slot & Park'}
          </button>
        </form>
      </div>
    </div>
  );
}
