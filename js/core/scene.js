// SVG 도식 씬: 가이드 뷰어와 로봇 상세의 합체 부위 도면이 공유합니다.
import { t } from './i18n.js';

const NS = 'http://www.w3.org/2000/svg';

export function el(name, attrs = {}, parent) {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

export function clear(n) {
  while (n.firstChild) n.removeChild(n.firstChild);
}

export function buildScene(svg, g, prefix) {
  clear(svg);
  svg.setAttribute('viewBox', g.viewBox);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  const [x, y, w, h] = g.viewBox.split(/\s+/).map(Number);
  const defs = el('defs', {}, svg);

  const grid = el('pattern', { id: `${prefix}-grid`, width: 20, height: 20, patternUnits: 'userSpaceOnUse' }, defs);
  el('path', { d: 'M20 0 H0 V20', class: 'grid-minor' }, grid);
  const grid2 = el('pattern', { id: `${prefix}-grid2`, width: 100, height: 100, patternUnits: 'userSpaceOnUse' }, defs);
  el('path', { d: 'M100 0 H0 V100', class: 'grid-major' }, grid2);

  const marker = el('marker', {
    id: `${prefix}-arrow`, viewBox: '0 0 10 10', refX: 8, refY: 5,
    markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse'
  }, defs);
  el('path', { d: 'M0 0 L10 5 L0 10 Z', class: 'arrow-head' }, marker);

  const glow = el('filter', { id: `${prefix}-glow`, x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs);
  el('feGaussianBlur', { stdDeviation: 6, result: 'b' }, glow);
  const merge = el('feMerge', {}, glow);
  el('feMergeNode', { in: 'b' }, merge);
  el('feMergeNode', { in: 'SourceGraphic' }, merge);

  el('rect', { x: x - w, y: y - h, width: w * 3, height: h * 3, fill: `url(#${prefix}-grid)` }, svg);
  el('rect', { x: x - w, y: y - h, width: w * 3, height: h * 3, fill: `url(#${prefix}-grid2)` }, svg);
  el('path', { d: `M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`, class: 'center-line' }, svg);

  const partsLayer = el('g', { class: 'parts' }, svg);
  const parts = new Map();
  for (const p of g.parts) {
    const grp = el('g', { class: `part ${p.dashed ? 'is-dashed' : ''}`, 'data-part': p.code, style: `--c:${p.color}` }, partsLayer);
    for (const s of p.shapes) {
      if (s.t === 'rect') el('rect', { x: s.x, y: s.y, width: s.w, height: s.h, rx: s.rx || 0, class: 'shape' }, grp);
      else if (s.t === 'path') el('path', { d: s.d, class: s.detail ? 'detail' : 'shape' }, grp);
      else if (s.t === 'circle') el('circle', { cx: s.cx, cy: s.cy, r: s.r, class: 'shape' }, grp);
    }
    if (p.text && t(p.text.value)) {
      const tEl = el('text', { x: p.text.x, y: p.text.y, class: 'part-text', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, grp);
      tEl.textContent = t(p.text.value);
    }
    parts.set(p.code, grp);
  }
  const overlay = el('g', { class: 'overlay' }, svg);
  return { svg, parts, overlay, prefix };
}

export function applyState(scene, step, { animate = true, focus = null } = {}) {
  const hl = focus ? [focus] : step.highlight || [];
  const allHl = hl.length === scene.parts.size;
  scene.svg.classList.toggle('no-anim', !animate);
  for (const [code, grp] of scene.parts) {
    const s = { x: 0, y: 0, r: 0, s: 1, o: 1, ...((step.state || {})[code] || {}) };
    grp.style.transform = `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg) scale(${s.s})`;
    const dim = hl.length && !hl.includes(code);
    grp.style.opacity = String(s.o * (dim ? 0.28 : 1));
    const on = hl.includes(code) && !allHl;
    grp.classList.toggle('is-hl', hl.includes(code));
    if (on) grp.setAttribute('filter', `url(#${scene.prefix}-glow)`);
    else grp.removeAttribute('filter');
  }
  if (!animate) {
    scene.svg.getBoundingClientRect();
    requestAnimationFrame(() => scene.svg.classList.remove('no-anim'));
  }
}

export function drawOverlay(scene, step, animate) {
  const o = scene.overlay;
  clear(o);
  o.classList.toggle('animate', !!animate);

  for (const a of step.arrows || []) {
    const [x1, y1] = a.from;
    const [x2, y2] = a.to;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const c = a.curve ?? 0;
    const cx = mx - (y2 - y1) * c;
    const cy = my + (x2 - x1) * c;
    el('path', {
      d: `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`,
      class: 'ov-arrow', pathLength: 1, 'marker-end': `url(#${scene.prefix}-arrow)`
    }, o);
    if (a.label) {
      const lt = el('text', { x: (mx + cx) / 2, y: (my + cy) / 2 - 10, class: 'ov-label', 'text-anchor': 'middle' }, o);
      lt.textContent = t(a.label);
    }
  }

  for (const r of step.rotations || []) {
    const [cx, cy] = r.center;
    const rad = r.radius || 50;
    const span = Math.min(r.angle || 90, 300);
    const start = -90 - span / 2;
    const end = start + span;
    const pt = (deg) => [cx + rad * Math.cos((deg * Math.PI) / 180), cy + rad * Math.sin((deg * Math.PI) / 180)];
    const [sx, sy] = pt(r.direction === 'ccw' ? end : start);
    const [ex, ey] = pt(r.direction === 'ccw' ? start : end);
    el('path', {
      d: `M${sx} ${sy} A${rad} ${rad} 0 ${span > 180 ? 1 : 0} ${r.direction === 'ccw' ? 0 : 1} ${ex} ${ey}`,
      class: 'ov-rotate', pathLength: 1, 'marker-end': `url(#${scene.prefix}-arrow)`
    }, o);
    el('circle', { cx, cy, r: 4, class: 'ov-pivot' }, o);
    if (r.label) {
      const lt = el('text', { x: cx, y: cy - rad - 12, class: 'ov-label', 'text-anchor': 'middle' }, o);
      lt.textContent = r.label;
    }
  }

  for (const c of step.callouts || []) {
    const [x1, y1] = c.at;
    const [x2, y2] = c.to;
    const right = x2 >= x1;
    el('circle', { cx: x1, cy: y1, r: 4, class: 'ov-dot' }, o);
    el('path', { d: `M${x1} ${y1} L${x2} ${y2} H${x2 + (right ? 16 : -16)}`, class: 'ov-leader' }, o);
    const lt = el('text', { x: x2 + (right ? 22 : -22), y: y2 + 5, class: 'ov-callout', 'text-anchor': right ? 'start' : 'end' }, o);
    lt.textContent = t(c.text);
  }
}
