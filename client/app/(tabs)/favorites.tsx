import Header from '@/components/Header';
import { useStore } from '@/contexts/StoreContext';
import { Link } from 'expo-router';
import React from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Favorites() {
  const { wishlist, cartItems, toggleWishlist } = useStore();

  return (
    <SafeAreaView className='flex-1 bg-background' edges={['top']}>
      <Header title='Favorites' showBack showCart cartCount={cartItems.length} />
      <ScrollView className='px-4' showsVerticalScrollIndicator={false}>
        {wishlist.length === 0 ? (
          <View className='mt-20 items-center px-6'>
            <Text className='text-xl font-bold text-primary mb-2'>No favorites yet</Text>
            <Text className='text-secondary text-center mb-6'>Save products you love and find them here later.</Text>
            <Link href='/' asChild>
              <TouchableOpacity className='rounded-full bg-button px-6 py-3'>
                <Text className='text-primary font-semibold'>Browse products</Text>
              </TouchableOpacity>
            </Link>
          </View>
        ) : (
          <View className='space-y-4 py-4'>
            {wishlist.map((product) => (
              <View key={product._id} className='rounded-3xl bg-surface p-4'>
                <Link href={`/product/${product._id}`} asChild>
                  <TouchableOpacity className='flex-row gap-4'>
                    <Image source={{ uri: product.images[0] }} className='w-24 h-24 rounded-3xl' resizeMode='cover' />
                    <View className='flex-1 justify-between'>
                      <View>
                        <Text className='text-lg font-bold text-primary'>{product.name}</Text>
                        <Text className='text-secondary mt-1'>${product.price.toFixed(2)}</Text>
                      </View>
                      <Text className='text-secondary'>{product.sizes?.join(', ') || 'One Size'}</Text>
                    </View>
                  </TouchableOpacity>
                </Link>
                <TouchableOpacity className='mt-4 self-end' onPress={() => toggleWishlist(product)}>
                  <Text className='text-primary font-semibold'>Remove</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}