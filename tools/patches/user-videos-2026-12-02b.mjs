// 사용자 지정 명칭·로봇 영상 정리 (2026-12-02, 두 번째 요청)
// 1) 명칭: 골디마그 → 골디맥 (nameUser). 골디맥은 영상 영역을 숨김(showVideos: false). 강룡신 → 썬더 자이언트는 user-designated-gaogaigar.mjs.
// 2) 잘못 연결된 영상 정리: 다른 로봇 이름이 붙은 영상에서 전투 장면으로만 나오는 로봇 연결, 「마이트가인 합체 방해 + 합체기」 영상 전체.
//    원래 항목은 backups/unit-videos-2026-12-02b.json 에 그대로 보존하고 등록부 removed 에 entry 와 함께 기록합니다.
// 3) 사용자가 직접 지정한 영상 등록(rights: user_designated, designatedUrl = 받은 주소 그대로).
//    시작 시각: 지정 주소의 &t= 는 그대로(startBasis: user), 같은 영상을 쓰는 다른 로봇은 스토리보드·설명란으로 확인한 경우만.
// 여러 번 실행해도 결과가 같습니다. 실행: node tools/patches/user-videos-2026-12-02b.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const DATE = '2026-12-02';
export const TAG = '사용자 지정 정리 (2026-12-02)';
const BACKUP = 'backups/unit-videos-2026-12-02b.json';

export const USER_NAMES = {
  gaogaigar: { goldymarg: { nameUser: { ko: '골디맥' }, showVideos: false } }
};
// 자체 설명 문장 속 옛 이름도 바꿉니다(로봇의 name.ko 원작 기준 표기·출처 제목은 그대로).
export const PROSE = { gaogaigar: [['골디마그', '골디맥']], 'gaogaigar-final': [['골디마그', '골디맥']] };
export function applyProse(doc, seriesId) {
  let n = 0;
  const walk = (o, skip) => {
    for (const [k, v] of Object.entries(o)) {
      if (skip && (k === 'name' || k === 'koOrig')) continue;
      if (typeof v === 'string') { let t = v; for (const [a, b] of PROSE[seriesId] || []) t = t.split(a).join(b); if (t !== v) { o[k] = t; n++; } }
      else if (v && typeof v === 'object') walk(v, false);
    }
  };
  for (const u of doc.units || []) walk(u, true);
  return n;
}

// [영상 ID, 로봇 ID, 이유]
export const REMOVE = [
  ['Y8YWOS3vYLg', 'guard-diver', '블랙 마이트가인 영상이 가드 다이버에 잘못 연결됨(사용자 요청). 블랙 마이트가인 페이지에만 둠'],
  ['Y8YWOS3vYLg', 'might-gaine', '블랙 마이트가인 영상 — 마이트가인은 전투 장면으로만 나옴(영상은 영상 제목의 로봇에만 연결)'],
  ['pg7dkA8ABMM', 'might-gaine', '비룡 영상 — 마이트가인은 전투 장면으로만 나옴(영상은 영상 제목의 로봇에만 연결)'],
  ['b0MWghemY8Q', 'might-kaiser', '창룡(굉룡) 영상 — 마이트카이저는 전투 장면으로만 나옴(영상은 영상 제목의 로봇에만 연결)'],
  ['b0MWghemY8Q', 'great-might-gaine', '창룡(굉룡) 영상 — 그레이트 마이트가인은 전투 장면으로만 나옴(영상은 영상 제목의 로봇에만 연결)'],
  ['b_ILrDxuDDA', 'great-might-gaine', '「마이트가인 합체 방해 + 합체기」 영상 전체 제거(사용자 요청)'],
  ['b_ILrDxuDDA', 'guard-diver', '「마이트가인 합체 방해 + 합체기」 영상 전체 제거(사용자 요청)'],
  ['b_ILrDxuDDA', 'battle-bomber', '「마이트가인 합체 방해 + 합체기」 영상 전체 제거(사용자 요청)'],
  ['b_ILrDxuDDA', 'joint-dragon-fire', '「마이트가인 합체 방해 + 합체기」 영상 전체 제거(사용자 요청)'],
  ['hQBZsyELOdU', 'build-tiger', '제이데커 영상은 제이데커 페이지에만 연결(사용자 요청)'],
  ['02wL3nm1lhA', 'build-tiger', '제이데커 영상은 제이데커 페이지에만 연결(사용자 요청)'],
  ['02wL3nm1lhA', 'super-build-tiger', '제이데커 영상은 제이데커 페이지에만 연결(사용자 요청)'],
  ['02wL3nm1lhA', 'duke-fire', '제이데커 영상은 제이데커 페이지에만 연결(사용자 요청)'],
  ['jbLNn_4n3P0', 'j-decker', '빌드 타이거 영상은 빌드 타이거 페이지에만 연결(사용자 요청)']
];

