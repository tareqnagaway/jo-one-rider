import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../src/context/AuthContext';
import { hasSupabaseConfig, supabase } from '../src/lib/supabase';

const PRIMARY = '#1e3a8a';
const GOLD = '#C5A059';

export default function HomeScreen() {
  const router = useRouter();
  const { session, signOut } = useAuth();
  const [liveMsg, setLiveMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      router.replace('/sign-in');
    }
  }, [session, router]);

  useEffect(() => {
    if (!session?.user?.id || !hasSupabaseConfig) return;
    const uid = session.user.id;
    const ch = supabase
      .channel(`mobile_rides_${uid}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'rides',
          filter: `passenger_id=eq.${uid}`,
        },
        (payload) => {
          setLiveMsg(
            payload.eventType === 'INSERT'
              ? 'طلب رحلة جديد مسجّل'
              : 'تحديث على رحلتك'
          );
        }
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(ch);
    };
  }, [session?.user?.id]);

  const onSignOut = useCallback(async () => {
    await signOut();
    setLiveMsg(null);
    router.replace('/sign-in');
  }, [signOut, router]);

  if (!session) {
    return null;
  }

  return (
    <SafeAreaView style={styles.shell} edges={['top', 'bottom']}>
      <Text style={styles.brand}>JO ONE</Text>
      <Text style={styles.sub}>مرحبًا، {session.user.email ?? 'راكب'}</Text>
      {liveMsg ? (
        <View style={styles.livePill}>
          <Text style={styles.liveText}>ريل تايم: {liveMsg}</Text>
        </View>
      ) : (
        <Text style={styles.muted}>جاهز لاستقبال تحديثات الرحلات لحظيًا</Text>
      )}
      <Pressable
        style={({ pressed }) => [
          styles.btnSecondary,
          pressed && { opacity: 0.85 },
        ]}
        onPress={onSignOut}
      >
        <Text style={styles.btnSecondaryText}>تسجيل الخروج</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: PRIMARY,
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  brand: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  sub: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginBottom: 28,
  },
  btnSecondary: {
    marginTop: 24,
    padding: 14,
    alignItems: 'center',
  },
  btnSecondaryText: {
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '700',
  },
  muted: {
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    marginTop: 8,
  },
  livePill: {
    marginTop: 16,
    backgroundColor: 'rgba(255,255,255,0.12)',
    padding: 12,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: GOLD,
  },
  liveText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
});
