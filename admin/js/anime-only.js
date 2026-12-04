// 원작 애니메이션 전용 정리 (2026-12-04)
// BRAVE MECHANICS 는 원작 애니메이션 콘텐츠만 다룹니다. 완구·피규어·프라모델 정보는 데이터에 두지 않습니다.
// 관리자 전용 모듈(홈페이지는 불러오지 않음). DOM 을 쓰지 않아 저장소 스크립트(tools/patches/anime-only-2026-12-04.mjs)와
// 관리자 「고급 설정 → 데이터 이전·검증 → 원작 애니메이션 전용 정리」(Supabase 임시 저장본)가 함께 씁니다.
// - 같은 문서에 여러 번 적용해도 결과가 같습니다.
// - 검증 상태(verification)·근거 종류(basis)·게시 상태 값은 바꾸지 않습니다(완구 비교 항목을 통째로 뺄 때만 함께 빠짐).
// - 원작 애니메이션 이미지·영상 항목은 건드리지 않습니다.

import { SITE_VIDEO_KINDS } from '../../js/core/videotypes.js';

// 문장 단위 바꾸기: [찾을 글, 바꿀 글]. 사실(원작 설정)은 남기고 완구 이야기만 뺍니다.
export const TEXT_FIXES = [
  // 다간
  ['전투기의 발칸포가 다간 X의 양팔(어스 발칸)이 됩니다. 완구에서는 기수를 뒤로 접고 수직 날개를 내린 뒤 뒤집으면 몸통 앞쪽이 됩니다(나무위키, 완구 기준).', '전투기의 발칸포가 다간 X의 양팔(어스 발칸)이 됩니다.'],
  ['랜드 바이슨에서 하체를 맡고 인격이 됩니다. 트레일러 문짝은 바이슨 실드가 됩니다. 구판 완구의 변형 과정은 G1 옵티머스와 거의 같습니다(나무위키, 완구 기준).', '랜드 바이슨에서 하체를 맡고 인격이 됩니다. 트레일러 문짝은 바이슨 실드가 됩니다.'],
  ['양 어깨에 한 자루씩 수납한 손도끼. 베거나 부메랑처럼 던집니다. 구판 DX 완구에는 들어 있지 않았습니다.', '양 어깨에 한 자루씩 수납한 손도끼. 베거나 부메랑처럼 던집니다.'],
  ['연사력이 뛰어난 주력 화기. 완구 무기(데스자라스의 데스테러)에서 따왔습니다.', '연사력이 뛰어난 주력 화기.'],
  // 다그온·골드란·제이데커 국내 방영 메모(손오공 = 국내 비디오 판매사. 영상 출시 정보는 남김)
  ['레온이 카이저와 수왕합체한 세컨드 주역 메카(28화). 시리어스의 로봇에게 모든 용자가 패한 위기에 드라마틱하게 등장했습니다. 소라카게와 합체하는 설정은 완구에만 있습니다.', '레온이 카이저와 수왕합체한 세컨드 주역 메카(28화). 시리어스의 로봇에게 모든 용자가 패한 위기에 드라마틱하게 등장했습니다.'],
  ['국내 방영명은 슈퍼 실버리온, 국내 완구 정발명은 가드 실버리온입니다.', '국내 방영명은 슈퍼 실버리온입니다.'],
  // 마이트가인
  ['(나무위키, 완구 STD 서술 참고)', '(나무위키)'],
  [' 완구에서는 1~4번 게이트에서 로코모라이저·봄버즈·다이버즈·마이트카이저가 발진합니다.', ''],
  ['개요 · 무장 · 완구 · 정보상자', '개요 · 무장 · 정보상자'],
  ['개요 · 완구', '개요'],
  ['개요 · 무장 · 모형화 · 정보상자', '개요 · 무장 · 정보상자'],
  // 작품 소개(제작 배경은 원작 기획 사실로 남기되 완구 회사 이야기는 뺌)
  ['트랜스포머의 인기가 식자 타카라가 선라이즈와 새로 기획한 용자 시리즈의 첫 작품이자 야타베 3부작의 첫 작품입니다.', '선라이즈가 새로 기획한 용자 시리즈의 첫 작품이자 야타베 3부작의 첫 작품입니다.'],
  ['KBS와 손오공이 수입을 계획했으나 스폰서 문제 등으로 무산되었다고 하며', 'KBS가 수입을 계획했으나 스폰서 문제 등으로 무산되었다고 하며'],
  ['용자 시리즈 8번째 작품이자 TV 아사히 계열 용자 시리즈의 마지막 작품. 반다이의 선라이즈 인수 이후 시리즈 종결을 받아들이며 만들어졌습니다.', '용자 시리즈 8번째 작품이자 TV 아사히 계열 용자 시리즈의 마지막 작품입니다.'],
  // 가이드 근거 설명
  ['나무위키·위키백과의 작중(애니메이션) 서술에서 부위 배정을 가져왔고, 완구의 변형 방식은 쓰지 않았습니다.', '나무위키·위키백과의 작중(애니메이션) 서술에서 부위 배정을 가져왔습니다.'],
  // 이미지 등록부 안내
  ['완구·SMP·프라모델·피규어 사진, 팬아트, AI 생성, 게임 화면, 원작과 다른 디자인은 금지.', '그 밖의 이미지는 싣지 않습니다.'],
  ['문서에는 완구 사진도 섞여 있고 이미지 권리는', '문서의 이미지 권리는'],
  ['완구·피규어 사진은 원작 애니메이션 기준에 맞지 않아 전부 삭제했습니다.', '원작 애니메이션 기준에 맞지 않는 사진이라 전부 삭제했습니다.'],
  // 영상 메모(영상 자체·제목·채널은 그대로)
  ['(채널 이름과 달리 완구가 아닌 애니메이션 화면임을 스토리보드로 확인)', '(원작 애니메이션 화면임을 스토리보드로 확인)']
];

