// 이미지 올리기·바꾸기·삭제 (Supabase Storage bm-images + data/images/<작품>.json 등록부)
// 원작 애니메이션 이미지(작중 장면·공식 설정화·공식 애니메이션 아트) 중 사용 권한이 확인된 것만 등록합니다.
import { h, put, toast, ask, busy, userError, tKo, today, siteSrc } from './kit.js';
import { getDoc, saveDoc, imagesPath, uploadImage, storagePathOf, removeImage } from './store.js';

export const SUBJECT = { anime_scene: '애니메이션 작중 장면', anime_settei: '공식 애니메이션 설정화', official_art: '공식 애니메이션 아트' };
export const LICENSE = {
  permission_granted: '권리자에게 허락받음', licensed: '이용 허락 계약', self_made: '직접 만든 이미지', public_domain: '저작권 만료(퍼블릭 도메인)',
  cc0: 'CC0', 'cc-by': 'CC BY', 'cc-by-sa': 'CC BY-SA', 'cc-by-nc': 'CC BY-NC', 'cc-by-nc-sa': 'CC BY-NC-SA'
};
export const SLOT = { main: '대표 이미지', gallery: '추가 사진(갤러리)', keyVisual: '작품 대표 이미지' };
const MAX = 1200;

/** 이미지 파일 → WebP (긴 변 최대 1200px) */
export async function toWebp(file) {
  if (!/^image\/(png|jpe?g|webp|gif|bmp|avif|heic|heif)$/i.test(file.type)) throw userError('사진 파일(JPG·PNG·WebP)만 올릴 수 있습니다.');
  let bmp;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    throw userError('이 사진 형식은 읽을 수 없습니다. JPG 또는 PNG로 바꿔 올려 주세요.');
  }
  const scale = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const hh = Math.round(bmp.height * scale);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = hh;
  c.getContext('2d').drawImage(bmp, 0, 0, w, hh);
  bmp.close?.();
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.86));
  if (!blob || blob.type !== 'image/webp') throw userError('이 브라우저는 WebP 변환을 지원하지 않습니다. 최신 Chrome·Safari·Edge를 써 주세요.');
  return { blob, width: w, height: hh };
}

export async function loadImages(seriesId) {
  return (await getDoc(imagesPath(seriesId), { optional: true })) || { series: seriesId, images: [], refs: [] };
}

/** 대상(기체·인물)의 대표 이미지 */
export function imageOf(doc, type, id) {
  const imgs = doc?.images || [];
  return imgs.find((im) => (im.targets || []).some((t) => t.type === type && t.id === id && t.slot === 'main'))
    || imgs.find((im) => (im.targets || []).some((t) => t.type === type && t.id === id));
}

/** 카드용 대표 이미지 지도: "unit:da-garn" → src */
export function thumbMap(doc) {
  const m = new Map();
  for (const im of doc?.images || []) for (const t of im.targets || []) {
    const k = `${t.type}:${t.id}`;
    if (im.src && (!m.has(k) || t.slot === 'main')) m.set(k, im.src);
  }
  return m;
}

/**
 * 이미지 정보 입력 창 (사진 고르기 + 원작 확인 + 권한).
 * @returns {Promise<{ meta: object, upload: object|null } | null>}
 */
