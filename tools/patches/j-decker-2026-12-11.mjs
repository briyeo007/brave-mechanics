// 용자경찰 제이데커(로봇수사대 K캅스) 정리 (2026-12-11, 사용자 요청)
// 사용자가 모은 이미지 폴더(「용자/로봇수사대 K캅스」)와 도감을 맞춥니다.
// - 적군 로봇은 이미지가 있는 치프턴(chieftain, 국내명 하이파이 치프턴)·가이조나이트·사탄 제이데커·메카 빅팀·매드 마더만 남기고
//   나머지 jd-* 적 로봇(이미지 자료 없음)은 도감에서 뺍니다.
// - 이미지 폴더에서 새로 확인된 등장인물 박나영(키미츠카 아야코)·차세라(오노우에 세이아)를 더합니다.
// - 남은 등장인물의 「관련 기체」에서 뺀 로봇 ID를 지웁니다(원래 값은 백업에 보존).
// - 뺀 항목 전체는 backups/j-decker-cleanup-2026-12-11.json 에 보존합니다(되살릴 때 사용).
// - 아군 로봇·기존 인물(이미지 모두 있음)과 다른 작품은 바꾸지 않습니다.
// 실행: node tools/patches/j-decker-2026-12-11.mjs   (여러 번 실행해도 결과 같음)
// 생성 스크립트(j-decker-build.mjs)도 저장 전에 applyCleanup 을 거칩니다.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const FILE = 'data/series/j-decker.json';
const BACKUP = 'backups/j-decker-cleanup-2026-12-11.json';
export const KEEP_ENEMY = ['chieftain', 'jd-gaizonite', 'jd-satan-j-decker', 'jd-mecha-victim', 'jd-mad-mother'];
export const REMOVED_CHARACTERS = [];

// 새 등장인물 — 한국어 위키백과 「용자경찰 제이데커」 한국판 성우진(MBC)·일본어 위키백과 등장인물 기준
export const ADDED_CHARACTERS = [
  {
    verification: 'checking',
    id: 'ayako-kimizuka',
    name: { ko: '키미츠카 아야코', ja: '君塚 綾子' },
    side: 'ally',
    role: 'other',
    voiceKo: { mbc: '이진화' },
    dubNames: { mbc: { ko: '박나영' } },
    desc: { ko: '프리랜서 기자. 한국판 이름은 박나영(여기자).' },
    sources: [
      { id: 'wp-ko-j-decker', locator: '한국판 성우진 (MBC) · 박나영(여기자)' },
      { id: 'wp-ja-j-decker', locator: '登場人物 · 君塚綾子' }
    ]
  },
  {
    verification: 'checking',
    id: 'seia-onoue',
    name: { ko: '오노우에 세이아', ja: '尾上 せいあ', en: 'Seia Onoue' },
    side: 'ally',
    role: 'other',
    voice: '石川悦子',
    voiceKo: { mbc: '박영희' },
    dubNames: { mbc: { ko: '차세라' } },
    related: ['mccrane'],
    desc: { ko: '방위군 장교(일등육좌)로 부대를 지휘하는 유능하고 결단력 있는 인물. 남동생 마코토를 구해 준 빌드팀의 맥클레인과 서로 마음을 두는 사이로 그려집니다. 한국판 이름은 차세라(중대장).' },
    sources: [
      { id: 'wp-ko-j-decker', locator: '한국판 성우진 (MBC) · 차세라(중대장)' },
      { id: 'wp-ja-j-decker', locator: '登場人物 · 尾上せいあ' },
      { id: 'wp-en-j-decker', locator: 'Seia Onoue' }
    ]
  }
];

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
    const drop = c.related.filter((id) => gone.has(id) || (id.startsWith('jd-') && !KEEP_ENEMY.includes(id)));
    if (drop.length) {
      related.push({ character: c.id, before: [...c.related] });
      c.related = c.related.filter((id) => !drop.includes(id));
    }
  }
  // 새 인물: 아군 인물 뒤(악당 앞)에 넣음, 이미 있으면 그대로
  let added = 0;
  for (const nc of ADDED_CHARACTERS) {
    if (d.characters.some((c) => c.id === nc.id)) continue;
    const firstEnemy = d.characters.findIndex((c) => c.side === 'enemy');
    d.characters.splice(firstEnemy < 0 ? d.characters.length : firstEnemy, 0, structuredClone(nc));
    added++;
  }
  return { units, chars, related, added };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const { units, chars, related, added } = applyCleanup(d);
  if (units.length || chars.length || related.length || added) {
    const prev = fs.existsSync(BACKUP)
      ? JSON.parse(fs.readFileSync(BACKUP, 'utf8'))
      : { _comment: '제이데커 정리(2026-12-11) 전 원래 항목. 사용자 요청으로 도감에서 뺌(이미지 자료가 없는 적군 로봇; 적군은 치프턴·가이조나이트·사탄 제이데커·메카 빅팀·매드 마더만 유지).', series: 'j-decker', units: [], characters: [], related: [] };
    for (const u of units) if (!prev.units.some((x) => x.id === u.id)) prev.units.push(u);
    for (const c of chars) if (!prev.characters.some((x) => x.id === c.id)) prev.characters.push(c);
    for (const r of related) if (!prev.related.some((x) => x.character === r.character)) prev.related.push(r);
    fs.mkdirSync('backups', { recursive: true });
    fs.writeFileSync(BACKUP, JSON.stringify(prev, null, 2) + '\n');
    fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + '\n');
  }
  console.log(`뺀 로봇 ${units.length} · 뺀 인물 ${chars.length} · 더한 인물 ${added} · 관련 기체 정리 ${related.length} · 남은 적군 ${d.units.filter((u) => u.side === 'enemy').map((u) => u.id).join(', ')} · 인물 ${d.characters.length}`);
}
