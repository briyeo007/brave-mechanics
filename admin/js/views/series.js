// 작품 관리: data/series.json (목록·순서) + data/series/<작품>.json 의 overview + data/themes/<작품>.json
import { h, tKo, toast, busy, dualEditor, evidenceFields, sourcesField, checkId, VERIF } from '../kit.js';
import { getDoc, saveDoc, publish, seriesPath, themesPath, imagesPath } from '../store.js';
import { collectionEditor, docStatusChip } from '../collection.js';
import { editCtx } from './common.js';

const STATUS = { active: '공개 (도감 있음)', planned: '준비 중' };
const DUB = { '': '(없음)', video: '비디오판', kbs: 'KBS', sbs: 'SBS', mbc: 'MBC', anibox: '애니박스' };

export default async function (view, params, { go }) {
  const idx = await getDoc('data/series.json');
  const franchises = Object.fromEntries((idx.franchises || []).map((f) => [f.id, tKo(f.name)]));
  const created = new Set();

  const box = h('div');
  view.append(box);
  const ed = await collectionEditor(box, {
    title: '작품',
    path: 'data/series.json',
    load: async () => {
      const d = await getDoc('data/series.json');
      d.series.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      return d;
    },
    arrayOf: (d) => (d.series ||= []),
    labelOf: (x) => `${x.order ?? ''}. ${tKo(x.title)}`,
    tagsOf: (x) => [x.year, STATUS[x.status] || x.status],
    searchText: (x) => `${x.id} ${x.title?.ko} ${x.title?.ja} ${x.title?.en}`,
    onReorder: (items) => items.forEach((x, i) => (x.order = i + 1)),
    selectId: params.id,
    fields: (x, { isNew }) => [
      { k: 'id', label: '작품 ID', type: 'text', required: true, readonly: !isNew, hint: isNew ? '예: dagarn. 상세·주제가·이미지 문서가 이 ID로 만들어집니다.' : '' },
      { k: 'title', label: '제목 (국내 방영명 / 일본어 원제 / 영어)', type: 'i18n', required: true },
      { k: 'franchise', label: '프랜차이즈', type: 'select', options: franchises },
      { k: 'year', label: '방영 연도', type: 'number' },
      { k: 'period', label: '방영 기간', type: 'text', placeholder: '1992-02-08 ~ 1993-01-23' },
      { k: 'status', label: '상태', type: 'select', options: STATUS },
      { k: 'verification', label: '검증 상태', type: 'select', options: VERIF },
      sourcesField(),
      { k: 'dataFile', label: '상세 문서', type: 'text', readonly: true },
      { k: 'themesFile', label: '주제가 문서', type: 'text', readonly: true },
      { k: 'imagesFile', label: '이미지 문서', type: 'text', readonly: true }
    ],
    ctx: await editCtx(null),
    newItem: (d) => ({ id: '', franchise: 'brave', order: (d.series?.length || 0) + 1, title: { ko: '' }, status: 'active', verification: 'checking', sources: [] }),
    validate: async (x, { isNew, doc }) => {
      if (!isNew) return;
      checkId(x.id, doc.series.map((s) => s.id));
      x.order = doc.series.length + 1;
      x.dataFile = seriesPath(x.id);
      x.themesFile = themesPath(x.id);
      x.imagesFile = imagesPath(x.id);
      // 상세·주제가·이미지 문서를 빈 틀로 만듭니다(이미 있으면 그대로).
      if (!(await getDoc(x.dataFile, { optional: true })))
        await saveDoc(x.dataFile, { id: x.id, overview: { synopsis: { ko: '' }, basis: 'secondary', verification: 'checking', sources: [] }, characters: [], units: [], guides: [] }, { note: '새 작품' });
      if (!(await getDoc(x.themesFile, { optional: true })))
        await saveDoc(x.themesFile, { series: x.id, original: { themes: [] }, korean: { status: 'unregistered', versions: [] } }, { note: '새 작품' });
      if (!(await getDoc(x.imagesFile, { optional: true })))
        await saveDoc(x.imagesFile, { series: x.id, images: [], refs: [] }, { note: '새 작품' });
      created.add(x.id);
    },
    publishPaths: (d) => ['data/series.json', ...[...created].flatMap((id) => {
      const m = d.series.find((s) => s.id === id);
      return m ? [m.dataFile, m.themesFile, m.imagesFile] : [];
    })],
    strictDelete: (x) => x.id,
    beforeDelete: async () => true,
    previewUrl: (x) => `../series.html?id=${encodeURIComponent(x.id)}`,
    notice: (x, { isNew }) => (isNew ? null : '목록에서 지워도 상세·주제가·이미지 문서는 남습니다(다시 추가하면 복원).'),
    helpText: '↑↓로 작품 순서를 바꾸면 홈페이지 작품 목록 순서(order)가 바뀝니다.'
  });

  // ----- 작품 상세(개요)·주제가 -----
  const list = ed.getDoc().series;
  const current = params.id && list.some((s) => s.id === params.id) ? params.id : list[0]?.id;
  const sel = h('select', { class: 'input', 'aria-label': '작품' }, list.map((s) => h('option', { value: s.id, selected: s.id === current }, tKo(s.title))));
  sel.addEventListener('change', () => go('series', { id: sel.value }));
  const detailBox = h('div');
  view.append(h('h2', { class: 'h-sub' }, '작품 상세 · 주제가'), h('div', { class: 'coll-bar' }, h('label', { class: 'picker' }, h('span', { class: 'muted small' }, '작품'), sel)), detailBox);
  if (current) await detailEditors(detailBox, current);
}

