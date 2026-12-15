// 관리자 공용 도구: DOM 도우미, 알림, 확인 창, 끌어서 순서 바꾸기, 입력 폼 빌더
// 폼 빌더는 필드 정의로 입력란을 만들고, 저장할 때 폼에 없는 기존 값은 그대로 둡니다(데이터 보존).
// 모든 입력은 텍스트 칸·선택 메뉴·체크박스·버튼으로만 이루어집니다(JSON·코드 입력 없음).

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** h('div', { class: 'x', onclick: fn }, 자식…) — null·false 자식은 건너뜁니다. */
export function h(tag, attrs = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else if (k === 'class') n.className = v;
    else if (k === 'html') n.innerHTML = v;
    else if (k === 'value') n.value = v;
    else if (k === 'checked') n.checked = !!v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    n.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return n;
}
/** replaceChildren·append 대신: null 을 「null」 글자로 넣지 않습니다. */
export const put = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter((c) => c != null && c !== false));
export const add = (el, ...kids) => el.append(...kids.flat(Infinity).filter((c) => c != null && c !== false));

export const clone = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
export const tKo = (v) => (v == null ? '' : typeof v === 'string' ? v : v.ko || v.ja || v.en || '');
export const today = () => new Date().toISOString().slice(0, 10);
export const fmtTime = (s) => (s ? new Date(s).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' }) : '—');
export const ago = (s) => {
  if (!s) return '';
  const m = Math.round((Date.now() - new Date(s)) / 60000);
  if (m < 1) return '방금';
  if (m < 60) return `${m}분 전`;
  if (m < 1440) return `${Math.round(m / 60)}시간 전`;
  return `${Math.round(m / 1440)}일 전`;
};

export const BASIS = { official: '공식 설정', anime: '애니메이션 분석', estimate: '자체 추정', secondary: '2차 자료 (위키 등)' };
// checking 은 홈페이지에서 작품의 이미지 등록 상태(작품 편집 「이미지 등록 상태」)에 따라 「수록 완료」 또는 「확인중」으로 보입니다.
export const VERIF = { verified: '확인됨', checking: '수록 (작품 상태에 따라 수록 완료/확인중)', disputed: '출처끼리 다름 (이견)' };
export const IMAGE_STATUS = { complete: '수록 완료 — 이미지 등록·검증이 끝난 작품' };
export const DUB_LABEL = { video: '비디오판', kbs: 'KBS판', sbs: 'SBS판', mbc: 'MBC판', anibox: '애니박스판', jp: '일본 원작' };

// ---------- 알림·확인 ----------
export function toast(msg, type = 'ok') {
  let box = document.getElementById('toasts');
  if (!box) document.body.append((box = h('div', { id: 'toasts', class: 'toasts', 'aria-live': 'polite' })));
  const n = h('div', { class: `toast toast-${type}`, role: type === 'error' ? 'alert' : 'status' }, msg);
  box.append(n);
  setTimeout(() => n.remove(), type === 'error' ? 8000 : 3500);
}

/** 확인 창. requireText 를 주면 그 글자를 입력해야 확인됩니다. prompt:true 면 입력값을 돌려줍니다. */
export function ask(message, { ok = '확인', cancel = '취소', danger = false, requireText = '', prompt = false, placeholder = '', title = '' } = {}) {
  return new Promise((resolve) => {
    const input = requireText || prompt ? h('input', { type: 'text', class: 'input', placeholder: placeholder || requireText }) : null;
    const okBtn = h('button', { type: 'submit', value: 'ok', class: `btn ${danger ? 'btn-danger' : 'btn-primary'}` }, ok);
    const dlg = h('dialog', { class: 'adm-dialog' },
      h('form', { method: 'dialog' },
        title ? h('h3', { class: 'dlg-title' }, title) : null,
        h('p', { class: 'dlg-msg' }, message),
        requireText ? h('p', { class: 'muted small' }, `확인을 위해 「${requireText}」를 입력하세요.`) : null,
        input,
        h('div', { class: 'dlg-actions' }, h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => dlg.close('cancel') }, cancel), okBtn)));
    if (requireText) {
      okBtn.disabled = true;
      input.addEventListener('input', () => (okBtn.disabled = input.value.trim() !== requireText));
    }
    dlg.addEventListener('close', () => {
      const yes = dlg.returnValue === 'ok';
      dlg.remove();
      resolve(prompt ? (yes ? input.value : null) : yes);
    });
    document.body.append(dlg);
    dlg.showModal();
    (input || okBtn).focus();
  });
}

