import { getSeriesList, getSeries, getSourcesMap, loadJSON, qs } from '../core/data.js';
import { setPageSeries } from '../core/status.js';
import { t, label, LABELS } from '../core/i18n.js';
import {
  renderShell, setMeta, esc, tx, unitCard, evidence, sideTag, roleTag, badgeVerif,
  sourceRefs, unregistered, loading, errorState, fetchErrorHint
} from '../core/ui.js';
import { imageSlot, setupLightbox, isUsable } from '../core/media.js';
import { accentStyle, seriesAccent } from '../core/seriestheme.js';
import { renderThemes, setupThemes } from '../core/themes.js';
import { getVideoIndex, attachThemeVideos, setupVideos } from '../core/video.js';
import { renderMediaTab, setupMediaTab } from '../core/mediatab.js';

renderShell('series');
setupLightbox();
const root = document.getElementById('app');
loading(root);

const id = qs('id');
let unitNames = {};
let releaseList = [];
let sourcesMap = new Map();
// 임시 이미지에 붙일 출처 링크: 항목의 첫 나무위키 출처(없으면 첫 출처)
export function refFor(x, map = sourcesMap) {
  const list = (x?.sources || []).map((r) => map.get(r.id)).filter((s) => s?.url);
  const s = list.find((y) => y.id.startsWith('namu-')) || list[0];
  return s ? { url: s.url, label: `${s.publisher || '출처'}에서 원작 이미지 보기` } : null;
}

try {
  if (!id) await renderList();
  else await renderDetail(id);
} catch (e) {
  fetchErrorHint(root, e);
}

// 대표 방영판의 국내 제목 (없으면 첫 국내판)
function domestic(detail) {
  const list = detail?.overview?.koreanReleases || [];
  const r = list.find((x) => x.version === detail?.overview?.primaryDub) || list[0];
  return r ? { title: t(r.title), label: t(r.label), channel: r.channel || '' } : null;
}

async function renderList() {
  const list = await getSeriesList();
  setMeta('수록 작품', '용자 시리즈 작품 목록');
  // 작품별 대표 이미지·로봇·인물 수 (공용 로더 캐시)
  const full = new Map((await Promise.all(list.map((s) => getSeries(s.id).catch(() => null)))).filter(Boolean).map((r) => [r.meta.id, r]));
  root.innerHTML = `
  <section class="container page-hero">
    <p class="kicker">SERIES INDEX</p>
    <h1>수록 작품</h1>
    <p class="lead">용자 시리즈 TV 8개 작품과 OVA 「용자왕 가오가이가 FINAL」. 모든 작품의 도감과 오프닝·엔딩 주제가를 볼 수 있습니다.</p>
  </section>
  <section class="container section-tight">
    <ol class="series-poster-grid" role="list">
      ${list
        .map((s) => {
          const r = full.get(s.id);
          const d = r?.detail;
          const img = isUsable(r?.meta.keyVisual) ? r.meta.keyVisual : null;
          const us = d?.units || [];
          const enemies = us.filter((u) => u.side === 'enemy').length;
          const chars = d?.characters || [];
          const villains = chars.filter((c) => c.side === 'enemy').length;
          const dom = domestic(d);
          const href = `series.html?id=${encodeURIComponent(s.id)}`;
          return `
        <li class="card series-poster-card ${s.dataFile ? '' : 'is-planned'}" style="${accentStyle(s.id)}">
          <a class="series-poster-link" href="${href}">
            <div class="series-poster-visual">
              ${img ? `<img src="${esc(img.src)}" alt="${esc(t(s.title))} 대표 이미지" width="${esc(img.width || 849)}" height="${esc(img.height || 1200)}" loading="lazy" decoding="async">` : '<span class="series-poster-empty">대표 이미지 미등록</span>'}
              <span class="series-poster-no">${String(s.order).padStart(2, '0')}</span>
              <div class="series-poster-info">
                <h2>${tx(s.title)}</h2>
                <span class="ja" lang="ja">${esc(s.title.ja)} · <span lang="en">${esc(s.title.en)}</span></span>
                <span class="period">${esc(s.period || s.year)}</span>
              </div>
            </div>
          </a>
          <div class="series-poster-foot">
            ${dom ? `<p class="series-poster-dub">${esc(dom.label)} <b>《${esc(dom.title)}》</b>${dom.channel ? ` · ${esc(dom.channel)}` : ''}</p>` : ''}
            <div class="series-poster-stats">
              ${s.dataFile ? badgeVerif('checking', s.id) : '<span class="tag tag-muted">준비 중</span>'}
              ${us.length - enemies ? `<span class="stat-chip">아군 <b>${us.length - enemies}</b></span>` : ''}
              ${enemies ? `<span class="stat-chip is-enemy">적군 <b>${enemies}</b></span>` : ''}
              ${chars.length ? `<span class="stat-chip">인물 <b>${chars.length}</b>${villains ? ` · 악당 ${villains}` : ''}</span>` : ''}
            </div>
            <div class="series-poster-actions">
              <a class="btn btn-sm" href="${href}">작품 둘러보기</a>
              ${us.length ? `<a class="btn btn-sm btn-ghost" href="units.html?series=${encodeURIComponent(s.id)}">로봇 도감</a>` : ''}
            </div>
          </div>
        </li>`;
        })
        .join('')}
    </ol>
    <p class="muted small series-list-note">방영 연도 중 출처가 연결되지 않은 값은 미확인입니다.</p>
  </section>`;
}

