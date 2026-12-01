// 대시보드: 콘텐츠 수, 게시 안 된 변경, 이전 상태, 최근 이력
import { h, tKo, toast, busy, fmtTime } from '../kit.js';
import { getDoc, statusMap, staticManifest, publish, revisions, seriesList } from '../store.js';

const ACTION = { save: '저장', import: '가져오기', restore: '되살리기', delete: '삭제', publish: '게시', unpublish: '게시 취소' };

export default async function (view) {
  const [status, manifest, series] = await Promise.all([statusMap(), staticManifest(), seriesList()]);

  // ----- 콘텐츠 수 -----
  let units = 0, chars = 0, guides = 0, images = 0, finals = 0;
  for (const s of series) {
    const d = s.dataFile ? await getDoc(s.dataFile, { optional: true }) : null;
    units += d?.units?.length || 0;
    chars += d?.characters?.length || 0;
    guides += d?.guides?.length || 0;
    finals += (d?.units || []).filter((u) => u.role === 'final_boss').length;
    const im = s.imagesFile ? await getDoc(s.imagesFile, { optional: true }) : null;
    images += im?.images?.length || 0;
  }
  const sources = (await getDoc('data/sources.json')).sources?.length || 0;
  const vids = (await getDoc('data/videos.json')).videos || [];
  const stat = (n, label, href, sub) => h('a', { class: 'stat panel', href }, h('strong', { class: 'mono' }, String(n)), h('span', {}, label), sub ? h('small', { class: 'muted' }, sub) : null);
  view.append(h('div', { class: 'stats' },
    stat(series.length, '작품', '#/series'),
    stat(units, '로봇', '#/units', `최종 보스 ${finals}`),
    stat(chars, '등장인물·악당', '#/characters'),
    stat(guides, '변형·합체 가이드', '#/guides'),
    stat(images, '이미지', '#/images', '원작 애니메이션·권한 확인분'),
    stat(vids.length, 'YouTube 영상', '#/videos', `한국어판 ${vids.filter((v) => v.lang === 'ko').length}`),
    stat(sources, '출처', '#/sources')));

  // ----- 이전 상태 -----
  const notMigrated = manifest.filter((f) => !status.get(f.path)?.draft);
  const notPublished = manifest.filter((f) => !status.get(f.path)?.published);
  view.append(h('section', { class: 'panel stack' },
    h('h2', { class: 'h-sub' }, '데이터 이전 상태'),
    notMigrated.length
      ? h('p', { class: 'notice' }, `정적 JSON ${manifest.length}개 중 ${notMigrated.length}개가 아직 Supabase에 없습니다. 이 문서들은 홈페이지에서 기존 JSON 파일로 계속 보입니다. `, h('a', { href: '#/migrate' }, '데이터 이전 →'))
      : h('p', {}, `정적 JSON ${manifest.length}개 모두 Supabase에 있습니다. `, notPublished.length ? `게시되지 않은 문서 ${notPublished.length}개.` : '모두 게시됨.')));

  // ----- 게시 안 된 변경 -----
  const dirty = [...status.values()].filter((e) => e.dirty).sort((a, b) => a.path.localeCompare(b.path));
  const box = h('section', { class: 'panel stack' }, h('h2', { class: 'h-sub' }, `게시 안 된 변경 (${dirty.length})`));
  if (!dirty.length) box.append(h('p', { class: 'muted' }, '임시 저장본과 게시본이 모두 같습니다.'));
  else {
    const checks = dirty.map((e) => [e, h('input', { type: 'checkbox', checked: true, 'aria-label': e.path })]);
    const pubBtn = h('button', { type: 'button', class: 'btn btn-primary' }, '선택한 문서 게시');
    pubBtn.addEventListener('click', () => busy(pubBtn, async () => {
      const paths = checks.filter(([, c]) => c.checked).map(([e]) => e.path);
      if (!paths.length) return;
      await publish(paths);
      toast(`${paths.length}개 문서를 게시했습니다. 홈페이지에 바로 반영됩니다.`);
      location.reload();
    }));
    box.append(
      h('table', { class: 'adm-table' },
        h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, '문서'), h('th', {}, '임시 저장'), h('th', {}, '마지막 게시'), h('th', {}, ''))),
        h('tbody', {}, checks.map(([e, c]) => h('tr', {},
          h('td', {}, c),
          h('td', { class: 'mono' }, e.path),
          h('td', {}, fmtTime(e.draft?.updated_at)),
          h('td', {}, e.published ? fmtTime(e.published.published_at) : h('span', { class: 'chip chip-muted' }, '게시 전')),
          h('td', {}, h('a', { href: `#/history?path=${encodeURIComponent(e.path)}` }, '이력')))))),
      h('div', { class: 'edit-actions' }, pubBtn, h('a', { class: 'btn btn-ghost', href: '../?preview=1', target: '_blank', rel: 'noopener' }, '임시 저장본으로 홈페이지 미리보기 ↗')));
  }
  view.append(box);

  // ----- 최근 이력 -----
  const revs = await revisions(null, 12);
  view.append(h('section', { class: 'panel stack' },
    h('h2', { class: 'h-sub' }, '최근 변경'),
    revs.length
      ? h('ul', { class: 'rev-list' }, revs.map((r) => h('li', {}, h('span', { class: 'mono muted' }, fmtTime(r.created_at)), ' ', h('span', { class: 'chip' }, ACTION[r.action] || r.action), ' ', h('a', { href: `#/history?path=${encodeURIComponent(r.path)}` }, r.path), r.note ? h('span', { class: 'muted' }, ` — ${r.note}`) : null)))
      : h('p', { class: 'muted' }, '아직 기록이 없습니다.'),
    h('a', { href: '#/history' }, '전체 이력 →')));

  view.append(h('p', { class: 'muted small' }, `작품: ${series.map((s) => tKo(s.title)).join(' · ')}`));
}
