// 로봇 분류(유형)·합체 계열·합체 단계·구성원 수·합체 계보 계산 (공개 홈페이지와 관리자 페이지 공용)
// - 데이터: unit.types[](유형, 여러 개 가능) · unit.members[](합체 구성원) · unit.family(계열, 비우면 자동)
//           unit.stage(합체 단계, 비우면 자동) · unit.memberCount(구성원 수, 비우면 자동) · unit.showVideos(영상 표시: 비우면 자동)
// - members[].role: base(이전 합체 형태) · added(추가 구성원) · support(무장 합체 지원 메카) · replace(교체 구성원, replaces 로 대상 표시) · member
//   비우면 자동으로 판단합니다. 한 로봇이 여러 합체 형태의 구성원이 될 수 있고, 같은 영상도 여러 로봇에 붙일 수 있습니다.
// - 단순 무기 사용·일시적인 무기 장착은 합체 형태로 등록하지 않습니다(무기·필살기 항목에 적음).

export const UNIT_TYPES = {
  individual: { label: '개별 로봇', group: 'single', rank: 0 },
  component_robot: { label: '합체 구성 로봇', group: 'single', rank: 1 },
  component_mecha: { label: '합체 구성 메카', group: 'single', rank: 2 },
  support_mecha: { label: '지원 메카', group: 'support', rank: 3 },
  basic_combo: { label: '기본 합체', group: 'combo', rank: 10 },
  intermediate_combo: { label: '중간 합체', group: 'combo', rank: 11 },
  armed_combo: { label: '무장 합체', group: 'armed', rank: 12 },
  full_armor: { label: '전신무장', group: 'armed', rank: 13 },
  additional_combo: { label: '추가 합체', group: 'power', rank: 14 },
  power_up_combo: { label: '강화 합체', group: 'power', rank: 15 },
  special_combo: { label: '특수 합체', group: 'combo', rank: 16 },
  special_power_up: { label: '특수 강화 형태', group: 'power', rank: 17 },
  final_combo: { label: '최종 합체', group: 'final', rank: 18 }
};
export const TYPE_KEYS = Object.keys(UNIT_TYPES);
export const COMBO_TYPES = new Set(['basic_combo', 'intermediate_combo', 'armed_combo', 'full_armor', 'additional_combo', 'power_up_combo', 'final_combo', 'special_combo', 'special_power_up']);

export const MEMBER_ROLES = {
  member: '구성원',
  base: '이전 합체 형태',
  added: '추가 구성원',
  support: '무장 합체 지원 메카',
  replace: '교체 구성원'
};

/** 도감 필터 */
export const TYPE_FILTERS = {
  all: { label: '전체', test: () => true },
  ally: { label: '아군', test: (u) => u.side === 'ally' || u.side === 'neutral' },
  enemy: { label: '적군', test: (u) => u.side === 'enemy' },
  single: { label: '개별 로봇', test: (u, L) => L.typesOf(u).some((t) => t === 'individual' || t === 'component_robot' || t === 'component_mecha') },
  combo: { label: '합체 로봇', test: (u, L) => L.isCombo(u) },
  armed: { label: '무장 합체', test: (u, L) => L.typesOf(u).some((t) => t === 'armed_combo' || t === 'full_armor') },
  power: { label: '강화 및 최종 합체', test: (u, L) => L.typesOf(u).some((t) => UNIT_TYPES[t]?.group === 'power' || t === 'final_combo') },
  support: { label: '지원 메카', test: (u, L) => L.typesOf(u).includes('support_mecha') }
};

const tKo = (v) => (v == null ? '' : typeof v === 'string' ? v : v.ko || v.ja || v.en || '');

/**
 * 계보 색인 만들기
 * @param {Array} units 모든 로봇(series 필드 포함)
 * @param {Map<string, Array>} familiesBySeries 작품별 계열 이름표 [{ id, name }]
 */
