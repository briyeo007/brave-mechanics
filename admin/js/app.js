// BRAVE MECHANICS 관리자 — 로그인·메뉴·화면 전환(주소의 # 뒤로 화면을 바꿉니다)
import { h, put, toast, busy, errText, ask } from './kit.js';
import { configured, getClient, session, isAdmin, signIn, signOut, resetPassword, updatePassword } from './sb.js';
import { statusMap, publish } from './store.js';

const ROUTES = {
  dashboard: { label: '홈', icon: '⌂', load: () => import('./views/dashboard.js') },
  series: { label: '작품 정보', icon: '📺', load: () => import('./views/series.js') },
  units: { label: '로봇', icon: '🤖', load: () => import('./views/units.js') },
  characters: { label: '등장인물·악당', icon: '🧑', load: () => import('./views/characters.js') },
  guides: { label: '변형·합체 가이드', icon: '◇', load: () => import('./views/guides.js') },
  images: { label: '이미지', icon: '📷', load: () => import('./views/images.js') },
  videos: { label: '주제가·영상', icon: '▶', load: () => import('./views/videos.js') },
  sources: { label: '출처', icon: '📚', load: () => import('./views/sources.js') },
  advanced: { label: '고급 설정', icon: '⚙', load: () => import('./views/advanced.js'), advanced: true }
};
const ALIAS = { history: ['advanced', { tab: 'history' }], migrate: ['advanced', { tab: 'migrate' }] };

const app = document.getElementById('admin-app');

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [n, q = ''] = raw.split('?');
  let name = n;
  let params = Object.fromEntries(new URLSearchParams(q));
  if (ALIAS[name]) { params = { ...ALIAS[name][1], ...params }; name = ALIAS[name][0]; }
  return { name: ROUTES[name] ? name : 'dashboard', params };
}

export function go(name, params = {}) {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '')).toString();
  const next = `#/${name}${q ? `?${q}` : ''}`;
  if (location.hash === next) route(true);
  else location.hash = next;
}

// ---------- 설정 안내 / 로그인 ----------
function setupScreen() {
  put(app, h('div', { class: 'auth-wrap' }, h('div', { class: 'panel auth-card' },
    h('h1', {}, '서버 연결이 필요합니다'),
    h('p', {}, '관리자 페이지를 쓰려면 Supabase 연결 정보(js/config.js)가 필요합니다. 자세한 방법은 README.md의 「관리자 CMS」를 보세요.'),
    h('a', { class: 'btn', href: '../' }, '← 홈페이지로'))));
}

function loginScreen(message) {
  const email = h('input', { type: 'email', class: 'input', id: 'email', autocomplete: 'username', inputmode: 'email', required: true });
  const pw = h('input', { type: 'password', class: 'input', id: 'pw', autocomplete: 'current-password', required: true });
  const btn = h('button', { type: 'submit', class: 'btn btn-primary btn-block' }, '로그인');
  const form = h('form', { class: 'panel auth-card' },
    h('div', { class: 'auth-brand mono' }, 'BRAVE MECHANICS'),
    h('h1', {}, '관리자 로그인'),
    message ? h('p', { class: 'notice' }, message) : null,
    h('label', { class: 'fld-label', for: 'email' }, '이메일'), email,
    h('label', { class: 'fld-label', for: 'pw' }, '비밀번호'), pw,
    btn,
    h('button', { type: 'button', class: 'btn btn-ghost btn-sm', onclick: (e) => busy(e.currentTarget, async () => {
      if (!email.value) return toast('이메일을 먼저 입력하세요.', 'error');
      await resetPassword(email.value);
      toast('비밀번호를 다시 정하는 메일을 보냈습니다.');
    }) }, '비밀번호를 잊었어요'),
    h('a', { href: '../', class: 'small' }, '← 홈페이지로'));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    busy(btn, async () => {
      await signIn(email.value.trim(), pw.value);
      await boot();
    });
  });
  put(app, h('div', { class: 'auth-wrap' }, form));
  email.focus();
}

function newPasswordScreen() {
  const pw = h('input', { type: 'password', class: 'input', minlength: 8, required: true, autocomplete: 'new-password' });
  const btn = h('button', { type: 'submit', class: 'btn btn-primary btn-block' }, '비밀번호 바꾸기');
  const form = h('form', { class: 'panel auth-card' }, h('h1', {}, '새 비밀번호'), h('label', { class: 'fld-label' }, '8자 이상'), pw, btn);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    busy(btn, async () => {
      await updatePassword(pw.value);
      toast('비밀번호를 바꿨습니다.');
      history.replaceState(null, '', location.pathname);
      boot();
    });
  });
  put(app, h('div', { class: 'auth-wrap' }, form));
}

// ---------- 관리자 화면 ----------
let shell = null;

