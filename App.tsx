/**
 * EyeFlood Mobile-Based Smart Flood Monitoring and Alert System
 * University of Cebu - College of Computer Studies
 * Capstone Project 2025
 * 
 * @format
 */

import React, { useState, useEffect } from 'react';
import {
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';

// Import professional icons - you'll need to install react-native-vector-icons
// npm install react-native-vector-icons
// For iOS: cd ios && pod install
import Icon from 'react-native-vector-icons/MaterialIcons';
import IconCommunity from 'react-native-vector-icons/MaterialCommunityIcons';
import IconFeather from 'react-native-vector-icons/Feather';

// User types for role-based navigation
type UserRole = 'resident' | 'barangay_official' | 'admin' | null;

interface User {
  id: string;
  name: string;
  role: UserRole;
  barangay?: string;
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar 
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor="#1e40af" 
      />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    // Simulate checking for existing authentication
    setTimeout(() => {
      setIsLoading(false);
    }, 2000);
  }, []);

  const handleLogin = (role: UserRole) => {
    // Mock authentication - replace with actual auth logic
    const mockUser: User = {
      id: Date.now().toString(),
      name: role === 'resident' ? 'Juan Dela Cruz' : 
            role === 'barangay_official' ? 'Maria Santos' : 'System Admin',
      role,
      barangay: role !== 'admin' ? 'Lahug' : undefined,
    };
    
    setUser(mockUser);
    Alert.alert('Login Successful', `Welcome ${mockUser.name}!`);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: () => {
            setUser(null);
            setShowLogin(false);
          }
        },
      ]
    );
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!user && !showLogin) {
    return <LandingScreen onGetStarted={() => setShowLogin(true)} />;
  }

  if (!user && showLogin) {
    return (
      <LoginScreen 
        onLogin={handleLogin} 
        onBack={() => setShowLogin(false)} 
      />
    );
  }

  // Route to appropriate dashboard based on user role
  switch (user?.role) {
    case 'resident':
      return <ResidentDashboard user={user} onLogout={handleLogout} />;
    case 'barangay_official':
      return <BarangayOfficialDashboard user={user} onLogout={handleLogout} />;
    case 'admin':
      return <AdminDashboard user={user} onLogout={handleLogout} />;
    default:
      return <LandingScreen onGetStarted={() => setShowLogin(true)} />;
  }
}

function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <IconCommunity name="eye-outline" size={64} color="#1e40af" style={styles.loadingIcon} />
      <Text style={styles.logoText}>EyeFlood</Text>
      <Text style={styles.taglineText}>Smart Flood Monitoring System</Text>
      <ActivityIndicator size="large" color="#1e40af" style={styles.loader} />
    </View>
  );
}

function LandingScreen({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <View style={styles.landingContainer}>
      <View style={styles.header}>
        <IconCommunity name="eye-outline" size={48} color="#1e40af" style={styles.headerIcon} />
        <Text style={styles.logoText}>EyeFlood</Text>
        <Text style={styles.taglineText}>
          Real-Time Water Level Tracking for Cebu City
        </Text>
      </View>

      <View style={styles.heroSection}>
        <View style={styles.heroIcon}>
          <IconCommunity name="waves" size={80} color="#3b82f6" />
        </View>
        <Text style={styles.heroTitle}>Stay Safe, Stay Informed</Text>
        <Text style={styles.heroDescription}>
          Get real-time flood alerts, monitor water levels, and connect with your barangay officials during emergencies.
        </Text>
      </View>

      <View style={styles.featuresSection}>
        <FeatureItem 
          iconName="message-alert" 
          iconLibrary="community"
          title="SMS Alerts" 
          description="Receive flood warnings even without internet"
        />
        <FeatureItem 
          iconName="map-marker" 
          iconLibrary="community"
          title="Barangay-Specific" 
          description="Customized alerts for your location"
        />
        <FeatureItem 
          iconName="forum" 
          iconLibrary="material"
          title="Emergency Chat" 
          description="Direct communication with officials"
        />
      </View>

      <TouchableOpacity style={styles.getStartedButton} onPress={onGetStarted}>
        <Text style={styles.getStartedText}>Get Started</Text>
        <Icon name="arrow-forward" size={20} color="white" style={styles.buttonIcon} />
      </TouchableOpacity>
    </View>
  );
}

