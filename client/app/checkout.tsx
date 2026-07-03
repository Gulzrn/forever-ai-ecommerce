import Header from '@/components/Header';
import { useStore } from '@/contexts/StoreContext';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CheckoutScreen() {
  const router = useRouter();
  const { cartItems, user, completeCheckout } = useStore();
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateValue, setStateValue] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [loading, setLoading] = useState(false);

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cartItems],
  );
  const shippingCost = cartItems.length > 0 ? 8 : 0;
  const totalPrice = subtotal + shippingCost;

  const onPlaceOrder = async () => {
    if (!street || !city || !stateValue || !zipCode || !country) {
      Alert.alert('Incomplete address', 'Please fill in your shipping details.');
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert('Cart is empty', 'Add items before checking out.');
      return;
    }

    setLoading(true);
    try {
      await completeCheckout({ street, city, state: stateValue, zipCode, country }, paymentMethod);
      Alert.alert('Order placed', 'Your order is on the way!');
      router.replace('/orders');
    } catch (error: any) {
      Alert.alert('Checkout failed', error?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <Header title="Checkout" showBack showCart cartCount={cartItems.length} />
      <ScrollView className="px-4" showsVerticalScrollIndicator={false}>
        <View className="mb-6">
          <Text className="text-xl font-bold text-primary mb-2">Shipping details</Text>
          <Text className="text-secondary">Enter the address where you want your order delivered.</Text>
        </View>

        <View className="mb-4">
          <Text className="text-sm text-secondary mb-2">Street address</Text>
          <TextInput value={street} onChangeText={setStreet} placeholder="123 Main Street" placeholderTextColor="#8F83C7" className="w-full bg-surface p-4 rounded-3xl text-primary" />
        </View>
        <View className="mb-4">
          <Text className="text-sm text-secondary mb-2">City</Text>
          <TextInput value={city} onChangeText={setCity} placeholder="New York" placeholderTextColor="#8F83C7" className="w-full bg-surface p-4 rounded-3xl text-primary" />
        </View>
        <View className="mb-4 flex-row gap-3">
          <View className="flex-1">
            <Text className="text-sm text-secondary mb-2">State</Text>
            <TextInput value={stateValue} onChangeText={setStateValue} placeholder="NY" placeholderTextColor="#8F83C7" className="w-full bg-surface p-4 rounded-3xl text-primary" />
          </View>
          <View className="flex-1">
            <Text className="text-sm text-secondary mb-2">Zip Code</Text>
            <TextInput value={zipCode} onChangeText={setZipCode} placeholder="10001" placeholderTextColor="#8F83C7" className="w-full bg-surface p-4 rounded-3xl text-primary" />
          </View>
        </View>
        <View className="mb-6">
          <Text className="text-sm text-secondary mb-2">Country</Text>
          <TextInput value={country} onChangeText={setCountry} placeholder="USA" placeholderTextColor="#8F83C7" className="w-full bg-surface p-4 rounded-3xl text-primary" />
        </View>

        <View className="mb-6">
          <Text className="text-xl font-bold text-primary mb-2">Payment</Text>
          <View className="rounded-3xl bg-surface p-4">
            {['Credit Card', 'PayPal', 'Cash on Delivery'].map((method) => (
              <TouchableOpacity key={method} className={`rounded-3xl p-4 mb-3 ${paymentMethod === method ? 'bg-button' : 'bg-surface2'}`} onPress={() => setPaymentMethod(method)}>
                <Text className={`font-semibold ${paymentMethod === method ? 'text-primary' : 'text-secondary'}`}>{method}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View className="mb-6 rounded-3xl bg-surface p-4">
          <Text className="text-sm text-secondary mb-4">Order summary</Text>
          <View className="flex-row justify-between mb-3">
            <Text className="text-primary">Subtotal</Text>
            <Text className="text-primary">${subtotal.toFixed(2)}</Text>
          </View>
          <View className="flex-row justify-between mb-3">
            <Text className="text-primary">Shipping</Text>
            <Text className="text-primary">${shippingCost.toFixed(2)}</Text>
          </View>
          <View className="border-t border-border pt-3 flex-row justify-between">
            <Text className="font-bold text-primary">Total</Text>
            <Text className="font-bold text-primary">${totalPrice.toFixed(2)}</Text>
          </View>
        </View>

        <TouchableOpacity className="w-full rounded-full bg-button py-4 items-center mb-6" onPress={onPlaceOrder} disabled={loading}>
          {loading ? <ActivityIndicator color="#F3EEFF" /> : <Text className="text-primary font-bold text-lg">Place Order</Text>}
        </TouchableOpacity>

        {!user ? (
          <View className="rounded-3xl bg-surface p-5">
            <Text className="text-primary font-bold mb-2">Sign in for a smoother checkout</Text>
            <Text className="text-secondary mb-4">Save your shipping address and track orders faster.</Text>
            <TouchableOpacity className="rounded-full bg-surface border border-accent py-3 items-center" onPress={() => router.push('/sign-in')}>
              <Text className="text-primary font-bold">Sign In</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
