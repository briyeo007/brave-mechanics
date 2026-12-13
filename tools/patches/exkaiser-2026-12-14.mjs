// 용자 엑스카이저 정리 (2026-12-14, 사용자 요청)
// 사용자가 모은 이미지 폴더(「용자/엑스카이저」)와 도감을 맞춥니다. 엑스카이저는 한국어 더빙판이 없어 일본어 원작 명칭(한글 음역 + 일본어 원문)으로 적습니다.
// - 이미지 자료가 없는 로봇 킹 로더(king-loader)·가이스터 로보(geister-robo)를 도감에서 뺍니다.
//   킹 엑스카이저의 구성원에서 킹 로더를 빼고 구성원 수는 원작 설정대로 2기(memberCount)로 둡니다(원래 값은 백업).
// - 혼 가이스트 + 아머 가이스트 합체형의 이름을 원작 명칭 「호머(ホーマー)」로, 프테더·코우모리에 일본어 원문 명칭·설명을 더합니다.
// - 이미지 폴더에서 새로 확인된 등장인물 5명(호시카와 진이치·요코·후코, 카네아리 타쿠미, 토쿠다 오사무)을 더하고
//   기존 인물(코우타·코토미·마리오)에 일본어 원문 명칭·성우를 더합니다.
// - 로봇의 일본어판 성우(공식 사이트 캐스트)를 비어 있는 로봇에만 더합니다.
// - 로봇 영상: 사용자 요청(「변형·합체 및 필살기 영상은 일본어 원작 영상 사용」)에 따라 2026-12-02 KBS·MBC판 교체 때 뺀
//   일본어 원작 영상(backups/unit-videos-2026-12-02.json)을 남은 로봇에 되돌립니다(재생 가능 2026-12-14 확인).
// - 뺀 항목 전체는 backups/exkaiser-cleanup-2026-12-14.json 에 보존합니다(되살릴 때 사용).
// - 다른 작품은 바꾸지 않습니다.
// 실행: node tools/patches/exkaiser-2026-12-14.mjs   (여러 번 실행해도 결과 같음)
// 생성 스크립트(exkaiser-build.mjs)도 저장 전에 applyCleanup 을 거칩니다.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const FILE = 'data/series/exkaiser.json';
const VIDEOS = 'data/videos.json';
const SOURCES = 'data/sources.json';
const BACKUP = 'backups/exkaiser-cleanup-2026-12-14.json';
const VIDEO_BACKUP = 'backups/unit-videos-2026-12-02.json';
const TODAY = '2026-12-14';
export const REMOVED_UNITS = ['king-loader', 'geister-robo'];
export const REMOVED_CHARACTERS = [];

const JA = (locator) => ({ id: 'wp-ja-exkaiser', locator });
const OFF = (locator) => ({ id: 'sunrise-exkaiser', locator });

export const SOURCE = {
  id: 'sunrise-exkaiser',
  kind: 'web',
  tier: 'official',
  lang: 'ja',
  title: '勇者エクスカイザー',
  publisher: '선라이즈 월드(선라이즈 공식 사이트) 작품 소개',
  url: 'https://www.sunrise-world.net/titles/pickup_010.php',
  accessed: TODAY,
  note: { ko: '권리자 공식 작품 소개. 등장인물·메카 이름과 캐스트(일본어판 성우)를 교차 확인했습니다.' }
};

// 로봇: 일본어 원문 명칭·설명 보강 (값이 없을 때만 넣거나, 확인된 원작 명칭으로 바로잡음)
const UNIT_FIX = {
  'horn-armor': {
    name: { ko: '호머', ja: 'ホーマー', en: 'Homer' },
    summary: { ko: '혼 가이스트와 아머 가이스트가 합체한 형태. 매드 가이스터의 실패를 교훈 삼아 프테더와 함께 만들어졌습니다. 무기는 양팔의 미사일 런처 2문. 후반부터 등장하며, 최종화에서 갓 맥스에게 패합니다.' },
    dropNote: true,
    addSources: [JA('ホーマー')]
  },
  pteder: {
    name: { ko: '프테더', ja: 'プテダー', en: 'Pteder' },
    summary: { ko: '매드 가이스터의 교훈을 살려 프테라 가이스트(날개·상반신)와 썬더 가이스트(하반신)가 합체한 켄타우로스형. 무기는 오른팔의 창(스피어). 후반에 몇 차례 등장하며, 최종화에서 울트라 레이커에게 패합니다.' },
    addSources: [JA('プテダー')]
  },
  koumori: {
    name: { ko: '코우모리', ja: 'コウモリ' },
    voice: '二又一成',
    summary: { ko: '다이노 가이스트의 측근이자 가이스터 4장에게 지령을 전하는 박쥐형 로봇. 가이스터 로봇 중 유일하게 변형 기능이 없습니다. 말대꾸하는 자에게 초음파를 쏘고(중반 이후로는 쓰지 않음), 평소에는 다이노 가이스트의 몸 안에 들어가 있습니다.' },
    addSources: [JA('コウモリ')]
  }
};
// 일본어판 성우 — 선라이즈 공식 작품 소개 캐스트(값이 없는 로봇에만)
const UNIT_VOICE = {
  'blue-raker': '菊池正美', 'green-raker': '草尾毅',
  'sky-max': '中村大樹', 'dash-max': '星野充昭', 'drill-max': '塩屋浩三',
  'dino-geist': '飯塚昭三', 'horn-geist': '郷里大輔', 'thunder-geist': '巻島直樹', 'ptera-geist': '小杉十郎太'
};

