import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from './supabase';

function parseAuthCode(url: string): string | null {
  try {
    const u = new URL(url);
    let code = u.searchParams.get('code');
    if (code) return code;
    if (u.hash) {
      const h = new URLSearchParams(u.hash.replace(/^#/, ''));
      code = h.get('code');
      if (code) return code;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export async function signInWithOAuthProvider(
  provider: 'google' | 'apple' | 'facebook'
): Promise<{ error: Error | null; cancelled?: boolean }> {
  const redirectTo = Linking.createURL('');
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });
  if (error) return { error: new Error(error.message) };
  if (!data?.url) return { error: new Error('لا يوجد رابط تسجيل') };

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success' || !('url' in result) || !result.url) {
    return { error: null, cancelled: true };
  }

  const code = parseAuthCode(result.url);
  if (!code) {
    return { error: new Error('لم يُستلم رمز الدخول — تأكد من Redirect URLs في Supabase') };
  }

  const { error: ex } = await supabase.auth.exchangeCodeForSession(code);
  return { error: ex ? new Error(ex.message) : null };
}
