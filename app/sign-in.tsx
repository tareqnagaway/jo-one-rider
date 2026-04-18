import { useCallback, useEffect, useState } from 'react';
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
import { FontAwesome5 } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandLogo } from '../src/components/BrandLogo';
import { useAuth } from '../src/context/AuthContext';
import { useContentWidth } from '../src/lib/layout';

const PRIMARY = '#1e3a8a';
const GOLD = '#C5A059';

/** يبقي 9 أرقام محلية (يفضّل تبدأ بـ 7) بعد إزالة 962 أو 0 */
function normalizeJordanLocal(digits: string): string {
  let d = digits.replace(/\D/g, '');
  if (d.startsWith('962')) d = d.slice(3);
  if (d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 9);
}

function toJordanE164(local9: string): string {
  const d = normalizeJordanLocal(local9);
  if (d.length < 9) return '';
  return `+962${d}`;
}

export default function SignInScreen() {
  const router = useRouter();
  const contentW = useContentWidth(480);
  const {
    session,
    signIn,
    signInOAuth,
    requestPhoneOtp,
    verifyPhoneOtp,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [phoneLocal, setPhoneLocal] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  useEffect(() => {
    if (session) router.replace('/home');
  }, [session, router]);

  const onEmailSignIn = useCallback(async () => {
    if (!email.trim() || !password) {
      setError('أدخل البريد وكلمة المرور');
      return;
    }
    setBusy(true);
    setError(null);
    const { error: e } = await signIn(email.trim(), password);
    if (e) setError(e.message);
    setBusy(false);
  }, [email, password, signIn]);

  const onOAuth = useCallback(
    async (provider: 'google' | 'apple' | 'facebook') => {
      setBusy(true);
      setError(null);
      const { error: e, cancelled } = await signInOAuth(provider);
      if (cancelled) {
        setBusy(false);
        return;
      }
      if (e) setError(e.message);
      setBusy(false);
    },
    [signInOAuth]
  );

  const onPhoneDigitsChange = useCallback((t: string) => {
    setPhoneLocal(normalizeJordanLocal(t));
  }, []);

  const onSendOtp = useCallback(async () => {
    const e164 = toJordanE164(phoneLocal);
    if (!e164) {
      setError('أدخل 9 أرقام للموبايل بعد +962');
      return;
    }
    setBusy(true);
    setError(null);
    const { error: e } = await requestPhoneOtp(e164);
    if (e) setError(e.message);
    else setOtpSent(true);
    setBusy(false);
  }, [phoneLocal, requestPhoneOtp]);

  const onVerifyOtp = useCallback(async () => {
    const e164 = toJordanE164(phoneLocal);
    if (!e164) {
      setError('رقم غير مكتمل');
      return;
    }
    if (!otp.trim()) {
      setError('أدخل رمز التحقق');
      return;
    }
    setBusy(true);
    setError(null);
    const { error: e } = await verifyPhoneOtp(e164, otp.trim());
    if (e) setError(e.message);
    setBusy(false);
  }, [phoneLocal, otp, verifyPhoneOtp]);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
    >
      <SafeAreaView style={styles.shell} edges={['top', 'bottom']}>
        <View style={[styles.inner, { width: contentW, alignSelf: 'center' }]}>
          <View style={styles.logoRow}>
            <BrandLogo height={96} />
          </View>
          <Text style={styles.screenTitle}>تسجيل الدخول</Text>

          <View style={styles.card}>
            <TextInput
              style={styles.input}
              placeholder="البريد الإلكتروني"
              placeholderTextColor="#94a3b8"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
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
              style={({ pressed }) => [
                styles.btn,
                pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] },
              ]}
              onPress={onEmailSignIn}
              disabled={busy}
            >
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>دخول</Text>
              )}
            </Pressable>

            <Link href="/register" asChild>
              <Pressable style={styles.linkBtn}>
                <Text style={styles.linkTxt}>إنشاء حساب</Text>
              </Pressable>
            </Link>
          </View>

          <View style={styles.dividerWrap}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerTxt}>أو</Text>
            <View style={styles.dividerLine} />
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.social,
              styles.socLight,
              pressed && styles.pressed,
            ]}
            onPress={() => onOAuth('google')}
            disabled={busy}
          >
            <FontAwesome5 name="google" size={22} color="#4285F4" brand />
            <Text style={styles.socTxtDark}>تسجيل عبر جوجل</Text>
          </Pressable>

          {Platform.OS === 'ios' ? (
            <Pressable
              style={({ pressed }) => [
                styles.social,
                styles.socDark,
                pressed && styles.pressed,
              ]}
              onPress={() => onOAuth('apple')}
              disabled={busy}
            >
              <FontAwesome5 name="apple" size={22} color="#fff" brand />
              <Text style={styles.socTxtLight}>Apple</Text>
            </Pressable>
          ) : null}

          <Pressable
            style={({ pressed }) => [
              styles.social,
              styles.socFb,
              pressed && styles.pressed,
            ]}
            onPress={() => onOAuth('facebook')}
            disabled={busy}
          >
            <FontAwesome5 name="facebook" size={22} color="#fff" brand />
            <Text style={styles.socTxtLight}>فيسبوك</Text>
          </Pressable>

          <View style={styles.phoneBlock}>
            <Text style={styles.phoneLabel}>رقم الجوال</Text>
            <View style={styles.phoneRow}>
              <View style={styles.prefixFixed}>
                <Text style={styles.prefixText}>+962</Text>
              </View>
              <TextInput
                style={styles.phoneField}
                placeholder="7XXXXXXXX"
                placeholderTextColor="#64748b"
                keyboardType="phone-pad"
                value={phoneLocal}
                onChangeText={onPhoneDigitsChange}
                textAlign="left"
                maxLength={9}
              />
            </View>
            {!otpSent ? (
              <Pressable
                style={[styles.btn, styles.btnOutline]}
                onPress={onSendOtp}
                disabled={busy}
              >
                <Text style={[styles.btnText, { color: GOLD }]}>إرسال رمز</Text>
              </Pressable>
            ) : (
              <>
                <TextInput
                  style={[styles.input, { marginTop: 8 }]}
                  placeholder="رمز التحقق"
                  placeholderTextColor="#94a3b8"
                  keyboardType="number-pad"
                  value={otp}
                  onChangeText={setOtp}
                  textAlign="center"
                />
                <Pressable style={styles.btn} onPress={onVerifyOtp} disabled={busy}>
                  <Text style={styles.btnText}>تأكيد</Text>
                </Pressable>
              </>
            )}
          </View>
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
  inner: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  logoRow: {
    alignItems: 'center',
    marginBottom: 8,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#fff',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    width: '100%',
  },
  btn: {
    backgroundColor: GOLD,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
    width: '100%',
  },
  btnOutline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: GOLD,
    marginTop: 8,
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  linkBtn: { paddingVertical: 10, alignItems: 'center' },
  linkTxt: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 14,
    fontWeight: '600',
  },
  err: {
    color: '#fecaca',
    textAlign: 'center',
    marginBottom: 6,
    fontSize: 12,
  },
  dividerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 14,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  dividerTxt: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    fontWeight: '600',
  },
  social: {
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 8,
    width: '100%',
  },
  pressed: { opacity: 0.88 },
  socLight: { backgroundColor: '#fff' },
  socDark: { backgroundColor: '#000' },
  socFb: { backgroundColor: '#1877f2' },
  socTxtDark: { fontWeight: '700', fontSize: 15, color: '#1e293b' },
  socTxtLight: { fontWeight: '700', fontSize: 15, color: '#fff' },
  phoneBlock: {
    marginTop: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  phoneLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
    marginBottom: 8,
    fontWeight: '600',
    textAlign: 'right',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    direction: 'ltr',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  prefixFixed: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 14,
    justifyContent: 'center',
    minWidth: 72,
  },
  prefixText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  phoneField: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 12,
    paddingHorizontal: 12,
    fontSize: 17,
    color: '#fff',
    fontVariant: ['tabular-nums'],
  },
});
