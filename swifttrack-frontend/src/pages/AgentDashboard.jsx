import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import './AgentDashboard.css';

function AgentDashboard() {
  const [shipments, setShipments] = useState([]);
  const [shipmentsLoading, setShipmentsLoading] = useState(true);
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [error, setError] = useState('');
  const [updateForm, setUpdateForm] = useState({ status: '', location: '', remark: '' });
  const [updateSuccess, setUpdateSuccess] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);

  useEffect(() => {
    fetchMyShipments();
  }, []);

  const fetchMyShipments = async () => {
    try {
      const res = await API.get('/shipments/my');
      setShipments(res.data.shipments);
    } catch (err) {
      setError('Failed to load shipments.');
    } finally {
      setShipmentsLoading(false);
    }
  };

  const handleSelectShipment = (shipment) => {
    setSelectedShipment(shipment);
    setUpdateSuccess('');
    setError('');
    setUpdateForm({ status: '', location: '', remark: '' });
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);
    setUpdateSuccess('');
    setError('');
    try {
      await API.put(`/shipments/${selectedShipment._id}/status`, updateForm);
      setUpdateSuccess('Status updated successfully!');
      // Refresh shipments list
      await fetchMyShipments();
      // Update selected shipment with fresh data
      const res = await API.get(`/shipments/track/${selectedShipment.tracking_id}`);
      setSelectedShipment(res.data);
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
        <h1>My Deliveries</h1>
        <p>Click on a shipment to update its status</p>
      </div>

      {error && <div className="agent-error">{error}</div>}
      {updateSuccess && <div className="agent-success">{updateSuccess}</div>}

      <div className="agent-layout">

        {/* Left — Shipments List */}
        <div className="shipments-panel">
          <h2>Assigned Shipments</h2>
          {shipmentsLoading && <p className="loading-text">Loading...</p>}
          {!shipmentsLoading && shipments.length === 0 && (
            <div className="empty-state">📭 No shipments assigned yet.</div>
          )}
          <div className="shipments-list">
            {shipments.map((shipment) => (
              <div
                key={shipment._id}
                className={`shipment-card ${selectedShipment?._id === shipment._id ? 'selected' : ''}`}
                onClick={() => handleSelectShipment(shipment)}
              >
                <div className="shipment-card-top">
                  <span className="tracking-id">{shipment.tracking_id}</span>
                  <span className="status-dot" style={{ backgroundColor: getStatusColor(shipment.current_status) }}></span>
                </div>
                <p className="shipment-route">
                  {shipment.sender.address} → {shipment.receiver.address}
                </p>
                <p className="shipment-status-text" style={{ color: getStatusColor(shipment.current_status) }}>
                  {shipment.current_status}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right — Shipment Detail + Update Form */}
        <div className="detail-panel">
          {!selectedShipment ? (
            <div className="no-selection">
              <p>👈 Select a shipment from the list to update its status</p>
            </div>
          ) : (
            <>
              {/* Shipment Summary */}
              <div className="shipment-summary">
                <div className="summary-top">
                  <span className="tracking">{selectedShipment.tracking_id}</span>
                  <span className="current-status" style={{ color: getStatusColor(selectedShipment.current_status) }}>
                    {selectedShipment.current_status}
                  </span>
                </div>
                <div className="summary-details">
                  <div className="summary-item">
                    <span>📤 From</span>
                    <p>{selectedShipment.sender.name} — {selectedShipment.sender.address}</p>
                  </div>
                  <div className="summary-item">
                    <span>📥 To</span>
                    <p>{selectedShipment.receiver.name} — {selectedShipment.receiver.address}</p>
                  </div>
                  <div className="summary-item">
                    <span>📦 Package</span>
                    <p>{selectedShipment.package.weight}kg — {selectedShipment.package.description || 'No description'}</p>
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

              {/* Timeline */}
              <div className="agent-timeline">
                <h2>Shipment Timeline</h2>
                <div className="timeline-list">
                  {selectedShipment.statusHistory.map((entry, index) => (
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default AgentDashboard;