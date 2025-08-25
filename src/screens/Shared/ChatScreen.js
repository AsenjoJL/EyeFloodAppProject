import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../../context/AuthContext';
import ChatService from '../../services/ChatService';

const ChatScreen = () => {
  const { user, userData } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef();

  useEffect(() => {
    if (userData?.barangayId) {
      const unsubscribe = ChatService.subscribeToMessages(
        userData.barangayId,
        user.uid,
        (snapshot) => {
          const messagesList = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          }));
          setMessages(messagesList.reverse()); // Reverse to show newest at bottom
        }
      );

      return () => unsubscribe();
    }
  }, [userData, user]);

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const receiverId = userData.userType === 'resident' 
      ? 'barangay_officials' 
      : 'residents';

    setLoading(true);
    const result = await ChatService.sendMessage(
      user.uid,
      receiverId,
      userData.barangayId,
      inputText.trim()
    );

    if (result.success) {
      setInputText('');
      // Scroll to bottom after sending
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } else {
      Alert.alert('Error', 'Failed to send message');
    }
    setLoading(false);
  };

  const sendSOSAlert = async () => {
    Alert.alert(
      'Emergency SOS',
      'Are you sure you want to send an emergency SOS alert to barangay officials?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send SOS',
          style: 'destructive',
          onPress: async () => {
            const result = await ChatService.sendSOSAlert(
              user.uid,
              userData.barangayId,
              null, // Location will be added later
              'Emergency SOS Alert - Need immediate assistance!'
            );
            
            if (result.success) {
              Alert.alert('SOS Sent', 'Emergency alert has been sent to barangay officials');
            } else {
              Alert.alert('Error', 'Failed to send SOS alert');
            }
          },
        },
      ]
    );
  };

  const renderMessage = ({ item }) => {
    const isMyMessage = item.senderId === user.uid;
    const isSOSMessage = item.messageType === 'SOS';

    return (
      <View style={[
        styles.messageContainer,
        isMyMessage ? styles.myMessage : styles.otherMessage,
        isSOSMessage && styles.sosMessage,
      ]}>
        {isSOSMessage && (
          <View style={styles.sosHeader}>
            <Icon name="report-problem" size={16} color="#fff" />
            <Text style={styles.sosLabel}>EMERGENCY SOS</Text>
          </View>
        )}
        
        <Text style={[
          styles.messageText,
          isMyMessage ? styles.myMessageText : styles.otherMessageText,
          isSOSMessage && styles.sosMessageText,
        ]}>
          {item.message}
        </Text>
        
        <Text style={[
          styles.timestamp,
          isMyMessage ? styles.myTimestamp : styles.otherTimestamp,
        ]}>
          {item.timestamp && formatTime(item.timestamp)}
        </Text>
      </View>
    );
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <Icon name="chat" size={24} color="#fff" />
        <Text style={styles.headerTitle}>
          {userData?.userType === 'resident' 
            ? 'Chat with Barangay Officials' 
            : 'Chat with Residents'}
        </Text>
        {userData?.userType === 'resident' && (
          <TouchableOpacity style={styles.sosButton} onPress={sendSOSAlert}>
            <Icon name="report-problem" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        style={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type a message..."
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
          onPress={sendMessage}
          disabled={loading || !inputText.trim()}
        >
          <Icon name="send" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2196F3',
    padding: 16,
    paddingTop: 40,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 12,
  },
  sosButton: {
    backgroundColor: '#F44336',
    padding: 8,
    borderRadius: 20,
  },
  messagesList: {
    flex: 1,
    padding: 16,
  },
  messageContainer: {
    maxWidth: '80%',
    marginBottom: 12,
    padding: 12,
    borderRadius: 16,
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#2196F3',
  },
  otherMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
  },
  sosMessage: {
    backgroundColor: '#F44336',
    alignSelf: 'flex-start',
  },
  sosHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  sosLabel: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  myMessageText: {
    color: '#fff',
  },
  otherMessageText: {
    color: '#333',
  },
  sosMessageText: {
    color: '#fff',
    fontWeight: '500',
  },
  timestamp: {
    fontSize: 10,
    marginTop: 4,
  },
  myTimestamp: {
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'right',
  },
  otherTimestamp: {
    color: '#666',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#fff',
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
    marginRight: 12,
  },
  sendButton: {
    backgroundColor: '#2196F3',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
});

export default ChatScreen;