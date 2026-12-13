// 작품 관리
// - 목록: 작품 카드, 순서 바꾸기(홈페이지 작품 순서)
// - 편집: [기본 정보] [작품 소개·방영] [국내 방영판] [주제가] 탭. 저장·게시는 탭과 상관없이 한 번에 처리합니다.
//   (data/series.json 의 작품 항목 + data/series/<작품>.json 의 overview + data/themes/<작품>.json)
import { h, put, tKo, toast, ask, buildForm, evidenceFields, sourcesField, checkId, makeId, VERIF, IMAGE_STATUS, DUB_LABEL, userError, add } from '../kit.js';
import { getDoc, saveDoc, publish, seriesPath, themesPath, imagesPath } from '../store.js';
import { collectionPage, actionBar, statusBadge, openPreview } from '../page.js';
import { loadImages } from '../media.js';
import { editCtx, dubOptions } from './common.js';
import { logoField } from '../logo-field.js';

const STATUS = { active: '공개 (도감 있음)', planned: '준비 중' };
const THEME_KIND = { op: '오프닝', ed: '엔딩', theme: '주제곡 (오프닝·엔딩 구분 없음)' };
const PHASE = { all: '전 기간', main: '정규', early: '전기', late: '후기', final: '최종화', special: '특별 사용' };
const CREDIT_ROLE = { lyrics: '작사', music: '작곡', arrangement: '편곡', music_arr: '작곡·편곡', lyrics_music: '작사·작곡', all: '작사·작곡·편곡', vocals: '노래', production: '제작' };
const TITLE_LANG = { ja: '일본어', ko: '한국어', en: '영어' };
const KO_STATUS = { registered: '한국어판 있음 (아래에 판 등록)', unregistered: '아직 정보를 못 찾음 (미등록)', none: '한국어판 없음 (없다는 근거가 있을 때만)' };

const themeFields = [
  { k: 'kind', label: '곡 종류', type: 'select', options: THEME_KIND },
  { k: 'phase', label: '사용 기간', type: 'select', options: PHASE },
  { k: 'episodes', label: '사용 화수', type: 'text', placeholder: '예: 1~26화' },
  {
    k: 'title', label: '곡 제목', type: 'obj', hint: '제목을 모르면 비워 두세요. 홈페이지에 「미등록」으로 나옵니다.',
    fields: [
      { k: 'orig', label: '원래 제목', type: 'text' },
      { k: 'lang', label: '원래 제목 언어', type: 'select', options: TITLE_LANG },
      { k: 'ko', label: '한국어 제목', type: 'text' },
      { k: 'koBasis', label: '한국어 제목 근거', type: 'select', options: { estimate: '직접 번역함 (자체 번역)', secondary: '자료에 나온 제목' }, empty: '(따로 표시 안 함)' }
    ]
  },
  { k: 'titleNote', label: '제목 메모', type: 'i18n', langs: ['ko'] },
  { k: 'variant', label: '버전 설명', type: 'i18n', langs: ['ko'] },
  {
    k: 'credits', label: '참여자', type: 'objlist', compact: true, addLabel: '+ 참여자 추가',
    fields: [
      { k: 'role', label: '역할', type: 'select', options: CREDIT_ROLE },
      { k: 'name', label: '이름', type: 'text' },
      { k: 'lang', label: '이름 언어', type: 'select', options: TITLE_LANG }
    ]
  },
  {
    k: 'films', label: '극장판 등 다른 사용처', type: 'objlist', addLabel: '+ 사용처 추가', summary: (f) => `${PHASE[f.phase] || f.phase || ''} ${f.episodes || ''}`,
    fields: [
      { k: 'phase', label: '구분', type: 'select', options: PHASE },
      { k: 'episodes', label: '화수', type: 'text' },
      { k: 'note', label: '메모', type: 'i18n', langs: ['ko'] }
    ]
  },
  { k: 'notes', label: '메모', type: 'objlist', compact: true, addLabel: '+ 메모 추가', fields: [{ k: 'ko', label: '내용', type: 'textarea', rows: 2 }] },
  { k: 'verification', label: '확인 상태', type: 'select', options: VERIF },
  sourcesField()
];
const themeList = (label) => ({
  k: 'themes', label, type: 'objlist', addLabel: '+ 곡 추가', newTitle: '새 곡',
  summary: (t) => `${THEME_KIND[t.kind]?.replace(/ \(.*\)/, '') || '곡'} · ${t.title?.ko || t.title?.orig || '제목 미등록'}`,
  newItem: () => ({ id: `song-${Date.now().toString(36)}`, kind: 'op', phase: 'all', title: null, credits: [], verification: 'checking', sources: [] }),
  fields: themeFields
});