const GDGX = 'GD-GX';
const GD_DAGARN = '설명란에 원작(1992)·하이퍼 다간(VHS)·그레이트 다간(KBS)·SBS판이 함께 적힌 원작 Blu-ray 장면 모음. 사용자가 일본어 영상으로 지정';
const GD_GAO = '설명란: KBS판 [1999] · AniBox판 [2006]';
// 영상 공통 정보
const V = {
  ryu: { id: 'sCFMXJMkifk', title: '?룡신 [2K 블루레이 60F]', channel: GDGX, seconds: 514, lang: 'ko', dub: 'kbs', url: 'https://www.youtube.com/watch?v=sCFMXJMkifk&t=282s', desc: GD_GAO },
  kjd: { id: 'o34sgyEmV7k', title: '킹 제이더 [4K 블루레이 60F]', channel: GDGX, seconds: 251, lang: 'ko', dub: 'kbs', url: 'https://www.youtube.com/watch?v=o34sgyEmV7k&list=PLsfaeAwWWZ4AxLJk1IelYLiag6dV56q7Z&index=10', desc: '설명란: KBS [1999] · Anibox [2006]' },
  mic: { id: 'jdLRbhpWYiI', title: 'Mic Sounders The 13th', channel: 'Vachidra', seconds: 68, lang: 'ja', dub: 'ja', url: 'https://www.youtube.com/watch?v=jdLRbhpWYiI', desc: '원작 장면(설명란: 「System Change」)' },
  bv: { id: 'Ql7ceJN6quo', title: '빅 볼포그 [4K 블루레이 60F]', channel: GDGX, seconds: 131, lang: 'ko', dub: 'kbs', url: 'https://www.youtube.com/watch?v=Ql7ceJN6quo', desc: GD_GAO },
  gfg: { id: 'GupCzyYL2NA', title: '가오파이거 [4K 블루레이 60F]', channel: GDGX, seconds: 340, lang: 'ko', dub: 'anibox', url: 'https://www.youtube.com/watch?v=GupCzyYL2NA&list=PLsfaeAwWWZ4AxLJk1IelYLiag6dV56q7Z&index=9', desc: '설명란: AniBox판 [2006]' },
  ggg: { id: 'QrjVKlcQyJg', title: '제네식 가오가이거 [Anibox판] [4K 블루레이 60F]', channel: GDGX, seconds: 454, lang: 'ko', dub: 'anibox', url: 'https://www.youtube.com/watch?v=QrjVKlcQyJg&list=PLsfaeAwWWZ4AxLJk1IelYLiag6dV56q7Z&index=11', desc: '설명란: Anibox판 [2006]' },
  sbt: { id: 'qRa9stiXHXw', title: '슈퍼빌드 타이거', channel: '응답하라1992', seconds: 56, lang: 'und', dub: '', url: 'https://www.youtube.com/watch?v=qRa9stiXHXw', desc: '합체 장면만 있는 짧은 영상. 음성 판은 확인하지 못함' },
  sz: { id: 'GDgHilFHRPs', title: '쉐도우Z', channel: '응답하라1992', seconds: 30, lang: 'und', dub: '', url: 'https://www.youtube.com/watch?v=GDgHilFHRPs', desc: '짧은 장면 영상(제목은 국내판 이름 「섀도우 Z」). 음성 판은 확인하지 못함' },
  adv: { id: 'YdbL53Kb9aI', title: 'Advenger', channel: 'Vachidra', seconds: 45, lang: 'ja', dub: 'ja', url: 'https://www.youtube.com/watch?v=YdbL53Kb9aI', desc: '한국어 영상이 없어 일본어 원작 영상 사용(사용자 지정)' },
  cs: { id: 'U_bGlHrRVtU', title: '캡틴 샤크 [KBS판] [4K UHD 60F]', channel: GDGX, seconds: 151, lang: 'ko', dub: 'kbs', url: 'https://www.youtube.com/watch?v=U_bGlHrRVtU', desc: '지정 채널 KBS판' },
  fd: { id: '_7WCuDEq_Go', title: '파이어 다그온 [SBS판] [4K UHD 60F]', channel: GDGX, seconds: 197, lang: 'ko', dub: 'sbs', url: 'https://www.youtube.com/watch?v=_7WCuDEq_Go&list=PLsfaeAwWWZ4CAcixz93BVwZYQ2vGxoRM8&index=9', desc: '지정 채널 SBS판' },
  pd: { id: 'prqUPmMliiA', title: '파워 다그온 [SBS판] [4K UHD 60F]', channel: GDGX, seconds: 250, lang: 'ko', dub: 'sbs', url: 'https://www.youtube.com/watch?v=prqUPmMliiA&list=PLsfaeAwWWZ4CAcixz93BVwZYQ2vGxoRM8&index=6', desc: '지정 채널 SBS판' },
  sfd: { id: 'dnr6oNJqU_8', title: '슈퍼 파이어 다그온 [SBS판] [4K UHD 60F]', channel: GDGX, seconds: 489, lang: 'ko', dub: 'sbs', url: 'https://www.youtube.com/watch?v=dnr6oNJqU_8&list=PLsfaeAwWWZ4CAcixz93BVwZYQ2vGxoRM8&index=7', desc: '지정 채널 SBS판' },
  ld: { id: '9IpHrt5Nh0w', title: '(슈퍼) 라이너 다그온 [SBS판] [2K QHD 60F]', channel: GDGX, seconds: 312, lang: 'ko', dub: 'sbs', url: 'https://www.youtube.com/watch?v=9IpHrt5Nh0w&list=PLsfaeAwWWZ4CAcixz93BVwZYQ2vGxoRM8&index=11', desc: '지정 채널 SBS판' },
  shd: { id: 'pZgZW3yGnoI', title: '섀도우 다그온 [SBS판] [2K QHD 60F]', channel: GDGX, seconds: 95, lang: 'ko', dub: 'sbs', url: 'https://www.youtube.com/watch?v=pZgZW3yGnoI&list=PLsfaeAwWWZ4CAcixz93BVwZYQ2vGxoRM8&index=12', desc: '지정 채널 SBS판' },
  td: { id: 'VwwYE2cxLzM', title: '썬더 다그온 [SBS판] [2K QHD 60F]', channel: GDGX, seconds: 103, lang: 'ko', dub: 'sbs', url: 'https://www.youtube.com/watch?v=VwwYE2cxLzM&list=PLsfaeAwWWZ4CAcixz93BVwZYQ2vGxoRM8&index=17', desc: '지정 채널 SBS판' },
  dx: { id: 'j7kNmwHyHTs', title: 'Da-Garn X [4K Blu-Ray]', channel: GDGX, seconds: 321, lang: 'ja', dub: 'ja', url: 'https://www.youtube.com/watch?v=j7kNmwHyHTs&list=PLsfaeAwWWZ4DIsQyzXyQeKyidgZDddpDS&index=3', desc: GD_DAGARN },
  ga: { id: 'DbAzkThVU4Q', title: '다간 명장면)지구의 위기를 막는 가온의 등장', channel: 'chu man', seconds: 376, lang: 'und', dub: '', url: 'https://www.youtube.com/watch?v=DbAzkThVU4Q&t=127s', desc: '카옹(가온) 첫 등장 장면. 음성 판은 확인하지 못함' },
  gdx: { id: 'lAYUo1r-5SM', title: 'Great Da-Garn GX [4K Blu-Ray]', channel: GDGX, seconds: 348, lang: 'ja', dub: 'ja', url: 'https://www.youtube.com/watch?v=lAYUo1r-5SM&list=PLsfaeAwWWZ4DIsQyzXyQeKyidgZDddpDS&index=4', desc: GD_DAGARN },
  lgx: { id: 'l1x-TbE_sVY', title: 'Legendary Da-Garn GX [4K Blu-Ray]', channel: GDGX, seconds: 141, lang: 'ja', dub: 'ja', url: 'https://www.youtube.com/watch?v=l1x-TbE_sVY&list=PLsfaeAwWWZ4DIsQyzXyQeKyidgZDddpDS&index=5', desc: GD_DAGARN },
  lb: { id: 'z_A25_6_5_k', title: 'Land Bison [4K Blu-Ray]', channel: GDGX, seconds: 107, lang: 'ja', dub: 'ja', url: 'https://www.youtube.com/watch?v=z_A25_6_5_k', desc: GD_DAGARN },
  sp: { id: 'IB5focwjm14', title: 'Sky + Pegasus Saber [4K Blu-Ray]', channel: GDGX, seconds: 209, lang: 'ja', dub: 'ja', url: 'https://www.youtube.com/watch?v=IB5focwjm14&t=5s', desc: GD_DAGARN + '. 설명란 시각표: 00:00 Sky Saber · 01:23 Pegasus Saber' },
  psk: { id: 'LxbnTY_H1as', title: '🐴🪽🤖4️⃣#페가수스세이버 #페가서스세이버 #페가수스 #세이버 #Pegasussaber #Pegasus #Saber 😍😍😍😍😍', channel: '조타Toy', seconds: 46, lang: 'ko', dub: 'video', url: 'https://www.youtube.com/watch?v=LxbnTY_H1as', desc: '한국어 비디오판 페가서스 세이버 합체 장면(채널 이름과 달리 완구가 아닌 애니메이션 화면임을 스토리보드로 확인)' },
  sc: { id: 'PqJsswKLC60', title: 'Seven Changer + Red Geist [4K Blu-Ray]', channel: GDGX, seconds: 489, lang: 'ja', dub: 'ja', url: 'https://www.youtube.com/watch?v=PqJsswKLC60', desc: GD_DAGARN + '. 설명란 시각표: 00:00 7 Changer · 03:40 Red Geist' }
};

