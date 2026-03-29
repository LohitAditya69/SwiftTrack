import React, { useState } from 'react';
import API from '../api/axios';
import './AgentDashboard.css';

function AgentDashboard() {
  const [shipmentId, setShipmentId] = useState('');
  const [shipment, setShipment] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [updateForm, setUpdateForm] = useState({ status: '', location: '', remark: '' });
  const [updateSuccess, setUpdateSuccess] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);

  const handleFetchShipment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setShipment(null);
    setUpdateSuccess('');
    try {
      const res = await API.get(`/shipments/track/${shipmentId}`);
      setShipment(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Shipment not found.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);
    setUpdateSuccess('');
    setError('');
    try {
      await API.put(`/shipments/${shipment._id}/status`, updateForm);
      setUpdateSuccess('Status updated successfully!');
      // Refresh shipment data
      const res = await API.get(`/shipments/track/${shipmentId}`);
      setShipment(res.data);
      setUpdateForm({ status: '', location: '', remark: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed. Try again.');
    } finally {
      setUpdateLoading(false);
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
    <div className="agent-dashboard">
      <div className="agent-header">
        <h1>Agent Dashboard</h1>
        <p>Search a shipment by tracking ID to update its status</p>
      </div>

      {/* Search Form */}
      <form className="agent-search" onSubmit={handleFetchShipment}>
        <input
          type="text"
          placeholder="Enter tracking ID e.g. SWT-2025-47382"
          value={shipmentId}
          onChange={(e) => setShipmentId(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Searching...' : 'Find Shipment'}
        </button>
      </form>

      {error && <div className="agent-error">{error}</div>}
      {updateSuccess && <div className="agent-success">{updateSuccess}</div>}

      {shipment && (
        <div className="agent-content">

          {/* Shipment Summary */}
          <div className="shipment-summary">
            <div className="summary-top">
              <span className="tracking">{shipment.tracking_id}</span>
              <span className="current-status" style={{ color: getStatusColor(shipment.current_status) }}>
                {shipment.current_status}
              </span>
            </div>
            <div className="summary-details">
              <div className="summary-item">
                <span>📤 From</span>
                <p>{shipment.sender.name} — {shipment.sender.address}</p>
              </div>
              <div className="summary-item">
                <span>📥 To</span>
                <p>{shipment.receiver.name} — {shipment.receiver.address}</p>
              </div>
              <div className="summary-item">
                <span>📦 Package</span>
                <p>{shipment.package.weight}kg — {shipment.package.description || 'No description'}</p>
              </div>
            </div>
          </div>

          {/* Update Status Form */}
          <div className="update-form-container">
            <h2>Update Status</h2>
            <form onSubmit={handleUpdateStatus}>
              <div className="form-group">
                <label>New Status</label>
                <select
                  value={updateForm.status}
                  onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
                  required
                >
                  <option value="">Select a status</option>
                  <option value="Picked Up">Picked Up</option>
                  <option value="In Transit">In Transit</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
              <div className="form-group">
                <label>Current Location</label>
                <input
                  type="text"
                  placeholder="e.g. Chennai Sorting Hub"
                  value={updateForm.location}
                  onChange={(e) => setUpdateForm({ ...updateForm, location: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Remark (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Package collected from sender"
                  value={updateForm.remark}
                  onChange={(e) => setUpdateForm({ ...updateForm, remark: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-update" disabled={updateLoading}>
                {updateLoading ? 'Updating...' : 'Update Status'}
              </button>
            </form>
          </div>

          {/* Status History */}
          <div className="agent-timeline">
            <h2>Shipment Timeline</h2>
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
                    <div className="timeline-time">{new Date(entry.timestamp).toLocaleString()}</div>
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

export default AgentDashboard;