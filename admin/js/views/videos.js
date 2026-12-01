// 주제가·영상 관리: data/videos.json 의 videos[]
// YouTube 주소만 붙여 넣으면 영상 ID·제목·채널을 읽어 채우고, 연결할 곳(곡·로봇)을 고르면 됩니다.
import { h, today, ask, busy, DUB_LABEL, userError } from '../kit.js';
import { getDoc, themesPath, seriesPath } from '../store.js';
import { collectionPage } from '../page.js';
import { pickSeries, nameOf, seriesTop } from './common.js';

// 사용자가 지정한 영상(CLAUDE.md). 연결 대상을 바꿀 수 없고, 지우려면 영상 ID를 입력해야 합니다.
export const PROTECTED = {
  BrEhsJ8sSIg: '가오가이거 한국판(KBS) 오프닝',
  TguvodF0Yr8: '마이트가인 KBS 2TV 방영판 오프닝',
  tPq_dyQ3GMw: '제이데커 MBC 더빙판 오프닝'
};
const RIGHTS = {
  official: '권리자 공식 채널',
  label_audio: '음반사 공식 음원 (YouTube Topic)',
  rights_holder_permitted: '권리자 허락 확인',
  user_designated: '직접 지정한 영상 (권리 확인 안 됨)',
  unofficial: '개인 업로드 (권리 확인 안 됨)'
};
const KIND = { op: '오프닝', ed: '엔딩', song: '주제가 음원·공연', episode: '공식 본편', transform: '변형 장면', combine: '합체 장면', finisher: '필살기 장면', final: '최종 합체', toy: '완구 변형·합체', promo: '공식 홍보·Blu-ray' };
const LANG = { ko: '한국어판', ja: '일본어판' };
const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const THEME_KIND = { op: '오프닝', ed: '엔딩', theme: '주제곡' };

export function parseYouTube(input) {
  const s = (input || '').trim();
  if (YT_ID.test(s)) return { id: s };
  let u;
  try { u = new URL(s); } catch { return null; }
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  let id = null;
  if (host === 'youtu.be') id = u.pathname.slice(1, 12);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/) || [])[1];
  if (!id || !YT_ID.test(id)) return null;
  const t = u.searchParams.get('t') || u.searchParams.get('start');
  return { id, start: t ? parseInt(t, 10) || undefined : undefined };
}

async function oembed(id) {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`);
    if (!r.ok) return { ok: false, status: r.status };
    const j = await r.json();
    return { ok: true, title: j.title, channel: j.author_name };
  } catch {
    return { ok: null };
  }
}

/** 작품의 연결 대상 목록: 곡(판별)·로봇·작품 영상 탭 */
async function targetOptions(seriesId) {
  const out = [];
  const d = await getDoc(themesPath(seriesId), { optional: true });
  const songLabel = (ver, th) => `${ver === 'jp' ? '일본 원작' : DUB_LABEL[ver] || ver} · ${THEME_KIND[th.kind] || '곡'} 「${th.title?.ko || th.title?.orig || th.id}」`;
  for (const th of d?.original?.themes || []) out.push({ value: JSON.stringify({ type: 'theme', version: 'jp', theme: th.id }), label: songLabel('jp', th), kind: th.kind, lang: 'ja' });
  for (const v of d?.korean?.versions || []) for (const th of v.themes || []) out.push({ value: JSON.stringify({ type: 'theme', version: v.id, theme: th.id }), label: songLabel(v.id, th), kind: th.kind, lang: 'ko' });
  out.push({ value: JSON.stringify({ type: 'series' }), label: '작품 페이지 「영상·이미지」 탭' });
  const s = await getDoc(seriesPath(seriesId), { optional: true });
  const pd = s?.overview?.primaryDub;
  for (const u of s?.units || []) out.push({ value: JSON.stringify({ type: 'unit', unit: u.id }), label: `로봇 · ${nameOf(u, pd)}` });
  return out;
}

/** 연결 대상 선택: 원래 값과 같으면 원래 객체를 그대로 돌려줍니다(필드 순서 보존). */
const targetField = (options) => ({
  k: 'target', label: '어디에 연결할까요?', type: 'custom', wide: true,
  hint: '곡을 고르면 홈페이지 주제가 카드에, 로봇을 고르면 로봇 페이지에 영상이 나옵니다.',
  make: (def, v) => {
    const cur = v ? JSON.stringify({ type: v.type, ...(v.version ? { version: v.version } : {}), ...(v.theme ? { theme: v.theme } : {}), ...(v.unit ? { unit: v.unit } : {}) }) : '';
    const list = [...options];
    if (cur && !list.some((o) => o.value === cur)) list.push({ value: cur, label: `${v.theme || v.unit || v.type} (목록에 없음)` });
    const sel = h('select', { class: 'input', id: 'vtarget' }, h('option', { value: '' }, '(연결할 곳 고르기)'), list.map((o) => h('option', { value: o.value, selected: o.value === cur }, o.label)));
    const el = h('div', { class: 'fld fld-wide' }, h('label', { class: 'fld-label', for: 'vtarget' }, def.label, h('span', { class: 'req' }, ' *')), sel, h('p', { class: 'fld-hint' }, def.hint));
    return {
      el, input: sel,
      get: () => {
        if (!sel.value) throw userError('영상을 어디에 연결할지 골라 주세요.');
        return sel.value === cur ? v : JSON.parse(sel.value);
      }
    };
  }
});

const urlField = {
  k: 'id', label: 'YouTube 주소', type: 'custom', wide: true,
  make: (def, v) => {
    const inp = h('input', { type: 'url', inputmode: 'url', class: 'input', id: 'vurl', value: v ? `https://www.youtube.com/watch?v=${v}` : '', placeholder: 'https://www.youtube.com/watch?v=…' });
    const el = h('div', { class: 'fld fld-wide' }, h('label', { class: 'fld-label', for: 'vurl' }, def.label, h('span', { class: 'req' }, ' *')), inp);
    return { el, get: () => { const p = parseYouTube(inp.value); if (!p) throw userError('YouTube 주소를 확인해 주세요.'); return p.id; } };
  }
};