/** 버튼을 누른 동안 비활성화하고, 오류는 알림으로 보여 줍니다. */
export async function busy(btn, fn) {
  const old = btn?.innerHTML;
  if (btn) { btn.disabled = true; btn.textContent = '처리 중…'; }
  try {
    return await fn();
  } catch (e) {
    if (!e?.userFacing) console.error(e);
    toast(errText(e), 'error');
    return undefined;
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = old; }
  }
}

/** 사용자에게 보여 줄 확인 오류(입력 누락 등) */
export const userError = (msg) => Object.assign(new Error(msg), { userFacing: true });

export function errText(e) {
  const m = e?.message || String(e);
  if (/conflict/.test(m)) return '다른 창(또는 다른 기기)에서 먼저 저장한 내용이 있습니다. 화면을 새로 고친 뒤 다시 수정해 주세요.';
  if (/not admin|42501|permission denied|row-level security/i.test(m)) return '관리자 권한이 없습니다. 관리자 계정으로 다시 로그인해 주세요.';
  if (/JWT|expired|refresh/i.test(m)) return '로그인이 만료되었습니다. 새로 고친 뒤 다시 로그인해 주세요.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return '인터넷 연결을 확인해 주세요. 서버에 연결하지 못했습니다.';
  return m;
}

// ---------- 끌어서 순서 바꾸기 (마우스·터치 공통) ----------
/**
 * @param {HTMLElement} list  항목들의 부모
 * @param {{ item: string, handle: string, onEnd: (from:number, to:number) => void }} o
 */
export function sortable(list, { item, handle, onEnd }) {
  list.addEventListener('pointerdown', (e) => {
    const hd = e.target.closest(handle);
    if (!hd || !list.contains(hd)) return;
    const el = hd.closest(item);
    if (!el || el.parentElement !== list) return;
    e.preventDefault();
    const items = () => [...list.children].filter((c) => c.matches(item));
    const from = items().indexOf(el);
    el.classList.add('dragging');
    list.classList.add('is-sorting');
    hd.setPointerCapture(e.pointerId);
    const move = (ev) => {
      if (ev.clientY < 70) window.scrollBy(0, -14);
      else if (ev.clientY > window.innerHeight - 70) window.scrollBy(0, 14);
      const over = document.elementFromPoint(ev.clientX, ev.clientY)?.closest(item);
      if (!over || over === el || over.parentElement !== list) return;
      const r = over.getBoundingClientRect();
      const sameRow = Math.abs(r.top - el.getBoundingClientRect().top) < r.height / 2;
      const before = sameRow ? ev.clientX < r.left + r.width / 2 : ev.clientY < r.top + r.height / 2;
      list.insertBefore(el, before ? over : over.nextSibling);
    };
    const end = () => {
      hd.removeEventListener('pointermove', move);
      el.classList.remove('dragging');
      list.classList.remove('is-sorting');
      const to = items().indexOf(el);
      if (to !== from) onEnd(from, to);
    };
    hd.addEventListener('pointermove', move);
    hd.addEventListener('pointerup', end, { once: true });
    hd.addEventListener('pointercancel', end, { once: true });
  });
}
export const moveItem = (arr, from, to) => arr.splice(to, 0, arr.splice(from, 1)[0]);

// ---------- 폼 빌더 ----------
// 필드 정의: { k, label, type, hint, options, fields, langs, rows, readonly, required, placeholder, summary, wide }
// type: text · textarea · number · numtext · bool · select · date · url · color · i18n · i18nText · ref · refs ·
//       sources · dub · dubPlain · obj · objlist · info(읽기 전용 표시) · custom(make 함수)
let uid = 0;
const nextId = () => `f${++uid}`;
const opts = (o, ctx) => (typeof o === 'function' ? o(ctx) : o) || {};

function wrap(def, control, id) {
  return h('div', { class: `fld fld-${def.type}${def.wide ? ' fld-wide' : ''}` },
    def.label ? h('label', { class: 'fld-label', for: id }, def.label, def.required ? h('span', { class: 'req', title: '꼭 입력' }, ' *') : null) : null,
    control,
    def.hint ? h('p', { class: 'fld-hint' }, def.hint) : null);
}