export function imageDialog(img = {}, { title = '사진 올리기', targetEditor = null, requireFile = !img.src } = {}) {
  return new Promise((resolve) => {
    let upload = null;
    const preview = h('div', { class: 'img-preview' }, img.src ? h('img', { src: siteSrc(img.src), alt: '' }) : h('span', { class: 'muted' }, '사진을 고르면 여기에 보입니다'));
    const file = h('input', { type: 'file', accept: 'image/*', class: 'file-input', id: 'img-file' });
    const fileLabel = h('label', { for: 'img-file', class: 'btn btn-primary btn-block' }, img.src ? '📷 다른 사진으로 바꾸기' : '📷 사진 고르기');
    const info = h('p', { class: 'fld-hint' }, '사진은 자동으로 WebP 형식, 긴 변 1200px 이하로 줄여서 올립니다.');
    file.addEventListener('change', async () => {
      if (!file.files[0]) return;
      try {
        upload = await toWebp(file.files[0]);
        put(preview, h('img', { src: URL.createObjectURL(upload.blob), alt: '' }));
        info.textContent = `${upload.width}×${upload.height}px · ${(upload.blob.size / 1024).toFixed(0)}KB`;
      } catch (e) {
        toast(e.message, 'error');
        file.value = '';
      }
    });
    const sel = (opts, v) => h('select', { class: 'input' }, Object.entries(opts).map(([k, l]) => h('option', { value: k, selected: k === v }, l)));
    const subject = sel(SUBJECT, img.subject || 'anime_scene');
    // 목록에 없는 기존 값(예: 사용자 지정 게시 이미지의 not_cleared)은 그대로 보이고 그대로 저장되게 합니다 — 권한 값을 임의로 바꾸지 않음.
    const designated = img.rights === 'user_designated';
    const license = sel(img.license && !LICENSE[img.license]
      ? { [img.license]: img.license === 'not_cleared' ? '권리 미확인 (사용자 지정 게시)' : `기존 값 유지 (${img.license})`, ...LICENSE }
      : LICENSE, img.license || 'permission_granted');
    const txt = (v, ph) => h('input', { type: 'text', class: 'input', value: v || '', placeholder: ph || '' });
    const caption = txt(tKo(img.caption), '예: 1화 첫 등장 장면');
    const episode = txt(img.episode, '예: 1화');
    const author = txt(img.author ?? '선라이즈', '예: 선라이즈');
    const permission = txt(img.permissionNote, '예: 2026-12-01 권리자 메일 허락');
    const sourceUrl = h('input', { type: 'url', class: 'input', value: img.sourceUrl || '', placeholder: 'https://' });
    const chkAnime = h('input', { type: 'checkbox', checked: !!img.checks?.animeOrigin });
    const chkRights = h('input', { type: 'checkbox', checked: !!img.checks?.rights });
    const row = (label, el, hint) => h('label', { class: 'fld' }, h('span', { class: 'fld-label' }, label), el, hint ? h('span', { class: 'fld-hint' }, hint) : null);
    const okBtn = h('button', { type: 'submit', value: 'ok', class: 'btn btn-primary' }, '확인');
    const dlg = h('dialog', { class: 'adm-dialog dlg-wide' },
      h('form', { method: 'dialog' },
        h('h3', { class: 'dlg-title' }, title),
        h('div', { class: 'img-dialog' },
          h('div', { class: 'img-pick' }, preview, file, fileLabel, info),
          h('div', { class: 'img-meta' },
            h('div', { class: 'warn-box' },
              h('strong', {}, '실제 애니메이션 이미지만 올려 주세요'),
              h('p', {}, '원작 애니메이션의 작중 장면·공식 설정화·공식 애니메이션 아트만 올립니다. 그 밖의 이미지는 올리지 않습니다.'),
              h('label', { class: 'check' }, chkAnime, h('span', {}, '실제 애니메이션의 장면·공식 설정화·공식 아트입니다.')),
              h('label', { class: 'check' }, chkRights, h('span', {}, designated
                ? '사용자가 게시하라고 지정한 이미지입니다(권리 미확인 표시가 그대로 유지됩니다).'
                : '저작권자의 허락 또는 사용 가능한 라이선스를 확인했습니다.'))),
            row('이미지 종류', subject),
            row('사용 권한', license, '원작 이미지의 권리는 선라이즈 등 저작권자에게 있습니다.'),
            row('설명', caption),
            row('나온 화수 (장면일 때)', episode),
            row('저작권자', author),
            row('허락 근거', permission),
            row('원본 주소', sourceUrl),
            targetEditor ? targetEditor.el : null)),
        h('div', { class: 'dlg-actions' }, h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => dlg.close('cancel') }, '취소'), okBtn)));
    okBtn.addEventListener('click', (e) => {
      const err = (m) => { e.preventDefault(); toast(m, 'error'); };
      if (requireFile && !upload) return err('사진을 먼저 골라 주세요.');
      if (!chkAnime.checked || !chkRights.checked) return err('원작 애니메이션 이미지인지, 사용 권한이 있는지 확인하고 두 칸 모두 체크해 주세요.');
      if (sourceUrl.value && !/^https?:\/\//.test(sourceUrl.value)) return err('원본 주소는 http:// 또는 https:// 로 시작해야 합니다.');
      if (targetEditor) {
        try { targetEditor.get(); } catch (x) { return err(x.message); }
      }
    });
    dlg.addEventListener('close', () => {
      if (dlg.returnValue !== 'ok') { dlg.remove(); return resolve(null); }
      const meta = {
        subject: subject.value, license: license.value,
        caption: caption.value.trim() ? { ...(typeof img.caption === 'object' ? img.caption : {}), ko: caption.value.trim() } : undefined,
        episode: episode.value.trim() || undefined, author: author.value.trim() || undefined,
        permissionNote: permission.value.trim() || undefined, sourceUrl: sourceUrl.value.trim() || undefined,
        checks: { animeOrigin: true, rights: true, checkedAt: today() },
        targets: targetEditor ? targetEditor.get() : undefined
      };
      dlg.remove();
      resolve({ meta, upload });
    });
    document.body.append(dlg);
    dlg.showModal();
  });
}

/** 등록부 항목에 입력값 반영 (원래 순서·다른 필드 보존) */
export function applyMeta(img, meta) {
  for (const [k, v] of Object.entries(meta)) {
    if (v === undefined) { if (k !== 'targets') delete img[k]; }
    else img[k] = v;
  }
  if (!img.alt && img.caption) img.alt = { ko: img.caption.ko };
  return img;
}