export function buildLineage(units, familiesBySeries = new Map()) {
  const byId = new Map(units.map((u) => [u.id, u]));
  const parents = new Map(); // 구성원 → 이 로봇이 들어가는 합체 형태들(다음 합체 형태)
  for (const u of units) for (const m of u.members || []) {
    if (!byId.has(m.unit)) continue;
    (parents.get(m.unit) || parents.set(m.unit, []).get(m.unit)).push(u);
  }

  const hasMembers = (u) => (u.members || []).some((m) => byId.has(m.unit));

  /** 유형: 직접 정한 값 → 없으면 구조로 추정 */
  const typeCache = new Map();
  function typesOf(u) {
    if (!u) return [];
    if (Array.isArray(u.types) && u.types.length) return u.types;
    if (typeCache.has(u.id)) return typeCache.get(u.id);
    const out = [];
    const isMemberOf = (parents.get(u.id) || []).length > 0;
    const robot = (u.forms || []).some((f) => f.kind === 'robot') || /main|leader|final_boss|ancient/.test(u.role || '');
    if (u.isCombination || hasMembers(u) || u.role === 'combination') {
      const base = (u.members || []).some((m) => hasMembers(byId.get(m.unit) || {}));
      out.push(base ? 'additional_combo' : 'basic_combo');
    } else if (isMemberOf) out.push(robot ? 'component_robot' : 'component_mecha');
    else if (u.role === 'support') out.push('support_mecha');
    else out.push('individual');
    typeCache.set(u.id, out);
    return out;
  }
  const isCombo = (u) => typesOf(u).some((t) => COMBO_TYPES.has(t));

  /** 합체 단계: 구성원이 없으면 0, 있으면 구성원 중 가장 높은 단계 + 1 (직접 정한 값 우선) */
  const stageCache = new Map();
  function stageOf(u, seen = new Set()) {
    if (!u) return 0;
    if (Number.isFinite(u.stage)) return u.stage;
    if (stageCache.has(u.id)) return stageCache.get(u.id);
    if (seen.has(u.id)) return 0;
    seen.add(u.id);
    const ms = (u.members || []).map((m) => byId.get(m.unit)).filter(Boolean);
    const s = ms.length ? 1 + Math.max(...ms.map((x) => stageOf(x, seen))) : 0;
    stageCache.set(u.id, s);
    return s;
  }

  /** 구성원 수: 더 나눌 수 없는 구성원(잎)의 수 (직접 정한 값 우선) */
  function leavesOf(u, seen = new Set()) {
    if (!u || seen.has(u.id)) return [];
    seen.add(u.id);
    const ms = (u.members || []).filter((m) => byId.has(m.unit) && m.role !== 'replace-out');
    if (!ms.length) return [u.id];
    const set = new Set();
    // 교체 구성원: 바뀌는 대상은 빼고 새 구성원을 넣습니다.
    const replaced = new Set(ms.filter((m) => m.role === 'replace' && m.replaces).map((m) => m.replaces));
    for (const m of ms) for (const id of leavesOf(byId.get(m.unit), new Set(seen))) if (!replaced.has(id)) set.add(id);
    return [...set];
  }
  const memberCountOf = (u) => (Number.isFinite(u?.memberCount) ? u.memberCount : hasMembers(u) ? leavesOf(u).length : 0);

  /** 구성원 역할(직접 정한 값 → 자동) */
  function memberRole(u, m) {
    if (m.role && MEMBER_ROLES[m.role]) return m.role;
    const mu = byId.get(m.unit);
    if (!mu) return 'member';
    if (hasMembers(mu)) return 'base';
    if ((u.members || []).some((x) => hasMembers(byId.get(x.unit) || {}))) {
      return typesOf(mu).includes('support_mecha') || typesOf(u).some((t) => t === 'armed_combo' || t === 'full_armor') ? 'support' : 'added';
    }
    if (typesOf(u).some((t) => t === 'armed_combo' || t === 'full_armor') && typesOf(mu).includes('support_mecha')) return 'support';
    return 'member';
  }

  // ── 합체 계열: 작품 안에서 합체 관계로 이어진 로봇끼리 묶습니다(직접 정한 family 우선) ──
  const comp = new Map();
  const find = (x) => { while (comp.get(x) !== x) { comp.set(x, comp.get(comp.get(x))); x = comp.get(x); } return x; };
  const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) comp.set(ra, rb); };
  for (const u of units) comp.set(u.id, u.id);
  for (const u of units) for (const m of u.members || []) {
    const mu = byId.get(m.unit);
    // 같은 작품·같은 진영끼리만 묶습니다(예: 적이 빼앗아 만든 합체는 적 계열로).
    const camp = (x) => (x.side === 'enemy' ? 'e' : 'a');
    if (mu && mu.series === u.series && camp(mu) === camp(u)) union(u.id, mu.id);
  }
  // 계열을 대표하는 형태: 최종 합체 → 강화 → 추가 → 기본 → 무장 → 특수 순
  const SCORE = { final_combo: 6, power_up_combo: 5, special_power_up: 4.5, additional_combo: 4, basic_combo: 3, armed_combo: 2, full_armor: 2, intermediate_combo: 1, special_combo: 1 };
  const topScore = (u) => Math.max(0, ...typesOf(u).map((t) => SCORE[t] || 0));
  const order0 = new Map(units.map((u, i) => [u.id, i]));
  const groups = new Map();
  for (const u of units) (groups.get(find(u.id)) || groups.set(find(u.id), []).get(find(u.id))).push(u);
  const familyOfId = new Map();
  const families = new Map(); // key → { key, series, name, units[], top }
  for (const list of groups.values()) {
    const linked = list.length > 1;
    for (const u of list) {
      let key;
      let name;
      const named = u.family && (familiesBySeries.get(u.series) || []).find((f) => f.id === u.family);
      if (u.family) {
        key = `${u.series}:${u.family}`;
        name = tKo(named?.name) || u.family;
      } else if (linked) {
        const top = [...list].sort((a, b) => topScore(b) - topScore(a) || stageOf(b) - stageOf(a) || memberCountOf(b) - memberCountOf(a) || order0.get(a.id) - order0.get(b.id))[0];
        key = `${u.series}:auto-${top.id}`;
        name = `${tKo(top.name)} 계열`;
      } else {
        // 합체 관계가 없는 로봇: 소속(팀) 기준으로 묶습니다.
        const g = tKo(u.group) || (u.side === 'enemy' ? '적 메카' : '그 밖의 로봇');
        key = `${u.series}:group-${g}`;
        name = g;
      }
      familyOfId.set(u.id, key);
      const f = families.get(key) || families.set(key, { key, series: u.series, name, units: [], linked: false }).get(key);
      f.units.push(u);
      if (linked || u.family) f.linked = f.linked || linked;
    }
  }
  const order = new Map(units.map((u, i) => [u.id, i]));
  for (const f of families.values()) {
    // 계열 안 순서: 합체 단계(낮은 것 먼저) → 유형 순서 → 원래 등록 순서(관리자 「순서 바꾸기」)
    const rank = (u) => Math.min(...typesOf(u).map((t) => UNIT_TYPES[t]?.rank ?? 50));
    f.units.sort((a, b) => stageOf(a) - stageOf(b) || rank(a) - rank(b) || order.get(a.id) - order.get(b.id));
    f.top = [...f.units].sort((a, b) => stageOf(b) - stageOf(a))[0];
    f.side = f.units.some((u) => u.side === 'enemy') && !f.units.some((u) => u.side === 'ally') ? 'enemy' : f.units[0].side;
  }

  /** 이 로봇이 속한 계열의 모든 합체 형태(낮은 단계부터) */
  function familyCombos(u) {
    const f = families.get(familyOfId.get(u.id));
    return f ? f.units.filter(hasMembers).sort((a, b) => stageOf(a) - stageOf(b) || order.get(a.id) - order.get(b.id)) : [];
  }

  /** 영상 영역을 보여 줄지: 직접 정한 값 → 합체 형태만 */
  const showVideos = (u) => (typeof u.showVideos === 'boolean' ? u.showVideos : isCombo(u));

  return {
    byId, parents, typesOf, isCombo, stageOf, memberCountOf, memberRole, hasMembers,
    families, familyOf: (u) => families.get(familyOfId.get(u.id)), familyCombos, showVideos,
    nextForms: (u) => parents.get(u.id) || [],
    typeLabels: (u) => typesOf(u).map((t) => UNIT_TYPES[t]?.label || t)
  };
}
