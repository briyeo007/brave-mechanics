// JSON 데이터 로더.
// 관리자 페이지에서 게시한 문서가 Supabase에 있으면 그 내용을, 없으면 /data 폴더의 정적 JSON 파일을 읽습니다.
// (경로는 모두 상대 경로라 GitHub Pages 하위 경로·Vercel 루트 어디서든 동작합니다.)
import { remoteDoc } from './remote.js';
import { setSeriesStatus } from './status.js';

const cache = new Map();

const fetchStatic = (path) =>
  fetch(path).then((r) => {
    if (!r.ok) throw new Error(`${path} (${r.status})`);
    return r.json();
  });

export function loadJSON(path) {
  if (!cache.has(path)) {
    cache.set(
      path,
      remoteDoc(path).then((doc) => (doc !== undefined && doc !== null ? doc : fetchStatic(path)))
    );
  }
  return cache.get(path);
}

export const getIndex = () => loadJSON('data/series.json');

/** 시리즈(프랜차이즈) 목록 — 사이트 공통 로고(franchises[].logo) 등 */
export async function getFranchises() {
  const idx = await getIndex();
  return idx.franchises || [];
}

export async function getSeriesList() {
  const idx = await getIndex();
  setSeriesStatus(idx.series);
  return [...idx.series].sort((a, b) => a.order - b.order);
}

// 작품 상세를 읽은 뒤 기본 표시 이름을 정합니다. 우선순위: 사용자 지정 명칭(nameUser) → 대표 더빙판(overview.primaryDub)의 명칭.
// 원래 한국어 표기는 name.koOrig 에 남습니다. 한 번만 적용됩니다.
function applyDub(detail) {
  if (!detail || detail.__dubApplied) return detail;
  const pd = detail.overview?.primaryDub;
  {
    for (const x of [...(detail.units || []), ...(detail.characters || [])]) {
      const dub = x.nameUser?.ko || (pd && x.dubNames?.[pd]?.ko);
      if (dub && dub !== x.name?.ko) x.name = { ...x.name, koOrig: x.name.ko, ko: dub };
    }
  }
  detail.__dubApplied = true;
  return detail;
}

// 작품별 이미지 등록부(data/images/<작품ID>.json)를 기체·인물·작품에 연결합니다.
// target.slot: main(대표) · form:<형태ID> · gallery(추가) · keyVisual(작품 대표)
function applyImages(detail, reg, meta) {
  if (!detail || !reg || detail.__imgApplied) return detail;
  const units = new Map((detail.units || []).map((u) => [u.id, u]));
  const chars = new Map((detail.characters || []).map((c) => [c.id, c]));
  detail.media = { images: reg.images || [], refs: reg.refs || [] };
  for (const img of reg.images || []) {
    for (const tg of img.targets || []) {
      const slot = tg.slot || 'gallery';
      if (tg.type === 'series') {
        if (slot === 'keyVisual' && meta && !meta.keyVisual) meta.keyVisual = img;
        continue;
      }
      const x = tg.type === 'character' ? chars.get(tg.id) : units.get(tg.id);
      if (!x) continue;
      if (tg.type === 'character') {
        if (slot === 'main' && !x.image) x.image = img;
      } else {
        x.images ||= {};
        if (slot !== 'gallery' && !x.images[slot]) x.images[slot] = img;
      }
      (x.gallery ||= []).push(img);
    }
  }
  detail.__imgApplied = true;
  return detail;
}

const loadDetail = (meta) =>
  Promise.all([
    loadJSON(meta.dataFile),
    meta.imagesFile ? loadJSON(meta.imagesFile).catch(() => null) : null
  ]).then(([d, reg]) => applyImages(applyDub(d), reg, meta));

export async function getSeries(id) {
  const list = await getSeriesList();
  const meta = list.find((s) => s.id === id);
  if (!meta) return null;
  const detail = meta.dataFile ? await loadDetail(meta) : null;
  return { meta, detail };
}

// 데이터 파일이 있는 모든 작품의 로봇을 하나의 배열로 모읍니다.
export async function getAllUnits() {
  const list = await getSeriesList();
  const withData = list.filter((s) => s.dataFile);
  const details = await Promise.all(withData.map((s) => loadDetail(s)));
  return details.flatMap((d, i) =>
    (d.units || []).map((u) => ({ ...u, series: withData[i].id }))
  );
}

/** 작품별 합체 계열 이름표: Map(작품ID → [{ id, name }]) (작품 상세 JSON 의 families, 없으면 빈 목록) */
export async function getFamiliesMap() {
  const list = (await getSeriesList()).filter((s) => s.dataFile);
  const details = await Promise.all(list.map((s) => loadDetail(s)));
  return new Map(list.map((s, i) => [s.id, details[i]?.families || []]));
}

export async function getAllCharacters() {
  const list = await getSeriesList();
  const withData = list.filter((s) => s.dataFile);
  const details = await Promise.all(withData.map((s) => loadDetail(s)));
  return details.flatMap((d, i) =>
    (d.characters || []).map((c) => ({ ...c, series: withData[i].id }))
  );
}

export async function getSourcesMap() {
  const d = await loadJSON('data/sources.json');
  return new Map(d.sources.map((s) => [s.id, s]));
}

const SAFE_ID = /^[a-z0-9-]+$/;
export const isSafeId = (id) => typeof id === 'string' && SAFE_ID.test(id);

export async function getGuide(id) {
  if (!isSafeId(id)) throw new Error('invalid guide id');
  const g = await loadJSON(`data/guides/${id}.json`);
  // 작품 이미지 등록부의 가이드 대상 이미지: targets { type: 'guide', id: 가이드ID, step: 단계 번호(1부터), slot: 'before'|'after' }
  // 가이드 파일에 직접 적힌 단계 이미지가 있으면 그것을 그대로 둡니다.
  try {
    const meta = g?.series ? (await getSeriesList()).find((s) => s.id === g.series) : null;
    const reg = meta?.imagesFile ? await loadJSON(meta.imagesFile) : null;
    for (const img of reg?.images || []) {
      for (const tg of img.targets || []) {
        if (tg.type !== 'guide' || tg.id !== id) continue;
        const step = g.steps?.[(tg.step | 0) - 1];
        const slot = tg.slot === 'after' ? 'after' : 'before';
        if (!step) continue;
        step.images ||= {};
        if (!step.images[slot]) step.images[slot] = img;
      }
    }
  } catch {
    /* 이미지 등록부를 읽지 못해도 가이드는 보여 줍니다 */
  }
  return g;
}

export const qs = (k) => new URLSearchParams(location.search).get(k);
