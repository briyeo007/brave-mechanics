// 로봇 영상의 유형·더빙 구분 (홈페이지와 관리자 공통, 2026-12-02)
// - vtype: 영상 유형. 비어 있으면 「변형·합체 및 필살기」(anime).
// - dub: 더빙 구분. 비어 있으면 판 미확인. lang: ko 한국어 · ja 일본어 · und 언어 미확인.
// - caption: 유형 대신 보여 줄 표시 이름(예: 「첫 등장 및 변형 영상」).
// - rights: 'user_designated' = 사용자가 직접 지정한 영상(자동 교체·일괄 정리 대상이 아니며, 개별 로봇이어도 영상 영역을 보여 줌).
/** 사이트에서 쓰는 영상 등록부 종류(원작 애니메이션 전용, 2026-12-04). 이 밖의 종류는 화면에 보여 주지 않습니다. */
export const SITE_VIDEO_KINDS = ['op', 'ed', 'song', 'anime', 'promo', 'episode', 'transform', 'combine', 'finisher', 'final'];

export const VIDEO_TYPES = {
  anime: '변형·합체 및 필살기',
  combine: '합체',
  transform: '변형',
  armed: '무장 합체',
  weapon: '무기 및 필살기',
  skill: '변신 및 기술',
  debut: '첫 등장',
  battle: '전투 및 명장면'
};
export const VIDEO_DUBS = { kbs: 'KBS 더빙판', mbc: 'MBC 더빙판', video: '비디오 더빙판', sbs: 'SBS 더빙판', anibox: '애니박스 더빙판', ja: '일본어 원작' };
/** 영상 선택 우선순위(새로 등록할 때의 기준): 사용자 지정 → KBS → MBC → 비디오판 → 일본어 원작 */
export const DUB_PRIORITY = ['kbs', 'mbc', 'video', 'sbs', 'anibox', '', 'ja'];
export const isDesignated = (v) => v?.rights === 'user_designated';
const ko = (x) => (x && typeof x === 'object' ? x.ko || '' : x || '');
export const videoTypeLabel = (v) => ko(v?.caption) || VIDEO_TYPES[v?.vtype] || VIDEO_TYPES.anime;
export const dubLabel = (v) => VIDEO_DUBS[v?.dub] || (v?.lang === 'ko' ? '한국어판' : v?.lang === 'ja' ? '일본어판' : v?.lang === 'und' ? '언어 미확인' : '');
