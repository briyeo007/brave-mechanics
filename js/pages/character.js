// 등장인물 상세 페이지 (2026-12-15 디자인 리뉴얼 3차)
// [대표 이미지 뷰어(썸네일·확대) | 이름(한·일·영)·소속 작품·진영·역할·성우·명칭 표] → 소개 → 관련 로봇 → 관련 등장인물 → 같은 작품의 인물 → 출처
// 데이터가 없는 구역은 숨깁니다. 진영(아군 측/악당) 분류와 명칭은 데이터 그대로 씁니다(엑스카이저는 일본어 원작 기준 이름).
import { getSeriesList, getSeries, getAllUnits, getAllCharacters, getSourcesMap, getFamiliesMap, qs, isSafeId } from '../core/data.js';
import { t, label } from '../core/i18n.js';
import { renderShell, setMeta, esc, tx, evidence, sideTag, roleTag, unitCard, sourceRefs, unregistered, loading, errorState, fetchErrorHint, verifLabel } from '../core/ui.js';
import { setPageSeries } from '../core/status.js';
import { isUsable, setupLightbox } from '../core/media.js';
import { viewerList, viewerHTML, setupViewer } from '../core/viewer.js';
import { buildLineage } from '../core/lineage.js';
import { seriesAccent, accentStyle } from '../core/seriestheme.js';

renderShell('characters');
setupLightbox();
const root = document.getElementById('app');
loading(root);

const isEnemy = (c) => c.side === 'enemy';
const sideGroup = (c) => (isEnemy(c) ? '악당' : '주인공 · 아군 측');

