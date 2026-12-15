// 홈: 게시 대기 변경, 바로 가기, 작품별 현황, 최근 작업
import { h, tKo, toast, busy, ago, add } from '../kit.js';
import { getDoc, statusMap, publish, revisions, seriesList, docLabel } from '../store.js';
import { icon } from '../icons.js';
import { accentStyle } from '../../../js/core/seriestheme.js';

const ACTION = { save: '저장', import: '가져오기', restore: '되살리기', delete: '삭제', publish: '게시', unpublish: '게시 취소' };

export default async function (view, params, { go }) {
  const [status, series] = await Promise.all([statusMap(), seriesList()]);
  const dirty = [...status.values()].filter((e) => e.dirty);
  const docs = await Promise.all(series.map(async (s) => [s.dataFile ? await getDoc(s.dataFile, { optional: true }) : null, s.imagesFile ? await getDoc(s.imagesFile, { optional: true }) : null]));
  const sum = (f) => docs.reduce((n, d) => n + f(d), 0);
  const tile = (k, label, value, href, cls = '') => h('a', { class: `stat-tile ${cls}`, href }, icon(k, 'stat-icon'), h('span', { class: 'stat-label' }, label), h('strong', { class: 'stat-value' }, String(value)));
  add(view, h('p', { class: 'view-lead muted' }, '원작 애니메이션 로봇도감의 작품·로봇·등장인물·이미지·영상을 관리합니다. 「저장」은 관리자만 보이고, 「홈페이지에 게시」해야 방문자에게 보입니다.'),
    h('div', { class: 'stat-tiles' },
      tile('series', '작품', series.length, '#/series'),
      tile('units', '로봇', sum(([d]) => d?.units?.length || 0), '#/units'),
      tile('characters', '등장인물', sum(([d]) => d?.characters?.length || 0), '#/characters'),
      tile('guides', '가이드', sum(([d]) => d?.guides?.length || 0), '#/guides'),
      tile('images', '이미지', sum(([, im]) => im?.images?.length || 0), '#/images'),
      tile('dashboard', '게시 대기', dirty.length, '#/dashboard', dirty.length ? 'is-warn' : 'is-ok')));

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
  const quick = (k, label, desc, href) => h('a', { class: 'quick-card', href }, icon(k, 'quick-icon'), h('strong', {}, label), h('small', {}, desc));
  add(view, h('h2', { class: 'h-sub' }, '무엇을 할까요?'), h('div', { class: 'quick-grid' },
    quick('units', '로봇 추가·수정', '사진·제원·무기·합체', '#/units'),
    quick('characters', '등장인물 추가·수정', '아군·악당·성우', '#/characters'),
    quick('videos', 'YouTube 영상 추가', '주소만 붙여 넣기', '#/videos'),
    quick('images', '사진 올리기', '원작 애니메이션 이미지', '#/images'),
    quick('guides', '변형·합체 가이드', '단계별 도면', '#/guides'),
    quick('series', '작품 정보', '소개·방영판·주제가', '#/series'),
    quick('sources', '출처 관리', '나무위키·위키백과', '#/sources')));

  // ----- 작품별 현황 -----
  const rows = series.map((s, i) => {
    const [d, im] = docs[i];
    return h('a', { class: 'series-stat', href: `#/units?series=${s.id}`, style: accentStyle(s.id) },
      h('span', { class: 'series-stat-head' }, h('strong', {}, tKo(s.title)),
        h('span', { class: `chip ${s.imageStatus === 'complete' ? 'chip-ok' : 'chip-warn'}` }, s.imageStatus === 'complete' ? '수록 완료' : '확인중')),
      h('span', { class: 'stat-nums' },
        h('span', {}, h('b', {}, d?.units?.length || 0), ' 로봇'),
        h('span', {}, h('b', {}, d?.characters?.length || 0), ' 인물'),
        h('span', {}, h('b', {}, d?.guides?.length || 0), ' 가이드'),
        h('span', {}, h('b', {}, im?.images?.length || 0), ' 사진')));
  });
  add(view, h('h2', { class: 'h-sub' }, '작품별 현황'), h('div', { class: 'series-stats' }, rows));

  // ----- 최근 작업 -----
  const revs = await revisions(null, 10).catch(() => []);
  add(view, h('h2', { class: 'h-sub' }, '최근 작업'),
    h('section', { class: 'panel' }, revs.length
      ? h('ul', { class: 'rev-list' }, revs.map((r) => h('li', {}, h('span', { class: 'chip' }, ACTION[r.action] || r.action), ' ', docLabel(r.path, series), r.note ? h('span', { class: 'muted' }, ` — ${r.note}`) : null, h('span', { class: 'muted small rev-time' }, ago(r.created_at)))))
      : h('p', { class: 'muted' }, '아직 작업 기록이 없습니다.')));
}
