// 단계별 변형·합체·분리 가이드 뷰어
import { getGuide, getAllUnits, getSourcesMap, getSeriesList, qs, isSafeId } from '../core/data.js';
import { t, label, LABELS } from '../core/i18n.js';
import { renderShell, setMeta, esc, tx, evidence, sourceRefs, unregistered, loading, errorState, fetchErrorHint } from '../core/ui.js';
import { setPageSeries } from '../core/status.js';
import { buildScene, applyState, drawOverlay, clear } from '../core/scene.js';
import { imageSlot, setupLightbox } from '../core/media.js';

renderShell('units');
setupLightbox();
const root = document.getElementById('app');
loading(root);

try {
  const id = qs('id');
  if (!isSafeId(id)) throw Object.assign(new Error('not found'), { notFound: true });
  let guide;
  try {
    guide = await getGuide(id);
  } catch {
    throw Object.assign(new Error('not found'), { notFound: true });
  }
  const [units, sources, series] = await Promise.all([getAllUnits(), getSourcesMap(), getSeriesList()]);
  render(guide, units, sources, series);
} catch (e) {
  if (e.notFound) errorState(root, '가이드를 찾을 수 없습니다.', { href: 'units.html', label: '로봇 도감으로' });
  else fetchErrorHint(root, e);
}

