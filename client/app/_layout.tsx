import { StoreProvider } from '@/contexts/StoreContext';
import { Stack } from 'expo-router';

import '@/global.css';

export default function RootLayout() {
  return (
    <StoreProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </StoreProvider>
  );
}
