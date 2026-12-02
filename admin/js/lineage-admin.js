// 로봇 편집 화면: 분류(유형)·합체 계열·다음 합체 형태 입력과 합체 계보 미리보기
// - 모든 입력은 체크박스·선택 메뉴·버튼으로만 합니다(코드·JSON 입력 없음).
// - 값을 바꾸지 않고 저장하면 기존 데이터가 그대로 남도록, 원래 값과 같으면 원래 객체를 돌려줍니다.
import { h, put, tKo, makeId, userError } from './kit.js';
import { getDoc, seriesPath } from './store.js';
import { buildLineage, UNIT_TYPES, TYPE_KEYS, MEMBER_ROLES } from '../../js/core/lineage.js';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const nameOf = (u, pd) => u?.nameUser?.ko || u?.dubNames?.[pd]?.ko || tKo(u?.name) || u?.id || '';

/** 유형 체크박스(여러 개) */
export const typesField = {
  k: 'types', label: '로봇 유형 (여러 개 고를 수 있음)', type: 'custom', wide: true,
  make: (def, v) => {
    const cur = Array.isArray(v) ? v : [];
    const boxes = TYPE_KEYS.map((k) => [k, h('input', { type: 'checkbox', checked: cur.includes(k) })]);
    const el = h('fieldset', { class: 'fld fld-wide' },
      h('legend', { class: 'fld-label' }, def.label),
      h('div', { class: 'chips-check' }, boxes.map(([k, cb]) => h('label', { class: 'check chip-check' }, cb, h('span', {}, UNIT_TYPES[k].label)))),
      h('p', { class: 'fld-hint' }, '예: 선가드 전신무장 → 「무장 합체」+「전신무장」. 손에 드는 무기·일시적인 무기 장착은 합체 형태로 고르지 않고 「무기·필살기」에 적습니다. 아무것도 고르지 않으면 합체 관계를 보고 자동으로 정합니다.'));
    return {
      el,
      get: () => {
        const picked = boxes.filter(([, cb]) => cb.checked).map(([k]) => k);
        if (!picked.length) return Array.isArray(v) && !v.length ? v : undefined;
        // 고른 것이 같으면 원래 순서 그대로
        return same([...picked].sort(), [...cur].sort()) ? v : picked;
      }
    };
  }
};

/** 합체 계열: 자동 / 기존 계열 / 새 계열 만들기 */
export const familyField = (families) => ({
  k: 'family', label: '합체 계열', type: 'custom',
  make: (def, v) => {
    const sel = h('select', { class: 'input', id: 'ffamily' },
      h('option', { value: '' }, '(자동: 합체 관계로 묶기)'),
      families.map((f) => h('option', { value: f.id, selected: f.id === v }, tKo(f.name) || f.id)),
      v && !families.some((f) => f.id === v) ? h('option', { value: v, selected: true }, `${v} (기존 값)`) : null,
      h('option', { value: '__new' }, '+ 새 계열 만들기'));
    const name = h('input', { type: 'text', class: 'input', placeholder: '새 계열 이름 (예: 우주경비대 주역 계열)', hidden: true, 'aria-label': '새 계열 이름' });
    sel.addEventListener('change', () => { name.hidden = sel.value !== '__new'; if (!name.hidden) name.focus(); });
    const el = h('div', { class: 'fld' }, h('label', { class: 'fld-label', for: 'ffamily' }, def.label), sel, name,
      h('p', { class: 'fld-hint' }, '비워 두면 합체로 이어진 로봇끼리 자동으로 묶입니다. 도감에서 따로 묶고 싶을 때만 고르세요.'));
    return {
      el,
      get: () => {
        if (sel.value === '__new') {
          const n = name.value.trim();
          if (!n) throw userError('새 계열 이름을 적어 주세요.');
          return `__new:${n}`;
        }
        return sel.value || undefined;
      }
    };
  }
});

/** 영상 영역 표시: 자동 / 보이기 / 숨기기 (값은 true/false) */
export const showVideosField = {
  k: 'showVideos', label: '「변형·합체 및 필살기 영상」 영역', type: 'custom',
  make: (def, v) => {
    const sel = h('select', { class: 'input', id: 'fshowv' },
      h('option', { value: '', selected: typeof v !== 'boolean' }, '자동 (합체 형태만 보이기)'),
      h('option', { value: 'true', selected: v === true }, '항상 보이기'),
      h('option', { value: 'false', selected: v === false }, '숨기기'));
    return {
      el: h('div', { class: 'fld' }, h('label', { class: 'fld-label', for: 'fshowv' }, def.label), sel,
        h('p', { class: 'fld-hint' }, '개별 로봇·구성 메카·지원 메카는 자동으로 숨겨집니다. 이 로봇의 영상을 꼭 보여 주려면 「항상 보이기」를 고르세요.')),
      get: () => (sel.value === '' ? undefined : sel.value === 'true')
    };
  }
};