function render(g, units, sources, series) {
  setPageSeries(g.series);
  const byId = new Map(units.map((u) => [u.id, u]));
  const subject = g.subject ? byId.get(g.subject) : null;
  const seriesMeta = series.find((s) => s.id === g.series);
  const partByCode = new Map(g.parts.map((p) => [p.code, p]));
  const steps = g.steps;
  const total = steps.length;
  const sep = g.separation || { available: false };

  setMeta(t(g.title), t(g.summary));
  const startStep = Math.min(Math.max(parseInt(qs('step'), 10) || 1, 1), total) - 1;

  root.innerHTML = `
  <nav class="container breadcrumb" aria-label="현재 위치">
    <a href="./">홈</a><span>/</span>
    ${seriesMeta ? `<a href="series.html?id=${encodeURIComponent(seriesMeta.id)}">${tx(seriesMeta.title)}</a><span>/</span>` : ''}
    ${subject ? `<a href="unit.html?id=${encodeURIComponent(subject.id)}">${tx(subject.name)}</a><span>/</span>` : ''}
    <span aria-current="page">가이드</span>
  </nav>

  <section class="container guide-head">
    <div>
      <p class="kicker mono">${esc(LABELS.guideKind[g.kind] || g.kind)} GUIDE · ${total} STEPS</p>
      <h1>${tx(g.title)}</h1>
      <p class="muted">${tx(g.summary)}</p>
    </div>
    <div class="guide-head-meta">
      ${g.demo ? '<span class="tag tag-warn">가상 시연 데이터</span>' : evidence(g)}
      ${g.orderVerified === false ? '<span class="tag tag-warn">순서 미확인</span>' : ''}
      ${g.reference === 'anime' ? '<span class="tag tag-live">애니메이션 기준</span>' : ''}
    </div>
    ${g.notice ? `<p class="notice" role="note">${tx(g.notice)}</p>` : ''}
    ${g.referenceNote ? `<p class="muted small" role="note">${tx(g.referenceNote)}</p>` : ''}
  </section>

  <section class="container viewer" aria-label="단계별 뷰어">
    <div class="stage-wrap">
      <div class="toolbar" role="toolbar" aria-label="뷰어 도구">
        <button class="tool" data-act="zoom-in" aria-label="확대">＋</button>
        <button class="tool" data-act="zoom-out" aria-label="축소">－</button>
        <button class="tool" data-act="zoom-reset" aria-label="확대 초기화">1:1</button>
        <span class="toolbar-sep"></span>
        <button class="tool" data-act="compare" aria-pressed="false">전후 비교</button>
        <button class="tool" data-act="labels" aria-pressed="true">라벨</button>
        <span class="toolbar-sep"></span>
        <button class="tool" data-act="play" aria-pressed="false">▶ 재생</button>
      </div>
      <div class="stage blueprint-frame" id="stage">
        <svg id="main-svg" role="img" aria-labelledby="step-title"></svg>
        <span class="stage-corner mono">${esc(g.id.toUpperCase())} · SCHEMATIC</span>
        <span class="stage-hint mono">드래그 이동 · 휠 확대</span>
      </div>
      <div class="compare-view" id="compare" hidden>
        <figure><svg id="cmp-before" aria-hidden="true"></svg><figcaption class="mono">BEFORE · <span id="cmp-before-label"></span></figcaption></figure>
        <figure><svg id="cmp-after" aria-hidden="true"></svg><figcaption class="mono">AFTER · <span id="cmp-after-label"></span></figcaption></figure>
      </div>
      <div class="stepnav">
        <button class="btn" data-act="prev">← 이전 단계</button>
        <ol class="step-dots" aria-label="단계 목록">
          ${steps.map((s, i) => `<li><button data-step="${i}" aria-label="${i + 1}단계: ${tx(s.title)}"><span>${i + 1}</span></button></li>`).join('')}
        </ol>
        <button class="btn btn-primary" data-act="next">다음 단계 →</button>
      </div>
      <div class="step-images">
        <h3 class="h-sub small">단계 이미지 <span class="muted">(사용 권한이 확인된 이미지만 게시)</span></h3>
        <div class="img-pair" id="step-images"></div>
      </div>
    </div>

    <aside class="step-panel panel" aria-live="polite">
      <p class="kicker mono" id="step-count"></p>
      <h2 id="step-title"></h2>
      <p id="step-body"></p>
      <div id="step-moves"></div>
      <h3 class="h-sub small">담당 부위 색상 <span class="muted">(눌러서 강조)</span></h3>
      <ul class="part-legend">
        ${g.parts
          .map(
            (p) => `<li><button data-part="${esc(p.code)}" aria-pressed="false">
            <i style="--c:${esc(p.color)}" class="${p.dashed ? 'dashed' : ''}"></i>${tx(p.label)}
          </button>${p.unit && byId.has(p.unit) ? `<a class="small" href="unit.html?id=${encodeURIComponent(p.unit)}">상세</a>` : ''}</li>`
          )
          .join('')}
      </ul>
      <h3 class="h-sub small">출처</h3>
      ${g.demo ? '<p class="muted small">가상 데이터이므로 출처가 없습니다.</p>' : sourceRefs(g.sources, sources)}
    </aside>
  </section>

  <section class="container section-tight" id="separation">
    <header class="section-head"><p class="kicker mono">SEPARATION</p><h2>합체 해제 · 분리 과정</h2></header>
    ${
      sep.steps?.length
        ? `<ol class="sep-list">${sep.steps
            .map((s, i) => `<li><span class="mono sep-no">${String(i + 1).padStart(2, '0')}</span><div><strong>${tx(s.title)}</strong><p>${tx(s.body)}</p></div></li>`)
            .join('')}</ol>${sep.note ? `<p class="note">${tx(sep.note)}</p>` : ''}`
        : `<div class="panel"><p>합체 해제·분리 과정 ${unregistered()}</p><p class="muted small">${tx(sep.note) || '분리 순서와 해제 시 부품 이동은 출처가 확인되면 추가합니다. 합체 과정을 역순으로 재생한 것을 분리 과정으로 표시하지 않습니다.'}</p></div>`
    }
  </section>`;

  const mainSvg = root.querySelector('#main-svg');
  const main = buildScene(mainSvg, g, 'm');
  const cmpBefore = buildScene(root.querySelector('#cmp-before'), g, 'b');
  const cmpAfter = buildScene(root.querySelector('#cmp-after'), g, 'a');

  const base = g.viewBox.split(/\s+/).map(Number);
  let vb = [...base];
  let idx = startStep;
  let focus = null;
  let playing = null;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  applyState(main, steps[idx], { animate: false });
  update(false);

  function update(animate = true) {
    const step = steps[idx];
    applyState(main, step, { animate: animate && !reduceMotion, focus });
    drawOverlay(main, step, animate && !reduceMotion);

    root.querySelector('#step-count').textContent = `STEP ${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    root.querySelector('#step-title').textContent = t(step.title);
    root.querySelector('#step-body').textContent = t(step.body);
    root.querySelector('#step-moves').innerHTML = movesHtml(step);
    root.querySelector('#step-images').innerHTML =
      imageSlot(step.images?.before, { label: `${idx + 1}단계 · 변형 전`, ratio: '4 / 3' }) +
      imageSlot(step.images?.after, { label: `${idx + 1}단계 · 변형 후`, ratio: '4 / 3' });

    root.querySelectorAll('.step-dots button').forEach((b, i) => {
      b.classList.toggle('done', i < idx);
      if (i === idx) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    root.querySelector('[data-act="prev"]').disabled = idx === 0;
    root.querySelector('[data-act="next"]').disabled = idx === total - 1;
    if (!root.querySelector('#compare').hidden) renderCompare();

    const p = new URLSearchParams(location.search);
    p.set('step', idx + 1);
    history.replaceState(null, '', `${location.pathname}?${p}`);
  }

  function renderCompare() {
    const prev = Math.max(idx - 1, 0);
    applyState(cmpBefore, steps[prev], { animate: false });
    applyState(cmpAfter, steps[idx], { animate: false });
    drawOverlay(cmpAfter, steps[idx], false);
    clear(cmpBefore.overlay);
    root.querySelector('#cmp-before-label').textContent = `${prev + 1}. ${t(steps[prev].title)}`;
    root.querySelector('#cmp-after-label').textContent = `${idx + 1}. ${t(steps[idx].title)}`;
  }

  function go(i) {
    const n = Math.min(Math.max(i, 0), total - 1);
    if (n === idx) return;
    idx = n;
    update();
  }

  function movesHtml(step) {
    const mv = step.movements || [];
    if (!mv.length) return '';
    return `<h3 class="h-sub small">부품 이동</h3><ul class="move-list">${mv
      .map((m) => {
        const part = partByCode.get(m.part);
        const bits = [
          `<strong>${part ? tx(part.label) : esc(m.part)}</strong>`,
          esc(label('movement', m.kind)),
          m.direction ? esc(label('direction', m.direction)) : '',
          m.angle != null ? `<span class="mono">${esc(m.angle)}°</span>` : '',
          m.axis ? `<span class="mono">${esc(m.axis.toUpperCase())}축</span>` : '',
          m.destination ? `→ ${tx(m.destination)}` : ''
        ].filter(Boolean);
        return `<li><i style="--c:${esc(part?.color || '#8a9bb8')}"></i>${bits.join(' · ')}</li>`;
      })
      .join('')}</ul>`;
  }

  root.querySelector('[data-act="prev"]').addEventListener('click', () => go(idx - 1));
  root.querySelector('[data-act="next"]').addEventListener('click', () => go(idx + 1));
  root.querySelectorAll('.step-dots button').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.step))));
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select, dialog')) return;
    if (e.key === 'ArrowRight') go(idx + 1);
    if (e.key === 'ArrowLeft') go(idx - 1);
  });

  root.querySelectorAll('[data-part]').forEach((b) =>
    b.addEventListener('click', () => {
      focus = focus === b.dataset.part ? null : b.dataset.part;
      root.querySelectorAll('[data-part]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.part === focus)));
      applyState(main, steps[idx], { animate: !reduceMotion, focus });
    })
  );

  root.querySelector('.toolbar').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'zoom-in') zoom(0.8);
    if (act === 'zoom-out') zoom(1.25);
    if (act === 'zoom-reset') setVB([...base]);
    if (act === 'compare') {
      const cmp = root.querySelector('#compare');
      cmp.hidden = !cmp.hidden;
      b.setAttribute('aria-pressed', String(!cmp.hidden));
      if (!cmp.hidden) renderCompare();
    }
    if (act === 'labels') {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      root.querySelector('.viewer').classList.toggle('no-labels', !on);
    }
    if (act === 'play') togglePlay(b);
  });

  function togglePlay(b) {
    if (playing) {
      clearInterval(playing);
      playing = null;
      b.setAttribute('aria-pressed', 'false');
      b.textContent = '▶ 재생';
      return;
    }
    if (idx === total - 1) {
      idx = 0;
      update();
    }
    b.setAttribute('aria-pressed', 'true');
    b.textContent = '❚❚ 정지';
    playing = setInterval(() => {
      if (idx >= total - 1) return togglePlay(b);
      go(idx + 1);
    }, 2200);
  }

  function setVB(v) {
    vb = v;
    mainSvg.setAttribute('viewBox', vb.join(' '));
  }
  function zoom(f, cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2) {
    const w = Math.min(Math.max(vb[2] * f, base[2] / 6), base[2] * 1.5);
    const h = (w / vb[2]) * vb[3];
    setVB([cx - ((cx - vb[0]) * w) / vb[2], cy - ((cy - vb[1]) * h) / vb[3], w, h]);
  }
  const stage = root.querySelector('#stage');
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = mainSvg.getBoundingClientRect();
    zoom(e.deltaY > 0 ? 1.12 : 0.89, vb[0] + ((e.clientX - r.left) / r.width) * vb[2], vb[1] + ((e.clientY - r.top) / r.height) * vb[3]);
  }, { passive: false });
  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, vb: [...vb] };
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('dragging');
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const k = drag.vb[2] / mainSvg.getBoundingClientRect().width;
    setVB([drag.vb[0] - (e.clientX - drag.x) * k, drag.vb[1] - (e.clientY - drag.y) * k, drag.vb[2], drag.vb[3]]);
  });
  const endDrag = () => {
    drag = null;
    stage.classList.remove('dragging');
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
}