// [영상, 작품, 로봇, { start, startBasis, vtype, caption, primary(기본 true), memo }]
export const LINKS = [
  // 가오가이거
  [V.ryu, 'gaogaigar', 'choryujin', { memo: '0:05부터 첫 번째 심메트리컬 도킹(0:35 「썬더 바이킹 [초룡신]」 자막). 처음부터 재생' }],
  [V.ryu, 'gaogaigar', 'gekiryujin', { start: 170, startBasis: 'storyboard', memo: '2:50 구간 경계(도킹 화면)부터 두 번째 심메트리컬 도킹(3:25 「썬더 카이저 [격룡신]」 자막)' }],
  [V.ryu, 'gaogaigar', 'genryujin', { start: 282, startBasis: 'user', memo: '사용자 지정 시작 시각 4:42(282초) 유지. 4:15 구간 경계부터 세 번째 도킹(4:35 「썬더 마커스 [환룡신]」 자막)' }],
  [V.ryu, 'gaogaigar', 'kouryujin', { start: 330, startBasis: 'storyboard', memo: '5:30 「심메트리컬 도킹」 자막부터 네 번째 도킹(5:55 「썬더 자이언트 [강룡신]」 자막)' }],
  [V.bv, 'gaogaigar', 'big-volfogg', { memo: '볼포그 변형·무장 장면 뒤 후반에 3단 합체 → 빅 볼포그' }],
  [V.kjd, 'gaogaigar', 'king-j-der', { memo: '킹 제이더' }],
  [V.mic, 'gaogaigar', 'mic-sounders', { vtype: 'skill', memo: '마이크 사운더스 13세의 변신(시스템 체인지)·기술. 합체 로봇 영상 규칙의 예외로 등록' }],
  // 가오가이거 FINAL
  [V.ryu, 'gaogaigar-final', 'tenryujin', { start: 420, startBasis: 'storyboard', memo: '7:00 구간 경계(도킹 화면)부터 광룡·암룡의 심메트리컬 도킹(7:30 「천룡신」 자막). 사용자 지정 영상 「?룡신」의 천룡신 구간임을 확인' }],
  [V.gfg, 'gaogaigar-final', 'gaofighgar', { memo: '가오파이거' }],
  [V.ggg, 'gaogaigar-final', 'genesic-gaogaigar', { memo: '제네식 가오가이거' }],
  // K캅스
  [V.sbt, 'j-decker', 'super-build-tiger', { vtype: 'combine', memo: '슈퍼 빌드 타이거 합체' }],
  [V.sz, 'j-decker', 'shadow-maru', { memo: '섀도우 Z(섀도우마루)' }],
  // 골드런
  [V.adv, 'goldran', 'advenger', { memo: '어드벤저' }],
  [V.cs, 'goldran', 'captain-shark', { memo: '캡틴 샤크 변형·무장, 1:28 하이퍼 갤럭티카 버스터 모드(어드벤저와 합체기)' }],
  // 다그온
  [V.fd, 'dagwon', 'fire-dagwon', { memo: '파이어 다그온' }],
  [V.pd, 'dagwon', 'power-dagwon', { memo: '파워 다그온' }],
  [V.sfd, 'dagwon', 'super-fire-dagwon', { memo: '슈퍼 파이어 다그온' }],
  [V.ld, 'dagwon', 'liner-dagwon', { memo: '라이너 다그온 합체' }],
  [V.ld, 'dagwon', 'super-liner-dagwon', { memo: '1:20 무렵부터 슈퍼 라이너 합체 장면(2:25 「슈퍼 라이너 다그온」 자막). 구간 경계가 분명하지 않아 시작 시각은 비워 둠' }],
  [V.shd, 'dagwon', 'shadow-dagwon', { memo: '섀도우 다그온' }],
  [V.td, 'dagwon', 'thunder-dagwon', { memo: '썬더 다그온' }],
  // 다간
  [V.dx, 'dagarn', 'da-garn-x', { memo: '다간 X' }],
  [V.ga, 'dagarn', 'ga-orn', { vtype: 'debut', caption: { ko: '첫 등장 및 변형 영상' }, start: 127, startBasis: 'user', memo: '사용자 지정 시작 시각 2:07(127초) 유지' }],
  [V.gdx, 'dagarn', 'great-da-garn-gx', { memo: '그레이트 다간 GX(다간 X + 가온) 무장·필살기' }],
  [V.lgx, 'dagarn', 'da-garn-gx', { memo: '「Legendary Da-Garn GX」 — 최종 결전의 전설 모드(황금빛) 다간 GX. 도감의 「다간 GX」(그레이트 다간 GX의 특수 강화 형태) 항목' }],
  [V.lb, 'dagarn', 'land-bison', { memo: '랜드 바이슨' }],
  [V.sp, 'dagarn', 'sky-saber', { start: 5, startBasis: 'user', memo: '사용자 지정 시작 시각 0:05 유지' }],
  [V.psk, 'dagarn', 'pegasus-saber', { vtype: 'combine', memo: '한국어 비디오판을 먼저 보여 줌(대표)' }],
  [V.sp, 'dagarn', 'pegasus-saber', { primary: false, start: 83, startBasis: 'description', memo: '설명란 시각표 01:23 Pegasus Saber부터(사용자 지정 0:05는 스카이 세이버 구간). 일본어 원작판' }],
  [V.sc, 'dagarn', 'seven-changer', { memo: '세븐체인저(0:00~)' }],
  [V.sc, 'dagarn', 'red-geist', { start: 220, startBasis: 'description', memo: '설명란 시각표 03:40 Red Geist부터' }]
];

