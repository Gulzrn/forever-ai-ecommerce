import { BANNERS } from '@/assets/assets';
import CategoryItem from '@/components/CategoryItem';
import Header from '@/components/Header';
import ProductCard from '@/components/ProductCard';
import { CATEGORIES } from '@/constants';
import type { Product } from '@/constants/types';
import { useStore } from '@/contexts/StoreContext';
import { getProducts } from '@/services/api';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function Home() {
  const { cartItems } = useStore();
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const [activeCategory, setActiveCategory]       = useState('All');
  const [products, setProducts]                   = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts]     = useState(true);

  const categories = [
    { id: 'all', name: 'All', icon: 'grid-outline' },
    ...CATEGORIES,
  ];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoadingProducts(true);
        const cat  = activeCategory === 'All' ? undefined : activeCategory;
        const data = await getProducts(cat);

        const mapped: Product[] = data.map((p: any) => ({
          _id:         p.id,
          name:        p.name,
          description: p.description || '',
          price:       p.price,
          stock:       p.stock,
          category:    p.category,
          image:       p.image_url || 'https://placehold.co/300x300/png',
          images:      [p.image_url || 'https://placehold.co/300x300/png'],
          sizes:       ['One Size'],
          isFeatured:  false,
          rating:      4.0,
          ratings:     { average: 4.0, count: 0 },
          reviews:     [],
          createdAt:   p.created_at,
        }));

        setProducts(mapped);
      } catch (error) {
        console.error('Failed to load products:', error);
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchProducts();
  }, [activeCategory]);

  const featuredProducts = products.slice(0, 4);

  return (
    <SafeAreaView className='flex-1 bg-background' edges={['top']}>
      <Header
        title='ZAREEN'
        showMenu
        showCart
        showLogo
        cartCount={cartItems.length}
      />

      <ScrollView
        className='px-4'
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >

        {/* ── Banners ── */}
        <View className='mb-6'>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            className='w-full h-44 rounded-3xl overflow-hidden'
            scrollEventThrottle={16}
            decelerationRate='fast'
            snapToAlignment='center'
            nestedScrollEnabled={true}
            onScroll={(e) => {
              const slide = Math.round(
                e.nativeEvent.contentOffset.x /
                e.nativeEvent.layoutMeasurement.width
              );
              if (slide !== activeBannerIndex) setActiveBannerIndex(slide);
            }}
          >
            {BANNERS.map((banner) => (
              <View
                key={banner.id}
                className='relative h-44 rounded-3xl overflow-hidden bg-surface'
                style={{ width: width - 32 }}
              >
                <Image
                  source={{ uri: banner.image }}
                  className='w-full h-full'
                  resizeMode='cover'
                />
                <View className='absolute inset-0 bg-black/30' />
                <View className='absolute bottom-4 left-4 z-10'>
                  <Text className='text-primary text-2xl font-bold'>
                    {banner.title}
                  </Text>
                  <Text className='text-secondary text-sm font-medium'>
                    {banner.subtitle}
                  </Text>
                  <TouchableOpacity
                    className='mt-3 rounded-full bg-button px-4 py-2'
                    onPress={() => setActiveCategory('All')}
                  >
                    <Text className='text-primary font-bold text-xs'>
                      Shop now
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>

          <View className='flex-row justify-center mt-3 gap-2'>
            {BANNERS.map((_, index) => (
              <View
                key={index}
                className={`h-2 rounded-full ${
                  index === activeBannerIndex
                    ? 'w-6 bg-accent'
                    : 'w-2 bg-surface2'
                }`}
              />
            ))}
          </View>
        </View>

        {/* ── Categories ── */}
        <View className='mb-6'>
          <Text className='text-xl font-bold text-primary mb-4'>
            Categories
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            nestedScrollEnabled={true}
          >
            {categories.map((cat: any) => (
              <CategoryItem
                key={cat.id}
                item={cat}
                isSelected={activeCategory === cat.name}
                onPress={() => setActiveCategory(cat.name)}
              />
            ))}
          </ScrollView>
        </View>

        {/* ── Loading ── */}
        {loadingProducts && (
          <View className='py-12 items-center'>
            <ActivityIndicator size='large' color='#667eea' />
            <Text className='text-secondary mt-3 text-sm'>
              Loading products...
            </Text>
          </View>
        )}

        {/* ── Featured picks ── */}
        {!loadingProducts && featuredProducts.length > 0 && (
          <View className='mb-6'>
            <View className='flex-row justify-between items-center mb-4'>
              <View>
                <Text className='text-xl font-bold text-primary'>
                  Featured picks
                </Text>
                <Text className='text-sm text-secondary'>
                  Top products for you
                </Text>
              </View>
              <TouchableOpacity onPress={() => setActiveCategory('All')}>
                <Text className='text-primary text-sm font-semibold'>
                  See all
                </Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: 16 }}
              nestedScrollEnabled={true}
            >
              {featuredProducts.map((product) => (
                <View key={product._id} className='w-72'>
                  <ProductCard product={product} />
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* ── All products ── */}
        {!loadingProducts && (
          <View className='mb-12'>
            <View className='flex-row justify-between items-center mb-4'>
              <Text className='text-xl font-bold text-primary'>
                {activeCategory === 'All'
                  ? 'All Products'
                  : `${activeCategory.charAt(0).toUpperCase() +
                      activeCategory.slice(1)} picks`}
              </Text>
              <Text className='text-secondary text-sm'>
                {products.length} items
              </Text>
            </View>

            {products.length === 0 ? (
              <View className='py-12 items-center'>
                <Text className='text-secondary text-base'>
                  No products found.
                </Text>
                <Text className='text-secondary text-sm mt-1'>
                  Add products from the admin panel.
                </Text>
              </View>
            ) : (
              <View>
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </View>
            )}
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}