// 기존 인물 보강
const CHAR_FIX = {
  'kouta-hoshikawa': {
    name: { ko: '호시카와 코우타', ja: '星川 コウタ', en: 'Kouta Hoshikawa' },
    voice: '渡辺久美子',
    addSources: [JA('登場人物 · 星川コウタ'), OFF('キャスト')]
  },
  kotomi: {
    name: { ko: '츠키야마 코토미', ja: '月山 コトミ' },
    voice: '横山智佐',
    desc: { ko: '코우타의 같은 반 친구이자 용자 시리즈 초대 히로인. 코우타와 타쿠미가 함께 동경하는 아이로, 피아노 연주가 특기입니다.' },
    addSources: [JA('登場人物 · 月山コトミ'), OFF('キャスト')]
  },
  'mario-ex': {
    name: { ko: '마리오', ja: 'マリオ' },
    voice: '安西正弘(1~22화) · 巻島直樹(24~48화)',
    addSources: [JA('登場人物 · マリオ'), OFF('人間 · マリオ')]
  }
};

// 새 등장인물 — 위키백과 일본어판 「登場人物」 + 선라이즈 공식 작품 소개(캐스트) 기준. 국내 더빙판이 없어 일본어 원작 이름을 한글로 적습니다.
export const ADDED_CHARACTERS = [
  {
    verification: 'checking',
    id: 'fuko-hoshikawa',
    name: { ko: '호시카와 후코', ja: '星川 フーコ', en: 'Fuko Hoshikawa' },
    side: 'ally',
    role: 'other',
    voice: '神代知衣',
    related: [],
    desc: { ko: '코우타의 누나. 아사히다이 중학교 1학년(13세)으로 유행과 유명인을 좋아하고 군것질·씀씀이가 헤픕니다. 22화에서는 대시 맥스를 「멋진 남자」로 착각합니다.' },
    sources: [JA('登場人物 · 星川フーコ'), OFF('キャスト · 星川フーコ')]
  },
  {
    verification: 'checking',
    id: 'jinichi-hoshikawa',
    name: { ko: '호시카와 진이치', ja: '星川 ジンイチ', en: 'Jinichi Hoshikawa' },
    side: 'ally',
    role: 'other',
    voice: '西村知道',
    desc: { ko: '코우타의 아버지(41세). 토토 신문사(東都新聞社) 편집장으로, 헬리콥터 조종 면허가 있고 담배를 많이 피웁니다.' },
    sources: [JA('登場人物 · 星川ジンイチ'), OFF('キャスト · 星川ジンイチ')]
  },
  {
    verification: 'checking',
    id: 'yoko-hoshikawa',
    name: { ko: '호시카와 요코', ja: '星川 ヨーコ', en: 'Yoko Hoshikawa' },
    side: 'ally',
    role: 'other',
    voice: 'さとうあい',
    desc: { ko: '코우타의 어머니(35세). 전업주부로 느긋하고 엉뚱한 성격이며 운전이 거칩니다.' },
    sources: [JA('登場人物 · 星川ヨーコ'), OFF('キャスト · 星川ヨーコ')]
  },
  {
    verification: 'checking',
    id: 'takumi-kaneari',
    name: { ko: '카네아리 타쿠미', ja: '金有 タクミ', en: 'Takumi Kaneari' },
    side: 'ally',
    role: 'other',
    voice: '森田千明',
    desc: { ko: '코우타의 같은 반 친구이자 코토미를 두고 다투는 연적. 아버지가 회사를 경영하는 큰 부잣집 아들로, 운동은 서툽니다.' },
    sources: [JA('登場人物 · 金有タクミ')]
  },
  {
    verification: 'checking',
    id: 'osamu-tokuda',
    name: { ko: '토쿠다 오사무', ja: '徳田 オサム', en: 'Osamu Tokuda' },
    side: 'ally',
    role: 'other',
    voice: '山寺宏一',
    desc: { ko: '토토 신문사 기자이자 진이치의 부하(처음 28세, 31화 이후 29세). 덜렁대는 성격이라 특종 사진을 자주 놓칩니다.' },
    sources: [JA('登場人物 · 徳田オサム'), OFF('世界 · 徳田')]
  }
];
// 표시 순서: 주인공 → 가족 → 친구 → 주변 인물 → 반려견
const CHAR_ORDER = ['kouta-hoshikawa', 'fuko-hoshikawa', 'jinichi-hoshikawa', 'yoko-hoshikawa', 'kotomi', 'takumi-kaneari', 'osamu-tokuda', 'mario-ex'];