/** 파일을 Storage에 올리고 src·크기를 넣습니다. */
export async function storeFile(seriesId, img, upload) {
  if (!upload) return img;
  const old = storagePathOf(img.src);
  const path = old || `${seriesId}/${img.id}.webp`;
  img.src = await uploadImage(path, upload.blob);
  img.width = upload.width;
  img.height = upload.height;
  if (old) img.replacedAt = today();
  return img;
}

/**
 * 로봇·인물 편집 화면의 「대표 사진」 칸: 미리보기 + 올리기/바꾸기/삭제
 */
export function imagePanel({ seriesId, type, id, name }) {
  const box = h('section', { class: 'img-panel' });
  async function render() {
    const doc = await loadImages(seriesId);
    const img = imageOf(doc, type, id);
    const upBtn = h('button', { type: 'button', class: 'btn btn-primary' }, img ? '📷 사진 바꾸기' : '📷 사진 올리기');
    const editBtn = img ? h('button', { type: 'button', class: 'btn' }, '정보 고치기') : null;
    const delBtn = img ? h('button', { type: 'button', class: 'btn btn-danger-ghost' }, '사진 삭제') : null;
    put(box,
      h('div', { class: 'img-panel-pic' }, img?.src ? h('img', { src: siteSrc(img.src), alt: `${name} 사진` }) : h('div', { class: 'img-empty' }, h('span', { class: 'img-empty-icon', 'aria-hidden': 'true' }, '🖼'), '대표 사진 없음')),
      h('div', { class: 'img-panel-side' },
        h('h3', {}, '대표 사진'),
        img ? h('p', { class: 'small muted' }, `${SUBJECT[img.subject] || '종류 미확인'} · ${LICENSE[img.license] || '권한 미확인'}${img.episode ? ` · ${img.episode}` : ''}`)
          : h('p', { class: 'small muted' }, '원작 애니메이션 이미지 중 사용 권한이 있는 사진만 올릴 수 있습니다.'),
        h('p', { class: 'small muted' }, '사진은 올리는 즉시 저장되며, 「홈페이지에 게시」를 눌러야 방문자에게 보입니다.'),
        h('div', { class: 'btn-row' }, upBtn, editBtn, delBtn)));

    upBtn.addEventListener('click', () => busy(upBtn, async () => {
      const r = await imageDialog(img || { author: '선라이즈' }, { title: img ? `${name} 사진 바꾸기` : `${name} 사진 올리기`, requireFile: true });
      if (!r) return;
      const d = await loadImages(seriesId);
      let entry = img && d.images.find((x) => x.id === img.id);
      if (!entry) {
        const ids = d.images.map((x) => x.id);
        let nid = `${id}-main`;
        for (let n = 2; ids.includes(nid); n++) nid = `${id}-main-${n}`;
        entry = { id: nid, targets: [{ type, id, slot: 'main' }] };
        d.images.push(entry);
      }
      applyMeta(entry, r.meta);
      await storeFile(seriesId, entry, r.upload);
      await saveDoc(imagesPath(seriesId), d, { note: `사진 ${img ? '교체' : '등록'}: ${name}` });
      toast('사진을 저장했습니다. 「홈페이지에 게시」를 누르면 방문자에게 보입니다.');
      render();
    }));
    editBtn?.addEventListener('click', () => busy(editBtn, async () => {
      const r = await imageDialog(img, { title: `${name} 사진 정보`, requireFile: false });
      if (!r) return;
      const d = await loadImages(seriesId);
      const entry = d.images.find((x) => x.id === img.id);
      applyMeta(entry, r.meta);
      await storeFile(seriesId, entry, r.upload);
      await saveDoc(imagesPath(seriesId), d, { note: `사진 정보 수정: ${name}` });
      toast('저장했습니다.');
      render();
    }));
    delBtn?.addEventListener('click', () => busy(delBtn, async () => {
      if (!(await ask(`${name}의 대표 사진을 삭제할까요?`, { ok: '삭제', danger: true }))) return;
      const d = await loadImages(seriesId);
      const entry = d.images.find((x) => x.id === img.id);
      entry.targets = (entry.targets || []).filter((t) => !(t.type === type && t.id === id));
      let removedFile = false;
      if (!entry.targets.length) {
        d.images = d.images.filter((x) => x !== entry);
        const p = storagePathOf(entry.src);
        if (p && (await ask('사진 파일도 저장소에서 지울까요? (지우지 않으면 파일은 남아 있고 화면에서만 빠집니다)', { ok: '파일도 지우기', cancel: '파일은 남기기', danger: true }))) {
          await removeImage(p);
          removedFile = true;
        }
      }
      await saveDoc(imagesPath(seriesId), d, { note: `사진 삭제: ${name}` });
      toast(removedFile ? '사진과 파일을 삭제했습니다.' : '사진을 삭제했습니다. 게시하면 홈페이지에서도 빠집니다.');
      render();
    }));
  }
  render().catch((e) => put(box, h('p', { class: 'notice' }, `사진 정보를 읽지 못했습니다: ${e.message}`)));
  return box;
}
