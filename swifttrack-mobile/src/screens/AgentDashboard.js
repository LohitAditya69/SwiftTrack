import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator,
  Alert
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

const STATUS_OPTIONS = ['Picked Up', 'In Transit', 'Out for Delivery', 'Delivered', 'Failed'];

export default function AgentDashboard({ navigation }) {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: '', location: '', remark: '' });
  const [updateLoading, setUpdateLoading] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    loadName();
    fetchMyShipments();
  }, []);

  const loadName = async () => {
    const storedName = await AsyncStorage.getItem('name');
    setName(storedName || '');
  };

  const fetchMyShipments = async () => {
    try {
      const res = await API.get('/shipments/my');
      setShipments(res.data.shipments);
    } catch (err) {
      Alert.alert('Error', 'Failed to load shipments.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectShipment = (shipment) => {
    setSelectedShipment(shipment);
    setUpdateForm({ status: '', location: '', remark: '' });
  };

  const handleUpdateStatus = async () => {
    if (!updateForm.status || !updateForm.location) {
      Alert.alert('Error', 'Please select a status and enter a location.');
      return;
    }
    setUpdateLoading(true);
    try {
      await API.put(`/shipments/${selectedShipment._id}/status`, updateForm);
      Alert.alert('Success', 'Status updated successfully!');
      await fetchMyShipments();
      // Refresh selected shipment
      const res = await API.get(`/shipments/track/${selectedShipment.tracking_id}`);
      setSelectedShipment(res.data);
      setUpdateForm({ status: '', location: '', remark: '' });
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Update failed.');
    } finally {
      setUpdateLoading(false);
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
          <Text style={styles.subGreeting}>Your assigned deliveries</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Shipments List */}
      <Text style={styles.sectionTitle}>Assigned Shipments</Text>
      {loading && <ActivityIndicator color="#38bdf8" size="large" />}
      {!loading && shipments.length === 0 && (
        <Text style={styles.emptyText}>📭 No shipments assigned yet.</Text>
      )}
      {shipments.map((shipment) => (
        <TouchableOpacity
          key={shipment._id}
          style={[styles.shipmentCard, selectedShipment?._id === shipment._id && styles.shipmentCardSelected]}
          onPress={() => handleSelectShipment(shipment)}
        >
          <View style={styles.shipmentCardTop}>
            <Text style={styles.trackingId}>{shipment.tracking_id}</Text>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor(shipment.current_status) }]} />
          </View>
          <Text style={styles.shipmentRoute}>
            {shipment.sender.address} → {shipment.receiver.address}
          </Text>
          <Text style={[styles.shipmentStatus, { color: getStatusColor(shipment.current_status) }]}>
            {shipment.current_status}
          </Text>
        </TouchableOpacity>
      ))}

      {/* Update Form */}
      {selectedShipment && (
        <View style={styles.updateContainer}>
          <Text style={styles.sectionTitle}>Update: {selectedShipment.tracking_id}</Text>

          {/* Shipment Summary */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryRow}>
              <Text style={styles.summaryKey}>From: </Text>
              {selectedShipment.sender.name} — {selectedShipment.sender.address}
            </Text>
            <Text style={styles.summaryRow}>
              <Text style={styles.summaryKey}>To: </Text>
              {selectedShipment.receiver.name} — {selectedShipment.receiver.address}
            </Text>
            <Text style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Package: </Text>
              {selectedShipment.package.weight}kg — {selectedShipment.package.description || 'No description'}
            </Text>
          </View>

          {/* Status Picker */}
          <Text style={styles.label}>Select New Status</Text>
          <View style={styles.statusOptions}>
            {STATUS_OPTIONS.map((status) => (
              <TouchableOpacity
                key={status}
                style={[styles.statusOption, updateForm.status === status && styles.statusOptionSelected]}
                onPress={() => setUpdateForm({ ...updateForm, status })}
              >
                <Text style={[styles.statusOptionText, updateForm.status === status && styles.statusOptionTextSelected]}>
                  {status}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Current Location</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Chennai Sorting Hub"
            placeholderTextColor="#475569"
            value={updateForm.location}
            onChangeText={(v) => setUpdateForm({ ...updateForm, location: v })}
          />

          <Text style={styles.label}>Remark (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Package collected from sender"
            placeholderTextColor="#475569"
            value={updateForm.remark}
            onChangeText={(v) => setUpdateForm({ ...updateForm, remark: v })}
          />

          <TouchableOpacity
            style={[styles.updateBtn, updateLoading && styles.btnDisabled]}
            onPress={handleUpdateStatus}
            disabled={updateLoading}
          >
            <Text style={styles.updateBtnText}>{updateLoading ? 'Updating...' : 'Update Status'}</Text>
          </TouchableOpacity>

          {/* Timeline */}
          <Text style={styles.sectionTitle}>Shipment Timeline</Text>
          {selectedShipment.statusHistory.map((entry, index) => (
            <View style={styles.timelineItem} key={index}>
              <View style={[styles.timelineDot, { backgroundColor: getStatusColor(entry.status) }]} />
              <View style={styles.timelineContent}>
                <Text style={[styles.timelineStatus, { color: getStatusColor(entry.status) }]}>
                  {entry.status}
                </Text>
                <Text style={styles.timelineLocation}>📍 {entry.location}</Text>
                {entry.remark ? <Text style={styles.timelineRemark}>"{entry.remark}"</Text> : null}
                <Text style={styles.timelineTime}>{new Date(entry.timestamp).toLocaleString()}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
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
  shipmentCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'transparent'
  },
  shipmentCardSelected: {
    borderColor: '#38bdf8'
  },
  shipmentCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4
  },
  trackingId: {
    color: '#38bdf8',
    fontWeight: '600',
    fontSize: 14
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5
  },
  shipmentRoute: {
    color: '#64748b',
    fontSize: 12,
    marginBottom: 4
  },
  shipmentStatus: {
    fontSize: 12,
    fontWeight: '600'
  },
  updateContainer: {
    marginTop: 8
  },
  summaryCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16
  },
  summaryRow: {
    color: '#94a3b8',
    fontSize: 13,
    marginBottom: 6,
    lineHeight: 20
  },
  summaryKey: {
    color: '#cbd5e1',
    fontWeight: '600'
  },
  label: {
    color: '#94a3b8',
    fontSize: 13,
    marginBottom: 8
  },
  statusOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16
  },
  statusOption: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: '#1e293b'
  },
  statusOptionSelected: {
    backgroundColor: '#a78bfa',
    borderColor: '#a78bfa'
  },
  statusOptionText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600'
  },
  statusOptionTextSelected: {
    color: '#0f172a'
  },
  input: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    padding: 12,
    color: '#f1f5f9',
    fontSize: 14,
    marginBottom: 16
  },
  updateBtn: {
    backgroundColor: '#a78bfa',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 24
  },
  btnDisabled: {
    opacity: 0.6
  },
  updateBtnText: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 15
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4
  },
  timelineContent: {
    flex: 1
  },
  timelineStatus: {
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 3
  },
  timelineLocation: {
    color: '#94a3b8',
    fontSize: 13,
    marginBottom: 3
  },
  timelineRemark: {
    color: '#64748b',
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: 3
  },
  timelineTime: {
    color: '#475569',
    fontSize: 11
  }
});