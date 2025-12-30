import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider } from '@/contexts/AuthContext';
import { WalletProvider } from '@/contexts/WalletContext';
import { TransactionProvider } from '@/contexts/TransactionContext';
import { AuthGuard } from '@/components/AuthGuard';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <WalletProvider>
        <TransactionProvider>
          <AuthGuard>
            <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
              <Stack>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="login" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
                <Stack.Screen name="send" options={{ presentation: 'modal', title: 'Send Money' }} />
                <Stack.Screen name="qr-scan" options={{ presentation: 'modal', title: 'Scan QR Code' }} />
                <Stack.Screen name="profile" options={{ presentation: 'modal', title: 'Profile' }} />
                <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
              </Stack>
              <StatusBar style="auto" />
            </ThemeProvider>
          </AuthGuard>
        </TransactionProvider>
      </WalletProvider>
    </AuthProvider>
  );
}
