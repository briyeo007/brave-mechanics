// 사용자 지정 명칭·영상 적용: 가오가이거 (2026-12-02)
// 1) 강룡신 → 한국어 대표 명칭 「썬더 자이언트」(nameUser). 「강룡신」은 name.ko 에 원작(일본판) 기준 보조 명칭으로 남깁니다.
//    지정 영상의 KBS판 자막에도 「썬더 자이언트 [강룡신]」이 나와 dubNames.kbs 에도 적습니다.
// 2) 썬더 바이킹 계열 합체 4기(초룡신·격룡신·환룡신·강룡신) ← 사용자 지정 영상 sCFMXJMkifk (지정 주소 &t=282s)
// 3) 빅 볼포그 ← 사용자 지정 영상 Ql7ceJN6quo
// 두 영상 모두 rights: user_designated · primary: true. 자동 교체 스크립트(unit-videos-kbs.mjs)는 이 영상을 건드리지 않습니다.
// 여러 번 실행해도 결과가 같습니다. 실행: node tools/patches/user-designated-gaogaigar.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const DATE = '2026-12-02';
export const USER_NAMES = { gaogaigar: { kouryujin: { nameUser: { ko: '썬더 자이언트' }, dubNames: { kbs: { ko: '썬더 자이언트' } } } } };

const RYU = { id: 'sCFMXJMkifk', title: '?룡신 [2K 블루레이 60F]', seconds: 514, designatedUrl: 'https://www.youtube.com/watch?v=sCFMXJMkifk&t=282s' };
const BV = { id: 'Ql7ceJN6quo', title: '빅 볼포그 [4K 블루레이 60F]', seconds: 131, designatedUrl: 'https://www.youtube.com/watch?v=Ql7ceJN6quo' };
const DESC = 'GD-GX 채널 업로드(설명란: KBS판 [1999] · AniBox판 [2006], 국내 더빙)';

// [영상, 로봇, 시작(초)|null, 시작 근거, 메모]
const LINKS = [
  [RYU, 'choryujin', null, null, '0:05부터 첫 번째 심메트리컬 도킹(0:35 「썬더 바이킹 [초룡신]」 자막). 처음부터 재생'],
  [RYU, 'gekiryujin', 170, 'storyboard', '2:50 구간 경계(도킹 화면)부터 두 번째 심메트리컬 도킹(3:25 「썬더 카이저 [격룡신]」 자막)'],
  [RYU, 'genryujin', 282, 'user', '사용자 지정 시작 시각 4:42(282초) 유지. 4:15 구간 경계부터 세 번째 도킹(4:35 「썬더 마커스 [환룡신]」 자막)'],
  [RYU, 'kouryujin', 330, 'storyboard', '5:30 「심메트리컬 도킹」 자막부터 네 번째 도킹(5:55 「썬더 자이언트 [강룡신]」 자막)'],
  [BV, 'big-volfogg', null, null, '볼포그 변형·무장 장면 뒤 후반에 3단 합체 → 빅 볼포그']
];
// 참고: sCFMXJMkifk 7:00 이후는 광룡·암룡의 천룡신, 8:20 이후는 여러 칸 분할 편집입니다(요청 범위 밖이라 연결하지 않음).

export function userVideoEntries() {
  return LINKS.map(([v, unit, start, basis, memo]) => ({
    id: v.id, series: 'gaogaigar', target: { type: 'unit', unit }, kind: 'anime', lang: 'ko', title: v.title, channel: 'GD-GX',
    rights: 'user_designated', primary: true, designatedUrl: v.designatedUrl, designatedAt: DATE,
    verifiedAt: DATE, available: 'ok', availableCheckedAt: DATE, seconds: v.seconds,
    ...(start ? { start, startBasis: basis } : {}),
    note: { ko: `사용자 지정 영상(자동 검색으로 바꾸지 않음). ${DESC}. ${memo}.` }
  }));
}

/** 작품 상세에 사용자 지정 명칭을 넣습니다. name 다음 자리에 nameUser 를 둡니다. */
export function applyNames(doc, seriesId) {
  let n = 0;
  for (const [uid, p] of Object.entries(USER_NAMES[seriesId] || {})) {
    const i = (doc.units || []).findIndex((u) => u.id === uid);
    if (i < 0) continue;
    let u = doc.units[i];
    if (JSON.stringify(u.nameUser) !== JSON.stringify(p.nameUser)) {
      const out = {};
      for (const [k, val] of Object.entries(u)) { if (k === 'nameUser') continue; out[k] = val; if (k === 'name') out.nameUser = p.nameUser; }
      u = doc.units[i] = out;
      n++;
    }
    for (const [ver, dn] of Object.entries(p.dubNames || {})) {
      if (!u.dubNames?.[ver]) { u.dubNames = { ...(u.dubNames || {}), [ver]: dn }; n++; }
    }
  }
  return n;
}

/** 영상 등록부에 사용자 지정 영상을 넣습니다. 같은 로봇의 다른 영상은 대표(primary)를 내려 지정 영상이 먼저 보이게 합니다. */
export function applyVideos(doc) {
  const add = userVideoEntries();
  const key = (v) => `${v.id}~${v.target?.unit}`;
  const has = new Set(doc.videos.map(key));
  let at = doc.videos.reduce((m, v, i) => (v.series === 'gaogaigar' && v.kind === 'anime' ? i + 1 : m), doc.videos.length);
  let added = 0;
  for (const v of add) {
    for (const x of doc.videos) if (x.target?.unit === v.target.unit && x.kind === 'anime' && x.id !== v.id && x.primary) delete x.primary;
    if (has.has(key(v))) continue;
    doc.videos.splice(at++, 0, v);
    added++;
  }
  return added;
}

if (/user-designated-gaogaigar\.mjs$/.test(process.argv[1] || '')) {
  const sp = 'data/series/gaogaigar.json';
  const sd = JSON.parse(readFileSync(sp, 'utf8'));
  const n = applyNames(sd, 'gaogaigar');
  if (n) writeFileSync(sp, `${JSON.stringify(sd, null, 2)}\n`);
  const vd = JSON.parse(readFileSync('data/videos.json', 'utf8'));
  const a = applyVideos(vd);
  if (a) writeFileSync('data/videos.json', `${JSON.stringify(vd, null, 2)}\n`);
  console.log(`명칭 변경 ${n} · 영상 추가 ${a}`);
}
