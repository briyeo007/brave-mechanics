import { getSeriesList, getSeries, getAllUnits, loadJSON } from '../core/data.js';
import { t, LABELS } from '../core/i18n.js';
import { renderShell, setMeta, esc, tx, unitCard, badgeBasis, badgeVerif, verifLegend, loading, fetchErrorHint } from '../core/ui.js';
import { isUsable } from '../core/media.js';
import { accentStyle, seriesAccent } from '../core/seriestheme.js';

renderShell('home');
setMeta(null);
const root = document.getElementById('app');
loading(root);

const FEATURED_GUIDES = ['da-garn-transform', 'great-da-garn-gx-structure', 'great-might-gaine-structure', 'fire-j-decker-structure', 'great-goldran-structure', 'super-fire-dagwon-structure', 'gaogaigar-structure', 'god-max-structure', 'guardion-structure', 'demo-frame'];
// 작품별 대표 기체 (각 작품의 최종 합체 등)
const FEATURED_UNITS = ['great-exkaiser', 'great-fighbird', 'great-da-garn-gx', 'great-might-gaine', 'fire-j-decker', 'great-goldran', 'super-fire-dagwon', 'gaogaigar', 'genesic-gaogaigar'];
const HERO_INTERVAL = 7000; // 배너 자동 넘김 간격(ms)

// 대표 방영판의 국내 제목 (예: KBS판 《사자왕 가오가이거》). 없으면 첫 국내판.
function domestic(detail) {
  const list = detail?.overview?.koreanReleases || [];
  const r = list.find((x) => x.version === detail?.overview?.primaryDub) || list[0];
  return r ? { title: t(r.title), label: t(r.label), channel: r.channel || '' } : null;
}

const ICONS = {
  series: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/></svg>',
  units: '<svg viewBox="0 0 24 24"><path d="M12 3 4 7v6c0 4 3.4 7 8 8 4.6-1 8-4 8-8V7z"/><path d="M9 12h6M12 9v6"/></svg>',
  guide: '<svg viewBox="0 0 24 24"><path d="M4 7h7v7H4zM13 10h7v7h-7z"/><path d="M11 10.5h2M7.5 14v3h5.5"/></svg>',
  enemy: '<svg viewBox="0 0 24 24"><path d="m12 3 2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"/></svg>',
  sources: '<svg viewBox="0 0 24 24"><path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h6M14 4v4h5"/></svg>'
};
const ARROW_L = '<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>';
const ARROW_R = '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10-6.5z"/></svg>';

