// 변경 이력: 문서별 저장·게시 기록, 이전 내용 보기·되살리기, 게시 취소
import { h, toast, busy, ask, fmtTime, add } from '../kit.js';
import { revisions, revisionContent, saveDoc, getDoc, unpublish, statusMap, publishedContent } from '../store.js';

const ACTION = { save: '저장', import: '가져오기', restore: '되살리기', delete: '삭제', publish: '게시', unpublish: '게시 취소', migrate: '기준 변경', backup: '백업' };

export default async function (view, params, { go }) {
  const status = await statusMap();
  const paths = [...status.keys()].sort();
  const sel = h('select', { class: 'input', 'aria-label': '문서' }, h('option', { value: '' }, '전체 문서'), paths.map((p) => h('option', { value: p, selected: p === params.path }, p)));
  sel.addEventListener('change', () => go('advanced', { tab: 'history', path: sel.value }));
  const path = params.path && paths.includes(params.path) ? params.path : '';
  add(view, h('div', { class: 'coll-bar' }, h('label', { class: 'picker' }, h('span', { class: 'muted small' }, '문서'), sel)));

  if (path) {
    const st = status.get(path);
    const unpubBtn = st?.published ? h('button', { type: 'button', class: 'btn btn-danger btn-sm' }, '게시 취소') : null;
    unpubBtn?.addEventListener('click', () => busy(unpubBtn, async () => {
      if (!(await ask(`「${path}」의 게시본을 내립니다. 홈페이지는 저장소의 정적 JSON(있으면)으로 돌아갑니다. 계속할까요?`, { ok: '게시 취소', danger: true }))) return;
      await unpublish([path]);
      toast('게시를 취소했습니다.');
      go('advanced', { tab: 'history', path });
    }));
    const pubView = st?.published ? h('button', { type: 'button', class: 'btn btn-sm btn-ghost' }, '게시본 JSON 보기') : null;
    pubView?.addEventListener('click', () => busy(pubView, async () => showJson('게시본', await publishedContent(path))));
    add(view, h('div', { class: 'panel stack' },
      h('p', {}, h('code', {}, path), ' · 임시 저장 ', fmtTime(st?.draft?.updated_at), ' · 게시 ', st?.published ? fmtTime(st.published.published_at) : '없음', st?.dirty ? ' · ' : '', st?.dirty ? h('span', { class: 'chip chip-warn' }, '게시 안 된 변경') : null),
      h('div', { class: 'edit-actions' }, pubView, unpubBtn)));
  }

  const revs = await revisions(path || null, path ? 60 : 100);
  const out = h('div', { class: 'json-view' });
  function showJson(title, content) {
    out.replaceChildren(h('h3', {}, title), h('pre', { class: 'mono small' }, JSON.stringify(content, null, 2).slice(0, 200000)));
    out.scrollIntoView({ behavior: 'smooth' });
  }
  add(view, 
    h('table', { class: 'adm-table' },
      h('thead', {}, h('tr', {}, h('th', {}, '시각'), h('th', {}, '동작'), h('th', {}, '문서'), h('th', {}, '메모'), h('th', {}, ''))),
      h('tbody', {}, revs.map((r) => {
        const hasContent = ['save', 'import', 'restore', 'delete', 'migrate', 'backup'].includes(r.action);
        const viewBtn = hasContent ? h('button', { type: 'button', class: 'btn btn-sm btn-ghost' }, '보기') : null;
        const restoreBtn = hasContent ? h('button', { type: 'button', class: 'btn btn-sm' }, '이 내용으로 되살리기') : null;
        viewBtn?.addEventListener('click', () => busy(viewBtn, async () => showJson(`${r.path} · ${fmtTime(r.created_at)}`, await revisionContent(r.id))));
        restoreBtn?.addEventListener('click', () => busy(restoreBtn, async () => {
          if (!(await ask(`${r.path}를 ${fmtTime(r.created_at)} 시점 내용으로 되살립니다(임시 저장). 지금 내용도 이력에 남습니다. 계속할까요?`, { ok: '되살리기' }))) return;
          const content = await revisionContent(r.id);
          await getDoc(r.path, { fresh: true, optional: true });
          await saveDoc(r.path, content, { action: 'restore', note: `#${r.id} 되살리기` });
          toast('되살렸습니다(임시 저장). 확인 후 게시하세요.');
          go('advanced', { tab: 'history', path: r.path });
        }));
        return h('tr', {},
          h('td', { class: 'mono small' }, fmtTime(r.created_at)),
          h('td', {}, h('span', { class: 'chip' }, ACTION[r.action] || r.action)),
          h('td', { class: 'mono small' }, h('a', { href: `#/advanced?tab=history&path=${encodeURIComponent(r.path)}` }, r.path)),
          h('td', { class: 'small' }, r.note || ''),
          h('td', {}, viewBtn, ' ', restoreBtn));
      }))),
    revs.length ? '' : h('p', { class: 'muted' }, '기록이 없습니다.'),
    out);
}
