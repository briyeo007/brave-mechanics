// 작품별 화면 테마 색 (2026-12-15 디자인 리뉴얼)
// 화면 꾸밈 전용 값입니다. 데이터(data/*.json)·Supabase 문서에는 넣지 않고 여기 한 곳에서만 관리합니다.
// accent: 작품 배너·카드 테두리·탭 밑줄 등 포인트 색. 목록에 없는 작품은 사이트 기본 시안 색을 씁니다.
export const SERIES_THEME = {
  exkaiser: { accent: '#6d8bff' },
  fighbird: { accent: '#ff8a3d' },
  dagarn: { accent: '#3aa8ff' },
  'might-gaine': { accent: '#f43f5e' },
  'j-decker': { accent: '#2dd4bf' },
  goldran: { accent: '#f5c542' },
  dagwon: { accent: '#34d399' },
  gaogaigar: { accent: '#ef4444' },
  'gaogaigar-final': { accent: '#a78bfa' }
};

export const DEFAULT_ACCENT = '#4fd1ff';

export const seriesAccent = (id) => SERIES_THEME[id]?.accent || DEFAULT_ACCENT;

/** style 속성에 넣을 CSS 변수 문자열 (예: `--accent:#ef4444`) */
export const accentStyle = (id) => `--accent:${seriesAccent(id)}`;
