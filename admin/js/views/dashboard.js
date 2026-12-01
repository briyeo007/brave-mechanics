// 홈: 게시 대기 변경, 바로 가기, 작품별 현황, 최근 작업
import { h, tKo, toast, busy, ago, add } from '../kit.js';
import { getDoc, statusMap, publish, revisions, seriesList, docLabel } from '../store.js';

const ACTION = { save: '저장', import: '가져오기', restore: '되살리기', delete: '삭제', publish: '게시', unpublish: '게시 취소' };

export default async function (view, params, { go }) {
  const [status, series] = await Promise.all([statusMap(), seriesList()]);
  const dirty = [...status.values()].filter((e) => e.dirty);

  // ----- 게시 대기 -----
  const pubAll = h('button', { type: 'button', class: 'btn btn-publish btn-lg' }, h('strong', {}, `${dirty.length}건 모두 홈페이지에 게시`), h('small', {}, '방문자에게 바로 보입니다'));
  pubAll.addEventListener('click', () => busy(pubAll, async () => {
    await publish(dirty.map((e) => e.path));
    toast('모두 게시했습니다. 홈페이지에 바로 반영됩니다.');
    go('dashboard', { r: Date.now() });
  }));
  add(view, dirty.length
    ? h('section', { class: 'panel pending-panel' },
        h('h2', {}, '게시를 기다리는 변경'),
        h('p', { class: 'muted' }, '저장은 되었지만 아직 홈페이지에 공개하지 않은 내용입니다.'),
        h('ul', { class: 'pending-list' }, dirty.map((e) => h('li', {}, h('span', {}, docLabel(e.path, series)), h('span', { class: 'muted small' }, ago(e.draft?.updated_at))))),
        h('div', { class: 'btn-row' }, pubAll, h('a', { class: 'btn btn-ghost', href: '../?preview=1', target: '_blank', rel: 'noopener' }, '게시 전에 미리보기 ↗')))
    : h('section', { class: 'panel ok-panel' }, h('h2', {}, '✓ 모든 변경이 홈페이지에 게시되어 있습니다')));

  // ----- 바로 가기 -----
  const quick = (icon, label, desc, href) => h('a', { class: 'quick-card', href }, h('span', { class: 'quick-icon', 'aria-hidden': 'true' }, icon), h('strong', {}, label), h('small', {}, desc));
  add(view, h('h2', { class: 'h-sub' }, '무엇을 할까요?'), h('div', { class: 'quick-grid' },
    quick('🤖', '로봇 추가·수정', '사진·제원·무기·합체', '#/units'),
    quick('🧑', '등장인물 추가·수정', '아군·악당·성우', '#/characters'),
    quick('▶', 'YouTube 영상 추가', '주소만 붙여 넣기', '#/videos'),
    quick('📷', '사진 올리기', '원작 애니메이션 이미지', '#/images'),
    quick('◇', '변형·합체 가이드', '단계별 도면', '#/guides'),
    quick('📺', '작품 정보', '소개·방영판·주제가', '#/series'),
    quick('📚', '출처 관리', '나무위키·위키백과', '#/sources')));

  // ----- 작품별 현황 -----
  const rows = [];
  for (const s of series) {
    const d = s.dataFile ? await getDoc(s.dataFile, { optional: true }) : null;
    const im = s.imagesFile ? await getDoc(s.imagesFile, { optional: true }) : null;
    rows.push(h('a', { class: 'series-stat', href: `#/units?series=${s.id}` },
      h('strong', {}, tKo(s.title)),
      h('span', { class: 'stat-nums' },
        h('span', {}, `로봇 ${d?.units?.length || 0}`),
        h('span', {}, `인물 ${d?.characters?.length || 0}`),
        h('span', {}, `가이드 ${d?.guides?.length || 0}`),
        h('span', {}, `사진 ${im?.images?.length || 0}`))));
  }
  add(view, h('h2', { class: 'h-sub' }, '작품별 현황'), h('div', { class: 'series-stats' }, rows));

  // ----- 최근 작업 -----
  const revs = await revisions(null, 10).catch(() => []);
  add(view, h('h2', { class: 'h-sub' }, '최근 작업'),
    h('section', { class: 'panel' }, revs.length
      ? h('ul', { class: 'rev-list' }, revs.map((r) => h('li', {}, h('span', { class: 'chip' }, ACTION[r.action] || r.action), ' ', docLabel(r.path, series), r.note ? h('span', { class: 'muted' }, ` — ${r.note}`) : null, h('span', { class: 'muted small rev-time' }, ago(r.created_at)))))
      : h('p', { class: 'muted' }, '아직 작업 기록이 없습니다.')));
}
