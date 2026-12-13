import { getSeriesList, getAllUnits, loadJSON, getFranchises } from '../core/data.js';
import { logoImg, hasLogo } from '../core/logo.js';
import { t, LABELS } from '../core/i18n.js';
import { renderShell, setMeta, esc, tx, unitCard, badgeBasis, badgeVerif, verifLegend, loading, fetchErrorHint } from '../core/ui.js';

renderShell('home');
setMeta(null);
const root = document.getElementById('app');
loading(root);

const FEATURED_GUIDES = ['da-garn-transform', 'great-da-garn-gx-structure', 'great-might-gaine-structure', 'fire-j-decker-structure', 'great-goldran-structure', 'super-fire-dagwon-structure', 'gaogaigar-structure', 'god-max-structure', 'guardion-structure', 'demo-frame'];
// 작품별 대표 기체 (각 작품의 최종 합체 등)
const FEATURED_UNITS = ['great-exkaiser', 'great-fighbird', 'great-da-garn-gx', 'great-might-gaine', 'fire-j-decker', 'great-goldran', 'super-fire-dagwon', 'gaogaigar', 'genesic-gaogaigar'];

try {
  const [series, units, guides, franchises] = await Promise.all([
    getSeriesList(),
    getAllUnits(),
    Promise.all(FEATURED_GUIDES.map((id) => loadJSON(`data/guides/${id}.json`).catch(() => null))).then((l) => l.filter(Boolean)),
    getFranchises()
  ]);
  const brave = franchises.find((f) => f.id === 'brave');
  const active = series.filter((s) => s.dataFile);
  const details = await Promise.all(active.map((s) => loadJSON(s.dataFile)));
  const guideTotal = new Set(details.flatMap((d) => d.guides || [])).size;
  const titleOf = Object.fromEntries(series.map((s) => [s.id, t(s.title)]));
  const featuredUnits = FEATURED_UNITS.map((id) => units.find((u) => u.id === id)).filter(Boolean);

  root.innerHTML = `
  <section class="hero">
    <div class="hero-grid" aria-hidden="true"></div>
    <div class="container hero-inner">
      <div class="hero-copy">
        ${logoImg(brave, { cls: 'hero-logo', credit: true, eager: true })}
        <p class="kicker mono">MECHANICAL ENCYCLOPEDIA · BRAVE SERIES</p>
        <h1>로봇의 <em>구조</em>를 읽는<br>용자 메카닉스 백과</h1>
        <p class="lead">용자 시리즈 로봇의 설정·제원·무장, 그리고 변형과 합체의 기계적 구조를 단계별로 해설합니다.
          모든 정보에는 근거와 검증 상태를 함께 표시합니다.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="series.html">작품별 도감 보기</a>
          <a class="btn" href="units.html">로봇 도감 검색</a>
        </div>
      </div>
      <dl class="hero-stats mono">
        <div><dt>SERIES</dt><dd>${series.length}</dd></div>
        <div><dt>ACTIVE</dt><dd>${active.length}</dd></div>
        <div><dt>UNITS</dt><dd>${units.length}</dd></div>
        <div><dt>GUIDES</dt><dd>${guideTotal}</dd></div>
      </dl>
    </div>
  </section>

  <section class="container section">
    <header class="section-head">
      <p class="kicker mono">01 · SERIES INDEX</p>
      <h2>수록 작품</h2>
      <p class="muted">TV 시리즈 8개 작품과 OVA 「용자왕 가오가이가 FINAL」.</p>
    </header>
    <div class="series-grid">
      ${series
        .map(
          (s) => `
        <a class="card series-card ${s.dataFile ? '' : 'is-planned'}${hasLogo(s) ? ' has-logo' : ''}" href="series.html?id=${encodeURIComponent(s.id)}">
          <span class="series-no mono">${String(s.order).padStart(2, '0')}</span>
          <span class="series-year mono">${esc(s.year)}</span>
          ${logoImg(s, { cls: 'series-card-logo', decorative: true })}
          <strong class="series-title">${tx(s.title)}</strong>
          <span class="series-ja">${esc(s.title.ja)}</span>
          <span class="series-state">${s.dataFile ? '<span class="tag tag-live">도감 공개</span>' + badgeVerif('checking', s.id) : '<span class="tag tag-muted">준비 중</span>'}</span>
        </a>`
        )
        .join('')}
    </div>
  </section>

  <section class="container section">
    <header class="section-head">
      <p class="kicker mono">02 · FEATURED UNITS</p>
      <h2>작품별 대표 기체</h2>
    </header>
    <div class="unit-grid">${featuredUnits.map((u) => unitCard(u, titleOf[u.series])).join('')}</div>
    <p class="section-more"><a href="units.html">전체 기체 보기 →</a></p>
  </section>

  <section class="container section">
    <header class="section-head">
      <p class="kicker mono">03 · TRANSFORM / COMBINE GUIDES</p>
      <h2>변형·합체 가이드</h2>
    </header>
    <div class="guide-grid">
      ${guides
        .map(
          (g) => `
        <a class="card guide-card" href="guide.html?id=${encodeURIComponent(g.id)}">
          <span class="tag ${g.demo ? 'tag-muted' : 'tag-combo'}">${g.demo ? '뷰어 시연' : esc(LABELS.guideKind[g.kind] || g.kind)}</span>
          <strong>${tx(g.title)}</strong>
          <p class="muted">${tx(g.summary)}</p>
          <span class="mono small">${g.steps.length} STEPS</span>
        </a>`
        )
        .join('')}
    </div>
  </section>

  <section class="container section">
    <header class="section-head">
      <p class="kicker mono">04 · DATA POLICY</p>
      <h2>정보 표기 기준</h2>
      <p class="muted">공식 설정·애니메이션 분석·2차 자료·자체 추정을 구분해 표시합니다.</p>
    </header>
    <div class="legend-grid">
      ${Object.keys(LABELS.basis)
        .map((b) => `<div class="legend-item">${badgeBasis(b)}<p>${esc(LABELS.basisDesc[b])}</p></div>`)
        .join('')}
      ${verifLegend()}
    </div>
  </section>`;
} catch (e) {
  fetchErrorHint(root, e);
}
