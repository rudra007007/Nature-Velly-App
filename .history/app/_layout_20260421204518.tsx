import { useEffect } from 'react'
import { Stack, router } from 'expo-router'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../services/firebase'
import { useAuthStore } from '../store/authStore'
import { getUserFromFirestore } from '../services/authService'
import { View, ActivityIndicator } from 'react-native'

export default function RootLayout() {
  const { isLoggedIn, setUser, setLoading, isLoading } = useAuthStore()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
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
      setLoading(false)
    })

    return () => unsubscribe() // cleanup on unmount
  }, [])

  if (isLoading) {
    return (
      <View className="flex-1 bg-background justify-center items-center">
        <ActivityIndicator color="#F97316" size="large" />
      </View>
    )
  }

  return <Stack screenOptions={{ headerShown: false }} />
}

import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import { SplashScreen, Stack } from 'expo-router';
import { useEffect } from 'react';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return <Stack screenOptions={{ headerShown: false }} />;
}