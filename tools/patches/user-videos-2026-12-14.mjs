// 사용자 지정 영상 (2026-12-14): 「트라이 다그온 – 융합합체」 (용자지령 다그온, SBS판)
// - 「트라이 다그온(トライ・ダグオン)」은 로봇이 아니라 다그온 대원이 변신할 때 외치는 구호라 도감에 따로 항목이 없습니다.
//   사용자 결정(2026-12-14)으로 대원 로봇 7기(다그 파이어·다그 터보·다그 파워(다그 아머)·다그 윙·다그 드릴·다그 섀도우·다그 썬더)의
//   「변형·합체 및 필살기 영상」에 같은 영상을 로봇마다 한 항목씩 더합니다(기존 영상은 그대로, 같은 영상·로봇 조합은 다시 넣지 않음).
// - 확인(2026-12-14): watch 페이지 재생 가능(OK), 길이 5:43, 채널 GD-GX(지정 채널), YouTube 제목 「트라이 다그온 + 모든 비클 [SBS판] [4K UHD 60F]」.
//   스토리보드(5초 간격): 0:05·1:15 대원 로봇 7기 얼굴, 0:10~1:55 7기의 필살기(자막 Fire Bird Attack·Thunder Slash·Shadow Claw·Drill Crash 등),
//   1:05~1:10 「융합 합체 Integration Fusion」 자막과 7기의 비클, 2:00 이후 다그 베이스의 비클 출동(라이언·건키드·라이너·파이어 점보 등).
//   지정 주소에 시작 시각이 없어 시작 시각은 비워 둡니다(처음부터 재생).
// - 사용자 지정(rights: user_designated)이라 자동 교체·일괄 정리 대상이 아닙니다.
// 여러 번 실행해도 결과가 같습니다. 실행: node tools/patches/user-videos-2026-12-14.mjs
// Supabase 임시 저장본: 관리자 「고급 설정 → 데이터 이전·검증 → 사용자 지정 명칭·영상 합치기」(저장소의 지정 영상 중 없는 것을 더함)
// 또는 「선택 문서 다시 가져오기」로 data/videos.json.
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = 'data/videos.json';
const URL = 'https://www.youtube.com/watch?v=G2FFaJKyz1k&list=PLsfaeAwWWZ4CAcixz93BVwZYQ2vGxoRM8&index=8';
const base = {
  id: 'G2FFaJKyz1k',
  series: 'dagwon',
  kind: 'anime',
  lang: 'ko',
  dub: 'sbs',
  caption: { ko: '트라이 다그온 – 융합합체' },
  title: '트라이 다그온 – 융합합체',
  youtubeTitle: '트라이 다그온 + 모든 비클 [SBS판] [4K UHD 60F]',
  channel: 'GD-GX',
  rights: 'user_designated',
  primary: true,
  designatedUrl: URL,
  designatedAt: '2026-12-14',
  verifiedAt: '2026-12-14',
  available: 'ok',
  availableCheckedAt: '2026-12-14',
  seconds: 343,
  note: { ko: '사용자 지정 영상(자동 검색으로 바꾸지 않음). 지정 채널 SBS판. 표시 제목은 사용자가 정한 제목이고, YouTube 실제 제목은 「트라이 다그온 + 모든 비클 [SBS판] [4K UHD 60F]」. 「트라이 다그온」은 대원 변신 구호. 스토리보드로 대원 로봇 7기의 융합합체(1:05~ 「융합 합체」 자막)·필살기 장면과 비클 출동 장면 확인.' }
};
export const UNITS = ['dag-fire', 'dag-turbo', 'dag-armor', 'dag-wing', 'dag-drill', 'dag-shadow', 'dag-thunder'];

const doc = JSON.parse(readFileSync(FILE, 'utf8'));
const deleted = new Set((doc.removed || []).filter((r) => r.id === base.id).map((r) => r.unit)); // 관리자가 지운 지정 영상은 다시 넣지 않음
let added = 0;
for (const unit of UNITS) {
  if (deleted.has(unit) || doc.videos.some((v) => v.id === base.id && v.target?.unit === unit)) continue;
  doc.videos.push({ id: base.id, series: base.series, target: { type: 'unit', unit }, ...Object.fromEntries(Object.entries(base).filter(([k]) => !['id', 'series'].includes(k))) });
  added++;
}
if (added) writeFileSync(FILE, JSON.stringify(doc, null, 2) + '\n');
console.log(`더한 영상 ${added} (로봇 ${UNITS.length}기 중) · 등록부 영상 ${doc.videos.length}`);
