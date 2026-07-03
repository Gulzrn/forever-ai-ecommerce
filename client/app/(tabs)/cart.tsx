import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/Header';
import { useStore } from '../../contexts/StoreContext';

export default function Cart() {
  const router = useRouter();
  const { cartItems, updateCartQuantity, removeFromCart, clearCart } = useStore();

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cartItems],
  );
  const shippingCost = cartItems.length > 0 ? 8 : 0;
  const total = subtotal + shippingCost;

  return (
    <SafeAreaView className='flex-1 bg-background' edges={['top']}>
      <Header title='My Cart' showBack showCart cartCount={cartItems.length} />
      <ScrollView className='px-4' showsVerticalScrollIndicator={false}>
        {cartItems.length === 0 ? (
          <View className='mt-20 items-center px-6'>
            <Text className='text-xl font-bold text-primary mb-2'>Your cart is empty</Text>
            <Text className='text-secondary text-center mb-6'>Add items to your cart and continue shopping.</Text>
            <TouchableOpacity className='rounded-full bg-button px-6 py-3' onPress={() => router.push('/')}>
              <Text className='text-primary font-semibold'>Continue Shopping</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className='space-y-4 py-4'>
            {cartItems.map((item) => (
              <View key={`${item.product._id}-${item.size}`} className='rounded-3xl bg-surface p-4'>
                <View className='flex-row gap-4'>
                  <Image source={{ uri: item.product.images[0] }} className='w-24 h-24 rounded-3xl' resizeMode='cover' />
                  <View className='flex-1 justify-between'>
                    <View>
                      <Text className='text-lg font-bold text-primary'>{item.product.name}</Text>
                      <Text className='text-secondary mt-1'>Size: {item.size}</Text>
                      <Text className='text-secondary mt-1'>${item.product.price.toFixed(2)}</Text>
                    </View>
                    <View className='flex-row items-center gap-3 mt-3'>
                      <TouchableOpacity
                        className='w-10 h-10 rounded-full bg-surface border border-border items-center justify-center'
                        onPress={() => updateCartQuantity(item.product._id, item.size, item.quantity - 1)}
                      >
                        <Text className='text-primary text-lg'>−</Text>
                      </TouchableOpacity>
                      <Text className='text-base font-bold text-primary'>{item.quantity}</Text>
                      <TouchableOpacity
                        className='w-10 h-10 rounded-full bg-surface border border-border items-center justify-center'
                        onPress={() => updateCartQuantity(item.product._id, item.size, item.quantity + 1)}
                      >
                        <Text className='text-primary text-lg'>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
                <TouchableOpacity className='mt-4 self-end' onPress={() => removeFromCart(item.product._id, item.size)}>
                  <Text className='text-accent font-semibold'>Remove</Text>
                </TouchableOpacity>
              </View>
            ))}

            <View className='rounded-3xl bg-surface p-4'>
              <View className='flex-row justify-between mb-3'>
                <Text className='text-primary'>Subtotal</Text>
                <Text className='text-primary'>${subtotal.toFixed(2)}</Text>
              </View>
              <View className='flex-row justify-between mb-3'>
                <Text className='text-primary'>Shipping</Text>
                <Text className='text-primary'>${shippingCost.toFixed(2)}</Text>
              </View>
              <View className='border-t border-border pt-3 flex-row justify-between'>
                <Text className='font-bold text-primary'>Total</Text>
                <Text className='font-bold text-primary'>${total.toFixed(2)}</Text>
              </View>
            </View>

            <TouchableOpacity className='w-full rounded-full bg-button py-4 items-center mb-3' onPress={() => router.push('/checkout')}>
              <Text className='text-primary font-bold text-lg'>Checkout</Text>
            </TouchableOpacity>
            <TouchableOpacity className='w-full rounded-full border border-border py-4 items-center' onPress={clearCart}>
              <Text className='text-primary font-bold'>Clear Cart</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}