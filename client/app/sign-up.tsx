import { useStore } from '@/contexts/StoreContext';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SignUpScreen() {
  const router = useRouter();
  const { signUp, user } = useStore();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    router.replace('/');
    return null;
  }

  const onSignUpPress = async () => {
    if (!firstName || !lastName || !emailAddress || !password) {
      Alert.alert('Missing fields', 'Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      await signUp(firstName.trim(), lastName.trim(), emailAddress.trim(), password);
      router.replace('/');
    } catch (error: any) {
      Alert.alert('Sign up failed', error?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background justify-center" style={{ padding: 28 }}>
      <View className="items-center mb-8">
        <Text className="text-3xl font-bold text-primary mb-2">Create Account</Text>
        <Text className="text-secondary">Sign up to get started.</Text>
      </View>

      <View className="mb-4">
        <Text className="text-primary font-medium mb-2">First Name</Text>
        <TextInput
          className="w-full bg-surface p-4 rounded-xl text-primary"
          placeholder="John"
          placeholderTextColor="#8F83C7"
          value={firstName}
          onChangeText={setFirstName}
        />
      </View>

      <View className="mb-4">
        <Text className="text-primary font-medium mb-2">Last Name</Text>
        <TextInput
          className="w-full bg-surface p-4 rounded-xl text-primary"
          placeholder="Doe"
          placeholderTextColor="#8F83C7"
          value={lastName}
          onChangeText={setLastName}
        />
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
        className={`w-full py-4 rounded-full items-center mb-10 ${loading ? 'bg-muted' : 'bg-button'}`}
        onPress={onSignUpPress}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#F3EEFF" /> : <Text className="text-primary font-bold text-lg">Create Account</Text>}
      </Pressable>

      <View className="flex-row justify-center">
        <Text className="text-secondary">Already have an account? </Text>
        <Link href="/sign-in">
          <Text className="text-primary font-bold">Login</Text>
        </Link>
      </View>
    </SafeAreaView>
  );
}