async function renderDetail(seriesId) {
  setPageSeries(seriesId);
  const res = await getSeries(seriesId);
  if (!res) return errorState(root, '작품을 찾을 수 없습니다.', { href: 'series.html', label: '작품 목록으로' });
  const { meta, detail } = res;
  const [sources, themesRaw, vidx] = await Promise.all([
    getSourcesMap(),
    meta.themesFile ? loadJSON(meta.themesFile).catch(() => null) : null,
    getVideoIndex()
  ]);
  const themes = attachThemeVideos(themesRaw, seriesId, vidx);
  sourcesMap = sources;
  const seriesVideos = [...(vidx.bySeries.get(seriesId) || []), ...(vidx.bySeries.get('*') || [])];
  setMeta(t(meta.title), `${t(meta.title)} — 등장 로봇, 제원, 변형·합체 구조, 오프닝·엔딩 주제가`);

  // 작품별 테마 색(화면 꾸밈 전용, js/core/seriestheme.js)
  document.documentElement.style.setProperty('--accent', seriesAccent(seriesId));
  const kvImg = isUsable(meta.keyVisual) ? meta.keyVisual : null;
  const dUnits = detail?.units || [];
  const dChars = detail?.characters || [];
  const nAlly = dUnits.filter((u) => u.side === 'ally').length;
  const nEnemy = dUnits.filter((u) => u.side === 'enemy' || u.side === 'neutral').length;
  const nGuide = (detail?.guides || []).length;
  // 숫자가 0인 항목은 보여 주지 않습니다(빈 분류 숨김 규칙과 같음). 누르면 해당 탭으로 이동.
  const stat = (tab, text, n, cls = '') =>
    n ? `<a class="banner-stat ${cls}" href="#${tab}" data-tab-link="${tab}"><small>${text}</small><b>${n}</b></a>` : '';
  const head = `
  <section class="series-banner">
    <div class="series-banner-bg" aria-hidden="true">${kvImg ? `<img src="${esc(kvImg.src)}" alt="" fetchpriority="high" decoding="async">` : ''}</div>
    <nav class="container breadcrumb" aria-label="현재 위치">
      <a href="./">홈</a><span>/</span><a href="series.html">작품</a><span>/</span><span aria-current="page">${tx(meta.title)}</span>
    </nav>
    <div class="container series-banner-inner">
      <div>
        <p class="kicker">SERIES ${String(meta.order).padStart(2, '0')} · ${esc(meta.period || meta.year)}</p>
        <h1>${tx(meta.title)}</h1>
        <p class="names"><span lang="ja">${esc(meta.title.ja)}</span> · <span lang="en">${esc(meta.title.en)}</span></p>
        ${releaseTags(detail?.overview?.koreanReleases)}
        ${evidence({ basis: detail?.overview?.basis, verification: meta.verification })}
        <div class="series-banner-stats">
          ${stat('allies', '아군 로봇', nAlly)}${stat('enemies', '적군 로봇', nEnemy, 'is-enemy')}${stat('characters', '등장인물', dChars.length)}${stat('guides', '가이드', nGuide)}
        </div>
        <div class="series-banner-actions">
          ${dUnits.length ? `<a class="btn btn-primary" href="units.html?series=${encodeURIComponent(seriesId)}">로봇 도감에서 보기 <span class="arrow" aria-hidden="true">→</span></a>` : ''}
          <a class="btn btn-glass" href="#themes" data-tab-link="themes">오프닝·엔딩</a>
        </div>
      </div>
      <div class="series-banner-visual">${imageSlot(meta.keyVisual, { label: '작품 대표 이미지', ratio: kvImg?.width && kvImg?.height ? `${kvImg.width} / ${kvImg.height}` : '849 / 1200' })}</div>
    </div>
  </section>`;

  if (!detail) {
    root.innerHTML = `${head}
    <div class="series-tabs-wrap"><div class="container">
      <div class="tabs" role="tablist" aria-label="작품 정보">
        <button role="tab" id="tab-themes" aria-controls="panel-themes" aria-selected="true" tabindex="0">주제가 <span class="count">OP·ED</span></button>
        <button role="tab" id="tab-pending" aria-controls="panel-pending" aria-selected="false" tabindex="-1">로봇 도감</button>
      </div>
    </div></div>
    <div class="container">
      <section role="tabpanel" id="panel-themes" aria-labelledby="tab-themes" class="tab-panel">
        ${renderThemes(themes, sources)}
      </section>
      <section role="tabpanel" id="panel-pending" aria-labelledby="tab-pending" class="tab-panel" hidden>
    <div class="empty-state">
      <p class="kicker mono">DATA PENDING</p>
      <h2>도감 준비 중</h2>
      <p class="muted">이 작품의 로봇 데이터는 아직 등록되지 않았습니다. 출처가 확인된 정보부터 순차적으로 추가할 예정입니다.</p>
      ${meta.sources ? `<h3 class="h-sub">참고 출처</h3>${sourceRefs(meta.sources, sources)}` : ''}
    </div>
      </section>
    </div>`;
    setupTabs();
    setupThemes(root);
    return;
  }

  const ov = detail.overview || {};
  releaseList = ov.koreanReleases || [];
  const units = (detail.units || []).map((u) => ({ ...u, series: seriesId }));
  unitNames = Object.fromEntries(units.map((u) => [u.id, t(u.name)]));
  const chars = detail.characters || [];
  const allies = units.filter((u) => u.side === 'ally');
  const enemies = units.filter((u) => u.side === 'enemy');
  const neutral = units.filter((u) => u.side === 'neutral');
  const allyChars = chars.filter((c) => c.side !== 'enemy');
  const enemyChars = chars.filter((c) => c.side === 'enemy');
  const bosses = [
    ...chars.filter((c) => ['leader', 'final_boss'].includes(c.role)),
    ...units.filter((u) => ['leader', 'final_boss'].includes(u.role))
  ];
  const guides = await Promise.all((detail.guides || []).map((g) => loadJSON(`data/guides/${g}.json`)));
  const title = t(meta.title);

  // 등록된 항목이 없는 분류(예: 적군 로봇이 없는 작품)는 탭·패널을 아예 만들지 않습니다.
  // 데이터(관리자 페이지 포함)에 항목이 생기면 자동으로 다시 보입니다. 작품 소개·주제가·영상·이미지는 늘 보입니다.
  const show = {
    characters: chars.length > 0,
    allies: allies.length > 0,
    enemies: enemies.length + neutral.length > 0,
    bosses: bosses.length > 0,
    guides: guides.length > 0
  };
  const tabs = [
    ['overview', '작품 소개'],
    ['characters', `등장인물 <span class="count">${chars.length}</span>`],
    ['allies', `아군 로봇 <span class="count">${allies.length}</span>`],
    ['enemies', `적군 로봇 <span class="count">${enemies.length + neutral.length}</span>`],
    ['bosses', `수장·최종 보스 <span class="count">${bosses.length}</span>`],
    ['guides', `가이드 <span class="count">${guides.length}</span>`],
    ['themes', `주제가 <span class="count">OP·ED</span>`],
    ['media', `영상·이미지 <span class="count">${seriesVideos.length}</span>`]
  ].filter(([k]) => show[k] !== false);
  const panel = (k, html) => (show[k] === false ? '' : html);

  root.innerHTML = `${head}
  <div class="series-tabs-wrap"><div class="container">
    <div class="tabs" role="tablist" aria-label="작품 정보">
      ${tabs
        .map(
          ([k, l], i) =>
            `<button role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${l}</button>`
        )
        .join('')}
    </div>
  </div></div>
  <div class="container">

    <section role="tabpanel" id="panel-overview" aria-labelledby="tab-overview" class="tab-panel">
      <div class="two-col">
        <div>
          <h2 class="h-sub">개요</h2>
          <p>${tx(ov.synopsis) || unregistered()}</p>
          ${ov.facts?.length ? `<ul class="fact-list">${ov.facts.map((f) => `<li>${tx(f)}</li>`).join('')}</ul>` : ''}
          ${releaseTable(ov.koreanReleases)}
          ${detail.nameNote ? `<p class="note">${tx(detail.nameNote)}</p>` : ''}
        </div>
        <aside class="panel">
          <h2 class="h-sub mono">DATA SHEET</h2>
          <table class="spec-table">
            <tbody>
              <tr><th scope="row">방영 기간</th><td class="mono">${ov.broadcast ? `${esc(ov.broadcast.start)} ~ ${esc(ov.broadcast.end)}` : unregistered()}</td></tr>
              <tr><th scope="row">화수</th><td class="mono">${ov.broadcast?.episodes ? `전 ${esc(ov.broadcast.episodes)}화` : unregistered()}</td></tr>
              <tr><th scope="row">방송</th><td>${tx(ov.broadcast?.network) || unregistered()}</td></tr>
              <tr><th scope="row">방송 시간</th><td>${tx(ov.broadcast?.slot) || unregistered()}</td></tr>
              <tr><th scope="row">제작</th><td>${tx(ov.production) || unregistered()}</td></tr>
              ${(ov.staff || [])
                .map(
                  (s) =>
                    `<tr><th scope="row">${tx(s.role)}</th><td lang="ja">${esc(s.name)}${s.note ? `<br><small class="muted" lang="ko">${tx(s.note)}</small>` : ''}</td></tr>`
                )
                .join('')}
            </tbody>
          </table>
          ${evidence(ov)}
          <h3 class="h-sub small">출처</h3>
          ${sourceRefs(ov.sources, sources)}
        </aside>
      </div>
    </section>

    ${panel('characters', `<section role="tabpanel" id="panel-characters" aria-labelledby="tab-characters" class="tab-panel" hidden>
      ${allyChars.length ? `<div class="group-head"><h2>주인공 · 아군 측</h2><span class="count">${allyChars.length}명</span></div><div class="char-grid">${allyChars.map((c) => charCard(c)).join('')}</div>` : ''}
      ${enemyChars.length ? `<div class="group-head is-enemy"><h2>악당</h2><span class="count">${enemyChars.length}명</span></div><div class="char-grid">${enemyChars.map((c) => charCard(c)).join('')}</div>` : ''}
    </section>`)}

    ${panel('allies', `<section role="tabpanel" id="panel-allies" aria-labelledby="tab-allies" class="tab-panel" hidden>
      ${unitSection(allies, title, seriesId, { head: '아군 로봇', type: 'ally' })}
    </section>`)}

    ${panel('enemies', `<section role="tabpanel" id="panel-enemies" aria-labelledby="tab-enemies" class="tab-panel" hidden>
      ${enemies.length ? unitSection(enemies, title, seriesId, { head: '적군 로봇', type: 'enemy', enemy: true }) : ''}
      ${neutral.length ? unitSection(neutral, title, seriesId, { head: '진영 변화 · 기타' }) : ''}
    </section>`)}

    ${panel('bosses', `<section role="tabpanel" id="panel-bosses" aria-labelledby="tab-bosses" class="tab-panel" hidden>
      <div class="char-grid">${bosses.map((b) => (b.forms ? unitCard(b, title) : charCard(b, true))).join('')}</div>
    </section>`)}

    ${panel('guides', `<section role="tabpanel" id="panel-guides" aria-labelledby="tab-guides" class="tab-panel" hidden>
      ${
        guides.length
          ? `<div class="guide-grid">${guides
              .map(
                (g) => `
            <a class="card guide-card" href="guide.html?id=${encodeURIComponent(g.id)}">
              <span class="tag tag-combo">${esc(LABELS.guideKind[g.kind] || g.kind)}</span>
              <strong>${tx(g.title)}</strong>
              <p class="muted">${tx(g.summary)}</p>
              <span class="mono small">${g.steps.length} STEPS</span>
            </a>`
              )
              .join('')}</div>`
          : `<p>${unregistered()}</p>`
      }
      <p class="muted small">각 기체의 비클↔로봇 변형 과정은 출처가 확인되는 대로 추가합니다.</p>
    </section>`)}

    <section role="tabpanel" id="panel-themes" aria-labelledby="tab-themes" class="tab-panel" hidden>
      ${renderThemes(themes, sources)}
    </section>

    <section role="tabpanel" id="panel-media" aria-labelledby="tab-media" class="tab-panel" hidden>
      ${renderMediaTab({ seriesId, videos: seriesVideos, detail, unitName: (id) => t(units.find((u) => u.id === id)?.name) || id })}
    </section>
  </div>`;

  setupTabs();
  setupThemes(root);
  setupMediaTab(root);
  setupVideos();
}

