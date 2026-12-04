// 작품별 이미지 등록 상태 (2026-12-04, 사용자 결정)
// data/series.json 의 작품 항목 imageStatus 가 'complete'(이미지 등록·검증 완료)인 작품만
// 확인 상태 checking 을 「수록 완료」로, 그 밖의 작품(값 없음 = 등록 중)은 「확인중」으로 보여 줍니다.
// 데이터의 verification 값은 바꾸지 않습니다. 관리자 「작품 → 이미지 등록 상태」에서 고릅니다.
const COMPLETE = new Set();
let pageSeries = null;

export function setSeriesStatus(list) {
  COMPLETE.clear();
  for (const s of list || []) if (s?.imageStatus === 'complete') COMPLETE.add(s.id);
}

// 한 작품의 페이지(작품·로봇·가이드)에서 기본으로 쓸 작품
export const setPageSeries = (id) => { pageSeries = id || null; };

export const isSeriesComplete = (id = pageSeries) => !!id && COMPLETE.has(id);
