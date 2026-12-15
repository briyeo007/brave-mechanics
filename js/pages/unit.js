// 로봇 상세 페이지 (2026-12-15 디자인 리뉴얼 2차)
// 순서: [대표 이미지 뷰어(썸네일·확대) | 이름(한·일·영)·작품·합체 계열·기본 정보·주요 제원·명칭] → 설정·특징 → 변형 형태(이미지 카드) →
//       합체 구성 메카 → 합체 관계(이전 형태·추가 구성원 → 이 로봇 → 다음 형태) → 전체 합체 계보 → 단계별 변형·합체 과정 →
//       무기·필살기 → 관련 등장인물 → 변형·합체 및 필살기 영상 → 출처
// 그 로봇에 해당하지 않거나 데이터가 없는 항목은 비워 두지 않고 숨깁니다(예: 개별 로봇의 합체 구성원, 지원 메카의 영상).
import { getSeriesList, getSeries, getAllUnits, getAllCharacters, getSourcesMap, getGuide, qs, isSafeId, getFamiliesMap } from '../core/data.js';
import { t, label, LABELS } from '../core/i18n.js';
import { renderShell, setMeta, esc, tx, emblem, evidence, sideTag, specTable, sourceRefs, unregistered, loading, errorState, fetchErrorHint, verifLabel } from '../core/ui.js';
import { setPageSeries } from '../core/status.js';
import { imageSlot, isUsable, setupLightbox, licenseText } from '../core/media.js';
import { getVideoIndex, videoLinkCard, setupVideos } from '../core/video.js';
import { videoTypeLabel, dubLabel, isDesignated } from '../core/videotypes.js';
import { buildScene, applyState, drawOverlay } from '../core/scene.js';
import { buildLineage, MEMBER_ROLES } from '../core/lineage.js';
import { seriesAccent, accentStyle } from '../core/seriestheme.js';

renderShell('units');
setupLightbox();
setupVideos();
const root = document.getElementById('app');
loading(root);

const SLOT_LABEL = { main: '대표 이미지', front: '정면', side: '측면', back: '후면' };
const ARROW = '<svg class="flow-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-5-6 6 6-6 6"/></svg>';