/** 다음 합체 형태(이 로봇이 들어가는 합체) — 저장할 때 상대 로봇의 구성원 목록을 고칩니다. */
export const nextFormsField = (units, selfId, pd) => ({
  k: '__next', label: '다음 합체 형태 (이 로봇이 들어가는 합체)', type: 'custom', wide: true,
  make: (def) => {
    const init = units.filter((u) => (u.members || []).some((m) => m.unit === selfId)).map((u) => u.id);
    const vals = [...init];
    const chips = h('div', { class: 'chips' });
    const add = h('select', { class: 'input input-sm', 'aria-label': def.label });
    const opts = units.filter((u) => u.id !== selfId);
    const render = () => {
      put(chips, vals.map((id, i) => h('span', { class: 'chip-item' }, nameOf(units.find((u) => u.id === id), pd),
        h('button', { type: 'button', class: 'chip-x', 'aria-label': '빼기', onclick: () => { vals.splice(i, 1); render(); } }, '×'))));
      if (!vals.length) chips.append(h('span', { class: 'muted small' }, '없음'));
      put(add, h('option', { value: '' }, '+ 합체 형태 고르기'), opts.filter((u) => !vals.includes(u.id)).map((u) => h('option', { value: u.id }, nameOf(u, pd))));
    };
    add.addEventListener('change', () => { if (add.value) vals.push(add.value); render(); });
    render();
    return {
      el: h('div', { class: 'fld fld-wide' }, h('label', { class: 'fld-label' }, def.label), h('div', { class: 'refs' }, chips, add),
        h('p', { class: 'fld-hint' }, '여기서 고르면 그 합체 형태의 「합체 구성원」에 이 로봇이 자동으로 들어갑니다. 빼면 구성원에서도 빠집니다.')),
      get: () => (same([...vals].sort(), [...init].sort()) ? undefined : { add: vals.filter((x) => !init.includes(x)), remove: init.filter((x) => !vals.includes(x)) })
    };
  }
});

/** 저장 직전: 임시 값(__next, __new 계열)을 문서에 반영하고 항목에서 지웁니다. */
export function applyLineageEdits(item, doc) {
  if (typeof item.family === 'string' && item.family.startsWith('__new:')) {
    const name = item.family.slice(6);
    doc.families ||= [];
    const found = doc.families.find((f) => tKo(f.name) === name);
    const id = found?.id || makeId({ ko: name, en: name }, doc.families.map((f) => f.id), 'family');
    if (!found) doc.families.push({ id, name: { ko: name } });
    item.family = id;
  }
  const nx = item.__next;
  delete item.__next;
  if (nx) {
    for (const id of nx.add || []) {
      const u = doc.units.find((x) => x.id === id);
      if (u && !(u.members || []).some((m) => m.unit === item.id)) { (u.members ||= []).push({ unit: item.id }); u.isCombination = true; }
    }
    for (const id of nx.remove || []) {
      const u = doc.units.find((x) => x.id === id);
      if (u?.members) u.members = u.members.filter((m) => m.unit !== item.id);
    }
  }
}

/** 구성원 칸에 붙일 필드(역할·교체 대상) */
export const memberExtraFields = (units) => [
  { k: 'role', label: '구성원 역할', type: 'select', options: MEMBER_ROLES, empty: '(자동으로 판단)', hint: '이전 합체 형태: 합체 로봇이 통째로 들어갈 때 · 추가 구성원: 이전 형태에 더해질 때 · 무장 합체 지원 메카: 갑옷·무장으로 붙을 때 · 교체 구성원: 다른 구성원 대신 들어갈 때' },
  { k: 'replaces', label: '교체되는 구성원 (교체 구성원일 때만)', type: 'ref', options: units, empty: '(없음)' }
];

/** 합체 계보 미리보기 (저장된 내용 기준, 저장하면 갱신) */
export function lineagePanel({ seriesId, unitId, name }) {
  const box = h('section', { class: 'img-panel vid-panel lin-panel' });
  (async () => {
    const d = await getDoc(seriesPath(seriesId));
    const pd = d.overview?.primaryDub;
    const units = (d.units || []).map((u) => ({ ...u, series: seriesId }));
    const L = buildLineage(units, new Map([[seriesId, d.families || []]]));
    const me = L.byId.get(unitId);
    if (!me) return put(box, h('p', { class: 'muted' }, '저장하면 합체 계보가 보입니다.'));
    const fam = L.familyOf(me);
    const combos = L.familyCombos(me);
    const label = (u) => nameOf(u, pd);
    const row = (c) => h('li', { class: c.id === unitId ? 'is-current' : '' },
      h('span', {}, (c.members || []).filter((m) => L.byId.has(m.unit)).map((m) => {
        const r = L.memberRole(c, m);
        return `${label(L.byId.get(m.unit))}${r !== 'member' ? `(${MEMBER_ROLES[r]})` : ''}`;
      }).join(' + ') || '구성 미등록'),
      h('span', { class: 'lin-arrow' }, ' → '),
      h('strong', {}, label(c)),
      h('small', { class: 'muted' }, ` · ${L.typeLabels(c).join('·')} · ${L.stageOf(c)}단계 · 구성원 ${L.memberCountOf(c)}`));
    put(box,
      h('h3', {}, '합체 계보 미리보기'),
      h('p', { class: 'small muted' }, `${name}: ${L.typeLabels(me).join(', ')}${fam?.linked ? ` · ${fam.name}` : ''}. 「합체 구성원」「다음 합체 형태」를 바꾸고 저장하면 여기와 홈페이지 계보가 자동으로 다시 그려집니다.`),
      combos.length ? h('ol', { class: 'lin-preview' }, combos.map(row)) : h('p', { class: 'muted' }, '이 로봇은 아직 합체 관계가 없습니다.'),
      h('a', { class: 'btn btn-sm', href: `../unit.html?id=${encodeURIComponent(unitId)}&preview=1#lineage`, target: '_blank', rel: 'noopener' }, '홈페이지 계보 미리보기 ↗'));
  })().catch((e) => put(box, h('p', { class: 'notice' }, `계보를 그리지 못했습니다: ${e.message}`)));
  return box;
}
