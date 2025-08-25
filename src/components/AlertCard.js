import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const AlertCard = ({ alert }) => {
  const getAlertColor = (severity) => {
    switch (severity) {
      case 'NORMAL': return '#4CAF50';
      case 'WATCH': return '#FF9800';
      case 'WARNING': return '#FF5722';
      case 'CRITICAL': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getAlertIcon = (severity) => {
    switch (severity) {
      case 'CRITICAL': return 'report-problem';
      case 'WARNING': return 'warning';
      case 'WATCH': return 'visibility';
      default: return 'info';
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Icon
          name={getAlertIcon(alert.severity)}
          size={24}
          color={getAlertColor(alert.severity)}
        />
        <View style={styles.headerText}>
          <Text style={[styles.severity, { color: getAlertColor(alert.severity) }]}>
            {alert.severity} ALERT
          </Text>
          <Text style={styles.timestamp}>
            {formatTimestamp(alert.timestamp)}
          </Text>
        </View>
      </View>
      
      <Text style={styles.message}>{alert.message}</Text>
      
      {alert.waterLevel && (
        <Text style={styles.waterLevel}>
          Water Level: {alert.waterLevel.toFixed(1)} cm
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderLeftWidth: 4,
    borderLeftColor: '#E0E0E0',
    backgroundColor: '#F9F9F9',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerText: {
    marginLeft: 12,
    flex: 1,
  },
  severity: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  timestamp: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  message: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  waterLevel: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    fontWeight: '500',
  },
});

export default AlertCard;