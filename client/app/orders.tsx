import Header from '@/components/Header';
import { useStore } from '@/contexts/StoreContext';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OrdersScreen() {
  const router = useRouter();
  const { orders, cartItems } = useStore();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <Header title="My Orders" showBack showCart cartCount={cartItems.length} />
      <ScrollView className="px-4" showsVerticalScrollIndicator={false}>
        {orders.length === 0 ? (
          <View className="mt-20 items-center">
            <Text className="text-xl font-bold text-primary mb-2">No orders yet</Text>
            <Text className="text-secondary text-center">Complete checkout to see your orders listed here.</Text>
          </View>
        ) : (
          orders.map((order) => (
            <TouchableOpacity
              key={order._id}
              className="rounded-3xl bg-surface p-4 mb-4"
              onPress={() => router.push({ pathname: '/orders/[id]', params: { id: order._id } })}
            >
              <View className="flex-row justify-between items-center mb-2">
                <Text className="font-bold text-primary">{order.orderNumber}</Text>
                <Text className="text-sm text-secondary">{order.orderStatus}</Text>
              </View>
              <Text className="text-primary mb-1">{order.items.length} item{order.items.length > 1 ? 's' : ''}</Text>
              <Text className="text-secondary">Total: ${order.totalAmount.toFixed(2)}</Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
