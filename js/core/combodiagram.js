// 합체 다이어그램 (2026-12-15 디자인 리뉴얼 4차): 로봇 상세·변형·합체 가이드가 함께 씁니다.
// 데이터(members·types·stage)는 lineage.js 계산 그대로 쓰고, 화면에서만 이미지 + 「+」 + 화살표로 그립니다.
// 유형 색: 기본·중간 합체(시안) · 무장 합체·전신무장(앰버) · 추가·강화 합체(보라) · 최종 합체(마젠타) · 특수 합체·특수 강화(초록)
import { t } from './i18n.js';
import { esc, tx, emblem, unregistered } from './ui.js';
import { isUsable } from './media.js';
import { MEMBER_ROLES } from './lineage.js';

export const ARROW = '<svg class="flow-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-5-6 6 6-6 6"/></svg>';

const TONE = {
  basic_combo: 'basic', intermediate_combo: 'basic',
  armed_combo: 'armed', full_armor: 'armed',
  additional_combo: 'power', power_up_combo: 'power',
  final_combo: 'final',
  special_combo: 'special', special_power_up: 'special'
};
export const TONE_LEGEND = [
  ['basic', '기본·중간 합체'],
  ['armed', '무장 합체·전신무장'],
  ['power', '추가·강화 합체'],
  ['special', '특수 합체·특수 강화'],
  ['final', '최종 합체']
];
/** 대표 유형 색: 가장 높은 단계의 합체 유형 */
export function toneOf(L, u) {
  const order = ['final', 'special', 'power', 'armed', 'basic'];
  const tones = L.typesOf(u).map((x) => TONE[x]).filter(Boolean);
  return order.find((o) => tones.includes(o)) || '';
}

export const thumbOf = (u) => (isUsable(u.images?.main) ? `<img src="${esc(u.images.main.src)}" alt="" loading="lazy" decoding="async">` : emblem(u, 'sm'));

export function linNode(u, { cls = '', note = '', currentId = '' } = {}) {
  if (!u) return '';
  return `<a class="lin-node ${cls}${u.id === currentId ? ' is-current' : ''}" href="unit.html?id=${encodeURIComponent(u.id)}" title="${esc(t(u.name))}">
    <span class="lin-thumb" aria-hidden="true">${thumbOf(u)}</span><span>${tx(u.name)}</span>${note ? `<small>${esc(note)}</small>` : ''}</a>`;
}

/** 합체 한 줄: 구성원 + 구성원 → 결과 (유형 색 띠, 다음 형태로 이어지는 분기 표시) */
export function equationHTML(L, c, { currentId = '', showNext = true } = {}) {
  const ms = (c.members || []).filter((m) => L.byId.has(m.unit));
  const parts = ms.map((m) => {
    const r = L.memberRole(c, m);
    const note = r === 'member' ? (m.slot ? t(m.slot) : '') : MEMBER_ROLES[r] + (r === 'replace' && m.replaces && L.byId.has(m.replaces) ? ` (${t(L.byId.get(m.replaces).name)} 대신)` : '');
    return linNode(L.byId.get(m.unit), { note, currentId });
  });
  const next = showNext ? L.nextForms(c) : [];
  const meta = [c.combineName ? t(c.combineName) : '', `합체 단계 ${L.stageOf(c)}`, `구성원 ${L.memberCountOf(c)}`, c.directCombine ? '중간 형태를 거치지 않는 직접 합체도 있음' : ''].filter(Boolean).join(' · ');
  const tone = toneOf(L, c);
  return `<div class="lineage-row${tone ? ` tone-${tone}` : ''}${c.id === currentId ? ' is-current' : ''}">
    <div class="lin-parts">${parts.length ? parts.join('<span class="lin-op" aria-label="더하기">+</span>') : `<span class="muted small">구성 메카 ${unregistered('미등록')}</span>`}</div>
    <span class="lin-op arrow" aria-label="합체하면">${ARROW}</span>${linNode(c, { cls: 'is-result', currentId })}
    <p class="lin-meta"><span class="lin-type">${esc(L.typeLabels(c).join(' · '))}</span>${esc(meta)}${
      next.length ? ` <span class="lin-next">→ 다음 형태 ${next.map((n) => `<a href="unit.html?id=${encodeURIComponent(n.id)}">${tx(n.name)}</a>`).join(', ')}${next.length > 1 ? ' <b>(분기)</b>' : ''}</span>` : ''
    }</p>
  </div>`;
}

/** 계열 전체 계보: 합체 단계별로 묶은 줄 + 유형 색 안내 */
export function lineageMapHTML(L, unit, { currentId = unit?.id || '' } = {}) {
  const combos = L.familyCombos(unit);
  if (!combos.length) return '';
  const stages = [...new Set(combos.map((c) => L.stageOf(c)))].sort((a, b) => a - b);
  const tones = new Set(combos.map((c) => toneOf(L, c)).filter(Boolean));
  return `<div class="lineage-map">
    <ul class="tone-legend" aria-label="합체 유형 색">${TONE_LEGEND.filter(([k]) => tones.has(k)).map(([k, v]) => `<li class="tone-${k}"><i></i>${esc(v)}</li>`).join('')}</ul>
    ${stages.map((s) => `<section class="lmap-stage" aria-label="합체 단계 ${s}">
      <h3 class="lmap-stage-title"><span class="mono">STAGE ${String(s).padStart(2, '0')}</span>${s}단계 합체</h3>
      <div class="lineage-rows">${combos.filter((c) => L.stageOf(c) === s).map((c) => equationHTML(L, c, { currentId })).join('')}</div>
    </section>`).join('')}
  </div>`;
}
