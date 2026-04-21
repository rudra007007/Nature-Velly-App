import { auth, db } from './firebase'
import { PhoneAuthProvider, signInWithCredential } from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { FirebaseRecaptchaVerifierModal } from 'expo-firebase-recaptcha'

// Send OTP
export const sendOTP = async (
  phoneNumber: string,
  recaptchaRef: React.RefObject<FirebaseRecaptchaVerifierModal>
): Promise<string> => {
  try {
    const provider = new PhoneAuthProvider(auth)
    const verificationId = await provider.verifyPhoneNumber(
      phoneNumber,
      recaptchaRef.current!
    )
    return verificationId
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Verify OTP
export const verifyOTP = async (
  verificationId: string,
  otp: string
) => {
  try {
    const credential = PhoneAuthProvider.credential(verificationId, otp)
    const result = await signInWithCredential(auth, credential)
    return result.user
  } catch (error: any) {
    throw new Error('Invalid OTP. Please try again.')
  }
}

// Check if user profile exists in Firestore
export const checkUserExists = async (uid: string): Promise<boolean> => {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists()
}

// Save new user to Firestore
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
    createdAt: serverTimestamp(), // server time, safer than new Date()
  })
}

// Fetch existing user from Firestore
export const getUserFromFirestore = async (uid: string) => {
  const snap = await getDoc(doc(db, 'users', uid))
  if (snap.exists()) return snap.data()
  return null
}