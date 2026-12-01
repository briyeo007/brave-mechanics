// 로봇 관리: data/series/<작품>.json 의 units[]
import { h, tKo, evidenceFields, sourcesField, checkId, BASIS, VERIF } from '../kit.js';
import { seriesPath, getDoc } from '../store.js';
import { collectionEditor } from '../collection.js';
import { pickSeries, editCtx, allUnitIds, SIDE, UNIT_ROLE, FORM_KIND } from './common.js';

const specFields = [
  { k: 'key', label: '키 (height·weight 등)', type: 'text' },
  { k: 'label', label: '항목명', type: 'i18n', langs: ['ko'] },
  { k: 'value', label: '값 (모르면 비움)', type: 'numtext', hint: '숫자 또는 「M5.2」 같은 표기' },
  { k: 'uom', label: '단위', type: 'text' },
  { k: 'basis', label: '근거', type: 'select', options: BASIS },
  { k: 'verification', label: '검증', type: 'select', options: VERIF },
  { k: 'note', label: '메모', type: 'i18n', langs: ['ko'] }
];

export function unitFields(ctx, isNew) {
  return [
    { section: '기본' },
    { k: 'id', label: 'ID (전체 사이트 고유)', type: 'text', required: true, readonly: !isNew, hint: isNew ? '영문 소문자·숫자·하이픈. 저장 후에는 바꿀 수 없습니다(합체·가이드·이미지 연결이 ID를 씁니다).' : '' },
    { k: 'name', label: '이름 (원작 음역 / 일본어 / 영어)', type: 'i18n', required: true, hint: '국내 더빙판 명칭은 아래 「판별 국내 명칭」에 넣으면 대표 더빙판 이름으로 표시됩니다.' },
    { k: 'nameBasis', label: '이름 근거', type: 'select', options: { '': '출처 표기', estimate: '자체 음역(estimate)' } },
    { k: 'dubNames', label: '판별 국내 명칭 (나무위키 등 출처 확인분만)', type: 'dub' },
    { k: 'side', label: '진영', type: 'select', options: SIDE, required: true },
    { k: 'role', label: '역할', type: 'select', options: UNIT_ROLE },
    { k: 'group', label: '소속', type: 'i18n', langs: ['ko'] },
    { k: 'voice', label: '성우 (일본)', type: 'text' },
    { k: 'voiceKo', label: '성우 (국내)', type: 'text' },
    { k: 'summary', label: '설정 요약', type: 'i18nText' },
    { section: '형태·제원' },
    {
      k: 'forms', label: '형태', type: 'objlist', addLabel: '+ 형태 추가',
      summary: (f) => `${tKo(f.name) || f.id || ''} ${f.kind ? `· ${FORM_KIND[f.kind] || f.kind}` : ''}`,
      fields: [
        { k: 'id', label: '형태 ID (vehicle·robot 등)', type: 'text' },
        { k: 'kind', label: '종류', type: 'select', options: { '': '(선택)', ...FORM_KIND } },
        { k: 'name', label: '형태 이름', type: 'i18n' },
        { k: 'desc', label: '설명', type: 'i18nText', rows: 3 },
        { k: 'specs', label: '제원', type: 'objlist', addLabel: '+ 제원 추가', summary: (s) => `${tKo(s.label) || s.key || ''} ${s.value ?? '미등록'}${s.uom || ''}`, fields: specFields }
      ]
    },
    { k: 'modes', label: '다단 변형 형태 이름', type: 'objlist', compact: true, fields: [{ k: 'ko', label: '이름', type: 'text' }] },
    { k: 'transformNote', label: '변형 메모 (부위별 접힘·회전·수납)', type: 'i18nText' },
    { section: '무기·필살기' },
    {
      k: 'weapons', label: '무기·필살기', type: 'objlist', addLabel: '+ 무기 추가',
      summary: (w) => `${tKo(w.name)}${w.finisher ? ' · 필살기' : ''}`,
      fields: [
        { k: 'name', label: '이름', type: 'i18n', required: true },
        { k: 'dubNames', label: '판별 국내 명칭', type: 'dub' },
        { k: 'desc', label: '설명', type: 'i18nText', rows: 3 },
        { k: 'finisher', label: '필살기', type: 'bool' },
        { k: 'toyOnly', label: '완구 오리지널 무장', type: 'bool' },
        { k: 'related', label: '관련 기체 ID', type: 'strlist' },
        { k: 'note', label: '메모', type: 'i18n', langs: ['ko'] }
      ]
    },
    { section: '합체' },
    { k: 'isCombination', label: '합체 형태', type: 'bool' },
    { k: 'combineName', label: '합체 구호·명칭', type: 'i18n' },
    {
      k: 'members', label: '구성 기체 (합체체를 넣으면 다단 계보가 그려집니다)', type: 'objlist', addLabel: '+ 구성 기체',
      summary: (m) => `${m.unit || ''} → ${tKo(m.slot) || '부위 미등록'}`,
      fields: [
        { k: 'unit', label: '기체 ID', type: 'text', list: ctx.unitIds, required: true },
        { k: 'slot', label: '결합 부위', type: 'i18n', langs: ['ko'] },
        { k: 'slotNote', label: '결합 메모', type: 'i18n', langs: ['ko'] },
        { k: 'color', label: '도면 색상 (#hex)', type: 'text' }
      ]
    },
    { k: 'combineNote', label: '합체 메모', type: 'i18nText' },
    { k: 'separationNote', label: '분리 메모', type: 'i18nText' },
    { section: '애니메이션 vs 완구' },
    {
      k: 'toyDiff', label: '애니 vs 완구 비교 (완구 구조는 여기에만)', type: 'objlist', addLabel: '+ 비교 항목',
      summary: (d) => tKo(d.aspect),
      fields: [
        { k: 'aspect', label: '비교 항목', type: 'i18n', langs: ['ko'] },
        { k: 'anime', label: '애니메이션', type: 'i18nText', langs: ['ko'], rows: 2 },
        { k: 'toy', label: '완구', type: 'i18nText', langs: ['ko'], rows: 2 },
        ...evidenceFields(),
        sourcesField()
      ]
    },
    { k: 'toyNote', label: '완구 메모', type: 'i18nText' },
    { section: '연결·근거' },
    { k: 'guides', label: '연결 가이드 ID', type: 'strlist', hint: '「변형·합체 가이드」의 ID' },
    { k: 'related', label: '관련 기체 ID', type: 'strlist' },
    { k: 'pilots', label: '조종·탑승 인물 ID', type: 'strlist' },
    { k: 'note', label: '기타 메모', type: 'i18nText' },
    ...evidenceFields(),
    sourcesField()
  ];
}

