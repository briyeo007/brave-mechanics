// 전설의 용자 다간 적군 로봇 정리 (2026-12-04, 사용자 요청)
// - 적군 로봇은 레드 가이스트(red-geist)·에벤브로이(eben-broi)만 남기고 나머지(리켄α·킬러 돌·쥬엘아머·장갑수)를 도감에서 뺍니다.
// - 뺀 로봇의 원래 항목 전체는 backups/dagarn-enemy-units-2026-12-04.json 에 보존합니다(되살릴 때 사용).
// - 레드 가이스트 드래곤 형태의 표시 이름을 「드래곤 모드」로 바꿉니다.
// - 아군 로봇·중립(세븐체인저)·등장인물 데이터와 다른 작품은 바꾸지 않습니다.
//   (등장인물의 「관련 기체」에 남은 옛 ID는 화면에서 도감에 있는 로봇만 링크하도록 js/pages/series.js 에서 거릅니다.)
// 실행: node tools/patches/dagarn-enemy-cleanup.mjs   (여러 번 실행해도 결과 같음)
import fs from 'node:fs';

const FILE = 'data/series/dagarn.json';
const BACKUP = 'backups/dagarn-enemy-units-2026-12-04.json';
export const KEEP_ENEMY = ['red-geist', 'eben-broi'];
export const REMOVED_UNITS = ['riken-alpha', 'killer-doll', 'jewel-armor', 'armored-beast'];

const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const removed = d.units.filter((u) => u.side === 'enemy' && !KEEP_ENEMY.includes(u.id));
if (removed.some((u) => !REMOVED_UNITS.includes(u.id))) throw new Error(`예상하지 못한 적군 로봇: ${removed.map((u) => u.id).join(', ')}`);

if (removed.length) {
  const prev = fs.existsSync(BACKUP) ? JSON.parse(fs.readFileSync(BACKUP, 'utf8')) : { _comment: '다간 적군 로봇 정리(2026-12-04) 전 원래 항목. 사용자 요청으로 도감에서 뺌.', series: 'dagarn', units: [] };
  for (const u of removed) if (!prev.units.some((x) => x.id === u.id)) prev.units.push(u);
  fs.mkdirSync('backups', { recursive: true });
  fs.writeFileSync(BACKUP, JSON.stringify(prev, null, 2) + '\n');
  d.units = d.units.filter((u) => !removed.includes(u));
}

const rg = d.units.find((u) => u.id === 'red-geist');
const dragon = rg?.forms?.find((f) => f.id === 'dragon');
if (dragon) dragon.name = { ...dragon.name, ko: '드래곤 모드' };

fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + '\n');
console.log(`뺀 로봇 ${removed.length}(${removed.map((u) => u.id).join(', ') || '없음'}) · 남은 적군 ${d.units.filter((u) => u.side === 'enemy').map((u) => u.id).join(', ')}`);
