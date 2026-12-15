// 이미지(갤러리) 관리: 작품별 사진 목록·올리기·교체·삭제·순서
// 로봇·인물 대표 사진은 각 편집 화면에서도 올릴 수 있습니다.
import { h, put, tKo, toast, ask, busy, buildForm, add, siteSrc } from '../kit.js';
import { imagesPath, saveDoc, publish, storagePathOf, removeImage } from '../store.js';
import { collectionPage, actionBar } from '../page.js';
import { SUBJECT, LICENSE, SLOT, loadImages, imageDialog, applyMeta, storeFile } from '../media.js';
import { pickSeries, editCtx, seriesTop } from './common.js';

/** 연결 대상 편집기: [대상 고르기(로봇·인물·작품)] + [위치] 목록 */
function targetEditor(targets, options) {
  const rows = (targets || []).map((t) => ({ ...t }));
  const box = h('div', { class: 'target-list' });
  const render = () => put(box,
    h('span', { class: 'fld-label' }, '어디에 보여 줄까요?'),
    rows.map((t, i) => {
      const cur = `${t.type}:${t.id}`;
      const sel = h('select', { class: 'input', 'aria-label': '대상' }, h('option', { value: '' }, '(대상 고르기)'), options.map((o) => h('option', { value: o.value, selected: o.value === cur }, o.label)),
        options.some((o) => o.value === cur) || !t.id ? null : h('option', { value: cur, selected: true }, `${t.id} (목록에 없음)`));
      const slot = h('select', { class: 'input', 'aria-label': '위치' }, Object.entries(SLOT).map(([k, l]) => h('option', { value: k, selected: (t.slot || 'gallery') === k }, l)),
        t.slot && !SLOT[t.slot] ? h('option', { value: t.slot, selected: true }, t.slot.startsWith('form:') ? `형태별 이미지 (${t.slot.slice(5)})` : t.slot) : null);
      sel.addEventListener('change', () => { const [type, ...id] = sel.value.split(':'); t.type = type; t.id = id.join(':'); });
      slot.addEventListener('change', () => (t.slot = slot.value));
      return h('div', { class: 'target-row' }, sel, slot, h('button', { type: 'button', class: 'icon-btn danger', 'aria-label': '빼기', onclick: () => { rows.splice(i, 1); render(); } }, '✕'));
    }),
    h('button', { type: 'button', class: 'btn btn-add', onclick: () => { rows.push({ type: 'unit', id: '', slot: 'gallery' }); render(); } }, '+ 보여 줄 곳 추가'),
    h('p', { class: 'fld-hint' }, '기체·장면을 특정할 근거가 없으면 로봇에 붙이지 않습니다.'));
  render();
  return {
    el: box,
    get: () => {
      for (const t of rows) if (!t.id) throw new Error('보여 줄 대상을 골라 주세요.');
      // 원래 항목의 필드 순서 보존
      return rows.map((t, i) => (targets?.[i] && JSON.stringify(targets[i]) === JSON.stringify(t) ? targets[i] : t));
    }
  };
}

