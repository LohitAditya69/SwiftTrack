import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
export default function HomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>⚡ SwiftTrack</Text>
        </View>

        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Fast. Reliable.</Text>
          <Text style={styles.heroTitleBlue}>Trackable.</Text>
          <Text style={styles.heroSubtitle}>
            SwiftTrack delivers your packages with real-time updates every step of the way.
          </Text>
          <TouchableOpacity style={styles.btnPrimary} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.btnPrimaryText}>Get Started</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnSecondary} onPress={() => navigation.navigate('Track')}>
            <Text style={styles.btnSecondaryText}>Track a Package</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>Already have an account? Login</Text>
          </TouchableOpacity>
        </View>

        {/* Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why SwiftTrack?</Text>
          <View style={styles.featuresGrid}>
            {[
              { icon: '📦', title: 'Easy Booking', desc: 'Book a shipment in minutes.' },
              { icon: '📍', title: 'Real-Time Tracking', desc: 'Track your package at every stage.' },
              { icon: '🔒', title: 'Secure & Reliable', desc: 'Your data is safe with us.' },
              { icon: '⚡', title: 'Swift Delivery', desc: 'Our agents ensure on-time delivery.' }
            ].map((feature, index) => (
              <View style={styles.featureCard} key={index}>
                <Text style={styles.featureIcon}>{feature.icon}</Text>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDesc}>{feature.desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* How It Works */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How It Works</Text>
          {[
            { step: '1', title: 'Book a Shipment', desc: 'Enter sender, receiver and package details.' },
            { step: '2', title: 'We Pick It Up', desc: 'Our agent collects from your location.' },
            { step: '3', title: 'Track In Real Time', desc: 'Follow your package every step.' },
            { step: '4', title: 'Delivered!', desc: 'Your package arrives safe and on time.' }
          ].map((item, index) => (
            <View style={styles.stepRow} key={index}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{item.step}</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>{item.title}</Text>
                <Text style={styles.stepDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0f172a'
  },
  container: {
    paddingBottom: 40
  },
  header: {
    padding: 20,
    paddingTop: 10
  },
  logo: {
    fontSize: 24,
    fontWeight: '800',
    color: '#38bdf8'
  },
  hero: {
    padding: 24,
    paddingTop: 10,
    alignItems: 'center'
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#f1f5f9',
    textAlign: 'center'
  },
  heroTitleBlue: {
    fontSize: 36,
    fontWeight: '800',
    color: '#38bdf8',
    textAlign: 'center',
    marginBottom: 16
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32
  },
  btnPrimary: {
    backgroundColor: '#38bdf8',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12
  },
  btnPrimaryText: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 16
  },
  btnSecondary: {
    borderWidth: 2,
    borderColor: '#38bdf8',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginBottom: 20
  },
  btnSecondaryText: {
    color: '#38bdf8',
    fontWeight: '700',
    fontSize: 16
  },
  loginLink: {
    color: '#64748b',
    fontSize: 14
  },
  section: {
    padding: 24,
    paddingTop: 8
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 20,
    textAlign: 'center'
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  featureCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    width: '47%',
    alignItems: 'center'
  },
  featureIcon: {
    fontSize: 28,
    marginBottom: 8
  },
  featureTitle: {
    color: '#f1f5f9',
    fontWeight: '700',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 4
  },
  featureDesc: {
    color: '#94a3b8',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16
  },
  stepNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14
  },
  stepNumberText: {
    color: '#0f172a',
    fontWeight: '800',
    fontSize: 16
  },
  stepContent: {
    flex: 1
  },
  stepTitle: {
    color: '#f1f5f9',
    fontWeight: '700',
    fontSize: 15,
    marginBottom: 4
  },
  stepDesc: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 20
  }
});