async function detailEditors(root, id) {
  const ctx = await editCtx(id);
  const detail = await getDoc(seriesPath(id), { optional: true });
  const themes = await getDoc(themesPath(id), { optional: true });

  // 개요
  if (detail) {
    const ov = dualEditor([
      { k: 'synopsis', label: '작품 소개·세계관', type: 'i18nText', rows: 8 },
      { k: 'primaryDub', label: '대표 더빙판 (기본 표시 이름)', type: 'select', options: DUB },
      { k: 'broadcast', label: '일본 방영 정보 broadcast', type: 'json', rows: 8 },
      { k: 'koreanReleases', label: '국내 방영·출시 koreanReleases[] — { version, label, title, channel, period, note }', type: 'json', rows: 12 },
      { k: 'production', label: '제작 production', type: 'json', rows: 6 },
      { k: 'staff', label: '스태프 staff', type: 'json', rows: 6 },
      { k: 'facts', label: '기타 사실 facts', type: 'json', rows: 6 },
      { k: 'toyNotes', label: '완구 메모 toyNotes', type: 'json', rows: 4 },
      ...evidenceFields(),
      sourcesField()
    ], detail.overview || {}, ctx);
    const chip = h('span', {}, await docStatusChip(seriesPath(id)));
    const save = h('button', { type: 'button', class: 'btn' }, '임시 저장');
    const pub = h('button', { type: 'button', class: 'btn btn-primary' }, '저장 후 게시');
    const doSave = async () => {
      const cur = await getDoc(seriesPath(id)); // 다른 화면에서 바뀐 units 등을 덮어쓰지 않도록 최신본에 overview만 교체
      cur.overview = ov.get();
      await saveDoc(seriesPath(id), cur, { note: '작품 개요 수정' });
    };
    save.addEventListener('click', () => busy(save, async () => { await doSave(); toast('임시 저장했습니다.'); chip.replaceChildren(await docStatusChip(seriesPath(id))); }));
    pub.addEventListener('click', () => busy(pub, async () => { await doSave(); await publish([seriesPath(id)]); toast('게시했습니다.'); chip.replaceChildren(await docStatusChip(seriesPath(id))); }));
    root.append(h('section', { class: 'panel stack' },
      h('header', { class: 'edit-head' }, h('h3', {}, '작품 소개·방영 정보'), h('code', { class: 'muted' }, seriesPath(id)), chip,
        h('a', { class: 'btn btn-sm btn-ghost', href: `../series.html?id=${encodeURIComponent(id)}&preview=1`, target: '_blank', rel: 'noopener' }, '미리보기 ↗')),
      h('p', { class: 'muted small' }, '국내 방영명·방영 정보는 나무위키를 기본 출처로 적습니다. 국내판 판(version) ID는 기체·인물의 「판별 국내 명칭」 입력란이 됩니다.'),
      ov.el, h('div', { class: 'edit-actions' }, save, pub)));
  }

  // 주제가
  if (themes) {
    const th = dualEditor([
      { k: 'original', label: '일본 원작 original — { label, broadcaster, period, episodes, themes[] }', type: 'json', rows: 14 },
      { k: 'korean', label: '한국어판 korean — { status: registered|unregistered|none, versions[] }', type: 'json', rows: 18, hint: '한국어판이 없다는 근거가 있을 때만 status: none, 정보를 못 찾았으면 unregistered. 영상 연결은 「주제가·영상」 메뉴에서 합니다.' }
    ], themes, ctx);
    const chip = h('span', {}, await docStatusChip(themesPath(id)));
    const save = h('button', { type: 'button', class: 'btn' }, '임시 저장');
    const pub = h('button', { type: 'button', class: 'btn btn-primary' }, '저장 후 게시');
    const doSave = async () => {
      const next = th.get();
      const st = next.korean?.status;
      if (st && !['registered', 'unregistered', 'none'].includes(st)) throw new Error('korean.status는 registered · unregistered · none 중 하나입니다.');
      await saveDoc(themesPath(id), next, { note: '주제가 수정' });
    };
    save.addEventListener('click', () => busy(save, async () => { await doSave(); toast('임시 저장했습니다.'); chip.replaceChildren(await docStatusChip(themesPath(id))); }));
    pub.addEventListener('click', () => busy(pub, async () => { await doSave(); await publish([themesPath(id)]); toast('게시했습니다.'); chip.replaceChildren(await docStatusChip(themesPath(id))); }));
    root.append(h('section', { class: 'panel stack' },
      h('header', { class: 'edit-head' }, h('h3', {}, '오프닝·엔딩 주제가 정보'), h('code', { class: 'muted' }, themesPath(id)), chip,
        h('a', { class: 'btn btn-sm btn-ghost', href: `../series.html?id=${encodeURIComponent(id)}&preview=1#themes`, target: '_blank', rel: 'noopener' }, '미리보기 ↗')),
      th.el, h('div', { class: 'edit-actions' }, save, pub)));
  }
}
