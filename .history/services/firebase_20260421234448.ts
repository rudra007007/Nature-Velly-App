import { initializeApp, getApps } from 'firebase/app'
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import AsyncStorage from '@react-native-async-storage/async-storage'

const firebaseConfig = {
  apiKey: "AIzaSyDEpr-B5-li5E2OpZ68HJ69BjgIsMDM_XA",
  authDomain: "nature-velly.firebaseapp.com",
  projectId: "nature-velly",
  storageBucket: "nature-velly.firebasestorage.app",
  messagingSenderId: "691304894604",
  appId: "1:691304894604:web:5ca3c5817f7c64ee46eba9",
}

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]

// Use getAuth if initializeAuth already ran (hot reload safety)
let auth: any
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  })
} catch {
  auth = getAuth(app)
}

export { auth }
export const db = getFirestore(app)