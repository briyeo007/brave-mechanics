// 공용 UI 조각: 헤더/푸터, 배지, 카드, 출처 목록 등
import { t, label, LABELS } from './i18n.js';
import { isUsable, isUserDesignated, LICENSE_LABEL } from './media.js';
import { isSeriesComplete } from './status.js';

export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 다국어 값을 꺼내 HTML 이스케이프까지 처리 */
export const tx = (v) => esc(t(v));

const NAV = [
  { id: 'home', href: './', label: '홈' },
  { id: 'series', href: 'series.html', label: '작품' },
  { id: 'units', href: 'units.html', label: '로봇 도감' },
  { id: 'sources', href: 'sources.html', label: '출처·자료 기준' }
];

const LOGO = `
<svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true">
  <rect x="1.5" y="1.5" width="37" height="37" rx="6" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".5"/>
  <path d="M20 6 L33 13 V27 L20 34 L7 27 V13 Z" fill="none" stroke="currentColor" stroke-width="2"/>
  <path d="M20 12 L27 16 V24 L20 28 L13 24 V16 Z" fill="currentColor" opacity=".25"/>
  <path d="M20 6 V34 M7 13 L33 27 M33 13 L7 27" stroke="currentColor" stroke-width=".8" opacity=".5"/>
</svg>`;

export function renderShell(active) {
  const header = document.getElementById('site-header');
  if (header) {
    header.innerHTML = `
      <a class="skip-link" href="#app">본문으로 건너뛰기</a>
      <div class="container header-inner">
        <a class="brand" href="./" aria-label="BRAVE MECHANICS 홈">
          ${LOGO}
          <span class="brand-text">
            <strong>BRAVE MECHANICS</strong>
            <small>용자 메카닉스 백과</small>
          </span>
        </a>
        <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="메뉴 열기">
          <span></span><span></span><span></span>
        </button>
        <nav id="site-nav" class="site-nav" aria-label="주 메뉴">
          ${NAV.map(
            (n) =>
              `<a href="${n.href}" ${n.id === active ? 'aria-current="page"' : ''}>${n.label}</a>`
          ).join('')}
        </nav>
      </div>`;
    const btn = header.querySelector('.nav-toggle');
    const nav = header.querySelector('.site-nav');
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      btn.setAttribute('aria-label', open ? '메뉴 열기' : '메뉴 닫기');
      nav.classList.toggle('open', !open);
    });
  }
  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML = `
      <div class="container footer-inner">
        <div>
          <strong class="mono">BRAVE MECHANICS</strong>
          <p>개인 취미로 운영하는 비공식 팬 백과입니다. 작품과 캐릭터의 권리는 각 권리자에게 있습니다.</p>
        </div>
        <div class="footer-meta">
          <p>확인되지 않은 정보는 <span class="tag tag-muted">미등록</span> 또는 <span class="tag tag-muted">미확인</span>으로 표시합니다.</p>
          <p><a href="sources.html">출처 및 자료 기준 보기 →</a></p>
        </div>
      </div>`;
  }
}

export function setMeta(title, description) {
  document.title = title ? `${title} | BRAVE MECHANICS` : 'BRAVE MECHANICS — 용자 메카닉스 백과';
  if (description) {
    let m = document.querySelector('meta[name="description"]');
    if (!m) {
      m = document.createElement('meta');
      m.name = 'description';
      document.head.appendChild(m);
    }
    m.content = description;
  }
}

export function badgeBasis(b) {
  if (!b) return '';
  return `<span class="badge badge-b-${esc(b)}" title="${esc(LABELS.basisDesc[b] || '')}">${esc(label('basis', b))}</span>`;
}

