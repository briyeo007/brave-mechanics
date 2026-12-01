// 등장인물·악당 관리: 작품별 카드 목록 → 편집 (data/series/<작품>.json 의 characters[])
import { tKo, evidenceFields, sourcesField, checkId, makeId } from '../kit.js';
import { seriesPath } from '../store.js';
import { collectionPage } from '../page.js';
import { imagePanel, loadImages, thumbMap } from '../media.js';
import { pickSeries, editCtx, nameOf, seriesTop, sideAccent, SIDE, CHAR_ROLE } from './common.js';

export const characterFields = (ctx, isNew) => [
  { section: '기본 정보' },
  { k: 'name', label: '이름', type: 'i18n', required: true, placeholder: '예: 타카스기 세이지' },
  { k: 'dubNames', label: '방영판별 이름 (나무위키 등에서 확인한 것만)', type: 'dub' },
  { k: 'nameVariants', label: '다른 표기', type: 'objlist', compact: true, addLabel: '+ 다른 표기 추가', fields: [{ k: 'ko', label: '표기', type: 'text' }] },
  { k: 'side', label: '진영', type: 'select', options: SIDE, required: true },
  { k: 'role', label: '역할', type: 'select', options: CHAR_ROLE },
  { k: 'desc', label: '소개', type: 'i18nText', langs: ['ko'], rows: 6, placeholder: '어떤 인물인지 적어 주세요.' },
  { k: 'voice', label: '성우 (일본)', type: 'text' },
  { k: 'voiceKo', label: '국내 성우 (방영판별)', type: 'dubPlain' },
  { k: 'related', label: '관련 로봇·인물', type: 'refs', options: [...(ctx.unitOptions || []), ...(ctx.charOptions || [])], addLabel: '+ 고르기' },
  { k: 'note', label: '메모', type: 'i18nText', langs: ['ko'] },
  { section: '출처·확인' },
  ...evidenceFields(),
  sourcesField(),
  isNew ? null : { section: '관리용 정보', collapsed: true },
  isNew ? null : { k: 'id', label: '주소용 이름 (바꿀 수 없음)', type: 'info' }
];

export default async function (view, params, { go }) {
  const s = await pickSeries(params, go, 'characters');
  const ctx = await editCtx(s.id);
  const thumbs = thumbMap(await loadImages(s.id));
  await collectionPage(view, {
    route: 'characters', params: { ...params, series: s.id }, go,
    noun: '등장인물',
    path: seriesPath(s.id),
    top: seriesTop(s),
    arrayOf: (d) => (d.characters ||= []),
    cardOf: (c) => ({
      title: nameOf(c, ctx.primaryDub),
      sub: tKo(c.name?.ja),
      tags: [SIDE[c.side], CHAR_ROLE[c.role]],
      img: thumbs.get(`character:${c.id}`),
      accent: sideAccent(c.side)
    }),
    searchText: (c) => `${c.id} ${c.name?.ko} ${c.name?.ja} ${c.name?.en} ${Object.values(c.dubNames || {}).map((x) => x.ko).join(' ')}`,
    filters: [
      { label: '진영', options: SIDE, test: (c, v) => c.side === v },
      { label: '역할', options: CHAR_ROLE, test: (c, v) => c.role === v }
    ],
    ctx,
    fields: (c, { isNew }) => characterFields(ctx, isNew),
    newItem: () => ({ id: '', name: { ko: '' }, side: 'ally', role: 'other', verification: 'checking', sources: [] }),
    assignId: (c, doc) => ({ ...c, id: makeId(c.name, doc.characters.map((x) => x.id), 'character') }),
    validate: (c, { isNew, doc }) => isNew && checkId(c.id, doc.characters.map((x) => x.id)),
    panels: (c, { isNew }) => (isNew ? null : imagePanel({ seriesId: s.id, type: 'character', id: c.id, name: nameOf(c, ctx.primaryDub) })),
    notice: (c, { isNew }) => (isNew ? '이름과 진영을 입력하고 「저장」하면 사진도 올릴 수 있습니다.' : null),
    previewUrl: () => `../series.html?id=${encodeURIComponent(s.id)}#characters`,
    emptyText: '아직 등록된 등장인물이 없습니다.'
  });
}