try {
  const id = qs('id');
  if (!isSafeId(id)) throw Object.assign(new Error('not found'), { notFound: true });
  const [series, units, chars, sources, vidx, famMap] = await Promise.all([getSeriesList(), getAllUnits(), getAllCharacters(), getSourcesMap(), getVideoIndex(), getFamiliesMap()]);
  const unit = units.find((u) => u.id === id);
  if (!unit) throw Object.assign(new Error('not found'), { notFound: true });

  const L = buildLineage(units, famMap);
  const byId = L.byId;
  const charById = new Map(chars.map((c) => [c.id, c]));
  setPageSeries(unit.series);
  document.documentElement.style.setProperty('--accent', seriesAccent(unit.series));
  const seriesMeta = series.find((s) => s.id === unit.series);
  const seriesDetail = (await getSeries(unit.series))?.detail;
  const releases = seriesDetail?.overview?.koreanReleases || [];
  const seriesTitle = t(seriesMeta?.title);
  // 가이드: 작품 이미지 등록부의 단계 이미지까지 붙여서 읽습니다(getGuide). 못 읽은 가이드는 건너뜁니다.
  const guides = (await Promise.all((unit.guides || []).map((g) => getGuide(g).catch(() => null)))).filter(Boolean);
  const pilots = (unit.pilots || []).map((p) => charById.get(p)).filter(Boolean);
  // 관련 등장인물: 조종·운용 인물 + 같은 작품에서 「관련 기체」로 이 로봇을 가리키는 인물
  const relatedChars = [
    ...pilots,
    ...chars.filter((c) => c.series === unit.series && !pilots.includes(c) && (c.related || []).includes(unit.id))
  ];
  const imgs = unit.images || {};
  // 영상 영역: 합체 형태는 자동으로 보이고, 개별 로봇이라도 사용자 지정 영상이 있으면 보입니다(showVideos: false 면 숨김).
  const showVideos = unit.showVideos === false ? false : L.showVideos(unit) || (vidx.byUnit.get(unit.id) || []).some(isDesignated);
  const unitVideos = showVideos ? vidx.byUnit.get(unit.id) || [] : [];
  const refSrc = (unit.sources || []).map((r) => sources.get(r.id)).filter((x) => x?.url);
  const refDoc = refSrc.find((x) => x.id.startsWith('namu-')) || refSrc[0];
  const ref = refDoc ? { url: refDoc.url, label: `${refDoc.publisher || '출처'}에서 원작 이미지 보기` } : null;

  // 계보
  const members = (unit.members || []).filter((m) => byId.has(m.unit));
  const roleOf = (m) => L.memberRole(unit, m);
  const baseForms = members.filter((m) => roleOf(m) === 'base');
  const added = members.filter((m) => ['added', 'support', 'replace'].includes(roleOf(m)));
  const next = L.nextForms(unit);
  const family = L.familyOf(unit);
  const familyCombos = L.familyCombos(unit);
  const isCombo = L.isCombo(unit);
  const typeLabels = L.typeLabels(unit);
  const stage = L.stageOf(unit);
  const memberCount = L.memberCountOf(unit);

  setMeta(`${t(unit.name)}${unit.name.ja ? ` (${unit.name.ja})` : ''}`, `${t(unit.name)} — ${t(unit.summary)}`);

  const forms = unit.forms || [];
  const weapons = unit.weapons || [];
  const finishers = weapons.filter((w) => w.finisher);
  const normal = weapons.filter((w) => !w.finisher);
  const structureGuide = guides.find((g) => g.kind === 'combine');
  const showForms = forms.length || unit.modes?.length || unit.transformNote;
  const showMembers = isCombo || members.length;
  const showRelation = baseForms.length || added.length || next.length;
  const showLineage = familyCombos.length > 0;
  const showProfile = unit.note || unit.combineNote;

  // ── 대표 이미지 뷰어: 대표 → 형태별 → 정면·측면·후면 → 추가 이미지 (같은 파일은 한 번만) ──
  const viewImgs = [];
  const seen = new Set();
  const pushImg = (img, lbl) => {
    if (!isUsable(img) || seen.has(img.src)) return;
    seen.add(img.src);
    viewImgs.push({ img, label: t(img.caption) || lbl });
  };
  pushImg(imgs.main, SLOT_LABEL.main);
  forms.forEach((f) => pushImg(imgs[`form:${f.id}`], t(f.name)));
  Object.entries(imgs).forEach(([k, v]) => pushImg(v, SLOT_LABEL[k] || t(forms.find((f) => `form:${f.id}` === k)?.name) || '이미지'));
  (unit.gallery || []).forEach((g) => pushImg(g, '이미지'));

  // 주요 제원: 값이 있는 첫 형태의 제원 최대 4개
  const specForm = forms.find((f) => (f.specs || []).some((s) => s.value != null));
  const keySpecs = (specForm?.specs || []).filter((s) => s.value != null).slice(0, 4);

  // 목차는 실제로 보이는 섹션만
  const toc = [
    ['profile', '설정·특징', showProfile],
    ['forms', '변형 형태', showForms],
    ['members', '합체 구성 메카', showMembers],
    ['relation', '합체 관계', showRelation],
    ['lineage', '합체 계보', showLineage],
    ['steps', '변형·합체 과정', guides.length],
    ['weapons', '무기·필살기', weapons.length],
    ['characters', '관련 인물', relatedChars.length],
    ['videos', `영상 <span class="count">${unitVideos.length}</span>`, showVideos],
    ['sources', '출처', true]
  ].filter((x) => x[2]);

  // 이미지 썸네일(원본 비율 유지) 또는 엠블럼
  const thumbOf = (u) => (isUsable(u.images?.main) ? `<img src="${esc(u.images.main.src)}" alt="" loading="lazy" decoding="async">` : emblem(u, 'sm'));

  const node = (u, { cls = '', note = '' } = {}) => {
    if (!u) return '';
    return `<a class="lin-node ${cls}${u.id === unit.id ? ' is-current' : ''}" href="unit.html?id=${encodeURIComponent(u.id)}" title="${esc(t(u.name))}">
      <span class="lin-thumb" aria-hidden="true">${thumbOf(u)}</span><span>${tx(u.name)}</span>${note ? `<small>${esc(note)}</small>` : ''}</a>`;
  };

  // 작은 로봇 카드 (합체 구성 메카·합체 관계)
  const miniCard = (u, { note = '', color = '', current = false } = {}) => {
    if (!u) return '';
    return `<a class="mini-card${current ? ' is-current' : ''}${u.side === 'enemy' ? ' is-enemy' : ''}" href="unit.html?id=${encodeURIComponent(u.id)}"${color ? ` style="--swatch:${esc(color)}"` : ''}>
      <span class="mini-visual" aria-hidden="true">${thumbOf(u)}</span>
      <span class="mini-body">
        <strong>${tx(u.name)}</strong>
        ${u.name?.ja ? `<small lang="ja">${esc(u.name.ja)}</small>` : ''}
        ${note ? `<span class="mini-note">${color ? '<i class="swatch" style="--c:var(--swatch)"></i>' : ''}${esc(note)}</span>` : ''}
      </span>
    </a>`;
  };

  /** 합체 한 줄: 구성원 + 구성원 → 결과 */
  function equation(c) {
    const ms = (c.members || []).filter((m) => byId.has(m.unit));
    const parts = ms.map((m) => {
      const r = L.memberRole(c, m);
      const note = r === 'member' ? (m.slot ? t(m.slot) : '') : MEMBER_ROLES[r] + (r === 'replace' && m.replaces && byId.has(m.replaces) ? ` (${t(byId.get(m.replaces).name)} 대신)` : '');
      return node(byId.get(m.unit), { note });
    });
    const meta = [L.typeLabels(c).join(' · '), c.combineName ? `${t(c.combineName)}` : '', `합체 단계 ${L.stageOf(c)}`, `구성원 ${L.memberCountOf(c)}`, c.directCombine ? '중간 형태를 거치지 않는 직접 합체도 있음' : ''].filter(Boolean).join(' · ');
    return `<div class="lineage-row${c.id === unit.id ? ' is-current' : ''}">
      <div class="lin-parts">${parts.length ? parts.join('<span class="lin-op" aria-label="더하기">+</span>') : `<span class="muted small">구성 메카 ${unregistered('미등록')}</span>`}</div>
      <span class="lin-op arrow" aria-label="합체하면">${ARROW}</span>${node(c, { cls: 'is-result' })}
      <p class="lin-meta">${esc(meta)}</p>
    </div>`;
  }

  const viewer = viewImgs.length
    ? `<div class="unit-viewer">
        <button type="button" class="unit-stage" aria-label="${esc(viewImgs[0].label)} 이미지 확대 보기">
          <img class="unit-stage-bg" src="${esc(viewImgs[0].img.src)}" alt="" aria-hidden="true">
          <img class="unit-stage-img" src="${esc(viewImgs[0].img.src)}" alt="${esc(t(viewImgs[0].img.alt) || t(unit.name))}" fetchpriority="high" decoding="async">
          <span class="unit-stage-zoom" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4M11 8v6M8 11h6"/></svg>확대</span>
          ${viewImgs.length > 1 ? `<span class="unit-stage-count mono" aria-hidden="true">1 / ${viewImgs.length}</span>` : ''}
        </button>
        <p class="unit-stage-cap"><span>${esc(viewImgs[0].label)}</span><small>${esc(licenseText(viewImgs[0].img))}</small></p>
        ${viewImgs.length > 1 ? `<div class="unit-thumbs" role="group" aria-label="이미지 고르기">${viewImgs
          .map((v, i) => `<button type="button" class="unit-thumb" data-i="${i}" aria-pressed="${i === 0}" aria-label="${esc(v.label)}"><img src="${esc(v.img.src)}" alt="" loading="lazy" decoding="async"></button>`)
          .join('')}</div>` : ''}
        <div hidden>${viewImgs
          .map((v) => `<button type="button" data-zoom="${esc(v.img.src)}" data-gallery="unit-view" data-caption="${esc(v.label)}" data-credit="${esc(licenseText(v.img))}" data-source="${esc(v.img.sourceUrl || '')}" tabindex="-1"><img alt="${esc(t(v.img.alt) || v.label)}"></button>`)
          .join('')}</div>
      </div>`
    : `<div class="unit-viewer is-empty">
        <div class="unit-stage">${emblem(unit, 'lg')}</div>
        <p class="unit-stage-cap"><span>대표 이미지 미등록 · 원작 애니메이션 이미지 중 사용 권한이 확인된 것만 게시합니다.${ref ? ` <a href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer">${esc(ref.label)} ↗</a>` : ''}</span></p>
      </div>`;

  const nameRows = [
    `<tr><th scope="row">한국어 <small>원작 음역</small></th><td>${esc(unit.name.koOrig || unit.name.ko || '') || unregistered()}</td></tr>`,
    ...releases.map((r) => {
      const dub = unit.dubNames?.[r.version];
      if (!dub) return '';
      const differs = t(dub) !== (unit.name.koOrig || unit.name.ko);
      return `<tr><th scope="row">${tx(r.label)} <small>${tx(r.title)}</small></th><td>${tx(dub)}${differs ? ' <span class="tag tag-warn">원작명과 다름</span>' : ''}</td></tr>`;
    }),
    `<tr><th scope="row">日本語 <small>원작</small></th><td lang="ja">${esc(unit.name.ja || '') || unregistered()}</td></tr>`,
    `<tr><th scope="row">English</th><td lang="en">${esc(unit.name.en || '') || unregistered()}</td></tr>`
  ].join('');

  const fact = (k, v) => (v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '');
  const hero = `
  <section class="unit-banner">
    <div class="unit-banner-bg" aria-hidden="true">${viewImgs.length ? `<img src="${esc(viewImgs[0].img.src)}" alt="">` : ''}</div>
    <nav class="container breadcrumb" aria-label="현재 위치">
      <a href="./">홈</a><span>/</span>
      <a href="series.html?id=${encodeURIComponent(unit.series)}">${esc(seriesTitle)}</a><span>/</span>
      <a href="units.html?series=${encodeURIComponent(unit.series)}">로봇 도감</a><span>/</span>
      <span aria-current="page">${tx(unit.name)}</span>
    </nav>
    <div class="container unit-hero">
      ${viewer}
      <div class="unit-hero-copy">
        <div class="card-tags">${sideTag(unit.side)}${typeLabels.map((x) => `<span class="tag tag-type">${esc(x)}</span>`).join('')}</div>
        <h1>${tx(unit.name)}</h1>
        <p class="unit-names">${unit.name.ja ? `<span lang="ja">${esc(unit.name.ja)}</span>` : ''}${unit.name.en ? `<span lang="en">${esc(unit.name.en)}</span>` : ''}</p>
        <div class="unit-links">
          <a class="unit-link" href="series.html?id=${encodeURIComponent(unit.series)}" style="${accentStyle(unit.series)}"><small>소속 작품</small><b>${esc(seriesTitle)}</b></a>
          ${family?.linked ? `<a class="unit-link" href="units.html?family=${encodeURIComponent(family.key)}&amp;series=${encodeURIComponent(unit.series)}"><small>합체 계열</small><b>${esc(family.name)}</b></a>` : ''}
        </div>
        <p class="unit-summary">${tx(unit.summary) || unregistered('설명 미등록')}</p>
        ${keySpecs.length ? `<div class="key-specs" aria-label="주요 제원">${keySpecs
          .map((s) => `<div class="key-spec"><small>${tx(s.label) || esc(s.key)}</small><b>${esc(typeof s.value === 'number' ? s.value.toLocaleString('ko-KR') : s.value)}<span>${esc(s.uom || '')}</span></b></div>`)
          .join('')}<p class="key-spec-note">${esc(t(specForm.name))} 기준 · 전체 제원은 <a href="#forms">변형 형태</a></p></div>` : ''}
        <dl class="quick-facts">
          ${fact('소속·팀', tx(unit.group) || esc(label('side', unit.side)))}
          ${fact('분류', typeLabels.map(esc).join(', '))}
          ${members.length ? fact('합체 단계 · 구성원 수', `${stage}단계 · ${memberCount}기`) : ''}
          ${unit.combineName ? fact('합체명', `${tx(unit.combineName)} <span lang="ja" class="muted">${esc(unit.combineName.ja || '')}</span>`) : ''}
          ${unit.voice ? fact('성우 (원작)', `<span lang="ja">${esc(unit.voice)}</span>`) : ''}
          ${unit.voiceKo ? fact('성우 (국내)', esc(typeof unit.voiceKo === 'string' ? unit.voiceKo : Object.values(unit.voiceKo).join(', '))) : ''}
          ${pilots.length ? fact('조종·운용', pilots.map((p) => `<a href="series.html?id=${encodeURIComponent(p.series)}#char-${encodeURIComponent(p.id)}">${tx(p.name)}</a>`).join(', ')) : ''}
        </dl>
        <details class="name-panel">
          <summary>명칭 (한국어·더빙판·일본어·영어)</summary>
          <table class="name-grid"><caption class="sr-only">명칭</caption><tbody>${nameRows}</tbody></table>
        </details>
        <div class="unit-hero-foot">
          ${evidence(unit)}
          <span class="unit-hero-actions">
            ${showLineage ? '<a class="btn btn-sm" href="#lineage">합체 계보</a>' : ''}
            ${unitVideos.length ? '<a class="btn btn-sm btn-primary" href="#videos">영상 보기</a>' : ''}
          </span>
        </div>
      </div>
    </div>
  </section>`;

  const sec = (sid, kicker, title, body, sub = '') => `
  <section class="container section unit-sec" id="${sid}">
    <header class="section-head"><p class="kicker">${kicker}</p><h2>${title}</h2>${sub ? `<p class="muted">${sub}</p>` : ''}</header>
    ${body}
  </section>`;

  const formCard = (f) => {
    const img = imgs[`form:${f.id}`];
    return `<article class="form-card">
      ${isUsable(img) ? imageSlot(img, { label: t(f.name), ratio: '4 / 3', gallery: 'unit-forms' }) : ''}
      <div class="form-card-body">
        <p class="kicker">${esc(String(f.kind).toUpperCase())} MODE · ${esc(label('formKind', f.kind))}</p>
        <h3>${tx(f.name)}</h3>
        ${f.desc ? `<p>${tx(f.desc)}</p>` : ''}
        ${f.specs?.length ? specTable(f.specs) : ''}
      </div>
    </article>`;
  };

  const weaponCard = (w) => `
    <article class="weapon-card${w.finisher ? ' is-finisher' : ''}">
      ${isUsable(w.image) ? imageSlot(w.image, { label: t(w.name), ratio: '16 / 9', gallery: 'unit-weapons' }) : ''}
      <div class="weapon-card-body">
        <span class="weapon-kind">${w.finisher ? '필살기' : '무장 · 기술'}</span>
        <h3>${tx(w.name)}</h3>
        ${w.name.ja ? `<p class="weapon-ja" lang="ja">${esc(w.name.ja)}</p>` : ''}
        ${w.dubNames ? `<p class="small dub-line">${Object.entries(w.dubNames).map(([k, v]) => `<span class="dub"><small>${esc(t(releases.find((r) => r.version === k)?.label) || k)}</small> ${tx(v)}</span>`).join('')}</p>` : ''}
        ${w.desc ? `<p class="weapon-desc">${tx(w.desc)}</p>` : ''}
        ${w.related?.length ? `<p class="small weapon-rel">연계 · ${w.related.map((r) => (byId.has(r) ? `<a href="unit.html?id=${encodeURIComponent(r)}">${tx(byId.get(r).name)}</a>` : esc(r))).join(', ')}</p>` : ''}
      </div>
    </article>`;

  // 단계별 과정: 단계 이미지(가이드 대상 이미지)가 있으면 그 이미지, 없으면 자체 제작 도면을 작게 그립니다.
  const stepThumb = (g, gi, s, si) => {
    const img = [s.images?.after, s.images?.before].find(isUsable);
    if (img) return `<span class="step-thumb is-photo"><img src="${esc(img.src)}" alt="${esc(t(img.alt) || t(s.title))}" loading="lazy" decoding="async"></span>`;
    return g.viewBox && g.parts ? `<span class="step-thumb"><svg class="step-mini" data-g="${gi}" data-s="${si}" role="img" aria-label="${esc(t(s.title))} 도면"></svg></span>` : '';
  };
  const stepGuide = (g, gi) => `
    <article class="step-guide">
      <header class="step-guide-head">
        <div>
          <span class="tag tag-combo">${esc(LABELS.guideKind[g.kind] || g.kind)}</span>
          ${g.orderVerified === false ? '<span class="tag tag-warn">순서 미확인</span>' : ''}
          <h3>${tx(g.title)}</h3>
          ${g.summary ? `<p class="muted">${tx(g.summary)}</p>` : ''}
        </div>
        <a class="btn btn-sm" href="guide.html?id=${encodeURIComponent(g.id)}">가이드 뷰어로 보기 <span class="arrow" aria-hidden="true">→</span></a>
      </header>
      <ol class="step-strip">${(g.steps || [])
        .map((s, si) => `<li class="step-card">
          <a href="guide.html?id=${encodeURIComponent(g.id)}&amp;step=${si + 1}">
            ${stepThumb(g, gi, s, si)}
            <span class="step-no mono">STEP ${String(si + 1).padStart(2, '0')}</span>
            <strong>${tx(s.title)}</strong>
            ${s.body ? `<span class="step-body">${tx(s.body)}</span>` : ''}
          </a>
        </li>`)
        .join('')}</ol>
    </article>`;

  const charCard = (c) => `
    <a class="mini-card char-mini${c.side === 'enemy' ? ' is-enemy' : ''}" href="series.html?id=${encodeURIComponent(c.series)}#char-${encodeURIComponent(c.id)}">
      <span class="mini-visual is-portrait" aria-hidden="true">${isUsable(c.image) ? `<img src="${esc(c.image.src)}" alt="" loading="lazy" decoding="async">` : `<span class="mini-initial">${esc(t(c.name).slice(0, 1))}</span>`}</span>
      <span class="mini-body">
        <strong>${tx(c.name)}</strong>
        ${c.name?.ja ? `<small lang="ja">${esc(c.name.ja)}</small>` : ''}
        <span class="mini-note">${pilots.includes(c) ? '조종·운용' : '관련 인물'}${c.role ? ` · ${esc(label('role', c.role))}` : ''}</span>
      </span>
    </a>`;

  const tc = (v) => (v.start ? `${Math.floor(v.start / 60)}:${String(v.start % 60).padStart(2, '0')}부터` : '');

  root.innerHTML = `
  ${hero}
  <nav class="toc-wrap" aria-label="이 페이지의 목차"><div class="container toc">${toc.map(([k, l]) => `<a href="#${k}">${l}</a>`).join('')}</div></nav>

  ${showProfile ? sec('profile', 'PROFILE', '설정 및 특징', `
    ${unit.note ? `<p class="note">${tx(unit.note)}</p>` : ''}
    ${unit.combineNote ? `<p class="note"><strong>합체 설명</strong> · ${tx(unit.combineNote)}</p>` : ''}`) : ''}

  ${showForms ? sec('forms', 'FORMS', '변형 형태', `
    ${forms.length ? `<div class="form-cards">${forms.map(formCard).join('')}</div>` : ''}
    ${unit.modes?.length ? `<p class="small">변형 형태 · ${unit.modes.map((m) => `<span class="tag">${tx(m)}</span>`).join(' ')}</p>` : ''}
    ${unit.transformNote ? `<p class="note"><strong>변형 구조</strong> · ${tx(unit.transformNote)}</p>` : ''}`) : ''}

  ${showMembers ? sec('members', 'MEMBERS', '합체 구성 메카', `
    ${members.length ? `<div class="mini-grid">${members.map((m) => miniCard(byId.get(m.unit), { note: `${MEMBER_ROLES[roleOf(m)]}${m.slot ? ` · ${t(m.slot)}` : ''}`, color: m.color || '' })).join('')}</div>` : `<p>구성 메카 ${unregistered('미등록')}</p>`}
    ${structureGuide ? `<div class="panel combo-map">
        <h3 class="h-sub">담당 부위 색상 도면</h3>
        <div class="combo-frame"><svg id="combo-svg" role="img" aria-label="${tx(unit.name)} 담당 부위 색상 도면"></svg></div>
        <ul class="part-legend static">${structureGuide.parts.map((p) => `<li><span><i style="--c:${esc(p.color)}" class="${p.dashed ? 'dashed' : ''}"></i>${tx(p.label)}</span></li>`).join('')}</ul>
        <p class="small"><a href="guide.html?id=${encodeURIComponent(structureGuide.id)}">단계별로 보기 →</a></p>
      </div>` : ''}
    ${unit.separationNote ? `<p class="note"><strong>합체 해제·분리</strong> · ${tx(unit.separationNote)}</p>` : ''}`, '카드를 누르면 그 로봇의 상세 페이지로 이동합니다.') : ''}

  ${showRelation ? sec('relation', 'COMBINATION FLOW', '합체 관계', `
    <div class="rel-flow">
      ${baseForms.length || added.length ? `<div class="rel-col">
          ${baseForms.length ? `<h3>이전 합체 형태</h3><div class="rel-cards">${baseForms.map((m) => miniCard(byId.get(m.unit), { note: L.typeLabels(byId.get(m.unit)).join(' · ') })).join('')}</div>` : ''}
          ${added.length ? `<h3>${baseForms.length ? '+ ' : ''}추가 합체 구성원</h3><div class="rel-cards">${added.map((m) => miniCard(byId.get(m.unit), { note: MEMBER_ROLES[roleOf(m)] })).join('')}</div>` : ''}
        </div>${ARROW}` : ''}
      <div class="rel-col is-current"><h3>이 로봇</h3><div class="rel-cards">${miniCard(unit, { note: typeLabels.join(' · '), current: true })}</div></div>
      ${next.length ? `${ARROW}<div class="rel-col"><h3>다음 합체 형태</h3><div class="rel-cards">${next.map((u) => miniCard(u, { note: L.typeLabels(u).join(' · ') })).join('')}</div></div>` : ''}
    </div>`, '이전 합체 형태에 구성원이 더해져 이 로봇이 되고, 이 로봇은 다음 합체 형태에 들어갑니다.') : ''}

  ${showLineage ? sec('lineage', 'LINEAGE', '전체 합체 계보', `<div class="lineage-rows">${familyCombos.map(equation).join('')}</div>`, `${esc(family?.name || '')} · 이미지나 이름을 누르면 그 로봇 페이지로 이동합니다.`) : ''}

  ${guides.length ? sec('steps', 'STEP BY STEP', '단계별 변형·합체 과정', guides.map(stepGuide).join(''), '원작 애니메이션의 변형·합체 장면과 설정을 바탕으로 자체 제작한 도면입니다. 단계를 누르면 가이드 뷰어에서 크게 볼 수 있습니다.') : ''}

  ${weapons.length ? sec('weapons', 'ARMAMENT', '무기 및 필살기', `
    ${finishers.length ? `<div class="group-head"><h3>필살기</h3><span class="count">${finishers.length}</span></div><div class="weapon-grid">${finishers.map(weaponCard).join('')}</div>` : ''}
    ${normal.length ? `<div class="group-head"><h3>무장 · 기술</h3><span class="count">${normal.length}</span></div><div class="weapon-grid">${normal.map(weaponCard).join('')}</div>` : ''}`) : ''}

  ${relatedChars.length ? sec('characters', 'CHARACTERS', '관련 등장인물', `<div class="mini-grid">${relatedChars.map(charCard).join('')}</div>`, '누르면 작품 페이지의 등장인물 카드로 이동합니다.') : ''}

  ${showVideos ? sec('videos', 'ANIME SCENES', '변형·합체 및 필살기 영상', unitVideos.length
      ? `<div class="video-grid unit-videos">${unitVideos.map((v) => `<div class="video-item">
          <div class="video-tags"><span class="tag tag-strong">${esc(videoTypeLabel(v))}</span>${dubLabel(v) ? `<span class="tag">${esc(dubLabel(v))}</span>` : ''}${isDesignated(v) ? '<span class="tag">사용자 지정</span>' : ''}${tc(v) ? `<span class="tag mono">${tc(v)}</span>` : ''}</div>
          ${videoLinkCard(v)}</div>`).join('')}</div>`
      : `<p class="video-none">${unregistered('영상 미등록')}</p>`, '원작 애니메이션의 변형·합체·무기·필살기 장면을 모은 YouTube 영상입니다. 누르면 YouTube 새 탭에서 열립니다(시작 시각이 있으면 그 위치부터).') : ''}

  ${sec('sources', 'REFERENCES', '이미지 및 정보 출처', `${sourceRefs(unit.sources, sources)}
    <p class="muted small">별도 배지가 없는 항목은 이 기체 전체의 근거(${esc(label('basis', unit.basis))}) · 검증 상태(${esc(verifLabel(unit.verification, unit.series))})를 따릅니다. 이미지는 원작 애니메이션 중 사용 권한이 확인된 것만 싣습니다.</p>`)}`;

  // 부위 색상 도면(완성 형태)
  if (structureGuide) {
    const svg = root.querySelector('#combo-svg');
    if (svg) {
      const scene = buildScene(svg, structureGuide, 'u');
      applyState(scene, structureGuide.steps[structureGuide.steps.length - 1], { animate: false });
    }
  }
  // 단계별 작은 도면
  root.querySelectorAll('svg.step-mini').forEach((svg) => {
    const g = guides[+svg.dataset.g];
    const s = g?.steps?.[+svg.dataset.s];
    if (!s) return;
    try {
      const scene = buildScene(svg, g, `m${svg.dataset.g}-${svg.dataset.s}-`);
      applyState(scene, s, { animate: false });
      drawOverlay(scene, s, false);
    } catch {
      svg.closest('.step-thumb')?.remove();
    }
  });

  setupViewer(root.querySelector('.unit-viewer:not(.is-empty)'), viewImgs);
  // 내용을 나중에 그리므로 주소의 #구역(예: 로봇 도감의 「합체 계보 보기」 → #lineage)으로 직접 이동합니다.
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
} catch (e) {
  if (e.notFound) errorState(root, '로봇을 찾을 수 없습니다.', { href: 'units.html', label: '로봇 도감으로' });
  else fetchErrorHint(root, e);
}

// 대표 이미지 뷰어: 썸네일을 누르면 큰 이미지가 바뀌고, 큰 이미지를 누르면 확대 보기(라이트박스, 전체 이미지 이전/다음)
function setupViewer(el, list) {
  if (!el) return;
  const stage = el.querySelector('.unit-stage');
  const main = el.querySelector('.unit-stage-img');
  const bg = el.querySelector('.unit-stage-bg');
  const cap = el.querySelector('.unit-stage-cap');
  const count = el.querySelector('.unit-stage-count');
  const thumbs = [...el.querySelectorAll('.unit-thumb')];
  const zooms = [...el.querySelectorAll('[data-zoom]')];
  let cur = 0;
  const show = (i) => {
    cur = (i + list.length) % list.length;
    const { img, label: lbl } = list[cur];
    main.src = img.src;
    main.alt = t(img.alt) || lbl;
    bg.src = img.src;
    cap.innerHTML = `<span>${esc(lbl)}</span><small>${esc(licenseText(img))}</small>`;
    stage.setAttribute('aria-label', `${lbl} 이미지 확대 보기`);
    if (count) count.textContent = `${cur + 1} / ${list.length}`;
    thumbs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === cur)));
    const tb = thumbs[cur];
    if (tb) tb.parentElement.scrollLeft = tb.offsetLeft - (tb.parentElement.clientWidth - tb.offsetWidth) / 2;
  };
  stage.addEventListener('click', () => zooms[cur]?.click());
  thumbs.forEach((b, k) => b.addEventListener('click', () => show(k)));
  el.addEventListener('keydown', (e) => {
    if (!e.target.closest('.unit-thumbs, .unit-stage')) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    show(cur + (e.key === 'ArrowRight' ? 1 : -1));
    (thumbs[cur] || stage).focus();
  });
  // 좌우로 밀어 넘기기
  let x0 = null;
  stage.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (x0 == null || list.length < 2) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) { e.preventDefault(); show(cur + (dx < 0 ? 1 : -1)); }
  });
}
