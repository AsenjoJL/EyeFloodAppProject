import firestore from '@react-native-firebase/firestore';
import messaging from '@react-native-firebase/messaging';
import PushNotification from 'react-native-push-notification';
import { Platform } from 'react-native';

class AlertService {
  constructor() {
    this.setupPushNotifications();
  }

  setupPushNotifications() {
    PushNotification.configure({
      onNotification: function(notification) {
        console.log('Notification received:', notification);
      },
      requestPermissions: Platform.OS === 'ios',
    });
  }

  // Send flood alert to all users in barangay
  async sendFloodAlert(barangayId, alertData) {
    try {
      // Store alert in database
      const alertDoc = await firestore().collection('alerts').add({
        barangayId,
        ...alertData,
        timestamp: firestore.FieldValue.serverTimestamp(),
        sentBy: 'system', // or user ID if manual
      });

      // Send push notifications to all users in barangay
      await this.sendPushToBarangay(barangayId, {
        title: `Flood Alert - ${alertData.severity}`,
        body: alertData.message,
        data: {
          type: 'flood_alert',
          alertId: alertDoc.id,
          barangayId,
        },
      });

      // Send SMS alerts (simulate for now)
      await this.sendSMSAlert(barangayId, alertData);

      return { success: true, alertId: alertDoc.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async sendPushToBarangay(barangayId, notificationData) {
    // Get all users in the barangay
    const usersSnapshot = await firestore()
      .collection('users')
      .where('barangayId', '==', barangayId)
      .where('isActive', '==', true)
      .get();

    const promises = usersSnapshot.docs.map(async (userDoc) => {
      const userData = userDoc.data();
      if (userData.fcmToken) {
        return messaging().sendToDevice(userData.fcmToken, {
          notification: {
            title: notificationData.title,
            body: notificationData.body,
          },
          data: notificationData.data,
        });
      }
    });

    await Promise.all(promises);
  }

  async sendSMSAlert(barangayId, alertData) {
    // In production, integrate with SMS gateway
    // For now, simulate SMS sending
    console.log(`SMS Alert sent to barangay ${barangayId}:`, alertData.message);
    
    // Store SMS log
    await firestore().collection('smsLogs').add({
      barangayId,
      message: alertData.message,
      timestamp: firestore.FieldValue.serverTimestamp(),
      status: 'sent',
    });
  }

  // Get alert history for a barangay
  async getAlertHistory(barangayId, limit = 50) {
    const snapshot = await firestore()
      .collection('alerts')
      .where('barangayId', '==', barangayId)
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .get();

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
  }

  // Check sensor thresholds and trigger automatic alerts
  async checkAndTriggerAlerts(sensorReading) {
    const { waterLevel, deviceId, barangayId } = sensorReading;
    
    let shouldAlert = false;
    let severity = 'NORMAL';
    let message = '';

    if (waterLevel >= 70) {
      severity = 'CRITICAL';
      message = 'CRITICAL FLOOD WARNING! Water level is extremely high. Evacuate immediately!';
      shouldAlert = true;
    } else if (waterLevel >= 40) {
      severity = 'WARNING';
      message = 'FLOOD WARNING: Water level is rising. Be prepared to evacuate.';
      shouldAlert = true;
    } else if (waterLevel >= 20) {
      severity = 'WATCH';
      message = 'Flood Watch: Water level is elevated. Stay alert.';
      shouldAlert = true;
    }

    if (shouldAlert) {
      await this.sendFloodAlert(barangayId, {
        severity,
        message,
        waterLevel,
        deviceId,
        type: 'automatic',
      });
    }
  }
}

export default new AlertService();