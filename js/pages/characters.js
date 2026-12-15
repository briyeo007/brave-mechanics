// 등장인물 목록 (2026-12-15 디자인 리뉴얼 3차): 작품별로 묶고, 그 안에서 「주인공·아군 측」/「악당」으로 나눕니다.
// 분류 기준은 작품 페이지 등장인물 탭과 같습니다(side 가 enemy 면 악당, 그 밖은 아군 측). 데이터는 바꾸지 않습니다.
import { getSeriesList, getAllUnits, getAllCharacters } from '../core/data.js';
import { t, label } from '../core/i18n.js';
import { renderShell, setMeta, esc, charCard, loading, fetchErrorHint } from '../core/ui.js';
import { accentStyle } from '../core/seriestheme.js';

renderShell('characters');
setMeta('등장인물', '용자 시리즈 작품별 주인공·아군과 악당 등장인물');
const root = document.getElementById('app');
loading(root);

const SIDES = { all: '전체', ally: '주인공 · 아군 측', enemy: '악당' };
const isEnemy = (c) => c.side === 'enemy';

try {
  const [series, units, chars] = await Promise.all([getSeriesList(), getAllUnits(), getAllCharacters()]);
  const unitMap = new Map(units.map((u) => [u.id, u]));
  const titleOf = Object.fromEntries(series.map((s) => [s.id, t(s.title)]));
  const params = new URLSearchParams(location.search);
  const option = (value, text, current) => `<option value="${esc(value)}" ${value === current ? 'selected' : ''}>${esc(text)}</option>`;
  let side = SIDES[params.get('side')] ? params.get('side') : 'all';
  const roles = [...new Set(chars.map((c) => c.role).filter(Boolean))];

  root.innerHTML = `
  <section class="container page-hero">
    <p class="kicker">CHARACTERS</p>
    <h1>등장인물</h1>
    <p class="lead">작품별 주인공·아군 측 인물과 악당을 모았습니다. 카드를 누르면 인물의 기본 정보와 관련 로봇을 볼 수 있습니다.</p>
  </section>
  <section class="container section-tight">
    <form class="filter-bar char-filter" role="search" aria-label="등장인물 검색">
      <label class="field field-search">
        <span class="field-label">검색</span>
        <svg class="search-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input type="search" name="q" placeholder="예: 가이, 카즈키, 성우 이름" value="${esc(params.get('q') || '')}" autocomplete="off">
      </label>
      <label class="field">
        <span class="field-label">작품</span>
        <select name="series">
          ${option('', '전체 작품', params.get('series') || '')}
          ${series.filter((s) => s.dataFile).map((s) => option(s.id, t(s.title), params.get('series'))).join('')}
        </select>
      </label>
      <label class="field">
        <span class="field-label">역할</span>
        <select name="role">
          ${option('', '전체', params.get('role') || '')}
          ${roles.map((r) => option(r, label('role', r), params.get('role'))).join('')}
        </select>
      </label>
      <label class="field field-check">
        <input type="checkbox" name="img" value="1" ${params.get('img') ? 'checked' : ''}>
        <span>이미지 있는 인물만</span>
      </label>
      <button type="reset" class="btn btn-ghost btn-reset">필터 초기화</button>
    </form>
    <div class="type-chips" role="group" aria-label="진영 필터">
      ${Object.entries(SIDES).map(([k, v]) => `<button type="button" class="chip-btn" data-side="${k}" aria-pressed="${k === side}">${esc(v)}</button>`).join('')}
    </div>
    <div class="result-bar"><p class="result-count" aria-live="polite"></p></div>
    <div id="results"></div>
  </section>`;

  const form = root.querySelector('form');
  const results = root.querySelector('#results');
  const count = root.querySelector('.result-count');
  const resetBtn = form.querySelector('.btn-reset');
  const norm = (s) => String(s || '').toLowerCase().replace(/[\s・·\-]/g, '');
  const hayOf = (c) => [
    c.id, ...Object.values(c.name || {}), c.nameUser?.ko,
    ...Object.values(c.dubNames || {}).map((d) => d?.ko),
    ...(c.nameVariants || []).map((v) => v?.ko),
    c.voice, ...Object.values(c.voiceKo || {}), label('role', c.role)
  ].map(norm).join('|');
  const hay = new Map(chars.map((c) => [c.id, hayOf(c)]));

  // 고른 작품에 악당(또는 아군)이 없으면 그 진영 칩을 숨깁니다(빈 분류 숨김 규칙).
  function updateChips() {
    const sid = form.elements.series.value;
    const inSeries = chars.filter((c) => !sid || c.series === sid);
    root.querySelectorAll('[data-side]').forEach((b) => {
      const k = b.dataset.side;
      b.hidden = k !== 'all' && !inSeries.some((c) => (k === 'enemy') === isEnemy(c));
    });
    if (root.querySelector(`[data-side="${side}"]`)?.hidden) setSide('all');
    // 역할 메뉴도 고른 작품에 있는 역할만
    const roleSel = form.elements.role;
    const keep = roleSel.value;
    const rs = roles.filter((r) => inSeries.some((c) => c.role === r));
    roleSel.innerHTML = option('', '전체', keep) + rs.map((r) => option(r, label('role', r), keep)).join('');
    if (!rs.includes(keep)) roleSel.value = '';
  }
  function setSide(k) {
    side = k;
    root.querySelectorAll('[data-side]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.side === k)));
  }

  const group = (title, list, enemy) => list.length
    ? `<div class="group-head${enemy ? ' is-enemy' : ''}"><h3>${esc(title)}</h3><span class="count">${list.length}명</span></div>
       <div class="char-grid2">${list.map((c) => charCard(c, { units: unitMap, boss: ['leader', 'final_boss'].includes(c.role) })).join('')}</div>`
    : '';

  function apply() {
    const fd = new FormData(form);
    const q = norm(fd.get('q'));
    const f = { series: fd.get('series'), role: fd.get('role'), img: fd.get('img') };
    const list = chars.filter((c) => {
      if (f.series && c.series !== f.series) return false;
      if (f.role && c.role !== f.role) return false;
      if (f.img && !c.image) return false;
      if (side !== 'all' && (side === 'enemy') !== isEnemy(c)) return false;
      return !q || hay.get(c.id).includes(q);
    });
    const active = [fd.get('q'), f.series, f.role, f.img].filter(Boolean).length + (side === 'all' ? 0 : 1);
    count.innerHTML = `검색 결과 <strong>${list.length}</strong>명${active ? ` <span class="muted small">· 전체 ${chars.length}명 중 · 필터 ${active}개 적용</span>` : ''}`;
    resetBtn.disabled = !active;
    if (!list.length) {
      results.innerHTML = '<div class="empty-state"><p>조건에 맞는 등장인물이 없습니다.</p><p><button type="button" class="btn" data-clear>필터 초기화</button></p></div>';
    } else {
      results.innerHTML = series
        .filter((s) => list.some((c) => c.series === s.id))
        .map((s) => {
          const cs = list.filter((c) => c.series === s.id);
          return `<section class="series-block" style="${accentStyle(s.id)}">
            <h2 class="series-block-title"><a href="series.html?id=${encodeURIComponent(s.id)}">${esc(titleOf[s.id])}</a> <span class="count">${cs.length}명</span></h2>
            ${group('주인공 · 아군 측', cs.filter((c) => !isEnemy(c)), false)}
            ${group('악당', cs.filter(isEnemy), true)}
          </section>`;
        })
        .join('');
    }
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: fd.get('q'), ...f, side: side === 'all' ? '' : side })) if (v) p.set(k, v);
    history.replaceState(null, '', `${location.pathname}${p.toString() ? `?${p}` : ''}`);
  }

  form.elements.series.addEventListener('change', updateChips);
  form.addEventListener('input', apply);
  form.addEventListener('change', apply);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', (e) => {
    e.preventDefault();
    form.querySelectorAll('input, select').forEach((el) => { if (el.type === 'checkbox') el.checked = false; else el.value = ''; });
    setSide('all');
    updateChips();
    apply();
  });
  root.querySelectorAll('[data-side]').forEach((b) => b.addEventListener('click', () => { setSide(b.dataset.side); apply(); }));
  results.addEventListener('click', (e) => { if (e.target.closest('[data-clear]')) form.reset(); });
  updateChips();
  apply();
} catch (e) {
  fetchErrorHint(root, e);
}
