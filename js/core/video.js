// YouTube 영상 카드·플레이어 (공통)
// - data/videos.json 등록부의 영상만 재생합니다. 영상·음원은 내려받거나 저장하지 않습니다.
// - 클릭할 때만 YouTube IFrame Player를 만들고(youtube-nocookie), 재생 오류(외부 재생 제한·삭제·비공개)는
//   onError로 받아 안내 문구와 「YouTube에서 보기」 버튼으로 바꿉니다.
import { loadJSON } from './data.js';
import { esc, tx } from './ui.js';
import { SITE_VIDEO_KINDS } from './videotypes.js';

const YT_ID = /^[A-Za-z0-9_-]{11}$/;

export const RIGHTS = {
  official: { label: '권리자 공식 업로드', cls: 'ok' },
  rights_holder_permitted: { label: '권리자 허락 확인', cls: 'ok' },
  label_audio: { label: '레이블 공식 음원 (YouTube Topic)', cls: 'ok' },
  unofficial: { label: '개인 업로드 · 권리 확인 안 됨', cls: 'warn' },
  user_designated: { label: '사용자 지정 · 권리 확인 안 됨', cls: 'warn' }
};
export const PLAYABLE = Object.keys(RIGHTS);

export const VIDEO_KIND = {
  op: '오프닝', ed: '엔딩', episode: '공식 본편', song: '주제가 음원·공연', anime: '변형·합체 및 필살기', promo: '공식 홍보·Blu-ray'
};

// 로봇 영상은 「변형·합체 및 필살기」 한 가지로 통합했습니다(2026-12-02).
// - 예전 분류(transform·combine·finisher·final)는 같은 항목으로 읽습니다.
// - 원작 애니메이션 전용(2026-12-04): 사이트에서 쓰는 영상 종류(SITE_VIDEO_KINDS)만 보여 줍니다. Supabase 문서에 다른 종류가 남아 있어도 화면에서 빠집니다.
export const UNIT_SCENE_KIND = 'anime';
const LEGACY_SCENE_KINDS = new Set(['transform', 'combine', 'finisher', 'final']);
const SHOWN_KINDS = new Set(SITE_VIDEO_KINDS);
export const isSceneKind = (k) => k === UNIT_SCENE_KIND || LEGACY_SCENE_KINDS.has(k);

/** 등록부 항목 정리: 사이트에서 쓰지 않는 영상 종류는 빼고, 예전 로봇 영상 분류는 「변형·합체 및 필살기」로 맞춥니다. 원본은 바꾸지 않습니다. */
export function normalizeVideos(list) {
  return (list || [])
    .filter((v) => v && (!v.kind || SHOWN_KINDS.has(v.kind)) && v.hidden !== true)
    .map((v) => (LEGACY_SCENE_KINDS.has(v.kind) ? { ...v, kind: UNIT_SCENE_KIND, legacyKind: v.kind } : v));
}
export const VIDEO_LANG = { ko: '한국어판', ja: '일본어판', und: '언어 미확인' };