export function userEntries() {
  return LINKS.map(([v, series, unit, o]) => ({
    id: v.id, series, target: { type: 'unit', unit }, kind: 'anime', ...(o.vtype ? { vtype: o.vtype } : {}), ...(o.caption ? { caption: o.caption } : {}),
    lang: v.lang, ...(v.dub ? { dub: v.dub } : {}), title: v.title, channel: v.channel,
    rights: 'user_designated', ...(o.primary === false ? {} : { primary: true }), designatedUrl: v.url, designatedAt: DATE,
    verifiedAt: DATE, available: 'ok', availableCheckedAt: DATE, seconds: v.seconds,
    ...(o.start ? { start: o.start, startBasis: o.startBasis } : {}),
    note: { ko: `사용자 지정 영상(자동 검색으로 바꾸지 않음). ${v.desc}. ${o.memo}.` }
  }));
}

const key = (v) => `${v.id}~${v.target?.unit ?? v.unit}`;

/** 작품 상세: 사용자 지정 명칭(nameUser, name 바로 뒤)과 영상 영역 설정 */
export function applyNames(doc, seriesId) {
  let n = 0;
  for (const [uid, p] of Object.entries(USER_NAMES[seriesId] || {})) {
    const i = (doc.units || []).findIndex((u) => u.id === uid);
    if (i < 0) continue;
    let u = doc.units[i];
    if (p.nameUser && JSON.stringify(u.nameUser) !== JSON.stringify(p.nameUser)) {
      const out = {};
      for (const [k, val] of Object.entries(u)) { if (k === 'nameUser') continue; out[k] = val; if (k === 'name') out.nameUser = p.nameUser; }
      u = doc.units[i] = out;
      n++;
    }
    if ('showVideos' in p && u.showVideos !== p.showVideos) { u.showVideos = p.showVideos; n++; }
  }
  return n;
}

