import { Text, View } from 'react-native';

export default function TabTwoScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-slate-100 px-6">
      <View className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8">
        <Text className="text-2xl font-bold text-slate-900">Explore</Text>
        <Text className="mt-3 text-base leading-6 text-slate-600">
          This tab is now simplified so it cannot crash the preview while NativeWind is being
          validated.
        </Text>
      </View>
    </View>
  );
}