export const isPlayable = (v) => !!(v && YT_ID.test(v.id || '') && PLAYABLE.includes(v.rights) && v.available !== 'gone');
/** YouTube 영상 페이지 주소(검색 결과 주소가 아님). start(초)가 있으면 그 위치부터 */
export const watchUrl = (id, start) => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}${Number.isFinite(start) && start > 0 ? `&t=${Math.floor(start)}s` : ''}`;

// 등록부 읽기 + 대상별 색인
let indexP;
export function getVideoIndex() {
  indexP ||= loadJSON('data/videos.json')
    .then((d) => {
      const list = normalizeVideos(d.videos).filter((v) => YT_ID.test(v.id || ''));
      const bySeries = new Map();
      const byUnit = new Map();
      const byTheme = new Map();
      for (const v of list) {
        const push = (m, k) => (m.get(k) || m.set(k, []).get(k)).push(v);
        push(bySeries, v.series);
        if (v.target?.type === 'unit' && isSceneKind(v.kind)) push(byUnit, v.target.unit);
        if (v.target?.type === 'theme') push(byTheme, `${v.series}:${v.target.version}:${v.target.theme}`);
      }
      // 주제가별 정렬: 지정(primary) → 실제 방영 영상 → 공식 음원
      const rank = (v) => (v.primary ? 0 : v.kind === 'song' ? 2 : 1);
      for (const l of byTheme.values()) l.sort((a, b) => rank(a) - rank(b));
      // 로봇별: 지정(primary) 영상을 먼저, 나머지는 등록 순서
      for (const l of byUnit.values()) l.sort((a, b) => (b.primary ? 1 : 0) - (a.primary ? 1 : 0));
      return { list, bySeries, byUnit, byTheme };
    })
    .catch(() => ({ list: [], bySeries: new Map(), byUnit: new Map(), byTheme: new Map(), failed: true }));
  return indexP;
}

// 주제가 데이터에 등록부 영상을 연결합니다 (theme.video 가 비어 있을 때만).
export function attachThemeVideos(themes, seriesId, idx) {
  if (!themes) return themes;
  const set = (list, version) => {
    for (const th of list || []) {
      const l = idx.byTheme.get(`${seriesId}:${version}:${th.id}`);
      if (l?.length && !th.video) {
        th.videos = l;
        th.video = l[0];
      }
    }
  };
  set(themes.original?.themes, 'jp');
  for (const ver of themes.korean?.versions || []) set(ver.themes, ver.id);
  return themes;
}

/**
 * 영상 카드
 * @param {object|null} v   videos.json 항목
 * @param {object} opt      { label, empty: 비었을 때 문구, compact }
 */
export function videoCard(v, { label = '', empty = '영상 미등록', showTitle = true } = {}) {
  if (!isPlayable(v)) {
    const status = v && v.id ? '권리 미확인 · 재생 안 함' : empty;
    return `
    <div class="video-slot is-empty" role="note">
      <div class="video-frame ph-video">
        <svg viewBox="0 0 160 90" aria-hidden="true" class="ph-video-svg">
          <rect x="1" y="1" width="158" height="88" rx="4"/><path d="M66 30 v30 l26 -15 z"/><path d="M1 1 L159 89 M159 1 L1 89" class="x"/>
        </svg>
        <span class="mono">${esc(status)}</span>
      </div>
      ${label ? `<small class="muted">${esc(label)}</small>` : ''}
    </div>`;
  }
  const r = RIGHTS[v.rights];
  const title = label || v.title;
  // 권리자가 외부 사이트 재생을 막은 영상: 재생 버튼 대신 YouTube로 이동
  const blocked = v.embed === 'blocked';
  const frame = blocked
    ? `<a class="video-load is-blocked" href="${watchUrl(v.id)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(title)} — 외부 재생 제한, YouTube에서 보기">
        <img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy" decoding="async" data-thumb>
        <span class="video-blocked-msg">외부 재생 제한<br><strong>YouTube에서 보기 ↗</strong></span>
      </a>`
    : `<button type="button" class="video-load" data-yt="${esc(v.id)}" data-yt-title="${esc(title)}" aria-label="${esc(title)} 영상 재생 (YouTube)">
        <img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy" decoding="async" data-thumb>
        <span class="video-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
        <span class="video-hint mono">CLICK TO PLAY · YouTube</span>
      </button>`;
  return `
  <figure class="video-slot" data-video="${esc(v.id)}">
    <div class="video-frame">${frame}</div>
    <figcaption>
      ${showTitle ? `<strong class="video-title">${esc(v.title)}</strong>` : ''}
      <span class="video-meta"><span>${esc(v.channel || 'YouTube')}</span><span class="rights rights-${r.cls}">${esc(r.label)}</span>${blocked ? '<span class="rights rights-warn">외부 재생 제한</span>' : ''}</span>
      ${v.note ? `<small class="muted">${tx(v.note)}</small>` : ''}
      <a class="btn btn-sm yt-out" href="${watchUrl(v.id)}" target="_blank" rel="noopener noreferrer">YouTube에서 보기 ↗</a>
    </figcaption>
  </figure>`;
}

/**
 * 링크 카드(주제가·로봇 「변형·합체 및 필살기」 영상): 썸네일·중앙 재생 버튼·제목을 누르면 YouTube 영상 페이지가 새 탭으로 열립니다.
 * (검색 결과가 아닌 watch?v= 주소로만 연결)
 */
export function videoLinkCard(v, { label = '', empty = '영상 미등록' } = {}) {
  if (!isPlayable(v)) return videoCard(null, { label, empty });
  const r = RIGHTS[v.rights];
  const url = watchUrl(v.id, v.kind === 'anime' ? v.start : undefined);
  const title = label ? `${label} — ${v.title}` : v.title;
  const audio = v.rights === 'label_audio' || v.kind === 'song';
  return `
  <figure class="video-slot is-link" data-video="${esc(v.id)}">
    <div class="video-frame">
      <a class="video-load" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${esc(title)} — YouTube 새 탭에서 재생">
        <img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy" decoding="async" data-thumb>
        <span class="video-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
        <span class="video-hint mono">${audio ? 'AUDIO · ' : ''}YouTube ↗ 새 탭</span>
      </a>
    </div>
    <figcaption>
      <a class="video-title" href="${url}" target="_blank" rel="noopener noreferrer">${esc(v.title)} ↗</a>
      <span class="video-meta"><span>${esc(v.channel || 'YouTube')}</span>${v.seconds ? `<span class="mono">${Math.floor(v.seconds / 60)}:${String(v.seconds % 60).padStart(2, '0')}</span>` : ''}<span class="rights rights-${r.cls}">${esc(r.label)}</span>${audio ? '<span class="rights">음원</span>' : ''}</span>
      ${v.note ? `<small class="muted">${tx(v.note)}</small>` : ''}
    </figcaption>
  </figure>`;
}

// ── 플레이어 ──────────────────────────────────────────────
const players = new Set();
let apiP;
function loadApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  apiP ||= new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = () => reject(new Error('YouTube API 로드 실패'));
    document.head.appendChild(s);
    setTimeout(() => reject(new Error('YouTube API 시간 초과')), 8000);
  });
  return apiP;
}

const ERROR_TEXT = {
  2: '잘못된 영상 ID입니다.',
  5: '이 브라우저에서 재생할 수 없는 영상입니다.',
  100: '영상이 삭제되었거나 비공개로 바뀌었습니다.',
  101: '권리자가 외부 사이트 재생을 허용하지 않은 영상입니다.',
  150: '권리자가 외부 사이트 재생을 허용하지 않은 영상입니다.',
  api: 'YouTube 플레이어를 불러오지 못했습니다(네트워크·차단 확장 프로그램 확인).'
};

function showError(frame, id, code) {
  frame.classList.add('is-error');
  frame.innerHTML = `
    <div class="video-error" role="alert">
      <p><strong>여기서 재생할 수 없습니다.</strong><br>${esc(ERROR_TEXT[code] || `재생 오류 (${code})`)}</p>
      <a class="btn btn-primary" href="${watchUrl(id)}" target="_blank" rel="noopener noreferrer">YouTube에서 보기 ↗</a>
    </div>`;
}

function plainIframe(frame, id, title) {
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
  f.title = title;
  f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
  f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.replaceChildren(f);
}

async function play(btn) {
  const id = btn.dataset.yt;
  if (!YT_ID.test(id)) return;
  const frame = btn.closest('.video-frame');
  const title = btn.dataset.ytTitle || 'YouTube 영상';
  // 같은 화면에서 재생 중인 다른 플레이어는 멈춥니다.
  for (const p of players) try { p.pauseVideo?.(); } catch { /* noop */ }
  frame.classList.add('is-loading');
  const holder = document.createElement('div');
  frame.replaceChildren(holder);
  try {
    const YT = await loadApi();
    const player = new YT.Player(holder, {
      host: 'https://www.youtube-nocookie.com',
      videoId: id,
      playerVars: { autoplay: 1, rel: 0, playsinline: 1 },
      events: {
        onReady: (e) => { frame.classList.remove('is-loading'); e.target.getIframe().title = title; e.target.playVideo?.(); },
        onError: (e) => { frame.classList.remove('is-loading'); showError(frame, id, e.data); }
      }
    });
    players.add(player);
  } catch {
    // API가 막히면 일반 iframe으로 재생을 시도하고, 아래의 「YouTube에서 보기」 버튼은 그대로 둡니다.
    frame.classList.remove('is-loading');
    plainIframe(frame, id, title);
  }
}
let bound = false;
export function setupVideos() {
  if (bound) return;
  bound = true;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button.video-load');
    if (!btn) return;
    e.preventDefault();
    play(btn);
  });
  // 썸네일이 없거나(삭제 영상 등) 막혔을 때
  document.addEventListener(
    'error',
    (e) => {
      const img = e.target;
      if (img?.tagName === 'IMG' && img.hasAttribute('data-thumb')) {
        const btn = img.closest('.video-load');
        img.remove();
        btn?.classList.add('no-thumb');
      }
    },
    true
  );
}