const addSources = (x, list) => {
  x.sources ||= [];
  for (const s of list) if (!x.sources.some((y) => y.id === s.id && y.locator === s.locator)) x.sources.push(structuredClone(s));
};

// 문서를 받아 정리하고 뺀 항목을 돌려줍니다(문서는 그 자리에서 바뀜)
export function applyCleanup(d) {
  const units = d.units.filter((u) => REMOVED_UNITS.includes(u.id));
  const chars = (d.characters || []).filter((c) => REMOVED_CHARACTERS.includes(c.id));
  const gone = new Set([...units.map((u) => u.id), ...chars.map((c) => c.id)]);
  const members = [];
  const related = [];
  d.units = d.units.filter((u) => !gone.has(u.id));
  d.characters = (d.characters || []).filter((c) => !gone.has(c.id));
  // 남은 로봇의 구성원에서 뺀 로봇을 지움(원래 값은 백업). 킹 엑스카이저는 원작 설정상 2기 합체라 구성원 수를 적어 둠
  for (const u of d.units) {
    if (!Array.isArray(u.members) || !u.members.some((m) => REMOVED_UNITS.includes(m.unit))) continue;
    members.push({ unit: u.id, before: structuredClone(u.members) });
    u.members = u.members.filter((m) => !REMOVED_UNITS.includes(m.unit));
    if (u.id === 'king-exkaiser' && u.memberCount == null) u.memberCount = 2;
  }
  for (const c of d.characters) {
    if (!Array.isArray(c.related) || !c.related.some((id) => gone.has(id))) continue;
    related.push({ character: c.id, before: [...c.related] });
    c.related = c.related.filter((id) => !gone.has(id));
  }
  // 로봇 보강
  for (const u of d.units) {
    const f = UNIT_FIX[u.id];
    if (f) {
      u.name = structuredClone(f.name);
      if (f.summary) u.summary = structuredClone(f.summary);
      if (f.voice && !u.voice) u.voice = f.voice;
      if (f.dropNote) delete u.note;
      addSources(u, f.addSources || []);
    }
    if (UNIT_VOICE[u.id] && !u.voice) {
      u.voice = UNIT_VOICE[u.id];
      addSources(u, [OFF('キャスト')]);
    }
  }
  // 인물 보강·추가
  for (const c of d.characters) {
    const f = CHAR_FIX[c.id];
    if (!f) continue;
    c.name = structuredClone(f.name);
    if (f.voice && !c.voice) c.voice = f.voice;
    if (f.desc) c.desc = structuredClone(f.desc);
    addSources(c, f.addSources || []);
  }
  let added = 0;
  for (const nc of ADDED_CHARACTERS) {
    if (d.characters.some((c) => c.id === nc.id)) continue;
    const c = structuredClone(nc);
    if (Array.isArray(c.related) && !c.related.length) delete c.related;
    d.characters.push(c);
    added++;
  }
  const pos = (c) => (CHAR_ORDER.includes(c.id) ? CHAR_ORDER.indexOf(c.id) : CHAR_ORDER.length);
  d.characters = d.characters.map((c, i) => [c, i]).sort((a, b) => pos(a[0]) - pos(b[0]) || a[1] - b[1]).map(([c]) => c);
  return { units, chars, members, related, added };
}