try {
  const [series, units, guides] = await Promise.all([
    getSeriesList(),
    getAllUnits(),
    Promise.all(FEATURED_GUIDES.map((id) => loadJSON(`data/guides/${id}.json`).catch(() => null))).then((l) => l.filter(Boolean))
  ]);
  const active = series.filter((s) => s.dataFile);
  // 작품 상세(로봇·인물 수, 국내판 제목, 대표 이미지). 공용 로더 캐시를 쓰므로 다시 내려받지 않습니다.
  const full = new Map((await Promise.all(active.map((s) => getSeries(s.id)))).filter(Boolean).map((r) => [r.meta.id, r]));
  const details = [...full.values()].map((r) => r.detail).filter(Boolean);
  const guideTotal = new Set(details.flatMap((d) => d.guides || [])).size;
  const charTotal = details.reduce((n, d) => n + (d.characters || []).length, 0);
  const titleOf = Object.fromEntries(series.map((s) => [s.id, t(s.title)]));
  const featuredUnits = FEATURED_UNITS.map((id) => units.find((u) => u.id === id)).filter(Boolean);
  const kv = (s) => (isUsable(full.get(s.id)?.meta.keyVisual) ? full.get(s.id).meta.keyVisual : null);
  const counts = (id) => {
    const d = full.get(id)?.detail;
    const us = d?.units || [];
    return { units: us.length, enemies: us.filter((u) => u.side === 'enemy').length, chars: (d?.characters || []).length };
  };

  const slide = (s, i) => {
    const d = full.get(s.id)?.detail;
    const img = kv(s);
    const dom = domestic(d);
    const c = counts(s.id);
    return `
    <article class="hero-slide${i === 0 ? ' is-active' : ''}" style="${accentStyle(s.id)}" aria-roledescription="slide" aria-label="${i + 1} / ${series.length} · ${esc(t(s.title))}" ${i === 0 ? '' : 'aria-hidden="true" inert'}>
      <div class="hero-bg" aria-hidden="true">${img ? `<img ${i === 0 ? 'src' : 'data-src'}="${esc(img.src)}" alt="" ${i === 0 ? 'fetchpriority="high"' : ''} decoding="async">` : ''}</div>
      <div class="container hero-slide-inner">
        <div class="hero-copy">
          <p class="kicker">BRAVE SERIES ${String(s.order).padStart(2, '0')} · ${esc(s.year)}</p>
          <h2 class="hero-title">${tx(s.title)}</h2>
          <p class="hero-names"><span lang="ja">${esc(s.title.ja)}</span><span lang="en">${esc(s.title.en)}</span></p>
          ${dom ? `<p class="hero-dub"><span class="tag">${esc(dom.label)}</span><span>국내 방영명 <b>《${esc(dom.title)}》</b></span></p>` : ''}
          ${d?.overview?.synopsis ? `<p class="hero-synopsis">${tx(d.overview.synopsis)}</p>` : ''}
          <div class="hero-meta">
            ${s.dataFile ? badgeVerif('checking', s.id) : ''}
            ${c.units ? `<span class="hero-stat"><b>${c.units}</b>기 로봇</span>` : ''}
            ${c.chars ? `<span class="hero-stat"><b>${c.chars}</b>명 등장인물</span>` : ''}
          </div>
          <div class="hero-actions">
            <a class="btn btn-primary" href="series.html?id=${encodeURIComponent(s.id)}">작품 둘러보기 <span class="arrow" aria-hidden="true">→</span></a>
            ${s.dataFile ? `<a class="btn btn-glass" href="units.html?series=${encodeURIComponent(s.id)}">로봇 도감 바로가기</a>` : ''}
          </div>
        </div>
        ${img
          ? `<figure class="hero-poster"><img ${i === 0 ? 'src' : 'data-src'}="${esc(img.src)}" alt="${esc(t(s.title))} 대표 이미지" width="${esc(img.width || 849)}" height="${esc(img.height || 1200)}" decoding="async"><figcaption>${esc([img.author ? `© ${img.author}` : '', img.rights === 'user_designated' ? '권리 미확인 · 사용자 지정 게시' : ''].filter(Boolean).join(' · '))}</figcaption></figure>`
          : `<div class="hero-poster is-empty">대표 이미지 미등록</div>`}
      </div>
    </article>`;
  };

  root.innerHTML = `
  <section class="hero-slider is-playing" aria-roledescription="carousel" aria-label="수록 작품 배너" style="--hero-interval:${HERO_INTERVAL}ms">
    <div class="hero-slides" aria-live="off">${series.map(slide).join('')}</div>
    <div class="hero-controls">
      <div class="container">
        <div class="hero-dots" role="group" aria-label="작품 고르기">
          ${series.map((s, i) => `<button type="button" class="hero-dot" style="--dot-accent:${seriesAccent(s.id)}" aria-label="${esc(t(s.title))}" aria-current="${i === 0}">${tx(s.title)}</button>`).join('')}
        </div>
        <div class="hero-nav">
          <button type="button" data-hero="pause" aria-label="자동 넘김 멈추기">${PAUSE}</button>
          <button type="button" data-hero="prev" aria-label="이전 작품">${ARROW_L}</button>
          <button type="button" data-hero="next" aria-label="다음 작품">${ARROW_R}</button>
        </div>
      </div>
    </div>
  </section>

  <section class="container intro-band">
    <div>
      <p class="kicker">BRAVE MECHANICS · 용자 메카닉스 백과</p>
      <h1>로봇의 <em>구조</em>를 읽는<br>용자 메카닉스 백과</h1>
      <p class="lead">용자 시리즈 로봇의 설정·제원·무장, 그리고 변형과 합체의 기계적 구조를 단계별로 해설합니다.
        모든 정보에는 근거와 검증 상태를 함께 표시합니다.</p>
      <div class="intro-actions">
        <a class="btn btn-primary" href="series.html">작품별 도감 보기 <span class="arrow" aria-hidden="true">→</span></a>
        <a class="btn" href="units.html">로봇 도감 검색</a>
      </div>
    </div>
    <dl class="stat-grid">
      <div><dt>수록 작품</dt><dd>${series.length}<small>작품</small></dd></div>
      <div><dt>로봇</dt><dd>${units.length}<small>기</small></dd></div>
      <div><dt>등장인물</dt><dd>${charTotal}<small>명</small></dd></div>
      <div><dt>변형·합체 가이드</dt><dd>${guideTotal}<small>편</small></dd></div>
    </dl>
  </section>

  <section class="container section" aria-labelledby="quick-title">
    <header class="section-head">
      <p class="kicker">QUICK ACCESS</p>
      <h2 id="quick-title">주요 콘텐츠 바로가기</h2>
    </header>
    <div class="quick-grid">
      <a class="card quick-card" href="series.html" style="--accent:#4fd1ff">
        <span class="quick-ico" aria-hidden="true">${ICONS.series}</span>
        <strong>작품 둘러보기</strong>
        <p>9개 작품의 소개·등장인물·로봇·주제가</p>
        <span class="quick-go">작품 목록 →</span>
      </a>
      <a class="card quick-card" href="units.html" style="--accent:#5b8cff">
        <span class="quick-ico" aria-hidden="true">${ICONS.units}</span>
        <strong>로봇 도감</strong>
        <p>합체 계열별로 묶은 ${units.length}기의 로봇 검색·필터</p>
        <span class="quick-go">도감 열기 →</span>
      </a>
      <a class="card quick-card" href="#guides" style="--accent:#f6b73c">
        <span class="quick-ico" aria-hidden="true">${ICONS.guide}</span>
        <strong>변형·합체 가이드</strong>
        <p>부위별 접힘·회전·결합을 단계별 도면으로</p>
        <span class="quick-go">가이드 보기 →</span>
      </a>
      <a class="card quick-card" href="units.html?type=enemy" style="--accent:#ff6b6b">
        <span class="quick-ico" aria-hidden="true">${ICONS.enemy}</span>
        <strong>적군 로봇</strong>
        <p>각 작품의 적군 로봇과 최종 보스</p>
        <span class="quick-go">적군 보기 →</span>
      </a>
    </div>
  </section>

  <section class="container section" aria-labelledby="series-title">
    <div class="section-head-row">
      <header class="section-head">
        <p class="kicker">01 · SERIES INDEX</p>
        <h2 id="series-title">수록 작품</h2>
        <p class="muted">TV 시리즈 8개 작품과 OVA 「용자왕 가오가이가 FINAL」.</p>
      </header>
      <a class="link-more" href="series.html">전체 작품 보기 →</a>
    </div>
    <div class="series-tiles">
      ${series
        .map((s) => {
          const img = kv(s);
          const dom = domestic(full.get(s.id)?.detail);
          const c = counts(s.id);
          return `
        <a class="card series-tile ${s.dataFile ? '' : 'is-planned'}" href="series.html?id=${encodeURIComponent(s.id)}" style="${accentStyle(s.id)}">
          <span class="series-tile-poster">${img ? `<img src="${esc(img.src)}" alt="" loading="lazy" decoding="async">` : ''}</span>
          <span class="series-tile-body">
            <span class="series-tile-no">${String(s.order).padStart(2, '0')} · ${esc(s.year)}</span>
            <strong class="series-tile-title">${tx(s.title)}</strong>
            <span class="series-tile-ja" lang="ja">${esc(s.title.ja)}</span>
            ${dom ? `<span class="series-tile-dub">《${esc(dom.title)}》</span>` : ''}
            <span class="series-tile-foot">${s.dataFile ? `${badgeVerif('checking', s.id)}${c.units ? `<span class="stat-chip"><b>${c.units}</b>기</span>` : ''}` : '<span class="tag tag-muted">준비 중</span>'}</span>
          </span>
        </a>`;
        })
        .join('')}
    </div>
  </section>

  <section class="container section" aria-labelledby="featured-title">
    <div class="section-head-row">
      <header class="section-head">
        <p class="kicker">02 · FEATURED UNITS</p>
        <h2 id="featured-title">작품별 대표 기체</h2>
      </header>
      <a class="link-more" href="units.html">전체 기체 보기 →</a>
    </div>
    <div class="unit-grid">${featuredUnits.map((u) => unitCard(u, titleOf[u.series])).join('')}</div>
  </section>

  <section class="container section" id="guides" aria-labelledby="guides-title">
    <header class="section-head">
      <p class="kicker">03 · TRANSFORM / COMBINE GUIDES</p>
      <h2 id="guides-title">변형·합체 가이드</h2>
    </header>
    <div class="guide-grid">
      ${guides
        .map(
          (g) => `
        <a class="card guide-card" href="guide.html?id=${encodeURIComponent(g.id)}"${g.series ? ` style="${accentStyle(g.series)}"` : ''}>
          <span class="tag ${g.demo ? 'tag-muted' : 'tag-combo'}">${g.demo ? '뷰어 시연' : esc(LABELS.guideKind[g.kind] || g.kind)}</span>
          <strong>${tx(g.title)}</strong>
          <p class="muted">${tx(g.summary)}</p>
          <span class="mono small">${g.steps.length} STEPS</span>
        </a>`
        )
        .join('')}
    </div>
  </section>

  <section class="container section" aria-labelledby="policy-title">
    <div class="section-head-row">
      <header class="section-head">
        <p class="kicker">04 · DATA POLICY</p>
        <h2 id="policy-title">정보 표기 기준</h2>
        <p class="muted">공식 설정·애니메이션 분석·2차 자료·자체 추정을 구분해 표시합니다.</p>
      </header>
      <a class="link-more" href="sources.html">출처·자료 기준 →</a>
    </div>
    <div class="legend-grid">
      ${Object.keys(LABELS.basis)
        .map((b) => `<div class="legend-item">${badgeBasis(b)}<p>${esc(LABELS.basisDesc[b])}</p></div>`)
        .join('')}
      ${verifLegend()}
    </div>
  </section>`;

  setupHero(root.querySelector('.hero-slider'));
} catch (e) {
  fetchErrorHint(root, e);
}

