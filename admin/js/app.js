// BRAVE MECHANICS 관리자 — 로그인·화면 전환(해시 라우팅)
import { h, toast, busy, errText } from './kit.js';
import { configured, getClient, session, isAdmin, signIn, signOut, resetPassword, updatePassword } from './sb.js';

const ROUTES = {
  dashboard: { label: '대시보드', load: () => import('./views/dashboard.js') },
  series: { label: '작품', load: () => import('./views/series.js') },
  units: { label: '로봇', load: () => import('./views/units.js') },
  characters: { label: '등장인물·악당', load: () => import('./views/characters.js') },
  guides: { label: '변형·합체 가이드', load: () => import('./views/guides.js') },
  images: { label: '이미지', load: () => import('./views/images.js') },
  videos: { label: '주제가·영상', load: () => import('./views/videos.js') },
  sources: { label: '출처', load: () => import('./views/sources.js') },
  migrate: { label: '데이터 이전', load: () => import('./views/migrate.js') },
  history: { label: '변경 이력', load: () => import('./views/history.js') }
};

const app = document.getElementById('admin-app');

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [name, q = ''] = raw.split('?');
  return { name: ROUTES[name] ? name : 'dashboard', params: Object.fromEntries(new URLSearchParams(q)) };
}

export function go(name, params = {}) {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '')).toString();
  location.hash = `#/${name}${q ? `?${q}` : ''}`;
}

// ---------- 화면: 설정 안내 / 로그인 / 권한 없음 ----------
function setupScreen() {
  app.replaceChildren(
    h('div', { class: 'auth-wrap' },
      h('div', { class: 'panel auth-card' },
        h('h1', {}, 'Supabase 연결 필요'),
        h('p', {}, '관리자 페이지를 쓰려면 Supabase 프로젝트를 연결해야 합니다.'),
        h('ol', { class: 'steps' },
          h('li', {}, 'Supabase에서 프로젝트를 만들고 SQL Editor에서 ', h('code', {}, 'supabase/schema.sql'), '을 실행합니다.'),
          h('li', {}, h('code', {}, 'js/config.js'), '에 Project URL과 anon(public) 키를 넣습니다. service_role 키는 넣지 마세요.'),
          h('li', {}, 'Authentication에서 관리자 계정을 만들고 ', h('code', {}, 'bm_admins'), '에 등록합니다.')),
        h('p', { class: 'muted small' }, '자세한 순서는 README.md의 「관리자 CMS (Supabase)」 절에 있습니다. 설정 전에도 홈페이지는 기존 JSON으로 정상 동작합니다.'),
        h('a', { class: 'btn', href: '../' }, '← 홈페이지'))));
}

function loginScreen(message) {
  const email = h('input', { type: 'email', class: 'input', id: 'email', autocomplete: 'username', required: true });
  const pw = h('input', { type: 'password', class: 'input', id: 'pw', autocomplete: 'current-password', required: true });
  const btn = h('button', { type: 'submit', class: 'btn btn-primary' }, '로그인');
  const form = h('form', { class: 'panel auth-card' },
    h('div', { class: 'auth-brand mono' }, 'BRAVE MECHANICS · ADMIN'),
    h('h1', {}, '관리자 로그인'),
    message ? h('p', { class: 'notice' }, message) : null,
    h('label', { class: 'fld-label', for: 'email' }, '이메일'), email,
    h('label', { class: 'fld-label', for: 'pw' }, '비밀번호'), pw,
    h('div', { class: 'auth-actions' }, btn,
      h('button', { type: 'button', class: 'btn btn-ghost btn-sm', onclick: (e) => busy(e.currentTarget, async () => {
        if (!email.value) return toast('이메일을 먼저 입력하세요.', 'error');
        await resetPassword(email.value);
        toast('비밀번호 재설정 메일을 보냈습니다.');
      }) }, '비밀번호 재설정')),
    h('p', { class: 'muted small' }, '회원가입은 없습니다. 관리자 계정은 Supabase 대시보드에서만 만듭니다.'),
    h('a', { href: '../', class: 'small' }, '← 홈페이지로'));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    busy(btn, async () => {
      await signIn(email.value.trim(), pw.value);
      await boot();
    });
  });
  app.replaceChildren(h('div', { class: 'auth-wrap' }, form));
  email.focus();
}

