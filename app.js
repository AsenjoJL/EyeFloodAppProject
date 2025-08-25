import React, { useEffect } from 'react';
import { StatusBar, Platform, PermissionsAndroid } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import DevelopmentService from './src/services/DevelopmentService';

// Configure status bar
StatusBar.setBarStyle('light-content', true);
if (Platform.OS === 'android') {
  StatusBar.setBackgroundColor('#1976D2', true);
}

const App = () => {
  useEffect(() => {
    requestPermissions();
    
    // Start development simulation if in dev mode
    if (__DEV__) {
      setTimeout(() => {
        DevelopmentService.startSimulation('barangay_001');
      }, 5000); // Start after 5 seconds
    }

    return () => {
      DevelopmentService.stopSimulation();
    };
  }, []);

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        ]);
      } catch (error) {
        console.warn('Permission request error:', error);
      }
    }
  };

  return (
    <AuthProvider>
      <StatusBar barStyle="light-content" />
      <AppNavigator />
    </AuthProvider>
  );
};

export default App;