try {
  const id = qs('id');
  if (!isSafeId(id)) throw Object.assign(new Error('not found'), { notFound: true });
  const [series, units, chars, sources, famMap] = await Promise.all([getSeriesList(), getAllUnits(), getAllCharacters(), getSourcesMap(), getFamiliesMap()]);
  const c = chars.find((x) => x.id === id);
  if (!c) throw Object.assign(new Error('not found'), { notFound: true });

  setPageSeries(c.series);
  document.documentElement.style.setProperty('--accent', seriesAccent(c.series));
  const L = buildLineage(units, famMap);
  const unitById = new Map(units.map((u) => [u.id, u]));
  const seriesMeta = series.find((s) => s.id === c.series);
  const seriesTitle = t(seriesMeta?.title);
  const releases = (await getSeries(c.series))?.detail?.overview?.koreanReleases || [];
  const name = c.name || {};

  // 관련 로봇: 인물의 「관련 기체」(도감에 있는 로봇만) + 이 인물을 조종·운용 인물로 둔 로봇
  const relUnits = [
    ...(c.related || []).map((r) => unitById.get(r)).filter(Boolean),
    ...units.filter((u) => u.series === c.series && (u.pilots || []).includes(c.id) && !(c.related || []).includes(u.id))
  ];
  const relIds = new Set(relUnits.map((u) => u.id));
  const unitsOf = (x) => new Set([...(x.related || []), ...units.filter((u) => (u.pilots || []).includes(x.id)).map((u) => u.id)].filter((r) => unitById.has(r)));
  // 관련 등장인물: 같은 작품에서 관련 로봇을 함께 가진 인물(데이터에 적힌 관계만)
  const sameSeries = chars.filter((x) => x.series === c.series && x.id !== c.id);
  const relChars = sameSeries
    .map((x) => ({ x, shared: [...unitsOf(x)].filter((r) => relIds.has(r)) }))
    .filter((r) => r.shared.length);
  const relCharIds = new Set(relChars.map((r) => r.x.id));
  const others = sameSeries.filter((x) => !relCharIds.has(x.id));

  setMeta(`${t(name)}${name.ja ? ` (${name.ja})` : ''}`, `${t(name)} — ${seriesTitle} 등장인물. ${t(c.desc) || ''}`.slice(0, 160));

  const viewImgs = viewerList([[c.image, '대표 이미지'], ...(c.gallery || []).map((g) => [g, '이미지'])]);
  const initial = (t(name) || c.id).slice(0, 1);
  const viewer = viewerHTML(viewImgs, {
    ratio: '4 / 5',
    group: 'char-view',
    alt: t(name),
    empty: `<div class="unit-stage char-stage-empty"><span class="char-initial" aria-hidden="true">${esc(initial)}</span></div>
      <p class="unit-stage-cap"><span>대표 이미지 미등록 · 원작 애니메이션 이미지 중 사용 권한이 확인된 것만 게시합니다.</span></p>`
  });

  const relLabel = (r) => releases.find((x) => x.version === r);
  const nameRows = [
    `<tr><th scope="row">한국어 <small>${releases.length ? '원작 음역' : '일본어 원작 기준'}</small></th><td>${esc(name.koOrig || name.ko || '') || unregistered()}</td></tr>`,
    c.nameUser?.ko ? `<tr><th scope="row">대표 표시 이름 <small>사용자 지정</small></th><td>${esc(c.nameUser.ko)}</td></tr>` : '',
    ...releases.map((r) => {
      const dub = c.dubNames?.[r.version];
      return dub ? `<tr><th scope="row">${tx(r.label)} <small>${tx(r.title)}</small></th><td>${tx(dub)}</td></tr>` : '';
    }),
    ...(c.nameVariants || []).map((v) => `<tr><th scope="row">다른 표기</th><td>${tx(v)}</td></tr>`),
    `<tr><th scope="row">日本語 <small>원작</small></th><td lang="ja">${esc(name.ja || '') || unregistered()}</td></tr>`,
    `<tr><th scope="row">English</th><td lang="en">${esc(name.en || '') || unregistered()}</td></tr>`
  ].join('');

  const voiceKo = Object.entries(c.voiceKo || {}).filter(([, v]) => v)
    .map(([k, v]) => `${relLabel(k) ? `<small class="muted">${tx(relLabel(k).label)}</small> ` : ''}${esc(v)}`).join('<br>');
  const fact = (k, v) => (v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '');

  const miniChar = (x, note) => `
    <a class="mini-card char-mini${isEnemy(x) ? ' is-enemy' : ''}" href="character.html?id=${encodeURIComponent(x.id)}">
      <span class="mini-visual is-portrait" aria-hidden="true">${isUsable(x.image) ? `<img src="${esc(x.image.src)}" alt="" loading="lazy" decoding="async">` : `<span class="mini-initial">${esc((t(x.name) || x.id).slice(0, 1))}</span>`}</span>
      <span class="mini-body">
        <strong>${tx(x.name)}</strong>
        ${x.name?.ja ? `<small lang="ja">${esc(x.name.ja)}</small>` : ''}
        <span class="mini-note">${esc(note)}</span>
      </span>
    </a>`;

  const toc = [
    ['about', '참고', c.note],
    ['units', `관련 로봇 <span class="count">${relUnits.length}</span>`, relUnits.length],
    ['related', '관련 인물', relChars.length],
    ['others', '같은 작품 인물', others.length],
    ['sources', '출처', true]
  ].filter((x) => x[2]);

  const sec = (sid, kicker, title, body, sub = '') => `
  <section class="container section unit-sec" id="${sid}">
    <header class="section-head"><p class="kicker">${kicker}</p><h2>${title}</h2>${sub ? `<p class="muted">${sub}</p>` : ''}</header>
    ${body}
  </section>`;

  const othersBody = ['주인공 · 아군 측', '악당']
    .map((g) => {
      const list = others.filter((x) => sideGroup(x) === g);
      return list.length ? `<div class="group-head${g === '악당' ? ' is-enemy' : ''}"><h3>${g}</h3><span class="count">${list.length}명</span></div>
        <div class="mini-grid">${list.map((x) => miniChar(x, label('role', x.role))).join('')}</div>` : '';
    })
    .join('');

  root.innerHTML = `
  <section class="unit-banner char-banner">
    <div class="unit-banner-bg" aria-hidden="true">${viewImgs.length ? `<img src="${esc(viewImgs[0].img.src)}" alt="">` : ''}</div>
    <nav class="container breadcrumb" aria-label="현재 위치">
      <a href="./">홈</a><span>/</span>
      <a href="series.html?id=${encodeURIComponent(c.series)}">${esc(seriesTitle)}</a><span>/</span>
      <a href="characters.html?series=${encodeURIComponent(c.series)}">등장인물</a><span>/</span>
      <span aria-current="page">${tx(name)}</span>
    </nav>
    <div class="container unit-hero char-hero">
      ${viewer}
      <div class="unit-hero-copy">
        <div class="card-tags">${sideTag(c.side)}${roleTag(c.role)}</div>
        <h1>${tx(name)}</h1>
        <p class="unit-names">${name.ja ? `<span lang="ja">${esc(name.ja)}</span>` : ''}${name.en ? `<span lang="en">${esc(name.en)}</span>` : ''}</p>
        <div class="unit-links">
          <a class="unit-link" href="series.html?id=${encodeURIComponent(c.series)}" style="${accentStyle(c.series)}"><small>소속 작품</small><b>${esc(seriesTitle)}</b></a>
          <a class="unit-link" href="characters.html?series=${encodeURIComponent(c.series)}&amp;side=${isEnemy(c) ? 'enemy' : 'ally'}"><small>분류</small><b>${sideGroup(c)}</b></a>
        </div>
        <p class="unit-summary">${tx(c.desc) || unregistered('설명 미등록')}</p>
        <dl class="quick-facts">
          ${fact('진영', esc(label('side', c.side)))}
          ${c.role ? fact('역할', esc(label('role', c.role))) : ''}
          ${c.voice ? fact('성우 (원작)', `<span lang="ja">${esc(c.voice)}</span>`) : ''}
          ${voiceKo ? fact('성우 (국내)', voiceKo) : ''}
          ${relUnits.length ? fact('관련 로봇', relUnits.slice(0, 4).map((u) => `<a href="unit.html?id=${encodeURIComponent(u.id)}">${tx(u.name)}</a>`).join(', ') + (relUnits.length > 4 ? ` <a href="#units">외 ${relUnits.length - 4}</a>` : '')) : ''}
        </dl>
        <details class="name-panel">
          <summary>명칭 (한국어${releases.length ? '·더빙판' : ''}·일본어·영어)</summary>
          <table class="name-grid"><caption class="sr-only">명칭</caption><tbody>${nameRows}</tbody></table>
        </details>
        <div class="unit-hero-foot">${evidence(c)}</div>
      </div>
    </div>
  </section>
  <nav class="toc-wrap" aria-label="이 페이지의 목차"><div class="container toc">${toc.map(([k, l]) => `<a href="#${k}">${l}</a>`).join('')}</div></nav>

  ${toc.some((x) => x[0] === 'about') ? sec('about', 'NOTE', '참고', `<p class="note">${tx(c.note)}</p>`) : ''}

  ${relUnits.length ? sec('units', 'MECHANICS', '관련 로봇', `<div class="unit-grid">${relUnits.map((u) => unitCard(u, '', {
      types: L.typeLabels(u), team: t(u.group) || '', family: L.familyOf(u)?.linked ? L.familyOf(u).name : '', members: L.memberCountOf(u), combo: L.isCombo(u)
    })).join('')}</div>`, '이 인물이 조종·운용하거나 관련된 로봇입니다. 누르면 로봇 상세 페이지로 이동합니다.') : ''}

  ${relChars.length ? sec('related', 'CONNECTIONS', '관련 등장인물', `<div class="mini-grid">${relChars
      .map(({ x, shared }) => miniChar(x, `${shared.slice(0, 2).map((r) => t(unitById.get(r).name)).join(' · ')}${shared.length > 2 ? ` 외 ${shared.length - 2}` : ''} 관련`))
      .join('')}</div>`, '같은 로봇과 관련된 인물입니다.') : ''}

  ${others.length ? sec('others', 'SAME SERIES', `${esc(seriesTitle)}의 다른 인물`, othersBody) : ''}

  ${sec('sources', 'REFERENCES', '이미지 및 정보 출처', `${sourceRefs(c.sources, sources)}
    <p class="muted small">이 인물 정보의 근거 · 검증 상태(${esc(verifLabel(c.verification, c.series))})입니다. 이미지는 원작 애니메이션 중 사용 권한이 확인된 것만 싣습니다.</p>`)}`;

  setupViewer(root.querySelector('.unit-viewer'), viewImgs);
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
} catch (e) {
  if (e.notFound) errorState(root, '등장인물을 찾을 수 없습니다.', { href: 'characters.html', label: '등장인물 목록으로' });
  else fetchErrorHint(root, e);
}
