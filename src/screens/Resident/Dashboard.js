import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';

import { useAuth } from '../../context/AuthContext';
import SensorService from '../../services/SensorService';
import AlertService from '../../services/AlertService';
import WaterLevelCard from '../../components/WaterLevelCard';
import AlertCard from '../../components/AlertCard';
import WeatherCard from '../../components/WeatherCard';

const screenWidth = Dimensions.get('window').width;

const ResidentDashboard = () => {
  const { userData } = useAuth();
  const [waterLevel, setWaterLevel] = useState(0);
  const [floodStatus, setFloodStatus] = useState('NORMAL');
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [chartData, setChartData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboardData = useCallback(async () => {
    try {
      setRefreshing(true);

      // Load recent alerts
      const alerts = await AlertService.getAlertHistory(userData.barangayId, 5);
      setRecentAlerts(alerts);

      // Load chart data (last 24 hours)
      const historicalData = await SensorService.getHistoricalData(
        'sensor_001', // Default sensor for barangay
        1 // 1 day
      );

      if (historicalData.length > 0) {
        const chartLabels = historicalData.map((_, index) => 
          index % 4 === 0 ? `${index * 6}h` : ''
        );
        const chartValues = historicalData.map(reading => reading.waterLevel);

        setChartData({
          labels: chartLabels,
          datasets: [{
            data: chartValues,
            strokeWidth: 2,
          }],
        });
      }

    } catch (error) {
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setRefreshing(false);
    }
  }, [userData?.barangayId]);

  useEffect(() => {
    if (userData?.barangayId) {
      loadDashboardData();
      
      // Subscribe to real-time sensor updates
      const unsubscribe = SensorService.subscribeToSensorReadings(
        userData.barangayId,
        (snapshot) => {
          if (!snapshot.empty) {
            const latestReading = snapshot.docs[0].data();
            setWaterLevel(latestReading.waterLevel);
            setFloodStatus(latestReading.floodStatus);
          }
        }
      );

      return () => unsubscribe();
    }
  }, [userData, loadDashboardData]);

  const onRefresh = () => {
    loadDashboardData();
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>EyeFlood Dashboard</Text>
        <Text style={styles.subtitle}>
          {userData?.barangayName || 'Your Barangay'}
        </Text>
      </View>

      {/* Current Water Level */}
      <WaterLevelCard
        waterLevel={waterLevel}
        floodStatus={floodStatus}
        style={styles.card}
      />

      {/* Weather Information */}
      <WeatherCard style={styles.card} />

      {/* Water Level Chart */}
      {chartData && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>24-Hour Water Level</Text>
          <LineChart
            data={chartData}
            width={screenWidth - 40}
            height={200}
            chartConfig={{
              backgroundColor: '#fff',
              backgroundGradientFrom: '#fff',
              backgroundGradientTo: '#fff',
              decimalPlaces: 1,
              color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
              style: {
                borderRadius: 16,
              },
            }}
            style={styles.chart}
          />
        </View>
      )}

      {/* Recent Alerts */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recent Alerts</Text>
        {recentAlerts.length > 0 ? (
          recentAlerts.map((alert) => (
            <AlertCard key={alert.id} alert={alert} />
          ))
        ) : (
          <Text style={styles.noDataText}>No recent alerts</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#2196F3',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.8,
  },
  card: {
    margin: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  chart: {
    borderRadius: 8,
  },
  noDataText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
  },
});

export default ResidentDashboard;