function selectEl(id, entries, v, { empty = '(선택 안 함)' } = {}) {
  const map = new Map(entries.map(([a, b]) => [String(a), b]));
  if (!map.has('')) entries = [['', empty], ...entries];
  if (v != null && v !== '' && !map.has(String(v))) entries = [...entries, [String(v), `${v} (기존 값)`]];
  return h('select', { id, class: 'input' }, entries.map(([val, lab]) => h('option', { value: val, selected: String(v ?? '') === String(val) }, lab)));
}

function i18nField(def, v, multiline) {
  const base = v && typeof v === 'object' ? v : typeof v === 'string' ? { ko: v } : {};
  const langs = def.langs || ['ko', 'ja', 'en'];
  const LN = { ko: '한국어', ja: '일본어', en: '영어' };
  const inputs = langs.map((l) => {
    const id = nextId();
    const ml = multiline && l === 'ko';
    const inp = ml ? h('textarea', { id, class: 'input', rows: def.rows || 4, placeholder: def.placeholder }) : h('input', { id, type: 'text', class: 'input', value: base[l] ?? '', placeholder: l === 'ko' ? def.placeholder : '' });
    if (ml) inp.value = base[l] ?? '';
    return [l, inp, id];
  });
  const single = langs.length === 1;
  const el = single
    ? wrap({ ...def, wide: multiline || def.wide }, inputs[0][1], inputs[0][2])
    : h('fieldset', { class: `fld fld-i18n${multiline ? ' fld-wide' : ''}` },
        h('legend', { class: 'fld-label' }, def.label, def.required ? h('span', { class: 'req' }, ' *') : null),
        inputs.map(([l, inp, id]) => h('div', { class: `i18n-row i18n-${l}` }, h('label', { class: 'lang', for: id }, LN[l]), inp)),
        def.hint ? h('p', { class: 'fld-hint' }, def.hint) : null);
  return {
    el,
    get() {
      const out = { ...base };
      for (const [l, inp] of inputs) {
        const s = inp.value.trim();
        if (s) out[l] = s;
        else delete out[l];
      }
      return Object.keys(out).length ? out : undefined;
    }
  };
}

