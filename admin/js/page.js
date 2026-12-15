// 목록(카드) 화면 + 편집 화면 공용 틀
// - 목록: 검색·필터, 카드(사진·이름·분류), 「+ 새로 추가」, 「순서 바꾸기」(끌어서 놓기 또는 ▲▼)
// - 편집: 입력 폼 + 하단 고정 버튼 [저장] [저장하고 홈페이지에 게시] [미리보기] [삭제]
//   저장 = 관리자만 보이는 임시 저장, 게시 = 방문자에게 공개
import { h, put, toast, ask, busy, clone, sortable, moveItem, buildForm, errText, ago, add, siteSrc } from './kit.js';
import { getDoc, saveDoc, publish, statusMap } from './store.js';

/** 문서 게시 상태 배지 */
export async function statusBadge(paths) {
  const m = await statusMap().catch(() => new Map());
  const st = [].concat(paths).map((p) => m.get(p));
  if (st.some((s) => s?.dirty)) return h('span', { class: 'state state-draft', title: '저장은 되었지만 아직 홈페이지에 게시하지 않았습니다.' }, '● 게시 전 변경 있음');
  if (st.every((s) => s?.published)) return h('span', { class: 'state state-live' }, `● 홈페이지에 게시됨${st[0]?.published?.published_at ? ` · ${ago(st[0].published.published_at)}` : ''}`);
  return h('span', { class: 'state state-static', title: '아직 관리자 데이터로 옮기지 않은 내용입니다. 저장하면 관리자 데이터로 바뀝니다.' }, '● 기존 자료');
}

/** 하단 고정 버튼 막대 */
export function actionBar({ onSave, onPublish, onPreview, onDelete, deleteLabel = '삭제', extra = [] }) {
  const save = h('button', { type: 'button', class: 'btn btn-save' }, h('strong', {}, '저장'), h('small', {}, '관리자만 보임'));
  const pub = h('button', { type: 'button', class: 'btn btn-publish' }, h('strong', {}, '홈페이지에 게시'), h('small', {}, '저장 후 바로 공개'));
  const prev = onPreview ? h('button', { type: 'button', class: 'btn btn-ghost' }, '미리보기') : null;
  const del = onDelete ? h('button', { type: 'button', class: 'btn btn-danger-ghost bar-del' }, deleteLabel) : null;
  save.addEventListener('click', () => busy(save, onSave));
  pub.addEventListener('click', () => busy(pub, onPublish));
  prev?.addEventListener('click', () => busy(prev, onPreview));
  del?.addEventListener('click', () => busy(del, onDelete));
  return h('div', { class: 'action-bar' }, h('div', { class: 'action-inner' }, del, ...extra, prev, save, pub));
}

/** 새 창으로 미리보기 (먼저 저장) */
export async function openPreview(url, saveFirst) {
  const w = window.open('about:blank', '_blank');
  try {
    if (saveFirst) await saveFirst();
    const u = new URL(url, location.href);
    u.searchParams.set('preview', '1');
    if (w) w.location.href = u.href;
    else location.href = u.href;
  } catch (e) {
    w?.close();
    throw e;
  }
}

/** 카드 하나 */
export function card({ title, sub, tags = [], img, href, accent, handle = false, tools = null, placeholder = '' }) {
  return h('article', { class: `card-item${accent ? ` accent-${accent}` : ''}` },
    h('a', { class: 'card-link', href },
      h('div', { class: 'card-pic' }, img ? [h('img', { class: 'card-pic-bg', src: siteSrc(img), alt: '', loading: 'lazy', 'aria-hidden': 'true' }), h('img', { class: 'card-pic-img', src: siteSrc(img), alt: '', loading: 'lazy' })] : h('span', { class: 'card-initial', 'aria-hidden': 'true' }, placeholder || (title || '?').slice(0, 1))),
      h('div', { class: 'card-text' },
        h('strong', { class: 'card-name' }, title || '(이름 없음)'),
        sub ? h('span', { class: 'card-sub' }, sub) : null,
        tags.filter(Boolean).length ? h('span', { class: 'card-tags' }, tags.filter(Boolean).map((t) => h('span', { class: 'tag-s' }, t))) : null)),
    handle ? h('div', { class: 'card-order' }, h('span', { class: 'drag-handle', title: '끌어서 순서 바꾸기' }, '⠿'), tools) : null);
}

