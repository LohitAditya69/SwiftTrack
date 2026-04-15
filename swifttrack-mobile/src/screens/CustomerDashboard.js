import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API from '../api/axios';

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

export default function CustomerDashboard({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [name, setName] = useState('');
  const [formData, setFormData] = useState({
    sender: { name: '', phone: '', address: '' },
    receiver: { name: '', phone: '', address: '' },
    package: { weight: '', dimensions: '', description: '' }
  });

  useEffect(() => {
    loadName();
    fetchOrders();
  }, []);

  const loadName = async () => {
    const storedName = await AsyncStorage.getItem('name');
    setName(storedName || '');
  };

  const fetchOrders = async () => {
    try {
      const res = await API.get('/orders/my');
      setOrders(res.data.orders);
    } catch (err) {
      if (err.response?.status !== 404) {
        Alert.alert('Error', 'Failed to load orders.');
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

  const handleBookShipment = async () => {
    if (!formData.sender.name || !formData.sender.phone || !formData.sender.address ||
      !formData.receiver.name || !formData.receiver.phone || !formData.receiver.address ||
      !formData.package.weight) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }
    setBookingLoading(true);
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
      Alert.alert('Error', err.response?.data?.message || 'Booking failed.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.clear();
    navigation.replace('Home');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hi, {name} 👋</Text>
          <Text style={styles.subGreeting}>Manage your shipments</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Booking Success */}
      {bookingSuccess && (
        <View style={styles.successBanner}>
          <Text style={styles.successText}>✅ Shipment booked successfully!</Text>
          <Text style={styles.successDetail}>Tracking ID: <Text style={styles.successHighlight}>{bookingSuccess.tracking_id}</Text></Text>
          <Text style={styles.successDetail}>Order ID: <Text style={styles.successHighlight}>{bookingSuccess.order_id}</Text></Text>
          <Text style={styles.successDetail}>Shipping Cost: <Text style={styles.successHighlight}>₹{bookingSuccess.shipping_cost}</Text></Text>
        </View>
      )}

      {/* Book Shipment Button */}
      <TouchableOpacity
        style={[styles.bookBtn, showForm && styles.bookBtnCancel]}
        onPress={() => setShowForm(!showForm)}
      >
        <Text style={styles.bookBtnText}>{showForm ? '✕ Cancel' : '+ Book Shipment'}</Text>
      </TouchableOpacity>

      {/* Booking Form */}
      {showForm && (
        <View style={styles.formContainer}>
          <Text style={styles.formSectionTitle}>📤 Sender Details</Text>
          <TextInput style={styles.input} placeholder="Sender name" placeholderTextColor="#475569"
            value={formData.sender.name} onChangeText={(v) => handleChange('sender', 'name', v)} />
          <TextInput style={styles.input} placeholder="Sender phone" placeholderTextColor="#475569"
            value={formData.sender.phone} onChangeText={(v) => handleChange('sender', 'phone', v)} keyboardType="phone-pad" />
          <TextInput style={styles.input} placeholder="Sender address" placeholderTextColor="#475569"
            value={formData.sender.address} onChangeText={(v) => handleChange('sender', 'address', v)} />

          <Text style={styles.formSectionTitle}>📥 Receiver Details</Text>
          <TextInput style={styles.input} placeholder="Receiver name" placeholderTextColor="#475569"
            value={formData.receiver.name} onChangeText={(v) => handleChange('receiver', 'name', v)} />
          <TextInput style={styles.input} placeholder="Receiver phone" placeholderTextColor="#475569"
            value={formData.receiver.phone} onChangeText={(v) => handleChange('receiver', 'phone', v)} keyboardType="phone-pad" />
          <TextInput style={styles.input} placeholder="Receiver address" placeholderTextColor="#475569"
            value={formData.receiver.address} onChangeText={(v) => handleChange('receiver', 'address', v)} />

          <Text style={styles.formSectionTitle}>📦 Package Details</Text>
          <TextInput style={styles.input} placeholder="Weight (kg)" placeholderTextColor="#475569"
            value={formData.package.weight} onChangeText={(v) => handleChange('package', 'weight', v)} keyboardType="numeric" />
          <TextInput style={styles.input} placeholder="Dimensions (optional)" placeholderTextColor="#475569"
            value={formData.package.dimensions} onChangeText={(v) => handleChange('package', 'dimensions', v)} />
          <TextInput style={styles.input} placeholder="Description (optional)" placeholderTextColor="#475569"
            value={formData.package.description} onChangeText={(v) => handleChange('package', 'description', v)} />

          <TouchableOpacity
            style={[styles.submitBtn, bookingLoading && styles.btnDisabled]}
            onPress={handleBookShipment}
            disabled={bookingLoading}
          >
            <Text style={styles.submitBtnText}>{bookingLoading ? 'Booking...' : 'Confirm Booking'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Orders */}
      <Text style={styles.sectionTitle}>My Orders</Text>
      {loading && <ActivityIndicator color="#38bdf8" size="large" />}
      {!loading && orders.length === 0 && (
        <Text style={styles.emptyText}>📭 No orders yet. Book your first shipment!</Text>
      )}
      {orders.map((order) => (
        <View style={styles.orderCard} key={order._id}>
          <View style={styles.orderHeader}>
            <Text style={styles.orderId}>{order.order_id}</Text>
            <Text style={[styles.paymentBadge,
              order.payment_status === 'Paid' ? styles.badgePaid :
              order.payment_status === 'Refunded' ? styles.badgeRefunded : styles.badgePending
            ]}>
              {order.payment_status}
            </Text>
          </View>
          <Text style={styles.orderCost}>Total: ₹{order.total_cost}</Text>
          {order.shipments.map((shipment) => (
            <View style={styles.shipmentItem} key={shipment._id}>
              <View style={styles.shipmentTop}>
                <Text style={styles.trackingId}>{shipment.tracking_id}</Text>
                <Text style={[styles.shipmentStatus, { color: getStatusColor(shipment.current_status) }]}>
                  {shipment.current_status}
                </Text>
              </View>
              <Text style={styles.shipmentRoute}>
                {shipment.sender.address} → {shipment.receiver.address}
              </Text>
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#0f172a',
    padding: 20
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: '#f1f5f9'
  },
  subGreeting: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 2
  },
  logoutBtn: {
    backgroundColor: '#ef4444',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8
  },
  logoutText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13
  },
  successBanner: {
    backgroundColor: '#14532d',
    borderWidth: 1,
    borderColor: '#4ade80',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16
  },
  successText: {
    color: '#86efac',
    fontWeight: '700',
    marginBottom: 6
  },
  successDetail: {
    color: '#86efac',
    fontSize: 13,
    marginBottom: 3
  },
  successHighlight: {
    color: '#4ade80',
    fontWeight: '700'
  },
  bookBtn: {
    backgroundColor: '#38bdf8',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16
  },
  bookBtnCancel: {
    backgroundColor: '#334155'
  },
  bookBtnText: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 15
  },
  formContainer: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20
  },
  formSectionTitle: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 8
  },
  input: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    padding: 12,
    color: '#f1f5f9',
    fontSize: 14,
    marginBottom: 10
  },
  submitBtn: {
    backgroundColor: '#38bdf8',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8
  },
  btnDisabled: {
    opacity: 0.6
  },
  submitBtnText: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 15
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 14
  },
  emptyText: {
    color: '#475569',
    textAlign: 'center',
    padding: 30,
    fontSize: 14
  },
  orderCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6
  },
  orderId: {
    color: '#f1f5f9',
    fontWeight: '700',
    fontSize: 14
  },
  paymentBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 20,
    fontSize: 12,
    fontWeight: '600',
    overflow: 'hidden'
  },
  badgePending: {
    backgroundColor: '#3b0764',
    color: '#a78bfa'
  },
  badgePaid: {
    backgroundColor: '#14532d',
    color: '#4ade80'
  },
  badgeRefunded: {
    backgroundColor: '#7f1d1d',
    color: '#f87171'
  },
  orderCost: {
    color: '#94a3b8',
    fontSize: 13,
    marginBottom: 10
  },
  shipmentItem: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8
  },
  shipmentTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4
  },
  trackingId: {
    color: '#38bdf8',
    fontWeight: '600',
    fontSize: 13
  },
  shipmentStatus: {
    fontSize: 12,
    fontWeight: '600'
  },
  shipmentRoute: {
    color: '#64748b',
    fontSize: 12
  }
});