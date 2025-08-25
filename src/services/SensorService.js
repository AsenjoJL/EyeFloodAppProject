import firestore from '@react-native-firebase/firestore';

class SensorService {
  // Get real-time sensor readings
  subscribeToSensorReadings(barangayId, callback) {
    return firestore()
      .collection('sensorReadings')
      .where('barangayId', '==', barangayId)
      .orderBy('timestamp', 'desc')
      .limit(50)
      .onSnapshot(callback);
  }

  // Get latest water level for a specific sensor
  async getLatestReading(deviceId) {
    const snapshot = await firestore()
      .collection('sensorReadings')
      .where('deviceId', '==', deviceId)
      .orderBy('timestamp', 'desc')
      .limit(1)
      .get();

    if (!snapshot.empty) {
      return snapshot.docs[0].data();
    }
    return null;
  }

  // Get historical data for charts
  async getHistoricalData(deviceId, days = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const snapshot = await firestore()
      .collection('sensorReadings')
      .where('deviceId', '==', deviceId)
      .where('timestamp', '>=', startDate)
      .orderBy('timestamp', 'asc')
      .get();

    return snapshot.docs.map(doc => doc.data());
  }

  // Simulate sensor data (for development without physical sensors)
  async simulateSensorData(deviceId, barangayId) {
    const waterLevel = Math.random() * 100; // 0-100 cm
    const floodStatus = this.determineFloodStatus(waterLevel);

    await firestore().collection('sensorReadings').add({
      deviceId,
      barangayId,
      waterLevel,
      floodStatus,
      timestamp: firestore.FieldValue.serverTimestamp(),
      batteryLevel: Math.floor(Math.random() * 100),
      signalStrength: Math.floor(Math.random() * 100),
    });

    return { waterLevel, floodStatus };
  }

  determineFloodStatus(waterLevel) {
    if (waterLevel < 20) return 'NORMAL';
    if (waterLevel < 40) return 'WATCH';
    if (waterLevel < 70) return 'WARNING';
    return 'CRITICAL';
  }
}

export default new SensorService();