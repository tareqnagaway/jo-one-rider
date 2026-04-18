import 'react-native-gesture-handler';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { hasSupabaseConfig } from '../src/lib/supabase';

void SplashScreen.preventAutoHideAsync();
WebBrowser.maybeCompleteAuthSession();

const BG = '#1e3a8a';

function SplashGate({ children }: { children: ReactNode }) {
  const { loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      void SplashScreen.hideAsync();
    }
  }, [loading]);

  useEffect(() => {
    if (!hasSupabaseConfig) {
      void SplashScreen.hideAsync();
    }
  }, []);

  // إذا علّق getSession أو الشبكة، ما تبقى الشاشة بيضاء/سبلاش للأبد
  useEffect(() => {
    const t = setTimeout(() => {
      void SplashScreen.hideAsync();
    }, 10000);
    return () => clearTimeout(t);
  }, []);

  return children;
}

function RootStack() {
  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: BG },
          animationDuration: 200,
        }}
      />
    </View>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: BG }}>
      <SafeAreaProvider style={{ flex: 1, backgroundColor: BG }}>
        <AuthProvider>
          <SplashGate>
            <RootStack />
          </SplashGate>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