// 배너 슬라이드: 자동 넘김(마우스·키보드 초점이 있으면 잠시 멈춤, 동작 줄이기 설정이면 처음부터 멈춤), 이전·다음, 점 고르기, 좌우 밀기
function setupHero(el) {
  if (!el) return;
  const slides = [...el.querySelectorAll('.hero-slide')];
  const dots = [...el.querySelectorAll('.hero-dot')];
  const pauseBtn = el.querySelector('[data-hero="pause"]');
  if (slides.length < 2) { el.querySelector('.hero-controls').hidden = true; return; }
  let cur = 0;
  let timer = null;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hold = false;
  let offscreen = false;
  // 첫 장 말고는 그 장(과 바로 다음 장)을 보여 줄 때 이미지를 불러옵니다 — 처음에 9장을 한꺼번에 받지 않음.
  const load = (k) => slides[(k + slides.length) % slides.length].querySelectorAll('img[data-src]').forEach((im) => { im.src = im.dataset.src; im.removeAttribute('data-src'); });
  const firstImg = slides[0].querySelector('.hero-bg img');
  if (firstImg && !firstImg.complete) firstImg.addEventListener('load', () => load(1), { once: true });
  else load(1);

  const go = (i) => {
    cur = (i + slides.length) % slides.length;
    load(cur);
    load(cur + 1);
    slides.forEach((s, k) => {
      const on = k === cur;
      s.classList.toggle('is-active', on);
      s.toggleAttribute('inert', !on);
      if (on) s.removeAttribute('aria-hidden');
      else s.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === cur)));
    // 좁은 화면에서 점 목록이 넘치면 고른 점이 보이도록 가로로만 옮깁니다(페이지 세로 스크롤은 건드리지 않음).
    const bar = dots[cur].parentElement;
    if (bar.scrollWidth > bar.clientWidth) bar.scrollLeft = dots[cur].offsetLeft - (bar.clientWidth - dots[cur].offsetWidth) / 2;
    // 진행 막대 애니메이션을 처음부터 다시
    el.classList.remove('is-playing');
    void el.offsetWidth;
    schedule();
  };
  const schedule = () => {
    clearTimeout(timer);
    const run = playing && !hold && !offscreen && !document.hidden;
    el.classList.toggle('is-playing', run);
    if (run) timer = setTimeout(() => go(cur + 1), HERO_INTERVAL);
  };
  const setPlaying = (on) => {
    playing = on;
    pauseBtn.innerHTML = on ? PAUSE : PLAY;
    pauseBtn.setAttribute('aria-label', on ? '자동 넘김 멈추기' : '자동 넘김 다시 시작');
    schedule();
  };

  dots.forEach((d, k) => d.addEventListener('click', () => go(k)));
  el.querySelector('[data-hero="prev"]').addEventListener('click', () => go(cur - 1));
  el.querySelector('[data-hero="next"]').addEventListener('click', () => go(cur + 1));
  pauseBtn.addEventListener('click', () => setPlaying(!playing));
  el.addEventListener('mouseenter', () => { hold = true; schedule(); });
  el.addEventListener('mouseleave', () => { hold = false; schedule(); });
  el.addEventListener('focusin', () => { hold = true; schedule(); });
  el.addEventListener('focusout', (e) => { if (!el.contains(e.relatedTarget)) { hold = false; schedule(); } });
  el.addEventListener('keydown', (e) => {
    if (e.target.closest('.hero-dots, .hero-nav') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      go(cur + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  document.addEventListener('visibilitychange', schedule);
  // 배너가 화면 밖으로 나가면 자동 넘김을 멈춥니다.
  new IntersectionObserver(([e]) => { offscreen = !e.isIntersecting; schedule(); }, { threshold: 0.15 }).observe(el);
  // 터치: 좌우로 밀어 넘기기
  let x0 = null;
  el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  setPlaying(playing);
}
