// 변형·합체 가이드 관리: data/guides/<가이드>.json (가이드 하나 = 문서 하나)
// 작품 페이지의 가이드 순서는 작품 상세(data/series/<작품>.json)의 guides[] 순서입니다.
import { h, tKo, toast, ask, busy, dualEditor, evidenceFields, sourcesField, checkId, fmtTime } from '../kit.js';
import { getDoc, saveDoc, publish, guidePath, seriesPath, staticManifest, listDrafts, statusMap } from '../store.js';
import { pickSeries, editCtx } from './common.js';
import { buildScene, applyState, drawOverlay } from '../../../js/core/scene.js';

const KIND = { transform: '변형', combine: '합체', separate: '분리' };

export function guideFields(ctx, isNew) {
  return [
    { section: '기본' },
    { k: 'id', label: '가이드 ID', type: 'text', required: true, readonly: !isNew, hint: '예: da-garn-transform, gaogaigar-structure' },
    { k: 'kind', label: '종류', type: 'select', options: KIND, required: true },
    { k: 'subject', label: '대상 기체 ID', type: 'text', list: ctx.unitIds },
    { k: 'title', label: '제목', type: 'i18n', required: true },
    { k: 'summary', label: '요약', type: 'i18nText', rows: 3 },
    { section: '근거 (애니메이션 기준)' },
    { k: 'reference', label: '기준', type: 'select', options: { anime: '애니메이션 장면·공식 설정 (anime)' }, hint: '완구의 변형 방식이 아니라 실제 애니메이션의 변형·합체 장면을 기준으로 부위와 순서를 구성합니다.' },
    { k: 'referenceNote', label: '기준 메모', type: 'i18nText', langs: ['ko'], rows: 2 },
    { k: 'orderVerified', label: '단계 순서가 출처로 확인됨 (끄면 「순서 미확인」 배지)', type: 'bool' },
    { k: 'notice', label: '주의 문구', type: 'i18nText', langs: ['ko'], rows: 2 },
    ...evidenceFields(),
    sourcesField(),
    { section: '도면 (부위·단계)' },
    { k: 'viewBox', label: 'viewBox', type: 'text', placeholder: '0 0 800 600' },
    { k: 'parts', label: '부위 parts[] — { code, label, color, dashed, shapes[] }', type: 'json', rows: 14, hint: '출처가 없는 부위는 dashed: true 회색 파트로 둡니다.' },
    { k: 'steps', label: '단계 steps[] — { title, body, highlight, state, arrows, rotations, callouts, movements }', type: 'json', rows: 18 },
    { k: 'separation', label: '분리 과정 (선택)', type: 'json', rows: 6 }
  ];
}

function newGuide(seriesId) {
  return {
    id: '', series: seriesId, kind: 'combine', subject: '', title: { ko: '' }, summary: { ko: '' },
    orderVerified: false, basis: 'secondary', verification: 'checking', reference: 'anime', sources: [],
    viewBox: '0 0 800 600', parts: [], steps: [{ title: { ko: '완성 형태' }, body: { ko: '' }, state: {} }]
  };
}

/** 이 작품의 가이드 ID: 작품 상세 guides[] 순서 + 연결 안 된 같은 작품 가이드 */
async function guideIds(seriesId, detail) {
  const linked = [...(detail?.guides || [])];
  const paths = new Set([...(await staticManifest()).filter((f) => f.kind === 'guide').map((f) => f.path), ...(await listDrafts()).filter((d) => d.kind === 'guide').map((d) => d.path)]);
  const docs = await Promise.all([...paths].map((p) => getDoc(p, { optional: true }).then((d) => [p, d])));
  const unlinked = docs.filter(([, d]) => d?.series === seriesId && !linked.includes(d.id)).map(([, d]) => d.id).sort();
  return { linked, unlinked };
}

