import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IndianRupee, Car, CheckCircle2, TrendingUp, BarChart } from 'lucide-react';

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/analytics');
      setAnalytics(res.data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading || !analytics) {
    return <div style={{ padding: '2rem', color: '#64748b' }}>Loading revenue analytics...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Metric Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}>
            <IndianRupee size={26} />
          </div>
          <div className="stat-info">
            <h4>Total Revenue Collected</h4>
            <div className="stat-value" style={{ color: '#16a34a' }}>
              ₹{analytics.total_revenue}
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <CheckCircle2 size={26} />
          </div>
          <div className="stat-info">
            <h4>Completed Checkouts</h4>
            <div className="stat-value">{analytics.total_exited}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef2f2', color: '#ef4444' }}>
            <Car size={26} />
          </div>
          <div className="stat-info">
            <h4>Currently Parked</h4>
            <div className="stat-value">{analytics.active_count}</div>
          </div>
        </div>
      </div>

      {/* Row Breakdown Section */}
      <div className="lot-container">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <TrendingUp size={24} color="#2563eb" />
          <h3 style={{ fontFamily: 'Outfit', fontSize: '1.25rem', margin: 0 }}>
            Parking Zone Occupancy Breakdown
          </h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
          {analytics.row_breakdown.map((row) => {
            const occPercentage = Math.round((row.occupied_slots / row.total_slots) * 100);
            return (
              <div
                key={row.row_letter}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1.25rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontFamily: 'Outfit', fontSize: '1.1rem', fontWeight: 700 }}>
                    ROW {row.row_letter}
                  </span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>
                    {row.occupied_slots} / {row.total_slots} Slots
                  </span>
                </div>

                <div style={{ width: '100%', background: '#e2e8f0', height: '10px', borderRadius: '5px', overflow: 'hidden', marginBottom: '0.5rem' }}>
                  <div
                    style={{
                      width: `${occPercentage}%`,
                      background: occPercentage > 80 ? '#ef4444' : occPercentage > 40 ? '#3b82f6' : '#22c55e',
                      height: '100%',
                      transition: 'width 0.3s ease'
                    }}
                  />
                </div>
                <div style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 600, textAlign: 'right' }}>
                  {occPercentage}% Occupied
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
