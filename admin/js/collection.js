// 목록 + 편집기 공용 화면 (로봇·등장인물·출처·영상·이미지·작품)
// 문서(JSON 파일) 하나 안의 배열을 다룹니다. 추가·수정·삭제·순서 변경은 모두 「임시 저장」되고,
// 「게시」를 눌러야 홈페이지에 반영됩니다.
import { h, toast, ask, busy, dualEditor, clone, fmtTime, errText } from './kit.js';
import { getDoc, saveDoc, publish, statusMap } from './store.js';

export async function docStatusChip(paths) {
  const list = [].concat(paths);
  const m = await statusMap().catch(() => new Map());
  const st = list.map((p) => m.get(p));
  if (st.some((s) => !s || !s.draft)) {
    if (st.every((s) => s?.published)) return h('span', { class: 'chip chip-ok' }, '게시됨');
    return h('span', { class: 'chip chip-muted', title: 'Supabase에 아직 없는 문서입니다. 홈페이지는 정적 JSON을 보여 줍니다.' }, '정적 JSON (이전 전)');
  }
  if (st.some((s) => s.dirty)) return h('span', { class: 'chip chip-warn', title: '임시 저장본이 게시본과 다릅니다.' }, '게시 안 된 변경 있음');
  return h('span', { class: 'chip chip-ok', title: `게시: ${fmtTime(st[0].published?.published_at)}` }, '게시됨');
}

/**
 * @param {HTMLElement} root
 * @param {object} o 설정 (아래 기본값 참고)
 */
