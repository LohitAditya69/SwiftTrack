import React, { useState } from 'react';
import API from '../api/axios';
import './AdminDashboard.css';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('hub');

  // Hub creation state
  const [hubForm, setHubForm] = useState({
    hub_code: '', name: '', city: '', address: '', capacity: '', contactPhone: ''
  });
  const [hubSuccess, setHubSuccess] = useState('');
  const [hubError, setHubError] = useState('');
  const [hubLoading, setHubLoading] = useState(false);

  // Assign agent state
  const [assignForm, setAssignForm] = useState({
    shipmentId: '', agentId: '', hubId: ''
  });
  const [assignSuccess, setAssignSuccess] = useState('');
  const [assignError, setAssignError] = useState('');
  const [assignLoading, setAssignLoading] = useState(false);

  const handleCreateHub = async (e) => {
    e.preventDefault();
    setHubLoading(true);
    setHubSuccess('');
    setHubError('');
    try {
      const res = await API.post('/admin/hubs', hubForm);
      setHubSuccess(`✅ Hub "${res.data.hub.name}" created successfully!`);
      setHubForm({ hub_code: '', name: '', city: '', address: '', capacity: '', contactPhone: '' });
    } catch (err) {
      setHubError(err.response?.data?.message || 'Failed to create hub.');
    } finally {
      setHubLoading(false);
    }
  };

  const handleAssignAgent = async (e) => {
    e.preventDefault();
    setAssignLoading(true);
    setAssignSuccess('');
    setAssignError('');
    try {
      const res = await API.put(`/admin/shipments/${assignForm.shipmentId}/assign`, {
        agentId: assignForm.agentId,
        hubId: assignForm.hubId || undefined
      });
      setAssignSuccess(`✅ Agent "${res.data.assignedAgent}" assigned to ${res.data.tracking_id}`);
      setAssignForm({ shipmentId: '', agentId: '', hubId: '' });
    } catch (err) {
      setAssignError(err.response?.data?.message || 'Assignment failed.');
    } finally {
      setAssignLoading(false);
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Panel</h1>
        <p>Manage hubs and assign agents to shipments</p>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`tab ${activeTab === 'hub' ? 'active' : ''}`}
          onClick={() => setActiveTab('hub')}
        >
          🏭 Create Hub
        </button>
        <button
          className={`tab ${activeTab === 'assign' ? 'active' : ''}`}
          onClick={() => setActiveTab('assign')}
        >
          🚴 Assign Agent
        </button>
      </div>

      {/* Create Hub Tab */}
      {activeTab === 'hub' && (
        <div className="admin-card">
          <h2>Create a Logistic Hub</h2>

          {hubSuccess && <div className="admin-success">{hubSuccess}</div>}
          {hubError && <div className="admin-error">{hubError}</div>}

          <form onSubmit={handleCreateHub}>
            <div className="form-row">
              <div className="form-group">
                <label>Hub Code</label>
                <input type="text" placeholder="e.g. HUB-CHN-01"
                  value={hubForm.hub_code}
                  onChange={(e) => setHubForm({ ...hubForm, hub_code: e.target.value })}
                  required />
              </div>
              <div className="form-group">
                <label>Hub Name</label>
                <input type="text" placeholder="e.g. Chennai Central Hub"
                  value={hubForm.name}
                  onChange={(e) => setHubForm({ ...hubForm, name: e.target.value })}
                  required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input type="text" placeholder="e.g. Chennai"
                  value={hubForm.city}
                  onChange={(e) => setHubForm({ ...hubForm, city: e.target.value })}
                  required />
              </div>
              <div className="form-group">
                <label>Contact Phone</label>
                <input type="text" placeholder="e.g. 9000000099"
                  value={hubForm.contactPhone}
                  onChange={(e) => setHubForm({ ...hubForm, contactPhone: e.target.value })}
                  required />
              </div>
            </div>
            <div className="form-group">
              <label>Address</label>
              <input type="text" placeholder="Full address"
                value={hubForm.address}
                onChange={(e) => setHubForm({ ...hubForm, address: e.target.value })}
                required />
            </div>
            <div className="form-group">
              <label>Capacity (number of packages)</label>
              <input type="number" placeholder="e.g. 500"
                value={hubForm.capacity}
                onChange={(e) => setHubForm({ ...hubForm, capacity: e.target.value })}
                required />
            </div>
            <button type="submit" className="btn-admin" disabled={hubLoading}>
              {hubLoading ? 'Creating...' : 'Create Hub'}
            </button>
          </form>
        </div>
      )}

      {/* Assign Agent Tab */}
      {activeTab === 'assign' && (
        <div className="admin-card">
          <h2>Assign Agent to Shipment</h2>

          {assignSuccess && <div className="admin-success">{assignSuccess}</div>}
          {assignError && <div className="admin-error">{assignError}</div>}

          <form onSubmit={handleAssignAgent}>
            <div className="form-group">
              <label>Shipment MongoDB ID</label>
              <input type="text" placeholder="Paste the shipment's _id here"
                value={assignForm.shipmentId}
                onChange={(e) => setAssignForm({ ...assignForm, shipmentId: e.target.value })}
                required />
            </div>
            <div className="form-group">
              <label>Agent MongoDB ID</label>
              <input type="text" placeholder="Paste the agent's _id here"
                value={assignForm.agentId}
                onChange={(e) => setAssignForm({ ...assignForm, agentId: e.target.value })}
                required />
            </div>
            <div className="form-group">
              <label>Hub MongoDB ID (optional)</label>
              <input type="text" placeholder="Paste the hub's _id here (optional)"
                value={assignForm.hubId}
                onChange={(e) => setAssignForm({ ...assignForm, hubId: e.target.value })}
              />
            </div>
            <button type="submit" className="btn-admin" disabled={assignLoading}>
              {assignLoading ? 'Assigning...' : 'Assign Agent'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;