export default async function (view, params, { go }) {
  const s = await pickSeries(params, go, 'images');
  const ctx = await editCtx(s.id);
  const options = [
    { value: `series:${s.id}`, label: `작품 · ${tKo(s.meta?.title)}` },
    ...ctx.unitOptions.map((u) => ({ value: `unit:${u.value}`, label: `로봇 · ${u.label}` })),
    ...ctx.charOptions.map((c) => ({ value: `character:${c.value}`, label: `인물 · ${c.label}` }))
  ];
  const labelOf = (t) => options.find((o) => o.value === `${t.type}:${t.id}`)?.label || t.id;
  if (params.id) return imageEdit(view, s, params.id, options, go);
  let pageDoc = null;

  // 새 사진: 목록 화면에서 바로 창을 띄웁니다
  const addBtn = h('button', { type: 'button', class: 'btn btn-primary' }, '📷 사진 올리기');
  addBtn.addEventListener('click', () => busy(addBtn, async () => {
    const te = targetEditor([], options);
    const r = await imageDialog({ author: '선라이즈' }, { title: '새 사진 올리기', targetEditor: te, requireFile: true });
    if (!r) return;
    const d = pageDoc || (await loadImages(s.id));
    const ids = d.images.map((x) => x.id);
    let id = `${s.id}-${Date.now().toString(36)}`;
    for (let n = 2; ids.includes(id); n++) id = `${id}-${n}`;
    const entry = applyMeta({ id, targets: r.meta.targets || [] }, r.meta);
    await storeFile(s.id, entry, r.upload);
    d.images.push(entry);
    await saveDoc(imagesPath(s.id), d, { note: '사진 등록' });
    toast('사진을 올렸습니다. 「게시」하면 홈페이지에 보입니다.');
    go('images', { series: s.id, r: Date.now() });
  }));

  await collectionPage(view, {
    route: 'images', params: { ...params, series: s.id }, go,
    noun: '사진',
    path: imagesPath(s.id),
    load: async () => (pageDoc = await loadImages(s.id)),
    top: h('div', {}, seriesTop(s), params.id ? null : h('div', { class: 'warn-box' },
      h('strong', {}, '원작 애니메이션 이미지만 올립니다'),
      h('p', {}, '나무위키 문서에는 원작 애니메이션이 아닌 사진도 섞여 있으니 꼭 확인하세요. 사용 권한을 확인하지 못한 이미지는 올리지 말고, 아래 「참고 링크」에 주소만 남겨 주세요.'),
      addBtn)),
    arrayOf: (d) => (d.images ||= []),
    cardOf: (im) => ({ title: tKo(im.caption) || '(설명 없음)', sub: (im.targets || []).map(labelOf).join(', ') || '연결 안 됨', tags: [SUBJECT[im.subject], LICENSE[im.license] || '권한 미확인'], img: im.src }),
    searchText: (im) => `${tKo(im.caption)} ${(im.targets || []).map(labelOf).join(' ')}`,
    filters: [{ label: '종류', options: SUBJECT, test: (im, v) => im.subject === v }],
    listNote: '「순서 바꾸기」로 갤러리 순서를 바꿉니다. 사진을 누르면 정보 수정·교체·삭제를 할 수 있습니다.',
    emptyText: '아직 올린 사진이 없습니다. 「📷 사진 올리기」를 눌러 보세요.',
    fields: () => [],
    newItem: () => ({})
  });
  // 「+ 새 사진 추가」 버튼은 사진 올리기 창으로 대신합니다
  view.querySelector('.btn-add-main')?.replaceWith(h('span'));

  // 참고 링크 (권한 없는 원작 이미지 → 링크만)
  const d = pageDoc;
  const refsForm = buildForm([{ k: 'refs', label: '참고 링크 (이미지를 옮기지 않고 주소만 남김)', type: 'objlist', addLabel: '+ 링크 추가', summary: (r) => tKo(r.title), fields: [
    { k: 'title', label: '제목', type: 'i18n', langs: ['ko'], required: true },
    { k: 'url', label: '주소', type: 'url', required: true },
    { k: 'note', label: '메모', type: 'i18n', langs: ['ko'] }
  ] }], { refs: d.refs || [] }, ctx);
  const saveRefs = h('button', { type: 'button', class: 'btn' }, '참고 링크 저장');
  saveRefs.addEventListener('click', () => busy(saveRefs, async () => {
    const cur = await loadImages(s.id);
    cur.refs = refsForm.get().refs || [];
    await saveDoc(imagesPath(s.id), cur, { note: '참고 링크 수정' });
    toast('저장했습니다. 위쪽 「이 목록 홈페이지에 게시」로 공개하세요.');
  }));
  add(view, h('section', { class: 'panel form-panel refs-panel' }, refsForm.el, saveRefs));
}

