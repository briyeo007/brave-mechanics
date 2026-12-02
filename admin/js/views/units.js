// 로봇 관리: 작품별 카드 목록 → 편집 (data/series/<작품>.json 의 units[])
import { tKo, evidenceFields, sourcesField, checkId, makeId, BASIS, VERIF, userError } from '../kit.js';
import { seriesPath } from '../store.js';
import { collectionPage } from '../page.js';
import { imagePanel, loadImages, thumbMap } from '../media.js';
import { unitVideoPanel } from '../unitvideos.js';
import { pickSeries, editCtx, allUnitIds, nameOf, seriesTop, sideAccent, SIDE, UNIT_ROLE, FORM_KIND } from './common.js';

const SPEC_KEYS = { height: '전고(키)', weight: '중량', speed: '속도', flight: '비행 속도', jump: '도약력', power: '출력', length: '전장(길이)', width: '전폭' };

/** 「직접 음역한 이름」 체크박스: 체크 = nameBasis: 'estimate' */
const estimateBox = (def, v) => {
  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.checked = v === 'estimate';
  const lab = document.createElement('label');
  lab.className = 'check';
  const span = document.createElement('span');
  span.textContent = def.label;
  lab.append(cb, span);
  const el = document.createElement('div');
  el.className = 'fld fld-bool fld-wide';
  el.append(lab);
  return { el, get: () => (cb.checked ? 'estimate' : v && v !== 'estimate' ? v : undefined) };
};

