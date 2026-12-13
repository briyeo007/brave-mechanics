import { getSeriesList, getSeries, getSourcesMap, loadJSON, qs, getFranchises } from '../core/data.js';
import { logoImg } from '../core/logo.js';
import { setPageSeries } from '../core/status.js';
import { t, label, LABELS } from '../core/i18n.js';
import {
  renderShell, setMeta, esc, tx, unitCard, evidence, sideTag, roleTag, badgeVerif,
  sourceRefs, unregistered, loading, errorState, fetchErrorHint
} from '../core/ui.js';
import { imageSlot, setupLightbox } from '../core/media.js';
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

async function renderList() {
  const [list, franchises] = await Promise.all([getSeriesList(), getFranchises()]);
  setMeta('수록 작품', '용자 시리즈 작품 목록');
  root.innerHTML = `
  <section class="container section page-head">
    ${logoImg(franchises.find((f) => f.id === 'brave'), { cls: 'page-logo', credit: true, eager: true })}
    <p class="kicker mono">SERIES INDEX</p>
    <h1>수록 작품</h1>
    <p class="muted">용자 시리즈 TV 8개 작품과 OVA 「용자왕 가오가이가 FINAL」. 모든 작품의 도감과 오프닝·엔딩 주제가를 볼 수 있습니다.</p>
  </section>
  <section class="container section-tight">
    <ol class="series-table">
      ${list
        .map(
          (s) => `
        <li>
          <a href="series.html?id=${encodeURIComponent(s.id)}" class="series-row ${s.dataFile ? '' : 'is-planned'}">
            <span class="mono series-no">${String(s.order).padStart(2, '0')}</span>
            <span class="series-row-title">${logoImg(s, { cls: 'series-row-logo', decorative: true })}<strong>${tx(s.title)}</strong><small>${esc(s.title.ja)} · ${esc(s.title.en)}</small></span>
            <span class="mono">${esc(s.period || s.year)}</span>
            <span>${s.dataFile ? '<span class="tag tag-live">도감 공개</span>' : '<span class="tag tag-muted">준비 중</span>'}</span>
          </a>
        </li>`
        )
        .join('')}
    </ol>
    <p class="muted small">방영 연도 중 출처가 연결되지 않은 값은 미확인입니다.</p>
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

  const head = `
  <nav class="container breadcrumb" aria-label="현재 위치">
    <a href="./">홈</a><span>/</span><a href="series.html">작품</a><span>/</span><span aria-current="page">${tx(meta.title)}</span>
  </nav>
  <section class="container section page-head series-hero">
    <div>
      ${logoImg(meta, { cls: 'series-hero-logo', credit: true, eager: true })}
      <p class="kicker mono">SERIES ${String(meta.order).padStart(2, '0')} · ${esc(meta.period || meta.year)}</p>
      <h1>${tx(meta.title)}</h1>
      <p class="names"><span lang="ja">${esc(meta.title.ja)}</span> · <span lang="en">${esc(meta.title.en)}</span></p>
      ${releaseTags(detail?.overview?.koreanReleases)}
      ${evidence({ basis: detail?.overview?.basis, verification: meta.verification })}
    </div>
    ${imageSlot(meta.keyVisual, { label: '작품 대표 이미지', ratio: '16 / 9' })}
  </section>`;

  if (!detail) {
    root.innerHTML = `${head}
    <div class="container">
      <div class="tabs" role="tablist" aria-label="작품 정보">
        <button role="tab" id="tab-themes" aria-controls="panel-themes" aria-selected="true" tabindex="0">주제가 <span class="count">OP·ED</span></button>
        <button role="tab" id="tab-pending" aria-controls="panel-pending" aria-selected="false" tabindex="-1">로봇 도감</button>
      </div>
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
  <div class="container">
    <div class="tabs" role="tablist" aria-label="작품 정보">
      ${tabs
        .map(
          ([k, l], i) =>
            `<button role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${l}</button>`
        )
        .join('')}
    </div>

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
      ${allyChars.length ? `<h2 class="h-sub">주인공 · 아군 측</h2><div class="char-grid">${allyChars.map((c) => charCard(c)).join('')}</div>` : ''}
      ${enemyChars.length ? `<h2 class="h-sub">악당</h2><div class="char-grid">${enemyChars.map((c) => charCard(c)).join('')}</div>` : ''}
    </section>`)}

    ${panel('allies', `<section role="tabpanel" id="panel-allies" aria-labelledby="tab-allies" class="tab-panel" hidden>
      ${unitSection(allies, title, seriesId)}
    </section>`)}

    ${panel('enemies', `<section role="tabpanel" id="panel-enemies" aria-labelledby="tab-enemies" class="tab-panel" hidden>
      ${enemies.length ? unitSection(enemies, title, seriesId) : ''}
      ${neutral.length ? `<h2 class="h-sub">진영 변화 · 기타</h2>${unitSection(neutral, title, seriesId)}` : ''}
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

function unitSection(list, title, seriesId) {
  if (!list.length) return `<p>${unregistered()}</p>`;
  return `<div class="unit-grid">${list.map((u) => unitCard(u, title)).join('')}</div>
    <p class="section-more"><a href="units.html?series=${encodeURIComponent(seriesId)}">검색·필터로 보기 →</a></p>`;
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
  <article class="card char-card ${boss ? 'is-boss' : ''}" id="char-${esc(c.id)}">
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
  const hash = location.hash.slice(1);
  const initial = tabs.find((x) => x.id === `tab-${hash}`);
  if (initial) select(initial, false);
}
