// Supabase 게시본 읽기 (공개 페이지용)
// - 관리자 페이지에서 게시한 문서(bm_published)는 같은 경로의 정적 JSON 대신 이 내용을 씁니다.
// - Supabase 설정이 없거나, 응답이 없거나, 해당 경로가 게시되지 않았으면 기존 data/*.json 파일을 읽습니다.
// - 미리보기 모드(?preview=1): 로그인한 관리자의 임시 저장본(bm_drafts)을 보여 줍니다. ?preview=0 으로 끕니다.
import { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_JS, REMOTE_TIMEOUT } from '../config.js';

export const remoteEnabled = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
const PREVIEW_KEY = 'bm-preview';

function previewRequested() {
  if (!remoteEnabled) return false;
  try {
    const p = new URLSearchParams(location.search).get('preview');
    if (p === '1') sessionStorage.setItem(PREVIEW_KEY, '1');
    if (p === '0') sessionStorage.removeItem(PREVIEW_KEY);
    return sessionStorage.getItem(PREVIEW_KEY) === '1';
  } catch {
    return false;
  }
}

const preview = previewRequested();

// 미리보기일 때만 supabase-js를 불러와 관리자 세션(같은 출처의 localStorage)을 씁니다.
let tokenP;
function accessToken() {
  tokenP ||= import(SUPABASE_JS)
    .then(async ({ createClient }) => {
      const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      const { data } = await sb.auth.getSession();
      return data.session?.access_token || null;
    })
    .catch(() => null);
  return tokenP;
}

async function rest(query, token) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), REMOTE_TIMEOUT);
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${query}`, {
      // Publishable 키는 JWT가 아니므로 apikey 헤더로만 보내고, Authorization 은 관리자 세션 토큰이 있을 때만 붙입니다.
      headers: token ? { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` } : { apikey: SUPABASE_ANON_KEY },
      signal: ctrl.signal,
      cache: 'no-store'
    });
    if (!r.ok) throw new Error(`supabase ${r.status}`);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

// 문서 목록(경로) — 한 번만 읽습니다. 실패하면 빈 목록(=정적 JSON 사용).
let sourceP;
function source() {
  sourceP ||= (async () => {
    if (!remoteEnabled) return { table: null, token: null, paths: new Set() };
    let table = 'bm_published';
    let token = null;
    if (preview) {
      token = await accessToken();
      if (token) table = 'bm_drafts';
    }
    showBanner(preview, !!token);
    try {
      const rows = await rest(`${table}?select=path`, token);
      return { table, token, paths: new Set(rows.map((r) => r.path)) };
    } catch (e) {
      console.warn('[BRAVE MECHANICS] Supabase를 읽지 못해 정적 JSON을 사용합니다.', e);
      return { table: null, token: null, paths: new Set() };
    }
  })();
  return sourceP;
}

/** 게시된(미리보기 땐 임시 저장된) 문서 내용. 없으면 undefined → 호출한 쪽이 정적 파일을 읽습니다. */
export async function remoteDoc(path) {
  const src = await source();
  if (!src.table || !src.paths.has(path)) return undefined;
  try {
    const rows = await rest(`${src.table}?select=content&path=eq.${encodeURIComponent(path)}`, src.token);
    return rows[0]?.content;
  } catch (e) {
    console.warn('[BRAVE MECHANICS] 문서를 읽지 못해 정적 JSON을 사용합니다:', path, e);
    return undefined;
  }
}

function showBanner(on, authed) {
  if (!on) return;
  const add = () => {
    if (document.getElementById('bm-preview-banner')) return;
    const bar = document.createElement('div');
    bar.id = 'bm-preview-banner';
    bar.className = 'preview-banner';
    bar.setAttribute('role', 'status');
    const off = new URL(location.href);
    off.searchParams.set('preview', '0');
    bar.innerHTML = authed
      ? `<strong>미리보기</strong> 관리자 임시 저장본을 보고 있습니다. 방문자에게는 게시본만 보입니다. <a href="${off.href}">미리보기 끝내기</a>`
      : `<strong>미리보기</strong> 관리자 로그인 정보가 없어 게시본을 보여 줍니다. <a href="admin/">관리자 로그인</a> · <a href="${off.href}">끝내기</a>`;
    document.body.prepend(bar);
  };
  if (document.body) add();
  else document.addEventListener('DOMContentLoaded', add, { once: true });
}