const FIELD = {
  text(def, v) {
    const id = nextId();
    const type = { url: 'url', color: 'color' }[def.type] || 'text';
    const inp = h('input', { id, type, class: 'input', value: v ?? (def.type === 'color' ? '#4fd1ff' : ''), readonly: def.readonly, placeholder: def.placeholder || (def.type === 'date' ? '예: 2026-12-01' : def.type === 'url' ? 'https://' : ''), inputmode: def.type === 'url' ? 'url' : null });
    if (def.type === 'color') {
      let touched = false;
      inp.addEventListener('input', () => (touched = true));
      return { el: wrap(def, inp, id), get: () => (touched ? inp.value : v ?? undefined) };
    }
    return { el: wrap(def, inp, id), get: () => (inp.value.trim() === '' ? undefined : inp.value.trim()), input: inp };
  },
  textarea(def, v) {
    const id = nextId();
    const ta = h('textarea', { id, class: 'input', rows: def.rows || 4, placeholder: def.placeholder });
    ta.value = v ?? '';
    return { el: wrap({ ...def, wide: true }, ta, id), get: () => (ta.value.trim() === '' ? undefined : ta.value.trim()) };
  },
  number(def, v) {
    const id = nextId();
    const inp = h('input', { id, type: 'number', step: 'any', inputmode: 'decimal', class: 'input', value: v ?? '', placeholder: def.placeholder });
    return { el: wrap(def, inp, id), get: () => (inp.value === '' ? undefined : Number(inp.value)) };
  },
  // 숫자 또는 「M5.2」 같은 글자 값 — 바꾸지 않으면 원래 형식 그대로
  numtext(def, v) {
    const id = nextId();
    const inp = h('input', { id, type: 'text', class: 'input', value: v ?? '', inputmode: 'decimal', placeholder: def.placeholder });
    return {
      el: wrap(def, inp, id),
      get: () => {
        const s = inp.value.trim();
        if (s === '') return undefined;
        if (s === String(v)) return v;
        return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s;
      }
    };
  },
  bool(def, v) {
    const id = nextId();
    const cb = h('input', { id, type: 'checkbox', checked: !!v });
    return {
      el: h('div', { class: `fld fld-bool${def.wide ? ' fld-wide' : ''}` }, h('label', { for: id, class: 'check' }, cb, h('span', {}, def.label)), def.hint ? h('p', { class: 'fld-hint' }, def.hint) : null),
      get: () => (cb.checked ? true : v === false ? false : undefined)
    };
  },
  select(def, v, ctx) {
    const id = nextId();
    const o = opts(def.options, ctx);
    const entries = Array.isArray(o) ? o.map((x) => [x.value, x.label]) : Object.entries(o);
    const sel = selectEl(id, entries, v, { empty: def.empty || '(선택 안 함)' });
    return { el: wrap(def, sel, id), get: () => (sel.value === '' ? undefined : sel.value), input: sel };
  },
  // ref: 이름으로 고르는 단일 선택 (값은 ID). options: [{ value, label }]
  ref(def, v, ctx) {
    return FIELD.select({ ...def, empty: def.empty || '(고르세요)' }, v, ctx);
  },
  // refs: 여러 개를 이름으로 고르기 (칩 + 추가 메뉴). 값은 ID 배열
  refs(def, v, ctx) {
    const o = opts(def.options, ctx);
    const list = Array.isArray(o) ? o : Object.entries(o).map(([value, label]) => ({ value, label }));
    const labelOf = (id) => list.find((x) => x.value === id)?.label || `${id} (목록에 없음)`;
    const vals = Array.isArray(v) ? [...v] : [];
    const chips = h('div', { class: 'chips' });
    const id = nextId();
    const add = h('select', { id, class: 'input input-sm' });
    const render = () => {
      put(chips, vals.map((x, i) => h('span', { class: 'chip-item' }, labelOf(x),
        h('button', { type: 'button', class: 'chip-x', 'aria-label': `${labelOf(x)} 빼기`, onclick: () => { vals.splice(i, 1); render(); chips.dispatchEvent(new Event('change', { bubbles: true })); } }, '×'))));
      put(add, h('option', { value: '' }, def.addLabel || '+ 추가할 항목 고르기'), list.filter((x) => !vals.includes(x.value)).map((x) => h('option', { value: x.value }, x.label)));
      if (!vals.length) chips.append(h('span', { class: 'muted small' }, '없음'));
    };
    add.addEventListener('change', () => {
      if (add.value) vals.push(add.value);
      render();
    });
    render();
    return { el: wrap(def, h('div', { class: 'refs' }, chips, add), id), get: () => (vals.length ? vals : Array.isArray(v) ? [] : undefined) };
  },
  date(def, v, ctx) { return FIELD.text(def, v, ctx); },
  url(def, v, ctx) { return FIELD.text(def, v, ctx); },
  color(def, v, ctx) { return FIELD.text(def, v, ctx); },
  i18n(def, v) { return i18nField(def, v, false); },
  i18nText(def, v) { return i18nField(def, v, true); },
  dub(def, v, ctx) {
    const base = v && typeof v === 'object' ? v : {};
    const vers = [...new Set([...(ctx.dubVersions || []), ...Object.keys(base)])];
    if (!vers.length) return { el: wrap({ ...def, hint: '작품 정보 → 「국내 방영판」에 판을 먼저 추가하면 입력할 수 있습니다.' }, h('span', { class: 'muted small' }, '국내 방영판이 등록되지 않았습니다.')), get: () => v ?? undefined };
    const plain = def.type === 'dubPlain';
    const rows = vers.map((ver) => {
      const cur = plain ? base[ver] : base[ver]?.ko;
      return [ver, h('input', { type: 'text', class: 'input', value: cur ?? '', 'aria-label': `${def.label} · ${DUB_LABEL[ver] || ver}`, placeholder: '모르면 비워 두세요' })];
    });
    return {
      el: h('fieldset', { class: 'fld fld-i18n' }, h('legend', { class: 'fld-label' }, def.label),
        rows.map(([ver, inp]) => h('div', { class: 'i18n-row' }, h('span', { class: 'lang' }, DUB_LABEL[ver] || ver), inp)),
        def.hint ? h('p', { class: 'fld-hint' }, def.hint) : null),
      get() {
        const out = { ...base };
        for (const [ver, inp] of rows) {
          const s = inp.value.trim();
          if (!s) delete out[ver];
          else out[ver] = plain ? s : { ...(typeof base[ver] === 'object' ? base[ver] : {}), ko: s };
        }
        return Object.keys(out).length ? out : undefined;
      }
    };
  },
  dubPlain(def, v, ctx) { return FIELD.dub(def, v, ctx); },
  sources(def, v, ctx) {
    return FIELD.objlist({
      ...def,
      compact: true,
      addLabel: '+ 출처 추가',
      hint: def.hint || '어떤 자료의 어느 부분에서 확인했는지 적습니다. 목록에 없는 자료는 「출처」 메뉴에서 먼저 추가하세요.',
      fields: [
        { k: 'id', label: '자료', type: 'ref', options: ctx.sourceOptions || [], required: true, empty: '(자료 고르기)' },
        { k: 'locator', label: '위치 (문단·회차·쪽)', type: 'text', placeholder: '예: 개요 · 특징' }
      ]
    }, v, ctx);
  },
  obj(def, v, ctx) {
    const f = buildForm(def.fields, v && typeof v === 'object' ? v : {}, ctx);
    return {
      el: h('fieldset', { class: 'fld fld-obj fld-wide' }, def.label ? h('legend', { class: 'fld-label' }, def.label) : null, f.el, def.hint ? h('p', { class: 'fld-hint' }, def.hint) : null),
      get() {
        const o = f.get();
        return Object.keys(o).length ? o : undefined;
      }
    };
  },
  objlist(def, v, ctx) {
    const items = (Array.isArray(v) ? v : []).map((x) => ({ value: x }));
    const list = h('div', { class: `objlist${def.compact ? ' compact' : ''}` });
    const count = h('span', { class: 'count' });
    const box = h('fieldset', { class: 'fld fld-objlist fld-wide' }, h('legend', { class: 'fld-label' }, def.label, count), list);
    const addBtn = h('button', { type: 'button', class: 'btn btn-add' }, def.addLabel || '+ 추가');
    box.append(addBtn);
    if (def.hint) box.append(h('p', { class: 'fld-hint' }, def.hint));
    const sync = () => items.forEach((it) => {
      if (!it.form) return;
      try { it.value = it.form.get(); } catch { /* 저장할 때 다시 검사 */ }
    });
    const changed = () => box.dispatchEvent(new Event('change', { bubbles: true }));
    const render = () => {
      list.replaceChildren();
      count.textContent = items.length ? ` (${items.length})` : '';
      items.forEach((it, i) => {
        it.form = buildForm(def.fields, it.value || {}, ctx);
        const title = def.summary ? def.summary(it.value || {}, i) : '';
        const tools = h('span', { class: 'row-tools' },
          h('span', { class: 'drag-handle', title: '끌어서 순서 바꾸기', 'aria-hidden': 'true' }, '⠿'),
          h('button', { type: 'button', class: 'icon-btn', title: '위로', 'aria-label': '위로', disabled: i === 0, onclick: (e) => { e.preventDefault(); sync(); moveItem(items, i, i - 1); render(); changed(); } }, '▲'),
          h('button', { type: 'button', class: 'icon-btn', title: '아래로', 'aria-label': '아래로', disabled: i === items.length - 1, onclick: (e) => { e.preventDefault(); sync(); moveItem(items, i, i + 1); render(); changed(); } }, '▼'),
          h('button', { type: 'button', class: 'icon-btn danger', title: '삭제', 'aria-label': '삭제', onclick: async (e) => {
            e.preventDefault();
            sync();
            if (!def.compact && !(await ask(`「${title || `${i + 1}번 항목`}」을(를) 뺄까요? 저장해야 반영됩니다.`, { ok: '빼기', danger: true }))) return;
            items.splice(i, 1); render(); changed();
          } }, '✕'));
        if (def.compact) list.append(h('div', { class: 'obj-row' }, it.form.el, tools));
        else list.append(h('details', { class: 'obj-item', open: it.open || !title || def.open }, h('summary', {}, h('span', { class: 'idx' }, `${i + 1}`), h('span', { class: 'obj-title' }, title || def.newTitle || '새 항목'), tools), it.form.el));
      });
    };
    sortable(list, { item: '.obj-item, .obj-row', handle: '.drag-handle', onEnd: (from, to) => { sync(); moveItem(items, from, to); render(); changed(); } });
    addBtn.addEventListener('click', () => {
      sync();
      items.push({ value: def.newItem ? def.newItem(items.length) : {}, open: true });
      render();
      changed();
      list.lastElementChild?.querySelector('input,select,textarea')?.focus();
    });
    render();
    return {
      el: box,
      get() {
        sync();
        const out = items.map((it) => it.value).filter((x) => x && Object.keys(x).length);
        return out.length ? out : Array.isArray(v) ? [] : undefined;
      }
    };
  },
  info(def, v) {
    const text = def.format ? def.format(v) : v ?? '—';
    return { el: wrap(def, h('div', { class: 'info-val' }, text)), get: () => v ?? undefined };
  },
  custom(def, v, ctx) {
    return def.make(def, v, ctx);
  }
};

