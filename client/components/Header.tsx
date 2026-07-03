import { COLORS } from '@/constants'
import { HeaderProps } from '@/constants/types'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import React from 'react'
import { Image, Text, TouchableOpacity, View } from 'react-native'

export default function Header({ title, showBack, showSearch, showCart, showMenu, showLogo, cartCount }: HeaderProps) {
    const router = useRouter();
    const count = cartCount ?? 0;
    return (
    <View className='flex-row items-center justify-between px-4 py-3 bg-surface' >
    {/* left side*/}
    <View className='flex-row items-center flex-1'>
        {showBack && (
            <TouchableOpacity onPress={()=> router.back()}
            className='mr-3'>
            <Ionicons name='arrow-back' size={24} color='#F8F5FF'/>
            </TouchableOpacity>
        )}
        {showMenu && (
            <TouchableOpacity
            className='mr-3'>
            <Ionicons name='menu-outline' size={28} color='#F8F5FF'/>
            </TouchableOpacity>
        )}

        {showLogo ? (
            <View className='flex-1'>
                <Image source={require("@/assets/logo.png")} style={{ width: '100%', height: 24 }} resizeMode='contain' />
            </View>
        ) : title && (
            <Text className='text-xl font-bold text-primary text-center flex-1 mr-8'>{title}</Text>
        )}
        {(!title && !showSearch) && <View className='flex-1'/>}

    </View>


    {/* right side*/}
    <View className='flex-row items-center gap-4'>
        {showSearch && (
            <TouchableOpacity>
            <Ionicons name='search-outline' size={24} color='#F8F5FF'/>
            </TouchableOpacity>
        )}
        {showCart && (
            <TouchableOpacity onPress={()=>router.push('/cart')}>
            <Ionicons name='bag-outline' size={24} color={COLORS.accent}/>
            <View className='absolute -top-1 -right-1 bg-button w-4 h-4 rounded-full items-center justify-center'>
                <Text className='text-primary text-[10px] font-bold'>{count}</Text>
            </View>
            </TouchableOpacity>
        )}
    </View>
    </View>
)
}