// checking 은 작품의 이미지 등록 상태에 따라 「수록 완료」/「확인중」(js/core/status.js).
// series: 작품 ID(생략하면 지금 페이지의 작품). 'complete' / 'pending' 을 직접 줄 수도 있습니다(안내 범례).
const checkingDone = (series) => (series === 'complete' ? true : series === 'pending' ? false : isSeriesComplete(series || undefined));
export function verifLabel(v, series) {
  if (v === 'checking' && !checkingDone(series)) return LABELS.verificationPending;
  return label('verification', v);
}
export function badgeVerif(v, series) {
  if (!v) return '';
  const pending = v === 'checking' && !checkingDone(series);
  const cls = pending ? 'pending' : v;
  const desc = pending ? LABELS.verificationPendingDesc : LABELS.verificationDesc[v] || '';
  return `<span class="badge badge-v-${esc(cls)}" title="${esc(desc)}">${esc(verifLabel(v, series))}</span>`;
}

// 안내 범례: 수록 완료 · 확인중 · 확인됨 · 이견 있음
export const verifLegend = () =>
  [
    [badgeVerif('checking', 'complete'), LABELS.verificationDesc.checking],
    [badgeVerif('checking', 'pending'), LABELS.verificationPendingDesc],
    [badgeVerif('verified'), LABELS.verificationDesc.verified],
    [badgeVerif('disputed'), LABELS.verificationDesc.disputed]
  ]
    .map(([b, d]) => `<div class="legend-item">${b}<p>${esc(d)}</p></div>`)
    .join('');

export const evidence = (o) =>
  o ? `<span class="evidence">${badgeBasis(o.basis)}${badgeVerif(o.verification)}</span>` : '';

export const sideTag = (side) =>
  side ? `<span class="tag tag-side-${esc(side)}">${esc(label('side', side))}</span>` : '';

export const roleTag = (role) => (role ? `<span class="tag">${esc(label('role', role))}</span>` : '');

export const unregistered = (text = '미등록') => `<span class="unreg">${esc(text)}</span>`;

/** 이미지 대신 쓰는 블루프린트 엠블럼 (자체 제작 SVG) */
export function emblem(unit, size = 'md') {
  const en = t(unit.name && unit.name.en ? { en: unit.name.en } : unit.name) || unit.id;
  const initials = en
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();
  const color = unit.side === 'enemy' ? 'var(--enemy)' : 'var(--cyan)';
  return `
  <svg class="emblem emblem-${size}" viewBox="0 0 200 140" role="img" aria-label="${esc(t(unit.name))} 엠블럼 (이미지 미등록)">
    <defs>
      <pattern id="eg-${esc(unit.id)}" width="10" height="10" patternUnits="userSpaceOnUse">
        <path d="M10 0 H0 V10" fill="none" stroke="currentColor" stroke-width=".4" opacity=".25"/>
      </pattern>
    </defs>
    <rect width="200" height="140" fill="url(#eg-${esc(unit.id)})"/>
    <circle cx="100" cy="70" r="44" fill="none" stroke="${color}" stroke-width="1.2" opacity=".55"/>
    <circle cx="100" cy="70" r="34" fill="none" stroke="${color}" stroke-width=".6" stroke-dasharray="3 4" opacity=".6"/>
    <path d="M100 18 V30 M100 110 V122 M48 70 H60 M140 70 H152" stroke="${color}" stroke-width="1" opacity=".6"/>
    <text x="100" y="78" text-anchor="middle" class="emblem-text" fill="${color}">${esc(initials)}</text>
    <text x="8" y="132" class="emblem-code">${esc(unit.id.toUpperCase())}</text>
    <text x="192" y="14" text-anchor="end" class="emblem-code">NO IMAGE</text>
  </svg>`;
}

/**
 * 로봇 카드
 * @param {object} unit
 * @param {string} seriesTitle
 * @param {object} [info] { types: 유형 이름[], team, family, members: 구성원 수 }  (lineage.js 로 계산)
 */