function newPasswordScreen() {
  const pw = h('input', { type: 'password', class: 'input', minlength: 8, required: true, autocomplete: 'new-password' });
  const btn = h('button', { type: 'submit', class: 'btn btn-primary' }, '비밀번호 변경');
  const form = h('form', { class: 'panel auth-card' }, h('h1', {}, '새 비밀번호'), h('label', { class: 'fld-label' }, '8자 이상', pw), btn);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    busy(btn, async () => {
      await updatePassword(pw.value);
      toast('비밀번호를 바꿨습니다.');
      history.replaceState(null, '', location.pathname);
      boot();
    });
  });
  app.replaceChildren(h('div', { class: 'auth-wrap' }, form));
}

// ---------- 관리자 화면 ----------
let shell = null;

function renderShell(user) {
  const nav = h('nav', { class: 'adm-nav', 'aria-label': '관리 메뉴' },
    Object.entries(ROUTES).map(([k, r]) => h('a', { href: `#/${k}`, 'data-route': k }, r.label)));
  const main = h('main', { class: 'adm-main', id: 'adm-main', tabindex: '-1' });
  shell = { nav, main };
  app.replaceChildren(
    h('header', { class: 'adm-header' },
      h('a', { class: 'brand', href: '#/dashboard' }, h('strong', { class: 'mono' }, 'BRAVE MECHANICS'), h('small', {}, '관리자')),
      h('div', { class: 'adm-user' },
        h('span', { class: 'muted small' }, user.email),
        h('a', { class: 'btn btn-sm btn-ghost', href: '../', target: '_blank', rel: 'noopener' }, '홈페이지 ↗'),
        h('a', { class: 'btn btn-sm btn-ghost', href: '../?preview=1', target: '_blank', rel: 'noopener', title: '임시 저장본으로 홈페이지 보기' }, '전체 미리보기 ↗'),
        h('button', { type: 'button', class: 'btn btn-sm', onclick: async () => { await signOut(); loginScreen('로그아웃했습니다.'); } }, '로그아웃'))),
    h('div', { class: 'adm-layout' }, nav, main));
}

let routeToken = 0;
let lastHash = location.hash;
async function route() {
  if (!shell) return;
  if (location.hash !== lastHash && document.querySelector('[data-dirty="1"]') && !confirm('저장하지 않은 수정 내용이 있습니다. 버리고 이동할까요?')) {
    history.replaceState(null, '', lastHash || '#/dashboard');
    return;
  }
  lastHash = location.hash;
  const { name, params } = parseHash();
  for (const a of shell.nav.querySelectorAll('a')) a.toggleAttribute('aria-current', a.dataset.route === name);
  const token = ++routeToken;
  shell.main.replaceChildren(h('p', { class: 'muted' }, '불러오는 중…'));
  document.title = `${ROUTES[name].label} — BRAVE MECHANICS 관리자`;
  try {
    const mod = await ROUTES[name].load();
    if (token !== routeToken) return;
    const view = h('div', { class: 'adm-view' }, h('h1', { class: 'view-title' }, ROUTES[name].label));
    shell.main.replaceChildren(view);
    await mod.default(view, params, { go });
  } catch (e) {
    console.error(e);
    if (token === routeToken) shell.main.replaceChildren(h('div', { class: 'panel' }, h('h2', {}, '불러오지 못했습니다'), h('p', {}, errText(e))));
  }
}

async function boot() {
  if (!configured) return setupScreen();
  const client = await getClient();
  if (/type=recovery/.test(location.hash)) {
    client.auth.onAuthStateChange((ev) => ev === 'PASSWORD_RECOVERY' && newPasswordScreen());
  }
  const s = await session();
  if (!s) return loginScreen();
  let ok = false;
  try {
    ok = await isAdmin();
  } catch (e) {
    return loginScreen(`권한 확인 실패: ${errText(e)} (supabase/schema.sql을 실행했는지 확인하세요)`);
  }
  if (!ok) {
    await signOut();
    return loginScreen('이 계정은 관리자로 등록되어 있지 않습니다. bm_admins 테이블에 등록하세요.');
  }
  renderShell(s.user);
  route();
}

window.addEventListener('hashchange', route);
window.addEventListener('beforeunload', (e) => {
  if (document.querySelector('[data-dirty="1"]')) e.preventDefault();
});
boot().catch((e) => {
  console.error(e);
  app.replaceChildren(h('div', { class: 'auth-wrap' }, h('div', { class: 'panel auth-card' }, h('h1', {}, '오류'), h('p', {}, errText(e)))));
});
