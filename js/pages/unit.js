// 로봇 상세 페이지
// 순서: 대표 이미지·이름(한·일·영)·작품·소속/분류·기본 프로필 → 설정·특징 → 변형 형태 → 합체 구성원 → 이전 합체 형태 →
//       추가 합체 구성원 → 다음 합체 형태 → 전체 합체 계보 → 무기·필살기 → 단계별 가이드 → 변형·합체 및 필살기 영상 → 출처
// 그 로봇에 해당하지 않는 항목은 비워 두지 않고 숨깁니다(예: 개별 로봇의 합체 구성원, 지원 메카의 영상).
import { getSeriesList, getSeries, getAllUnits, getAllCharacters, getSourcesMap, loadJSON, qs, isSafeId, getFamiliesMap } from '../core/data.js';
import { t, label, LABELS } from '../core/i18n.js';
import { renderShell, setMeta, esc, tx, emblem, evidence, sideTag, specTable, sourceRefs, unregistered, loading, errorState, fetchErrorHint } from '../core/ui.js';
import { imageSlot, isUsable, setupLightbox, galleryGrid } from '../core/media.js';
import { getVideoIndex, videoLinkCard, setupVideos } from '../core/video.js';
import { videoTypeLabel, dubLabel, isDesignated } from '../core/videotypes.js';
import { buildScene, applyState } from '../core/scene.js';
import { buildLineage, MEMBER_ROLES } from '../core/lineage.js';

renderShell('units');
setupLightbox();
setupVideos();
const root = document.getElementById('app');
loading(root);