// 로봇 영상: 2026-12-02 교체 때 뺀 일본어 원작 영상을 남은 로봇에 되돌림
export function restoreVideos(reg, backup, unitIds) {
  const key = (v) => `${v.id}~${v.target?.unit || v.unit || ''}`;
  const has = new Set(reg.videos.filter((v) => v.target?.type === 'unit').map(key));
  const isReplace = (r) => r.series === 'exkaiser' && /지정 채널\(GD-GX/.test(r.reason?.ko || '');
  // 교체 기록(removed)은 관리자 「KBS·MBC판 교체 합치기」가 다시 빼지 않도록 되돌린 기록으로 바꿈
  const restoredLog = [];
  reg.removed = (reg.removed || []).filter((r) => {
    if (!isReplace(r)) return true;
    if (!unitIds.has(r.unit)) return true; // 도감에서 뺀 로봇(킹 로더)의 기록은 그대로
    restoredLog.push(r);
    return false;
  });
  let added = 0;
  for (const v of backup.videos.filter((x) => x.series === 'exkaiser' && x.target?.type === 'unit')) {
    if (!unitIds.has(v.target.unit) || has.has(key(v))) continue;
    const e = structuredClone(v);
    e.dub = 'ja';
    e.available = 'ok';
    e.availableCheckedAt = TODAY;
    e.restoredAt = TODAY;
    e.restoreNote = { ko: '엑스카이저는 한국어 더빙판이 없어 일본어 원작 영상을 씀(사용자 요청 2026-12-14). 2026-12-02 KBS·MBC판 교체 때 뺀 항목을 되돌림.' };
    reg.videos.push(e);
    has.add(key(v));
    added++;
  }
  return { added, restoredLog };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const before = JSON.stringify(d);
  const { units, chars, members, related, added } = applyCleanup(d);
  const prev = fs.existsSync(BACKUP)
    ? JSON.parse(fs.readFileSync(BACKUP, 'utf8'))
    : { _comment: '엑스카이저 정리(2026-12-14) 전 원래 항목. 사용자 요청으로 도감에서 뺌(이미지 자료가 없는 로봇: 킹 로더·가이스터 로보). members 는 구성원 원래 값, restoredRemoved 는 영상 등록부 removed 에서 뺀(영상을 되돌린) 기록.', series: 'exkaiser', units: [], characters: [], members: [], related: [], restoredRemoved: [] };
  for (const u of units) if (!prev.units.some((x) => x.id === u.id)) prev.units.push(u);
  for (const c of chars) if (!prev.characters.some((x) => x.id === c.id)) prev.characters.push(c);
  for (const m of members) if (!prev.members.some((x) => x.unit === m.unit)) prev.members.push(m);
  for (const r of related) if (!prev.related.some((x) => x.character === r.character)) prev.related.push(r);
  if (!prev.original) prev.original = JSON.parse(before); // 정리 전 문서 전체(처음 실행 때만)

  // 영상
  const reg = JSON.parse(fs.readFileSync(VIDEOS, 'utf8'));
  const vb = JSON.parse(fs.readFileSync(VIDEO_BACKUP, 'utf8'));
  const { added: vAdded, restoredLog } = restoreVideos(reg, vb, new Set(d.units.map((u) => u.id)));
  for (const r of restoredLog) if (!prev.restoredRemoved.some((x) => x.id === r.id && x.unit === r.unit)) prev.restoredRemoved.push(r);

  // 출처
  const src = JSON.parse(fs.readFileSync(SOURCES, 'utf8'));
  let sAdded = 0;
  if (!src.sources.some((s) => s.id === SOURCE.id)) { src.sources.push(structuredClone(SOURCE)); sAdded++; }

  fs.mkdirSync('backups', { recursive: true });
  fs.writeFileSync(BACKUP, JSON.stringify(prev, null, 2) + '\n');
  if (JSON.stringify(d) !== before) fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + '\n');
  if (vAdded || restoredLog.length) fs.writeFileSync(VIDEOS, JSON.stringify(reg, null, 2) + '\n');
  if (sAdded) fs.writeFileSync(SOURCES, JSON.stringify(src, null, 2) + '\n');
  console.log(`뺀 로봇 ${units.length} · 뺀 인물 ${chars.length} · 구성원 정리 ${members.length} · 관련 기체 정리 ${related.length} · 더한 인물 ${added} · 되돌린 영상 ${vAdded} · 출처 추가 ${sAdded}`);
  console.log(`로봇 ${d.units.length}(아군 ${d.units.filter((u) => u.side === 'ally').length} · 적 ${d.units.filter((u) => u.side === 'enemy').length}) · 인물 ${d.characters.length}`);
}
