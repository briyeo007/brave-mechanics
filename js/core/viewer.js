// 대표 이미지 뷰어 (2026-12-15 디자인 리뉴얼): 로봇 상세·등장인물 상세가 함께 씁니다.
// 큰 이미지(원본 비율 contain + 같은 이미지를 흐리게 깐 배경) + 썸네일. 썸네일을 누르면 큰 이미지가 바뀌고(←→·좌우 밀기),
// 큰 이미지를 누르면 확대 보기(media.js 라이트박스, 뷰어의 모든 이미지 이전/다음)가 열립니다.
import { t } from './i18n.js';
import { esc } from './ui.js';
import { isUsable, licenseText } from './media.js';

/** 이미지 목록 만들기: [ [img, 기본 이름], … ] → 사용 가능한 이미지만, 같은 파일은 한 번만 */
export function viewerList(pairs) {
  const seen = new Set();
  const out = [];
  for (const [img, lbl] of pairs) {
    if (!isUsable(img) || seen.has(img.src)) continue;
    seen.add(img.src);
    out.push({ img, label: t(img.caption) || lbl });
  }
  return out;
}

/**
 * @param {Array<{img,label}>} list
 * @param {object} opt { ratio: 큰 이미지 틀 비율, group: 확대 보기 묶음 이름, alt: 대체 글, empty: 이미지가 없을 때의 HTML }
 */
export function viewerHTML(list, { ratio = '1 / 1', group = 'view', alt = '', empty = '' } = {}) {
  if (!list.length) return `<div class="unit-viewer is-empty" style="--stage-ratio:${ratio}">${empty}</div>`;
  const first = list[0];
  return `<div class="unit-viewer" style="--stage-ratio:${ratio}">
    <button type="button" class="unit-stage" aria-label="${esc(first.label)} 이미지 확대 보기">
      <img class="unit-stage-bg" src="${esc(first.img.src)}" alt="" aria-hidden="true">
      <img class="unit-stage-img" src="${esc(first.img.src)}" alt="${esc(t(first.img.alt) || alt || first.label)}" fetchpriority="high" decoding="async">
      <span class="unit-stage-zoom" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4M11 8v6M8 11h6"/></svg>확대</span>
      ${list.length > 1 ? `<span class="unit-stage-count mono" aria-hidden="true">1 / ${list.length}</span>` : ''}
    </button>
    <p class="unit-stage-cap"><span>${esc(first.label)}</span><small>${esc(licenseText(first.img))}</small></p>
    ${list.length > 1 ? `<div class="unit-thumbs" role="group" aria-label="이미지 고르기">${list
      .map((v, i) => `<button type="button" class="unit-thumb" data-i="${i}" aria-pressed="${i === 0}" aria-label="${esc(v.label)}"><img src="${esc(v.img.src)}" alt="" loading="lazy" decoding="async"></button>`)
      .join('')}</div>` : ''}
    <div hidden>${list
      .map((v) => `<button type="button" data-zoom="${esc(v.img.src)}" data-gallery="${esc(group)}" data-caption="${esc(v.label)}" data-credit="${esc(licenseText(v.img))}" data-source="${esc(v.img.sourceUrl || '')}" tabindex="-1"><img alt="${esc(t(v.img.alt) || v.label)}"></button>`)
      .join('')}</div>
  </div>`;
}

export function setupViewer(el, list) {
  if (!el || el.classList.contains('is-empty')) return;
  const stage = el.querySelector('.unit-stage');
  const main = el.querySelector('.unit-stage-img');
  const bg = el.querySelector('.unit-stage-bg');
  const cap = el.querySelector('.unit-stage-cap');
  const count = el.querySelector('.unit-stage-count');
  const thumbs = [...el.querySelectorAll('.unit-thumb')];
  const zooms = [...el.querySelectorAll('[data-zoom]')];
  let cur = 0;
  const show = (i) => {
    cur = (i + list.length) % list.length;
    const { img, label: lbl } = list[cur];
    main.src = img.src;
    main.alt = t(img.alt) || lbl;
    bg.src = img.src;
    cap.innerHTML = `<span>${esc(lbl)}</span><small>${esc(licenseText(img))}</small>`;
    stage.setAttribute('aria-label', `${lbl} 이미지 확대 보기`);
    if (count) count.textContent = `${cur + 1} / ${list.length}`;
    thumbs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === cur)));
    const tb = thumbs[cur];
    if (tb) tb.parentElement.scrollLeft = tb.offsetLeft - (tb.parentElement.clientWidth - tb.offsetWidth) / 2;
  };
  stage.addEventListener('click', () => zooms[cur]?.click());
  thumbs.forEach((b, k) => b.addEventListener('click', () => show(k)));
  el.addEventListener('keydown', (e) => {
    if (!e.target.closest('.unit-thumbs, .unit-stage')) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (list.length < 2) return;
    e.preventDefault();
    show(cur + (e.key === 'ArrowRight' ? 1 : -1));
    (thumbs[cur] || stage).focus();
  });
  // 좌우로 밀어 넘기기
  let x0 = null;
  stage.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (x0 == null || list.length < 2) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) { e.preventDefault(); show(cur + (dx < 0 ? 1 : -1)); }
  });
}