export default async function (view, params, { go }) {
  const s = await pickSeries(params, go, 'units');
  const ctx = await editCtx(s.id);
  const others = await allUnitIds(s.id);
  const primaryDub = (await getDoc(seriesPath(s.id), { optional: true }))?.overview?.primaryDub;
  const sideFilter = h('select', { class: 'input', 'aria-label': '진영' }, h('option', { value: '' }, '전체 진영'), Object.entries(SIDE).map(([k, v]) => h('option', { value: k }, v)));
  const box = h('div');
  view.append(box);
  const ed = await collectionEditor(box, {
    title: '로봇',
    path: seriesPath(s.id),
    top: h('span', { class: 'bar-group' }, s.picker, sideFilter),
    arrayOf: (d) => (d.units ||= []),
    labelOf: (u) => u.dubNames?.[primaryDub]?.ko || tKo(u.name) || u.id,
    tagsOf: (u) => [SIDE[u.side], UNIT_ROLE[u.role], u.isCombination ? '합체' : '', u.verification === 'disputed' ? '이견' : ''],
    searchText: (u) => `${u.id} ${u.name?.ko} ${u.name?.ja} ${u.name?.en} ${Object.values(u.dubNames || {}).map((x) => x.ko).join(' ')}`,
    filter: (u) => !sideFilter.value || u.side === sideFilter.value,
    fields: (u, { isNew }) => unitFields(ctx, isNew),
    ctx,
    selectId: params.id,
    newItem: () => ({ id: '', name: { ko: '' }, side: 'ally', role: 'support', forms: [], weapons: [], basis: 'secondary', verification: 'checking', sources: [] }),
    validate: (u, { isNew, doc }) => {
      if (isNew) checkId(u.id, [...others, ...doc.units.map((x) => x.id)]);
      for (const m of u.members || []) if (m.unit === u.id) throw new Error('자기 자신을 구성 기체로 넣을 수 없습니다.');
    },
    previewUrl: (u) => `../unit.html?id=${encodeURIComponent(u.id)}`,
    helpText: '설정·제원·합체 구조는 출처로 확인된 것만 적습니다. 모르는 값은 비워 두면 홈페이지에 「미등록」으로 표시됩니다.'
  });
  sideFilter.addEventListener('change', () => ed.refresh());
}
