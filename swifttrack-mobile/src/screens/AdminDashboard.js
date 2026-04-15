import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API from '../api/axios';

export default function AdminDashboard({ navigation }) {
  const [activeTab, setActiveTab] = useState('hub');
  const [name, setName] = useState('');

  const [hubForm, setHubForm] = useState({
    hub_code: '', name: '', city: '', address: '', capacity: '', contactPhone: ''
  });
  const [hubLoading, setHubLoading] = useState(false);

  const [assignForm, setAssignForm] = useState({
    shipmentId: '', agentId: '', hubId: ''
  });
  const [assignLoading, setAssignLoading] = useState(false);

  React.useEffect(() => {
    AsyncStorage.getItem('name').then(n => setName(n || ''));
  }, []);

  const handleCreateHub = async () => {
    if (!hubForm.hub_code || !hubForm.name || !hubForm.city ||
      !hubForm.address || !hubForm.capacity || !hubForm.contactPhone) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }
    setHubLoading(true);
    try {
      const res = await API.post('/admin/hubs', hubForm);
      Alert.alert('Success', `Hub "${res.data.hub.name}" created successfully!`);
      setHubForm({ hub_code: '', name: '', city: '', address: '', capacity: '', contactPhone: '' });
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to create hub.');
    } finally {
      setHubLoading(false);
    }
  };

  const handleAssignAgent = async () => {
    if (!assignForm.shipmentId || !assignForm.agentId) {
      Alert.alert('Error', 'Shipment ID and Agent ID are required.');
      return;
    }
    setAssignLoading(true);
    try {
      const res = await API.put(`/admin/shipments/${assignForm.shipmentId}/assign`, {
        agentId: assignForm.agentId,
        hubId: assignForm.hubId || undefined
      });
      Alert.alert('Success', `Agent "${res.data.assignedAgent}" assigned to ${res.data.tracking_id}`);
      setAssignForm({ shipmentId: '', agentId: '', hubId: '' });
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Assignment failed.');
    } finally {
      setAssignLoading(false);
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
          <Text style={styles.subGreeting}>Admin Panel</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'hub' && styles.tabActive]}
          onPress={() => setActiveTab('hub')}
        >
          <Text style={[styles.tabText, activeTab === 'hub' && styles.tabTextActive]}>
            🏭 Create Hub
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'assign' && styles.tabActive]}
          onPress={() => setActiveTab('assign')}
        >
          <Text style={[styles.tabText, activeTab === 'assign' && styles.tabTextActive]}>
            🚴 Assign Agent
          </Text>
        </TouchableOpacity>
      </View>

      {/* Create Hub */}
      {activeTab === 'hub' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Create a Logistic Hub</Text>

          <Text style={styles.label}>Hub Code</Text>
          <TextInput style={styles.input} placeholder="e.g. HUB-CHN-02"
            placeholderTextColor="#475569" value={hubForm.hub_code}
            onChangeText={(v) => setHubForm({ ...hubForm, hub_code: v })}
            autoCapitalize="characters" />

          <Text style={styles.label}>Hub Name</Text>
          <TextInput style={styles.input} placeholder="e.g. Chennai Central Hub"
            placeholderTextColor="#475569" value={hubForm.name}
            onChangeText={(v) => setHubForm({ ...hubForm, name: v })} />

          <Text style={styles.label}>City</Text>
          <TextInput style={styles.input} placeholder="e.g. Chennai"
            placeholderTextColor="#475569" value={hubForm.city}
            onChangeText={(v) => setHubForm({ ...hubForm, city: v })} />

          <Text style={styles.label}>Address</Text>
          <TextInput style={styles.input} placeholder="Full address"
            placeholderTextColor="#475569" value={hubForm.address}
            onChangeText={(v) => setHubForm({ ...hubForm, address: v })} />

          <Text style={styles.label}>Capacity</Text>
          <TextInput style={styles.input} placeholder="e.g. 500"
            placeholderTextColor="#475569" value={hubForm.capacity}
            onChangeText={(v) => setHubForm({ ...hubForm, capacity: v })}
            keyboardType="numeric" />

          <Text style={styles.label}>Contact Phone</Text>
          <TextInput style={styles.input} placeholder="e.g. 9000000099"
            placeholderTextColor="#475569" value={hubForm.contactPhone}
            onChangeText={(v) => setHubForm({ ...hubForm, contactPhone: v })}
            keyboardType="phone-pad" />

          <TouchableOpacity
            style={[styles.btn, hubLoading && styles.btnDisabled]}
            onPress={handleCreateHub}
            disabled={hubLoading}
          >
            <Text style={styles.btnText}>{hubLoading ? 'Creating...' : 'Create Hub'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Assign Agent */}
      {activeTab === 'assign' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Assign Agent to Shipment</Text>

          <Text style={styles.label}>Shipment MongoDB ID</Text>
          <TextInput style={styles.input} placeholder="Paste shipment _id here"
            placeholderTextColor="#475569" value={assignForm.shipmentId}
            onChangeText={(v) => setAssignForm({ ...assignForm, shipmentId: v })}
            autoCapitalize="none" />

          <Text style={styles.label}>Agent MongoDB ID</Text>
          <TextInput style={styles.input} placeholder="Paste agent _id here"
            placeholderTextColor="#475569" value={assignForm.agentId}
            onChangeText={(v) => setAssignForm({ ...assignForm, agentId: v })}
            autoCapitalize="none" />

          <Text style={styles.label}>Hub MongoDB ID (optional)</Text>
          <TextInput style={styles.input} placeholder="Paste hub _id here (optional)"
            placeholderTextColor="#475569" value={assignForm.hubId}
            onChangeText={(v) => setAssignForm({ ...assignForm, hubId: v })}
            autoCapitalize="none" />

          <TouchableOpacity
            style={[styles.btn, assignLoading && styles.btnDisabled]}
            onPress={handleAssignAgent}
            disabled={assignLoading}
          >
            <Text style={styles.btnText}>{assignLoading ? 'Assigning...' : 'Assign Agent'}</Text>
          </TouchableOpacity>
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
    marginBottom: 24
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
  tabs: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center'
  },
  tabActive: {
    backgroundColor: '#38bdf8',
    borderColor: '#38bdf8'
  },
  tabText: {
    color: '#94a3b8',
    fontWeight: '600',
    fontSize: 14
  },
  tabTextActive: {
    color: '#0f172a'
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20
  },
  cardTitle: {
    color: '#f1f5f9',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20
  },
  label: {
    color: '#94a3b8',
    fontSize: 13,
    marginBottom: 6
  },
  input: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    padding: 12,
    color: '#f1f5f9',
    fontSize: 14,
    marginBottom: 16
  },
  btn: {
    backgroundColor: '#38bdf8',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4
  },
  btnDisabled: {
    opacity: 0.6
  },
  btnText: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 15
  }
});