/** 영상 등록부: 정리(removed 로 이동) → 지정 영상 추가·승격. backup 배열에 원래 항목을 모읍니다. */
export function applyVideos(doc, backup = []) {
  doc.removed ||= [];
  let removed = 0, added = 0, upgraded = 0;
  const drop = new Map(REMOVE.map(([id, unit, why]) => [`${id}~${unit}`, why]));
  doc.videos = doc.videos.filter((v) => {
    const why = v.target?.type === 'unit' && v.rights !== 'user_designated' && drop.get(key(v));
    if (!why) return true;
    doc.removed.push({ id: v.id, date: DATE, series: v.series, title: v.title, unit: v.target.unit, reason: { ko: `${TAG}: ${why}` }, entry: v });
    backup.push(v);
    removed++;
    return false;
  });
  for (const e of userEntries()) {
    const i = doc.videos.findIndex((x) => key(x) === key(e));
    if (i >= 0) {
      const cur = doc.videos[i];
      if (cur.rights === 'user_designated') {
        // 이미 지정 영상: 빠진 유형·더빙 정보만 채웁니다(관리자가 고친 값은 그대로).
        for (const k of ['vtype', 'dub', 'caption', 'designatedUrl']) if (e[k] !== undefined && cur[k] === undefined) { cur[k] = e[k]; upgraded++; }
        continue;
      }
      backup.push(cur);
      doc.videos[i] = e; // 기존 항목(예: 캡틴 샤크 KBS판)을 사용자 지정 영상으로 승격
      upgraded++;
      continue;
    }
    // 같은 로봇의 다른 영상은 대표를 내려 지정 영상이 먼저 보이게
    if (e.primary) for (const x of doc.videos) if (x.target?.unit === e.target.unit && x.kind === 'anime' && x.id !== e.id && x.primary && x.rights !== 'user_designated') delete x.primary;
    doc.videos.push(e);
    added++;
  }
  // 지정 채널 KBS·MBC판 로봇 영상: 제목의 판 표기로 더빙 구분을 채웁니다.
  let dubbed = 0;
  for (const v of doc.videos) {
    if (v.target?.type !== 'unit' || v.dub || v.lang !== 'ko') continue;
    const m = / \[(KBS|MBC)판\]/.exec(v.title || '');
    if (m) { v.dub = m[1].toLowerCase(); dubbed++; }
  }
  return { removed, added, upgraded, dubbed };
}

