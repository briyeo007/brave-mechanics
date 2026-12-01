// 이미지 관리: data/images/<작품>.json + Supabase Storage(bm-images)
// 원작 애니메이션 이미지(작중 장면·공식 설정화·공식 애니메이션 아트) 중 사용 권한이 확인된 것만 등록합니다.
// 업로드할 때 브라우저에서 WebP(긴 변 최대 1200px)로 바꿔 올립니다.
import { h, tKo, toast, ask, busy, buildForm, checkId } from '../kit.js';
import { imagesPath, seriesPath, getDoc, uploadImage, storagePathOf, removeImage } from '../store.js';
import { collectionEditor } from '../collection.js';
import { pickSeries, editCtx } from './common.js';

export const SUBJECT = { anime_scene: '애니메이션 작중 장면', anime_settei: '공식 애니메이션 설정화', official_art: '공식 애니메이션 아트' };
export const LICENSE = {
  permission_granted: '권리자 허가', licensed: '이용 허락', self_made: '자체 제작', public_domain: '퍼블릭 도메인',
  cc0: 'CC0', 'cc-by': 'CC BY', 'cc-by-sa': 'CC BY-SA', 'cc-by-nc': 'CC BY-NC', 'cc-by-nc-sa': 'CC BY-NC-SA'
};
const MAX = 1200;

/** 이미지 파일 → WebP Blob (긴 변 최대 1200px) */
async function toWebp(file) {
  if (!/^image\/(png|jpe?g|webp|gif|bmp)$/.test(file.type)) throw new Error('PNG·JPEG·WebP 이미지 파일만 올릴 수 있습니다.');
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const hgt = Math.round(bmp.height * scale);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = hgt;
  c.getContext('2d').drawImage(bmp, 0, 0, w, hgt);
  bmp.close?.();
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.86));
  if (!blob || blob.type !== 'image/webp') throw new Error('이 브라우저는 WebP 변환을 지원하지 않습니다. 최신 Chrome·Edge·Firefox를 쓰세요.');
  return { blob, width: w, height: hgt };
}

