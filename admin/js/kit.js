// 관리자 공용 도구: DOM 도우미, 알림, 확인 창, 폼 빌더
// 폼 빌더는 필드 정의(spec)로 입력란을 만들고, get() 때 원래 객체에 정의되지 않은 필드는 그대로 둡니다.
// → 폼에 없는 필드가 저장 과정에서 사라지지 않습니다.

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** h('div', { class: 'x', onclick: fn }, child, '텍스트', [자식 배열]) */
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

export const clone = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
export const isEmpty = (v) => v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
export const tKo = (v) => (v == null ? '' : typeof v === 'string' ? v : v.ko || v.ja || v.en || '');
export const today = () => new Date().toISOString().slice(0, 10);
export const fmtTime = (s) => (s ? new Date(s).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' }) : '—');

export const BASIS = { '': '(없음)', official: '공식 설정', anime: '애니 분석', toy: '완구 구조', estimate: '자체 추정', secondary: '2차 자료' };
export const VERIF = { '': '(없음)', verified: '확인됨', checking: '확인 중', disputed: '이견 있음' };

// ---------- 알림·확인 ----------
export function toast(msg, type = 'ok') {
  let box = document.getElementById('toasts');
  if (!box) document.body.append((box = h('div', { id: 'toasts', class: 'toasts', 'aria-live': 'polite' })));
  const n = h('div', { class: `toast toast-${type}` }, msg);
  box.append(n);
  setTimeout(() => n.remove(), type === 'error' ? 9000 : 3500);
}

/** 확인 창. requireText 를 주면 그 글자를 입력해야 확인 버튼이 켜집니다. prompt:true 면 입력값을 돌려줍니다. */
export function ask(message, { ok = '확인', danger = false, requireText = '', prompt = false, placeholder = '' } = {}) {
  return new Promise((resolve) => {
    const input = requireText || prompt ? h('input', { type: 'text', class: 'input', placeholder: placeholder || requireText }) : null;
    const okBtn = h('button', { type: 'submit', value: 'ok', class: `btn ${danger ? 'btn-danger' : 'btn-primary'}` }, ok);
    const dlg = h('dialog', { class: 'adm-dialog' },
      h('form', { method: 'dialog' },
        h('p', { class: 'dlg-msg' }, message),
        requireText ? h('p', { class: 'muted small' }, `확인하려면 「${requireText}」를 입력하세요.`) : null,
        input,
        h('div', { class: 'dlg-actions' }, h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => dlg.close('cancel') }, '취소'), okBtn)));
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

/** 버튼을 누른 동안 비활성화하고 오류를 알림으로 보여 줍니다. */
export async function busy(btn, fn) {
  const old = btn?.textContent;
  if (btn) { btn.disabled = true; btn.textContent = '처리 중…'; }
  try {
    return await fn();
  } catch (e) {
    console.error(e);
    toast(errText(e), 'error');
    return undefined;
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = old; }
  }
}

export function errText(e) {
  const m = e?.message || String(e);
  if (/conflict/.test(m)) return '다른 창에서 먼저 저장된 내용이 있습니다. 새로 고침한 뒤 다시 수정하세요.';
  if (/not admin|42501|permission denied|row-level security/i.test(m)) return '관리자 권한이 없습니다. bm_admins 에 계정이 등록되어 있는지 확인하세요.';
  if (/Failed to fetch|NetworkError/i.test(m)) return '네트워크 오류: Supabase에 연결하지 못했습니다.';
  return m;
}

// ---------- 폼 빌더 ----------
// 필드 정의: { k, label, type, hint, options, fields, langs, list, rows, readonly, required, placeholder, summary }
// type: text · textarea · number · bool · select · date · url · i18n · i18nText · strlist · sources · dub · dubPlain · obj · objlist · json

let uid = 0;
const nextId = () => `f${++uid}`;

function wrap(def, control, id) {
  return h('div', { class: `fld fld-${def.type}${def.wide ? ' fld-wide' : ''}` },
    def.label ? h('label', { class: 'fld-label', for: id }, def.label, def.required ? h('span', { class: 'req' }, ' *') : null) : null,
    control,
    def.hint ? h('p', { class: 'fld-hint' }, def.hint) : null);
}

function datalist(list) {
  if (!list?.length) return { attr: null, el: null };
  const id = nextId();
  return { attr: id, el: h('datalist', { id }, list.map((o) => (typeof o === 'string' ? h('option', { value: o }) : h('option', { value: o.value }, o.label)))) };
}

function i18nField(def, v, multiline) {
  const base = v && typeof v === 'object' ? v : typeof v === 'string' ? { ko: v } : {};
  const langs = def.langs || ['ko', 'ja', 'en'];
  const ids = {};
  const inputs = langs.map((l) => {
    const id = (ids[l] = nextId());
    const ml = multiline && l === 'ko';
    const inp = ml ? h('textarea', { id, class: 'input', rows: def.rows || 4 }, base[l] ?? '') : h('input', { id, type: 'text', class: 'input', value: base[l] ?? '' });
    return [l, inp];
  });
  const el = h('fieldset', { class: `fld fld-i18n${multiline ? ' fld-wide' : ''}` },
    h('legend', { class: 'fld-label' }, def.label, def.required ? h('span', { class: 'req' }, ' *') : null),
    inputs.map(([l, inp]) => h('div', { class: `i18n-row i18n-${l}` }, h('label', { class: 'lang', for: ids[l] }, l.toUpperCase()), inp)),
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
    const dl = datalist(typeof def.list === 'function' ? def.list() : def.list);
    const inp = h('input', { id, type: def.type === 'url' ? 'url' : def.type === 'date' ? 'date' : 'text', class: 'input', value: v ?? '', readonly: def.readonly, placeholder: def.placeholder, list: dl.attr, pattern: def.pattern });
    return { el: wrap(def, [inp, dl.el], id), get: () => (inp.value.trim() === '' ? undefined : inp.value.trim()), input: inp };
  },
  textarea(def, v) {
    const id = nextId();
    const ta = h('textarea', { id, class: 'input', rows: def.rows || 4 }, v ?? '');
    return { el: wrap(def, ta, id), get: () => (ta.value.trim() === '' ? undefined : ta.value.trim()) };
  },
  // 숫자 또는 문자열 값 (제원 값 "M5.2"·"450km/h" 같은 문자열도 그대로 보존)
  numtext(def, v) {
    const id = nextId();
    const inp = h('input', { id, type: 'text', class: 'input', value: v ?? '', inputmode: 'decimal' });
    return {
      el: wrap(def, inp, id),
      get: () => {
        const s = inp.value.trim();
        if (s === '') return undefined;
        if (s === String(v)) return v; // 바꾸지 않았으면 원래 형식 그대로
        return /^-?d+(.d+)?$/.test(s) ? Number(s) : s;
      }
    };
  },
  number(def, v) {
    const id = nextId();
    const inp = h('input', { id, type: 'number', step: 'any', class: 'input', value: v ?? '' });
    return { el: wrap(def, inp, id), get: () => (inp.value === '' ? undefined : Number(inp.value)) };
  },
  bool(def, v) {
    const id = nextId();
    const cb = h('input', { id, type: 'checkbox', checked: !!v });
    return {
      el: h('div', { class: 'fld fld-bool' }, h('label', { for: id, class: 'check' }, cb, ' ', def.label), def.hint ? h('p', { class: 'fld-hint' }, def.hint) : null),
      get: () => (cb.checked ? true : v === false ? false : undefined)
    };
  },
  select(def, v) {
    const id = nextId();
    const opts = typeof def.options === 'function' ? def.options() : def.options;
    const entries = Object.entries(opts);
    if ((v == null || v === '') && !('' in opts)) entries.unshift(['', '(선택)']);
    if (v != null && v !== '' && !(v in opts)) entries.push([v, `${v} (기존 값)`]);
    const sel = h('select', { id, class: 'input' }, entries.map(([val, lab]) => h('option', { value: val, selected: String(v ?? '') === val }, lab)));
    return { el: wrap(def, sel, id), get: () => (sel.value === '' ? undefined : sel.value), input: sel };
  },
  i18n(def, v) {
    return i18nField(def, v, false);
  },
  i18nText(def, v) {
    return i18nField(def, v, true);
  },
  strlist(def, v) {
    const id = nextId();
    const inp = h('input', { id, type: 'text', class: 'input', value: (v || []).join(', '), placeholder: def.placeholder || '쉼표로 구분' });
    return {
      el: wrap(def, inp, id),
      get: () => {
        const a = inp.value.split(',').map((s) => s.trim()).filter(Boolean);
        return a.length ? a : undefined;
      }
    };
  },
  dub(def, v, ctx) {
    const base = v && typeof v === 'object' ? v : {};
    const vers = [...new Set([...(ctx.dubVersions || []), ...Object.keys(base)])];
    if (!vers.length) return { el: h('p', { class: 'fld-hint' }, `${def.label}: 작품 개요에 국내판(koreanReleases)이 없습니다.`), get: () => v };
    const plain = def.type === 'dubPlain';
    const rows = vers.map((ver) => {
      const cur = plain ? base[ver] : base[ver]?.ko;
      return [ver, h('input', { type: 'text', class: 'input', value: cur ?? '', 'aria-label': `${def.label} ${ver}` })];
    });
    return {
      el: h('fieldset', { class: 'fld fld-i18n' }, h('legend', { class: 'fld-label' }, def.label),
        rows.map(([ver, inp]) => h('div', { class: 'i18n-row' }, h('span', { class: 'lang' }, ver.toUpperCase()), inp)),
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
  dubPlain(def, v, ctx) {
    return FIELD.dub(def, v, ctx);
  },
  sources(def, v, ctx) {
    return FIELD.objlist(
      {
        ...def,
        compact: true,
        addLabel: '+ 출처 추가',
        hint: def.hint || '출처 ID는 「출처」 메뉴의 ID입니다. 위치에는 문단·회차·쪽수를 적습니다.',
        fields: [
          { k: 'id', label: '출처 ID', type: 'text', list: ctx.sourceIds, required: true },
          { k: 'locator', label: '위치', type: 'text' }
        ]
      },
      v,
      ctx
    );
  },
  obj(def, v, ctx) {
    const f = buildForm(def.fields, v && typeof v === 'object' ? v : {}, ctx);
    return {
      el: h('fieldset', { class: 'fld fld-obj fld-wide' }, h('legend', { class: 'fld-label' }, def.label), f.el),
      get() {
        const o = f.get();
        return Object.keys(o).length ? o : undefined;
      }
    };
  },
  objlist(def, v, ctx) {
    const items = (Array.isArray(v) ? v : []).map((x) => ({ value: x }));
    const list = h('div', { class: `objlist${def.compact ? ' compact' : ''}` });
    const box = h('fieldset', { class: 'fld fld-objlist fld-wide' }, h('legend', { class: 'fld-label' }, def.label, h('span', { class: 'count' }, '')), list);
    const addBtn = h('button', { type: 'button', class: 'btn btn-sm' }, def.addLabel || '+ 항목 추가');
    box.append(addBtn);
    if (def.hint) box.append(h('p', { class: 'fld-hint' }, def.hint));

    // 순서 바꾸기·삭제 전에 입력 중인 값을 보존합니다(필수값이 빈 항목은 저장할 때 다시 검사).
    const sync = () => items.forEach((it) => {
      if (!it.form) return;
      try { it.value = it.form.get(); } catch { /* 저장할 때 검사 */ }
    });
    const render = () => {
      list.replaceChildren();
      box.querySelector('.count').textContent = ` (${items.length})`;
      items.forEach((it, i) => {
        it.form = buildForm(def.fields, it.value || {}, ctx);
        const title = def.summary ? def.summary(it.value || {}, i) : '';
        const tools = h('span', { class: 'row-tools' },
          h('button', { type: 'button', class: 'icon-btn', title: '위로', disabled: i === 0, onclick: () => { sync(); [items[i - 1], items[i]] = [items[i], items[i - 1]]; render(); } }, '↑'),
          h('button', { type: 'button', class: 'icon-btn', title: '아래로', disabled: i === items.length - 1, onclick: () => { sync(); [items[i + 1], items[i]] = [items[i], items[i + 1]]; render(); } }, '↓'),
          h('button', { type: 'button', class: 'icon-btn danger', title: '삭제', onclick: () => { sync(); items.splice(i, 1); render(); } }, '✕'));
        if (def.compact) list.append(h('div', { class: 'obj-row' }, it.form.el, tools));
        else list.append(h('details', { class: 'obj-item', open: it.open || !title }, h('summary', {}, h('span', { class: 'mono idx' }, `#${i + 1}`), ' ', title || '(새 항목)', tools), it.form.el));
      });
    };
    addBtn.addEventListener('click', () => {
      sync();
      items.push({ value: def.newItem ? def.newItem() : {}, open: true });
      render();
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
  json(def, v) {
    const id = nextId();
    const ta = h('textarea', { id, class: 'input mono', rows: def.rows || 8, spellcheck: 'false' }, v === undefined ? '' : JSON.stringify(v, null, 2));
    return {
      el: wrap({ ...def, wide: true }, ta, id),
      get() {
        const s = ta.value.trim();
        if (!s) return undefined;
        try {
          return JSON.parse(s);
        } catch (e) {
          throw new Error(`「${def.label}」 JSON 형식 오류: ${e.message}`);
        }
      }
    };
  }
};
FIELD.url = FIELD.text;
FIELD.date = FIELD.text;

/** 폼을 만들고 { el, get() } 을 돌려줍니다. get()은 원래 객체(value)를 복사한 뒤 정의된 필드만 바꿉니다. */
export function buildForm(fields, value = {}, ctx = {}) {
  const el = h('div', { class: 'form-grid' });
  const ctrls = [];
  for (const def of fields) {
    if (def.section) {
      el.append(h('h4', { class: 'form-section' }, def.section));
      continue;
    }
    const make = FIELD[def.type] || FIELD.text;
    const c = make(def, value?.[def.k], ctx);
    ctrls.push([def, c]);
    el.append(c.el);
  }
  return {
    el,
    get() {
      const out = clone(value) || {};
      for (const [def, c] of ctrls) {
        const v = c.get();
        if (v === undefined) {
          if (def.required) throw new Error(`「${def.label}」을(를) 입력하세요.`);
          if (out[def.k] === null || out[def.k] === '') continue; // 원래 null·빈 문자열이었으면 그대로
          delete out[def.k];
        } else out[def.k] = v;
      }
      return out;
    },
    ctrl: (k) => ctrls.find(([d]) => d.k === k)?.[1]
  };
}

/** 폼 / JSON 전체 탭을 가진 편집기. 폼에 없는 필드는 JSON 탭에서 고칩니다. */
export function dualEditor(fields, value, ctx) {
  let current = clone(value) || {};
  let mode = 'form';
  let form = buildForm(fields, current, ctx);
  const body = h('div', { class: 'dual-body' }, form.el);
  const jsonTa = h('textarea', { class: 'input mono json-full', rows: 28, spellcheck: 'false' });
  const tabForm = h('button', { type: 'button', class: 'subtab is-on' }, '입력 폼');
  const tabJson = h('button', { type: 'button', class: 'subtab' }, 'JSON 전체');
  const switchTo = (m) => {
    if (m === mode) return;
    if (m === 'json') {
      current = form.get();
      jsonTa.value = JSON.stringify(current, null, 2);
      body.replaceChildren(h('p', { class: 'fld-hint' }, '폼에 없는 필드(가이드 부위·단계, 방영 정보 등)도 여기서 고칠 수 있습니다. 저장하면 형식을 검사합니다.'), jsonTa);
    } else {
      current = parseJson(jsonTa.value);
      form = buildForm(fields, current, ctx);
      body.replaceChildren(form.el);
    }
    mode = m;
    tabForm.classList.toggle('is-on', m === 'form');
    tabJson.classList.toggle('is-on', m === 'json');
  };
  tabForm.addEventListener('click', () => {
    try { switchTo('form'); } catch (e) { toast(e.message, 'error'); }
  });
  tabJson.addEventListener('click', () => {
    try { switchTo('json'); } catch (e) { toast(e.message, 'error'); }
  });
  return {
    el: h('div', { class: 'dual' }, h('div', { class: 'subtabs' }, tabForm, tabJson), body),
    get: () => (mode === 'form' ? form.get() : parseJson(jsonTa.value))
  };
}

function parseJson(s) {
  try {
    const v = JSON.parse(s);
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('객체({ … })여야 합니다.');
    return v;
  } catch (e) {
    throw new Error(`JSON 형식 오류: ${e.message}`);
  }
}

/** 공통 필드 묶음 */
export const evidenceFields = () => [
  { k: 'basis', label: '근거 유형 (basis)', type: 'select', options: BASIS },
  { k: 'verification', label: '검증 상태', type: 'select', options: VERIF, hint: '2차 자료만 있으면 「확인 중」. 출처끼리 다르면 「이견 있음」으로 두고 양쪽을 적습니다.' }
];
export const sourcesField = () => ({ k: 'sources', label: '출처', type: 'sources' });

export const ID_PATTERN = /^[a-z0-9-]+$/;
export function checkId(id, existing = []) {
  if (!id) throw new Error('ID를 입력하세요.');
  if (!ID_PATTERN.test(id)) throw new Error('ID는 영문 소문자·숫자·하이픈(-)만 쓸 수 있습니다.');
  if (existing.includes(id)) throw new Error(`ID 「${id}」가 이미 있습니다.`);
}
