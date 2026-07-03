import Header from '@/components/Header';
import { useStore } from '@/contexts/StoreContext';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OrderDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { getOrderById, cartItems } = useStore();
  const order = getOrderById(params.id as string);

  if (!order) {
    return (
      <SafeAreaView className="flex-1 bg-background" edges={['top']}>
        <Header title="Order" showBack />
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-lg font-bold text-primary">Order not found</Text>
          <Text className="text-secondary text-center mt-2">Check your recent orders or return home.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <Header title="Order details" showBack showCart cartCount={cartItems.length} />
      <ScrollView className="px-4" showsVerticalScrollIndicator={false}>
        <View className="rounded-3xl bg-surface p-4 mb-4">
          <Text className="text-primary font-bold text-lg mb-2">Order {order.orderNumber}</Text>
          <Text className="text-secondary mb-1">Status: {order.orderStatus}</Text>
          <Text className="text-secondary">Placed on {new Date(order.createdAt).toLocaleDateString()}</Text>
        </View>

        <View className="rounded-3xl bg-surface p-4 mb-4">
          <Text className="text-primary font-bold text-lg mb-2">Shipping address</Text>
          <Text className="text-primary">{order.shippingAddress.street}</Text>
          <Text className="text-secondary">{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</Text>
          <Text className="text-secondary">{order.shippingAddress.country}</Text>
        </View>

        <View className="rounded-3xl bg-surface p-4 mb-4">
          <Text className="text-primary font-bold text-lg mb-2">Items</Text>
          {order.items.map((item) => (
            <View key={`${item.name}-${item.size}`} className="mb-4">
              <Text className="text-primary font-semibold">{item.name}</Text>
              <Text className="text-secondary">Size: {item.size || 'One Size'}</Text>
              <Text className="text-secondary">Qty: {item.quantity}</Text>
              <Text className="text-secondary mt-1">Price: ${item.price.toFixed(2)}</Text>
            </View>
          ))}
        </View>

        <View className="rounded-3xl bg-surface p-4 mb-8">
          <View className="flex-row justify-between mb-2">
            <Text className="text-primary">Subtotal</Text>
            <Text className="text-primary">${order.subtotal.toFixed(2)}</Text>
          </View>
          <View className="flex-row justify-between mb-2">
            <Text className="text-primary">Shipping</Text>
            <Text className="text-primary">${order.shippingCost.toFixed(2)}</Text>
          </View>
          <View className="border-t border-border pt-2 flex-row justify-between">
            <Text className="font-bold text-primary">Total</Text>
            <Text className="font-bold text-primary">${order.totalAmount.toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
