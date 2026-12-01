import { getSeriesList, getAllUnits } from '../core/data.js';
import { t, LABELS } from '../core/i18n.js';
import { renderShell, setMeta, esc, unitCard, loading, fetchErrorHint } from '../core/ui.js';

renderShell('units');
setMeta('로봇 도감', '용자 시리즈 로봇 검색 및 필터');
const root = document.getElementById('app');
loading(root);

try {
  const [series, units] = await Promise.all([getSeriesList(), getAllUnits()]);
  const titleOf = Object.fromEntries(series.map((s) => [s.id, t(s.title)]));
  const roles = [...new Set(units.map((u) => u.role).filter(Boolean))];
  const params = new URLSearchParams(location.search);

  const option = (value, text, current) =>
    `<option value="${esc(value)}" ${value === current ? 'selected' : ''}>${esc(text)}</option>`;

  root.innerHTML = `
  <section class="container section page-head">
    <p class="kicker mono">UNIT DATABASE</p>
    <h1>로봇 도감</h1>
    <p class="muted">한국어·일본어·영어 명칭으로 검색하고 작품, 진영, 분류로 좁혀 볼 수 있습니다.</p>
  </section>
  <section class="container section-tight">
    <form class="filter-bar" role="search" aria-label="로봇 검색">
      <label class="field field-search">
        <span class="field-label">검색</span>
        <input type="search" name="q" placeholder="예: 다간, ダ・ガーン, Earth" value="${esc(params.get('q') || '')}" autocomplete="off">
      </label>
      <label class="field">
        <span class="field-label">작품</span>
        <select name="series">
          ${option('', '전체 작품', params.get('series') || '')}
          ${series.map((s) => option(s.id, `${t(s.title)}${s.dataFile ? '' : ' (준비 중)'}`, params.get('series'))).join('')}
        </select>
      </label>
      <label class="field">
        <span class="field-label">진영</span>
        <select name="side">
          ${option('', '전체', params.get('side') || '')}
          ${Object.entries(LABELS.side).map(([k, v]) => option(k, v, params.get('side'))).join('')}
        </select>
      </label>
      <label class="field">
        <span class="field-label">분류</span>
        <select name="role">
          ${option('', '전체', params.get('role') || '')}
          ${roles.map((r) => option(r, LABELS.role[r] || r, params.get('role'))).join('')}
        </select>
      </label>
      <label class="field">
        <span class="field-label">검증 상태</span>
        <select name="verification">
          ${option('', '전체', params.get('verification') || '')}
          ${Object.entries(LABELS.verification).map(([k, v]) => option(k, v, params.get('verification'))).join('')}
        </select>
      </label>
      <label class="field field-check">
        <input type="checkbox" name="combo" value="1" ${params.get('combo') ? 'checked' : ''}>
        <span>합체 형태만</span>
      </label>
      <button type="reset" class="btn btn-ghost">초기화</button>
    </form>
    <p class="result-count mono" aria-live="polite"></p>
    <div class="unit-grid" id="results"></div>
  </section>`;

  const form = root.querySelector('form');
  const results = root.querySelector('#results');
  const count = root.querySelector('.result-count');

  const norm = (s) => String(s || '').toLowerCase().replace(/[\s・·\-]/g, '');

  function apply() {
    const fd = new FormData(form);
    const q = norm(fd.get('q'));
    const f = {
      series: fd.get('series'),
      side: fd.get('side'),
      role: fd.get('role'),
      verification: fd.get('verification'),
      combo: fd.get('combo')
    };
    const list = units.filter((u) => {
      if (f.series && u.series !== f.series) return false;
      if (f.side && u.side !== f.side) return false;
      if (f.role && u.role !== f.role) return false;
      if (f.verification && u.verification !== f.verification) return false;
      if (f.combo && !u.isCombination) return false;
      if (q) {
        const hay = [u.id, ...Object.values(u.name || {}), ...(u.weapons || []).flatMap((w) => Object.values(w.name || {}))]
          .map(norm)
          .join('|');
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    count.textContent = `${list.length} UNITS`;
    results.innerHTML = list.length
      ? list.map((u) => unitCard(u, titleOf[u.series])).join('')
      : `<div class="empty-state"><p>조건에 맞는 기체가 없습니다.</p>${
          f.series && !series.find((s) => s.id === f.series)?.dataFile
            ? '<p class="muted">선택한 작품은 아직 데이터가 등록되지 않았습니다.</p>'
            : ''
        }</div>`;

    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: fd.get('q'), ...f })) if (v) p.set(k, v);
    history.replaceState(null, '', `${location.pathname}${p.toString() ? `?${p}` : ''}`);
  }

  form.addEventListener('input', apply);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', (e) => {
    e.preventDefault();
    form.querySelectorAll('input, select').forEach((el) => {
      if (el.type === 'checkbox') el.checked = false;
      else el.value = '';
    });
    apply();
  });
  apply();
} catch (e) {
  fetchErrorHint(root, e);
}
