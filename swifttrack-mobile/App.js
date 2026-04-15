import 'react-native-gesture-handler';
import React from 'react';
import { AppRegistry } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';

import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import TrackScreen from './src/screens/TrackScreen';
import CustomerDashboard from './src/screens/CustomerDashboard';
import AgentDashboard from './src/screens/AgentDashboard';
import AdminDashboard from './src/screens/AdminDashboard';

const Stack = createStackNavigator();

function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: '#0f172a' },
          headerTintColor: '#38bdf8',
          headerTitleStyle: { fontWeight: 'bold' },
          cardStyle: { backgroundColor: '#0f172a' }
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Login' }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Register' }} />
        <Stack.Screen name="Track" component={TrackScreen} options={{ title: 'Track Package' }} />
        <Stack.Screen name="CustomerDashboard" component={CustomerDashboard} options={{ title: 'My Dashboard', headerLeft: null }} />
        <Stack.Screen name="AgentDashboard" component={AgentDashboard} options={{ title: 'My Deliveries', headerLeft: null }} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboard} options={{ title: 'Admin Panel', headerLeft: null }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

AppRegistry.registerComponent('main', () => App);

export default App;