export function unitCard(unit, seriesTitle, info = null) {
  const types = info?.types || [];
  return `
  <article class="card unit-card${info?.combo ? ' is-combo' : ''}">
    <a href="unit.html?id=${encodeURIComponent(unit.id)}" class="card-link">
      <div class="card-visual">${
        isUsable(unit.images?.main)
          ? `<img class="card-photo" src="${esc(unit.images.main.src)}" alt="${esc(t(unit.name))}" loading="lazy" decoding="async"><span class="card-photo-credit">${esc(isUserDesignated(unit.images.main) ? '권리 미확인' : LICENSE_LABEL[unit.images.main.license] || unit.images.main.license || '')}</span>`
          : emblem(unit)
      }</div>
      <div class="card-body">
        <div class="card-tags">${sideTag(unit.side)}${
          info ? types.map((x) => `<span class="tag tag-type">${esc(x)}</span>`).join('') : `${roleTag(unit.role)}${unit.isCombination && unit.role !== 'combination' ? '<span class="tag tag-combo">합체</span>' : ''}`
        }</div>
        <h3 class="card-title">${tx(unit.name)}</h3>
        <p class="card-sub">${esc(unit.name?.ja || '')}${unit.name?.en ? ` · ${esc(unit.name.en)}` : ''}</p>
        ${info && (info.team || info.family) ? `<p class="card-team">${[info.team, info.family].filter(Boolean).map(esc).join(' · ')}</p>` : ''}
        ${seriesTitle ? `<p class="card-series">${esc(seriesTitle)}</p>` : ''}
        <div class="card-foot">${info?.members ? `<span class="tag tag-count mono">구성원 ${info.members}</span>` : ''}${badgeVerif(unit.verification, unit.series)}</div>
      </div>
    </a>
  </article>`;
}

export function specTable(specs) {
  if (!specs || !specs.length) return `<p class="muted">제원 ${unregistered()}</p>`;
  return `
  <table class="spec-table">
    <tbody>
      ${specs
        .map(
          (s) => `
        <tr>
          <th scope="row">${tx(s.label) || esc(s.key)}</th>
          <td class="mono">${s.value == null ? unregistered() : `${esc(typeof s.value === "number" ? s.value.toLocaleString("ko-KR") : s.value)}<span class="uom">${esc(s.uom || '')}</span>`}</td>
          <td class="spec-ev">${s.basis || s.verification ? evidence(s) : ''}</td>
        </tr>`
        )
        .join('')}
    </tbody>
  </table>`;
}

/** 출처 참조 목록: refs = [{ id, locator }] */
export function sourceRefs(refs, sourcesMap) {
  if (!refs || !refs.length) return `<p class="muted">연결된 출처 ${unregistered('없음')}</p>`;
  return `<ol class="ref-list">
    ${refs
      .map((r) => {
        const s = sourcesMap.get(r.id);
        if (!s) return `<li>${esc(r.id)} ${unregistered('출처 정보 없음')}</li>`;
        return `<li>
          <span class="ref-title">${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>` : esc(s.title)}</span>
          <span class="ref-meta">${esc(s.publisher || '')}${r.locator ? ` · ${esc(r.locator)}` : ''}${s.accessed ? ` · 열람 ${esc(s.accessed)}` : ''}</span>
          ${s.tier ? `<span class="tag tag-muted">${esc(label('tier', s.tier))}</span>` : ''}
        </li>`;
      })
      .join('')}
  </ol>`;
}

export function errorState(root, msg, back = { href: './', label: '홈으로' }) {
  root.innerHTML = `
    <section class="container section empty-state">
      <p class="mono kicker">ERROR</p>
      <h1>${esc(msg)}</h1>
      <p><a class="btn" href="${back.href}">${esc(back.label)}</a></p>
    </section>`;
}

export function loading(root) {
  root.innerHTML = `<div class="container section"><p class="loading mono">LOADING DATA…</p></div>`;
}

/** file:// 로 열었을 때 fetch가 막히는 경우 안내 */
export function fetchErrorHint(root, err) {
  const isFile = location.protocol === 'file:';
  root.innerHTML = `
    <section class="container section empty-state">
      <p class="mono kicker">DATA LOAD ERROR</p>
      <h1>데이터를 불러오지 못했습니다.</h1>
      <p class="muted">${esc(err && err.message)}</p>
      ${isFile ? '<p>HTML 파일을 직접 열면 브라우저가 JSON 로딩을 막습니다. VS Code Live Server나 로컬 서버(예: <code>npx serve</code>)로 실행해 주세요.</p>' : ''}
    </section>`;
}
