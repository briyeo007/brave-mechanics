// 관리자 선 그림 아이콘 (2026-12-15 디자인 리뉴얼 4차). 메뉴·대시보드가 함께 씁니다.
import { h } from './kit.js';

export const ICON = {
  dashboard: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>',
  series: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
  units: '<rect x="6" y="7" width="12" height="10" rx="2"/><path d="M12 3v4M9 11h.01M15 11h.01M9 14h6M3 11v3M21 11v3"/>',
  characters: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/>',
  guides: '<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="13" width="7" height="7" rx="1.5"/><path d="M10 7.5h4.5a2 2 0 0 1 2 2V13"/>',
  images: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-9 8"/>',
  videos: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
  sources: '<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8 12h8M8 16h6"/>',
  advanced: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>'
};
export const icon = (k, cls = 'nav-icon') => h('span', { class: cls, 'aria-hidden': 'true', html: `<svg viewBox="0 0 24 24">${ICON[k] || ''}</svg>` });