export function unitFields(ctx, isNew) {
  const units = ctx.unitOptions || [];
  return [
    { section: '기본 정보' },
    { k: 'name', label: '이름', type: 'i18n', required: true, placeholder: '예: 다간', hint: '한국어 칸에는 원작 이름의 한국어 표기를 적습니다. 방영판마다 다른 이름은 아래 「방영판별 이름」에 적습니다.' },
    { k: 'dubNames', label: '방영판별 이름 (나무위키 등에서 확인한 것만)', type: 'dub' },
    { k: 'side', label: '진영', type: 'select', options: SIDE, required: true },
    { k: 'role', label: '역할', type: 'select', options: UNIT_ROLE },
    { k: 'group', label: '소속', type: 'i18n', langs: ['ko'], placeholder: '예: 전설의 용자 · 리더' },
    { k: 'summary', label: '소개', type: 'i18nText', langs: ['ko'], rows: 4, placeholder: '어떤 로봇인지 2~3문장으로 적어 주세요.' },
    { k: 'voice', label: '성우 (일본)', type: 'text' },
    { k: 'voiceKo', label: '성우 (국내)', type: 'text' },
    { section: '형태와 제원', note: '모르는 값은 비워 두면 홈페이지에 「미등록」으로 표시됩니다.' },
    {
      k: 'forms', label: '형태', type: 'objlist', addLabel: '+ 형태 추가', newTitle: '새 형태',
      summary: (f) => `${tKo(f.name) || '이름 없는 형태'}${f.kind ? ` · ${FORM_KIND[f.kind] || f.kind}` : ''}`,
      newItem: (n) => ({ id: ['vehicle', 'robot', 'combined'][n] || `form-${n + 1}`, kind: ['vehicle', 'robot', 'combined'][n] || 'other', name: { ko: '' }, specs: [] }),
      fields: [
        { k: 'kind', label: '종류', type: 'select', options: FORM_KIND },
        { k: 'name', label: '형태 이름', type: 'i18n', langs: ['ko'], placeholder: '예: 로봇 형태' },
        { k: 'desc', label: '설명', type: 'i18nText', langs: ['ko'], rows: 3 },
        {
          k: 'specs', label: '제원', type: 'objlist', addLabel: '+ 제원 추가', newTitle: '새 제원',
          summary: (s) => `${tKo(s.label) || SPEC_KEYS[s.key] || '항목'}: ${s.value ?? '미등록'}${s.uom || ''}`,
          newItem: () => ({ key: 'height', label: { ko: '전고' }, uom: 'm', basis: 'secondary', verification: 'checking' }),
          fields: [
            { k: 'label', label: '항목 이름', type: 'i18n', langs: ['ko'], placeholder: '예: 전고' },
            { k: 'key', label: '항목 종류', type: 'select', options: SPEC_KEYS },
            { k: 'value', label: '값', type: 'numtext', placeholder: '예: 10 또는 M5.2' },
            { k: 'uom', label: '단위', type: 'text', placeholder: '예: m, t, km/h' },
            { k: 'basis', label: '근거 종류', type: 'select', options: BASIS },
            { k: 'verification', label: '확인 상태', type: 'select', options: VERIF },
            { k: 'note', label: '메모', type: 'i18n', langs: ['ko'] }
          ]
        }
      ]
    },
    { k: 'modes', label: '여러 단계 변형 형태 이름', type: 'objlist', compact: true, addLabel: '+ 형태 이름 추가', fields: [{ k: 'ko', label: '이름', type: 'text' }] },
    { k: 'transformNote', label: '변형 설명 (부위별 접힘·회전·수납)', type: 'i18nText', langs: ['ko'] },
    { section: '무기·필살기' },
    {
      k: 'weapons', label: '무기·필살기', type: 'objlist', addLabel: '+ 무기 추가', newTitle: '새 무기',
      summary: (w) => `${tKo(w.name) || '이름 없음'}${w.finisher ? ' · 필살기' : ''}`,
      newItem: () => ({ name: { ko: '' } }),
      fields: [
        { k: 'name', label: '이름', type: 'i18n', langs: ['ko', 'ja'], required: true },
        { k: 'dubNames', label: '방영판별 이름', type: 'dub' },
        { k: 'desc', label: '설명', type: 'i18nText', langs: ['ko'], rows: 3 },
        { k: 'finisher', label: '필살기입니다', type: 'bool' },
        { k: 'toyOnly', label: '완구에만 있는 무기입니다', type: 'bool' },
        { k: 'related', label: '함께 쓰는 로봇', type: 'refs', options: units, addLabel: '+ 로봇 고르기' },
        { k: 'note', label: '메모', type: 'i18n', langs: ['ko'] }
      ]
    },
    { section: '합체' },
    { k: 'isCombination', label: '여러 로봇이 합체한 형태입니다', type: 'bool', wide: true },
    { k: 'combineName', label: '합체 구호·명칭', type: 'i18n', langs: ['ko', 'ja'] },
    {
      k: 'members', label: '합체에 참여하는 로봇', type: 'objlist', addLabel: '+ 참여 로봇 추가', newTitle: '새 참여 로봇',
      hint: '합체 로봇을 참여 로봇으로 넣으면 여러 단계 합체 계보가 자동으로 그려집니다.',
      summary: (m) => `${units.find((u) => u.value === m.unit)?.label || m.unit || '로봇 고르기'} → ${tKo(m.slot) || '결합 부위 미등록'}`,
      fields: [
        { k: 'unit', label: '로봇', type: 'ref', options: units, required: true },
        { k: 'slot', label: '결합 부위', type: 'i18n', langs: ['ko'], placeholder: '예: 오른팔' },
        { k: 'slotNote', label: '결합 메모', type: 'i18n', langs: ['ko'] },
        { k: 'color', label: '도면 색', type: 'color' }
      ]
    },
    { k: 'combineNote', label: '합체 설명', type: 'i18nText', langs: ['ko'] },
    { k: 'separationNote', label: '분리 설명', type: 'i18nText', langs: ['ko'] },
    { section: '애니메이션 vs 완구 비교', collapsed: true },
    {
      k: 'toyDiff', label: '비교 항목 (완구 구조는 여기에만 적습니다)', type: 'objlist', addLabel: '+ 비교 항목 추가', newTitle: '새 비교 항목',
      summary: (d) => tKo(d.aspect),
      fields: [
        { k: 'aspect', label: '비교할 점', type: 'i18n', langs: ['ko'] },
        { k: 'anime', label: '애니메이션에서는', type: 'i18nText', langs: ['ko'], rows: 2 },
        { k: 'toy', label: '완구에서는', type: 'i18nText', langs: ['ko'], rows: 2 },
        ...evidenceFields(),
        sourcesField()
      ]
    },
    { k: 'toyNote', label: '완구 메모', type: 'i18nText', langs: ['ko'] },
    { section: '연결', collapsed: true },
    { k: 'guides', label: '변형·합체 가이드', type: 'refs', options: ctx.guideOptions || [], addLabel: '+ 가이드 고르기' },
    { k: 'related', label: '관련 로봇', type: 'refs', options: units, addLabel: '+ 로봇 고르기' },
    { k: 'pilots', label: '조종·탑승 인물', type: 'refs', options: [...(ctx.charOptions || []), ...units], addLabel: '+ 인물 고르기' },
    { k: 'note', label: '기타 메모', type: 'i18nText', langs: ['ko'] },
    { section: '출처·확인' },
    ...evidenceFields(),
    sourcesField(),
    { k: 'nameBasis', label: '국내 표기가 없어 직접 음역한 이름입니다', type: 'custom', make: estimateBox },
    isNew ? null : { section: '관리용 정보', collapsed: true },
    isNew ? null : { k: 'id', label: '주소용 이름 (바꿀 수 없음)', type: 'info' }
  ];
}

