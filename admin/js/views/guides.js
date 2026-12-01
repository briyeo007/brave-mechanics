// 변형·합체 가이드 관리 (가이드 하나 = data/guides/<가이드>.json 문서 하나)
// - 목록: 작품별 가이드 카드(도면 미리보기), 순서 바꾸기 = 작품 페이지의 가이드 순서(data/series/<작품>.json 의 guides[])
// - 편집: [기본 정보] [부위] [단계] [분리] 탭 + 실시간 도면 미리보기
//   부위는 몸 부위(머리·가슴·팔…)를 체크해서 그리고, 단계는 「+ 단계 추가」로 만듭니다.
//   화살표·설명·회전 표시는 부위를 골라 자동으로 위치를 계산합니다. (좌표·코드 입력 없음)
import { h, put, tKo, toast, ask, busy, buildForm, evidenceFields, sourcesField, checkId, makeId, clone, userError, add } from '../kit.js';
import { getDoc, saveDoc, publish, guidePath, seriesPath } from '../store.js';
import { collectionPage, actionBar, statusBadge, openPreview } from '../page.js';
import { pickSeries, editCtx, seriesTop } from './common.js';
import { buildScene, applyState, drawOverlay } from '../../../js/core/scene.js';

const KIND = { transform: '변형 (탈것 → 로봇)', combine: '합체', separate: '분리' };
const MOVE_KIND = { fold: '접기', rotate: '돌리기', slide: '밀기', detach: '떼어 내기', attach: '붙이기(결합)', stow: '넣기(수납)', deploy: '펼치기(전개)', flip: '뒤집기', extend: '늘이기', other: '기타' };
const DIRECTION = { cw: '시계 방향', ccw: '시계 반대 방향' };
// 공통 인체 템플릿 (tools/build-guides.mjs 의 REGIONS 와 같음). 좌우는 화면 기준.
export const REGIONS = {
  head: ['머리', 372, 54, 56, 52], crest: ['머리 장식', 378, 36, 44, 20], chest: ['가슴', 326, 112, 148, 104], chestOrn: ['가슴 장식', 374, 140, 52, 40],
  back: ['등', 312, 100, 176, 124], shoulderL: ['어깨 (화면 왼쪽)', 258, 104, 70, 42], shoulderR: ['어깨 (화면 오른쪽)', 472, 104, 70, 42],
  armL: ['팔 (화면 왼쪽)', 270, 150, 48, 130], armR: ['팔 (화면 오른쪽)', 482, 150, 48, 130], forearmL: ['아래팔 (왼쪽)', 270, 214, 48, 66], forearmR: ['아래팔 (오른쪽)', 482, 214, 48, 66],
  wingL: ['날개 (왼쪽)', 196, 84, 66, 130], wingR: ['날개 (오른쪽)', 538, 84, 66, 130], waist: ['허리', 338, 220, 124, 52], skirt: ['허리 장식', 366, 236, 68, 40],
  thighL: ['허벅지 (왼쪽)', 342, 276, 54, 78], thighR: ['허벅지 (오른쪽)', 404, 276, 54, 78], legL: ['다리 (왼쪽)', 336, 358, 62, 170], legR: ['다리 (오른쪽)', 402, 358, 62, 170],
  footL: ['발 (왼쪽)', 326, 520, 82, 32], footR: ['발 (오른쪽)', 392, 520, 82, 32]
};
const PALETTE = ['#4fd1ff', '#ff5d5d', '#f6b73c', '#4ade80', '#a78bfa', '#ff5ca8', '#60a5fa', '#fb923c'];