function LoginScreen({ onLogin, onBack }: { 
  onLogin: (role: UserRole) => void; 
  onBack: () => void;
}) {
  return (
    <View style={styles.loginContainer}>
      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Icon name="arrow-back" size={24} color="#1e40af" />
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.loginTitle}>Choose Your Role</Text>
      <Text style={styles.loginSubtitle}>Select how you'll be using EyeFlood</Text>

      <View style={styles.roleButtons}>
        <RoleButton
          title="Resident"
          description="Receive flood alerts and emergency updates"
          iconName="home"
          iconLibrary="material"
          onPress={() => onLogin('resident')}
        />
        
        <RoleButton
          title="Barangay Official"
          description="Manage alerts and coordinate emergency response"
          iconName="account-group"
          iconLibrary="community"
          onPress={() => onLogin('barangay_official')}
        />
        
        <RoleButton
          title="System Admin"
          description="System management and oversight"
          iconName="settings"
          iconLibrary="material"
          onPress={() => onLogin('admin')}
        />
      </View>
    </View>
  );
}

function ResidentDashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  return (
    <View style={styles.dashboardContainer}>
      <DashboardHeader user={user} onLogout={onLogout} />
      
      <View style={styles.alertStatus}>
        <Text style={styles.statusTitle}>Current Flood Status</Text>
        <View style={[styles.statusBadge, styles.statusGreen]}>
          <Icon name="check-circle" size={16} color="#166534" />
          <Text style={styles.statusText}>NORMAL</Text>
        </View>
        <Text style={styles.statusDescription}>
          Water levels in {user.barangay} are currently normal
        </Text>
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          <ActionButton iconName="map" iconLibrary="material" title="View Map" />
          <ActionButton iconName="forum" iconLibrary="material" title="Chat" />
          <ActionButton iconName="warning" iconLibrary="material" title="SOS Alert" />
          <ActionButton iconName="assignment" iconLibrary="material" title="Reports" />
        </View>
      </View>

      <View style={styles.recentAlerts}>
        <Text style={styles.sectionTitle}>Recent Alerts</Text>
        <AlertItem 
          time="2 hours ago"
          message="Water level rising in Lahug area"
          severity="yellow"
        />
        <AlertItem 
          time="1 day ago"
          message="All clear - water levels back to normal"
          severity="green"
        />
      </View>
    </View>
  );
}

function BarangayOfficialDashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  return (
    <View style={styles.dashboardContainer}>
      <DashboardHeader user={user} onLogout={onLogout} />
      
      <View style={styles.officialStats}>
        <StatCard title="Active Sensors" value="8" color="#10b981" iconName="sensors" iconLibrary="material" />
        <StatCard title="Registered Residents" value="342" color="#3b82f6" iconName="people" iconLibrary="material" />
        <StatCard title="Alerts Sent Today" value="12" color="#f59e0b" iconName="notifications" iconLibrary="material" />
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Management Tools</Text>
        <View style={styles.actionGrid}>
          <ActionButton iconName="warning" iconLibrary="material" title="Send Alert" />
          <ActionButton iconName="bar-chart" iconLibrary="material" title="Water Levels" />
          <ActionButton iconName="forum" iconLibrary="material" title="Resident Chat" />
          <ActionButton iconName="device-hub" iconLibrary="material" title="Sensors" />
        </View>
      </View>

      <View style={styles.recentActivity}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <ActivityItem iconName="send" text="Alert sent to 342 residents (10:30 AM)" />
        <ActivityItem iconName="build" text="Sensor #3 maintenance completed (9:15 AM)" />
        <ActivityItem iconName="person-add" text="New resident registered (8:45 AM)" />
      </View>
    </View>
  );
}

function AdminDashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  return (
    <View style={styles.dashboardContainer}>
      <DashboardHeader user={user} onLogout={onLogout} />
      
      <View style={styles.adminOverview}>
        <Text style={styles.sectionTitle}>System Overview</Text>
        <View style={styles.overviewGrid}>
          <StatCard title="Total Barangays" value="12" color="#8b5cf6" iconName="location-city" iconLibrary="material" />
          <StatCard title="Active Officials" value="36" color="#06b6d4" iconName="badge" iconLibrary="material" />
          <StatCard title="Total Residents" value="2,847" color="#10b981" iconName="people" iconLibrary="material" />
          <StatCard title="System Uptime" value="99.8%" color="#f59e0b" iconName="trending-up" iconLibrary="material" />
        </View>
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Admin Tools</Text>
        <View style={styles.actionGrid}>
          <ActionButton iconName="location-city" iconLibrary="material" title="Barangays" />
          <ActionButton iconName="device-hub" iconLibrary="material" title="All Sensors" />
          <ActionButton iconName="people" iconLibrary="material" title="User Management" />
          <ActionButton iconName="analytics" iconLibrary="material" title="Analytics" />
        </View>
      </View>
    </View>
  );
}

// Component helpers
function FeatureItem({ iconName, iconLibrary, title, description }: { 
  iconName: string; 
  iconLibrary: 'material' | 'community' | 'feather';
  title: string; 
  description: string; 
}) {
  const IconComponent = iconLibrary === 'community' ? IconCommunity : 
                       iconLibrary === 'feather' ? IconFeather : Icon;

  return (
    <View style={styles.featureItem}>
      <IconComponent name={iconName} size={28} color="#1e40af" style={styles.featureIcon} />
      <View style={styles.featureContent}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureDescription}>{description}</Text>
      </View>
    </View>
  );
}

function RoleButton({ title, description, iconName, iconLibrary, onPress }: {
  title: string;
  description: string;
  iconName: string;
  iconLibrary: 'material' | 'community' | 'feather';
  onPress: () => void;
}) {
  const IconComponent = iconLibrary === 'community' ? IconCommunity : 
                       iconLibrary === 'feather' ? IconFeather : Icon;

  return (
    <TouchableOpacity style={styles.roleButton} onPress={onPress}>
      <IconComponent name={iconName} size={40} color="#1e40af" style={styles.roleIcon} />
      <Text style={styles.roleTitle}>{title}</Text>
      <Text style={styles.roleDescription}>{description}</Text>
    </TouchableOpacity>
  );
}

function DashboardHeader({ user, onLogout }: { user: User; onLogout: () => void }) {
  return (
    <View style={styles.dashboardHeader}>
      <View style={styles.userInfo}>
        <View style={styles.userAvatar}>
          <Icon name="person" size={24} color="#64748b" />
        </View>
        <View>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.userName}>{user.name}</Text>
          {user.barangay && (
            <Text style={styles.userBarangay}>Barangay {user.barangay}</Text>
          )}
        </View>
      </View>
      <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
        <Icon name="logout" size={16} color="white" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

function ActionButton({ iconName, iconLibrary, title }: { 
  iconName: string; 
  iconLibrary: 'material' | 'community' | 'feather';
  title: string; 
}) {
  const IconComponent = iconLibrary === 'community' ? IconCommunity : 
                       iconLibrary === 'feather' ? IconFeather : Icon;

  return (
    <TouchableOpacity style={styles.actionButton}>
      <IconComponent name={iconName} size={28} color="#1e40af" style={styles.actionIcon} />
      <Text style={styles.actionTitle}>{title}</Text>
    </TouchableOpacity>
  );
}

function StatCard({ title, value, color, iconName, iconLibrary }: { 
  title: string; 
  value: string; 
  color: string;
  iconName: string;
  iconLibrary: 'material' | 'community' | 'feather';
}) {
  const IconComponent = iconLibrary === 'community' ? IconCommunity : 
                       iconLibrary === 'feather' ? IconFeather : Icon;

  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statHeader}>
        <Text style={styles.statValue}>{value}</Text>
        <IconComponent name={iconName} size={20} color={color} />
      </View>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );
}

