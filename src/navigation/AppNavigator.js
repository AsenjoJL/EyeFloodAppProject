import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Auth Screens
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';

// Resident Screens
import ResidentDashboard from '../screens/Resident/Dashboard';
import FloodMap from '../screens/Resident/FloodMap';
import AlertHistory from '../screens/Resident/AlertHistory';
import ChatScreen from '../screens/Shared/ChatScreen';

// Barangay Official Screens
import OfficialDashboard from '../screens/Official/Dashboard';
import SensorManagement from '../screens/Official/SensorManagement';
import AlertManagement from '../screens/Official/AlertManagement';

import { useAuth } from '../context/AuthContext';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Move icon logic outside component to prevent re-renders
const getResidentTabBarIcon = ({ route }) => ({ focused, color, size }) => {
  let iconName;
  switch (route.name) {
    case 'Dashboard':
      iconName = 'dashboard';
      break;
    case 'Map':
      iconName = 'map';
      break;
    case 'Alerts':
      iconName = 'warning';
      break;
    case 'Chat':
      iconName = 'chat';
      break;
    default:
      iconName = 'help';
  }
  return <Icon name={iconName} size={size} color={color} />;
};

const getOfficialTabBarIcon = ({ route }) => ({ focused, color, size }) => {
  let iconName;
  switch (route.name) {
    case 'Dashboard':
      iconName = 'dashboard';
      break;
    case 'Sensors':
      iconName = 'sensors';
      break;
    case 'Alerts':
      iconName = 'notification-important';
      break;
    case 'Chat':
      iconName = 'chat';
      break;
    default:
      iconName = 'help';
  }
  return <Icon name={iconName} size={size} color={color} />;
};

const ResidentTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: getResidentTabBarIcon({ route }),
      tabBarActiveTintColor: '#2196F3',
      tabBarInactiveTintColor: 'gray',
    })}
  >
    <Tab.Screen name="Dashboard" component={ResidentDashboard} />
    <Tab.Screen name="Map" component={FloodMap} />
    <Tab.Screen name="Alerts" component={AlertHistory} />
    <Tab.Screen name="Chat" component={ChatScreen} />
  </Tab.Navigator>
);

const OfficialTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: getOfficialTabBarIcon({ route }),
      tabBarActiveTintColor: '#2196F3',
      tabBarInactiveTintColor: 'gray',
    })}
  >
    <Tab.Screen name="Dashboard" component={OfficialDashboard} />
    <Tab.Screen name="Sensors" component={SensorManagement} />
    <Tab.Screen name="Alerts" component={AlertManagement} />
    <Tab.Screen name="Chat" component={ChatScreen} />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const { user, userData, loading } = useAuth();

  if (loading) {
    return null; // Show loading screen or spinner
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            {userData?.userType === 'resident' && (
              <Stack.Screen name="ResidentMain" component={ResidentTabs} />
            )}
            {userData?.userType === 'official' && (
              <Stack.Screen name="OfficialMain" component={OfficialTabs} />
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;