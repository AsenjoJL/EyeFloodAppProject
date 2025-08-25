import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const WeatherCard = ({ style }) => {
  const [weather, setWeather] = useState({
    condition: 'Partly Cloudy',
    temperature: '28°C',
    humidity: '75%',
    rainfall: '0 mm/hr',
  });

  // In production, integrate with actual weather API
  useEffect(() => {
    // Simulate weather data updates
    const interval = setInterval(() => {
      setWeather(prev => ({
        ...prev,
        temperature: `${Math.floor(Math.random() * 10) + 25}°C`,
        humidity: `${Math.floor(Math.random() * 30) + 60}%`,
      }));
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <Icon name="wb-sunny" size={32} color="#FF9800" />
        <Text style={styles.title}>Weather Conditions</Text>
      </View>
      
      <View style={styles.weatherGrid}>
        <View style={styles.weatherItem}>
          <Icon name="thermostat" size={20} color="#666" />
          <Text style={styles.weatherLabel}>Temperature</Text>
          <Text style={styles.weatherValue}>{weather.temperature}</Text>
        </View>
        
        <View style={styles.weatherItem}>
          <Icon name="opacity" size={20} color="#666" />
          <Text style={styles.weatherLabel}>Humidity</Text>
          <Text style={styles.weatherValue}>{weather.humidity}</Text>
        </View>
        
        <View style={styles.weatherItem}>
          <Icon name="grain" size={20} color="#666" />
          <Text style={styles.weatherLabel}>Rainfall</Text>
          <Text style={styles.weatherValue}>{weather.rainfall}</Text>
        </View>
        
        <View style={styles.weatherItem}>
          <Icon name="cloud" size={20} color="#666" />
          <Text style={styles.weatherLabel}>Condition</Text>
          <Text style={styles.weatherValue}>{weather.condition}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  weatherGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  weatherItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
  },
  weatherLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    marginBottom: 2,
  },
  weatherValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
});

export default WeatherCard;