export default async function (view, params, { go }) {
  if (params.franchise) return franchiseEditor(view, params, go);
  if (params.id || params.new) return seriesEditor(view, params, go);
  const thumbs = new Map();
  const idx = await getDoc('data/series.json');
  for (const s of idx.series) {
    const im = s.imagesFile ? await loadImages(s.id) : null;
    const kv = im?.images?.find((x) => (x.targets || []).some((t) => t.type === 'series' && t.slot === 'keyVisual'));
    if (kv?.src) thumbs.set(s.id, kv.src);
  }
  await collectionPage(view, {
    route: 'series', params, go,
    noun: '작품',
    path: 'data/series.json',
    load: async () => {
      const d = await getDoc('data/series.json');
      d.series.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      return d;
    },
    arrayOf: (d) => (d.series ||= []),
    onReorder: (items) => items.forEach((x, i) => (x.order = i + 1)),
    cardOf: (s) => ({ title: tKo(s.title), sub: [s.title?.ja, s.year].filter(Boolean).join(' · '), tags: [`${s.order}번째`, STATUS[s.status]?.replace(/ \(.*\)/, ''), s.imageStatus === 'complete' ? '수록 완료' : '확인중'], img: thumbs.get(s.id), placeholder: String(s.order ?? '') }),
    searchText: (s) => `${s.id} ${s.title?.ko} ${s.title?.ja} ${s.title?.en}`,
    listNote: '「순서 바꾸기」로 홈페이지 작품 목록 순서를 바꿉니다. 작품을 누르면 소개·방영 정보·국내 방영판·주제가를 고칠 수 있습니다.',
    fields: () => [],
    newItem: () => ({})
  });
  // 사이트 공통 로고(시리즈 로고) 편집으로 가는 칸
  const idx2 = await getDoc('data/series.json');
  const brave = (idx2.franchises || []).find((f) => f.id === 'brave');
  if (brave) view.prepend(h('div', { class: 'notice' },
    h('strong', {}, '사이트 공통 로고 '), brave.logo ? '등록됨 (홈 첫 화면·작품 목록 위에 보임). ' : '없음. ',
    h('a', { href: '#/series?franchise=brave' }, '공통 로고 바꾸기 →')));
}

