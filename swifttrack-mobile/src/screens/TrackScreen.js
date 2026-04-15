import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator
} from 'react-native';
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

export default function TrackScreen() {
  const [trackingId, setTrackingId] = useState('');
  const [shipment, setShipment] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async () => {
    if (!trackingId) return;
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

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Track Your Package</Text>
      <Text style={styles.subtitle}>Enter your tracking ID to see real-time updates</Text>

      {/* Search */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="e.g. SWT-2025-47382"
          placeholderTextColor="#475569"
          value={trackingId}
          onChangeText={setTrackingId}
          autoCapitalize="characters"
        />
        <TouchableOpacity style={styles.searchBtn} onPress={handleTrack} disabled={loading}>
          <Text style={styles.searchBtnText}>Track</Text>
        </TouchableOpacity>
      </View>

      {/* Loading */}
      {loading && <ActivityIndicator color="#38bdf8" size="large" style={{ marginTop: 30 }} />}

      {/* Error */}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {/* Results */}
      {shipment && (
        <View>
          {/* Status Banner */}
          <View style={[styles.statusBanner, { borderLeftColor: getStatusColor(shipment.current_status) }]}>
            <Text style={styles.statusLabel}>Current Status</Text>
            <Text style={[styles.statusValue, { color: getStatusColor(shipment.current_status) }]}>
              {shipment.current_status}
            </Text>
          </View>

          {/* Package Info */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📦 Package Details</Text>
            <Text style={styles.cardRow}><Text style={styles.cardKey}>Tracking ID: </Text>{shipment.tracking_id}</Text>
            <Text style={styles.cardRow}><Text style={styles.cardKey}>Weight: </Text>{shipment.package.weight} kg</Text>
            <Text style={styles.cardRow}><Text style={styles.cardKey}>Description: </Text>{shipment.package.description || 'N/A'}</Text>
            <Text style={styles.cardRow}><Text style={styles.cardKey}>Shipping Cost: </Text>₹{shipment.shipping_cost}</Text>
          </View>

          {/* Sender */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📤 Sender</Text>
            <Text style={styles.cardRow}><Text style={styles.cardKey}>Name: </Text>{shipment.sender.name}</Text>
            <Text style={styles.cardRow}><Text style={styles.cardKey}>Phone: </Text>{shipment.sender.phone}</Text>
            <Text style={styles.cardRow}><Text style={styles.cardKey}>Address: </Text>{shipment.sender.address}</Text>
          </View>

          {/* Receiver */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📥 Receiver</Text>
            <Text style={styles.cardRow}><Text style={styles.cardKey}>Name: </Text>{shipment.receiver.name}</Text>
            <Text style={styles.cardRow}><Text style={styles.cardKey}>Phone: </Text>{shipment.receiver.phone}</Text>
            <Text style={styles.cardRow}><Text style={styles.cardKey}>Address: </Text>{shipment.receiver.address}</Text>
          </View>

          {/* Timeline */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🕐 Shipment Timeline</Text>
            {shipment.statusHistory.map((entry, index) => (
              <View style={styles.timelineItem} key={index}>
                <View style={[styles.timelineDot, { backgroundColor: getStatusColor(entry.status) }]} />
                <View style={styles.timelineContent}>
                  <Text style={[styles.timelineStatus, { color: getStatusColor(entry.status) }]}>
                    {entry.status}
                  </Text>
                  <Text style={styles.timelineLocation}>📍 {entry.location}</Text>
                  {entry.remark ? <Text style={styles.timelineRemark}>"{entry.remark}"</Text> : null}
                  <Text style={styles.timelineTime}>
                    {new Date(entry.timestamp).toLocaleString()}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#0f172a',
    padding: 20,
    paddingTop: 24
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#f1f5f9',
    marginBottom: 6
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 24
  },
  searchRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20
  },
  input: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    padding: 14,
    color: '#f1f5f9',
    fontSize: 14
  },
  searchBtn: {
    backgroundColor: '#38bdf8',
    paddingHorizontal: 20,
    borderRadius: 10,
    justifyContent: 'center'
  },
  searchBtnText: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 15
  },
  errorText: {
    color: '#fca5a5',
    backgroundColor: '#7f1d1d',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 14
  },
  statusBanner: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  statusLabel: {
    color: '#94a3b8',
    fontSize: 13
  },
  statusValue: {
    fontWeight: '700',
    fontSize: 16
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12
  },
  cardTitle: {
    color: '#f1f5f9',
    fontWeight: '700',
    fontSize: 15,
    marginBottom: 12
  },
  cardRow: {
    color: '#94a3b8',
    fontSize: 13,
    marginBottom: 6,
    lineHeight: 20
  },
  cardKey: {
    color: '#cbd5e1',
    fontWeight: '600'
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