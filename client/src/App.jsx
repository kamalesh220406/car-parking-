import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './components/Sidebar.jsx';
import StatCards from './components/StatCards.jsx';
import ParkingGrid from './components/ParkingGrid.jsx';
import EntryForm from './components/EntryForm.jsx';
import ExitForm from './components/ExitForm.jsx';
import HistoryTable from './components/HistoryTable.jsx';
import Analytics from './components/Analytics.jsx';
import SlotManagement from './components/SlotManagement.jsx';
import Reservations from './components/Reservations.jsx';

export default function App() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  const fetchSlots = async () => {
    try {
      const res = await axios.get('/api/slots');
      setSlots(res.data);
    } catch (err) {
      console.error('Error fetching parking slots:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();

    // Auto-refresh the grid every 10 seconds on Dashboard
    const interval = setInterval(() => {
      fetchSlots();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  // Also refresh slots when changing page view
  useEffect(() => {
    fetchSlots();
  }, [location.pathname]);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={
              <>
                <div className="page-header">
                  <h2>Mall Parking Live Dashboard</h2>
                  <p>Real-time MySQL slot occupancy visualizer</p>
                </div>
                <StatCards slots={slots} />
                <ParkingGrid slots={slots} />
              </>
            }
          />
          <Route
            path="/entry"
            element={
              <>
                <div className="page-header">
                  <h2>Vehicle Entry Registration</h2>
                  <p>Automated slot allocation system logged to MySQL</p>
                </div>
                <EntryForm onEntrySuccess={fetchSlots} />
              </>
            }
          />
          <Route
            path="/exit"
            element={
              <>
                <div className="page-header">
                  <h2>Vehicle Exit & Billing</h2>
                  <p>Release occupied slots and generate MySQL billing records</p>
                </div>
                <ExitForm onExitSuccess={fetchSlots} />
              </>
            }
          />
          <Route
            path="/history"
            element={
              <>
                <div className="page-header">
                  <h2>Parking Transaction History</h2>
                  <p>Audit log of all parked and exited vehicles from MySQL</p>
                </div>
                <HistoryTable />
              </>
            }
          />
          <Route
            path="/analytics"
            element={
              <>
                <div className="page-header">
                  <h2>Revenue & Zone Analytics</h2>
                  <p>Financial earnings, parking checkouts, and zone occupancy rates</p>
                </div>
                <Analytics />
              </>
            }
          />
          <Route
            path="/slots-manage"
            element={
              <>
                <div className="page-header">
                  <h2>Slot Management & Maintenance</h2>
                  <p>Control individual slot availability and maintenance statuses</p>
                </div>
                <SlotManagement onUpdate={fetchSlots} />
              </>
            }
          />
          <Route
            path="/reservations"
            element={
              <>
                <div className="page-header">
                  <h2>VIP Pre-Booking Suite</h2>
                  <p>Pre-reserve slots for VIP guests with automated pass codes</p>
                </div>
                <Reservations />
              </>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