// ---------- 도면 계산 ----------
function bboxOf(shapes = []) {
  const xs = [], ys = [];
  for (const s of shapes) {
    if (s.t === 'rect') { xs.push(s.x, s.x + s.w); ys.push(s.y, s.y + s.h); }
    else if (s.t === 'circle') { xs.push(s.cx - s.r, s.cx + s.r); ys.push(s.cy - s.r, s.cy + s.r); }
  }
  return xs.length ? { x1: Math.min(...xs), y1: Math.min(...ys), x2: Math.max(...xs), y2: Math.max(...ys) } : null;
}
function centerOf(part) {
  const b = bboxOf(part?.shapes);
  if (b) return [(b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2];
  if (part?.text) return [part.text.x, part.text.y];
  return [400, 300];
}
const offsetOf = (step, code) => [step?.state?.[code]?.x || 0, step?.state?.[code]?.y || 0];
const R = (n) => Math.round(n);

/** 부위 선택으로 만든 화살표·설명·회전의 좌표를 계산하고, 부위 글자 위치를 맞춥니다. */
export function normalizeGuide(g, original) {
  const parts = g.parts || [];
  const byCode = new Map(parts.map((p) => [p.code, p]));
  const origParts = new Map((original?.parts || []).map((p) => [p.code, p]));
  for (const p of parts) {
    const o = origParts.get(p.code);
    const changed = !o || JSON.stringify(o.shapes) !== JSON.stringify(p.shapes);
    if (p.text && changed && p.shapes?.length) {
      const [cx, cy] = centerOf(p);
      p.text = { ...p.text, x: R(cx), y: R(cy) };
    }
  }
  for (const st of g.steps || []) {
    for (const a of st.arrows || []) {
      if (!a.fromPart && !a.toPart) continue;
      const fp = byCode.get(a.fromPart || a.toPart), tp = byCode.get(a.toPart || a.fromPart);
      if (fp) { const [x, y] = centerOf(fp); const [dx, dy] = offsetOf(st, fp.code); a.from = [R(x + dx), R(y + dy)]; }
      if (tp) { const [x, y] = centerOf(tp); a.to = [R(x), R(y)]; }
      if (a.from && a.to && a.from[0] === a.to[0] && a.from[1] === a.to[1]) a.from = [a.from[0], a.from[1] - 120];
    }
    for (const c of st.callouts || []) {
      const p = byCode.get(c.part);
      if (!p) continue;
      const [x, y] = centerOf(p);
      const [dx, dy] = offsetOf(st, p.code);
      c.to = [R(x + dx), R(y + dy)];
      const left = x + dx < 400;
      c.at = [R(x + dx + (left ? -170 : 170)), R(y + dy - 50)];
    }
    for (const r of st.rotations || []) {
      const p = byCode.get(r.part);
      if (!p) continue;
      const [x, y] = centerOf(p);
      const [dx, dy] = offsetOf(st, p.code);
      r.center = [R(x + dx), R(y + dy)];
      r.radius ??= 46;
    }
  }
  return g;
}

// ---------- 맞춤 입력칸 ----------
/** 몸 부위 체크 → shapes. 바꾸지 않으면 원래 모양 그대로 */
function regionsField() {
  return {
    k: 'shapes', label: '도면에서 차지하는 부위 (여러 개 고를 수 있음)', type: 'custom', wide: true,
    make: (def, v) => {
      const shapes = Array.isArray(v) ? v : [];
      const match = (s) => Object.entries(REGIONS).find(([, r]) => s.t === 'rect' && s.x === r[1] && s.y === r[2] && s.w === r[3] && s.h === r[4])?.[0];
      const detected = shapes.map(match);
      const custom = shapes.length && detected.some((x) => !x);
      const checks = Object.entries(REGIONS).map(([k, r]) => [k, h('input', { type: 'checkbox', checked: detected.includes(k) })]);
      let touched = false;
      const el = h('fieldset', { class: 'fld fld-wide region-pick' },
        h('legend', { class: 'fld-label' }, def.label),
        custom ? h('p', { class: 'fld-hint' }, '이 부위는 직접 그린 모양이 있습니다. 체크를 바꾸면 기본 모양으로 다시 그립니다.') : null,
        h('div', { class: 'region-grid' }, checks.map(([k, cb]) => h('label', { class: 'check region' }, cb, h('span', {}, REGIONS[k][0])))));
      el.addEventListener('change', () => (touched = true));
      return {
        el,
        get: () => {
          if (!touched) return v ?? undefined;
          const on = checks.filter(([, cb]) => cb.checked).map(([k]) => k);
          return on.map((k) => ({ t: 'rect', x: REGIONS[k][1], y: REGIONS[k][2], w: REGIONS[k][3], h: REGIONS[k][4], rx: 6 }));
        }
      };
    }
  };
}

/** 도면 글자 (part.text.value.ko) */
const partTextField = {
  k: 'text', label: '도면에 쓸 짧은 글자', type: 'custom',
  make: (def, v) => {
    const inp = h('input', { type: 'text', class: 'input', value: v?.value?.ko ?? '', placeholder: '예: 가드 스타' });
    const el = h('div', { class: 'fld' }, h('label', { class: 'fld-label' }, def.label), inp, h('p', { class: 'fld-hint' }, '비워 두면 도면에 글자를 쓰지 않습니다.'));
    return {
      el,
      get: () => {
        const s = inp.value.trim();
        if (!s) return undefined;
        if (v && s === v.value?.ko) return v;
        return { ...(v || { x: 400, y: 300 }), value: { ...(v?.value || {}), ko: s } };
      }
    };
  }
};

/** 숫자 선택(원래 값 형식 보존) */
const numSelect = (k, label, options) => ({
  k, label, type: 'custom',
  make: (def, v) => {
    const entries = Object.entries(options);
    if (v != null && !entries.some(([x]) => Number(x) === v)) entries.push([String(v), `${v} (기존 값)`]);
    const sel = h('select', { class: 'input' }, entries.map(([x, l]) => h('option', { value: x, selected: v != null ? Number(x) === v : x === '0' }, l)));
    return {
      el: h('div', { class: 'fld' }, h('label', { class: 'fld-label' }, label), sel),
      get: () => (v == null && sel.value === '0' ? undefined : v != null && Number(sel.value) === v ? v : Number(sel.value))
    };
  }
});

/** 강조할 부위 체크 (highlight[]) */
const highlightField = (parts) => ({
  k: 'highlight', label: '이 단계에서 강조할 부위', type: 'custom', wide: true,
  make: (def, v) => {
    const arr = Array.isArray(v) ? v : [];
    const checks = parts.map((p) => [p.value, h('input', { type: 'checkbox', checked: arr.includes(p.value) })]);
    let touched = false;
    const el = h('fieldset', { class: 'fld fld-wide' }, h('legend', { class: 'fld-label' }, def.label),
      parts.length ? h('div', { class: 'chips-check' }, checks.map(([code, cb]) => h('label', { class: 'check chip-check' }, cb, h('span', {}, parts.find((p) => p.value === code).label))))
        : h('p', { class: 'fld-hint' }, '「부위」 탭에서 부위를 먼저 추가하세요.'));
    el.addEventListener('change', () => (touched = true));
    return { el, get: () => (touched ? checks.filter(([, cb]) => cb.checked).map(([c]) => c) : v ?? undefined) };
  }
});

/** 단계별 부위 위치 (state): 부위마다 가로·세로·회전·크기·투명도 슬라이더 */
const stateField = (parts) => ({
  k: 'state', label: '부위 위치 조정 (떨어져 있는 모습 등)', type: 'custom', wide: true,
  make: (def, v) => {
    const base = v && typeof v === 'object' ? v : undefined;
    const touched = new Set();
    const SL = [['x', '가로 위치', -400, 400, 5, 0], ['y', '세로 위치', -300, 300, 5, 0], ['r', '회전(도)', -180, 180, 5, 0], ['s', '크기', 0.3, 1.5, 0.05, 1], ['o', '진하기', 0, 1, 0.05, 1]];
    const rows = parts.map((p) => {
      const cur = base?.[p.value] || {};
      const ins = SL.map(([k, label, min, max, step, def0]) => {
        const out = h('output', { class: 'mono small' }, String(cur[k] ?? def0));
        const r = h('input', { type: 'range', min, max, step, value: cur[k] ?? def0, 'aria-label': `${p.label} ${label}` });
        r.addEventListener('input', () => { out.textContent = r.value; touched.add(p.value); });
        return [k, r, def0, h('label', { class: 'slider' }, h('span', {}, label), r, out)];
      });
      const reset = h('button', { type: 'button', class: 'btn btn-sm btn-ghost', onclick: () => { for (const [, r, d] of ins) r.value = d; touched.add(p.value); ins.forEach(([, r]) => r.dispatchEvent(new Event('input', { bubbles: true }))); } }, '제자리로');
      return [p, ins, h('details', { class: 'state-row', open: !!base?.[p.value] }, h('summary', {}, h('span', { class: 'swatch', style: `background:${p.color || '#888'}` }), p.label, base?.[p.value] ? h('span', { class: 'muted small' }, ' · 위치 바뀜') : null), h('div', { class: 'sliders' }, ins.map((x) => x[3]), reset))];
    });
    const el = h('fieldset', { class: 'fld fld-wide' }, h('legend', { class: 'fld-label' }, def.label),
      h('p', { class: 'fld-hint' }, '합체 전 떨어져 있는 모습을 보여 줄 때 씁니다. 슬라이더를 움직이면 위쪽 도면에 바로 보입니다.'),
      rows.length ? rows.map((r) => r[2]) : h('p', { class: 'fld-hint' }, '「부위」 탭에서 부위를 먼저 추가하세요.'));
    return {
      el,
      get: () => {
        if (!touched.size) return v ?? undefined;
        const out = clone(base) || {};
        for (const [p, ins] of rows) {
          if (!touched.has(p.value)) continue;
          const e = {};
          for (const [k, r, d] of ins) if (Number(r.value) !== d) e[k] = Number(r.value);
          if (Object.keys(e).length) out[p.value] = e;
          else delete out[p.value];
        }
        return out;
      }
    };
  }
});

/** 글자 또는 { ko } — 원래 형식을 유지합니다 (새 값은 asObject 에 따라) */
const flexText = (k, label, { required = false, placeholder = '', asObject = false } = {}) => ({
  k, label, type: 'custom',
  make: (def, v) => {
    const inp = h('input', { type: 'text', class: 'input', value: tKo(v), placeholder });
    return {
      el: h('div', { class: 'fld' }, h('label', { class: 'fld-label' }, label, required ? h('span', { class: 'req' }, ' *') : null), inp),
      get: () => {
        const t = inp.value.trim();
        if (!t) { if (required) throw userError(`「${label}」을(를) 입력해 주세요.`); return undefined; }
        if (t === tKo(v)) return v;
        if (v && typeof v === 'object') return { ...v, ko: t };
        return typeof v === 'string' || !asObject ? t : { ko: t };
      }
    };
  }
});

const partPick = (k, label, parts, empty) => ({ k, label, type: 'select', options: parts, empty });

function stepFields(parts) {
  return [
    { k: 'title', label: '단계 제목', type: 'i18n', langs: ['ko'], required: true, placeholder: '예: 가드 레스큐 → 양다리' },
    { k: 'body', label: '설명', type: 'i18nText', langs: ['ko'], rows: 3 },
    highlightField(parts),
    stateField(parts),
    {
      k: 'arrows', label: '화살표', type: 'objlist', addLabel: '+ 화살표 추가', newTitle: '새 화살표',
      summary: (a) => tKo(a.label) || '화살표',
      fields: [
        flexText('label', '화살표 글자', { placeholder: '예: 양다리', asObject: true }),
        partPick('fromPart', '어느 부위에서', parts, '(기존 위치 그대로)'),
        partPick('toPart', '어느 부위로', parts, '(기존 위치 그대로)'),
        numSelect('curve', '모양', { 0: '곧은 화살표', 0.2: '왼쪽으로 휜 화살표', '-0.2': '오른쪽으로 휜 화살표' })
      ]
    },
    {
      k: 'callouts', label: '설명 말풍선', type: 'objlist', addLabel: '+ 말풍선 추가', newTitle: '새 말풍선',
      summary: (c) => tKo(c.text) || '말풍선',
      fields: [
        flexText('text', '말풍선 글자', { required: true }),
        partPick('part', '가리킬 부위', parts, '(기존 위치 그대로)')
      ]
    },
    {
      k: 'rotations', label: '회전 표시', type: 'objlist', addLabel: '+ 회전 표시 추가', newTitle: '새 회전 표시',
      summary: (r) => tKo(r.label) || `${DIRECTION[r.direction] || ''} ${r.angle ?? ''}°`,
      fields: [
        flexText('label', '글자', { placeholder: '예: 180° 회전' }),
        partPick('part', '회전하는 부위', parts, '(기존 위치 그대로)'),
        { k: 'direction', label: '방향', type: 'select', options: DIRECTION },
        { k: 'angle', label: '각도(도)', type: 'number' }
      ]
    },
    {
      k: 'movements', label: '부품 움직임 설명', type: 'objlist', addLabel: '+ 움직임 추가', newTitle: '새 움직임',
      hint: '출처로 확인된 접힘·회전·수납·결합만 적습니다.',
      summary: (m) => `${parts.find((p) => p.value === m.part)?.label || m.part || '부위'} · ${MOVE_KIND[m.kind] || m.kind || ''}`,
      fields: [
        { k: 'part', label: '부위', type: 'select', options: parts },
        { k: 'kind', label: '움직임', type: 'select', options: MOVE_KIND },
        { k: 'direction', label: '방향', type: 'text', placeholder: '예: 위로, 안쪽으로' },
        { k: 'angle', label: '각도(도)', type: 'number' },
        { k: 'axis', label: '기준 축', type: 'text', placeholder: '예: 어깨 관절' },
        { k: 'destination', label: '들어가는 곳 / 결합 위치', type: 'i18n', langs: ['ko'] }
      ]
    }
  ];
}

const partOptions = (g) => (g.parts || []).map((p, i) => ({ value: p.code, label: tKo(p.label) || p.text?.value?.ko || `부위 ${i + 1}`, color: p.color }));

// ---------- 목록 ----------
function miniScene(g) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  try {
    const sc = buildScene(svg, g, `m${Math.random().toString(36).slice(2, 7)}`);
    const last = g.steps?.[g.steps.length - 1];
    if (last) applyState(sc, { ...last, highlight: [] }, { animate: false });
  } catch { /* 그리지 못하면 빈 그림 */ }
  svg.setAttribute('class', 'mini-scene');
  return svg;
}