export const videoFields = (targets, isNew) => [
  { section: '영상' },
  isNew ? urlField : null,
  { k: 'title', label: '영상 제목', type: 'text', placeholder: 'YouTube 주소를 넣으면 자동으로 채워집니다' },
  { k: 'channel', label: '올린 채널', type: 'text' },
  targetField(targets),
  { k: 'kind', label: '영상 종류', type: 'select', options: KIND, required: true },
  { k: 'lang', label: '언어', type: 'select', options: LANG, required: true, hint: '한국어판은 화면의 한국어 제목 로고·가사 자막·크레디트와 설명란(방송사·가수)으로 확인한 경우에만 고릅니다.' },
  { k: 'rights', label: '권리 상태', type: 'select', options: RIGHTS, required: true },
  { k: 'primary', label: '이 곡의 대표 영상으로 맨 앞에 보여 주기', type: 'bool', wide: true },
  { k: 'note', label: '판별 근거·메모', type: 'i18nText', langs: ['ko'], rows: 3, placeholder: '예: 한국어 제목 로고와 KBS 크레디트 확인' },
  { section: '재생 확인', collapsed: !isNew },
  { k: 'available', label: '재생 상태', type: 'select', options: { ok: '재생 가능', gone: '삭제·비공개·재생 불가' }, empty: '(확인 안 함)' },
  { k: 'availableCheckedAt', label: '재생 확인한 날', type: 'date' },
  { k: 'embed', label: '홈페이지 안에서 재생', type: 'select', options: { ok: '가능', blocked: '막힘 (YouTube 링크만 표시)' }, empty: '(확인 안 함)' },
  { k: 'verifiedAt', label: '내용 확인한 날', type: 'date' },
  { k: 'start', label: '시작 위치 (초, 직접 확인한 경우만)', type: 'number' },
  { k: 'seconds', label: '길이 (초)', type: 'number' },
  isNew ? null : { k: 'id', label: 'YouTube 영상 번호', type: 'info' }
];

