// 로고 입력칸 (2026-12-14): 작품 로고(data/series.json series[].logo) · 사이트 공통 로고(franchises[].logo)
// buildForm 의 custom 필드로 씁니다. 사진을 고르면 WebP(긴 변 1200px 이하, 투명 배경 유지)로 바꿔 Storage brand/ 에 올리고,
// 「저장」을 눌러야 로고 정보가 문서에 들어갑니다(「홈페이지에 게시」 후 방문자에게 보임).
// 홈페이지 표시 기준은 원작 이미지와 같습니다: 허용 라이선스 또는 「권리 미확인 · 사용자 지정 게시」만 보입니다(js/core/logo.js).
import { h, put, toast, ask, clone, today } from './kit.js';
import { uploadImage } from './store.js';
import { toWebp, LICENSE } from './media.js';

const RIGHTS = { ...LICENSE, user_designated: '권리 미확인 · 사용자 지정 게시 (운영자가 직접 게시하기로 정함)' };

/**
 * @param {object} o { k: 필드 이름(기본 logo), label, owner: () => 저장 경로에 쓸 ID, hint }
 */
export function logoField({ k = 'logo', label = '로고', owner, hint } = {}) {
  return {
    k, label, type: 'custom', wide: true,
    hint: hint || '로고가 없으면 홈페이지는 원래 디자인(글자 제목)으로 보입니다. 로고는 원본 비율 그대로 보입니다.',
    make(def, v) {
      let cur = clone(v) || null;
      const box = h('div', { class: 'logo-field' });
      const render = () => {
        const upBtn = h('button', { type: 'button', class: 'btn btn-primary' }, cur ? '🖼 로고 바꾸기' : '🖼 로고 올리기');
        const editBtn = cur ? h('button', { type: 'button', class: 'btn' }, '정보 고치기') : null;
        const delBtn = cur ? h('button', { type: 'button', class: 'btn btn-danger-ghost' }, '로고 빼기') : null;
        put(box,
          h('div', { class: 'logo-field-pic' }, cur?.src ? h('img', { src: cur.src.startsWith('http') ? cur.src : `../${cur.src}`, alt: '' }) : h('span', { class: 'muted small' }, '로고 없음 — 글자 제목으로 표시')),
          h('div', { class: 'logo-field-side' },
            cur ? h('p', { class: 'small muted' }, `${cur.width || '?'}×${cur.height || '?'}px · ${RIGHTS[cur.rights === 'user_designated' ? 'user_designated' : cur.license] || '권한 미확인'}`) : null,
            h('div', { class: 'btn-row' }, upBtn, editBtn, delBtn)));
        upBtn.addEventListener('click', () => dialog(true));
        editBtn?.addEventListener('click', () => dialog(false));
        delBtn?.addEventListener('click', async () => {
          if (!(await ask('로고를 뺄까요? 「저장」하면 홈페이지는 글자 제목으로 돌아갑니다. (올린 파일은 저장소에 남고, 변경 이력에서 되살릴 수 있습니다)', { ok: '로고 빼기', danger: true }))) return;
          cur = null;
          box.dispatchEvent(new Event('change', { bubbles: true }));
          render();
        });
      };
      function dialog(needFile) {
        let upload = null;
        const file = h('input', { type: 'file', accept: 'image/*', class: 'file-input', id: 'logo-file' });
        const pic = h('div', { class: 'logo-field-pic' }, cur?.src ? h('img', { src: cur.src.startsWith('http') ? cur.src : `../${cur.src}`, alt: '' }) : h('span', { class: 'muted small' }, '로고 파일을 고르면 여기에 보입니다'));
        const info = h('p', { class: 'fld-hint' }, '투명 배경 PNG·WebP를 권장합니다. 자동으로 WebP(긴 변 1200px 이하)로 바꿔 올립니다.');
        file.addEventListener('change', async () => {
          if (!file.files[0]) return;
          try {
            upload = await toWebp(file.files[0]);
            put(pic, h('img', { src: URL.createObjectURL(upload.blob), alt: '' }));
            info.textContent = `${upload.width}×${upload.height}px · ${(upload.blob.size / 1024).toFixed(0)}KB`;
          } catch (e) { toast(e.message, 'error'); file.value = ''; }
        });
        const rights = h('select', { class: 'input' }, Object.entries(RIGHTS).map(([key, l]) => h('option', { value: key, selected: key === (cur?.rights === 'user_designated' ? 'user_designated' : cur?.license || 'user_designated') }, l)));
        const alt = h('input', { type: 'text', class: 'input', value: cur?.alt?.ko || '', placeholder: '예: 용자지령 다그온 로고' });
        const author = h('input', { type: 'text', class: 'input', value: cur?.author ?? '선라이즈' });
        const chkOrig = h('input', { type: 'checkbox' });
        const chkRights = h('input', { type: 'checkbox' });
        const row = (l, el) => h('label', { class: 'fld' }, h('span', { class: 'fld-label' }, l), el);
        const okBtn = h('button', { type: 'submit', value: 'ok', class: 'btn btn-primary' }, '확인');
        const dlg = h('dialog', { class: 'adm-dialog' },
          h('form', { method: 'dialog' },
            h('h3', { class: 'dlg-title' }, needFile ? `${label} 올리기` : `${label} 정보`),
            pic, needFile ? file : null, needFile ? h('label', { for: 'logo-file', class: 'btn btn-block' }, '📁 로고 파일 고르기') : null, needFile ? info : null,
            h('div', { class: 'warn-box' },
              h('label', { class: 'check' }, chkOrig, h('span', {}, '원작 애니메이션의 공식 제목·시리즈 로고입니다 (완구·팬아트 로고 아님).')),
              h('label', { class: 'check' }, chkRights, h('span', {}, '사용 권한을 확인했거나, 권리 미확인 상태로 직접 게시하기로 정했습니다.'))),
            row('사용 권한', rights),
            row('대체 글 (화면 읽기용 설명)', alt),
            row('저작권자', author),
            h('div', { class: 'dlg-actions' }, h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => dlg.close('cancel') }, '취소'), okBtn)));
        okBtn.addEventListener('click', (e) => {
          const err = (m) => { e.preventDefault(); toast(m, 'error'); };
          if (needFile && !upload) return err('로고 파일을 먼저 골라 주세요.');
          if (!chkOrig.checked || !chkRights.checked) return err('공식 로고인지, 사용 권한을 확인했는지 두 칸 모두 체크해 주세요.');
        });
        dlg.addEventListener('close', async () => {
          const ok = dlg.returnValue === 'ok';
          dlg.remove();
          if (!ok) return;
          try {
            const next = { ...(cur || {}) };
            if (upload) {
              const id = (owner?.() || 'site').replace(/[^a-z0-9-]/g, '') || 'site';
              next.src = await uploadImage(`brand/${id}-logo.webp`, upload.blob);
              next.width = upload.width;
              next.height = upload.height;
              next.addedAt = today();
            }
            next.subject = 'official_art';
            if (rights.value === 'user_designated') { next.rights = 'user_designated'; next.license = 'not_cleared'; }
            else { delete next.rights; next.license = rights.value; }
            if (alt.value.trim()) next.alt = { ...(next.alt || {}), ko: alt.value.trim() }; else delete next.alt;
            if (author.value.trim()) next.author = author.value.trim(); else delete next.author;
            next.checks = { officialLogo: true, rights: true, checkedAt: today() };
            cur = next;
            box.dispatchEvent(new Event('change', { bubbles: true }));
            render();
            toast('로고를 바꿨습니다. 「저장」해야 반영되고, 「홈페이지에 게시」하면 방문자에게 보입니다.');
          } catch (x) { toast(`로고를 올리지 못했습니다: ${x.message}`, 'error'); }
        });
        document.body.append(dlg);
        dlg.showModal();
      }
      render();
      return {
        el: h('div', { class: 'fld fld-wide' }, h('span', { class: 'fld-label' }, def.label), box, def.hint ? h('p', { class: 'fld-hint' }, def.hint) : null),
        get: () => (cur ? clone(cur) : undefined)
      };
    }
  };
}