function unitSection(list, title, seriesId, { head = '', type = '', enemy = false } = {}) {
  if (!list.length) return `<p>${unregistered()}</p>`;
  const q = new URLSearchParams({ series: seriesId, ...(type ? { type } : {}) });
  return `${head ? `<div class="group-head${enemy ? ' is-enemy' : ''}"><h2>${esc(head)}</h2><span class="count">${list.length}기</span></div>` : ''}
    <div class="unit-grid">${list.map((u) => unitCard(u, title)).join('')}</div>
    <p class="section-more"><a class="link-more" href="units.html?${q}">로봇 도감에서 검색·필터로 보기 →</a></p>`;
}

function releaseTags(list) {
  if (!list?.length) return '';
  return `<p class="names release-tags">국내판 ${list.map((r) => `<span class="tag">${tx(r.label)} 《${tx(r.title)}》</span>`).join(' ')}</p>`;
}

function releaseTable(list) {
  if (!list?.length) return '';
  return `<h2 class="h-sub">국내 방영·발매판</h2>
  <div class="table-wrap"><table class="compare-table release-table">
    <thead><tr><th scope="col">판</th><th scope="col">국내 제목</th><th scope="col">채널</th><th scope="col">기간</th><th scope="col">상태</th></tr></thead>
    <tbody>${list
      .map(
        (r) => `<tr><th scope="row">${tx(r.label)}</th>
        <td><strong>${tx(r.title)}</strong>${r.note ? `<br><small class="muted">${tx(r.note)}</small>` : ''}</td>
        <td>${esc(r.channel || '-')}</td><td class="mono">${esc(r.period || '')}</td><td>${badgeVerif(r.verification)}</td></tr>`
      )
      .join('')}</tbody>
  </table></div>
  <p class="muted small">기체·인물별 더빙 명칭은 각 로봇 상세 페이지의 명칭 표에 판별로 표시합니다.</p>`;
}