/** 폼을 만들고 { el, get() } 을 돌려줍니다. get()은 원래 객체를 복사한 뒤 정의된 필드만 바꿉니다. */
export function buildForm(fields, value = {}, ctx = {}) {
  const el = h('div', { class: 'form-grid' });
  const ctrls = [];
  let group = el;
  for (const def of fields) {
    if (!def) continue;
    if (def.section) {
      if (def.collapsed) {
        group = h('div', { class: 'form-grid' });
        el.append(h('details', { class: 'form-more fld-wide' }, h('summary', {}, def.section), group));
      } else {
        group = el;
        el.append(h('h4', { class: 'form-section' }, def.section, def.note ? h('small', {}, ` ${def.note}`) : null));
      }
      continue;
    }
    const make = FIELD[def.type] || FIELD.text;
    const c = make(def, value?.[def.k], ctx);
    ctrls.push([def, c]);
    group.append(c.el);
  }
  return {
    el,
    get() {
      const out = clone(value) || {};
      for (const [def, c] of ctrls) {
        const v = c.get();
        if (v === undefined) {
          if (def.required) throw userError(`「${def.label}」을(를) 입력해 주세요.`);
          if (out[def.k] === null || out[def.k] === '') continue; // 원래 null·빈 문자열(미등록 표시)은 그대로
          delete out[def.k];
        } else out[def.k] = v;
      }
      return out;
    },
    ctrl: (k) => ctrls.find(([d]) => d.k === k)?.[1]
  };
}

