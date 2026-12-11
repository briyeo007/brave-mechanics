// 용자특급 마이트가인 정리 (2026-12-11, 사용자 요청)
// - 적군 로봇은 비룡(hiryu)·굉룡(goryu)·블랙 가인(black-gaine)·블랙 마이트가인(black-might-gaine)만 남기고
//   나머지(mg-* 일반 적 로봇·보스 로봇)는 자료(이미지)가 없어 도감에서 뺍니다.
// - 등장인물 토미 테일러(요시나가 테츠야, tetsuya-yoshinaga)·프랭크 스탤론(오자와 쇼이치로, shoichiro-ozawa, 2026-12-11 추가 요청)은 이미지 자료를 찾지 못해 뺍니다.
// - 남은 등장인물의 「관련 기체」에서 뺀 로봇 ID를 지워 링크가 남지 않게 합니다(원래 값은 백업에 보존).
// - 뺀 항목 전체는 backups/might-gaine-cleanup-2026-12-11.json 에 보존합니다(되살릴 때 사용).
// - 아군 로봇과 다른 작품은 바꾸지 않습니다.
// 실행: node tools/patches/might-gaine-cleanup-2026-12-11.mjs   (여러 번 실행해도 결과 같음)
// 생성 스크립트(might-gaine-build.mjs)도 저장 전에 applyCleanup 을 거칩니다.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const FILE = 'data/series/might-gaine.json';
const BACKUP = 'backups/might-gaine-cleanup-2026-12-11.json';
export const KEEP_ENEMY = ['hiryu', 'goryu', 'black-gaine', 'black-might-gaine'];
export const REMOVED_CHARACTERS = ['tetsuya-yoshinaga', 'shoichiro-ozawa'];

// 문서를 받아 정리하고 뺀 항목을 돌려줍니다(문서는 그 자리에서 바뀜)
export function applyCleanup(d) {
  const units = d.units.filter((u) => u.side === 'enemy' && !KEEP_ENEMY.includes(u.id));
  const chars = (d.characters || []).filter((c) => REMOVED_CHARACTERS.includes(c.id));
  const gone = new Set([...units.map((u) => u.id), ...chars.map((c) => c.id)]);
  const related = [];
  d.units = d.units.filter((u) => !gone.has(u.id));
  d.characters = (d.characters || []).filter((c) => !gone.has(c.id));
  for (const c of d.characters) {
    if (!Array.isArray(c.related)) continue;
    const drop = c.related.filter((id) => gone.has(id) || id.startsWith('mg-'));
    if (drop.length) {
      related.push({ character: c.id, before: [...c.related] });
      c.related = c.related.filter((id) => !drop.includes(id));
    }
  }
  return { units, chars, related };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const { units, chars, related } = applyCleanup(d);
  if (units.length || chars.length || related.length) {
    const prev = fs.existsSync(BACKUP)
      ? JSON.parse(fs.readFileSync(BACKUP, 'utf8'))
      : { _comment: '마이트가인 정리(2026-12-11) 전 원래 항목. 사용자 요청으로 도감에서 뺌(적군 로봇은 비룡·굉룡·블랙 가인·블랙 마이트가인만 유지, 토미 테일러 삭제).', series: 'might-gaine', units: [], characters: [], related: [] };
    for (const u of units) if (!prev.units.some((x) => x.id === u.id)) prev.units.push(u);
    for (const c of chars) if (!prev.characters.some((x) => x.id === c.id)) prev.characters.push(c);
    for (const r of related) if (!prev.related.some((x) => x.character === r.character)) prev.related.push(r);
    fs.mkdirSync('backups', { recursive: true });
    fs.writeFileSync(BACKUP, JSON.stringify(prev, null, 2) + '\n');
    fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + '\n');
  }
  console.log(`뺀 로봇 ${units.length} · 뺀 인물 ${chars.map((c) => c.id).join(', ') || '없음'} · 관련 기체 정리 ${related.length} · 남은 적군 ${d.units.filter((u) => u.side === 'enemy').map((u) => u.id).join(', ')}`);
}
