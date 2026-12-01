import { getSeriesList, getSeries, getAllUnits, getAllCharacters, getSourcesMap, loadJSON, qs, isSafeId } from '../core/data.js';
import { t, label, LABELS } from '../core/i18n.js';
import {
  renderShell, setMeta, esc, tx, emblem, evidence, sideTag, roleTag, specTable,
  sourceRefs, unregistered, unitCard, loading, errorState, fetchErrorHint, badgeVerif
} from '../core/ui.js';
import { imageSlot, isUsable, setupLightbox, galleryGrid } from '../core/media.js';
import { getVideoIndex, videoCard, setupVideos, VIDEO_KIND, VIDEO_LANG } from '../core/video.js';
import { buildScene, applyState } from '../core/scene.js';

renderShell('units');
setupLightbox();
setupVideos();
const root = document.getElementById('app');
loading(root);

try {
  const id = qs('id');
  if (!isSafeId(id)) throw Object.assign(new Error('not found'), { notFound: true });
  const [series, units, chars, sources, vidx] = await Promise.all([getSeriesList(), getAllUnits(), getAllCharacters(), getSourcesMap(), getVideoIndex()]);
  const unit = units.find((u) => u.id === id);
  if (!unit) throw Object.assign(new Error('not found'), { notFound: true });

  const byId = new Map(units.map((u) => [u.id, u]));
  const charById = new Map(chars.map((c) => [c.id, c]));
  const seriesMeta = series.find((s) => s.id === unit.series);
  const seriesDetail = (await getSeries(unit.series))?.detail;
  const releases = seriesDetail?.overview?.koreanReleases || [];
  const seriesTitle = t(seriesMeta?.title);
  const guides = await Promise.all((unit.guides || []).map((g) => loadJSON(`data/guides/${g}.json`)));
  const partOf = units.filter((u) => (u.members || []).some((m) => m.unit === unit.id));
  const related = [...new Set([...(unit.related || []), ...partOf.map((u) => u.id), ...(unit.members || []).map((m) => m.unit)])]
    .filter((rid) => rid !== unit.id && byId.has(rid))
    .map((rid) => byId.get(rid));
  const pilots = (unit.pilots || []).map((p) => charById.get(p)).filter(Boolean);
  const imgs = unit.images || {};
  const photos = (unit.gallery || []).filter((g) => isUsable(g) && g !== unit.images?.main);
  const unitVideos = vidx.byUnit.get(unit.id) || [];
  // 임시 이미지에 붙일 출처 링크 (첫 나무위키 문서)
  const refSrc = (unit.sources || []).map((r) => sources.get(r.id)).filter((x) => x?.url);
  const refDoc = refSrc.find((x) => x.id.startsWith('namu-')) || refSrc[0];
  const ref = refDoc ? { url: refDoc.url, label: `${refDoc.publisher || '출처'}에서 원작 이미지 보기` } : null;
  const isCombo = unit.isCombination || unit.role === 'combination';
  const isFinal = isCombo && !units.some((u) => (u.members || []).some((m) => m.unit === unit.id));
  const wanted = [
    ['transform', '변형 영상', (unit.forms || []).length > 1],
    ['combine', '합체 영상', isCombo],
    ['final', '최종 합체 영상', isCombo && isFinal && (unit.members || []).length > 1],
    ['finisher', '필살기 영상', (unit.weapons || []).some((w) => w.finisher)],
    ['toy', '완구 변형·합체 영상', true]
  ].filter((x) => x[2]);

  setMeta(`${t(unit.name)}${unit.name.ja ? ` (${unit.name.ja})` : ''}`, `${t(unit.name)} — ${t(unit.summary)}`);

  const forms = unit.forms || [];
  const weapons = unit.weapons || [];
  const finishers = weapons.filter((w) => w.finisher);
  const normal = weapons.filter((w) => !w.finisher);
  const structureGuide = guides.find((g) => g.kind === 'combine');

  root.innerHTML = `
  <nav class="container breadcrumb" aria-label="현재 위치">
    <a href="./">홈</a><span>/</span>
    <a href="series.html?id=${encodeURIComponent(unit.series)}">${esc(seriesTitle)}</a><span>/</span>
    <a href="units.html?series=${encodeURIComponent(unit.series)}">로봇 도감</a><span>/</span>
    <span aria-current="page">${tx(unit.name)}</span>
  </nav>

  <section class="container unit-hero">
    <div class="unit-hero-visual blueprint-frame">
      ${isUsable(imgs.main) ? imageSlot(imgs.main, { label: '대표 이미지', ratio: '1 / 1', gallery: 'unit' }) : `${emblem(unit, 'lg')}<p class="img-note small">대표 이미지 미등록 · 원작 애니메이션 이미지 중 사용 권한이 확인된 것만 게시합니다.${ref ? ` <a href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer">${esc(ref.label)} ↗</a>` : ''}</p>`}
    </div>
    <div class="unit-hero-copy">
      <div class="card-tags">${sideTag(unit.side)}${roleTag(unit.role)}${unit.group ? `<span class="tag tag-muted">${tx(unit.group)}</span>` : ''}</div>
      <h1>${tx(unit.name)}</h1>
      <table class="name-grid">
        <caption class="sr-only">명칭</caption>
        <tbody>
          <tr><th scope="row">한국어 <small>원작 음역</small></th><td>${esc(unit.name.koOrig || unit.name.ko || '') || unregistered()}</td></tr>
          ${releases
            .map((r) => {
              const dub = unit.dubNames?.[r.version];
              const differs = dub && t(dub) !== (unit.name.koOrig || unit.name.ko);
              return `<tr><th scope="row">${tx(r.label)} <small>${tx(r.title)}</small></th>
                <td>${dub ? `${tx(dub)}${differs ? ' <span class="tag tag-warn">원작명과 다름</span>' : ''}` : unregistered('확인 중')}</td></tr>`;
            })
            .join('')}
          <tr><th scope="row">日本語 <small>원작</small></th><td lang="ja">${esc(unit.name.ja || '') || unregistered()}</td></tr>
          <tr><th scope="row">English</th><td lang="en">${esc(unit.name.en || '') || unregistered()}</td></tr>
        </tbody>
      </table>
      <p class="lead">${tx(unit.summary) || unregistered('설명 미등록')}</p>
      ${unit.note ? `<p class="note">${tx(unit.note)}</p>` : ''}
      <dl class="quick-facts">
        <div><dt>작품</dt><dd><a href="series.html?id=${encodeURIComponent(unit.series)}">${esc(seriesTitle)}</a></dd></div>
        <div><dt>소속</dt><dd>${tx(unit.group) || label('side', unit.side)}</dd></div>
        ${unit.combineName ? `<div><dt>합체명</dt><dd>${tx(unit.combineName)} <span lang="ja" class="muted">${esc(unit.combineName.ja || '')}</span></dd></div>` : ''}
        ${unit.voice ? `<div><dt>성우 (원작)</dt><dd lang="ja">${esc(unit.voice)}</dd></div>` : ''}
        ${pilots.length ? `<div><dt>조종·운용</dt><dd>${pilots.map((p) => `<a href="series.html?id=${encodeURIComponent(p.series)}#characters">${tx(p.name)}</a>`).join(', ')}</dd></div>` : ''}
        <div><dt>등장 회차</dt><dd>${unregistered()}</dd></div>
      </dl>
      ${evidence(unit)}
    </div>
  </section>

  <nav class="container toc" aria-label="이 페이지의 목차">
    <a href="#visual">이미지 도면</a>
    <a href="#forms">형태·제원</a>
    <a href="#weapons">무기·필살기</a>
    <a href="#structure">합체 구조</a>
    <a href="#guides">가이드</a>
    <a href="#toy">애니 vs 완구</a>
    <a href="#videos">영상 <span class="count">${unitVideos.length}</span></a>
    <a href="#related">관련 로봇</a>
    <a href="#sources">출처</a>
  </nav>

  <section class="container section" id="visual">
    <header class="section-head"><p class="kicker mono">A · VISUAL REFERENCE</p><h2>이미지 도면</h2>
      <p class="muted">원작 애니메이션의 작중 장면·공식 설정화 중 사용 권한이 확인된 것만 게시합니다. 확보하지 못한 자리는 다른 이미지로 채우지 않고 미등록으로 둡니다.</p></header>
    ${photos.length ? `<h3 class="h-sub">사진 갤러리 <span class="count">${photos.length + (isUsable(imgs.main) ? 1 : 0)}</span> <small class="muted">대표 이미지 포함 · 확대 후 ‹ › 로 넘겨 보기</small></h3>${galleryGrid(photos, { group: 'unit' })}` : ''}
    <h3 class="h-sub">삼면도</h3>
    <div class="gallery gallery-3">
      ${imageSlot(imgs.front, { label: '정면', ratio: '3 / 4', ref })}
      ${imageSlot(imgs.side, { label: '측면', ratio: '3 / 4', ref })}
      ${imageSlot(imgs.back, { label: '후면', ratio: '3 / 4', ref })}
    </div>
    ${
      forms.length
        ? `<h3 class="h-sub">형태별 이미지</h3><div class="gallery">${forms
            .map((f) => imageSlot(imgs[`form:${f.id}`], { label: t(f.name), ratio: f.kind === 'vehicle' || f.kind === 'jet' ? '16 / 9' : '3 / 4', ref, gallery: 'unit' }))
            .join('')}</div>`
        : ''
    }
  </section>

  <section class="container section" id="forms">
    <header class="section-head"><p class="kicker mono">B · FORMS &amp; SPECIFICATIONS</p><h2>형태와 제원</h2></header>
    ${
      forms.length
        ? `<div class="form-grid">${forms
            .map(
              (f) => `
        <article class="panel form-panel">
          <p class="kicker mono">${esc(String(f.kind).toUpperCase())} MODE · ${esc(label('formKind', f.kind))}</p>
          <h3>${tx(f.name)}</h3>
          <p>${tx(f.desc) || '<span class="muted">형태 설명 미등록</span>'}</p>
          ${specTable(f.specs)}
        </article>`
            )
            .join('')}</div>`
        : `<p>형태·제원 ${unregistered()}</p>`
    }
    ${unit.modes?.length ? `<p class="small">변형 형태 · ${unit.modes.map((m) => `<span class="tag">${tx(m)}</span>`).join(' ')}</p>` : ''}
    ${unit.transformNote ? `<p class="note"><strong>변형 구조</strong> · ${tx(unit.transformNote)}</p>` : ''}
    ${unit.combineNote ? `<p class="note"><strong>합체 메모</strong> · ${tx(unit.combineNote)}</p>` : ''}
  </section>

  <section class="container section" id="weapons">
    <header class="section-head"><p class="kicker mono">C · ARMAMENT</p><h2>무기와 필살기</h2></header>
    ${
      weapons.length
        ? `<div class="weapon-cols">
        ${finishers.length ? `<div><h3 class="h-sub">필살기</h3>${weaponList(finishers)}</div>` : ''}
        ${normal.length ? `<div><h3 class="h-sub">무장 · 기술</h3>${weaponList(normal)}</div>` : ''}
      </div>`
        : `<p>무기·필살기 ${unregistered()}</p>`
    }
  </section>

  <section class="container section" id="structure">
    <header class="section-head"><p class="kicker mono">D · COMBINATION</p><h2>합체 구조와 계보</h2></header>
    ${structureSection()}
  </section>

  <section class="container section" id="guides">
    <header class="section-head"><p class="kicker mono">E · STEP GUIDES</p><h2>변형·합체·분리 가이드</h2></header>
    ${
      guides.length
        ? `<div class="guide-grid">${guides
            .map(
              (g) => `
        <a class="card guide-card" href="guide.html?id=${encodeURIComponent(g.id)}">
          <span class="tag tag-combo">${esc(LABELS.guideKind[g.kind] || g.kind)}</span>
          <strong>${tx(g.title)}</strong>
          <p class="muted">${tx(g.summary)}</p>
          <span class="mono small">${g.steps.length} STEPS${g.orderVerified === false ? ' · 순서 미확인' : ''}</span>
        </a>`
            )
            .join('')}</div>`
        : `<p>단계별 가이드 ${unregistered()}</p>`
    }
    ${unit.transformNote || !guides.length ? `<p class="muted small">관절 회전 방향, 부품 수납 위치 등 출처가 확인된 정보가 모이면 변형 가이드를 추가합니다.</p>` : ''}
  </section>

  <section class="container section" id="toy">
    <header class="section-head"><p class="kicker mono">F · ANIME vs TOY</p><h2>애니메이션과 완구의 구조 비교</h2>
      <p class="muted">애니메이션 설정을 우선하며, 완구 구조는 별도로 구분해 표시합니다.</p></header>
    ${
      unit.toyDiff?.length
        ? unit.toyDiff
            .map(
              (d) => `
        <article class="panel toy-row">
          <header class="toy-head"><h3>${tx(d.aspect)}</h3>${evidence({ basis: d.basis, verification: d.verification || unit.verification })}</header>
          <div class="toy-grid">
            <div class="toy-col anime">
              <p class="kicker mono">ANIME · 애니메이션</p>
              ${imageSlot(d.images?.anime, { label: '애니메이션', ratio: '4 / 3' })}
              <p>${tx(d.anime) || unregistered()}</p>
            </div>
            <div class="toy-col toy">
              <p class="kicker mono">TOY · 완구</p>
              ${imageSlot(null, { label: '완구', ratio: '4 / 3' })}
              <p>${tx(d.toy) || unregistered()}</p>
            </div>
          </div>
        </article>`
            )
            .join('')
        : `<p>비교 정보 ${unregistered()}</p>`
    }
    ${unit.toyNote ? `<p class="note"><strong>완구 메모</strong> · ${tx(unit.toyNote)}</p>` : ''}
  </section>

  <section class="container section" id="videos">
    <header class="section-head"><p class="kicker mono">F2 · VIDEOS</p><h2>영상</h2>
      <p class="muted">권리자 공식 채널 등 재생이 허용된 YouTube 영상만 이 페이지 안에서 재생합니다. 외부 재생이 막힌 영상은 「YouTube에서 보기」로 열립니다.</p></header>
    ${
      unitVideos.length
        ? `<div class="video-grid">${unitVideos
            .map((v) => `<div class="video-item"><div class="card-tags"><span class="tag">${esc(VIDEO_KIND[v.kind] || v.kind)}</span><span class="tag tag-muted">${esc(VIDEO_LANG[v.lang] || '')}</span></div>${videoCard(v)}</div>`)
            .join('')}</div>`
        : ''
    }
    <div class="table-wrap"><table class="compare-table media-coverage">
      <caption class="sr-only">영상 등록 현황</caption>
      <tbody>${wanted
        .map(([k, l]) => {
          const n = unitVideos.filter((v) => v.kind === k).length;
          return `<tr><th scope="row">${esc(l)}</th><td>${n ? `<strong class="mono">${n}</strong>` : unregistered('미등록 · 공식 영상 확인 안 됨')}</td></tr>`;
        })
        .join('')}</tbody>
    </table></div>
  </section>

  <section class="container section" id="related">
    <header class="section-head"><p class="kicker mono">G · RELATED UNITS</p><h2>관련 로봇</h2></header>
    ${related.length ? `<div class="unit-grid">${related.map((u) => unitCard(u, t(series.find((s) => s.id === u.series)?.title))).join('')}</div>` : `<p>${unregistered()}</p>`}
  </section>

  <section class="container section" id="sources">
    <header class="section-head"><p class="kicker mono">H · REFERENCES</p><h2>출처 및 참고 자료</h2></header>
    ${sourceRefs(unit.sources, sources)}
    <p class="muted small">설명 안의 '(한국어판 위키)', '(영어판 위키)' 표기는 자료마다 기술이 다를 때 근거를 구분한 것입니다. 별도 배지가 없는 항목은 이 기체 전체의 근거(${esc(label('basis', unit.basis))}) · 검증 상태(${esc(label('verification', unit.verification))})를 따릅니다.</p>
  </section>`;

  // 합체 부위 도면 렌더링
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
        ${imageSlot(w.image, { label: t(w.name), ratio: '1 / 1', size: 'thumb' })}
        <div>
          <div class="weapon-name"><strong>${tx(w.name)}</strong>${w.name.ja ? `<span lang="ja" class="muted">${esc(w.name.ja)}</span>` : ''}${w.toyOnly ? '<span class="tag tag-muted">완구 오리지널</span>' : ''}</div>
          ${w.dubNames ? `<p class="small dub-line">${Object.entries(w.dubNames).map(([k, v]) => `<span class="dub"><small>${esc(t(releases.find((r) => r.version === k)?.label) || k)}</small> ${tx(v)}</span>`).join('')}</p>` : ''}
          <p>${tx(w.desc) || '<span class="muted">설명 미등록</span>'}</p>
          ${w.related?.length ? `<p class="small">연계 · ${w.related.map((r) => (byId.has(r) ? `<a href="unit.html?id=${encodeURIComponent(r)}">${tx(byId.get(r).name)}</a>` : esc(r))).join(', ')}</p>` : ''}
        </div>
      </li>`
      )
      .join('')}</ul>`;
  }

  function memberTree(u, depth = 0, seen = new Set()) {
    if (seen.has(u.id) || depth > 6) return '';
    seen.add(u.id);
    return `<ul class="tree">${(u.members || [])
      .map((m) => {
        const mu = byId.get(m.unit);
        const slot = m.slot ? tx(m.slot) : `<span class="unreg">${tx(m.slotNote) || '위치 미등록'}</span>`;
        return `<li>
          <div class="tree-node" ${m.color ? `style="--c:${esc(m.color)}"` : ''}>
            ${m.color ? '<i class="swatch"></i>' : ''}
            <span class="tree-slot mono">${slot}</span>
            ${mu ? `<a href="unit.html?id=${encodeURIComponent(mu.id)}">${tx(mu.name)}</a>` : esc(m.unit)}
            ${mu?.isCombination ? '<span class="tag tag-combo">합체</span>' : ''}
          </div>
          ${m.slot && m.slotNote ? `<p class="tree-note small muted">${tx(m.slotNote)}</p>` : ''}
          ${mu?.members?.length ? memberTree(mu, depth + 1, seen) : ''}
        </li>`;
      })
      .join('')}</ul>`;
  }

  function structureSection() {
    let html = '';
    if (unit.isCombination) {
      html += `<div class="structure-grid">
        <div class="lineage panel">
          <h3 class="h-sub">합체 계보</h3>
          <div class="tree-root"><strong>${tx(unit.name)}</strong>${unit.combineName ? `<span class="tag tag-combo">${tx(unit.combineName)}</span>` : ''}</div>
          ${unit.members?.length ? memberTree(unit) : `<p>구성 기체 ${unregistered('확인 중')}</p>`}
        </div>
        <div class="panel combo-map">
          <h3 class="h-sub">담당 부위 색상 도면</h3>
          ${
            structureGuide
              ? `<div class="blueprint-frame combo-frame"><svg id="combo-svg" role="img" aria-label="${tx(unit.name)} 담당 부위 색상 도면"></svg></div>
                 <ul class="part-legend static">${structureGuide.parts.map((p) => `<li><span><i style="--c:${esc(p.color)}" class="${p.dashed ? 'dashed' : ''}"></i>${tx(p.label)}</span></li>`).join('')}</ul>
                 <p class="small"><a href="guide.html?id=${encodeURIComponent(structureGuide.id)}">단계별로 보기 →</a></p>`
              : `<p>도면 ${unregistered()}</p>`
          }
        </div>
      </div>
      <div class="panel sep-panel">
        <h3 class="h-sub">합체 해제 · 분리</h3>
        <p>${tx(unit.separationNote) || `합체 해제·분리 과정 ${unregistered()}`}</p>
      </div>`;
    }
    if (partOf.length) {
      html += `<div class="panel">
        <h3 class="h-sub">참여하는 합체</h3>
        <ul class="partof-list">${partOf
          .map((c) => {
            const m = c.members.find((x) => x.unit === unit.id);
            return `<li>${m.color ? `<i class="swatch" style="--c:${esc(m.color)}"></i>` : ''}<a href="unit.html?id=${encodeURIComponent(c.id)}">${tx(c.name)}</a>
              <span class="muted">${c.combineName ? tx(c.combineName) : ''}</span>
              <span class="tree-slot mono">${m.slot ? `담당 부위 · ${tx(m.slot)}` : `<span class="unreg">${tx(m.slotNote) || '담당 부위 미등록'}</span>`}</span></li>`;
          })
          .join('')}</ul>
      </div>`;
    }
    return html || `<p>합체 정보 ${unregistered()}</p>`;
  }
} catch (e) {
  if (e.notFound) errorState(root, '로봇을 찾을 수 없습니다.', { href: 'units.html', label: '로봇 도감으로' });
  else fetchErrorHint(root, e);
}