try {
  const id = qs('id');
  if (!isSafeId(id)) throw Object.assign(new Error('not found'), { notFound: true });
  const [series, units, chars, sources, vidx, famMap] = await Promise.all([getSeriesList(), getAllUnits(), getAllCharacters(), getSourcesMap(), getVideoIndex(), getFamiliesMap()]);
  const unit = units.find((u) => u.id === id);
  if (!unit) throw Object.assign(new Error('not found'), { notFound: true });

  const L = buildLineage(units, famMap);
  const byId = L.byId;
  const charById = new Map(chars.map((c) => [c.id, c]));
  const seriesMeta = series.find((s) => s.id === unit.series);
  const seriesDetail = (await getSeries(unit.series))?.detail;
  const releases = seriesDetail?.overview?.koreanReleases || [];
  const seriesTitle = t(seriesMeta?.title);
  const guides = await Promise.all((unit.guides || []).map((g) => loadJSON(`data/guides/${g}.json`)));
  const pilots = (unit.pilots || []).map((p) => charById.get(p)).filter(Boolean);
  const imgs = unit.images || {};
  const photos = (unit.gallery || []).filter((g) => isUsable(g) && g !== unit.images?.main);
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
  const showLineage = familyCombos.length > 0;

  // 목차는 실제로 보이는 섹션만
  const toc = [
    ['profile', '설정·특징', true],
    ['forms', '변형 형태', showForms],
    ['members', '합체 구성원', showMembers],
    ['prev', '이전 합체 형태', baseForms.length],
    ['added', '추가 구성원', added.length],
    ['next', '다음 합체 형태', next.length],
    ['lineage', '전체 합체 계보', showLineage],
    ['weapons', '무기·필살기', weapons.length],
    ['guides', '단계별 가이드', guides.length],
    ['visual', '이미지', photos.length],
    ['toy', '애니 vs 완구', unit.toyDiff?.length],
    ['videos', `영상 <span class="count">${unitVideos.length}</span>`, showVideos],
    ['sources', '출처', true]
  ].filter((x) => x[2]);

  const node = (u, { cls = '', note = '' } = {}) => {
    if (!u) return '';
    const img = isUsable(u.images?.main) ? `<img src="${esc(u.images.main.src)}" alt="" loading="lazy" decoding="async">` : emblem(u, 'sm');
    return `<a class="lin-node ${cls}${u.id === unit.id ? ' is-current' : ''}" href="unit.html?id=${encodeURIComponent(u.id)}" title="${esc(t(u.name))}">
      <span class="lin-thumb" aria-hidden="true">${img}</span><span>${tx(u.name)}</span>${note ? `<small>${esc(note)}</small>` : ''}</a>`;
  };
  const chips = (list, noteOf = () => '') => `<div class="lin-chips">${list.map((x) => node(x.u, { note: noteOf(x) })).join('')}</div>`;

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
      ${parts.length ? parts.join('<span class="lin-op" aria-label="더하기">+</span>') : `<span class="muted small">구성 메카 ${unregistered('확인 중')}</span>`}
      <span class="lin-op arrow" aria-label="합체하면">→</span>${node(c, { cls: 'is-result' })}
      <p class="lin-meta">${esc(meta)}</p>
    </div>`;
  }

  const hero = `
  <section class="container unit-hero">
    <div class="unit-hero-visual blueprint-frame">
      ${isUsable(imgs.main) ? imageSlot(imgs.main, { label: '대표 이미지', ratio: '1 / 1', gallery: 'unit' }) : `${emblem(unit, 'lg')}<p class="img-note small">대표 이미지 미등록 · 원작 애니메이션 이미지 중 사용 권한이 확인된 것만 게시합니다.${ref ? ` <a href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer">${esc(ref.label)} ↗</a>` : ''}</p>`}
    </div>
    <div class="unit-hero-copy">
      <div class="card-tags">${sideTag(unit.side)}${typeLabels.map((x) => `<span class="tag tag-type">${esc(x)}</span>`).join('')}</div>
      <h1>${tx(unit.name)}</h1>
      <table class="name-grid">
        <caption class="sr-only">명칭</caption>
        <tbody>
          <tr><th scope="row">한국어 <small>원작 음역</small></th><td>${esc(unit.name.koOrig || unit.name.ko || '') || unregistered()}</td></tr>
          ${releases
            .map((r) => {
              const dub = unit.dubNames?.[r.version];
              if (!dub) return '';
              const differs = t(dub) !== (unit.name.koOrig || unit.name.ko);
              return `<tr><th scope="row">${tx(r.label)} <small>${tx(r.title)}</small></th><td>${tx(dub)}${differs ? ' <span class="tag tag-warn">원작명과 다름</span>' : ''}</td></tr>`;
            })
            .join('')}
          <tr><th scope="row">日本語 <small>원작</small></th><td lang="ja">${esc(unit.name.ja || '') || unregistered()}</td></tr>
          <tr><th scope="row">English</th><td lang="en">${esc(unit.name.en || '') || unregistered()}</td></tr>
        </tbody>
      </table>
      <dl class="quick-facts">
        <div><dt>등장 작품</dt><dd><a href="series.html?id=${encodeURIComponent(unit.series)}">${esc(seriesTitle)}</a></dd></div>
        <div><dt>소속·팀</dt><dd>${tx(unit.group) || label('side', unit.side)}</dd></div>
        <div><dt>분류</dt><dd>${typeLabels.map(esc).join(', ')}</dd></div>
        ${family?.linked ? `<div><dt>합체 계열</dt><dd><a href="units.html?family=${encodeURIComponent(family.key)}&amp;series=${encodeURIComponent(unit.series)}">${esc(family.name)}</a></dd></div>` : ''}
        ${members.length ? `<div><dt>합체 단계 · 구성원 수</dt><dd>${stage}단계 · ${memberCount}기</dd></div>` : ''}
        ${unit.combineName ? `<div><dt>합체명</dt><dd>${tx(unit.combineName)} <span lang="ja" class="muted">${esc(unit.combineName.ja || '')}</span></dd></div>` : ''}
        ${unit.voice ? `<div><dt>성우 (원작)</dt><dd lang="ja">${esc(unit.voice)}</dd></div>` : ''}
        ${unit.voiceKo ? `<div><dt>성우 (국내)</dt><dd>${esc(typeof unit.voiceKo === 'string' ? unit.voiceKo : Object.values(unit.voiceKo).join(', '))}</dd></div>` : ''}
        ${pilots.length ? `<div><dt>조종·운용</dt><dd>${pilots.map((p) => `<a href="series.html?id=${encodeURIComponent(p.series)}#characters">${tx(p.name)}</a>`).join(', ')}</dd></div>` : ''}
      </dl>
      ${evidence(unit)}
    </div>
  </section>`;

  const sec = (sid, kicker, title, body, sub = '') => `
  <section class="container section" id="${sid}">
    <header class="section-head"><p class="kicker mono">${kicker}</p><h2>${title}</h2>${sub ? `<p class="muted">${sub}</p>` : ''}</header>
    ${body}
  </section>`;

  root.innerHTML = `
  <nav class="container breadcrumb" aria-label="현재 위치">
    <a href="./">홈</a><span>/</span>
    <a href="series.html?id=${encodeURIComponent(unit.series)}">${esc(seriesTitle)}</a><span>/</span>
    <a href="units.html?series=${encodeURIComponent(unit.series)}">로봇 도감</a><span>/</span>
    <span aria-current="page">${tx(unit.name)}</span>
  </nav>
  ${hero}
  <nav class="container toc" aria-label="이 페이지의 목차">${toc.map(([k, l]) => `<a href="#${k}">${l}</a>`).join('')}</nav>

  ${sec('profile', 'A · PROFILE', '설정 및 특징', `
    <p class="lead">${tx(unit.summary) || unregistered('설명 미등록')}</p>
    ${unit.note ? `<p class="note">${tx(unit.note)}</p>` : ''}
    ${unit.combineNote ? `<p class="note"><strong>합체 설명</strong> · ${tx(unit.combineNote)}</p>` : ''}`)}

  ${showForms ? sec('forms', 'B · FORMS', '변형 형태', `
    ${forms.length ? `<div class="form-grid">${forms.map((f) => `
      <article class="panel form-panel">
        <p class="kicker mono">${esc(String(f.kind).toUpperCase())} MODE · ${esc(label('formKind', f.kind))}</p>
        <h3>${tx(f.name)}</h3>
        ${f.desc ? `<p>${tx(f.desc)}</p>` : ''}
        ${specTable(f.specs)}
      </article>`).join('')}</div>` : ''}
    ${unit.modes?.length ? `<p class="small">변형 형태 · ${unit.modes.map((m) => `<span class="tag">${tx(m)}</span>`).join(' ')}</p>` : ''}
    ${unit.transformNote ? `<p class="note"><strong>변형 구조</strong> · ${tx(unit.transformNote)}</p>` : ''}`) : ''}

  ${showMembers ? sec('members', 'C · MEMBERS', '합체 구성원', `
    ${members.length ? chips(members.map((m) => ({ u: byId.get(m.unit), m })), ({ m }) => `${MEMBER_ROLES[roleOf(m)]}${m.slot ? ` · ${t(m.slot)}` : ''}`) : `<p>구성 메카 ${unregistered('확인 중')}</p>`}
    ${structureGuide ? `<div class="panel combo-map">
        <h3 class="h-sub">담당 부위 색상 도면</h3>
        <div class="blueprint-frame combo-frame"><svg id="combo-svg" role="img" aria-label="${tx(unit.name)} 담당 부위 색상 도면"></svg></div>
        <ul class="part-legend static">${structureGuide.parts.map((p) => `<li><span><i style="--c:${esc(p.color)}" class="${p.dashed ? 'dashed' : ''}"></i>${tx(p.label)}</span></li>`).join('')}</ul>
        <p class="small"><a href="guide.html?id=${encodeURIComponent(structureGuide.id)}">단계별로 보기 →</a></p>
      </div>` : ''}
    ${unit.separationNote ? `<p class="note"><strong>합체 해제·분리</strong> · ${tx(unit.separationNote)}</p>` : ''}`) : ''}

  ${baseForms.length ? sec('prev', 'C2 · PREVIOUS FORM', '이전 합체 형태', chips(baseForms.map((m) => ({ u: byId.get(m.unit) })), ({ u }) => L.typeLabels(u).join(' · ')), '이 형태가 만들어지기 전 단계의 합체 형태입니다.') : ''}
  ${added.length ? sec('added', 'C3 · ADDED MEMBERS', '추가 합체 구성원', chips(added.map((m) => ({ u: byId.get(m.unit), m })), ({ m }) => MEMBER_ROLES[roleOf(m)]), '이전 합체 형태에 새로 더해지는 로봇·지원 메카입니다.') : ''}
  ${next.length ? sec('next', 'C4 · NEXT FORMS', '다음 합체 형태', chips(next.map((u) => ({ u })), ({ u }) => L.typeLabels(u).join(' · ')), '이 로봇이 들어가는 합체 형태입니다.') : ''}

  ${showLineage ? sec('lineage', 'D · LINEAGE', '전체 합체 계보', `<div class="lineage-rows">${familyCombos.map(equation).join('')}</div>`, `${esc(family?.name || '')} · 이미지나 이름을 누르면 그 로봇 페이지로 이동합니다.`) : ''}

  ${weapons.length ? sec('weapons', 'E · ARMAMENT', '무기 및 필살기', `<div class="weapon-cols">
      ${finishers.length ? `<div><h3 class="h-sub">필살기</h3>${weaponList(finishers)}</div>` : ''}
      ${normal.length ? `<div><h3 class="h-sub">무장 · 기술</h3>${weaponList(normal)}</div>` : ''}
    </div>`) : ''}

  ${guides.length ? sec('guides', 'F · STEP GUIDES', '단계별 변형 및 합체 가이드', `<div class="guide-grid">${guides.map((g) => `
      <a class="card guide-card" href="guide.html?id=${encodeURIComponent(g.id)}">
        <span class="tag tag-combo">${esc(LABELS.guideKind[g.kind] || g.kind)}</span>
        <strong>${tx(g.title)}</strong>
        <p class="muted">${tx(g.summary)}</p>
        <span class="mono small">${g.steps.length} STEPS${g.orderVerified === false ? ' · 순서 미확인' : ''}</span>
      </a>`).join('')}</div>`) : ''}

  ${photos.length ? sec('visual', 'G · IMAGES', '이미지', galleryGrid(photos, { group: 'unit' }), '원작 애니메이션의 작중 장면·공식 설정화 중 사용 권한이 확인된 것만 게시합니다.') : ''}

  ${unit.toyDiff?.length ? sec('toy', 'H · ANIME vs TOY', '애니메이션과 완구의 구조 비교', unit.toyDiff.map((d) => `
      <article class="panel toy-row">
        <header class="toy-head"><h3>${tx(d.aspect)}</h3>${evidence({ basis: d.basis, verification: d.verification || unit.verification })}</header>
        <div class="toy-grid">
          <div class="toy-col anime"><p class="kicker mono">ANIME · 애니메이션</p><p>${tx(d.anime) || unregistered()}</p></div>
          <div class="toy-col toy"><p class="kicker mono">TOY · 완구</p><p>${tx(d.toy) || unregistered()}</p></div>
        </div>
      </article>`).join('') + (unit.toyNote ? `<p class="note"><strong>완구 메모</strong> · ${tx(unit.toyNote)}</p>` : ''), '애니메이션 설정을 우선하며, 완구 구조는 별도로 구분해 표시합니다.') : ''}

  ${showVideos ? sec('videos', 'I · ANIME SCENES', '변형·합체 및 필살기 영상', unitVideos.length
      ? `<div class="video-grid">${unitVideos.map((v) => `<div class="video-item"><div class="card-tags"><span class="tag">${esc(videoTypeLabel(v))}</span>${dubLabel(v) ? `<span class="tag tag-muted">${esc(dubLabel(v))}</span>` : ''}${isDesignated(v) ? '<span class="tag tag-muted">사용자 지정</span>' : ''}${v.start ? `<span class="tag tag-muted mono">${Math.floor(v.start / 60)}:${String(v.start % 60).padStart(2, '0')}부터</span>` : ''}</div>${videoLinkCard(v)}</div>`).join('')}</div>`
      : `<p class="video-none">${unregistered('영상 미등록')}</p>`, '원작 애니메이션의 변형·합체·무기·필살기 장면을 모은 YouTube 영상입니다. 누르면 YouTube 새 탭에서 열립니다(시작 시각이 있으면 그 위치부터).') : ''}

  ${sec('sources', 'J · REFERENCES', '이미지 및 정보 출처', `${sourceRefs(unit.sources, sources)}
    <p class="muted small">별도 배지가 없는 항목은 이 기체 전체의 근거(${esc(label('basis', unit.basis))}) · 검증 상태(${esc(label('verification', unit.verification))})를 따릅니다. 이미지는 원작 애니메이션 중 사용 권한이 확인된 것만 싣습니다.</p>`)}`;

  if (structureGuide) {
    const svg = root.querySelector('#combo-svg');
    if (svg) {
      const scene = buildScene(svg, structureGuide, 'u');
      applyState(scene, structureGuide.steps[structureGuide.steps.length - 1], { animate: false });
    }
  }

  function weaponList(list) {
    return `<ul class="weapon-list">${list
      .map(
        (w) => `<li class="${w.finisher ? 'is-finisher' : ''}">
        ${isUsable(w.image) ? imageSlot(w.image, { label: t(w.name), ratio: '1 / 1', size: 'thumb' }) : ''}
        <div>
          <div class="weapon-name"><strong>${tx(w.name)}</strong>${w.name.ja ? `<span lang="ja" class="muted">${esc(w.name.ja)}</span>` : ''}${w.toyOnly ? '<span class="tag tag-muted">완구 오리지널</span>' : ''}</div>
          ${w.dubNames ? `<p class="small dub-line">${Object.entries(w.dubNames).map(([k, v]) => `<span class="dub"><small>${esc(t(releases.find((r) => r.version === k)?.label) || k)}</small> ${tx(v)}</span>`).join('')}</p>` : ''}
          ${w.desc ? `<p>${tx(w.desc)}</p>` : ''}
          ${w.related?.length ? `<p class="small">연계 · ${w.related.map((r) => (byId.has(r) ? `<a href="unit.html?id=${encodeURIComponent(r)}">${tx(byId.get(r).name)}</a>` : esc(r))).join(', ')}</p>` : ''}
        </div>
      </li>`
      )
      .join('')}</ul>`;
  }
} catch (e) {
  if (e.notFound) errorState(root, '로봇을 찾을 수 없습니다.', { href: 'units.html', label: '로봇 도감으로' });
  else fetchErrorHint(root, e);
}