function AlertItem({ time, message, severity }: { 
  time: string; 
  message: string; 
  severity: 'green' | 'yellow' | 'red'; 
}) {
  const severityConfig = {
    green: { color: '#10b981', icon: 'check-circle' },
    yellow: { color: '#f59e0b', icon: 'warning' },
    red: { color: '#ef4444', icon: 'error' },
  };

  const config = severityConfig[severity];

  return (
    <View style={styles.alertItem}>
      <Icon name={config.icon} size={16} color={config.color} style={styles.alertIcon} />
      <View style={styles.alertContent}>
        <Text style={styles.alertMessage}>{message}</Text>
        <Text style={styles.alertTime}>{time}</Text>
      </View>
    </View>
  );
}

function ActivityItem({ iconName, text }: { iconName: string; text: string }) {
  return (
    <View style={styles.activityItem}>
      <Icon name={iconName} size={16} color="#64748b" style={styles.activityIcon} />
      <Text style={styles.activityText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Loading Screen
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingIcon: {
    marginBottom: 16,
  },
  loader: {
    marginTop: 20,
  },

  // Landing Screen
  landingContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  headerIcon: {
    marginBottom: 12,
  },
  logoText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 8,
  },
  taglineText: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  heroIcon: {
    marginBottom: 20,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
    textAlign: 'center',
  },
  heroDescription: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 24,
  },
  featuresSection: {
    marginBottom: 40,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  featureIcon: {
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#64748b',
  },
  getStartedButton: {
    backgroundColor: '#1e40af',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  getStartedText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  buttonIcon: {
    marginLeft: 4,
  },

  // Login Screen
  loginContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  backButtonText: {
    color: '#1e40af',
    fontSize: 16,
    marginLeft: 8,
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 8,
  },
  loginSubtitle: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 40,
  },
  roleButtons: {
    gap: 16,
  },
  roleButton: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  roleIcon: {
    marginBottom: 12,
  },
  roleTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
  },
  roleDescription: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },

  // Dashboard Common
  dashboardContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 20,
  },
  dashboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 60,
    marginBottom: 30,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  welcomeText: {
    fontSize: 16,
    color: '#64748b',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  userBarangay: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 16,
  },

  // Alert Status
  alertStatus: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusGreen: {
    backgroundColor: '#dcfce7',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#166534',
    marginLeft: 4,
  },
  statusDescription: {
    fontSize: 14,
    color: '#64748b',
  },

  // Quick Actions
  quickActions: {
    marginBottom: 24,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionButton: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    width: '47%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  actionIcon: {
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },

  // Stats
  officialStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    width: '47%',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  statTitle: {
    fontSize: 12,
    color: '#64748b',
  },

  // Alerts
  recentAlerts: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  alertIcon: {
    marginTop: 2,
    marginRight: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertMessage: {
    fontSize: 14,
    color: '#1e293b',
    marginBottom: 4,
  },
  alertTime: {
    fontSize: 12,
    color: '#64748b',
  },

  // Activity
  recentActivity: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  activityIcon: {
    marginTop: 2,
    marginRight: 8,
  },
  activityText: {
    fontSize: 14,
    color: '#1e293b',
    lineHeight: 20,
    flex: 1,
  },

  // Admin specific
  adminOverview: {
    marginBottom: 24,
  },
});

export default App;