// 사이트 공통 로고: data/series.json franchises[] 의 logo
async function franchiseEditor(view, params, go) {
  const idx = await getDoc('data/series.json');
  const fr = (idx.franchises || []).find((f) => f.id === params.franchise);
  if (!fr) {
    add(view, h('div', { class: 'empty-box' }, '시리즈를 찾지 못했습니다.', h('p', {}, h('a', { href: '#/series' }, '← 작품 목록'))));
    return;
  }
  const form = buildForm([
    { section: `${tKo(fr.name)} — 사이트 공통 로고` },
    logoField({ label: '사이트 공통 로고', owner: () => fr.id, hint: '홈 첫 화면과 「수록 작품」 목록 위에 보입니다. 비우면 글자 제목만 보입니다.' })
  ], fr, {});
  const status = h('span');
  const refresh = async () => put(status, await statusBadge(['data/series.json']));
  let dirty = false;
  view.addEventListener('change', () => { dirty = true; view.dataset.dirty = '1'; });
  async function save() {
    const cur = await getDoc('data/series.json');
    const i = (cur.franchises || []).findIndex((f) => f.id === fr.id);
    if (i < 0) throw userError('시리즈를 찾지 못했습니다. 새로 고쳐 주세요.');
    cur.franchises[i] = { ...cur.franchises[i], ...form.get() };
    if (!form.get().logo) delete cur.franchises[i].logo;
    await saveDoc('data/series.json', cur, { note: `사이트 공통 로고: ${tKo(fr.name)}` });
    dirty = false;
    view.dataset.dirty = '0';
    refresh();
  }
  add(view,
    h('div', { class: 'edit-top' }, h('a', { class: 'back-link', href: '#/series', onclick: (e) => { if (dirty && !confirm('저장하지 않은 내용이 있습니다. 목록으로 갈까요?')) e.preventDefault(); else view.dataset.dirty = '0'; } }, '← 작품 목록'), status),
    h('h2', { class: 'edit-title' }, '사이트 공통 로고'),
    h('div', { class: 'panel form-panel' }, form.el),
    actionBar({
      onSave: async () => { await save(); toast('저장했습니다. 아직 홈페이지에는 보이지 않습니다.'); },
      onPublish: async () => { await save(); await publish(['data/series.json']); refresh(); toast('홈페이지에 게시했습니다.'); },
      onPreview: () => openPreview('../index.html', save)
    }));
  refresh();
}