export default async function (view, params, { go }) {
  const s = await pickSeries(params, go, 'units');
  const ctx = await editCtx(s.id);
  const others = (await allUnitIds()).filter((id) => !ctx.unitOptions.some((u) => u.value === id));
  const thumbs = thumbMap(await loadImages(s.id));
  await collectionPage(view, {
    route: 'units', params: { ...params, series: s.id }, go,
    noun: '로봇',
    path: seriesPath(s.id),
    top: seriesTop(s),
    arrayOf: (d) => (d.units ||= []),
    cardOf: (u) => ({
      title: nameOf(u, ctx.primaryDub),
      sub: [tKo(u.name?.ja), tKo(u.group)].filter(Boolean).join(' · '),
      tags: [SIDE[u.side], UNIT_ROLE[u.role], u.isCombination ? '합체' : ''],
      img: thumbs.get(`unit:${u.id}`),
      accent: sideAccent(u.side)
    }),
    searchText: (u) => `${u.id} ${u.name?.ko} ${u.name?.ja} ${u.name?.en} ${Object.values(u.dubNames || {}).map((x) => x.ko).join(' ')}`,
    filters: [
      { label: '진영', options: SIDE, test: (u, v) => u.side === v },
      { label: '역할', options: UNIT_ROLE, test: (u, v) => u.role === v }
    ],
    ctx,
    fields: (u, { isNew }) => unitFields(ctx, isNew),
    newItem: () => ({ id: '', name: { ko: '' }, side: 'ally', role: 'support', forms: [], weapons: [], basis: 'secondary', verification: 'checking', sources: [] }),
    assignId: (u, doc) => ({ ...u, id: makeId(u.name, [...others, ...doc.units.map((x) => x.id)], 'robot') }),
    validate: (u, { isNew, doc }) => {
      if (isNew) checkId(u.id, [...others, ...doc.units.map((x) => x.id)]);
      for (const m of u.members || []) if (m.unit === u.id) throw userError('자기 자신을 합체 참여 로봇으로 넣을 수 없습니다.');
    },
    panels: (u, { isNew }) => (isNew ? null : [
      imagePanel({ seriesId: s.id, type: 'unit', id: u.id, name: nameOf(u, ctx.primaryDub) }),
      unitVideoPanel({ seriesId: s.id, unitId: u.id, name: nameOf(u, ctx.primaryDub) })
    ]),
    notice: (u, { isNew }) => (isNew ? '이름과 진영을 입력하고 「저장」하면 사진과 변형·합체 및 필살기 영상도 넣을 수 있습니다.' : null),
    previewUrl: (u) => `../unit.html?id=${encodeURIComponent(u.id)}`,
    emptyText: '아직 등록된 로봇이 없습니다.'
  });
}
