// 황금용자 골드란(황금로봇 골드런) 정리 (2026-12-14, 사용자 요청)
// 사용자가 모은 이미지 폴더(「용자/골드런」)와 도감을 맞춥니다. 이미지가 있는 로봇·인물만 둡니다.
// - 아군 로봇 17기는 모두 이미지가 있어 그대로 둡니다.
// - 적군 로봇은 이미지가 있는 우사린 Mk2(usarin-mk2)·월드란(gr-waldran, 국내명 블랙 킹스톤)·다크 골드란(dark-goldran)만 남기고
//   나머지 47기(데스개리건·자조리건·리바이바론·슈반슈타인·커스텀 기어 32기·소드라 시리즈 등)를 뺍니다.
// - 이미지가 없는 등장인물 트레저 왈자크(treasure-walzac, 국내명 파트라 우르잭)를 뺍니다.
// - 남은 인물의 「관련 기체」에서 뺀 로봇 ID를 지웁니다(원래 값은 백업에 보존).
// - 드란의 KBS판 이름을 「킹스톤」으로 바로잡습니다(위키백과 한국어판 줄거리 「드란(킹스톤)」·32화 제목 「킹스톤이 아빠라구?」·
//   KBS 성우진, 사용자 이미지 폴더 이름 「킹스톤」, 적 기체 월드란의 국내명 「블랙 킹스톤」과 같은 계열).
// - 스카이 골드란·다크 골드란에 KBS판 이름 「스카이 골드런」·「다크 골드런」(위키백과 한국어판 KBS판 14화·26화 제목, 사용자 폴더 이름과 같음)을 더합니다.
// - 비어 있던 KBS 성우(파이어 실버·샤란라)를 위키백과 한국어판 KBS 성우진으로 채웁니다.
// - 뺀 항목 전체는 backups/goldran-cleanup-2026-12-14.json 에 보존합니다(되살릴 때 사용).
// - 다른 작품은 바꾸지 않습니다.
// 실행: node tools/patches/goldran-2026-12-14.mjs   (여러 번 실행해도 결과 같음)
// 생성 스크립트(goldran-build.mjs)도 저장 전에 applyCleanup 을 거칩니다.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const FILE = 'data/series/goldran.json';
const BACKUP = 'backups/goldran-cleanup-2026-12-14.json';
export const KEEP_ENEMY = ['usarin-mk2', 'gr-waldran', 'dark-goldran'];
export const REMOVED_CHARACTERS = ['treasure-walzac'];
const KO = (locator) => ({ id: 'wp-ko-goldran', locator });

const DUB_FIX = {
  dran: { kbs: '킹스톤', source: KO('줄거리 「드란(킹스톤)」 · 32화 제목 「킹스톤이 아빠라구?」 · KBS 성우진(킹스톤)') },
  'sky-goldran': { kbs: '스카이 골드런', source: KO('KBS판 14화 제목 「합체! 스카이 골드런」') },
  'dark-goldran': { kbs: '다크 골드런', source: KO('KBS판 26화 제목 「다크 골드런」') }
};
const VOICE_KO = {
  unit: { 'fire-silver': '서광재' },
  character: { 'sharanra-seethrough': '최수민' }
};

const addSource = (x, s) => {
  x.sources ||= [];
  if (!x.sources.some((y) => y.id === s.id && y.locator === s.locator)) x.sources.push(structuredClone(s));
};

// 문서를 받아 정리하고 뺀 항목을 돌려줍니다(문서는 그 자리에서 바뀜)
export function applyCleanup(d) {
  const isRemovedUnit = (u) => u.side !== 'ally' && !KEEP_ENEMY.includes(u.id);
  const units = d.units.filter(isRemovedUnit);
  const chars = (d.characters || []).filter((c) => REMOVED_CHARACTERS.includes(c.id));
  const gone = new Set([...units.map((u) => u.id), ...chars.map((c) => c.id)]);
  const related = [];
  const members = [];
  d.units = d.units.filter((u) => !gone.has(u.id));
  d.characters = (d.characters || []).filter((c) => !gone.has(c.id));
  for (const c of d.characters) {
    if (!Array.isArray(c.related) || !c.related.some((id) => gone.has(id))) continue;
    related.push({ character: c.id, before: [...c.related] });
    c.related = c.related.filter((id) => !gone.has(id));
  }
  for (const u of d.units) {
    if (!Array.isArray(u.members) || !u.members.some((m) => gone.has(m.unit))) continue;
    members.push({ unit: u.id, before: structuredClone(u.members) });
    u.members = u.members.filter((m) => !gone.has(m.unit));
  }
  const dubBefore = [];
  for (const u of d.units) {
    const f = DUB_FIX[u.id];
    if (f && u.dubNames?.kbs?.ko !== f.kbs) {
      dubBefore.push({ unit: u.id, before: structuredClone(u.dubNames || null) });
      u.dubNames = { ...(u.dubNames || {}), kbs: { ko: f.kbs } };
    }
    if (f) addSource(u, f.source);
    if (VOICE_KO.unit[u.id] && !u.voiceKo) {
      u.voiceKo = VOICE_KO.unit[u.id];
      addSource(u, KO('KBS 성우진'));
    }
  }
  for (const c of d.characters) {
    if (VOICE_KO.character[c.id] && !c.voiceKo) {
      c.voiceKo = { kbs: VOICE_KO.character[c.id] };
      addSource(c, KO('KBS 성우진'));
    }
  }
  return { units, chars, related, members, dubBefore };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const before = JSON.stringify(d);
  const { units, chars, related, members, dubBefore } = applyCleanup(d);
  const prev = fs.existsSync(BACKUP)
    ? JSON.parse(fs.readFileSync(BACKUP, 'utf8'))
    : { _comment: '골드란 정리(2026-12-14) 전 원래 항목. 사용자 요청으로 도감에서 뺌(이미지 자료가 없는 적군 로봇 47기·등장인물 트레저 왈자크). related 는 인물 「관련 기체」 원래 값, dubNames 는 바꾸기 전 국내판 이름.', series: 'goldran', units: [], characters: [], related: [], members: [], dubNames: [] };
  for (const u of units) if (!prev.units.some((x) => x.id === u.id)) prev.units.push(u);
  for (const c of chars) if (!prev.characters.some((x) => x.id === c.id)) prev.characters.push(c);
  for (const r of related) if (!prev.related.some((x) => x.character === r.character)) prev.related.push(r);
  for (const m of members) if (!prev.members.some((x) => x.unit === m.unit)) prev.members.push(m);
  for (const b of dubBefore) if (!prev.dubNames.some((x) => x.unit === b.unit)) prev.dubNames.push(b);
  fs.mkdirSync('backups', { recursive: true });
  fs.writeFileSync(BACKUP, JSON.stringify(prev, null, 2) + '\n');
  if (JSON.stringify(d) !== before) fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + '\n');
  console.log(`뺀 로봇 ${units.length} · 뺀 인물 ${chars.length} · 관련 기체 정리 ${related.length} · 구성원 정리 ${members.length} · 국내명 수정 ${dubBefore.length}`);
  console.log(`로봇 ${d.units.length}(아군 ${d.units.filter((u) => u.side === 'ally').length} · 적 ${d.units.filter((u) => u.side === 'enemy').length}) · 인물 ${d.characters.length}`);
}
