// 용자왕 가오가이가(사자왕 가오가이거) TV판 정리 (2026-12-14, 사용자 요청)
// 사용자가 모은 이미지 폴더(「용자/가오가이가」)와 도감을 맞춥니다. 이미지가 있는 로봇·인물만 둡니다.
// - 악당 5명(데블 마스터=파스다·핏짜·펜치논·폴로네즈·프리마다)은 적군 로봇이 아니라 등장인물(악당)로 옮깁니다(같은 ID, 로봇 항목은 지움 → 중복 없음).
// - 이미지가 없는 적군 로봇(기계31원종·존더 EI-02~74, 26기)과 등장인물 태산(우시야마 카즈오)을 뺍니다.
//   → 가오가이가 TV판 적군 로봇은 0기(작품 페이지 「적군 로봇」 탭은 빈 분류 자동 숨김으로 사라짐).
// - 제이 아크·제이더·킹 제이더(솔리타드 J의 기체, 원래 진영 변화 neutral)는 사용자 폴더 분류(「아군 로봇」)대로 아군으로 둡니다.
//   (솔리타드 J는 GGG와 함께 기계31원종과 싸우는 아군이 됨 — 등장인물 항목은 그대로.)
// - 건호버(건도벨)·헬리거(건글)에 로봇 형태를 더합니다(사용자 폴더의 공식 설정화에 비클 ↔ 로봇 「システムチェンジ」 변형이 그려짐).
// - 뺀 항목 전체는 backups/gaogaigar-cleanup-2026-12-14.json 에 보존합니다(되살릴 때 사용).
// - 가오가이가 FINAL·다른 작품은 바꾸지 않습니다.
// 실행: node tools/patches/gaogaigar-2026-12-14.mjs   (여러 번 실행해도 결과 같음)
// 생성 스크립트(gaogaigar-build.mjs)도 저장 전에 applyCleanup 을 거칩니다.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const FILE = 'data/series/gaogaigar.json';
const BACKUP = 'backups/gaogaigar-cleanup-2026-12-14.json';
export const TO_CHARACTERS = ['pasder', 'ggg-pizza', 'ggg-penchinon', 'ggg-polonaise', 'ggg-primada'];
// 태산(우시야마 카즈오)은 같은 날 사용자가 이미지를 더해 되살렸습니다(gaogaigar-chars-2026-12-14.mjs) — 더는 빼지 않습니다.
export const REMOVED_CHARACTERS = [];
export const TO_ALLY = ['j-ark', 'jeider', 'king-j-der'];

const robotForm = (note) => ({ id: 'robot', kind: 'robot', name: { ko: '로봇 형태' }, basis: 'anime', note: { ko: note } });
const ADD_FORMS = {
  'gun-dober': robotForm('공식 설정화에 오토바이(비클) 형태에서 인간형 로봇으로 「システムチェンジ(변형)」하는 모습이 함께 그려져 있습니다.'),
  'gun-gle': robotForm('공식 설정화에 헬리콥터(비클) 형태에서 인간형 로봇으로 「システムチェンジ(변형)」하는 모습이 함께 그려져 있습니다.')
};

/** 로봇 항목 → 악당 등장인물 */
function toCharacter(u) {
  const c = { verification: u.verification || 'checking', id: u.id, name: u.name, side: 'enemy', role: u.role === 'leader' ? 'leader' : 'villain' };
  if (u.dubNames) c.dubNames = u.dubNames;
  const grp = u.group?.ko;
  c.desc = u.summary || { ko: '' };
  if (grp && !c.desc.ko.includes(grp)) c.desc = { ...c.desc, ko: `${c.desc.ko} (${grp})` };
  c.sources = u.sources || [];
  if (u.id === 'pasder') c.sources = [...c.sources, { id: 'wp-ko-gaogaigar', locator: 'KBS 우리말녹음 인물명 (파스다 → 데블 마스터)' }];
  return c;
}

export function applyCleanup(d, backup = null) {
  const units = d.units || [];
  const chars = (d.characters ||= []);
  const removedUnits = units.filter((u) => u.side === 'enemy' && !TO_CHARACTERS.includes(u.id));
  const moving = units.filter((u) => TO_CHARACTERS.includes(u.id));
  const removedChars = chars.filter((c) => REMOVED_CHARACTERS.includes(c.id));
  if (backup) {
    for (const u of [...removedUnits, ...moving]) if (!backup.units.some((x) => x.id === u.id)) backup.units.push(u);
    for (const c of removedChars) if (!backup.characters.some((x) => x.id === c.id)) backup.characters.push(c);
  }
  d.units = units.filter((u) => u.side !== 'enemy'); // 적군 로봇 전부(옮긴 악당 5명 포함) 빼기
  d.characters = chars.filter((c) => !REMOVED_CHARACTERS.includes(c.id));
  for (const u of moving) if (!d.characters.some((c) => c.id === u.id)) d.characters.push(toCharacter(u));
  // 지운 로봇을 가리키는 연결 정리
  const live = new Set(d.units.map((u) => u.id));
  for (const c of d.characters) if (Array.isArray(c.related)) c.related = c.related.filter((id) => live.has(id) || !removedUnits.some((u) => u.id === id));
  for (const u of d.units) if (TO_ALLY.includes(u.id) && u.side !== 'ally') u.side = 'ally';
  for (const [id, form] of Object.entries(ADD_FORMS)) {
    const u = d.units.find((x) => x.id === id);
    if (u && !(u.forms || []).some((f) => f.id === form.id)) (u.forms ||= []).push(form);
  }
  return { removedUnits: removedUnits.length, moved: moving.length, removedChars: removedChars.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const backup = fs.existsSync(BACKUP) ? JSON.parse(fs.readFileSync(BACKUP, 'utf8'))
    : { note: '2026-12-14 가오가이가 정리 때 뺀(또는 등장인물로 옮긴) 원래 항목. 되살릴 때 이 값을 data/series/gaogaigar.json 에 되돌리세요.', units: [], characters: [] };
  const r = applyCleanup(d, backup);
  fs.mkdirSync('backups', { recursive: true });
  fs.writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + '\n');
  fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + '\n');
  console.log(`적군 로봇 삭제 ${r.removedUnits} · 등장인물로 이동 ${r.moved} · 인물 삭제 ${r.removedChars} → 로봇 ${d.units.length} · 인물 ${d.characters.length} (백업 로봇 ${backup.units.length} · 인물 ${backup.characters.length})`);
}