export default async function (view, params, { go }) {
  const s = await pickSeries(params, go, 'images');
  const ctx = await editCtx(s.id);
  const detail = await getDoc(seriesPath(s.id), { optional: true });
  const formSlots = [...new Set((detail?.units || []).flatMap((u) => (u.forms || []).map((fm) => fm.id)).filter(Boolean))];
  const slotList = [
    { value: 'main', label: '대표 이미지' }, { value: 'gallery', label: '추가 갤러리' }, { value: 'keyVisual', label: '작품 대표(대상: 작품)' },
    ...formSlots.map((id) => ({ value: `form:${id}`, label: '형태별 이미지' }))
  ];
  const targetIds = [...ctx.unitIds, ...ctx.charIds, { value: s.id, label: '작품' }];

  const fields = (img, { isNew }) => [
    { section: '원작 이미지 확인 (필수)' },
    { k: 'subject', label: '이미지 종류', type: 'select', options: SUBJECT, required: true, hint: '완구(DX·SMP·프라모델)·피규어 사진, 팬아트, AI 생성, 게임 화면, 원작과 디자인이 다른 이미지는 등록하지 않습니다.' },
    { k: 'episode', label: '화수 (작중 장면이면)', type: 'text', placeholder: '예: 1화' },
    { k: 'license', label: '사용 권한', type: 'select', options: LICENSE, required: true, hint: '원작 이미지의 권리는 저작권자(선라이즈 등)에게 있습니다. 보통 이용 허락(licensed·permission_granted)이 있어야 합니다.' },
    { k: 'permissionNote', label: '권한 근거 (허락 문서·메일 날짜 등)', type: 'text' },
    { section: '표시' },
    { k: 'id', label: '이미지 ID', type: 'text', required: true, readonly: !isNew, hint: '파일 이름으로 씁니다. 영문 소문자·숫자·하이픈.' },
    { k: 'caption', label: '설명(캡션)', type: 'i18n' },
    { k: 'alt', label: '대체 텍스트', type: 'i18n', langs: ['ko'] },
    {
      k: 'targets', label: '연결 대상', type: 'objlist', addLabel: '+ 대상 추가', hint: '기체·장면을 특정할 근거가 없으면 기체에 붙이지 않습니다.',
      summary: (t) => `${t.type || ''} · ${t.id || ''} · ${t.slot || ''}`,
      newItem: () => ({ type: 'unit', slot: 'main' }),
      fields: [
        { k: 'type', label: '대상 종류', type: 'select', options: { unit: '기체', character: '인물', series: '작품' }, required: true },
        { k: 'id', label: '대상 ID', type: 'text', list: targetIds, required: true },
        { k: 'slot', label: '위치', type: 'text', list: slotList, hint: 'main(대표) · form:<형태ID> · gallery · keyVisual' }
      ]
    },
    { section: '출처·저작권' },
    { k: 'author', label: '저작권자', type: 'text', placeholder: '예: 선라이즈' },
    { k: 'authorUrl', label: '저작권자 주소', type: 'url' },
    { k: 'sourceName', label: '원본 출처 이름', type: 'text' },
    { k: 'sourceUrl', label: '원본 주소', type: 'url' },
    { k: 'licenseUrl', label: '라이선스 주소', type: 'url' },
    { k: 'licenseVersion', label: '라이선스 버전', type: 'text' }
  ];

  /** 폼 + 파일 업로드·교체 + 원작 확인 체크 */
  function imageEditor(img, { isNew }) {
    const form = buildForm(fields(img, { isNew }), img, ctx);
    let upload = null;
    const preview = h('div', { class: 'img-preview' }, img.src ? h('img', { src: img.src, alt: '' }) : h('span', { class: 'muted small' }, '이미지 없음'));
    const file = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', class: 'input' });
    const info = h('p', { class: 'fld-hint' }, img.src ? `${img.width || '?'}×${img.height || '?'} · ${img.src.startsWith('http') ? 'Supabase Storage' : img.src}` : 'WebP로 바뀌며 긴 변이 1200px보다 크면 줄입니다.');
    file.addEventListener('change', async () => {
      if (!file.files[0]) return;
      try {
        upload = await toWebp(file.files[0]);
        preview.replaceChildren(h('img', { src: URL.createObjectURL(upload.blob), alt: '' }));
        info.textContent = `새 파일: ${upload.width}×${upload.height} · ${(upload.blob.size / 1024).toFixed(0)}KB (저장하면 ${img.src ? '교체' : '업로드'}됩니다)`;
      } catch (e) {
        toast(e.message, 'error');
        file.value = '';
      }
    });
    const chkAnime = h('input', { type: 'checkbox', checked: !!img.checks?.animeOrigin });
    const chkRights = h('input', { type: 'checkbox', checked: !!img.checks?.rights });
    const el = h('div', { class: 'img-editor' },
      h('div', { class: 'img-upload' }, preview, h('label', { class: 'fld-label' }, img.src ? '이미지 교체' : '이미지 파일'), file, info),
      h('div', { class: 'checks panel-inset' },
        h('label', { class: 'check' }, chkAnime, ' 실제 애니메이션의 작중 장면·공식 설정화·공식 애니메이션 아트입니다 (완구·프라모델·피규어 사진, 팬아트, AI 생성, 게임 이미지 아님).'),
        h('label', { class: 'check' }, chkRights, ' 저작권자의 이용 허락 또는 허용 라이선스를 확인했습니다.')),
      form.el);
    return {
      el,
      get() {
        const next = form.get();
        if (!chkAnime.checked || !chkRights.checked) throw new Error('원작 애니메이션 이미지 확인과 사용 권한 확인에 모두 체크해야 저장할 수 있습니다.');
        next.checks = { animeOrigin: true, rights: true, checkedAt: new Date().toISOString().slice(0, 10) };
        if (upload) next.__upload = upload;
        if (!next.__upload && !next.src) throw new Error('이미지 파일을 선택하세요.');
        return next;
      }
    };
  }

  const box = h('div');
  view.append(
    h('div', { class: 'notice' }, '원작 애니메이션 이미지만 등록합니다. 나무위키 문서에는 완구·프라모델 사진도 섞여 있으니 반드시 확인하세요. 권한을 확인하지 못한 이미지는 올리지 말고 아래 「참고 링크」로만 남깁니다.'),
    box
  );
  const ed = await collectionEditor(box, {
    title: '이미지',
    path: imagesPath(s.id),
    top: s.picker,
    load: async () => (await getDoc(imagesPath(s.id), { optional: true })) || { series: s.id, images: [], refs: [] },
    arrayOf: (d) => (d.images ||= []),
    labelOf: (img) => tKo(img.caption) || img.id,
    tagsOf: (img) => [SUBJECT[img.subject], LICENSE[img.license] || '권한 미확인', ...(img.targets || []).map((t) => t.id)],
    searchText: (img) => `${img.id} ${tKo(img.caption)} ${(img.targets || []).map((t) => t.id).join(' ')}`,
    selectId: params.id,
    customEditor: imageEditor,
    newItem: () => ({ id: '', subject: 'anime_scene', license: 'permission_granted', targets: [], author: '선라이즈' }),
    validate: async (img, { isNew, doc, prev }) => {
      if (isNew) checkId(img.id, doc.images.map((x) => x.id));
      for (const u of ['sourceUrl', 'authorUrl', 'licenseUrl']) if (img[u] && !/^https?:\/\//.test(img[u])) throw new Error('주소는 http(s)://로 시작해야 합니다.');
      if (img.__upload) {
        const up = img.__upload;
        delete img.__upload;
        img.src = await uploadImage(`${s.id}/${img.id}.webp`, up.blob);
        img.width = up.width;
        img.height = up.height;
        toast('이미지를 Storage에 올렸습니다.');
      }
      if (prev && prev.src !== img.src) img.replacedAt = new Date().toISOString().slice(0, 10);
    },
    onDelete: async (doc, img) => {
      const p = storagePathOf(img.src);
      if (p && (await ask(`Storage의 파일(${p})도 지울까요? 지우지 않으면 파일은 남고 홈페이지에서만 빠집니다.`, { ok: '파일도 삭제', danger: true }))) {
        await removeImage(p);
      }
    },
    previewUrl: (img) => {
      const t = (img.targets || [])[0];
      if (t?.type === 'unit') return `../unit.html?id=${encodeURIComponent(t.id)}`;
      return `../series.html?id=${encodeURIComponent(s.id)}#${t?.type === 'character' ? 'characters' : 'media'}`;
    },
    helpText: '목록의 ↑↓로 표시 순서(갤러리 순서)를 바꿉니다.'
  });

  // 참고 링크(권한 없는 원작 이미지 → 링크만)
  const refsBox = h('div', { class: 'panel' });
  view.append(h('h2', { class: 'h-sub' }, '참고 링크 (이미지를 옮기지 않고 링크만)'), refsBox);
  const doc = ed.getDoc();
  const refsForm = buildForm([{ k: 'refs', label: '참고 링크', type: 'objlist', summary: (r) => tKo(r.title), fields: [
    { k: 'title', label: '제목', type: 'i18n', langs: ['ko'], required: true },
    { k: 'url', label: '주소', type: 'url', required: true },
    { k: 'note', label: '메모', type: 'i18n', langs: ['ko'] }
  ] }], { refs: doc.refs || [] }, ctx);
  const saveRefs = h('button', { type: 'button', class: 'btn' }, '참고 링크 임시 저장');
  saveRefs.addEventListener('click', () => busy(saveRefs, async () => {
    ed.getDoc().refs = refsForm.get().refs || [];
    await ed.saveNow('참고 링크 수정');
    toast('참고 링크를 임시 저장했습니다. 위 「이 문서 게시」로 반영하세요.');
  }));
  refsBox.append(refsForm.el, saveRefs);
}
