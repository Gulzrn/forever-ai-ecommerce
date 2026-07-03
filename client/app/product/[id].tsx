import Header from '@/components/Header';
import { useStore } from '@/contexts/StoreContext';
import { getProduct } from '@/services/api';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProductDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { addToCart, toggleWishlist, isInWishlist, cartItems } = useStore();

  const [product, setProduct]       = useState<any>(null);
  const [loading, setLoading]       = useState(true);
  const [selectedSize, setSelectedSize] = useState('One Size');
  const [quantity, setQuantity]     = useState(1);

  // ── Fetch real product from backend ──────────────────
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const data = await getProduct(params.id as string);

        // Map backend response to app format
        const mapped = {
          _id:         data.id,
          name:        data.name,
          description: data.description || 'No description available.',
          price:       data.price,
          stock:       data.stock,
          category:    data.category || 'General',
          image:       data.image_url || 'https://placehold.co/300x300/png',
          images:      [data.image_url || 'https://placehold.co/300x300/png'],
          sizes:       ['One Size'],
          rating:      4.0,
          createdAt:   data.created_at,
          is_active:   data.is_active,
        };

        setProduct(mapped);
        setSelectedSize('One Size');
      } catch (error: any) {
        console.error('Failed to load product:', error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) fetchProduct();
  }, [params.id]);

  const inWishlist      = product ? isInWishlist(product._id) : false;
  const availableSizes  = product?.sizes ?? ['One Size'];

  // ── Loading state ─────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView className='flex-1 bg-background' edges={['top']}>
        <Header title='Product' showBack />
        <View className='flex-1 items-center justify-center'>
          <ActivityIndicator size='large' color='#667eea' />
          <Text className='text-secondary mt-3'>Loading product...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Not found state ───────────────────────────────────
  if (!product) {
    return (
      <SafeAreaView className='flex-1 bg-background' edges={['top']}>
        <Header title='Product' showBack />
        <View className='flex-1 items-center justify-center px-6'>
          <Text className='text-lg font-bold text-primary'>
            Product not found
          </Text>
          <Text className='text-secondary text-center mt-2'>
            Check back later or return to the shop.
          </Text>
          <TouchableOpacity
            className='mt-6 bg-button px-6 py-3 rounded-full'
            onPress={() => router.back()}
          >
            <Text className='text-primary font-bold'>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const onAddToCart = () => {
    if (product.stock === 0) {
      Alert.alert('Out of stock', 'This product is currently unavailable.');
      return;
    }
    addToCart(product, selectedSize, quantity);
    Alert.alert('Added to cart', `${product.name} has been added to your cart.`);
  };

  const onToggleWishlist = () => {
    toggleWishlist(product);
    Alert.alert(
      inWishlist ? 'Removed from wishlist' : 'Added to wishlist',
      inWishlist
        ? `${product.name} was removed from your wishlist.`
        : `${product.name} is now on your wishlist.`
    );
  };

  const subtotal       = (product.price * quantity).toFixed(2);
  const categoryLabel  = typeof product.category === 'string'
    ? product.category
    : product.category?.name || 'General';

  return (
    <SafeAreaView className='flex-1 bg-background' edges={['top']}>
      <Header
        title='Product'
        showBack
        showCart
        cartCount={cartItems.length}
      />
      <ScrollView className='px-4' showsVerticalScrollIndicator={false}>

        {/* ── Product Image ── */}
        <View className='rounded-[34px] overflow-hidden bg-surface h-96 mb-6'>
          <Image
            source={{ uri: product.images[0] }}
            className='w-full h-full'
            resizeMode='cover'
          />
        </View>

        {/* ── Name, Category, Price ── */}
        <View className='mb-4'>
          <Text className='text-3xl font-bold text-primary mb-2'>
            {product.name}
          </Text>
          <Text className='text-sm text-secondary uppercase tracking-[0.3em] mb-2'>
            {categoryLabel}
          </Text>
          <Text className='text-2xl font-bold text-primary'>
            ${product.price.toFixed(2)}
          </Text>
        </View>

        {/* ── Product Details ── */}
        <View className='rounded-3xl bg-surface p-4 mb-6'>
          <Text className='text-base text-primary font-semibold mb-2'>
            Product details
          </Text>
          <View className='space-y-2'>
            <Text className='text-secondary'>
              • Stock:{' '}
              {product.stock > 0
                ? `${product.stock} available`
                : 'Out of stock'}
            </Text>
            <Text className='text-secondary'>
              • Size options: {availableSizes.join(', ')}
            </Text>
            <Text className='text-secondary'>
              • Category: {categoryLabel}
            </Text>
            {product.createdAt && (
              <Text className='text-secondary'>
                • Added:{' '}
                {new Date(product.createdAt).toLocaleDateString()}
              </Text>
            )}
          </View>
        </View>

        {/* ── Description ── */}
        <View className='mb-6'>
          <Text className='text-lg font-bold text-primary mb-3'>
            Description
          </Text>
          <Text className='text-secondary leading-7'>
            {product.description}
          </Text>
        </View>

        {/* ── Size ── */}
        <View className='mb-6'>
          <Text className='text-sm text-secondary uppercase tracking-[0.3em] mb-3'>
            Size
          </Text>
          <View className='flex-row flex-wrap gap-2'>
            {availableSizes.map((size: string) => (
              <TouchableOpacity
                key={size}
                className={`rounded-full border px-4 py-3 ${
                  selectedSize === size
                    ? 'bg-accent border-accent'
                    : 'bg-background border-border'
                }`}
                onPress={() => setSelectedSize(size)}
              >
                <Text
                  className={`${
                    selectedSize === size ? 'text-surface' : 'text-secondary'
                  } font-semibold`}
                >
                  {size}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Quantity ── */}
        <View className='mb-6'>
          <Text className='text-sm text-secondary uppercase tracking-[0.3em] mb-3'>
            Quantity
          </Text>
          <View className='flex-row items-center gap-4'>
            <TouchableOpacity
              className='w-12 h-12 rounded-full bg-surface items-center justify-center'
              onPress={() => setQuantity(Math.max(1, quantity - 1))}
            >
              <Text className='text-xl text-primary'>−</Text>
            </TouchableOpacity>
            <Text className='text-lg font-bold text-primary'>{quantity}</Text>
            <TouchableOpacity
              className='w-12 h-12 rounded-full bg-surface items-center justify-center'
              onPress={() =>
                setQuantity(Math.min(product.stock, quantity + 1))
              }
            >
              <Text className='text-xl text-primary'>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Subtotal ── */}
        <View className='mb-6 p-4 rounded-3xl bg-surface'>
          <Text className='text-sm text-secondary mb-2'>Subtotal</Text>
          <Text className='text-xl font-bold text-primary'>${subtotal}</Text>
        </View>

        {/* ── Actions ── */}
        <View className='mb-8 space-y-3'>
          <TouchableOpacity
            className={`w-full rounded-full py-4 items-center ${
              product.stock === 0 ? 'bg-muted' : 'bg-button'
            }`}
            onPress={onAddToCart}
            disabled={product.stock === 0}
          >
            <Text className='text-primary text-lg font-bold'>
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className='w-full rounded-full border border-accent py-4 items-center'
            onPress={onToggleWishlist}
          >
            <Text
              className={`text-lg font-bold ${
                inWishlist ? 'text-secondary' : 'text-accent'
              }`}
            >
              {inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
            </Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}