import React, { useState } from 'react';
import API from '../api/axios';
import './Track.css';

function Track() {
  const [trackingId, setTrackingId] = useState('');
  const [shipment, setShipment] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setShipment(null);
    try {
      const res = await API.get(`/shipments/track/${trackingId}`);
      setShipment(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Shipment not found. Check your tracking ID.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Order Placed': '#38bdf8',
      'Picked Up': '#a78bfa',
      'In Transit': '#fb923c',
      'Out for Delivery': '#facc15',
      'Delivered': '#4ade80',
      'Failed': '#f87171'
    };
    return colors[status] || '#94a3b8';
  };

  return (
    <div className="track-page">
      <div className="track-header">
        <h1>Track Your Package</h1>
        <p>Enter your tracking ID to see real-time updates</p>
      </div>

      {/* Search Form */}
      <form className="track-form" onSubmit={handleTrack}>
        <input
          type="text"
          placeholder="Enter tracking ID e.g. SWT-2025-47382"
          value={trackingId}
          onChange={(e) => setTrackingId(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Searching...' : 'Track'}
        </button>
      </form>

      {/* Error */}
      {error && <div className="track-error">{error}</div>}

      {/* Results */}
      {shipment && (
        <div className="track-result">

          {/* Status Banner */}
          <div className="status-banner" style={{ borderColor: getStatusColor(shipment.current_status) }}>
            <span className="status-label">Current Status</span>
            <span className="status-value" style={{ color: getStatusColor(shipment.current_status) }}>
              {shipment.current_status}
            </span>
          </div>

          {/* Shipment Info */}
          <div className="track-info-grid">
            <div className="info-card">
              <h3>📦 Package Details</h3>
              <p><span>Tracking ID:</span> {shipment.tracking_id}</p>
              <p><span>Weight:</span> {shipment.package.weight} kg</p>
              <p><span>Description:</span> {shipment.package.description || 'N/A'}</p>
              <p><span>Shipping Cost:</span> ₹{shipment.shipping_cost}</p>
            </div>
            <div className="info-card">
              <h3>📤 Sender</h3>
              <p><span>Name:</span> {shipment.sender.name}</p>
              <p><span>Phone:</span> {shipment.sender.phone}</p>
              <p><span>Address:</span> {shipment.sender.address}</p>
            </div>
            <div className="info-card">
              <h3>📥 Receiver</h3>
              <p><span>Name:</span> {shipment.receiver.name}</p>
              <p><span>Phone:</span> {shipment.receiver.phone}</p>
              <p><span>Address:</span> {shipment.receiver.address}</p>
            </div>
            {shipment.assignedAgent && (
              <div className="info-card">
                <h3>🚴 Assigned Agent</h3>
                <p><span>Name:</span> {shipment.assignedAgent.name}</p>
                <p><span>Phone:</span> {shipment.assignedAgent.phone}</p>
              </div>
            )}
          </div>

          {/* Status History Timeline */}
          <div className="timeline">
            <h3>Shipment Timeline</h3>
            <div className="timeline-list">
              {shipment.statusHistory.map((entry, index) => (
                <div className="timeline-item" key={index}>
                  <div className="timeline-dot" style={{ backgroundColor: getStatusColor(entry.status) }}></div>
                  <div className="timeline-content">
                    <div className="timeline-status" style={{ color: getStatusColor(entry.status) }}>
                      {entry.status}
                    </div>
                    <div className="timeline-location">📍 {entry.location}</div>
                    {entry.remark && <div className="timeline-remark">"{entry.remark}"</div>}
                    <div className="timeline-time">
                      {new Date(entry.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

export default Track;