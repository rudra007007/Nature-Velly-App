import { useEffect } from 'react'
import { Stack, router } from 'expo-router'
import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../services/firebase'
import { useAuthStore } from '../store/authStore'
import { getUserFromFirestore } from '../services/authService'
import { View, ActivityIndicator } from 'react-native'

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const { setUser } = useAuthStore()

  const [fontsLoaded] = useFonts({
    Poppins_400Regular: require('../assets/fonts/Poppins-Regular.ttf'),
    Poppins_500Medium: require('../assets/fonts/Poppins-Medium.ttf'),
    Poppins_600SemiBold: require('../assets/fonts/Poppins-SemiBold.ttf'),
    Poppins_700Bold: require('../assets/fonts/Poppins-Bold.ttf'),
  })

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync()
  }, [fontsLoaded])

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

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0F0F0F', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#F97316" size="large" />
      </View>
    )
  }

  return <Stack screenOptions={{ headerShown: false }} />
}