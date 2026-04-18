import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../src/context/AuthContext';
import { hasSupabaseConfig } from '../src/lib/supabase';

const PRIMARY = '#1e3a8a';

export default function Index() {
  const { session, loading } = useAuth();

  if (!hasSupabaseConfig) {
    return (
      <View style={styles.center}>
        <Text style={styles.warnTitle}>إعداد ناقص</Text>
        <Text style={styles.warnText}>
          أنشئ ملف ‎.env‎ في جذر المشروع وانسخ من ‎.env.example‎ ثم ضع EXPO_PUBLIC_SUPABASE_URL و
          EXPO_PUBLIC_SUPABASE_ANON_KEY ثم أعد تشغيل ‎npx expo start‎
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#C5A059" />
        <Text style={styles.muted}>جاري التحميل...</Text>
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/sign-in" />;
  }
  return <Redirect href="/home" />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  warnTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
  },
  warnText: {
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    lineHeight: 22,
  },
  muted: {
    color: 'rgba(255,255,255,0.75)',
    marginTop: 12,
  },
});