export default async function (view, params, { go }) {
  const s = await pickSeries(params, go, 'guides');
  if (params.id || params.new) return guideEditor(view, params, go, s);
  const ctx = await editCtx(s.id);
  const detail = await getDoc(seriesPath(s.id), { optional: true });
  if (!detail) {
    add(view, seriesTop(s), h('div', { class: 'empty-box' }, '이 작품은 아직 상세 정보가 없습니다. 「작품 정보」에서 먼저 저장해 주세요.'));
    return;
  }
  const docs = new Map();
  for (const o of ctx.guideOptions) docs.set(o.value, await getDoc(guidePath(o.value), { optional: true }));
  for (const id of detail.guides || []) if (!docs.has(id)) docs.set(id, await getDoc(guidePath(id), { optional: true }));
  const unlinked = [...docs.keys()].filter((id) => !(detail.guides || []).includes(id));

  const extra = unlinked.length ? h('section', { class: 'panel' },
    h('h3', {}, '작품 페이지에 아직 연결하지 않은 가이드'),
    h('div', { class: 'btn-row' }, unlinked.map((id) => {
      const b = h('button', { type: 'button', class: 'btn' }, `+ ${tKo(docs.get(id)?.title) || id} 연결`);
      b.addEventListener('click', () => busy(b, async () => {
        const d = await getDoc(seriesPath(s.id));
        (d.guides ||= []).push(id);
        await saveDoc(seriesPath(s.id), d, { note: `가이드 연결: ${id}` });
        toast('작품 페이지에 연결했습니다.');
        go('guides', { series: s.id, r: Date.now() });
      }));
      return b;
    }))) : null;

  await collectionPage(view, {
    route: 'guides', params: { ...params, series: s.id }, go,
    noun: '가이드',
    path: seriesPath(s.id),
    top: seriesTop(s),
    arrayOf: (d) => (d.guides ||= []),
    keyOf: (id) => id,
    cardOf: (id) => {
      const g = docs.get(id);
      return { title: tKo(g?.title) || id, sub: g ? `${KIND[g.kind]?.replace(/ \(.*\)/, '') || ''} · ${g.steps?.length || 0}단계${g.orderVerified ? '' : ' · 순서 미확인'}` : '가이드 파일을 찾지 못함', tags: [], img: null, placeholder: '◇' };
    },
    searchText: (id) => `${id} ${tKo(docs.get(id)?.title)}`,
    listNote: '「순서 바꾸기」로 작품 페이지의 가이드 순서를 바꿉니다.',
    fields: () => [],
    newItem: () => ''
  });
  // 카드에 도면 미리보기
  for (const a of view.querySelectorAll('.card-item .card-link')) {
    const id = new URLSearchParams(a.getAttribute('href')?.split('?')[1]).get('id');
    const g = docs.get(id);
    if (g) put(a.querySelector('.card-pic'), miniScene(g));
  }
  if (extra) add(view, extra);
}