export async function collectionEditor(root, o) {
  const opt = {
    idKey: 'id',
    labelOf: (x) => x.id,
    tagsOf: () => [],
    searchText: (x) => JSON.stringify(x),
    newItem: () => ({}),
    filter: () => true,
    ctx: {},
    publishPaths: () => [o.path],
    ...o
  };
  let doc = await (opt.load ? opt.load() : getDoc(opt.path));
  let selected = opt.selectId ?? null; // id 또는 배열 위치(#n)
  let isNew = false;
  let editor = null;
  let dirty = false;
  let query = '';
  const setDirty = (v) => { dirty = v; root.dataset.dirty = v ? "1" : "0"; };

  const arr = () => opt.arrayOf(doc);
  const keyOf = (x, i) => (opt.idKey && x?.[opt.idKey] != null ? String(x[opt.idKey]) : `#${i}`);
  const findIndex = (key) => arr().findIndex((x, i) => keyOf(x, i) === key);

  const statusBox = h('span', { class: 'doc-status' });
  const listBox = h('ul', { class: 'coll-items', role: 'listbox', 'aria-label': `${opt.title} 목록` });
  const editBox = h('section', { class: 'coll-edit panel' });
  const search = h('input', { type: 'search', class: 'input', placeholder: '검색 (이름·ID)', 'aria-label': '검색' });
  const countBox = h('span', { class: 'muted small' });

  const refreshStatus = async () => statusBox.replaceChildren(await docStatusChip(opt.publishPaths(doc)));

  const confirmLeave = async () => !dirty || (await ask('저장하지 않은 수정 내용이 있습니다. 버리고 이동할까요?', { ok: '버리기', danger: true }));

  async function persist(note) {
    await saveDoc(opt.path, doc, { note });
    if (opt.afterSave) await opt.afterSave(doc);
    refreshStatus();
  }

  function renderList() {
    const items = arr();
    const visible = items.map((x, i) => [x, i]).filter(([x]) => opt.filter(x) && (!query || opt.searchText(x).toLowerCase().includes(query)));
    countBox.textContent = `${visible.length} / ${items.length}`;
    listBox.replaceChildren(
      ...visible.map(([x, i], vi) => {
        const key = keyOf(x, i);
        const li = h('li', { class: `coll-item${key === selected && !isNew ? ' is-on' : ''}`, role: 'option', 'aria-selected': String(key === selected) },
          h('button', { type: 'button', class: 'coll-pick', onclick: () => select(key) },
            h('span', { class: 'coll-label' }, opt.labelOf(x) || '(이름 없음)'),
            h('span', { class: 'coll-tags' }, opt.tagsOf(x).filter(Boolean).map((t) => h('span', { class: 'mini-tag' }, t)))),
          h('span', { class: 'row-tools' },
            h('button', { type: 'button', class: 'icon-btn', title: '위로', disabled: vi === 0, onclick: () => move(i, visible[vi - 1]?.[1]) }, '↑'),
            h('button', { type: 'button', class: 'icon-btn', title: '아래로', disabled: vi === visible.length - 1, onclick: () => move(i, visible[vi + 1]?.[1]) }, '↓')));
        return li;
      })
    );
    if (!visible.length) listBox.append(h('li', { class: 'muted small empty' }, items.length ? '검색 결과가 없습니다.' : '항목이 없습니다. 「+ 새 항목」으로 추가하세요.'));
  }

  async function move(from, to) {
    if (to == null || !(await confirmLeave())) return;
    const items = arr();
    [items[from], items[to]] = [items[to], items[from]];
    if (opt.onReorder) opt.onReorder(items);
    renderList();
    await busy(null, async () => {
      await persist('순서 변경');
      toast('순서를 바꿔 임시 저장했습니다. 「게시」하면 홈페이지에 반영됩니다.');
    });
  }

  async function select(key) {
    if (!(await confirmLeave())) return;
    selected = key;
    isNew = false;
    renderList();
    renderEditor();
  }

  async function startNew() {
    if (!(await confirmLeave())) return;
    isNew = true;
    selected = null;
    renderList();
    renderEditor();
  }

  function renderEditor() {
    setDirty(false);
    const idx = isNew ? -1 : findIndex(selected);
    const item = isNew ? opt.newItem(doc) : arr()[idx];
    if (!isNew && !item) {
      editBox.replaceChildren(h('div', { class: 'empty-edit' }, h('p', {}, `왼쪽 목록에서 ${opt.title} 항목을 고르거나 새로 추가하세요.`), opt.helpText ? h('p', { class: 'muted small' }, opt.helpText) : null));
      return;
    }
    editor = opt.customEditor ? opt.customEditor(clone(item), { isNew, doc }) : dualEditor(opt.fields(item, { isNew, doc }), item, opt.ctx);
    editor.el.addEventListener('input', () => setDirty(true));
    editor.el.addEventListener('change', () => setDirty(true));

    const saveBtn = h('button', { type: 'button', class: 'btn' }, '임시 저장');
    const pubBtn = h('button', { type: 'button', class: 'btn btn-primary' }, '저장 후 게시');
    const prevBtn = opt.previewUrl ? h('button', { type: 'button', class: 'btn btn-ghost' }, '미리보기 ↗') : null;
    const delBtn = isNew ? null : h('button', { type: 'button', class: 'btn btn-danger btn-right' }, '삭제');
    const cancelBtn = isNew ? h('button', { type: 'button', class: 'btn btn-ghost btn-right', onclick: () => { setDirty(false); isNew = false; renderEditor(); renderList(); } }, '취소') : null;

    const doSave = async () => {
      let next = editor.get();
      if (opt.normalize) next = opt.normalize(next, { isNew, doc });
      if (opt.validate) await opt.validate(next, { isNew, doc, index: idx, prev: item });
      if (isNew) {
        if (opt.insert) opt.insert(doc, next);
        else arr().push(next);
      } else arr()[idx] = next;
      try {
        await persist(`${isNew ? '추가' : '수정'}: ${opt.labelOf(next) || ''}`);
      } catch (e) {
        doc = await (opt.load ? opt.load() : getDoc(opt.path)); // 실패하면 저장된 상태로 되돌림
        throw e;
      }
      selected = keyOf(next, isNew ? arr().length - 1 : idx);
      isNew = false;
      setDirty(false);
      return next;
    };

    saveBtn.addEventListener('click', () => busy(saveBtn, async () => {
      await doSave();
      toast('임시 저장했습니다. 홈페이지에는 아직 보이지 않습니다.');
      renderList();
      renderEditor();
    }));
    pubBtn.addEventListener('click', () => busy(pubBtn, async () => {
      await doSave();
      await publish(opt.publishPaths(doc));
      toast('게시했습니다. 홈페이지에 바로 반영됩니다.');
      refreshStatus();
      renderList();
      renderEditor();
    }));
    prevBtn?.addEventListener('click', () => busy(prevBtn, async () => {
      const w = window.open('about:blank', '_blank');
      try {
        const saved = await doSave();
        renderList();
        renderEditor();
        const url = new URL(opt.previewUrl(saved), location.href);
        url.searchParams.set('preview', '1');
        if (w) w.location.href = url.href;
        toast('임시 저장본으로 미리보기를 열었습니다.');
      } catch (e) {
        w?.close();
        throw e;
      }
    }));
    delBtn?.addEventListener('click', () => busy(delBtn, async () => {
      const label = opt.labelOf(item) || selected;
      if (opt.beforeDelete && !(await opt.beforeDelete(item, doc))) return;
      const ok = await ask(`「${label}」을(를) 삭제할까요? 삭제도 임시 저장되며, 이전 내용은 변경 이력에서 되살릴 수 있습니다.`, { ok: '삭제', danger: true, requireText: opt.strictDelete?.(item) || '' });
      if (!ok) return;
      if (opt.onDelete) await opt.onDelete(doc, item, idx);
      arr().splice(idx, 1);
      await persist(`삭제: ${label}`);
      selected = null;
      setDirty(false);
      toast('삭제를 임시 저장했습니다. 「게시」하면 홈페이지에서도 사라집니다.');
      renderList();
      renderEditor();
    }));

    const noticeText = opt.notice ? opt.notice(item, { isNew }) : null;
    editBox.replaceChildren(
      h('header', { class: 'edit-head' },
        h('h3', {}, isNew ? `새 ${opt.title}` : opt.labelOf(item) || '(이름 없음)'),
        !isNew && opt.idKey ? h('code', { class: 'muted' }, item[opt.idKey]) : null,
        opt.extraHead ? opt.extraHead(item, { isNew, doc }) : null),
      ...(noticeText ? [h('div', { class: 'notice' }, noticeText)] : []),
      editor.el,
      h('div', { class: 'edit-actions' }, saveBtn, pubBtn, prevBtn, cancelBtn, delBtn)
    );
  }

  search.addEventListener('input', () => {
    query = search.value.trim().toLowerCase();
    renderList();
  });

  const pubDocBtn = h('button', { type: 'button', class: 'btn btn-sm' }, '이 문서 게시');
  pubDocBtn.addEventListener('click', () => busy(pubDocBtn, async () => {
    if (!(await confirmLeave())) return;
    const s = await statusMap();
    const paths = opt.publishPaths(doc);
    const missing = paths.filter((p) => !s.get(p)?.draft);
    if (missing.length) {
      // 아직 이전하지 않은 문서는 현재 내용으로 임시 저장한 뒤 게시합니다.
      for (const p of missing) await saveDoc(p, p === opt.path ? doc : await getDoc(p), { action: 'import' });
    }
    await publish(paths);
    toast('게시했습니다.');
    refreshStatus();
  }));

  root.replaceChildren(
    h('div', { class: 'coll-bar' },
      opt.top || null,
      h('span', { class: 'doc-path mono', title: '편집 중인 문서' }, opt.path),
      statusBox,
      pubDocBtn,
      h('a', { class: 'btn btn-sm btn-ghost', href: `#/history?path=${encodeURIComponent(opt.path)}` }, '변경 이력')),
    h('div', { class: 'coll' },
      h('aside', { class: 'coll-list panel' },
        h('div', { class: 'coll-list-head' }, search, h('button', { type: 'button', class: 'btn btn-sm btn-primary', onclick: startNew }, '+ 새 항목')),
        countBox,
        listBox),
      editBox)
  );
  renderList();
  renderEditor();
  refreshStatus().catch((e) => toast(errText(e), 'error'));

  return {
    reload: async () => {
      doc = await getDoc(opt.path, { fresh: true });
      renderList();
      renderEditor();
    },
    refresh: () => renderList(),
    saveNow: (note) => persist(note),
    getDoc: () => doc,
    isDirty: () => dirty
  };
}