function dubLine(x) {
  if (!x.dubNames || !releaseList.length) return '';
  const cells = releaseList
    .map((r) => `<span class="dub"><small>${tx(r.label)}</small> ${x.dubNames[r.version] ? tx(x.dubNames[r.version]) : '<span class="unreg">미확인</span>'}</span>`)
    .join('');
  return `<p class="dub-line small">${cells}</p>`;
}

// 관련 기체: 도감에 있는 로봇만 링크(도감에서 뺀 로봇 ID가 인물 데이터에 남아 있어도 깨진 링크를 만들지 않음)
function relatedUnits(c) {
  return (c.related || []).filter((r) => unitNames[r]);
}

function charCard(c, boss = false) {
  return `
  <article class="card char-card ${boss ? 'is-boss' : ''}${c.side === 'enemy' ? ' is-enemy-char' : ''}" id="char-${esc(c.id)}">
    ${imageSlot(c.image, { label: t(c.name), ratio: '1 / 1', size: 'portrait', gallery: 'chars', ref: refFor(c) })}
    <div class="card-tags">${sideTag(c.side)}${roleTag(c.role)}</div>
    <h3 class="card-title">${tx(c.name)}</h3>
    <p class="card-sub"><span lang="ja">${esc(c.name.ja || '')}</span>${c.name.koOrig ? ` · 원작 음역 ${esc(c.name.koOrig)}` : ''}</p>
    ${dubLine(c)}
    <p>${tx(c.desc) || unregistered('설명 미등록')}</p>
    ${c.voice ? `<p class="small muted">성우 · <span lang="ja">${esc(c.voice)}</span></p>` : ''}
    ${c.voiceKo ? `<p class="small muted">국내 성우 · ${releaseList.filter((r) => c.voiceKo[r.version]).map((r) => `${tx(r.label)} ${esc(c.voiceKo[r.version])}`).join(' / ')}</p>` : ''}
    ${relatedUnits(c).length ? `<p class="small">관련 기체 · ${relatedUnits(c).map((r) => `<a href="unit.html?id=${encodeURIComponent(r)}">${esc(unitNames[r])}</a>`).join(', ')}</p>` : ''}
    ${c.note ? `<p class="note small">${tx(c.note)}</p>` : ''}
    <div class="card-foot">${badgeVerif(c.verification)}</div>
  </article>`;
}

