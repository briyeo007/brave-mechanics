// 주제가·영상 관리: data/videos.json 의 videos[]
// YouTube 주소를 붙여 넣으면 ID를 뽑아 등록하고, 게시하면 주제가 카드·기체 페이지에 자동으로 연결됩니다.
import { h, tKo, today, ask, toast, busy } from '../kit.js';
import { getDoc, seriesList, themesPath, seriesPath } from '../store.js';
import { collectionEditor } from '../collection.js';

// 사용자가 지정한 영상(CLAUDE.md). 지우거나 ID를 바꾸려면 ID를 직접 입력해 확인해야 합니다.
export const PROTECTED = {
  BrEhsJ8sSIg: '가오가이거 한국판(KBS) 오프닝',
  TguvodF0Yr8: '마이트가인 KBS 2TV 방영판 오프닝',
  tPq_dyQ3GMw: '제이데커 MBC 더빙판 오프닝'
};

const RIGHTS = {
  official: '권리자 공식 업로드',
  label_audio: '레이블 공식 음원 (YouTube Topic)',
  rights_holder_permitted: '권리자 허락 확인',
  user_designated: '사용자 지정 · 권리 확인 안 됨',
  unofficial: '개인 업로드 · 권리 확인 안 됨'
};
const KIND = { op: '오프닝', ed: '엔딩', song: '주제가 음원·공연', episode: '공식 본편', transform: '변형', combine: '합체', finisher: '필살기', final: '최종 합체', toy: '완구 변형·합체', promo: '공식 홍보·Blu-ray' };
const LANG = { ko: '한국어판', ja: '일본어판' };
const YT_ID = /^[A-Za-z0-9_-]{11}$/;

export function parseYouTube(input) {
  const s = (input || '').trim();
  if (YT_ID.test(s)) return { id: s };
  let u;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  let id = null;
  if (host === 'youtu.be') id = u.pathname.slice(1, 12);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/) || [])[1];
  }
  if (!id || !YT_ID.test(id)) return null;
  const t = u.searchParams.get('t') || u.searchParams.get('start');
  return { id, start: t ? parseInt(t, 10) || undefined : undefined };
}

/** YouTube oEmbed로 제목·채널을 읽습니다(삭제·비공개면 실패). */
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

async function themeOptions(seriesId) {
  const out = { versions: [{ value: 'jp', label: '일본 원작' }], themes: [] };
  if (!seriesId || seriesId === '*') return out;
  const d = await getDoc(themesPath(seriesId), { optional: true });
  if (!d) return out;
  for (const th of d.original?.themes || []) out.themes.push({ value: th.id, label: `jp · ${th.title?.orig || th.title?.ko || th.kind}` });
  for (const v of d.korean?.versions || []) {
    out.versions.push({ value: v.id, label: tKo(v.label) || v.id });
    for (const th of v.themes || []) out.themes.push({ value: th.id, label: `${v.id} · ${th.title?.ko || th.title?.orig || th.kind}` });
  }
  return out;
}

