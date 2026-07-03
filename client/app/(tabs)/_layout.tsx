import { View, Text } from 'react-native'
import React from 'react'
import { Tabs } from 'expo-router'
import { Feather, Ionicons } from '@expo/vector-icons'
import {COLORS} from '@/constants'

export default function TabLayout() {
  return (
    <Tabs
    screenOptions={{
    headerShown: false,
    tabBarActiveTintColor: '#7C3AED',
    tabBarInactiveTintColor: '#4B5563',
    tabBarShowLabel: false,
    tabBarStyle: {
        backgroundColor: '#0B0A1E',
        height: 56,
        paddingBottom: 8,
        borderTopColor: '#312F6F',
        borderTopWidth: 1,
    }
}}
    >
        <Tabs.Screen name='index' options={{
            tabBarIcon: ({color, focused})=> <Ionicons name =
            {focused ? 'home' : 'home-outline'} size={26} color={color}/>
        }} />

        <Tabs.Screen name='cart' options={{
            tabBarIcon: ({color, focused})=> <Feather name =
            {focused ? 'shopping-cart' : 'shopping-cart'} size={26} color={color}/>
        }} />

        <Tabs.Screen name='favorites' options={{
            tabBarIcon: ({color, focused})=> <Ionicons name =
            {focused ? 'heart' : 'heart-outline'} size={26} color={color}/>
        }} />

        <Tabs.Screen name='profile' options={{
            tabBarIcon: ({color, focused})=> <Ionicons name =
            {focused ? 'person' : 'person-outline'} size={26} color={color}/>
        }} />
    </Tabs>
  )
}