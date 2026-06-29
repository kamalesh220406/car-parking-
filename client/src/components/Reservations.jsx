import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Crown, CheckCircle2, AlertCircle, Calendar } from 'lucide-react';

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [vipName, setVipName] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [slotNumber, setSlotNumber] = useState('A1');
  const [reservationDate, setReservationDate] = useState('');
  const [alert, setAlert] = useState(null);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/reservations');
      setReservations(res.data);
    } catch (err) {
      console.error('Failed to fetch reservations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vipName || !vehicleNumber || !slotNumber || !reservationDate) return;

    try {
      const res = await axios.post('/api/reservations', {
        vip_name: vipName,
        vehicle_number: vehicleNumber,
        slot_number: slotNumber,
        reservation_date: reservationDate
      });

      setAlert({
        type: 'success',
        message: `${res.data.message} Pass Code: ${res.data.pass_code}`
      });

      setVipName('');
      setVehicleNumber('');
      fetchReservations();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.error || 'Failed to create reservation'
      });
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
      {/* Pre-Booking Form */}
      <div className="form-container" style={{ width: '100%', maxWidth: 'none' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'inline-flex', background: '#fef3c7', color: '#d97706', padding: '12px', borderRadius: '14px', marginBottom: '0.75rem' }}>
            <Crown size={28} />
          </div>
          <h3 style={{ fontFamily: 'Outfit', fontSize: '1.5rem', color: '#0f172a' }}>VIP Slot Pre-Booking</h3>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Reserve dedicated slots in advance with VIP entry passes</p>
        </div>

        {alert && (
          <div className={`alert alert-${alert.type}`}>
            {alert.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
            <div>{alert.message}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>VIP Visitor Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. CEO Office / Mr. Rajesh"
              value={vipName}
              onChange={(e) => setVipName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Vehicle Number</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. KA-05-MH-9999"
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value)}
              required
              style={{ textTransform: 'uppercase', fontWeight: 600 }}
            />
          </div>

          <div className="form-group">
            <label>Preferred Reserved Slot</label>
            <select
              className="form-input"
              value={slotNumber}
              onChange={(e) => setSlotNumber(e.target.value)}
            >
              {['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'VIP-01', 'VIP-02'].map((s) => (
                <option key={s} value={s}>Slot {s}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Expected Arrival Date & Time</label>
            <input
              type="datetime-local"
              className="form-input"
              value={reservationDate}
              onChange={(e) => setReservationDate(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-submit" style={{ background: '#d97706' }}>
            Confirm VIP Pre-Booking
          </button>
        </form>
      </div>

      {/* Reserved List */}
      <div className="table-container" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <Calendar size={24} color="#d97706" />
          <h3 style={{ fontFamily: 'Outfit', fontSize: '1.25rem', margin: 0 }}>
            Active VIP Reservations
          </h3>
        </div>

        {loading ? (
          <p style={{ color: '#64748b' }}>Loading reservations...</p>
        ) : reservations.length === 0 ? (
          <p style={{ color: '#64748b' }}>No active VIP reservations logged.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {reservations.map((res) => (
              <div
                key={res.id}
                style={{
                  background: '#fffbeb',
                  border: '1px solid #fef3c7',
                  borderRadius: '12px',
                  padding: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, color: '#92400e', fontSize: '1.05rem' }}>
                    {res.vip_name} (Slot {res.slot_number})
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#b45309' }}>
                    🚗 {res.vehicle_number} | 🕒 {new Date(res.reservation_date).toLocaleString()}
                  </div>
                </div>
                <div style={{ background: '#f59e0b', color: '#fff', padding: '4px 10px', borderRadius: '6px', fontWeight: 700, fontSize: '0.85rem' }}>
                  {res.pass_code}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