/** 공통 필드 묶음 */
export const evidenceFields = () => [
  { k: 'basis', label: '근거 종류', type: 'select', options: BASIS, hint: '어디서 확인한 정보인가요?' },
  { k: 'verification', label: '확인 상태', type: 'select', options: VERIF, hint: '출처를 바탕으로 수록했으면 「수록」(홈페이지에는 작품의 이미지 등록 상태에 따라 「수록 완료」 또는 「확인중」), 여러 자료로 대조가 끝났으면 「확인됨」, 자료끼리 다르면 「이견」으로 두고 양쪽을 적습니다.' }
];
export const sourcesField = () => ({ k: 'sources', label: '출처', type: 'sources' });

// ---------- 자동 ID ----------
export const ID_PATTERN = /^[a-z0-9-]+$/;
export function makeId(name, existing = [], prefix = 'item') {
  const en = (typeof name === 'object' ? name?.en : name) || '';
  let base = en.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  if (!base) base = `${prefix}-${Date.now().toString(36)}`;
  let id = base;
  for (let n = 2; existing.includes(id); n++) id = `${base}-${n}`;
  return id;
}
export function checkId(id, existing = []) {
  if (!id) throw userError('주소용 이름(ID)이 비어 있습니다.');
  if (!ID_PATTERN.test(id)) throw userError('주소용 이름은 영문 소문자·숫자·하이픈(-)만 쓸 수 있습니다.');
  if (existing.includes(id)) throw userError(`「${id}」는 이미 쓰고 있는 이름입니다.`);
}

/** 작품 선택 칩 (가로 스크롤) */
export function seriesChips(list, current, onPick, { all = false } = {}) {
  const short = (s) => tKo(s.title).replace(/^(태양의 용자|전설의 용자|용자특급|용자경찰|황금용자|용자지령|용자왕|용자)\s*/, '') || s.id;
  const wrapEl = h('nav', { class: 'series-chips', 'aria-label': '작품 선택' },
    all ? h('button', { type: 'button', class: `chip-btn${!current ? ' is-on' : ''}`, 'aria-pressed': String(!current), onclick: () => onPick('') }, '전체 작품') : null,
    list.map((s) => h('button', { type: 'button', class: `chip-btn${s.id === current ? ' is-on' : ''}`, 'aria-pressed': String(s.id === current), title: tKo(s.title), onclick: () => onPick(s.id) }, short(s))));
  requestAnimationFrame(() => wrapEl.querySelector('.is-on')?.scrollIntoView({ block: 'nearest', inline: 'center' }));
  return wrapEl;
}

/** 화면 표시용 이미지 주소: 저장소 이미지(assets/…)는 사이트 기준 상대 주소라 관리자(/admin/)에서는 한 단계 위로 맞춥니다. 저장 값은 바꾸지 않습니다. */
export const siteSrc = (src) => (!src || /^(?:[a-z][a-z0-9+.-]*:|\/|\.\.\/)/i.test(src) ? src : `../${src}`);
