// 이미지 슬롯 · 갤러리 · 확대 보기(라이트박스)
// 사용 권한이 확인된 이미지(license 값이 ALLOWED_LICENSES에 포함)만 표시하고,
// 나머지는 블루프린트 스타일의 임시 이미지와 출처 링크로 대체합니다.
// 이미지 파일은 assets/images/<작품ID>/*.webp, 메타데이터는 data/images/<작품ID>.json 에 있습니다.
import { t } from './i18n.js';
import { esc } from './ui.js';

// 이 사이트는 비영리 개인 취미 사이트이므로 CC 비영리(NC) 조건도 허용합니다. 변경금지(ND)는 쓰지 않습니다.
export const ALLOWED_LICENSES = ['self_made', 'licensed', 'permission_granted', 'public_domain', 'cc0', 'cc-by', 'cc-by-sa', 'cc-by-nc', 'cc-by-nc-sa'];

export const LICENSE_LABEL = {
  self_made: '자체 제작',
  licensed: '이용 허락',
  permission_granted: '권리자 허가',
  public_domain: '퍼블릭 도메인',
  cc0: 'CC0',
  'cc-by': 'CC BY',
  'cc-by-sa': 'CC BY-SA',
  'cc-by-nc': 'CC BY-NC',
  'cc-by-nc-sa': 'CC BY-NC-SA',
  pending: '권한 확인 중',
  not_cleared: '권리 미확인'
};

// 원작 애니메이션 기준: 작중 장면·공식 애니메이션 설정화·공식 아트만 허용합니다.
// 완구(DX·SMP·프라모델)·피규어 사진, 팬아트, AI 생성, 게임 화면은 등록하지 않습니다.
export const ANIME_SUBJECTS = ['anime_scene', 'anime_settei', 'official_art'];
export const SUBJECT_LABEL = { anime_scene: '애니메이션 장면', anime_settei: '공식 설정화', official_art: '공식 애니메이션 아트' };
// 사용자 지정 게시(2026-12-03): 권리 미확인이지만 사이트 운영자(사용자)가 직접 게시하기로 정한 원작 이미지.
// license 는 사실대로(not_cleared 등) 두고 rights: 'user_designated' 로 구분하며, 화면에 「권리 미확인 · 사용자 지정 게시」를 표시합니다.
export const isUserDesignated = (img) => img?.rights === 'user_designated';
export const isUsable = (img) => !!(img && img.src && ANIME_SUBJECTS.includes(img.subject) && (ALLOWED_LICENSES.includes(img.license) || isUserDesignated(img)));

export function licenseText(img) {
  if (!img) return '';
  const lic = `${LICENSE_LABEL[img.license] || img.license}${img.licenseVersion ? ` ${img.licenseVersion}` : ''}`;
  return [img.author ? `© ${img.author}` : '', lic, isUserDesignated(img) ? '사용자 지정 게시' : '', img.sourceName].filter(Boolean).join(' · ');
}

function placeholderSvg(label, status) {
  return `
  <svg class="ph-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="400" height="300" class="ph-bg"/>
    <path d="M0 0 L400 300 M400 0 L0 300" class="ph-x"/>
    <rect x="12" y="12" width="376" height="276" rx="6" class="ph-frame"/>
    <path d="M12 40 H40 M12 260 H40 M360 40 H388 M360 260 H388" class="ph-tick"/>
    <circle cx="200" cy="140" r="36" class="ph-ring"/>
    <path d="M182 152 l12 -16 l10 12 l8 -8 l14 12 z" class="ph-glyph"/>
    <circle cx="210" cy="128" r="5" class="ph-glyph"/>
  </svg>
  <span class="ph-label">${esc(label)}</span>
  <span class="ph-status mono">${esc(status)}</span>`;
}

/**
 * @param {object|null} img  data/images/*.json 항목 { src, alt, caption, license, author, sourceUrl, ... }
 * @param {object} opt       { label, ratio, size, gallery: 같은 그룹끼리 이전/다음 이동, ref: { url, label } 임시 이미지일 때 보여 줄 출처 링크 }
 */
export function imageSlot(img, { label = '', ratio = '4 / 3', size = '', gallery = '', ref = null } = {}) {
  if (isUsable(img)) {
    const alt = t(img.alt) || label;
    const credit = licenseText(img);
    const cap = t(img.caption) || label;
    return `
    <figure class="img-slot has-img ${size}" style="--ratio:${ratio}">
      <button type="button" class="zoomable" data-zoom="${esc(img.src)}" ${gallery ? `data-gallery="${esc(gallery)}"` : ''}
        data-caption="${esc(cap)}" data-credit="${esc(credit)}" data-source="${esc(img.sourceUrl || '')}" aria-label="${esc(cap)} 이미지 확대">
        <img src="${esc(img.src)}" alt="${esc(alt)}" loading="lazy" decoding="async" ${img.width ? `width="${img.width}" height="${img.height}"` : ''}>
      </button>
      <figcaption><span>${esc(label || cap)}</span>${credit ? `<small>${img.sourceUrl ? `<a href="${esc(img.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(credit)}</a>` : esc(credit)}</small>` : ''}</figcaption>
    </figure>`;
  }
  const status = img && img.src ? '사용 권한 확인 중' : '미등록';
  const refUrl = ref?.url || img?.sourceUrl;
  return `
  <figure class="img-slot is-pending ${size}" style="--ratio:${ratio}">
    <div class="ph" role="img" aria-label="${esc(label)}: ${status} (임시 이미지)">${placeholderSvg(label, status)}</div>
    <figcaption><span>${esc(label)}</span><small>${
      refUrl ? `미등록 · <a href="${esc(refUrl)}" target="_blank" rel="noopener noreferrer">${esc(ref?.label || '원작 이미지는 출처에서')} ↗</a>` : '미등록'
    }</small></figcaption>
  </figure>`;
}

