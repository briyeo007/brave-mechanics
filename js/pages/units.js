// 로봇 도감: 합체 계열별로 묶어 보여 주고, 유형·진영·작품·팀·계열로 거릅니다.
import { getSeriesList, getAllUnits, getFamiliesMap } from '../core/data.js';
import { t } from '../core/i18n.js';
import { renderShell, setMeta, esc, unitCard, loading, fetchErrorHint } from '../core/ui.js';
import { buildLineage, TYPE_FILTERS } from '../core/lineage.js';

renderShell('units');
setMeta('로봇 도감', '용자 시리즈 로봇을 합체 계열별로 보고, 유형·진영·작품·팀으로 찾기');
const root = document.getElementById('app');
loading(root);

try {
  const [series, units, famMap] = await Promise.all([getSeriesList(), getAllUnits(), getFamiliesMap()]);
  const L = buildLineage(units, famMap);
  const titleOf = Object.fromEntries(series.map((s) => [s.id, t(s.title)]));
  const params = new URLSearchParams(location.search);
  const teamOf = (u) => t(u.group) || '';
  const famList = [...L.families.values()];

  const option = (value, text, current) => `<option value="${esc(value)}" ${value === current ? 'selected' : ''}>${esc(text)}</option>`;
  const curType = TYPE_FILTERS[params.get('type')] ? params.get('type') : 'all';

  root.innerHTML = `
  <section class="container section page-head">
    <p class="kicker mono">UNIT DATABASE</p>
    <h1>로봇 도감</h1>
    <p class="muted">같은 합체 계열의 로봇을 한데 묶어, 구성 로봇 → 기본 합체 → 무장·추가·강화 합체 → 최종 합체 순으로 보여 줍니다. 카드를 누르면 상세 페이지로 이동합니다.</p>
  </section>
  <section class="container section-tight">
    <form class="filter-bar" role="search" aria-label="로봇 검색">
      <label class="field field-search">
        <span class="field-label">검색</span>
        <input type="search" name="q" placeholder="예: 선가드, 그레이트, ダ・ガーン" value="${esc(params.get('q') || '')}" autocomplete="off">
      </label>
      <label class="field">
        <span class="field-label">작품</span>
        <select name="series">
          ${option('', '전체 작품', params.get('series') || '')}
          ${series.filter((s) => s.dataFile).map((s) => option(s.id, t(s.title), params.get('series'))).join('')}
        </select>
      </label>
      <label class="field">
        <span class="field-label">팀·소속</span>
        <select name="team"></select>
      </label>
      <label class="field">
        <span class="field-label">합체 계열</span>
        <select name="family"></select>
      </label>
      <label class="field field-check">
        <input type="checkbox" name="flat" value="1" ${params.get('flat') ? 'checked' : ''}>
        <span>계열로 묶지 않고 보기</span>
      </label>
      <button type="reset" class="btn btn-ghost">초기화</button>
    </form>
    <div class="type-chips" role="group" aria-label="유형 필터">
      ${Object.entries(TYPE_FILTERS).map(([k, f]) => `<button type="button" class="chip-btn" data-type="${k}" aria-pressed="${k === curType}">${esc(f.label)}</button>`).join('')}
    </div>
    <p class="result-count mono" aria-live="polite"></p>
    <div id="results"></div>
  </section>`;

  const form = root.querySelector('form');
  const results = root.querySelector('#results');
  const count = root.querySelector('.result-count');
  const teamSel = form.elements.team;
  const famSel = form.elements.family;
  let type = curType;
  const norm = (s) => String(s || '').toLowerCase().replace(/[\s・·\-]/g, '');

  // 고른 작품에 해당하는 로봇이 하나도 없는 유형 칩(예: 적군 로봇이 없는 작품의 「적군」)은 숨깁니다.
  // 데이터가 생기면 자동으로 다시 보입니다. 숨긴 칩을 고른 상태였다면 「전체」로 돌립니다.
  function updateChips() {
    const sid = form.elements.series.value;
    const inSeries = units.filter((u) => !sid || u.series === sid);
    root.querySelectorAll('[data-type]').forEach((b) => {
      const k = b.dataset.type;
      b.hidden = k !== 'all' && !inSeries.some((u) => TYPE_FILTERS[k].test(u, L));
    });
    if (root.querySelector(`[data-type="${type}"]`)?.hidden) {
      type = 'all';
      root.querySelectorAll('[data-type]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.type === 'all')));
    }
  }

  function fillSelects() {
    updateChips();
    const sid = form.elements.series.value;
    const inSeries = units.filter((u) => !sid || u.series === sid);
    const teams = [...new Set(inSeries.map(teamOf).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ko'));
    const keepTeam = teamSel.value || params.get('team') || '';
    teamSel.innerHTML = option('', '전체', keepTeam) + teams.map((x) => option(x, x, keepTeam)).join('');
    if (!teams.includes(keepTeam)) teamSel.value = '';
    const fams = famList.filter((f) => f.linked && (!sid || f.series === sid));
    const keepFam = famSel.value || params.get('family') || '';
    famSel.innerHTML = option('', '전체', keepFam) + fams.map((f) => option(f.key, sid ? f.name : `${f.name} (${titleOf[f.series]})`, keepFam)).join('');
    if (!fams.some((f) => f.key === keepFam)) famSel.value = '';
  }

  const info = (u) => ({
    types: L.typeLabels(u),
    team: teamOf(u),
    family: L.familyOf(u)?.linked ? L.familyOf(u).name : '',
    members: L.memberCountOf(u),
    combo: L.isCombo(u)
  });
  const card = (u, withSeries) => unitCard(u, withSeries ? titleOf[u.series] : '', info(u));

  function apply() {
    const fd = new FormData(form);
    const q = norm(fd.get('q'));
    const f = { series: fd.get('series'), team: fd.get('team'), family: fd.get('family'), flat: fd.get('flat') };
    const ok = (u) => {
      if (f.series && u.series !== f.series) return false;
      if (f.team && teamOf(u) !== f.team) return false;
      if (f.family && L.familyOf(u)?.key !== f.family) return false;
      if (!TYPE_FILTERS[type].test(u, L)) return false;
      if (q) {
        const hay = [u.id, ...Object.values(u.name || {}), ...Object.values(u.dubNames || {}).map((d) => d.ko), teamOf(u), L.familyOf(u)?.name, ...L.typeLabels(u)].map(norm).join('|');
        if (!hay.includes(q)) return false;
      }
      return true;
    };
    const list = units.filter(ok);
    count.textContent = `${list.length} UNITS`;
    if (!list.length) results.innerHTML = '<div class="empty-state"><p>조건에 맞는 로봇이 없습니다.</p></div>';
    else if (f.flat) results.innerHTML = `<div class="unit-grid">${list.map((u) => card(u, !f.series)).join('')}</div>`;
    else {
      // 작품 → 계열 순서로 묶기. 계열 안 순서는 lineage.js 가 정한 순서(합체 단계 → 유형 → 등록 순서)
      const shown = new Set(list.map((u) => u.id));
      const out = [];
      for (const s of series.filter((x) => x.dataFile && (!f.series || x.id === f.series))) {
        const fams = famList.filter((fm) => fm.series === s.id && fm.units.some((u) => shown.has(u.id)));
        if (!fams.length) continue;
        // 아군 합체 계열 → 적 합체 계열 → 묶이지 않은 로봇(팀별)
        fams.sort((a, b) => (b.linked - a.linked) || ((a.side === 'enemy') - (b.side === 'enemy')) || units.indexOf(a.units[0]) - units.indexOf(b.units[0]));
        out.push(`<section class="series-block"><h2 class="series-block-title">${esc(titleOf[s.id])}</h2>
          ${fams.map((fm) => {
            const us = fm.units.filter((u) => shown.has(u.id));
            const teams = [...new Set(us.map(teamOf).filter(Boolean))];
            return `<section class="family-block${fm.side === 'enemy' ? ' is-enemy' : ''}" aria-label="${esc(fm.name)}">
              <header class="family-head">
                <h3>${esc(fm.name)}</h3>
                <span class="muted small">${teams.map(esc).join(' · ')}${teams.length ? ' · ' : ''}${us.length}기</span>
                ${fm.linked && fm.top ? `<a class="small" href="unit.html?id=${encodeURIComponent(fm.top.id)}#lineage">합체 계보 보기 →</a>` : ''}
              </header>
              <div class="unit-grid">${us.map((u) => card(u, false)).join('')}</div>
            </section>`;
          }).join('')}</section>`);
      }
      results.innerHTML = out.join('');
    }
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: fd.get('q'), ...f, type: type === 'all' ? '' : type })) if (v) p.set(k, v);
    history.replaceState(null, '', `${location.pathname}${p.toString() ? `?${p}` : ''}`);
  }

  form.elements.series.addEventListener('change', fillSelects);
  form.addEventListener('input', apply);
  form.addEventListener('change', apply);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', (e) => {
    e.preventDefault();
    form.querySelectorAll('input, select').forEach((el) => { if (el.type === 'checkbox') el.checked = false; else el.value = ''; });
    type = 'all';
    root.querySelectorAll('[data-type]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.type === 'all')));
    fillSelects();
    apply();
  });
  root.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => {
    type = b.dataset.type;
    root.querySelectorAll('[data-type]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    apply();
  }));
  fillSelects();
  apply();
} catch (e) {
  fetchErrorHint(root, e);
}
