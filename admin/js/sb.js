// Supabase 클라이언트 (관리자 전용). anon(public) 키만 씁니다 — service_role 키는 절대 쓰지 않습니다.
import { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_JS, STORAGE_BUCKET } from '../../js/config.js';

export const configured = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
export const BUCKET = STORAGE_BUCKET;

let client = null;
export async function getClient() {
  if (!configured) return null;
  if (!client) {
    const { createClient } = await import(SUPABASE_JS);
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
  }
  return client;
}

export const sb = () => {
  if (!client) throw new Error('Supabase가 연결되지 않았습니다.');
  return client;
};

export async function session() {
  const c = await getClient();
  if (!c) return null;
  const { data } = await c.auth.getSession();
  return data.session;
}

/** 로그인한 사용자가 bm_admins 에 있는지 확인합니다. */
export async function isAdmin() {
  const { data, error } = await sb().rpc('bm_is_admin');
  if (error) throw error;
  return !!data;
}

export async function signIn(email, password) {
  const { error } = await sb().auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message === 'Invalid login credentials' ? '이메일 또는 비밀번호가 맞지 않습니다.' : error.message);
}

export async function signOut() {
  await sb().auth.signOut();
}

export async function resetPassword(email) {
  const redirectTo = new URL('./', location.href).href;
  const { error } = await sb().auth.resetPasswordForEmail(email, { redirectTo });
  if (error) throw error;
}

export async function updatePassword(password) {
  const { error } = await sb().auth.updateUser({ password });
  if (error) throw error;
}
