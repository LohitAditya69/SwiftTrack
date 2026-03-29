import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import './CustomerDashboard.css';

function CustomerDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    sender: { name: '', phone: '', address: '' },
    receiver: { name: '', phone: '', address: '' },
    package: { weight: '', dimensions: '', description: '' }
  });
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Fetch orders on page load
  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await API.get('/orders/my');
      setOrders(res.data.orders);
    } catch (err) {
      if (err.response?.status !== 404) {
        setError('Failed to load orders.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const handleBookShipment = async (e) => {
    e.preventDefault();
    setBookingLoading(true);
    setBookingSuccess(null);
    try {
      const res = await API.post('/shipments', formData);
      setBookingSuccess(res.data);
      setShowForm(false);
      setFormData({
        sender: { name: '', phone: '', address: '' },
        receiver: { name: '', phone: '', address: '' },
        package: { weight: '', dimensions: '', description: '' }
      });
      fetchOrders();
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Try again.');
    } finally {
      setBookingLoading(false);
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
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>My Dashboard</h1>
        <button className="btn-book" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Book Shipment'}
        </button>
      </div>

      {/* Booking Success Message */}
      {bookingSuccess && (
        <div className="success-banner">
          <p>✅ Shipment booked successfully!</p>
          <p>Tracking ID: <strong>{bookingSuccess.tracking_id}</strong></p>
          <p>Order ID: <strong>{bookingSuccess.order_id}</strong></p>
          <p>Shipping Cost: <strong>₹{bookingSuccess.shipping_cost}</strong></p>
        </div>
      )}

      {/* Booking Form */}
      {showForm && (
        <div className="booking-form-container">
          <h2>Book a New Shipment</h2>
          <form onSubmit={handleBookShipment}>
            <div className="form-section">
              <h3>📤 Sender Details</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Name</label>
                  <input type="text" placeholder="Sender name" value={formData.sender.name}
                    onChange={(e) => handleChange('sender', 'name', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input type="text" placeholder="Phone number" value={formData.sender.phone}
                    onChange={(e) => handleChange('sender', 'phone', e.target.value)} required />
                </div>
              </div>
              <div className="form-group">
                <label>Address</label>
                <input type="text" placeholder="Full address" value={formData.sender.address}
                  onChange={(e) => handleChange('sender', 'address', e.target.value)} required />
              </div>
            </div>

            <div className="form-section">
              <h3>📥 Receiver Details</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Name</label>
                  <input type="text" placeholder="Receiver name" value={formData.receiver.name}
                    onChange={(e) => handleChange('receiver', 'name', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input type="text" placeholder="Phone number" value={formData.receiver.phone}
                    onChange={(e) => handleChange('receiver', 'phone', e.target.value)} required />
                </div>
              </div>
              <div className="form-group">
                <label>Address</label>
                <input type="text" placeholder="Full address" value={formData.receiver.address}
                  onChange={(e) => handleChange('receiver', 'address', e.target.value)} required />
              </div>
            </div>

            <div className="form-section">
              <h3>📦 Package Details</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Weight (kg)</label>
                  <input type="number" placeholder="e.g. 2" value={formData.package.weight}
                    onChange={(e) => handleChange('package', 'weight', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Dimensions (optional)</label>
                  <input type="text" placeholder="e.g. 30x20x10" value={formData.package.dimensions}
                    onChange={(e) => handleChange('package', 'dimensions', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label>Description (optional)</label>
                <input type="text" placeholder="e.g. Electronics" value={formData.package.description}
                  onChange={(e) => handleChange('package', 'description', e.target.value)} />
              </div>
            </div>

            <button type="submit" className="btn-submit" disabled={bookingLoading}>
              {bookingLoading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </form>
        </div>
      )}

      {/* Orders List */}
      <div className="orders-section">
        <h2>My Orders</h2>
        {loading && <p className="loading-text">Loading orders...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && orders.length === 0 && (
          <div className="empty-state">
            <p>📭 No orders yet. Book your first shipment!</p>
          </div>
        )}
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-card" key={order._id}>
              <div className="order-header">
                <span className="order-id">{order.order_id}</span>
                <span className={`payment-badge ${order.payment_status.toLowerCase()}`}>
                  {order.payment_status}
                </span>
              </div>
              <p className="order-cost">Total: ₹{order.total_cost}</p>
              <div className="shipments-list">
                {order.shipments.map((shipment) => (
                  <div className="shipment-item" key={shipment._id}>
                    <div className="shipment-top">
                      <span className="tracking-id">{shipment.tracking_id}</span>
                      <span className="shipment-status" style={{ color: getStatusColor(shipment.current_status) }}>
                        {shipment.current_status}
                      </span>
                    </div>
                    <p className="shipment-route">
                      {shipment.sender.address} → {shipment.receiver.address}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CustomerDashboard;