/** 여러 장을 한 그룹으로 묶은 갤러리 */
export function galleryGrid(images, { group = 'g', ratio = '4 / 3', empty = '' } = {}) {
  const ok = (images || []).filter(isUsable);
  if (!ok.length) return empty;
  return `<div class="gallery photo-gallery">${ok
    .map((img) => imageSlot(img, { label: t(img.caption) || t(img.alt), ratio, gallery: group }))
    .join('')}</div>`;
}

// ── 라이트박스 ───────────────────────────────────────────
let dialog;
export function setupLightbox() {
  if (dialog) return;
  dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', '이미지 확대 보기');
  dialog.innerHTML = `
    <form method="dialog" class="lb-bar">
      <span class="lb-count mono" aria-live="polite"></span>
      <span class="lb-caption"></span>
      <button type="button" class="tool lb-zoom" aria-pressed="false">확대</button>
      <button class="tool" aria-label="닫기">✕</button>
    </form>
    <div class="lb-body">
      <button type="button" class="lb-nav lb-prev" aria-label="이전 이미지">‹</button>
      <img alt="">
      <p class="lb-error" hidden role="alert">이미지를 불러오지 못했습니다.</p>
      <button type="button" class="lb-nav lb-next" aria-label="다음 이미지">›</button>
    </div>
    <p class="lb-credit small"></p>`;
  document.body.appendChild(dialog);
  const img = dialog.querySelector('img');
  const body = dialog.querySelector('.lb-body');
  const zoomBtn = dialog.querySelector('.lb-zoom');
  const prev = dialog.querySelector('.lb-prev');
  const next = dialog.querySelector('.lb-next');
  const err = dialog.querySelector('.lb-error');
  let items = [];
  let idx = 0;

  const setZoom = (on) => {
    body.classList.toggle('zoomed', on);
    zoomBtn.setAttribute('aria-pressed', String(on));
  };
  const show = (i) => {
    idx = (i + items.length) % items.length;
    const b = items[idx];
    err.hidden = true;
    img.hidden = false;
    img.src = b.dataset.zoom;
    img.alt = b.querySelector('img')?.alt || '';
    dialog.querySelector('.lb-caption').textContent = b.dataset.caption || '';
    const cr = dialog.querySelector('.lb-credit');
    cr.innerHTML = b.dataset.credit
      ? `${esc(b.dataset.credit)}${b.dataset.source ? ` · <a href="${esc(b.dataset.source)}" target="_blank" rel="noopener noreferrer">원본 ↗</a>` : ''}`
      : '';
    const many = items.length > 1;
    prev.hidden = next.hidden = !many;
    dialog.querySelector('.lb-count').textContent = many ? `${idx + 1} / ${items.length}` : '';
    setZoom(false);
  };

  img.addEventListener('error', () => {
    img.hidden = true;
    err.hidden = false;
  });
  zoomBtn.addEventListener('click', () => setZoom(!body.classList.contains('zoomed')));
  img.addEventListener('click', () => setZoom(!body.classList.contains('zoomed')));
  prev.addEventListener('click', () => show(idx - 1));
  next.addEventListener('click', () => show(idx + 1));
  dialog.addEventListener('keydown', (e) => {
    if (items.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
  });
  // 모바일 스와이프
  let x0 = null;
  body.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  body.addEventListener('touchend', (e) => {
    if (x0 == null || items.length < 2 || body.classList.contains('zoomed')) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-zoom]');
    if (!b || b.closest('.is-broken')) return;
    const g = b.dataset.gallery;
    items = g ? [...document.querySelectorAll(`[data-zoom][data-gallery="${CSS.escape(g)}"]`)].filter((x) => !x.closest('.is-broken')) : [b];
    show(Math.max(0, items.indexOf(b)));
    dialog.showModal();
  });

  // 페이지 안 이미지 로드 실패 → 임시 이미지 안내로 전환
  document.addEventListener(
    'error',
    (e) => {
      const el = e.target;
      if (el?.tagName !== 'IMG') return;
      const fig = el.closest('.img-slot.has-img');
      if (!fig || fig.classList.contains('is-broken')) return;
      fig.classList.add('is-broken');
      const btn = el.closest('.zoomable');
      const ph = document.createElement('div');
      ph.className = 'ph';
      ph.setAttribute('role', 'img');
      ph.setAttribute('aria-label', '이미지를 불러오지 못했습니다');
      ph.innerHTML = placeholderSvg(fig.querySelector('figcaption span')?.textContent || '', '이미지 로드 실패');
      (btn || el).replaceWith(ph);
    },
    true
  );
}
