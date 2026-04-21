import { useEffect } from 'react'
import { Stack, router, SplashScreen } from 'expo-router'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../services/firebase'
import { useAuthStore } from '../store/authStore'
import { getUserFromFirestore } from '../services/authService'
import { View, ActivityIndicator } from 'react-native'
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins'

// Keep splash screen visible until fonts are ready
SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const { setUser, setLoading, isLoading } = useAuthStore()

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  })

  // Hide splash once fonts are loaded
  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync()
    }
  }, [fontsLoaded])

  // Auth state listener
  useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    try {
      setLoading(true)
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
      router.replace('/phone') // fallback on any error
    } finally {
      setLoading(false) // always runs no matter what
    }
  })

  return () => unsubscribe()
}, [])

  // Wait for fonts before rendering anything
    if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0F0F0F', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#F97316" size="large" />
      </View>
    )
}

  return <Stack screenOptions={{ headerShown: false }} />
}