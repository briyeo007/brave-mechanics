// 용자지령 다그온(로봇용사 다그온) 정리 (2026-12-14, 사용자 요청)
// 사용자가 모은 이미지 폴더(「용자/다그온」)와 도감을 맞춥니다. 이미지가 있는 로봇·인물만 둡니다.
// - 이미지가 없는 적군 우주인 37기(dw-alien-*)와 OVA 형태 파이널 다그온(final-dagwon)을 뺍니다. 아군 로봇은 모두 이미지가 있어 그대로 둡니다.
//   (다그온의 적은 우주인 범죄자들이라 적군 「로봇」 이미지는 폴더에 없고, 악당은 등장인물(와루가이아 3형제·제노사이드·아크 성인)로 둡니다.)
// - 가드 타이거·가드 울프·가드 호크에 짐승 형태·로봇(인간형) 형태를 더합니다(사용자 폴더의 공식 설정화에 두 형태가 함께 그려짐).
// - 이미지 폴더에서 새로 확인된 등장인물 민혁(토베 마나부 戸部 学, 마리아의 남동생)을 더합니다.
// - 악당·조연에 일본어 원문 이름·일본어판 성우를 더합니다(위키백과 일본어판 「登場人物」, 값이 없을 때만).
// - 뺀 항목 전체는 backups/dagwon-cleanup-2026-12-14.json 에 보존합니다(되살릴 때 사용).
// - 다른 작품은 바꾸지 않습니다.
// 실행: node tools/patches/dagwon-2026-12-14.mjs   (여러 번 실행해도 결과 같음)
// 생성 스크립트(dagwon-build.mjs)도 저장 전에 applyCleanup 을 거칩니다.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const FILE = 'data/series/dagwon.json';
const BACKUP = 'backups/dagwon-cleanup-2026-12-14.json';
export const REMOVED_UNITS = ['final-dagwon'];
export const REMOVED_CHARACTERS = [];
const JA = (locator) => ({ id: 'wp-ja-dagwon', locator });

const GUARD = {
  'guard-tiger': { ja: 'ガードタイガー', beast: '호랑이' },
  'guard-wolf': { ja: 'ガードウルフ', beast: '늑대' },
  'guard-hawk': { ja: 'ガードホーク', beast: '매' }
};
const guardForms = (beast) => [
  { id: 'beast', kind: 'beast', name: { ko: `짐승 형태 (${beast})` } },
  { id: 'robot', kind: 'robot', name: { ko: '로봇 형태 (인간형)' }, basis: 'anime', note: { ko: '공식 설정화에 짐승 형태와 함께 그려진 인간형 로봇 형태입니다.' } }
];

// 인물: 일본어 원문 이름·일본어판 성우(값이 없을 때만)
const CHAR_JA = {
  'galaxy-luna': { voice: '深水由美' },
  'maria-tobe': { voice: '長沢美樹' },
  hido: { ja: 'ヒドー', voice: '矢部雅史', locator: '登場人物 · ワルガイア3兄弟 · ヒドー(三男)' },
  gedo: { ja: 'ゲドー', voice: '長嶝高士', locator: '登場人物 · ワルガイア3兄弟 · ゲドー(次男)' },
  mado: { ja: 'マドー', voice: '石井康嗣', locator: '登場人物 · ワルガイア3兄弟 · マドー(長男)' },
  genocide: { voice: '大友龍三郎' },
  'ark-seijin': { voice: '柏倉つとむ' }
};

export const ADDED_CHARACTERS = [
  {
    verification: 'checking',
    id: 'manabu-tobe',
    name: { ko: '토베 마나부', ja: '戸部 学', en: 'Manabu Tobe' },
    side: 'ally',
    role: 'other',
    voice: '長沢直美',
    dubNames: { sbs: { ko: '민혁' } },
    desc: { ko: '토베 마리아(민마리아)의 남동생으로 초등학교 5학년. 애칭은 「가쿠」이며 다그온과 친하게 지냅니다. 국내판 이름은 민혁.' },
    note: { ko: '국내판 이름은 사용자 이미지 폴더 이름(「민혁」)과 SBS판 26화 제목 「표적이 된 혁이」, 누나의 국내판 성 「민」으로 확인했습니다.' },
    sources: [JA('登場人物 · 戸部学'), { id: 'wp-ko-dagwon', locator: 'SBS판 26화 제목 「표적이 된 혁이」' }, { id: 'namu-7x5idx', locator: '개요 (동생 토베 마나부)' }]
  }
];

