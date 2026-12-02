// 고급 설정 「로봇 분류·합체 계보 합치기」 (2026-12-02)
// Supabase 임시 저장본을 덮어쓰지 않고, 저장소(정적 JSON)의 새 로봇·분류·바로잡은 합체 관계만 더합니다.
// - 새 로봇: 임시 저장본에 없는 로봇을 저장소와 같은 위치(앞 로봇 바로 뒤)에 넣습니다.
// - 기존 로봇: 비어 있는 필드(types·directCombine 등)만 채웁니다.
//   합체 구성원은 관리자가 고치지 않은 경우(예전 값 그대로)에만 새 구성원으로 바꾸고, 예전 값은 partMembers 에 남깁니다.
// - 출처: 없는 출처 ID만 더하고, 기존 항목은 그대로 둡니다.
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const clone = (o) => JSON.parse(JSON.stringify(o));

/** 작품 상세 문서 합치기 → { added, filled, relinked } */
export function mergeSeriesDoc(draft, stat) {
  const r = { added: 0, filled: 0, relinked: 0 };
  draft.units ||= [];
  const has = new Map(draft.units.map((u) => [u.id, u]));
  // 1) 새 로봇
  (stat.units || []).forEach((su, i) => {
    if (has.has(su.id)) return;
    const prevId = (stat.units || []).slice(0, i).reverse().find((x) => draft.units.some((d) => d.id === x.id))?.id;
    const at = prevId ? draft.units.findIndex((d) => d.id === prevId) + 1 : 0;
    const copy = clone(su);
    draft.units.splice(at, 0, copy);
    has.set(su.id, copy);
    r.added++;
  });
  // 2) 기존 로봇
  for (const su of stat.units || []) {
    const du = has.get(su.id);
    if (!du || du === su) continue;
    // 합체 관계: 관리자가 고치지 않은 경우만 (예전 구성원 그대로이거나, 예전에 구성원이 없던 경우)
    const untouched = su.partMembers ? same(du.members, su.partMembers) : !(du.members || []).length;
    if (su.members?.length && untouched && !same(du.members, su.members)) {
      if (du.members?.length && !du.partMembers) du.partMembers = du.members;
      du.members = clone(su.members);
      du.isCombination = true;
      // 글은 비어 있거나 「확인 중」 안내뿐일 때만 바꿉니다(관리자가 쓴 글은 그대로).
      for (const k of ['combineNote', 'summary']) {
        const cur = du[k]?.ko || '';
        if (su[k] && (!cur || /확인 중입니다\.?$/.test(cur))) du[k] = clone(su[k]);
      }
      if (su.role === 'combination' && du.role !== 'combination' && !/boss|leader/.test(du.role || '')) du.role = su.role;
      if (su.dubNames && !du.dubNames) du.dubNames = clone(su.dubNames);
      if (su.directCombine && du.directCombine === undefined) du.directCombine = true;
      r.relinked++;
    }
    // 비어 있는 필드 채우기
    for (const k of ['types', 'directCombine', 'family', 'stage', 'memberCount']) {
      if (du[k] === undefined && su[k] !== undefined) { du[k] = clone(su[k]); r.filled++; }
    }
    // 구성원 역할(role·replaces): 같은 구성원인데 역할이 비어 있으면 채움
    for (const sm of su.members || []) {
      const dm = (du.members || []).find((m) => m.unit === sm.unit);
      if (dm) for (const k of ['role', 'replaces']) if (dm[k] === undefined && sm[k] !== undefined) { dm[k] = sm[k]; r.filled++; }
    }
    // 출처
    for (const s of su.sources || []) if (!(du.sources ||= []).some((x) => x.id === s.id)) { du.sources.push(clone(s)); r.filled++; }
  }
  if (stat.families && !draft.families) { draft.families = clone(stat.families); r.filled++; }
  return r;
}

/** 출처 목록 합치기: 없는 출처만 추가 */
export function mergeSources(draft, stat) {
  let added = 0;
  draft.sources ||= [];
  for (const s of stat.sources || []) if (!draft.sources.some((x) => x.id === s.id)) { draft.sources.push(clone(s)); added++; }
  return { added };
}

