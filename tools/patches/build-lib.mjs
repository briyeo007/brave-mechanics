// 작품 데이터 작성 도우미 (나무위키 기반 작성용)
import fs from 'node:fs';
import { namuSource, upsertSources } from './namu-lib.mjs';
import { cleanDoc } from '../../admin/js/anime-only.js';

export const ko = (s) => (s == null ? null : { ko: s });
export const sp = (key, label, value, uom, extra = {}) => ({ key, label: ko(label), value, uom, basis: 'secondary', verification: 'checking', ...extra });

/** 나무위키 문서 목록 → 출처 등록 + 참조 함수 */
export function namuRefs(docs) {
  const map = Object.fromEntries(Object.entries(docs).map(([k, t]) => [k, namuSource(t)]));
  upsertSources(Object.values(map));
  return (k, locator) => {
    if (!map[k]) throw new Error('unknown namu doc key: ' + k);
    return { id: map[k].id, locator };
  };
}

/** 무기 목록 축약: [이름, 설명, {finisher, dub:{video|kbs|...}, ja}] */
export const W = (list) =>
  list.map(([name, desc, o = {}]) => ({
    name: { ko: name, ...(o.ja ? { ja: o.ja } : {}) },
    desc: ko(desc),
    ...(o.finisher ? { finisher: true } : {}),
    ...(o.dub ? { dubNames: Object.fromEntries(Object.entries(o.dub).map(([k, v]) => [k, ko(v)])) } : {})
  }));

/** 더빙명 축약: dub({kbs:'..', video:'..'}) */
export const dub = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v).map(([k, v]) => [k, ko(v)]));

export function writeJSON(file, data) {
  // 원작 애니메이션 전용(2026-12-04): data/ 문서는 저장 전에 같은 정리 규칙을 거칩니다.
  const rel = String(file).split('\\').join('/').replace(/^.*?(data\/)/, '$1');
  if (rel.startsWith('data/')) cleanDoc(rel, data);
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}

/** series.json 에서 작품을 공개 상태로 전환 */
export function activateSeries(id, patch = {}) {
  const f = 'data/series.json';
  const I = JSON.parse(fs.readFileSync(f, 'utf8'));
  const s = I.series.find((x) => x.id === id);
  Object.assign(s, { status: 'active', dataFile: `data/series/${id}.json` }, patch);
  writeJSON(f, I);
}

/** 필수 필드 점검: 중복 ID, 누락된 멤버 참조 */
export function validateSeries(d, allIds = new Set()) {
  const ids = new Set();
  for (const u of d.units) {
    if (ids.has(u.id) || allIds.has(u.id)) throw new Error('duplicate unit id ' + u.id);
    ids.add(u.id);
  }
  for (const u of d.units) for (const m of u.members || []) if (!ids.has(m.unit)) throw new Error(`${u.id} member ${m.unit} missing`);
  return true;
}
