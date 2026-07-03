import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/Header';
import { useStore } from '../../contexts/StoreContext';

export default function Profile() {
  const router = useRouter();
  const { cartItems, user, orders, wishlist, signOut } = useStore();

  return (
    <SafeAreaView className='flex-1 bg-background' edges={['top']}>
      <Header title='Profile' showBack showCart cartCount={cartItems.length} />
      <ScrollView className='px-4' showsVerticalScrollIndicator={false}>
        <View className='mt-6 rounded-3xl bg-surface p-4'>
          {user ? (
            <>
              <Text className='text-xl font-bold text-primary'>Welcome back, {user.firstName || user.name}!</Text>
              <Text className='text-secondary mt-2'>Email: {user.email}</Text>
              <Text className='text-secondary mt-1'>Member since: {new Date(user.createdAt).toLocaleDateString()}</Text>
            </>
          ) : (
            <>
              <Text className='text-xl font-bold text-primary'>Welcome!</Text>
              <Text className='text-secondary mt-2'>Sign in to keep track of your orders, wishlist, and checkout faster.</Text>
              <TouchableOpacity className='mt-4 rounded-full bg-button px-6 py-3 items-center' onPress={() => router.push('/sign-in')}>
                <Text className='text-primary font-semibold'>Sign In</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <View className='mt-6 space-y-4'>
          <View className='rounded-3xl bg-surface p-4'>
            <Text className='text-lg font-bold text-primary'>Account details</Text>
            <View className='mt-4 space-y-2'>
              <Text className='text-secondary'>Orders: {orders.length}</Text>
              <Text className='text-secondary'>Wishlist items: {wishlist.length}</Text>
              <Text className='text-secondary'>Saved addresses: 1</Text>
            </View>
          </View>

          <View className='rounded-3xl bg-surface p-4'>
            <Text className='text-lg font-bold text-primary'>Quick actions</Text>
            <View className='mt-4 space-y-3'>
              <TouchableOpacity className='rounded-3xl bg-surface2 p-4' onPress={() => router.push('/orders')}>
                <Text className='text-primary font-semibold'>View orders</Text>
              </TouchableOpacity>
              <TouchableOpacity className='rounded-3xl bg-surface2 p-4' onPress={() => router.push('/favorites')}>
                <Text className='text-primary font-semibold'>Open wishlist</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className='rounded-3xl bg-surface2 p-4'
                onPress={() => {
                  signOut();
                  router.push('/sign-in');
                }}
              >
                <Text className='text-accent font-semibold'>Sign out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
