// 통합 검색 (2026-12-15 디자인 리뉴얼): 작품 · 로봇 · 등장인물을 한 번에 찾습니다.
// 헤더의 검색 버튼(또는 「/」·Ctrl+K)을 누를 때 처음 불러옵니다. 데이터는 data.js 의 공용 로더(게시본 → 정적 JSON)를 그대로 씁니다.
import { getSeriesList, getAllUnits, getAllCharacters } from './data.js';
import { t, label } from './i18n.js';
import { esc } from './ui.js';
import { isUsable } from './media.js';
import { accentStyle } from './seriestheme.js';

const norm = (s) => String(s || '').toLowerCase().replace(/[\s・·\-_.!?,'"「」『』()]/g, '');
const vals = (o) => (o && typeof o === 'object' ? Object.values(o).filter((v) => typeof v === 'string') : []);

let index = null;
async function buildIndex() {
  const [series, units, chars] = await Promise.all([getSeriesList(), getAllUnits(), getAllCharacters()]);
  const titleOf = Object.fromEntries(series.map((s) => [s.id, t(s.title)]));
  const entry = (kind, x, extra) => ({
    kind,
    id: x.id,
    series: x.series || x.id,
    name: t(x.name || x.title),
    sub: [x.name?.ja || x.title?.ja, kind === 'series' ? x.title?.en : titleOf[x.series]].filter(Boolean).join(' · '),
    hay: [x.id, ...vals(x.name), ...vals(x.title), ...vals(x.nameUser), ...Object.values(x.dubNames || {}).flatMap(vals)].map(norm),
    ...extra
  });
  index = [
    ...series.map((s) => entry('series', s, { href: `series.html?id=${encodeURIComponent(s.id)}`, img: isUsable(s.keyVisual) ? s.keyVisual.src : '', tag: s.year ? String(s.year) : '작품' })),
    ...units.map((u) => entry('unit', u, { href: `unit.html?id=${encodeURIComponent(u.id)}`, img: isUsable(u.images?.main) ? u.images.main.src : '', tag: label('side', u.side) || '로봇', side: u.side })),
    ...chars.map((c) => entry('character', c, { href: `series.html?id=${encodeURIComponent(c.series)}#char-${encodeURIComponent(c.id)}`, img: isUsable(c.image) ? c.image.src : '', tag: c.side === 'enemy' ? '악당' : '인물', side: c.side }))
  ];
  return index;
}

// 점수: 이름이 검색어로 시작 3 · 어느 이름에 포함 2 · ID 포함 1
function score(e, q) {
  let best = 0;
  e.hay.forEach((h, i) => {
    if (!h) return;
    if (h.startsWith(q)) best = Math.max(best, i === 0 ? 2 : 3);
    else if (h.includes(q)) best = Math.max(best, i === 0 ? 1 : 2);
  });
  return best;
}

const GROUPS = [
  ['series', '작품', 9],
  ['unit', '로봇', 12],
  ['character', '등장인물', 8]
];

function item(e) {
  return `<li><a class="sr-item" href="${esc(e.href)}" style="${accentStyle(e.series)}">
    <span class="sr-thumb${e.kind === 'series' ? ' is-poster' : ''}">${e.img ? `<img src="${esc(e.img)}" alt="" loading="lazy" decoding="async">` : `<span aria-hidden="true">${esc((e.name || '?').slice(0, 1))}</span>`}</span>
    <span class="sr-text"><strong>${esc(e.name)}</strong><small>${esc(e.sub)}</small></span>
    <span class="sr-tag${e.side === 'enemy' ? ' is-enemy' : ''}">${esc(e.tag)}</span>
  </a></li>`;
}

function render(box, raw) {
  const q = norm(raw);
  if (!q) {
    box.innerHTML = `<p class="sr-hint">작품 이름, 로봇 이름(한국어·일본어·영어·더빙판), 등장인물 이름으로 찾을 수 있습니다.</p>`;
    return;
  }
  const hits = index
    .map((e) => ({ e, s: score(e, q) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  if (!hits.length) {
    box.innerHTML = `<p class="sr-hint">「${esc(raw)}」에 맞는 결과가 없습니다.</p>`;
    return;
  }
  const unitTotal = hits.filter((x) => x.e.kind === 'unit').length;
  box.innerHTML = GROUPS.map(([kind, name, max]) => {
    const list = hits.filter((x) => x.e.kind === kind);
    if (!list.length) return '';
    return `<section class="sr-group" aria-label="${name}">
      <h3 class="sr-group-title">${name} <span>${list.length}</span></h3>
      <ul class="sr-list">${list.slice(0, max).map((x) => item(x.e)).join('')}</ul>
    </section>`;
  }).join('') + (unitTotal ? `<p class="sr-more"><a href="units.html?q=${encodeURIComponent(raw)}">로봇 도감에서 「${esc(raw)}」 결과 ${unitTotal}기 모두 보기 →</a></p>` : '');
}

let dialog;
export async function openSearch(initial = '') {
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.className = 'search-dialog';
    dialog.setAttribute('aria-label', '통합 검색');
    dialog.innerHTML = `
      <form class="search-bar" role="search" method="dialog">
        <svg class="search-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <label class="sr-only" for="site-search-input">작품 · 로봇 · 등장인물 검색</label>
        <input id="site-search-input" type="search" name="q" placeholder="작품 · 로봇 · 등장인물 검색" autocomplete="off" spellcheck="false">
        <button type="button" class="search-close" aria-label="검색 닫기">ESC</button>
      </form>
      <div class="search-results" aria-live="polite"><p class="sr-hint">불러오는 중…</p></div>`;
    document.body.appendChild(dialog);
    const input = dialog.querySelector('input');
    const box = dialog.querySelector('.search-results');
    dialog.querySelector('.search-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    dialog.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const first = box.querySelector('.sr-item');
      if (first) location.href = first.href;
    });
    let timer;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => index && render(box, input.value), 80);
    });
    // ↑↓ 로 결과 사이를 이동
    dialog.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const items = [input, ...box.querySelectorAll('.sr-item')];
      const i = items.indexOf(document.activeElement);
      const next = items[Math.min(items.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1)))];
      if (next) { e.preventDefault(); next.focus(); }
    });
    try {
      await buildIndex();
      render(box, input.value);
    } catch (err) {
      box.innerHTML = `<p class="sr-hint">검색 데이터를 불러오지 못했습니다. (${esc(err?.message)})</p>`;
    }
  }
  const input = dialog.querySelector('input');
  if (initial) input.value = initial;
  if (!dialog.open) dialog.showModal();
  input.focus();
  input.select();
  if (index) render(dialog.querySelector('.search-results'), input.value);
}
