import React, { createContext, useContext, useState, useEffect } from 'react';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = async (credentials) => {
    const authenticatedUser = await authenticate(credentials);
    setUser(authenticatedUser);
  };

  const authenticate = async ({ email, password }) => {
    try {
      const userCredential = await auth().signInWithEmailAndPassword(email, password);
      
      // Get additional user data from Firestore
      const userDoc = await firestore()
        .collection('users')
        .doc(userCredential.user.uid)
        .get();
      
      if (userDoc.exists) {
        setUserData(userDoc.data());
      }
      
      return userCredential.user;
    } catch (error) {
      throw error;
    }
  };

  const register = async ({ email, password, userType, barangayId, fullName }) => {
    try {
      const userCredential = await auth().createUserWithEmailAndPassword(email, password);
      
      // Create user profile in Firestore
      const newUserData = {
        uid: userCredential.user.uid,
        email,
        fullName,
        userType,
        barangayId,
        isActive: true,
        createdAt: firestore.FieldValue.serverTimestamp(),
      };
      
      await firestore()
        .collection('users')
        .doc(userCredential.user.uid)
        .set(newUserData);
      
      setUserData(newUserData);
      return userCredential.user;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    await auth().signOut();
    setUser(null);
    setUserData(null);
  };

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged((authUser) => {
      setUser(authUser);
      
      if (authUser) {
        // Load user data from Firestore
        const unsubscribeUserData = firestore()
          .collection('users')
          .doc(authUser.uid)
          .onSnapshot((doc) => {
            if (doc.exists) {
              setUserData(doc.data());
            }
            setLoading(false);
          });
        
        return () => unsubscribeUserData();
      } else {
        setUserData(null);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const value = {
    user,
    userData,
    loading,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};