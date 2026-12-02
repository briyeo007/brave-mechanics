// 화면 공용: 작품 선택(기억), 입력 도움 목록(출처·더빙판·기체·인물 이름)
import { h, tKo, seriesChips, DUB_LABEL } from '../kit.js';
import { seriesList, getDoc, sourceOptions, seriesPath, staticManifest, listDrafts } from '../store.js';

const LAST = 'bm-admin-series';

/** 작품별 화면: 주소의 series → 마지막으로 본 작품 → 첫 작품 */
export async function pickSeries(params, go, route) {
  const list = await seriesList();
  let id = params.series;
  if (!id || !list.some((s) => s.id === id)) id = localStorage.getItem(LAST);
  if (!id || !list.some((s) => s.id === id)) id = list[0]?.id;
  if (id) localStorage.setItem(LAST, id);
  const chips = seriesChips(list, id, (v) => go(route, { series: v }));
  return { id, meta: list.find((s) => s.id === id), chips, list };
}

/** 화면 이름: 사용자 지정 명칭 → 대표 방영판 이름 → 원작 한국어 표기 */
export const nameOf = (x, primaryDub) => x?.nameUser?.ko || x?.dubNames?.[primaryDub]?.ko || tKo(x?.name) || x?.id || '';

/** 폼 문맥 */
export async function editCtx(seriesId) {
  const ctx = { sourceOptions: await sourceOptions(), dubVersions: [], unitOptions: [], charOptions: [], guideOptions: [], allUnitOptions: [] };
  if (seriesId) {
    const d = await getDoc(seriesPath(seriesId), { optional: true });
    if (d) {
      const pd = d.overview?.primaryDub;
      ctx.primaryDub = pd;
      ctx.dubVersions = (d.overview?.koreanReleases || []).map((r) => r.version).filter(Boolean);
      ctx.unitOptions = (d.units || []).map((u) => ({ value: u.id, label: nameOf(u, pd) }));
      ctx.charOptions = (d.characters || []).map((c) => ({ value: c.id, label: nameOf(c, pd) }));
      ctx.guideOptions = await guideOptions(seriesId, d);
    }
  }
  return ctx;
}

/** 같은 작품의 가이드 목록 (이름표시) */
export async function guideOptions(seriesId, detail) {
  const ids = new Set(detail?.guides || []);
  const paths = new Set([...(await staticManifest()).filter((f) => f.kind === 'guide').map((f) => f.path), ...(await listDrafts()).filter((d) => d.kind === 'guide').map((d) => d.path)]);
  const out = [];
  await Promise.all([...paths].map(async (p) => {
    const g = await getDoc(p, { optional: true });
    if (g && (g.series === seriesId || ids.has(g.id))) out.push({ value: g.id, label: tKo(g.title) || g.id });
  }));
  return out.sort((a, b) => a.label.localeCompare(b.label, 'ko'));
}

/** 모든 작품의 기체 ID (전체 사이트 고유성 검사용) */
export async function allUnitIds() {
  const out = [];
  for (const s of await seriesList()) {
    if (!s.dataFile) continue;
    const d = await getDoc(s.dataFile, { optional: true });
    for (const u of d?.units || []) out.push(u.id);
  }
  return out;
}

export const SIDE = { ally: '아군', enemy: '적군', neutral: '중립' };
export const UNIT_ROLE = {
  main: '주인공 로봇', support: '조력 로봇', combination: '합체 형태', ancient: '고대 로봇', leader: '적 수장', final_boss: '최종 보스',
  'villain-mech': '악당 메카', grunt: '일반(양산형) 로봇', other: '기타'
};
export const CHAR_ROLE = { protagonist: '주인공·아군', villain: '악당', leader: '수장', final_boss: '최종 보스', other: '기타' };
export const FORM_KIND = { vehicle: '탈것(비클)', robot: '로봇', jet: '비행기', beast: '야수', combined: '합체', weapon: '무기', other: '기타' };
export const dubOptions = (extra = []) => Object.fromEntries([...new Set([...Object.keys(DUB_LABEL).filter((k) => k !== 'jp'), ...extra])].map((k) => [k, DUB_LABEL[k] || k]));

export const sideAccent = (side) => (side === 'enemy' ? 'enemy' : side === 'neutral' ? 'neutral' : 'ally');
export const seriesTop = (s) => h('div', { class: 'series-bar' }, s.chips);
