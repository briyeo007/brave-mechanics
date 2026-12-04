// 사용자 지정 영상 (2026-12-04): 「세븐체인저 VS 레드 가이스트 – 최후의 결투 (한국어 더빙)」
// - 세븐체인저·레드 가이스트 두 로봇에 같은 영상을 따로 한 항목씩 더합니다(기존 영상·대표 영상은 그대로).
// - 사용자 지정(rights: user_designated)이라 자동 교체·일괄 정리 대상이 아닙니다.
// - 확인(2026-12-04): watch 페이지 재생 가능(OK, 외부 재생 허용), 길이 1:41, 스토리보드에 레드론(조종석)·레드 가이스트·세븐체인저 최종 결전 장면.
//   국내판 구분(비디오·KBS·SBS)은 설명란이 비어 있어 확인하지 못해 dub 을 비워 둡니다.
// 여러 번 실행해도 결과가 같습니다. 실행: node tools/patches/user-videos-2026-12-04.mjs
// Supabase 임시 저장본: 관리자 「고급 설정 → 데이터 이전·검증 → 사용자 지정 명칭·영상 합치기」(저장소의 지정 영상 중 없는 것을 더함).
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = 'data/videos.json';
const URL = 'https://www.youtube.com/watch?v=efyyopysdBQ';
const base = {
  id: 'efyyopysdBQ',
  series: 'dagarn',
  kind: 'anime',
  lang: 'ko',
  caption: { ko: '최후의 결투' },
  title: '세븐체인저 VS 레드 가이스트 – 최후의 결투 (한국어 더빙)',
  youtubeTitle: 'Dagarn 伝説の勇者ダ・ガーン KOR_Dubbing 다간',
  channel: 'HamJinYoung1',
  rights: 'user_designated',
  designatedUrl: URL,
  designatedAt: '2026-12-04',
  verifiedAt: '2026-12-04',
  available: 'ok',
  availableCheckedAt: '2026-12-04',
  seconds: 101,
  note: { ko: '사용자 지정 영상(자동 검색으로 바꾸지 않음). 표시 제목은 사용자가 정한 제목이고, YouTube 실제 제목은 「Dagarn 伝説の勇者ダ・ガーン KOR_Dubbing 다간」(개인 업로드, 2010). 스토리보드로 세븐체인저와 레드 가이스트(레드론)의 최후의 결투 장면 확인. 국내판 구분(비디오·KBS·SBS)은 설명란이 비어 있어 미확인.' }
};
const UNITS = ['seven-changer', 'red-geist'];

const doc = JSON.parse(readFileSync(FILE, 'utf8'));
const deleted = new Set((doc.removed || []).filter((r) => r.id === base.id).map((r) => r.unit)); // 관리자가 지운 지정 영상은 다시 넣지 않음
let added = 0;
for (const unit of UNITS) {
  if (deleted.has(unit) || doc.videos.some((v) => v.id === base.id && v.target?.unit === unit)) continue;
  doc.videos.push({ id: base.id, series: base.series, target: { type: 'unit', unit }, ...Object.fromEntries(Object.entries(base).filter(([k]) => !['id', 'series'].includes(k))) });
  added++;
}
writeFileSync(FILE, JSON.stringify(doc, null, 2) + '\n');
console.log(`추가 ${added}건 (${UNITS.join(', ')})`);