async function seriesEditor(view, params, go) {
  const isNew = !params.id;
  const idx = await getDoc('data/series.json');
  let item = isNew ? { id: '', franchise: 'brave', order: idx.series.length + 1, title: { ko: '' }, status: 'active', verification: 'checking', sources: [] } : idx.series.find((s) => s.id === params.id);
  if (!item) {
    add(view, h('div', { class: 'empty-box' }, '작품을 찾지 못했습니다.', h('p', {}, h('a', { href: '#/series' }, '← 작품 목록'))));
    return;
  }
  const ctx = await editCtx(isNew ? null : item.id);
  const detail = isNew ? null : await getDoc(item.dataFile || seriesPath(item.id), { optional: true });
  const themes = isNew ? null : await getDoc(item.themesFile || themesPath(item.id), { optional: true });
  const franchises = Object.fromEntries((idx.franchises || []).map((f) => [f.id, tKo(f.name)]));

  const infoForm = buildForm([
    { section: '기본 정보' },
    { k: 'title', label: '작품 제목 (국내 방영명 · 일본어 원제 · 영어)', type: 'i18n', required: true, placeholder: '예: 전설의 용자 다간' },
    { k: 'year', label: '방영 연도', type: 'number', placeholder: '예: 1992' },
    { k: 'period', label: '방영 기간', type: 'text', placeholder: '예: 1992-02-08 ~ 1993-01-23' },
    { k: 'franchise', label: '시리즈', type: 'select', options: franchises },
    logoField({ label: '작품 로고', owner: () => item.id || 'new-series', hint: '홈페이지 작품 카드·작품 상세 위쪽에 원본 비율로 보입니다. 작품 제목·소개 글은 그대로 함께 보입니다. 로고가 없으면 원래 디자인(글자 제목)입니다.' }),
    { k: 'status', label: '공개 상태', type: 'select', options: STATUS },
    { k: 'imageStatus', label: '이미지 등록 상태', type: 'select', options: IMAGE_STATUS, empty: '확인중 — 이미지 등록·검증 진행 중 (기본)', hint: '이 작품의 로봇·인물 이미지 등록과 검증을 모두 마쳤을 때만 「수록 완료」로 바꾸세요. 홈페이지에서 이 작품 정보의 상태 표시가 「확인중」에서 「수록 완료」로 바뀝니다.' },
    { k: 'verification', label: '확인 상태', type: 'select', options: VERIF },
    sourcesField()
  ], item, ctx);

  const ov = detail?.overview || {};
  const releaseVersions = (ov.koreanReleases || []).map((r) => r.version).filter(Boolean);
  const overviewForm = detail ? buildForm([
    { section: '작품 소개·세계관' },
    { k: 'synopsis', label: '작품 소개', type: 'i18nText', langs: ['ko'], rows: 8 },
    { k: 'primaryDub', label: '홈페이지에 기본으로 보여 줄 이름 (방영판)', type: 'select', options: Object.fromEntries(releaseVersions.map((v) => [v, DUB_LABEL[v] || v])), empty: '(원작 이름 그대로)' },
    { k: 'production', label: '제작사', type: 'i18n', langs: ['ko', 'ja'] },
    { section: '일본 방영 정보' },
    {
      k: 'broadcast', label: '', type: 'obj', fields: [
        { k: 'start', label: '방영 시작일', type: 'date' },
        { k: 'end', label: '방영 종료일', type: 'date' },
        { k: 'episodes', label: '전체 화수', type: 'number' },
        { k: 'network', label: '방송국', type: 'i18n', langs: ['ko', 'ja'] },
        { k: 'slot', label: '방송 시간', type: 'i18n', langs: ['ko'] }
      ]
    },
    { section: '제작진·사실' },
    { k: 'staff', label: '제작진', type: 'objlist', compact: true, addLabel: '+ 제작진 추가', fields: [{ k: 'role', label: '역할', type: 'i18n', langs: ['ko'] }, { k: 'name', label: '이름', type: 'text' }] },
    { k: 'facts', label: '알아 두면 좋은 사실', type: 'objlist', compact: true, addLabel: '+ 사실 추가', fields: [{ k: 'ko', label: '내용', type: 'textarea', rows: 2 }] },
    { section: '출처·확인' },
    ...evidenceFields(),
    sourcesField()
  ], ov, ctx) : null;

  const releasesForm = detail ? buildForm([
    {
      k: 'koreanReleases', label: '국내 방영판 (비디오·KBS·SBS·MBC 등)', type: 'objlist', addLabel: '+ 방영판 추가', newTitle: '새 방영판',
      hint: '여기 등록한 판마다 로봇·인물의 「방영판별 이름」 입력칸이 생깁니다.',
      summary: (r) => `${DUB_LABEL[r.version] || r.version || '판'} · ${tKo(r.title) || ''}`,
      newItem: () => ({ version: 'kbs', label: { ko: 'KBS판' }, verification: 'checking', sources: [] }),
      fields: [
        { k: 'version', label: '판', type: 'select', options: dubOptions(releaseVersions), required: true },
        { k: 'label', label: '판 이름', type: 'i18n', langs: ['ko'], placeholder: '예: KBS판' },
        { k: 'title', label: '국내 제목', type: 'i18n', langs: ['ko'] },
        { k: 'channel', label: '방송사·출시사', type: 'text' },
        { k: 'period', label: '방영 시기', type: 'text', placeholder: '예: 1995 ~ 1996' },
        { k: 'note', label: '메모', type: 'i18nText', langs: ['ko'], rows: 3 },
        { k: 'verification', label: '확인 상태', type: 'select', options: VERIF },
        sourcesField()
      ]
    }
  ], ov, ctx) : null;

  const versionFields = [
    { k: 'id', label: '판', type: 'select', options: dubOptions(releaseVersions), required: true },
    { k: 'type', label: '형태', type: 'select', options: { broadcast: 'TV 방송', video: '비디오' } },
    { k: 'label', label: '판 이름', type: 'i18n', langs: ['ko'] },
    { k: 'title', label: '국내 제목', type: 'i18n', langs: ['ko'] },
    { k: 'broadcaster', label: '방송사', type: 'text' },
    { k: 'period', label: '방영 시기', type: 'text' },
    { k: 'periodNote', label: '시기 메모', type: 'i18n', langs: ['ko'] },
    { k: 'episodes', label: '화수', type: 'number' },
    { k: 'reruns', label: '재방송', type: 'objlist', addLabel: '+ 재방송 추가', summary: (r) => `${r.broadcaster || ''} ${r.period || ''}`, fields: [{ k: 'broadcaster', label: '방송사', type: 'text' }, { k: 'period', label: '시기', type: 'text' }, { k: 'note', label: '메모', type: 'i18n', langs: ['ko'] }] },
    { k: 'credits', label: '제작 참여', type: 'objlist', compact: true, addLabel: '+ 참여자 추가', fields: [{ k: 'role', label: '역할', type: 'select', options: CREDIT_ROLE }, { k: 'name', label: '이름', type: 'text' }] },
    { k: 'themesStatus', label: '곡 정보 상태 메모', type: 'i18n', langs: ['ko'] },
    { k: 'verification', label: '확인 상태', type: 'select', options: VERIF },
    sourcesField(),
    themeList('이 판의 주제가')
  ];
  const themesForm = themes ? buildForm([
    { section: '일본 원작 주제가' },
    {
      k: 'original', label: '', type: 'obj', fields: [
        { k: 'label', label: '구분 이름', type: 'i18n', langs: ['ko'] },
        { k: 'broadcaster', label: '방송사', type: 'i18n', langs: ['ko'] },
        { k: 'period', label: '방영 기간', type: 'text' },
        { k: 'episodes', label: '화수', type: 'number' },
        { k: 'verification', label: '확인 상태', type: 'select', options: VERIF },
        sourcesField(),
        themeList('원작 주제가')
      ]
    },
    { section: '한국어판 주제가' },
    {
      k: 'korean', label: '', type: 'obj', fields: [
        { k: 'status', label: '한국어판이 있나요?', type: 'select', options: KO_STATUS, required: true },
        { k: 'note', label: '설명', type: 'i18nText', langs: ['ko'], rows: 3 },
        { k: 'versions', label: '한국어판 (판별)', type: 'objlist', addLabel: '+ 한국어판 추가', newTitle: '새 한국어판', summary: (v) => `${DUB_LABEL[v.id] || v.id || '판'} · ${tKo(v.title) || ''}`, newItem: () => ({ id: 'kbs', type: 'broadcast', label: { ko: 'KBS판' }, themes: [], verification: 'checking', sources: [] }), fields: versionFields }
      ]
    }
  ], themes, ctx) : null;

  // ----- 탭 -----
  const TABS = [
    ['info', '기본 정보', infoForm.el],
    ['overview', '작품 소개·방영', overviewForm?.el],
    ['releases', '국내 방영판', releasesForm?.el],
    ['themes', '주제가', themesForm?.el]
  ].filter(([, , el]) => el);
  const panes = TABS.map(([k, , el]) => h('div', { class: 'panel form-panel tab-pane', 'data-tab': k, hidden: k !== (params.tab || 'info') }, el));
  const tabBar = h('div', { class: 'tabs-bar', role: 'tablist' }, TABS.map(([k, label]) => h('button', { type: 'button', role: 'tab', class: 'tab-btn', 'aria-selected': String(k === (params.tab || 'info')), onclick: (e) => {
    for (const b of tabBar.children) b.setAttribute('aria-selected', String(b === e.currentTarget));
    for (const p of panes) p.hidden = p.dataset.tab !== k;
  } }, label)));
  let dirty = false;
  view.addEventListener('input', () => { dirty = true; view.dataset.dirty = '1'; });
  view.addEventListener('change', () => { dirty = true; view.dataset.dirty = '1'; });

  const paths = () => (isNew && !item.id ? ['data/series.json'] : ['data/series.json', item.dataFile, item.themesFile].filter(Boolean));
  const status = h('span');
  const refresh = async () => put(status, await statusBadge(paths()));

  async function save() {
    const cur = await getDoc('data/series.json');
    let next = infoForm.get();
    if (isNew && !item.id) {
      next.id = makeId(next.title, cur.series.map((s) => s.id), 'series');
      checkId(next.id, cur.series.map((s) => s.id));
      next.order = cur.series.length + 1;
      next.dataFile = seriesPath(next.id);
      next.themesFile = themesPath(next.id);
      next.imagesFile = imagesPath(next.id);
      await saveDoc(next.dataFile, { id: next.id, overview: { synopsis: { ko: '' }, basis: 'secondary', verification: 'checking', sources: [] }, characters: [], units: [], guides: [] }, { note: '새 작품' });
      await saveDoc(next.themesFile, { series: next.id, original: { themes: [] }, korean: { status: 'unregistered', versions: [] } }, { note: '새 작품' });
      await saveDoc(next.imagesFile, { series: next.id, images: [], refs: [] }, { note: '새 작품' });
      cur.series.push(next);
    } else {
      const i = cur.series.findIndex((s) => s.id === item.id);
      if (i < 0) throw userError('작품 목록에서 이 작품을 찾지 못했습니다. 새로 고쳐 주세요.');
      cur.series[i] = next;
    }
    await saveDoc('data/series.json', cur, { note: `작품 정보: ${tKo(next.title)}` });
    if (detail) {
      const d = await getDoc(item.dataFile);
      const o = overviewForm.get();
      const r = releasesForm.get();
      if (r.koreanReleases === undefined) delete o.koreanReleases;
      else o.koreanReleases = r.koreanReleases;
      d.overview = o;
      await saveDoc(item.dataFile, d, { note: '작품 소개·방영 정보' });
    }
    if (themes) {
      const t = themesForm.get();
      await saveDoc(item.themesFile, t, { note: '주제가 정보' });
    }
    const wasNew = isNew && !item.id;
    item = next;
    dirty = false;
    view.dataset.dirty = '0';
    refresh();
    if (wasNew) {
      toast('작품을 만들었습니다. 이제 로봇·인물을 추가할 수 있습니다.');
      go('series', { id: next.id });
    }
  }

  add(view, 
    h('div', { class: 'edit-top' }, h('a', { class: 'back-link', href: '#/series', onclick: (e) => { if (dirty && !confirm('저장하지 않은 내용이 있습니다. 목록으로 갈까요?')) e.preventDefault(); else view.dataset.dirty = '0'; } }, '← 작품 목록'), status),
    h('h2', { class: 'edit-title' }, isNew ? '새 작품' : tKo(item.title)),
    isNew ? h('div', { class: 'notice' }, '제목을 입력하고 「저장」하면 작품 소개·방영판·주제가 탭이 생깁니다.') : null,
    tabBar,
    ...panes,
    actionBar({
      onSave: async () => { await save(); toast('저장했습니다. 아직 홈페이지에는 보이지 않습니다.'); },
      onPublish: async () => { await save(); await publish(paths()); refresh(); toast('홈페이지에 게시했습니다.'); },
      onPreview: isNew ? null : () => openPreview(`../series.html?id=${encodeURIComponent(item.id)}`, save),
      onDelete: async () => {
        if (isNew) { view.dataset.dirty = '0'; return go('series'); }
        if (!(await ask(`「${tKo(item.title)}」을(를) 작품 목록에서 뺄까요?\n로봇·인물·주제가 자료는 지우지 않고 남겨 둡니다(다시 추가하면 복원).`, { ok: '목록에서 빼기', danger: true, requireText: tKo(item.title) }))) return;
        const cur = await getDoc('data/series.json');
        cur.series = cur.series.filter((s) => s.id !== item.id);
        cur.series.forEach((s, i) => (s.order = i + 1));
        await saveDoc('data/series.json', cur, { note: `작품 목록에서 빼기: ${tKo(item.title)}` });
        toast('작품 목록에서 뺐습니다. 「게시」하면 홈페이지에서도 빠집니다.');
        view.dataset.dirty = '0';
        go('series');
      },
      deleteLabel: isNew ? '취소' : '목록에서 빼기'
    }));
  refresh();
}

