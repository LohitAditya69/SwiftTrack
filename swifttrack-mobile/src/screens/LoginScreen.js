import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API from '../api/axios';

export default function LoginScreen({ navigation }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!formData.email || !formData.password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      console.log('Attempting login with:', formData);
      const res = await API.post('/auth/login', formData);
      console.log('Login response:', res.data);
      await AsyncStorage.setItem('token', res.data.token);
      await AsyncStorage.setItem('role', res.data.user.role);
      await AsyncStorage.setItem('name', res.data.user.name);
      await AsyncStorage.setItem('userId', res.data.user.id);

      if (res.data.user.role === 'customer') navigation.replace('CustomerDashboard');
      else if (res.data.user.role === 'agent') navigation.replace('AgentDashboard');
      else if (res.data.user.role === 'admin') navigation.replace('AdminDashboard');

    } catch (err) {
      console.log('Login error:', err);
      console.log('Error response:', err.response?.data);
      console.log('Error message:', err.message);
      Alert.alert('Login Failed', err.response?.data?.message || err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Welcome Back</Text>
      <Text style={styles.subtitle}>Login to your SwiftTrack account</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="you@example.com"
          placeholderTextColor="#475569"
          value={formData.email}
          onChangeText={(val) => setFormData({ ...formData, email: val })}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor="#475569"
          value={formData.password}
          onChangeText={(val) => setFormData({ ...formData, password: val })}
          secureTextEntry
        />
      </View>

      <TouchableOpacity
        style={[styles.btn, loading && styles.btnDisabled]}
        onPress={handleLogin}
        disabled={loading}
      >
        <Text style={styles.btnText}>{loading ? 'Logging in...' : 'Login'}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.switchText}>
          Don't have an account? <Text style={styles.switchLink}>Register here</Text>
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#0f172a',
    padding: 24,
    paddingTop: 60
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#f1f5f9',
    marginBottom: 8
  },
  subtitle: {
    fontSize: 15,
    color: '#94a3b8',
    marginBottom: 32
  },
  formGroup: {
    marginBottom: 20
  },
  label: {
    color: '#94a3b8',
    fontSize: 13,
    marginBottom: 6
  },
  input: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    padding: 14,
    color: '#f1f5f9',
    fontSize: 15
  },
  btn: {
    backgroundColor: '#38bdf8',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 24
  },
  btnDisabled: {
    opacity: 0.6
  },
  btnText: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 16
  },
  switchText: {
    color: '#94a3b8',
    textAlign: 'center',
    fontSize: 14
  },
  switchLink: {
    color: '#38bdf8',
    fontWeight: '600'
  }
});