export const videoFields = ({ seriesOpts, allVersions = [], allThemes = [], allUnits = [] }, isNew) => [
  { section: '영상' },
  { k: 'id', label: 'YouTube 영상 ID', type: 'text', required: true, readonly: !isNew, hint: '위 「주소로 추가」를 쓰면 자동으로 채워집니다.' },
  { k: 'series', label: '작품', type: 'select', options: seriesOpts, required: true },
  {
    k: 'target', label: '연결 대상', type: 'obj',
    fields: [
      { k: 'type', label: '대상 종류', type: 'select', options: { theme: '주제가', unit: '기체', series: '작품 영상 탭' }, required: true },
      { k: 'version', label: '판 (주제가: jp·kbs·sbs·mbc·video 등)', type: 'text', list: allVersions },
      { k: 'theme', label: '주제가 ID', type: 'text', list: allThemes, hint: '주제가 데이터(themes)의 곡 ID. 판과 곡이 맞아야 카드에 연결됩니다.' },
      { k: 'unit', label: '기체 ID', type: 'text', list: allUnits }
    ]
  },
  { k: 'kind', label: '종류', type: 'select', options: KIND, required: true },
  { k: 'lang', label: '언어', type: 'select', options: LANG, required: true, hint: '한국어판은 화면의 한국어 제목 로고·가사 자막·크레디트와 설명란(방송사·가수)으로 확인한 뒤에만 「한국어판」으로 둡니다.' },
  { k: 'title', label: '영상 제목', type: 'text' },
  { k: 'channel', label: '업로드 채널', type: 'text' },
  { k: 'rights', label: '권리 상태', type: 'select', options: RIGHTS, required: true },
  { k: 'primary', label: '이 곡의 지정 영상(primary) — 가장 먼저 보여 줍니다', type: 'bool' },
  { section: '재생 확인' },
  { k: 'available', label: '재생 상태', type: 'select', options: { '': '(미확인)', ok: '재생 가능', gone: '삭제·비공개·재생 불가' } },
  { k: 'availableCheckedAt', label: '재생 확인일', type: 'date' },
  { k: 'embed', label: '외부 재생(임베드)', type: 'select', options: { ok: '허용', blocked: '차단 — 링크만 표시' } },
  { k: 'verifiedAt', label: '내용 확인일', type: 'date' },
  { k: 'start', label: '시작 위치(초) — 직접 확인한 경우만', type: 'number' },
  { k: 'seconds', label: '길이(초)', type: 'number' },
  { k: 'note', label: '판별 근거·메모', type: 'i18nText', langs: ['ko'], hint: '판(비디오·KBS·SBS·MBC)을 무엇으로 판별했는지 적습니다.' }
];
export default async function (view, params) {
  const list = await seriesList();
  const seriesOpts = { '*': '전체(*)', ...Object.fromEntries(list.map((s) => [s.id, tKo(s.title)])) };
  const filterSel = h('select', { class: 'input', 'aria-label': '작품 필터' }, h('option', { value: '' }, '전체 작품'), list.map((s) => h('option', { value: s.id, selected: s.id === params.series }, tKo(s.title))));
  const langSel = h('select', { class: 'input', 'aria-label': '언어' }, h('option', { value: '' }, '모든 언어'), Object.entries(LANG).map(([k, v]) => h('option', { value: k }, v)));

  // 작품별 주제가·기체 목록 (입력 도움말)
  const cache = new Map();
  const opts = async (sid) => {
    if (!cache.has(sid)) {
      const t = await themeOptions(sid);
      const d = sid && sid !== '*' ? await getDoc(seriesPath(sid), { optional: true }) : null;
      cache.set(sid, { ...t, units: (d?.units || []).map((u) => ({ value: u.id, label: tKo(u.name) })) });
    }
    return cache.get(sid);
  };
  for (const s of list) await opts(s.id);
  const allThemes = [...new Map([...cache.values()].flatMap((c) => c.themes.map((x) => [x.value, x]))).values()];
  const allVersions = [...new Map([...cache.values()].flatMap((c) => c.versions.map((x) => [x.value, x]))).values()];
  const allUnits = [...cache.values()].flatMap((c) => c.units);

  const fields = (v, { isNew }) => videoFields({ seriesOpts, allVersions, allThemes, allUnits }, isNew);


  // 주소로 추가
  const urlIn = h('input', { type: 'url', class: 'input', placeholder: 'https://www.youtube.com/watch?v=… 또는 youtu.be/…', 'aria-label': 'YouTube 주소' });
  const addBtn = h('button', { type: 'button', class: 'btn btn-primary' }, '주소로 추가');
  const box = h('div');
  view.append(
    h('div', { class: 'panel quick-add' },
      h('h3', {}, 'YouTube 링크로 영상 등록'),
      h('p', { class: 'muted small' }, '주제가는 홈페이지에서 썸네일·재생 버튼·제목 어디를 눌러도 YouTube 영상 페이지(watch?v=)가 새 탭으로 열립니다. 영상·음원은 내려받지 않습니다. AI 커버·리믹스·동요 재녹음·편집본·재배포 금지 복원본·패턴 덧씌운 영상은 등록하지 않습니다.'),
      h('div', { class: 'row' }, urlIn, addBtn)),
    box
  );

  let ed;
  let pending = null;
  ed = await collectionEditor(box, {
    title: '영상',
    path: 'data/videos.json',
    top: h('span', { class: 'bar-group' }, filterSel, langSel),
    arrayOf: (d) => (d.videos ||= []),
    labelOf: (v) => v.title || v.id,
    tagsOf: (v) => [PROTECTED[v.id] ? '지정 영상' : '', v.series, LANG[v.lang], KIND[v.kind], v.primary ? 'primary' : '', v.available === 'gone' ? '재생 불가' : '', v.rights === 'unofficial' || v.rights === 'user_designated' ? '권리 미확인' : ''],
    searchText: (v) => `${v.id} ${v.title} ${v.channel} ${v.series} ${v.target?.theme || ''} ${v.target?.unit || ''}`,
    filter: (v) => (!filterSel.value || v.series === filterSel.value) && (!langSel.value || v.lang === langSel.value),
    fields,
    selectId: params.id,
    newItem: () => {
      const p = pending || {};
      pending = null;
      return {
        id: p.id || '', series: filterSel.value || '', target: { type: 'theme' }, kind: 'op', lang: 'ko',
        title: p.title, channel: p.channel, rights: 'unofficial', start: p.start,
        available: p.available || undefined, availableCheckedAt: p.available ? today() : undefined, embed: 'ok', verifiedAt: today()
      };
    },
    normalize: (v) => {
      const t = v.target || {};
      for (const k of Object.keys(t)) if (t[k] == null) delete t[k];
      if (t.type !== 'theme') { delete t.version; delete t.theme; }
      if (t.type !== 'unit') delete t.unit;
      return v;
    },
    validate: (v, { isNew, doc, prev }) => {
      if (!YT_ID.test(v.id)) throw new Error('YouTube 영상 ID(11자)가 올바르지 않습니다.');
      if (isNew && doc.videos.some((x) => x.id === v.id && x.series === v.series && JSON.stringify(x.target) === JSON.stringify(v.target)))
        throw new Error('같은 대상에 같은 영상이 이미 등록되어 있습니다.');
      if (v.target?.type === 'theme' && (!v.target.version || !v.target.theme)) throw new Error('주제가 영상은 판과 주제가 ID가 필요합니다.');
      if (v.target?.type === 'unit' && !v.target.unit) throw new Error('기체 영상은 기체 ID가 필요합니다.');
      if (prev && PROTECTED[prev.id] && (prev.series !== v.series || JSON.stringify(prev.target) !== JSON.stringify(v.target)))
        throw new Error(`「${PROTECTED[prev.id]}」는 사용자가 지정한 영상이라 연결 대상을 바꿀 수 없습니다.`);
    },
    strictDelete: (v) => (PROTECTED[v.id] ? v.id : ''),
    onDelete: async (doc, v) => {
      const reason = await ask(`삭제 사유를 적어 주세요. 등록부의 removed 목록에 기록됩니다.${PROTECTED[v.id] ? `\n\n주의: ${PROTECTED[v.id]} (사용자 지정 영상)` : ''}`, { prompt: true, placeholder: '예: YouTube에서 재생 불가', ok: '기록' });
      (doc.removed ||= []).push({ id: v.id, date: today(), series: v.series, title: v.title, reason: { ko: reason || '관리자 페이지에서 삭제' } });
    },
    notice: (v) => (PROTECTED[v.id] ? `사용자가 지정한 영상입니다 (${PROTECTED[v.id]}). 다른 영상으로 바꾸지 않습니다.` : null),
    extraHead: (v) => (v.id ? h('a', { href: `https://www.youtube.com/watch?v=${v.id}`, target: '_blank', rel: 'noopener noreferrer', class: 'yt-thumb' },
      h('img', { src: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, alt: '', loading: 'lazy', width: 160, height: 90 }), h('span', { class: 'small' }, 'YouTube에서 보기 ↗')) : null),
    previewUrl: (v) => (v.series && v.series !== '*' ? `../series.html?id=${encodeURIComponent(v.series)}#${v.target?.type === 'theme' ? 'themes' : 'media'}` : '../'),
    helpText: '왼쪽 목록에서 영상을 고르거나 위에 YouTube 주소를 붙여 넣어 추가하세요.'
  });

  filterSel.addEventListener('change', () => ed.refresh());
  langSel.addEventListener('change', () => ed.refresh());

  addBtn.addEventListener('click', () => busy(addBtn, async () => {
    const p = parseYouTube(urlIn.value);
    if (!p) return toast('YouTube 주소에서 영상 ID를 찾지 못했습니다.', 'error');
    const info = await oembed(p.id);
    if (info.ok === false) {
      const go = await ask(`이 영상은 YouTube에서 정보를 읽을 수 없습니다(삭제·비공개 가능성, ${info.status}). 그래도 등록할까요?`, { ok: '등록', danger: true });
      if (!go) return;
    }
    pending = { ...p, title: info.title, channel: info.channel, available: info.ok ? 'ok' : undefined };
    urlIn.value = '';
    box.querySelector('.coll-list-head .btn-primary').click();
    toast(info.ok ? `「${info.title}」 정보를 채웠습니다. 작품·대상·판·권리를 확인한 뒤 저장하세요.` : '영상 ID를 채웠습니다. 나머지 정보를 입력하세요.');
  }));
}