// 「확인 중」 → 사실을 그대로 나타내는 「미확인」 표현으로(상태 배지 「수록 완료」와 별개. 모르는 사실을 「수록 완료」로 적지 않음)
const CHECKING_FIXES = [
  [/확인 중이라/g, '확인되지 않아'],
  [/확인 중으로 두었습니다/g, '미확인으로 두었습니다'],
  [/확인 중입니다/g, '아직 확인되지 않았습니다'],
  [/확인 ?중/g, '미확인']
];

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);

function fixText(s, count) {
  let out = s;
  for (const [a, b] of TEXT_FIXES) if (out.includes(a)) { out = out.split(a).join(b); count.text++; }
  for (const [re, b] of CHECKING_FIXES) if (re.test(out)) { re.lastIndex = 0; out = out.replace(re, b); count.checking++; }
  return out;
}
function walkText(o, count, skipKeys = new Set()) {
  if (Array.isArray(o)) o.forEach((v, i) => { if (typeof v === 'string') o[i] = fixText(v, count); else walkText(v, count, skipKeys); });
  else if (isObj(o)) for (const [k, v] of Object.entries(o)) {
    if (skipKeys.has(k)) continue;
    if (typeof v === 'string') o[k] = fixText(v, count);
    else walkText(v, count, skipKeys);
  }
}

/**
 * 문서 하나를 원작 애니메이션 전용으로 정리합니다(제자리 수정).
 * @param {string} path  data/ 아래 경로(예: data/series/dagarn.json)
 * @param {object} doc
 * @returns {{ removed: number, text: number, checking: number, details: string[] }}
 */
export function cleanDoc(path, doc) {
  const count = { removed: 0, text: 0, checking: 0, details: [] };
  if (!isObj(doc)) return count;
  const drop = (o, k, what) => { if (o && k in o) { delete o[k]; count.removed++; count.details.push(what); } };

  if (/^data\/series\//.test(path)) {
    drop(doc.overview, 'toyNotes', '작품 완구 메모');
    for (const u of doc.units || []) {
      drop(u, 'toyDiff', `${u.id} 애니 vs 완구 비교`);
      drop(u, 'toyNote', `${u.id} 완구 메모`);
      if (Array.isArray(u.weapons)) {
        const keep = u.weapons.filter((w) => !w?.toyOnly);
        if (keep.length !== u.weapons.length) { count.removed += u.weapons.length - keep.length; count.details.push(`${u.id} 완구 오리지널 무기 ${u.weapons.length - keep.length}`); u.weapons = keep; }
        for (const w of u.weapons) if (w && 'toyOnly' in w) delete w.toyOnly;
      }
    }
  }
  if (path === 'data/sources.json') {
    for (const s of doc.sources || []) if (s?.kind === 'toy' || s?.kind === 'toy_manual') { s.kind = 'other'; count.text++; }
  }
  if (path === 'data/videos.json') {
    // 화면에 쓰지 않는 영상 종류(완구 등)는 등록부에서 뺌. 삭제 기록(removed)에 남은 완구 영상 기록도 지움.
    if (Array.isArray(doc.videos)) {
      const keep = doc.videos.filter((v) => !v?.kind || SITE_VIDEO_KINDS.includes(v.kind));
      if (keep.length !== doc.videos.length) { count.removed += doc.videos.length - keep.length; count.details.push(`완구 영상 ${doc.videos.length - keep.length}`); doc.videos = keep; }
    }
    if (Array.isArray(doc.removed)) {
      const keep = doc.removed.filter((r) => !(r?.entry?.kind && !SITE_VIDEO_KINDS.includes(r.entry.kind)) && !/완구 영상/.test(r?.reason?.ko || ''));
      if (keep.length !== doc.removed.length) { count.removed += doc.removed.length - keep.length; count.details.push(`완구 영상 삭제 기록 ${doc.removed.length - keep.length}`); doc.removed = keep; }
    }
    if (isObj(doc.kinds) && 'toy' in doc.kinds) drop(doc.kinds, 'toy', '영상 종류 「완구」');
  }
  // 글 정리. 영상·이미지의 제목·채널·주소 같은 원본 정보는 바꾸지 않습니다.
  walkText(doc, count, new Set(['id', 'title', 'youtubeTitle', 'channel', 'url', 'src', 'designatedUrl', 'sourceUrl', 'name', 'orig']));
  return count;
}