export function guideTabs(ctx, getG) {
  return {
    info: ['기본 정보', () => [
      { k: 'title', label: '가이드 제목', type: 'i18n', langs: ['ko'], required: true, placeholder: '예: 가디언 3체합체 구조' },
      { k: 'kind', label: '종류', type: 'select', options: KIND, required: true },
      { k: 'subject', label: '대상 로봇', type: 'ref', options: ctx.unitOptions },
      { k: 'summary', label: '한 줄 소개', type: 'i18nText', langs: ['ko'], rows: 2 },
      { k: 'orderVerified', label: '단계 순서가 자료(애니메이션 장면·공식 설정)로 확인되었습니다', type: 'bool', wide: true, hint: '확인되지 않았으면 체크하지 마세요. 홈페이지에 「순서 미확인」 표시가 붙습니다.' },
      { k: 'notice', label: '주의 문구', type: 'i18nText', langs: ['ko'], rows: 3 },
      { k: 'referenceNote', label: '근거 설명 (애니메이션 기준)', type: 'i18nText', langs: ['ko'], rows: 3, hint: '완구의 변형 방식이 아니라 실제 애니메이션 장면·공식 설정을 기준으로 만듭니다.' },
      ...evidenceFields(),
      sourcesField()
    ]],
    parts: ['부위', () => [
      {
        k: 'parts', label: '부위 (색으로 나눠 그릴 조각)', type: 'objlist', addLabel: '+ 부위 추가', newTitle: '새 부위', open: false,
        hint: '출처로 확인되지 않은 부위는 「점선」에 체크해 회색 점선으로 표시합니다.',
        summary: (p) => tKo(p.label) || p.text?.value?.ko || '부위',
        newItem: (n) => ({ code: `p${Date.now().toString(36)}${n}`, label: { ko: '' }, color: PALETTE[n % PALETTE.length], shapes: [] }),
        fields: [
          { k: 'label', label: '부위 이름', type: 'i18n', langs: ['ko'], required: true, placeholder: '예: 가드 스타 · 흉부·머리' },
          { k: 'unit', label: '담당 로봇', type: 'ref', options: ctx.unitOptions },
          { k: 'color', label: '색', type: 'color' },
          { k: 'dashed', label: '출처 미확인 부위 (점선으로 표시)', type: 'bool' },
          partTextField,
          regionsField()
        ]
      }
    ]],
    steps: ['단계', () => [
      { k: 'steps', label: '단계', type: 'objlist', addLabel: '+ 단계 추가', newTitle: '새 단계', open: false, summary: (st, i) => `${tKo(st.title) || '제목 없음'}`, newItem: () => ({ title: { ko: '' }, body: { ko: '' }, highlight: [], state: {} }), fields: stepFields(partOptions(getG())) }
    ]],
    separation: ['분리', () => [
      {
        k: 'separation', label: '', type: 'obj', fields: [
          { k: 'available', label: '분리할 수 있습니다 (작중 분리 장면이 있음)', type: 'bool', wide: true },
          { k: 'note', label: '분리 설명', type: 'i18nText', langs: ['ko'], rows: 3 },
          { k: 'steps', label: '분리 단계', type: 'objlist', addLabel: '+ 분리 단계 추가', summary: (st) => tKo(st.title), fields: [{ k: 'title', label: '제목', type: 'i18n', langs: ['ko'] }, { k: 'body', label: '설명', type: 'i18nText', langs: ['ko'], rows: 2 }] }
        ]
      }
    ]]
  };
}

