import { Link } from 'expo-router';
import { Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <View className="w-full max-w-md rounded-3xl bg-slate-900 p-8">
        <Text className="text-3xl font-bold text-white">NativeWind is running</Text>
        <Text className="mt-3 text-base leading-6 text-slate-300">
          This screen is intentionally minimal so the preview stays stable while the styling setup
          is verified.
        </Text>
        <Link href="/modal" className="mt-6 self-start rounded-full bg-cyan-400 px-5 py-3">
          <Text className="font-semibold text-slate-950">Open modal</Text>
        </Link>
      </View>
    </View>
  );
}
