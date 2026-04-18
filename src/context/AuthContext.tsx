import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuthError, Session } from '@supabase/supabase-js';
import { signInWithOAuthProvider } from '../lib/oauth';
import { hasSupabaseConfig, supabase } from '../lib/supabase';

type OAuthProvider = 'google' | 'apple' | 'facebook';

type AuthValue = {
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signUp: (
    email: string,
    password: string,
    fullName?: string
  ) => Promise<{ error: AuthError | null }>;
  signInOAuth: (
    provider: OAuthProvider
  ) => Promise<{ error: Error | null; cancelled?: boolean }>;
  requestPhoneOtp: (phoneE164: string) => Promise<{ error: AuthError | null }>;
  verifyPhoneOtp: (
    phoneE164: string,
    token: string
  ) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasSupabaseConfig) {
      setLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, fullName?: string) => {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName ?? '' },
        },
      });
      return { error };
    },
    []
  );

  const signInOAuth = useCallback(async (provider: OAuthProvider) => {
    return signInWithOAuthProvider(provider);
  }, []);

  const requestPhoneOtp = useCallback(async (phoneE164: string) => {
    const { error } = await supabase.auth.signInWithOtp({ phone: phoneE164 });
    return { error };
  }, []);

  const verifyPhoneOtp = useCallback(async (phoneE164: string, token: string) => {
    const { error } = await supabase.auth.verifyOtp({
      phone: phoneE164,
      token,
      type: 'sms',
    });
    return { error };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value = useMemo(
    () => ({
      session,
      loading,
      signIn,
      signUp,
      signInOAuth,
      requestPhoneOtp,
      verifyPhoneOtp,
      signOut,
    }),
    [
      session,
      loading,
      signIn,
      signUp,
      signInOAuth,
      requestPhoneOtp,
      verifyPhoneOtp,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
