import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

class FirebaseService {
  // User Authentication
  async signUp(email, password, userData) {
    try {
      const userCredential = await auth().createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;
      
      // Store additional user data in Firestore
      await firestore().collection('users').doc(user.uid).set({
        ...userData,
        uid: user.uid,
        email: email,
        createdAt: firestore.FieldValue.serverTimestamp(),
        isActive: true
      });
      
      return { success: true, user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async signIn(email, password) {
    try {
      const userCredential = await auth().signInWithEmailAndPassword(email, password);
      return { success: true, user: userCredential.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async signOut() {
    try {
      await auth().signOut();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get current user data
  async getCurrentUserData() {
    const user = auth().currentUser;
    if (user) {
      const userDoc = await firestore().collection('users').doc(user.uid).get();
      return userDoc.data();
    }
    return null;
  }
}

export default new FirebaseService();