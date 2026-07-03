import { ProductCardProps } from '@/constants/types'
import { Link } from 'expo-router'
import React from 'react'
import { Image, Text, TouchableOpacity, View } from 'react-native'

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={`/product/${product._id}`} asChild>
      <TouchableOpacity className='mb-4 rounded-3xl bg-surface overflow-hidden shadow-sm border border-border'>
        <Image source={{ uri: product.images[0] }} className='w-full h-56' resizeMode='cover' />
        <View className='p-4'>
          <View className='flex-row justify-between items-start mb-2'>
            <View className='flex-1'>
              <Text className='text-lg font-bold text-primary'>{product.name}</Text>
              <Text className='text-sm text-secondary mt-1 line-clamp-2'>{product.description}</Text>
            </View>
            {product.comparePrice ? (
              <View className='bg-accent px-2 py-1 rounded-full'>
                <Text className='text-[10px] font-bold uppercase text-primary'>Sale</Text>
              </View>
            ) : null}
          </View>

          <View className='flex-row items-center justify-between'>
            <View>
              <Text className='text-primary font-bold'>${product.price.toFixed(2)}</Text>
              {product.comparePrice ? (
                <Text className='text-sm text-secondary line-through'>${product.comparePrice.toFixed(2)}</Text>
              ) : null}
            </View>
            <Text className='text-sm text-secondary'>{Array.isArray(product.sizes) ? product.sizes[0] : 'One Size'}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Link>
  )
}