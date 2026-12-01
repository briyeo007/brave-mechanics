// 화면 공용: 작품 선택, 편집 문맥(출처 ID·더빙판 목록 등)
import { h, tKo } from '../kit.js';
import { seriesList, getDoc, sourceIds, seriesPath } from '../store.js';

/** 작품 선택 상자. 바꾸면 onChange(id) */
export async function seriesPicker(current, onChange, { all = false, label = '작품' } = {}) {
  const list = await seriesList();
  const sel = h('select', { class: 'input', 'aria-label': label },
    all ? h('option', { value: '' }, '전체 작품') : null,
    list.map((s) => h('option', { value: s.id, selected: s.id === current }, `${s.order ?? ''}. ${tKo(s.title)}`)));
  sel.addEventListener('change', () => onChange(sel.value));
  return { el: h('label', { class: 'picker' }, h('span', { class: 'muted small' }, label), sel), list, value: sel.value };
}

export async function pickSeries(params, go, route) {
  const list = await seriesList();
  const id = params.series && list.some((s) => s.id === params.series) ? params.series : list[0]?.id;
  const picker = await seriesPicker(id, (v) => go(route, { series: v }));
  return { id, meta: list.find((s) => s.id === id), picker: picker.el, list };
}

/** 폼 문맥: 출처 ID 목록, 더빙판, 같은 작품의 기체·인물 ID */
export async function editCtx(seriesId) {
  const ctx = { sourceIds: await sourceIds(), dubVersions: [], unitIds: [], charIds: [] };
  if (seriesId) {
    const d = await getDoc(seriesPath(seriesId), { optional: true });
    if (d) {
      ctx.dubVersions = (d.overview?.koreanReleases || []).map((r) => r.version).filter(Boolean);
      ctx.unitIds = (d.units || []).map((u) => ({ value: u.id, label: tKo(u.name) }));
      ctx.charIds = (d.characters || []).map((c) => ({ value: c.id, label: tKo(c.name) }));
      ctx.guideIds = (d.guides || []).map((g) => ({ value: g }));
    }
  }
  return ctx;
}

/** 모든 작품의 기체 ID (전체 사이트 고유성 검사용) */
export async function allUnitIds(exceptSeries) {
  const list = await seriesList();
  const out = [];
  for (const s of list) {
    if (s.id === exceptSeries || !s.dataFile) continue;
    const d = await getDoc(s.dataFile, { optional: true });
    for (const u of d?.units || []) out.push(u.id);
  }
  return out;
}

export const SIDE = { ally: '아군', enemy: '적군', neutral: '중립' };
export const UNIT_ROLE = {
  main: '주역', support: '조력', combination: '합체 형태', ancient: '고대', leader: '수장', final_boss: '최종 보스',
  'villain-mech': '악당 메카', grunt: '일반(양산) 로봇', other: '기타'
};
export const CHAR_ROLE = { protagonist: '주인공·아군', villain: '악당', leader: '수장', final_boss: '최종 보스', other: '기타' };
export const FORM_KIND = { vehicle: '비클', robot: '로봇', jet: '제트기', beast: '야수', combined: '합체', weapon: '무기', other: '기타' };
