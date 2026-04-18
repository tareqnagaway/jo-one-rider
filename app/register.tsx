import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandLogo } from '../src/components/BrandLogo';
import { useAuth } from '../src/context/AuthContext';
import { useContentWidth } from '../src/lib/layout';

const PRIMARY = '#1e3a8a';
const GOLD = '#C5A059';

export default function RegisterScreen() {
  const router = useRouter();
  const contentW = useContentWidth(480);
  const { signUp } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = useCallback(async () => {
    if (!email.trim() || !password || password.length < 6) {
      setError('بريد صحيح وكلمة مرور 6 أحرف على الأقل');
      return;
    }
    setBusy(true);
    setError(null);
    const { error: e } = await signUp(email.trim(), password, fullName.trim());
    if (e) setError(e.message);
    else router.replace('/sign-in');
    setBusy(false);
  }, [email, password, fullName, signUp, router]);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SafeAreaView style={styles.shell} edges={['top', 'bottom']}>
        <View style={[styles.inner, { width: contentW, alignSelf: 'center' }]}>
          <View style={styles.logoRow}>
            <BrandLogo height={88} />
          </View>
          <Text style={styles.title}>إنشاء حساب</Text>

          <TextInput
            style={styles.input}
            placeholder="الاسم (اختياري)"
            placeholderTextColor="#94a3b8"
            value={fullName}
            onChangeText={setFullName}
            textAlign="right"
          />
          <TextInput
            style={styles.input}
            placeholder="البريد الإلكتروني"
            placeholderTextColor="#94a3b8"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            textAlign="right"
          />
          <TextInput
            style={styles.input}
            placeholder="كلمة المرور"
            placeholderTextColor="#94a3b8"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            textAlign="right"
          />
          {error ? <Text style={styles.err}>{error}</Text> : null}

          <Pressable
            style={({ pressed }) => [styles.btn, pressed && { opacity: 0.92 }]}
            onPress={onSubmit}
            disabled={busy}
          >
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>إنشاء الحساب</Text>
            )}
          </Pressable>

          <Link href="/sign-in" asChild>
            <Pressable style={styles.linkBtn}>
              <Text style={styles.linkTxt}>تسجيل الدخول</Text>
            </Pressable>
          </Link>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shell: {
    flex: 1,
    backgroundColor: PRIMARY,
    justifyContent: 'center',
  },
  inner: { paddingHorizontal: 12, paddingVertical: 6 },
  logoRow: { alignItems: 'center', marginBottom: 4 },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 14,
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#fff',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    width: '100%',
  },
  btn: {
    backgroundColor: GOLD,
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 4,
    width: '100%',
  },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  linkBtn: { paddingVertical: 8, alignItems: 'center' },
  linkTxt: {
    color: 'rgba(255,255,255,0.9)',
    textDecorationLine: 'underline',
    fontSize: 13,
    fontWeight: '600',
  },
  err: { color: '#fecaca', textAlign: 'center', marginBottom: 4, fontSize: 12 },
});
