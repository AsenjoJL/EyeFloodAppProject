import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const WaterLevelCard = ({ waterLevel, floodStatus, style }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'NORMAL': return '#4CAF50';
      case 'WATCH': return '#FF9800';
      case 'WARNING': return '#FF5722';
      case 'CRITICAL': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'NORMAL': return 'check-circle';
      case 'WATCH': return 'visibility';
      case 'WARNING': return 'warning';
      case 'CRITICAL': return 'error';
      default: return 'help';
    }
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <Icon
          name={getStatusIcon(floodStatus)}
          size={32}
          color={getStatusColor(floodStatus)}
        />
        <View style={styles.headerText}>
          <Text style={styles.title}>Current Water Level</Text>
          <Text style={[styles.status, { color: getStatusColor(floodStatus) }]}>
            {floodStatus}
          </Text>
        </View>
      </View>
      
      <View style={styles.levelContainer}>
        <Text style={styles.levelValue}>{waterLevel.toFixed(1)}</Text>
        <Text style={styles.levelUnit}>cm</Text>
      </View>
      
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.min((waterLevel / 100) * 100, 100)}%`,
              backgroundColor: getStatusColor(floodStatus),
            },
          ]}
        />
      </View>
      
      <Text style={styles.description}>
        {floodStatus === 'NORMAL' && 'Water level is normal. No immediate concern.'}
        {floodStatus === 'WATCH' && 'Water level is elevated. Stay alert.'}
        {floodStatus === 'WARNING' && 'Flood warning issued. Prepare for possible evacuation.'}
        {floodStatus === 'CRITICAL' && 'Critical flood level! Evacuate immediately!'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerText: {
    marginLeft: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  status: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  levelContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 16,
  },
  levelValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  levelUnit: {
    fontSize: 20,
    color: '#666',
    marginLeft: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  description: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default WaterLevelCard;