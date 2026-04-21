import { auth, db } from './firebase'
import {
  PhoneAuthProvider,
  signInWithCredential,
  RecaptchaVerifier,
  signInWithPhoneNumber
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'

// Send OTP
export const sendOTP = async (phoneNumber: string) => {
  const recaptcha = new RecaptchaVerifier(auth, 'recaptcha-container', {
    size: 'invisible',
  })
  const confirmation = await signInWithPhoneNumber(auth, phoneNumber, recaptcha)
  return confirmation
}

// Verify OTP
export const verifyOTP = async (confirmation: any, otp: string) => {
  const result = await confirmation.confirm(otp)
  return result.user
}

// Save user to Firestore
export const saveUserToFirestore = async (
  uid: string,
  name: string,
  phone: string,
  address: string
) => {
  await setDoc(doc(db, 'users', uid), {
    uid,
    name,
    phone,
    address,
    createdAt: new Date(),
  })
}

// Check if user already exists
export const checkUserExists = async (uid: string) => {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists()
}