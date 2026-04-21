import { Link } from 'expo-router';
import { Text, View } from 'react-native';

export default function ModalScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-slate-950 px-6">
      <View className="w-full max-w-md rounded-3xl bg-white p-8">
        <Text className="text-2xl font-bold text-slate-900">Modal</Text>
        <Text className="mt-3 text-base leading-6 text-slate-600">
          The modal route is working.
        </Text>
        <Link href="/" className="mt-6 self-start rounded-full bg-slate-900 px-5 py-3">
          <Text className="font-semibold text-white">Go back</Text>
        </Link>
      </View>
    </View>
  );
}