// ---------- 편집 ----------
async function guideEditor(view, params, go, s) {
  const isNew = !params.id;
  const ctx = await editCtx(s.id);
  const original = isNew ? null : await getDoc(guidePath(params.id), { optional: true });
  if (!isNew && !original) {
    add(view, h('div', { class: 'empty-box' }, '가이드를 찾지 못했습니다.', h('p', {}, h('a', { href: `#/guides?series=${s.id}` }, '← 가이드 목록'))));
    return;
  }
  let g = isNew
    ? { id: '', series: s.id, kind: 'combine', subject: '', title: { ko: '' }, summary: { ko: '' }, orderVerified: false, reference: 'anime', basis: 'secondary', verification: 'checking', sources: [], viewBox: '0 0 800 600', parts: [], steps: [{ title: { ko: '완성 형태' }, body: { ko: '' }, highlight: [], state: {} }], separation: { available: false } }
    : clone(original);
  let saved = !isNew;

  const TABS = guideTabs(ctx, () => g);
  let tab = params.tab && TABS[params.tab] ? params.tab : 'info';
  let form = null;
  const formBox = h('div', { class: 'panel form-panel' });
  const tabBar = h('div', { class: 'tabs-bar', role: 'tablist' });
  const collect = () => { if (form) g = form.get(); };
  function renderTab() {
    form = buildForm(TABS[tab][1](), g, ctx);
    put(formBox, form.el);
    put(tabBar, Object.entries(TABS).map(([k, [label]]) => h('button', { type: 'button', role: 'tab', class: 'tab-btn', 'aria-selected': String(k === tab), onclick: () => {
      try { collect(); } catch (e) { return toast(e.message, 'error'); }
      tab = k;
      renderTab();
      redraw();
    } }, label, k === 'parts' ? h('span', { class: 'count' }, ` ${g.parts?.length || 0}`) : k === 'steps' ? h('span', { class: 'count' }, ` ${g.steps?.length || 0}`) : null)));
  }

  // ----- 미리보기 -----
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const stage = h('div', { class: 'stage blueprint-frame admin-stage' }, svg);
  const stepSel = h('select', { class: 'input', 'aria-label': '미리볼 단계' });
  const prevBtn = h('button', { type: 'button', class: 'icon-btn', 'aria-label': '이전 단계' }, '◀');
  const nextBtn = h('button', { type: 'button', class: 'icon-btn', 'aria-label': '다음 단계' }, '▶');
  let scene = null, pg = null, stepIdx = 0;
  function draw(data) {
    pg = normalizeGuide(clone(data), original);
    try {
      scene = buildScene(svg, pg, 'adm');
      put(stepSel, (pg.steps || []).map((st, i) => h('option', { value: i, selected: i === stepIdx }, `${i + 1}. ${tKo(st.title) || '제목 없음'}`)));
      stepIdx = Math.min(stepIdx, (pg.steps?.length || 1) - 1);
      show(false);
    } catch { /* 입력 중 */ }
  }
  function show(anim = true) {
    const st = pg?.steps?.[stepIdx];
    if (!scene || !st) return;
    stepSel.value = String(stepIdx);
    applyState(scene, st, { animate: anim });
    drawOverlay(scene, st, anim);
  }
  stepSel.addEventListener('change', () => { stepIdx = Number(stepSel.value); show(); });
  prevBtn.addEventListener('click', () => { stepIdx = Math.max(0, stepIdx - 1); show(); });
  nextBtn.addEventListener('click', () => { stepIdx = Math.min((pg?.steps?.length || 1) - 1, stepIdx + 1); show(); });
  const redraw = () => { try { draw(form ? form.get() : g); } catch { draw(g); } };
  let timer;
  formBox.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(redraw, 250); view.dataset.dirty = '1'; });
  formBox.addEventListener('change', () => { clearTimeout(timer); timer = setTimeout(redraw, 100); view.dataset.dirty = '1'; });
  formBox.addEventListener('toggle', (e) => {
    // 단계 탭에서 펼친 단계를 미리보기에 보여 줍니다
    const item = e.target.closest?.('.obj-item');
    if (tab === 'steps' && item?.open && item.parentElement?.closest('.fld-objlist')?.parentElement === form?.el) {
      stepIdx = [...item.parentElement.children].indexOf(item);
      show();
    }
  }, true);

  const status = h('span');
  const paths = () => [guidePath(g.id), seriesPath(s.id)];
  const refresh = async () => g.id && put(status, await statusBadge(paths()));

  async function save() {
    collect();
    if (!g.steps?.length) throw userError('단계를 1개 이상 추가해 주세요.');
    for (const p of g.parts || []) if (!p.shapes?.length) throw userError(`부위 「${tKo(p.label) || p.code}」의 도면 위치를 1개 이상 골라 주세요.`);
    if (!saved) {
      const base = g.subject ? `${g.subject}-${g.kind === 'transform' ? 'transform' : 'structure'}` : makeId(g.title, [], 'guide');
      let id = base;
      for (let n = 2; await getDoc(guidePath(id), { optional: true }); n++) id = `${base}-${n}`;
      checkId(id, []);
      g.id = id;
    }
    g = normalizeGuide(g, original);
    g.series ||= s.id;
    g.viewBox ||= '0 0 800 600';
    await saveDoc(guidePath(g.id), g, { note: saved ? '가이드 수정' : '가이드 추가' });
    // 작품·대상 로봇에 연결
    const d = await getDoc(seriesPath(s.id));
    let linked = false;
    if (!(d.guides || []).includes(g.id)) { (d.guides ||= []).push(g.id); linked = true; }
    const u = g.subject && d.units?.find((x) => x.id === g.subject);
    if (u && !(u.guides || []).includes(g.id)) { (u.guides ||= []).push(g.id); linked = true; }
    if (linked) await saveDoc(seriesPath(s.id), d, { note: `가이드 연결: ${g.id}` });
    const wasNew = !saved;
    saved = true;
    view.dataset.dirty = '0';
    renderTab();
    redraw();
    refresh();
    if (wasNew) history.replaceState(null, '', `#/guides?series=${s.id}&id=${g.id}`);
  }

  add(view, 
    h('div', { class: 'edit-top' }, h('a', { class: 'back-link', href: `#/guides?series=${s.id}`, onclick: (e) => { if (view.dataset.dirty === '1' && !confirm('저장하지 않은 내용이 있습니다. 목록으로 갈까요?')) e.preventDefault(); else view.dataset.dirty = '0'; } }, '← 가이드 목록'), status),
    h('h2', { class: 'edit-title' }, isNew ? '새 변형·합체 가이드' : tKo(g.title)),
    h('div', { class: 'guide-layout' },
      h('div', { class: 'guide-preview panel' },
        h('div', { class: 'preview-head' }, h('strong', {}, '도면 미리보기'), h('div', { class: 'row' }, prevBtn, stepSel, nextBtn)),
        stage,
        h('p', { class: 'fld-hint' }, '입력하면 바로 바뀝니다. 실제 기체 모양이 아닌 정면 개념도이며, 색은 담당 부위를 나타냅니다.')),
      h('div', { class: 'guide-form' }, tabBar, formBox)),
    actionBar({
      onSave: async () => { await save(); toast('저장했습니다. 아직 홈페이지에는 보이지 않습니다.'); },
      onPublish: async () => { await save(); await publish(paths()); refresh(); toast('홈페이지에 게시했습니다.'); },
      onPreview: () => openPreview(`../guide.html?id=${encodeURIComponent(g.id || 'x')}`, save),
      onDelete: async () => {
        if (!saved) { view.dataset.dirty = '0'; return go('guides', { series: s.id }); }
        if (!(await ask(`「${tKo(g.title)}」을(를) 작품 페이지와 로봇 연결에서 뺄까요?\n가이드 자체는 지우지 않아 나중에 다시 연결할 수 있습니다.`, { ok: '빼기', danger: true }))) return;
        const d = await getDoc(seriesPath(s.id));
        d.guides = (d.guides || []).filter((x) => x !== g.id);
        for (const u of d.units || []) if (u.guides?.includes(g.id)) u.guides = u.guides.filter((x) => x !== g.id);
        await saveDoc(seriesPath(s.id), d, { note: `가이드 연결 해제: ${g.id}` });
        toast('작품 페이지에서 뺐습니다. 「게시」하면 홈페이지에서도 빠집니다.');
        view.dataset.dirty = '0';
        go('guides', { series: s.id });
      },
      deleteLabel: isNew ? '취소' : '작품에서 빼기'
    }));
  renderTab();
  redraw();
  refresh();
}
