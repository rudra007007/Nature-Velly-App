import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyDEpr-B5-li5E2OpZ68HJ69BjgIsMDM_XA",
  authDomain: "nature-velly.firebaseapp.com",
  projectId: "nature-velly",
  storageBucket: "nature-velly.firebasestorage.app",
  messagingSenderId: "691304894604",
  appId: "1:691304894604:web:5ca3c5817f7c64ee46eba9",
}

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]

export const auth = getAuth(app)
export const db = getFirestore(app)