const addSource = (x, s) => {
  x.sources ||= [];
  if (!x.sources.some((y) => y.id === s.id && y.locator === s.locator)) x.sources.push(structuredClone(s));
};

// 문서를 받아 정리하고 뺀 항목을 돌려줍니다(문서는 그 자리에서 바뀜)
export function applyCleanup(d) {
  const isRemoved = (u) => u.side !== 'ally' || REMOVED_UNITS.includes(u.id);
  const units = d.units.filter(isRemoved);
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
  // 가드 3기: 일본어 이름·짐승/로봇 형태
  for (const u of d.units) {
    const g = GUARD[u.id];
    if (!g) continue;
    if (!u.name.ja) u.name = { ko: u.name.ko, ja: g.ja, ...(u.name.en ? { en: u.name.en } : {}) };
    if (!u.forms?.length) u.forms = guardForms(g.beast);
    addSource(u, JA('シャドーガード'));
  }
  // 인물 보강
  for (const c of d.characters) {
    const f = CHAR_JA[c.id];
    if (!f) continue;
    if (f.ja && !c.name.ja) c.name = { ko: c.name.ko, ja: f.ja, ...(c.name.en ? { en: c.name.en } : {}) };
    if (f.voice && !c.voice) c.voice = f.voice;
    addSource(c, JA(f.locator || '登場人物'));
  }
  // 새 인물: 누나(토베 마리아) 바로 뒤에
  let added = 0;
  for (const nc of ADDED_CHARACTERS) {
    if (d.characters.some((c) => c.id === nc.id)) continue;
    const at = d.characters.findIndex((c) => c.id === 'maria-tobe');
    d.characters.splice(at < 0 ? d.characters.length : at + 1, 0, structuredClone(nc));
    added++;
  }
  return { units, chars, related, members, added };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const before = JSON.stringify(d);
  const { units, chars, related, members, added } = applyCleanup(d);
  const prev = fs.existsSync(BACKUP)
    ? JSON.parse(fs.readFileSync(BACKUP, 'utf8'))
    : { _comment: '다그온 정리(2026-12-14) 전 원래 항목. 사용자 요청으로 도감에서 뺌(이미지 자료가 없는 적군 우주인 37기·OVA 형태 파이널 다그온). original 은 정리 전 문서 전체.', series: 'dagwon', units: [], characters: [], related: [], members: [] };
  for (const u of units) if (!prev.units.some((x) => x.id === u.id)) prev.units.push(u);
  for (const c of chars) if (!prev.characters.some((x) => x.id === c.id)) prev.characters.push(c);
  for (const r of related) if (!prev.related.some((x) => x.character === r.character)) prev.related.push(r);
  for (const m of members) if (!prev.members.some((x) => x.unit === m.unit)) prev.members.push(m);
  if (!prev.original) prev.original = JSON.parse(before);
  fs.mkdirSync('backups', { recursive: true });
  fs.writeFileSync(BACKUP, JSON.stringify(prev, null, 2) + '\n');
  if (JSON.stringify(d) !== before) fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + '\n');
  console.log(`뺀 로봇 ${units.length} · 뺀 인물 ${chars.length} · 관련 기체 정리 ${related.length} · 구성원 정리 ${members.length} · 더한 인물 ${added}`);
  console.log(`로봇 ${d.units.length}(아군 ${d.units.filter((u) => u.side === 'ally').length} · 적 ${d.units.filter((u) => u.side === 'enemy').length}) · 인물 ${d.characters.length}`);
}