export default async function (view, params, { go }) {
  const s = await pickSeries(params, go, 'videos');
  const targets = await targetOptions(s.id);
  const thumb = (id) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

  // 주소로 추가 (목록 화면 위쪽)
  const quick = () => {
    const urlIn = h('input', { type: 'url', inputmode: 'url', class: 'input', placeholder: 'YouTube 주소를 붙여 넣으세요 (youtube.com/watch?v=… 또는 youtu.be/…)', 'aria-label': 'YouTube 주소' });
    const btn = h('button', { type: 'button', class: 'btn btn-primary' }, '영상 불러오기');
    const run = () => busy(btn, async () => {
      const p = parseYouTube(urlIn.value);
      if (!p) throw userError('YouTube 주소를 확인해 주세요. 영상 주소에서 영상 번호를 찾지 못했습니다.');
      const info = await oembed(p.id);
      if (info.ok === false && !(await ask('YouTube에서 이 영상 정보를 읽지 못했습니다. 삭제되었거나 비공개일 수 있습니다. 그래도 등록할까요?', { ok: '그래도 등록', danger: true }))) return;
      sessionStorage.setItem('bm-new-video', JSON.stringify({ ...p, title: info.title, channel: info.channel, ok: info.ok }));
      go('videos', { series: s.id, new: '1' });
    });
    btn.addEventListener('click', run);
    urlIn.addEventListener('keydown', (e) => e.key === 'Enter' && (e.preventDefault(), run()));
    return h('section', { class: 'panel quick-add' },
      h('h3', {}, '▶ YouTube 영상 추가'),
      h('div', { class: 'row' }, urlIn, btn),
      h('p', { class: 'fld-hint' }, '주제가는 홈페이지에서 누르면 YouTube 영상 페이지가 새 탭으로 열립니다. AI 커버·리믹스·동요 재녹음·편집본·재배포 금지 영상은 등록하지 않습니다.'));
  };

  await collectionPage(view, {
    route: 'videos', params: { ...params, series: s.id }, go,
    noun: '영상',
    path: 'data/videos.json',
    top: h('div', {}, seriesTop(s), params.id || params.new ? null : quick()),
    arrayOf: (d) => (d.videos ||= []),
    keyOf: (v) => `${v.id}~${v.series}~${v.target?.version || ''}~${v.target?.theme || v.target?.unit || ''}`,
    cardOf: (v) => ({
      title: v.title || v.id,
      sub: targets.find((t) => { try { const o = JSON.parse(t.value); return o.type === v.target?.type && (o.theme || o.unit || '') === (v.target?.theme || v.target?.unit || '') && (o.version || '') === (v.target?.version || ''); } catch { return false; } })?.label || '',
      tags: [PROTECTED[v.id] ? '★ 지정 영상' : '', LANG[v.lang], KIND[v.kind], v.primary ? '대표' : '', v.available === 'gone' ? '재생 불가' : '', /unofficial|user_designated/.test(v.rights) ? '권리 미확인' : ''],
      img: YT_ID.test(v.id) ? thumb(v.id) : null
    }),
    searchText: (v) => `${v.id} ${v.title} ${v.channel}`,
    scope: (v) => v.series === s.id || v.series === '*',
    filters: [
      { label: '언어', options: LANG, test: (v, x) => v.lang === x },
      { label: '종류', options: KIND, test: (v, x) => v.kind === x }
    ],
    listNote: '한 곡에 영상이 여러 개면 「대표」 → 방영 영상 → 공식 음원 순으로 보여 줍니다.',
    fields: (v, { isNew }) => videoFields(targets, isNew),
    newItem: () => {
      const p = JSON.parse(sessionStorage.getItem('bm-new-video') || '{}');
      sessionStorage.removeItem('bm-new-video');
      if (!p.id) return { id: '', series: s.id, target: null, kind: 'op', lang: 'ko', rights: 'unofficial' };
      return {
        id: p.id, series: s.id, target: null, kind: 'op', lang: 'ko', title: p.title, channel: p.channel, rights: 'unofficial',
        start: p.start, available: p.ok ? 'ok' : undefined, availableCheckedAt: p.ok ? today() : undefined, embed: 'ok', verifiedAt: today()
      };
    },
    validate: (v, { isNew, doc, prev }) => {
      if (!YT_ID.test(v.id || '')) throw userError('YouTube 주소를 확인해 주세요.');
      // 곡을 골랐으면 종류·언어를 곡에 맞춰 줍니다
      const t = targets.find((o) => { try { return JSON.stringify(JSON.parse(o.value)) === JSON.stringify(v.target); } catch { return false; } });
      if (isNew && t?.kind) { if (t.kind !== 'theme') v.kind = t.kind; v.lang = t.lang; }
      if (isNew && doc.videos.some((x) => x.id === v.id && JSON.stringify(x.target) === JSON.stringify(v.target))) throw userError('같은 곳에 같은 영상이 이미 있습니다.');
      if (prev && PROTECTED[prev.id] && JSON.stringify(prev.target) !== JSON.stringify(v.target)) throw userError(`「${PROTECTED[prev.id]}」는 직접 지정한 영상이라 연결할 곳을 바꿀 수 없습니다.`);
    },
    strictDelete: (v) => (PROTECTED[v.id] ? v.id : ''),
    onDelete: async (doc, v) => {
      const reason = await ask('지우는 이유를 적어 주세요. (영상 기록에 남습니다)', { prompt: true, placeholder: '예: YouTube에서 재생 불가', ok: '기록하고 삭제' });
      (doc.removed ||= []).push({ id: v.id, date: today(), series: v.series, title: v.title, reason: { ko: reason || '관리자 페이지에서 삭제' } });
    },
    notice: (v) => (PROTECTED[v.id] ? `직접 지정한 영상입니다 (${PROTECTED[v.id]}). 다른 영상으로 바꾸지 않습니다.` : null),
    panels: (v) => (v.id ? h('a', { class: 'yt-preview', href: `https://www.youtube.com/watch?v=${v.id}`, target: '_blank', rel: 'noopener noreferrer' },
      h('img', { src: thumb(v.id), alt: '' }), h('span', { class: 'yt-play', 'aria-hidden': 'true' }, '▶'), h('span', { class: 'yt-cap' }, 'YouTube에서 보기 ↗')) : null),
    previewUrl: (v) => `../series.html?id=${encodeURIComponent(v.series && v.series !== '*' ? v.series : s.id)}#${v.target?.type === 'theme' ? 'themes' : 'media'}`
  });
}

