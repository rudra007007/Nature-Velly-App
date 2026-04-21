import { useEffect } from 'react'
import { Stack, router } from 'expo-router'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../services/firebase'
import { useAuthStore } from '../store/authStore'
import { getUserFromFirestore } from '../services/authService'
import { View, ActivityIndicator } from 'react-native'

export default function RootLayout() {
  const { setUser } = useAuthStore()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          const userData = await getUserFromFirestore(firebaseUser.uid)
          if (userData) {
            setUser({
              uid: firebaseUser.uid,
              phone: userData.phone,
              name: userData.name,
              address: userData.address,
            })
            router.replace('/(tabs)')
          } else {
            router.replace('/profile-setup')
          }
        } else {
          router.replace('/phone')
        }
      } catch (error) {
        console.error('Auth error:', error)
        router.replace('/phone')
      }
    })

    return () => unsubscribe()
  }, [])

  return (
    <View style={{ flex: 1, backgroundColor: '#0F0F0F', justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator color="#F97316" size="large" />
      <Stack screenOptions={{ headerShown: false }} />
    </View>
  )
}