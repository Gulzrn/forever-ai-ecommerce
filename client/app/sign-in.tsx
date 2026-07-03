import { useStore } from '@/contexts/StoreContext';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SignInScreen() {
  const router = useRouter();
  const { signIn, user } = useStore();
  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    router.replace('/');
    return null;
  }

  const onSignInPress = async () => {
    if (!emailAddress || !password) {
      Alert.alert('Missing fields', 'Fill in your email and password.');
      return;
    }

    setLoading(true);
    try {
      await signIn(emailAddress.trim(), password);
      router.replace('/');
    } catch (error: any) {
      Alert.alert('Sign in failed', error?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background justify-center" style={{ padding: 28 }}>
      <View className="items-center mb-8">
        <Text className="text-3xl font-bold text-primary mb-2">Welcome Back</Text>
        <Text className="text-secondary">Sign in to continue shopping.</Text>
      </View>

      <View className="mb-4">
        <Text className="text-primary font-medium mb-2">Email</Text>
        <TextInput
          className="w-full bg-surface p-4 rounded-xl text-primary"
          placeholder="user@example.com"
          placeholderTextColor="#8F83C7"
          autoCapitalize="none"
          keyboardType="email-address"
          value={emailAddress}
          onChangeText={setEmailAddress}
        />
      </View>

      <View className="mb-6">
        <Text className="text-primary font-medium mb-2">Password</Text>
        <TextInput
          className="w-full bg-surface p-4 rounded-xl text-primary"
          placeholder="********"
          placeholderTextColor="#8F83C7"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
      </View>

      <Pressable
        className={`w-full py-4 rounded-full items-center mb-10 ${loading || !emailAddress || !password ? 'bg-muted' : 'bg-button'}`}
        onPress={onSignInPress}
        disabled={loading || !emailAddress || !password}
      >
        {loading ? <ActivityIndicator color="#F3EEFF" /> : <Text className="text-primary font-bold text-lg">Sign In</Text>}
      </Pressable>

      <View className="flex-row justify-center">
        <Text className="text-secondary">Don&apos;t have an account? </Text>
        <Link href="/sign-up">
          <Text className="text-primary font-bold">Sign up</Text>
        </Link>
      </View>
    </SafeAreaView>
  );
}