if (/user-videos-2026-12-02b\.mjs$/.test(process.argv[1] || '')) {
  for (const sid of new Set([...Object.keys(USER_NAMES), ...Object.keys(PROSE)])) {
    const p = `data/series/${sid}.json`;
    const d = JSON.parse(readFileSync(p, 'utf8'));
    const n = applyNames(d, sid) + applyProse(d, sid);
    if (n) writeFileSync(p, `${JSON.stringify(d, null, 2)}\n`);
    console.log(`${sid}: 명칭·설정 ${n}`);
  }
  const vd = JSON.parse(readFileSync('data/videos.json', 'utf8'));
  const backup = [];
  const r = applyVideos(vd, backup);
  const C = '로봇 영상 우선순위: 사용자 지정 영상(rights: user_designated, 자동 교체 금지) → KBS → MBC → 비디오판 → 일본어 원작. 유형(vtype)·더빙 구분(dub)·표시 이름(caption)은 js/core/videotypes.js.';
  if (!vd._comment.includes(C)) { vd._comment = vd._comment.replace(/ 로봇 영상 우선순위:[^]*?videotypes.js./, '') + ' ' + C; r.dubbed++; }
  if (r.removed || r.added || r.upgraded || r.dubbed) writeFileSync('data/videos.json', `${JSON.stringify(vd, null, 2)}\n`);
  if (backup.length) {
    const prev = existsSync(BACKUP) ? JSON.parse(readFileSync(BACKUP, 'utf8')).videos : [];
    writeFileSync(BACKUP, `${JSON.stringify({ _comment: '2026-12-02 사용자 지정 정리 전의 로봇 영상 항목(원래 내용 그대로). 되살리려면 data/videos.json 의 videos 에 다시 넣으세요.', videos: [...prev, ...backup] }, null, 2)}\n`);
  }
  console.log(`정리 ${r.removed} · 지정 영상 추가 ${r.added} · 승격·보완 ${r.upgraded} · 더빙 구분 채움 ${r.dubbed} · 백업 ${backup.length}`);
}
