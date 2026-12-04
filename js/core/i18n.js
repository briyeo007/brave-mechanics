// 다국어 헬퍼: 데이터의 { ko, ja, en } 객체에서 현재 언어 값을 꺼냅니다.
// 현재는 한국어만 사용하지만 <html lang>을 바꾸면 다른 언어로 전환할 수 있습니다.
export const LANG = (document.documentElement.lang || 'ko').slice(0, 2);
const FALLBACK = ['ko', 'ja', 'en'];

export function t(v) {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (v[LANG]) return v[LANG];
  for (const l of FALLBACK) if (v[l]) return v[l];
  return '';
}

export const LABELS = {
  side: { ally: '아군', enemy: '적군', neutral: '중립' },
  role: {
    main: '주역 용자',
    support: '지원 메카',
    combination: '합체 형태',
    ancient: '태고의 용자',
    leader: '수장',
    final_boss: '최종 보스',
    villain: '간부',
    'villain-mech': '간부 전용기',
    grunt: '적 메카',
    protagonist: '주인공',
    other: '기타'
  },
  basis: {
    official: '공식 설정',
    anime: '애니메이션 분석',
    estimate: '자체 추정',
    secondary: '2차 자료'
  },
  basisDesc: {
    official: '설정 자료집, 공식 사이트 등 제작사 측 자료에 근거한 정보',
    anime: '방송 화면(회차·장면)을 직접 분석한 정보',
    estimate: '자료를 바탕으로 한 이 사이트의 추정. 공식 정보가 아닙니다',
    secondary: '백과사전·해설 문서 등 2차 자료에 근거한 정보'
  },
  verification: { verified: '확인됨', checking: '수록 완료', disputed: '이견 있음' },
  verificationDesc: {
    verified: '복수 자료 또는 1차 자료로 대조가 끝난 정보',
    checking: '이미지 등록·검증이 끝난 작품에서, 출처를 바탕으로 도감에 수록한 정보',
    disputed: '자료 간에 서로 다른 기술이 있는 정보'
  },
  verificationPending: '확인중',
  verificationPendingDesc: '이미지 등록·검증이 아직 진행 중인 작품의 정보. 출처를 바탕으로 수록했으며 계속 확인하고 있습니다',
  formKind: { vehicle: '비클', robot: '로봇', beast: '비스트', combined: '합체', jet: '제트', weapon: '무기', other: '기타' },
  guideKind: { transform: '변형', combine: '합체', separate: '분리' },
  movement: {
    fold: '접기', unfold: '펴기', rotate: '회전', slide: '슬라이드', extend: '신장', retract: '수축',
    detach: '분리', attach: '결합', stow: '수납', deploy: '전개', flip: '뒤집기', move: '이동'
  },
  direction: {
    cw: '시계 방향', ccw: '반시계 방향', up: '위로', down: '아래로', in: '안쪽으로', out: '바깥쪽으로',
    forward: '앞으로', back: '뒤로', left: '왼쪽으로', right: '오른쪽으로'
  },
  sourceKind: {
    book: '서적', magazine: '잡지', official_site: '공식 사이트',
    episode: '방송 회차', interview: '인터뷰', web: '웹 문서', other: '기타'
  },
  tier: { official: '공식 자료', primary: '1차 자료', secondary: '2차 자료' }
};

export const label = (group, key) => (LABELS[group] && LABELS[group][key]) || key || '';