function setupTabs() {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const select = (tab, focus = true) => {
    tabs.forEach((x) => {
      const on = x === tab;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    history.replaceState(null, '', `${location.pathname}${location.search}#${tab.id.replace('tab-', '')}`);
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') select(tabs[(i + 1) % tabs.length]);
      if (e.key === 'ArrowLeft') select(tabs[(i - 1 + tabs.length) % tabs.length]);
    });
  });
  // 주소의 #탭이름 · #char-인물ID(통합 검색 결과) · 배너의 숫자 칸(data-tab-link)으로 탭을 엽니다.
  const tabBar = root.querySelector('.series-tabs-wrap + .container');
  const openFromHash = (scroll) => {
    const hash = decodeURIComponent(location.hash.slice(1));
    if (!hash) return;
    const name = hash.startsWith('char-') ? 'characters' : hash;
    const tab = tabs.find((x) => x.id === `tab-${name}`);
    if (!tab) return;
    select(tab, false);
    if (hash.startsWith('char-')) {
      history.replaceState(null, '', `${location.pathname}${location.search}#${hash}`);
      document.getElementById(hash)?.scrollIntoView({ block: 'center' });
    } else if (scroll && tabBar) tabBar.scrollIntoView({ block: 'start' });
  };
  root.querySelectorAll('[data-tab-link]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const tab = tabs.find((x) => x.id === `tab-${a.dataset.tabLink}`);
      if (!tab) return;
      e.preventDefault();
      select(tab, false);
      tabBar?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    })
  );
  addEventListener('hashchange', () => openFromHash(true));
  openFromHash(false);
}
