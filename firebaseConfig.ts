// firebaseConfig.ts
import { initializeApp, getApp } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { signOut } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyB4mutJe8p6Jk_roy7Mua0776BMydA8zrg",
  authDomain: "ruizstudios-c14a7.firebaseapp.com",
  projectId: "ruizstudios-c14a7",
  storageBucket: "ruizstudios-c14a7.firebasestorage.app",
  messagingSenderId: "242345899781",
  appId: "1:242345899781:android:4fd92a4cc9ad8f2c7da96c"
};

let authInstance: any;

try {
  const app = initializeApp(firebaseConfig);
  authInstance = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
  console.log('Firebase inicializado!');
} catch (error: any) {
  if (error.code === 'app/already-exists') {
    const app = getApp();
    authInstance = getAuth(app);
    console.log('Firebase já existia');
  }
}

export { authInstance as auth, signOut };