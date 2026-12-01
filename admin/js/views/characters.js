// 등장인물·악당 관리: data/series/<작품>.json 의 characters[]
import { h, tKo, evidenceFields, sourcesField, checkId } from '../kit.js';
import { seriesPath, getDoc } from '../store.js';
import { collectionEditor } from '../collection.js';
import { pickSeries, editCtx, SIDE, CHAR_ROLE } from './common.js';

export const characterFields = (isNew) => [
  { k: 'id', label: 'ID', type: 'text', required: true, readonly: !isNew },
  { k: 'name', label: '이름 (원작 음역 / 일본어 / 영어)', type: 'i18n', required: true },
  { k: 'dubNames', label: '판별 국내 명칭', type: 'dub', hint: '나무위키 등 출처로 확인된 판(비디오·KBS·SBS·MBC)별 이름만 적습니다.' },
  { k: 'nameVariants', label: '다른 표기', type: 'objlist', compact: true, fields: [{ k: 'ko', label: '표기', type: 'text' }] },
  { k: 'side', label: '진영', type: 'select', options: SIDE, required: true },
  { k: 'role', label: '역할', type: 'select', options: { '': '(선택)', ...CHAR_ROLE } },
  { k: 'voice', label: '성우 (일본)', type: 'text' },
  { k: 'voiceKo', label: '국내 성우 (판별)', type: 'dubPlain' },
  { k: 'desc', label: '설명', type: 'i18nText', rows: 6 },
  { k: 'related', label: '관련 기체·인물 ID', type: 'strlist' },
  { k: 'note', label: '메모', type: 'i18nText' },
  ...evidenceFields(),
  sourcesField()
];

export default async function (view, params, { go }) {
  const s = await pickSeries(params, go, 'characters');
  const ctx = await editCtx(s.id);
  const primaryDub = (await getDoc(seriesPath(s.id), { optional: true }))?.overview?.primaryDub;
  const sideFilter = h('select', { class: 'input', 'aria-label': '진영' }, h('option', { value: '' }, '전체'), Object.entries(SIDE).map(([k, v]) => h('option', { value: k }, v)));
  const box = h('div');
  view.append(box);
  const ed = await collectionEditor(box, {
    title: '등장인물',
    path: seriesPath(s.id),
    top: h('span', { class: 'bar-group' }, s.picker, sideFilter),
    arrayOf: (d) => (d.characters ||= []),
    labelOf: (c) => c.dubNames?.[primaryDub]?.ko || tKo(c.name) || c.id,
    tagsOf: (c) => [SIDE[c.side], CHAR_ROLE[c.role]],
    searchText: (c) => `${c.id} ${c.name?.ko} ${c.name?.ja} ${c.name?.en} ${Object.values(c.dubNames || {}).map((x) => x.ko).join(' ')}`,
    filter: (c) => !sideFilter.value || c.side === sideFilter.value,
    ctx,
    selectId: params.id,
    fields: (c, { isNew }) => characterFields(isNew),
    newItem: () => ({ id: '', name: { ko: '' }, side: 'ally', role: 'other', verification: 'checking', sources: [] }),
    validate: (c, { isNew, doc }) => isNew && checkId(c.id, doc.characters.map((x) => x.id)),
    previewUrl: () => `../series.html?id=${encodeURIComponent(s.id)}#characters`,
    helpText: '이미지는 「이미지」 메뉴에서 올리고 대상(인물)·위치(main)를 지정합니다.'
  });
  sideFilter.addEventListener('change', () => ed.refresh());
}