/**
 * 목록 + 편집 화면
 * @param {HTMLElement} view
 * @param {object} o
 *  route, params, go, noun('로봇'), path, load?, arrayOf(doc), keyOf(item) → id,
 *  cardOf(item, i) → card props, searchText(item), filters: [{ label, options:{v:l}, test(item, v) }],
 *  fields(item, { isNew, doc }) → 필드 정의, ctx, newItem(doc), assignId(item, doc), validate(item, ctx),
 *  previewUrl(item), panels(item, { isNew }) → 편집 화면 위쪽 요소, onDelete(doc, item), strictDelete(item),
 *  notice(item), publishPaths(doc), top: 목록 위쪽 요소, emptyText, afterSave(doc, item, isNew)
 */
export async function collectionPage(view, o) {
  const { params, go, route } = o;
  let doc = await (o.load ? o.load() : getDoc(o.path));
  const arr = () => o.arrayOf(doc);
  const keyOf = o.keyOf || ((x) => x.id);
  const publishPaths = () => (o.publishPaths ? o.publishPaths(doc) : [o.path]);
  const baseParams = { ...params, id: undefined, new: undefined };

  if (params.id || params.new) return editMode();
  return listMode();

  // ---------- 목록 ----------
  function listMode() {
    let query = params.q || '';
    let ordering = false;
    const filterVals = o.filters?.map(() => '') || [];
    const grid = h('div', { class: 'card-grid' });
    const count = h('span', { class: 'muted' });
    const status = h('span');
    const search = h('input', { type: 'search', class: 'input search', placeholder: `${o.noun} 이름으로 찾기`, value: query, 'aria-label': `${o.noun} 검색` });
    const filterEls = (o.filters || []).map((f, i) => {
      const s = h('select', { class: 'input', 'aria-label': f.label }, h('option', { value: '' }, `${f.label}: 전체`), Object.entries(f.options).map(([k, v]) => h('option', { value: k }, v)));
      s.addEventListener('change', () => { filterVals[i] = s.value; render(); });
      return s;
    });
    const addBtn = h('a', { class: 'btn btn-primary btn-add-main', href: `#/${route}?${new URLSearchParams({ ...clean(baseParams), new: '1' })}` }, `+ 새 ${o.noun} 추가`);
    const orderBtn = h('button', { type: 'button', class: 'btn', 'aria-pressed': 'false' }, '↕ 순서 바꾸기');
    const pubBtn = h('button', { type: 'button', class: 'btn btn-publish-sm' }, '이 목록 홈페이지에 게시');
    orderBtn.addEventListener('click', () => {
      ordering = !ordering;
      orderBtn.setAttribute('aria-pressed', String(ordering));
      orderBtn.textContent = ordering ? '✓ 순서 바꾸기 끝내기' : '↕ 순서 바꾸기';
      search.disabled = ordering;
      filterEls.forEach((f) => (f.disabled = ordering));
      render();
    });
    pubBtn.addEventListener('click', () => busy(pubBtn, async () => {
      await ensureSaved();
      await publish(publishPaths());
      toast('홈페이지에 게시했습니다.');
      refreshStatus();
    }));
    search.addEventListener('input', () => { query = search.value.trim(); render(); });

    const refreshStatus = async () => put(status, await statusBadge(publishPaths()));
    async function ensureSaved() {
      const m = await statusMap();
      for (const p of publishPaths()) if (!m.get(p)?.draft) await saveDoc(p, p === o.path ? doc : await getDoc(p), { action: 'import' });
    }
    async function persistOrder() {
      await saveDoc(o.path, doc, { note: `${o.noun} 순서 변경` });
      toast('순서를 저장했습니다. 「게시」하면 홈페이지 순서도 바뀝니다.');
      refreshStatus();
    }

    let visible = [];
    const scoped = () => arr().map((x, i) => [x, i]).filter(([x]) => !o.scope || o.scope(x));
    function render() {
      const items = arr();
      const q = query.toLowerCase();
      const all = scoped();
      visible = ordering ? all : all.filter(([x]) =>
        (!q || (o.searchText ? o.searchText(x) : JSON.stringify(x)).toLowerCase().includes(q)) &&
        (o.filters || []).every((f, fi) => !filterVals[fi] || f.test(x, filterVals[fi])));
      count.textContent = visible.length === all.length ? `${all.length}개` : `${visible.length}개 / 전체 ${all.length}개`;
      grid.classList.toggle('is-ordering', ordering);
      put(grid, visible.map(([x, i], vi) => {
        const c = o.cardOf(x, i);
        const step = (d) => busy(null, async () => { moveItem(items, i, visible[vi + d][1]); o.onReorder?.(items); render(); await persistOrder(); });
        const tools = ordering ? h('span', { class: 'order-btns' },
          h('button', { type: 'button', class: 'icon-btn', 'aria-label': '앞으로', disabled: vi === 0, onclick: () => step(-1) }, '▲'),
          h('button', { type: 'button', class: 'icon-btn', 'aria-label': '뒤로', disabled: vi === visible.length - 1, onclick: () => step(1) }, '▼')) : null;
        return card({ ...c, href: ordering ? null : `#/${route}?${new URLSearchParams({ ...clean(baseParams), id: keyOf(x) ?? `#${i}` })}`, handle: ordering, tools });
      }));
      if (!visible.length) grid.append(h('div', { class: 'empty-box' }, all.length ? '찾는 항목이 없습니다. 검색어나 필터를 바꿔 보세요.' : o.emptyText || `아직 등록된 ${o.noun}이(가) 없습니다. 「+ 새 ${o.noun} 추가」를 눌러 시작하세요.`));
    }
    sortable(grid, { item: '.card-item', handle: '.drag-handle', onEnd: (from, to) => busy(null, async () => { moveItem(arr(), visible[from][1], visible[to][1]); o.onReorder?.(arr()); render(); await persistOrder(); }) });

    add(view, 
      o.top || null,
      h('div', { class: 'list-head' }, h('div', { class: 'list-title' }, count, status), h('div', { class: 'list-actions' }, orderBtn, pubBtn, addBtn)),
      h('div', { class: 'toolbar' }, search, ...filterEls),
      o.listNote ? h('p', { class: 'muted small' }, o.listNote) : null,
      h('p', { class: 'order-help', hidden: true }, '카드 왼쪽 위 ⠿ 를 끌거나 ▲▼ 버튼으로 순서를 바꿉니다. 바꾸면 바로 저장됩니다.'),
      grid);
    orderBtn.addEventListener('click', () => (view.querySelector('.order-help').hidden = !ordering));
    render();
    refreshStatus();
  }

  // ---------- 편집 ----------
  async function editMode() {
    const isNew = !!params.new && !params.id;
    const index = isNew ? -1 : arr().findIndex((x, i) => String(keyOf(x) ?? `#${i}`) === params.id);
    if (!isNew && index < 0) {
      add(view, h('div', { class: 'empty-box' }, `찾는 ${o.noun}이(가) 없습니다. 삭제되었을 수 있습니다.`, h('p', {}, h('a', { href: `#/${route}?${new URLSearchParams(clean(baseParams))}` }, '← 목록으로'))));
      return;
    }
    const original = isNew ? o.newItem(doc) : arr()[index];
    const form = buildForm(o.fields(original, { isNew, doc }), original, o.ctx || {});
    let dirty = false;
    const markDirty = () => { dirty = true; view.dataset.dirty = '1'; };
    form.el.addEventListener('input', markDirty);
    form.el.addEventListener('change', markDirty);
    const backHref = `#/${route}?${new URLSearchParams(clean(baseParams))}`;
    const status = h('span');
    const refreshStatus = async () => put(status, await statusBadge(publishPaths()));
    let current = original;
    let currentIndex = index;
    let created = !isNew;

    async function save() {
      let next = form.get();
      if (!created && o.assignId) next = o.assignId(next, doc);
      if (o.validate) await o.validate(next, { isNew: !created, doc, prev: created ? current : null });
      if (!created) {
        if (o.insert) o.insert(doc, next);
        else arr().push(next);
        currentIndex = arr().indexOf(next);
      } else arr()[currentIndex] = next;
      try {
        await saveDoc(o.path, doc, { note: `${created ? '수정' : '추가'}: ${o.cardOf(next, currentIndex).title || ''}` });
      } catch (e) {
        doc = await (o.load ? o.load() : getDoc(o.path, { fresh: true }));
        throw e;
      }
      if (o.afterSave) await o.afterSave(doc, next, !created);
      const wasNew = !created;
      created = true;
      current = next;
      dirty = false;
      view.dataset.dirty = '0';
      refreshStatus();
      if (wasNew) {
        // 새 항목은 주소를 편집 화면으로 바꿉니다 (사진 올리기 등 이어서 가능)
        history.replaceState(null, '', `#/${route}?${new URLSearchParams({ ...clean(baseParams), id: keyOf(next) ?? `#${currentIndex}` })}`);
        title.textContent = o.cardOf(next, currentIndex).title || `새 ${o.noun}`;
        if (o.panels) put(panelsBox, o.panels(next, { isNew: false, doc }));
        const del = view.querySelector('.bar-del');
        if (del) del.textContent = '삭제';
      }
      return next;
    }

    const bar = actionBar({
      onSave: async () => { await save(); toast('저장했습니다. 아직 홈페이지에는 보이지 않습니다.'); },
      onPublish: async () => { await save(); await publish(publishPaths()); refreshStatus(); toast('홈페이지에 게시했습니다. 방문자에게 바로 보입니다.'); },
      onPreview: o.previewUrl ? () => openPreview(o.previewUrl(form.get()), save) : null,
      onDelete: async () => {
        if (!created) { view.dataset.dirty = '0'; go(route, clean(baseParams)); return; }
        const name = o.cardOf(current, currentIndex).title || o.noun;
        if (o.beforeDelete && !(await o.beforeDelete(current, doc))) return;
        const ok = await ask(`「${name}」을(를) 삭제할까요?\n삭제한 뒤에도 「고급 설정 → 변경 이력」에서 되살릴 수 있습니다. 「게시」해야 홈페이지에서도 사라집니다.`, { ok: '삭제', danger: true, requireText: o.strictDelete?.(current) || '' });
        if (!ok) return;
        if (o.onDelete) await o.onDelete(doc, current, currentIndex);
        arr().splice(currentIndex, 1);
        await saveDoc(o.path, doc, { note: `삭제: ${name}` });
        toast('삭제했습니다. 「게시」하면 홈페이지에서도 사라집니다.');
        view.dataset.dirty = '0';
        go(route, clean(baseParams));
      },
      deleteLabel: isNew ? '취소' : '삭제'
    });

    const title = h('h2', { class: 'edit-title' }, isNew ? `새 ${o.noun}` : o.cardOf(original, index).title || o.noun);
    const panelsBox = h('div', { class: 'edit-panels' });
    if (o.panels) put(panelsBox, o.panels(original, { isNew, doc }));
    const noticeText = o.notice?.(original, { isNew });
    add(view, 
      h('div', { class: 'edit-top' }, h('a', { class: 'back-link', href: backHref, onclick: (e) => { if (dirty && !confirm('저장하지 않은 내용이 있습니다. 목록으로 갈까요?')) e.preventDefault(); else view.dataset.dirty = '0'; } }, `← ${o.noun} 목록`), status),
      title,
      noticeText ? h('div', { class: 'notice' }, noticeText) : null,
      panelsBox,
      h('div', { class: 'panel form-panel' }, form.el),
      bar);
    refreshStatus();
  }
}

const clean = (p) => Object.fromEntries(Object.entries(p).filter(([, v]) => v != null && v !== ''));
export { clean, clone, errText };
