import React from 'react';
import { Layers, Car, CheckCircle2 } from 'lucide-react';

export default function StatCards({ slots = [] }) {
  const total = slots.length;
  const occupied = slots.filter((s) => s.status === 'occupied').length;
  const free = slots.filter((s) => s.status === 'free').length;

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-icon total">
          <Layers size={26} />
        </div>
        <div className="stat-info">
          <h4>Total Slots</h4>
          <div className="stat-value">{total}</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon occupied">
          <Car size={26} />
        </div>
        <div className="stat-info">
          <h4>Occupied</h4>
          <div className="stat-value">{occupied}</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon free">
          <CheckCircle2 size={26} />
        </div>
        <div className="stat-info">
          <h4>Free Slots</h4>
          <div className="stat-value">{free}</div>
        </div>
      </div>
    </div>
  );
}
