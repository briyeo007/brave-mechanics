// 작품·시리즈 로고 (2026-12-14)
// - 작품 로고: data/series.json 작품 항목의 `logo`
// - 사이트 공통 로고: data/series.json `franchises[]`(용자 시리즈 `brave`)의 `logo`
// 형식: { src, width, height, alt:{ko}, subject:'official_art', license, rights?, author?, sourceUrl?, note?, addedAt }
// 원작 이미지와 같은 기준(js/core/media.js isUsable): 허용 라이선스 또는 사용자 지정 게시(rights: user_designated)만 보여 줍니다.
// 로고가 없거나 쓸 수 없으면 아무것도 그리지 않으므로, 로고 없는 작품은 원래 디자인 그대로입니다.
import { t } from './i18n.js';
import { esc } from './ui.js';
import { isUsable, licenseText } from './media.js';

export const hasLogo = (x) => isUsable(x?.logo);

/**
 * @param {object} owner  로고를 가진 항목(작품 또는 시리즈) — owner.logo 를 씁니다.
 * @param {object} opt    { cls: 추가 클래스, alt: 대체 글(없으면 로고 alt → 이름), credit: 권리 표시 줄, decorative: 이름이 옆에 이미 있으면 true }
 */
export function logoImg(owner, { cls = '', alt = '', credit = false, decorative = false, eager = false } = {}) {
  const lg = owner?.logo;
  if (!isUsable(lg)) return '';
  const altText = decorative ? '' : alt || t(lg.alt) || `${t(owner.title || owner.name)} 로고`;
  const size = lg.width && lg.height ? ` width="${+lg.width}" height="${+lg.height}"` : '';
  const img = `<img class="logo-img ${esc(cls)}" src="${esc(lg.src)}" alt="${esc(altText)}"${size} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  if (!credit) return img;
  return `<figure class="logo-fig ${esc(cls)}-fig">${img}<figcaption class="logo-credit">${esc(licenseText(lg))}</figcaption></figure>`;
}