export default async function (view, params, { go }) {
  const s = await pickSeries(params, go, 'guides');
  const ctx = await editCtx(s.id);
  let detail = await getDoc(seriesPath(s.id), { optional: true });
  if (!detail) {
    view.append(h('p', {}, '이 작품은 상세 데이터가 없습니다. 「작품」 메뉴에서 먼저 만드세요.'));
    return;
  }
  let ids = await guideIds(s.id, detail);
  let selected = params.id || null;
  let isNew = false;
  let editor = null;
  let dirty = false;
  const status = await statusMap().catch(() => new Map());

  const listBox = h('ul', { class: 'coll-items' });
  const editBox = h('section', { class: 'coll-edit panel' });
  view.append(
    h('div', { class: 'coll-bar' }, s.picker, h('span', { class: 'muted small' }, '작품 페이지의 가이드 탭은 「연결된 가이드」 순서대로 표시됩니다.')),
    h('div', { class: 'coll' },
      h('aside', { class: 'coll-list panel' },
        h('div', { class: 'coll-list-head' }, h('strong', {}, '연결된 가이드'), h('button', { type: 'button', class: 'btn btn-sm btn-primary', onclick: () => { if (dirty && !confirm('저장하지 않은 수정을 버릴까요?')) return; isNew = true; selected = null; renderList(); renderEditor(); } }, '+ 새 가이드')),
        listBox),
      editBox));

  const saveDetail = async (note) => {
    await saveDoc(seriesPath(s.id), detail, { note });
  };

  function chip(id) {
    const st = status.get(guidePath(id));
    if (!st?.draft) return st?.published ? '게시됨' : '정적';
    return st.dirty ? '미게시 변경' : '게시됨';
  }

  function renderList() {
    const row = (id, i, linked) =>
      h('li', { class: `coll-item${id === selected && !isNew ? ' is-on' : ''}` },
        h('button', { type: 'button', class: 'coll-pick', onclick: () => pick(id) }, h('span', { class: 'coll-label' }, id), h('span', { class: 'coll-tags' }, h('span', { class: 'mini-tag' }, chip(id)))),
        linked
          ? h('span', { class: 'row-tools' },
              h('button', { type: 'button', class: 'icon-btn', title: '위로', disabled: i === 0, onclick: () => move(i, i - 1) }, '↑'),
              h('button', { type: 'button', class: 'icon-btn', title: '아래로', disabled: i === ids.linked.length - 1, onclick: () => move(i, i + 1) }, '↓'))
          : h('span', { class: 'row-tools' }, h('button', { type: 'button', class: 'btn btn-sm', onclick: () => link(id) }, '연결')));
    listBox.replaceChildren(
      ...ids.linked.map((id, i) => row(id, i, true)),
      ids.unlinked.length ? h('li', { class: 'list-sep muted small' }, '작품에 연결되지 않은 가이드') : '',
      ...ids.unlinked.map((id, i) => row(id, i, false))
    );
  }

  async function move(a, b) {
    await busy(null, async () => {
      const g = detail.guides;
      [g[a], g[b]] = [g[b], g[a]];
      await saveDetail('가이드 순서 변경');
      ids.linked = [...g];
      renderList();
      toast('가이드 순서를 임시 저장했습니다. 작품 문서를 게시하면 반영됩니다.');
    });
  }

  async function link(id) {
    await busy(null, async () => {
      (detail.guides ||= []).push(id);
      await saveDetail(`가이드 연결: ${id}`);
      ids = await guideIds(s.id, detail);
      renderList();
      toast('작품에 연결했습니다(임시 저장).');
    });
  }

  function pick(id) {
    if (dirty && !confirm('저장하지 않은 수정을 버릴까요?')) return;
    selected = id;
    isNew = false;
    renderList();
    renderEditor();
  }

  // ----- 도면 미리보기 -----
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const stepSel = h('select', { class: 'input', 'aria-label': '단계' });
  const stage = h('div', { class: 'stage blueprint-frame admin-stage' }, svg);
  let scene = null;
  let previewData = null;
  function drawPreview(g) {
    previewData = g;
    try {
      scene = buildScene(svg, g, 'adm');
      stepSel.replaceChildren(...(g.steps || []).map((st, i) => h('option', { value: i }, `${i + 1}. ${tKo(st.title)}`)));
      showStep(0);
    } catch (e) {
      stage.replaceChildren(svg, h('p', { class: 'notice' }, `도면을 그리지 못했습니다: ${e.message}`));
    }
  }
  function showStep(i) {
    const st = previewData?.steps?.[i];
    if (!scene || !st) return;
    applyState(scene, st, { animate: true });
    drawOverlay(scene, st, true);
  }
  stepSel.addEventListener('change', () => showStep(Number(stepSel.value)));

  async function renderEditor() {
    dirty = false;
    if (!isNew && !selected) {
      editBox.replaceChildren(h('p', { class: 'empty-edit' }, '왼쪽에서 가이드를 고르거나 새로 만드세요. 변형·합체 단계 순서가 출처로 확인되지 않으면 「순서 미확인」으로 둡니다.'));
      return;
    }
    let g;
    try {
      g = isNew ? newGuide(s.id) : await getDoc(guidePath(selected));
    } catch (e) {
      editBox.replaceChildren(h('p', { class: 'notice' }, `가이드 「${selected}」를 읽지 못했습니다: ${e.message}`));
      return;
    }
    editor = dualEditor(guideFields(ctx, isNew), g, ctx);
    editor.el.addEventListener('input', () => (dirty = true));
    const redraw = h('button', { type: 'button', class: 'btn btn-sm', onclick: () => { try { drawPreview(editor.get()); } catch (e) { toast(e.message, 'error'); } } }, '도면 다시 그리기');
    const saveBtn = h('button', { type: 'button', class: 'btn' }, '임시 저장');
    const pubBtn = h('button', { type: 'button', class: 'btn btn-primary' }, '저장 후 게시');
    const prevBtn = h('button', { type: 'button', class: 'btn btn-ghost' }, '미리보기 ↗');
    const unlinkBtn = isNew ? null : h('button', { type: 'button', class: 'btn btn-danger btn-right' }, '작품에서 빼기');

    const doSave = async () => {
      const next = editor.get();
      if (isNew) {
        checkId(next.id, [...ids.linked, ...ids.unlinked]);
        if (await getDoc(guidePath(next.id), { optional: true })) throw new Error(`가이드 ID 「${next.id}」는 다른 작품에서 이미 쓰고 있습니다.`);
      }
      if (!next.viewBox) next.viewBox = '0 0 800 600';
      if (!Array.isArray(next.parts) || !Array.isArray(next.steps) || !next.steps.length) throw new Error('parts는 배열, steps는 1개 이상의 배열이어야 합니다.');
      buildScene(document.createElementNS('http://www.w3.org/2000/svg', 'svg'), next, 'chk'); // 그릴 수 있는지 검사
      next.series ||= s.id;
      await saveDoc(guidePath(next.id), next, { note: isNew ? '가이드 추가' : '가이드 수정' });
      const linkedChanged = isNew && !detail.guides?.includes(next.id);
      if (linkedChanged) {
        (detail.guides ||= []).push(next.id);
        await saveDetail(`가이드 연결: ${next.id}`);
      }
      // 대상 기체에도 연결
      if (next.subject) {
        const u = detail.units?.find((x) => x.id === next.subject);
        if (u && !(u.guides || []).includes(next.id)) {
          (u.guides ||= []).push(next.id);
          await saveDetail(`기체 ${u.id}에 가이드 연결`);
        }
      }
      selected = next.id;
      isNew = false;
      dirty = false;
      ids = await guideIds(s.id, detail);
      return next;
    };
    const refreshStatus = async () => { const m = await statusMap(); status.clear(); m.forEach((v, k) => status.set(k, v)); };

    saveBtn.addEventListener('click', () => busy(saveBtn, async () => { await doSave(); await refreshStatus(); toast('임시 저장했습니다.'); renderList(); renderEditor(); }));
    pubBtn.addEventListener('click', () => busy(pubBtn, async () => {
      const g2 = await doSave();
      await publish([guidePath(g2.id), seriesPath(s.id)]);
      await refreshStatus();
      toast('게시했습니다.');
      renderList();
      renderEditor();
    }));
    prevBtn.addEventListener('click', () => busy(prevBtn, async () => {
      const w = window.open('about:blank', '_blank');
      const g2 = await doSave().catch((e) => { w?.close(); throw e; });
      if (w) w.location.href = new URL(`../guide.html?id=${encodeURIComponent(g2.id)}&preview=1`, location.href).href;
      renderList();
      renderEditor();
    }));
    unlinkBtn?.addEventListener('click', () => busy(unlinkBtn, async () => {
      if (!(await ask(`「${selected}」를 작품 가이드 목록과 기체 연결에서 뺄까요? 가이드 문서 자체는 지우지 않아 나중에 다시 연결할 수 있습니다.`, { ok: '빼기', danger: true }))) return;
      detail.guides = (detail.guides || []).filter((x) => x !== selected);
      for (const u of detail.units || []) if (u.guides?.includes(selected)) u.guides = u.guides.filter((x) => x !== selected);
      await saveDetail(`가이드 연결 해제: ${selected}`);
      ids = await guideIds(s.id, detail);
      toast('작품에서 뺐습니다(임시 저장). 작품 문서를 게시하면 반영됩니다.');
      renderList();
      renderEditor();
    }));

    const st = status.get(guidePath(g.id));
    editBox.replaceChildren(
      h('header', { class: 'edit-head' }, h('h3', {}, isNew ? '새 가이드' : tKo(g.title) || g.id), !isNew ? h('code', { class: 'muted' }, g.id) : null,
        st?.published ? h('span', { class: 'muted small' }, `게시 ${fmtTime(st.published.published_at)}`) : null,
        !isNew ? h('a', { class: 'btn btn-sm btn-ghost', href: `#/history?path=${encodeURIComponent(guidePath(g.id))}` }, '변경 이력') : null),
      h('div', { class: 'guide-preview' }, h('div', { class: 'row' }, h('strong', {}, '도면 미리보기'), stepSel, redraw), stage),
      editor.el,
      h('div', { class: 'edit-actions' }, saveBtn, pubBtn, prevBtn, unlinkBtn));
    drawPreview(g);
  }

  renderList();
  renderEditor();
}
