import firestore from '@react-native-firebase/firestore';

class ChatService {
  // Send a message
  async sendMessage(senderId, receiverId, barangayId, message, messageType = 'text') {
    try {
      const messageData = {
        senderId,
        receiverId,
        barangayId,
        message,
        messageType,
        timestamp: firestore.FieldValue.serverTimestamp(),
        isRead: false,
      };

      const messageRef = await firestore().collection('messages').add(messageData);
      return { success: true, messageId: messageRef.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get messages for a conversation
  subscribeToMessages(barangayId, userId, callback) {
    return firestore()
      .collection('messages')
      .where('barangayId', '==', barangayId)
      .orderBy('timestamp', 'desc')
      .limit(50)
      .onSnapshot(callback);
  }

  // Send SOS alert
  async sendSOSAlert(userId, barangayId, location, message) {
    try {
      const sosData = {
        userId,
        barangayId,
        location,
        message: message || 'Emergency SOS Alert - Need immediate assistance!',
        timestamp: firestore.FieldValue.serverTimestamp(),
        status: 'active',
        type: 'SOS',
      };

      const sosRef = await firestore().collection('emergencyAlerts').add(sosData);
      
      // Also send to messages collection for chat visibility
      await this.sendMessage(userId, 'barangay_officials', barangayId, sosData.message, 'SOS');
      
      return { success: true, sosId: sosRef.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Mark messages as read
  async markAsRead(messageId) {
    try {
      await firestore().collection('messages').doc(messageId).update({
        isRead: true,
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get unread message count
  async getUnreadCount(userId) {
    try {
      const snapshot = await firestore()
        .collection('messages')
        .where('receiverId', '==', userId)
        .where('isRead', '==', false)
        .get();
      
      return { count: snapshot.size };
    } catch (error) {
      return { count: 0 };
    }
  }
}

export default new ChatService();