function renderShell(user) {
  const nav = h('nav', { class: 'adm-nav', id: 'adm-nav', 'aria-label': '관리 메뉴' },
    Object.entries(ROUTES).map(([k, r]) => h('a', { href: `#/${k}`, 'data-route': k, class: r.advanced ? 'nav-advanced' : '' }, h('span', { class: 'nav-icon', 'aria-hidden': 'true' }, r.icon), r.label)),
    h('div', { class: 'nav-foot' },
      h('a', { href: '../', target: '_blank', rel: 'noopener' }, '홈페이지 열기 ↗'),
      h('span', { class: 'muted small' }, user.email),
      h('button', { type: 'button', class: 'btn btn-sm', onclick: async () => { await signOut(); loginScreen('로그아웃했습니다.'); } }, '로그아웃')));
  const menuBtn = h('button', { type: 'button', class: 'menu-btn', 'aria-controls': 'adm-nav', 'aria-expanded': 'false', 'aria-label': '메뉴 열기' }, h('span'), h('span'), h('span'));
  const scrim = h('div', { class: 'nav-scrim', hidden: true });
  const setMenu = (open) => {
    document.body.classList.toggle('nav-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    scrim.hidden = !open;
  };
  menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('nav-open')));
  scrim.addEventListener('click', () => setMenu(false));
  nav.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));

  const pendingBtn = h('button', { type: 'button', class: 'pending-btn', hidden: true });
  pendingBtn.addEventListener('click', () => busy(pendingBtn, async () => {
    const m = await statusMap();
    const dirty = [...m.values()].filter((e) => e.dirty).map((e) => e.path);
    if (!dirty.length) return refreshPending();
    if (!(await ask(`저장만 하고 게시하지 않은 변경 ${dirty.length}건을 모두 홈페이지에 게시할까요?`, { ok: '모두 게시', title: '홈페이지에 게시' }))) return;
    await publish(dirty);
    toast('모두 게시했습니다. 홈페이지에 바로 반영됩니다.');
  }));
  const main = h('main', { class: 'adm-main', id: 'adm-main', tabindex: '-1' });
  shell = { nav, main, pendingBtn };
  put(app,
    h('header', { class: 'adm-header' },
      menuBtn,
      h('a', { class: 'brand', href: '#/dashboard' }, h('strong', { class: 'mono' }, 'BRAVE MECHANICS'), h('small', {}, '관리자')),
      h('div', { class: 'header-right' }, pendingBtn, h('a', { class: 'btn btn-sm btn-ghost hide-sm', href: '../?preview=1', target: '_blank', rel: 'noopener', title: '저장한 내용(게시 전)을 홈페이지 모습으로 봅니다' }, '미리보기 ↗'))),
    h('div', { class: 'adm-layout' }, nav, main),
    scrim);
  refreshPending();
}

let pendingTimer;
async function refreshPending() {
  if (!shell) return;
  clearTimeout(pendingTimer);
  pendingTimer = setTimeout(async () => {
    try {
      const m = await statusMap();
      const n = [...m.values()].filter((e) => e.dirty).length;
      shell.pendingBtn.hidden = !n;
      put(shell.pendingBtn, h('span', { class: 'dot', 'aria-hidden': 'true' }), h('span', { class: 'pb-long' }, '게시 안 한 변경 '), `${n}건`, h('strong', {}, ' · 모두 게시'));
      shell.pendingBtn.setAttribute('aria-label', `게시 안 한 변경 ${n}건 모두 홈페이지에 게시`);
    } catch { /* 무시 */ }
  }, 300);
}
window.addEventListener('bm-docs', refreshPending);

let routeToken = 0;
let lastHash = location.hash;
async function route(force = false) {
  if (!shell) return;
  if (!force && location.hash !== lastHash && document.querySelector('[data-dirty="1"]') && !confirm('저장하지 않은 내용이 있습니다. 이동하면 사라집니다. 이동할까요?')) {
    history.replaceState(null, '', lastHash || '#/dashboard');
    return;
  }
  lastHash = location.hash;
  const { name, params } = parseHash();
  for (const a of shell.nav.querySelectorAll('a[data-route]')) a.toggleAttribute('aria-current', a.dataset.route === name);
  const token = ++routeToken;
  put(shell.main, h('div', { class: 'loading' }, h('span', { class: 'spinner', 'aria-hidden': 'true' }), '불러오는 중…'));
  document.title = `${ROUTES[name].label} — BRAVE MECHANICS 관리자`;
  try {
    const mod = await ROUTES[name].load();
    if (token !== routeToken) return;
    const view = h('div', { class: 'adm-view' }, h('h1', { class: 'view-title' }, ROUTES[name].label));
    put(shell.main, view);
    window.scrollTo(0, 0);
    await mod.default(view, params, { go });
  } catch (e) {
    console.error(e);
    if (token === routeToken) put(shell.main, h('div', { class: 'panel' }, h('h2', {}, '화면을 불러오지 못했습니다'), h('p', {}, errText(e)), h('button', { type: 'button', class: 'btn', onclick: () => route(true) }, '다시 시도')));
  }
}

async function boot() {
  if (!configured) return setupScreen();
  const client = await getClient();
  if (/type=recovery/.test(location.hash)) client.auth.onAuthStateChange((ev) => ev === 'PASSWORD_RECOVERY' && newPasswordScreen());
  const s = await session();
  if (!s) return loginScreen();
  let ok = false;
  try {
    ok = await isAdmin();
  } catch (e) {
    return loginScreen(`권한을 확인하지 못했습니다: ${errText(e)}`);
  }
  if (!ok) {
    await signOut();
    return loginScreen('이 계정은 관리자로 등록되어 있지 않습니다.');
  }
  renderShell(s.user);
  route(true);
}

window.addEventListener('hashchange', () => route());
window.addEventListener('beforeunload', (e) => {
  if (document.querySelector('[data-dirty="1"]')) e.preventDefault();
});
boot().catch((e) => {
  console.error(e);
  put(app, h('div', { class: 'auth-wrap' }, h('div', { class: 'panel auth-card' }, h('h1', {}, '오류'), h('p', {}, errText(e)))));
});