/**
 * 로봇 영상 지정 채널(KBS·MBC판) 교체 합치기 (2026-12-02)
 * - 저장소에서 「지정 채널 … 교체」 사유로 removed 에 들어간 (영상, 로봇) 조합만 임시 저장본에서 빼고, 원래 항목은 removed.entry 로 보존합니다.
 * - 관리자가 따로 넣은 다른 로봇 영상은 그대로 둡니다. 저장소의 새 KBS·MBC판 로봇 영상 중 없는 것만 더합니다.
 */
export function mergeKbsVideos(draft, stat) {
  const isReplace = (r) => /지정 채널\(GD-GX/.test(r.reason?.ko || '');
  const gone = new Set((stat.removed || []).filter(isReplace).map((r) => `${r.id}~${r.unit}`));
  const key = (v) => `${v.id}~${v.target?.unit || ''}`;
  draft.videos ||= [];
  draft.removed ||= [];
  let removed = 0, added = 0;
  draft.videos = draft.videos.filter((v) => {
    if (v.kind && v.target?.type === 'unit' && gone.has(key(v))) {
      const r = (stat.removed || []).find((x) => isReplace(x) && `${x.id}~${x.unit}` === key(v));
      draft.removed.push({ ...clone(r), entry: v });
      removed++;
      return false;
    }
    return true;
  });
  const has = new Set(draft.videos.filter((v) => v.target?.type === 'unit').map(key));
  for (const sv of stat.videos || []) {
    if (sv.kind !== 'anime' || sv.target?.type !== 'unit' || has.has(key(sv))) continue;
    draft.videos.push(clone(sv));
    has.add(key(sv));
    added++;
  }
  return { removed, added };
}

/** 영상 등록부: 시작 시각이 비어 있는 로봇 영상에 저장소의 시작 시각을 채움 */
export function mergeVideoStarts(draft, stat) {
  let filled = 0;
  for (const sv of stat.videos || []) {
    if (!Number.isFinite(sv.start) || sv.target?.type !== 'unit') continue;
    const dv = (draft.videos || []).find((v) => v.id === sv.id && v.target?.type === 'unit' && v.target.unit === sv.target.unit);
    if (dv && dv.start === undefined) { dv.start = sv.start; dv.startBasis = sv.startBasis; filled++; }
  }
  return { filled };
}

/**
 * 고급 설정 「사용자 지정 명칭·영상 합치기」: 저장소에 들어온 사용자 지정 명칭(nameUser·없는 방영판 이름)과
 * 사용자 지정 영상(rights: user_designated)을 Supabase 임시 저장본에 더합니다. 다른 내용은 바꾸지 않습니다.
 * 관리자가 이미 지운(removed 에 entry 가 있는) 지정 영상은 다시 넣지 않습니다.
 */
export function mergeUserNames(draft, stat) {
  let n = 0;
  const byId = new Map((draft.units || []).map((u, i) => [u.id, i]));
  for (const su of stat.units || []) {
    if (!su.nameUser) continue;
    const i = byId.get(su.id);
    if (i === undefined) continue;
    let u = draft.units[i];
    if (!same(u.nameUser, su.nameUser)) {
      const out = {};
      for (const [k, v] of Object.entries(u)) { if (k === 'nameUser') continue; out[k] = v; if (k === 'name') out.nameUser = clone(su.nameUser); }
      if (!('nameUser' in out)) out.nameUser = clone(su.nameUser);
      u = draft.units[i] = out;
      n++;
    }
    for (const [ver, dn] of Object.entries(su.dubNames || {})) {
      if (!u.dubNames?.[ver]) { u.dubNames = { ...(u.dubNames || {}), [ver]: clone(dn) }; n++; }
    }
  }
  return n;
}

export function mergeUserVideos(draft, stat) {
  const key = (v) => `${v.id}~${v.target?.unit || v.unit || ''}`;
  draft.videos ||= [];
  const has = new Set(draft.videos.map(key));
  const deleted = new Set((draft.removed || []).filter((r) => r.entry?.rights === 'user_designated').map((r) => `${r.id}~${r.unit}`));
  let added = 0;
  for (const sv of stat.videos || []) {
    if (sv.rights !== 'user_designated' || sv.target?.type !== 'unit' || has.has(key(sv)) || deleted.has(key(sv))) continue;
    if (sv.primary) for (const x of draft.videos) if (x.target?.unit === sv.target.unit && x.kind === 'anime' && x.id !== sv.id && x.primary) delete x.primary;
    draft.videos.push(clone(sv));
    has.add(key(sv));
    added++;
  }
  return added;
}