async function imageEdit(view, s, id, options, go) {
  const d = await loadImages(s.id);
  const img = d.images.find((x) => x.id === id);
  if (!img) {
    add(view, h('div', { class: 'empty-box' }, '사진을 찾지 못했습니다.', h('p', {}, h('a', { href: `#/images?series=${s.id}` }, '← 사진 목록'))));
    return;
  }
  const labelOf = (t) => options.find((o) => o.value === `${t.type}:${t.id}`)?.label || t.id;
  const edit = async () => {
    const te = targetEditor(img.targets, options);
    const r = await imageDialog(img, { title: '사진 정보 고치기 · 사진 바꾸기', targetEditor: te, requireFile: false });
    if (!r) return false;
    const cur = await loadImages(s.id);
    const entry = cur.images.find((x) => x.id === id);
    applyMeta(entry, r.meta);
    if (r.meta.targets) entry.targets = r.meta.targets;
    await storeFile(s.id, entry, r.upload);
    await saveDoc(imagesPath(s.id), cur, { note: '사진 정보 수정' });
    return true;
  };
  add(view, 
    h('div', { class: 'edit-top' }, h('a', { class: 'back-link', href: `#/images?series=${s.id}` }, '← 사진 목록')),
    h('h2', { class: 'edit-title' }, tKo(img.caption) || '사진'),
    h('div', { class: 'image-detail panel' },
      h('div', { class: 'img-preview big' }, img.src ? h('img', { src: siteSrc(img.src), alt: '' }) : h('span', { class: 'muted' }, '파일 없음')),
      h('dl', { class: 'meta-list' },
        h('dt', {}, '종류'), h('dd', {}, SUBJECT[img.subject] || '확인 안 됨'),
        h('dt', {}, '사용 권한'), h('dd', {}, LICENSE[img.license] || '확인 안 됨'),
        h('dt', {}, '보여 주는 곳'), h('dd', {}, (img.targets || []).map((t) => `${labelOf(t)} (${SLOT[t.slot] || t.slot || '갤러리'})`).join(', ') || '없음'),
        img.episode ? [h('dt', {}, '화수'), h('dd', {}, img.episode)] : null,
        img.author ? [h('dt', {}, '저작권자'), h('dd', {}, img.author)] : null,
        img.sourceUrl ? [h('dt', {}, '원본'), h('dd', {}, h('a', { href: img.sourceUrl, target: '_blank', rel: 'noopener noreferrer' }, '열기 ↗'))] : null,
        img.width ? [h('dt', {}, '크기'), h('dd', {}, `${img.width}×${img.height}px`)] : null)),
    actionBar({
      onSave: async () => { if (await edit()) { toast('저장했습니다.'); go('images', { series: s.id, id, r: Date.now() }); } },
      onPublish: async () => { await publish([imagesPath(s.id)]); toast('홈페이지에 게시했습니다.'); },
      onDelete: async () => {
        if (!(await ask('이 사진을 삭제할까요?', { ok: '삭제', danger: true }))) return;
        const cur = await loadImages(s.id);
        cur.images = cur.images.filter((x) => x.id !== id);
        const p = storagePathOf(img.src);
        if (p && (await ask('사진 파일도 저장소에서 지울까요? (지우지 않으면 파일은 남고 화면에서만 빠집니다)', { ok: '파일도 지우기', cancel: '파일은 남기기', danger: true }))) await removeImage(p);
        await saveDoc(imagesPath(s.id), cur, { note: '사진 삭제' });
        toast('삭제했습니다. 「게시」하면 홈페이지에서도 빠집니다.');
        go('images', { series: s.id });
      }
    }));
  // 저장 버튼 이름을 「정보 고치기·사진 바꾸기」로
  const sv = view.querySelector('.btn-save');
  if (sv) put(sv, h('strong', {}, '정보 고치기·사진 바꾸기'), h('small', {}, '저장됨 · 관리자만 보임'));
}
