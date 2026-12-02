// 로봇 편집 화면의 「변형·합체 및 필살기 영상」 칸 (data/videos.json 등록부)
// - YouTube 주소만 붙여 넣으면 제목·채널을 읽어 채웁니다. 미리보기·정보 고치기·순서·삭제를 이 자리에서 합니다.
// - 원작 애니메이션 장면(변형·합체·무기·필살기)만 등록합니다. 완구·프라모델·피규어·게임·팬메이드 영상은 넣지 않습니다.
// - 고치거나 지울 때 그 항목의 다른 필드는 그대로 둡니다(데이터 보존). 지운 영상은 등록부의 removed 에 기록합니다.
import { h, put, toast, ask, busy, userError, tKo, today } from './kit.js';
import { getDoc, saveDoc, seriesPath } from './store.js';
import { buildLineage } from '../../js/core/lineage.js';
import { VIDEO_TYPES, VIDEO_DUBS, videoTypeLabel, dubLabel } from '../../js/core/videotypes.js';
import { parseYouTube, oembed, watchUrl, thumbUrl } from './youtube.js';

export const VIDEOS_PATH = 'data/videos.json';
export const UNIT_KIND = 'anime';
/** 예전 로봇 영상 분류. 화면에는 「변형·합체 및 필살기」로 묶어 보여 주고, 완구(toy)는 홈페이지에 나오지 않습니다. */
export const LEGACY_KIND = { transform: '변형 장면', combine: '합체 장면', finisher: '필살기 장면', final: '최종 합체', toy: '완구 변형·합체' };
const SCENE = new Set([UNIT_KIND, 'transform', 'combine', 'finisher', 'final']);
const LANG = { ko: '한국어', ja: '일본어', und: '언어 미확인' };
const DUBS = { '': '판 미확인 / 해당 없음', ...VIDEO_DUBS };
const RIGHTS = {
  unofficial: '개인 업로드 (권리 확인 안 됨)',
  official: '권리자 공식 채널',
  rights_holder_permitted: '권리자 허락 확인',
  user_designated: '직접 지정한 영상 (권리 확인 안 됨)'
};
/** 권리 메뉴에는 「직접 지정」을 빼고, 아래 「사용자 지정 영상으로 보호」 체크로 고릅니다. */
const RIGHTS_MENU = Object.fromEntries(Object.entries(RIGHTS).filter(([k]) => k !== 'user_designated'));

const isUnitOf = (v, unitId) => v?.target?.type === 'unit' && v.target.unit === unitId;
/** 초 → 「분:초」 */
export const fmtStart = (sec) => (Number.isFinite(sec) && sec > 0 ? `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}` : '');
/** 「2:37」·「1:02:03」·「157」 → 초. 빈칸은 null, 잘못된 값은 NaN */
export function parseStart(str) {
  const t = String(str || '').trim();
  if (!t) return null;
  if (/^\d+$/.test(t)) return +t;
  const m = /^(?:(\d+):)?(\d{1,2}):(\d{2})$/.exec(t);
  return m ? (+(m[1] || 0)) * 3600 + +m[2] * 60 + +m[3] : NaN;
}

/** 영상 정보 입력 창. 새로 추가할 때는 두 가지 확인 체크가 있어야 저장됩니다. */
function videoDialog(v, { title, name, isNew }) {
  return new Promise((resolve) => {
    const txt = (val, ph) => h('input', { type: 'text', class: 'input', value: val || '', placeholder: ph || '' });
    const sel = (opts, val) => h('select', { class: 'input' }, Object.entries(opts).map(([k, l]) => h('option', { value: k, selected: k === val }, l)),
      val && !opts[val] ? h('option', { value: val, selected: true }, `${val} (기존 값)`) : null);
    const tIn = txt(v.title, '영상 제목');
    const cIn = txt(v.channel, '올린 채널');
    const langIn = sel(LANG, v.lang || 'ja');
    const rightsIn = sel(RIGHTS_MENU, v.rights && v.rights !== 'user_designated' ? v.rights : 'unofficial');
    const vtypeIn = sel(VIDEO_TYPES, v.vtype || 'anime');
    const dubIn = sel(DUBS, v.dub || '');
    const capIn = txt(tKo(v.caption), '예: 첫 등장 및 변형 영상 (비우면 영상 유형)');
    const protectIn = h('input', { type: 'checkbox', checked: v.rights === 'user_designated' });
    const noteIn = h('textarea', { class: 'input', rows: 3, placeholder: '예: 2:37부터 합체 장면 (설명란 기준)' });
    noteIn.value = tKo(v.note);
    const primaryIn = h('input', { type: 'checkbox', checked: !!v.primary });
    const startIn = h('input', { type: 'text', class: 'input', inputmode: 'numeric', value: fmtStart(v.start), placeholder: '예: 2:37 (비우면 처음부터)' });
    const hiddenIn = h('input', { type: 'checkbox', checked: v.hidden === true });
    const chkAnime = h('input', { type: 'checkbox', checked: !isNew });
    const chkMatch = h('input', { type: 'checkbox', checked: !isNew });
    const row = (label, el, hint) => h('label', { class: 'fld' }, h('span', { class: 'fld-label' }, label), el, hint ? h('span', { class: 'fld-hint' }, hint) : null);
    const okBtn = h('button', { type: 'submit', value: 'ok', class: 'btn btn-primary' }, '확인');
    const dlg = h('dialog', { class: 'adm-dialog dlg-wide' },
      h('form', { method: 'dialog' },
        h('h3', { class: 'dlg-title' }, title),
        h('div', { class: 'img-dialog' },
          h('div', { class: 'img-pick' },
            h('a', { class: 'yt-preview', href: watchUrl(v.id), target: '_blank', rel: 'noopener noreferrer' },
              h('img', { src: thumbUrl(v.id), alt: '' }), h('span', { class: 'yt-play', 'aria-hidden': 'true' }, '▶'), h('span', { class: 'yt-cap' }, 'YouTube에서 미리 보기 ↗')),
            h('p', { class: 'fld-hint' }, '썸네일을 누르면 YouTube 새 탭에서 영상을 확인할 수 있습니다.')),
          h('div', { class: 'img-meta' },
            isNew ? h('div', { class: 'warn-box' },
              h('strong', {}, '원작 애니메이션 장면만 등록해 주세요'),
              h('p', {}, '변형·합체·무기·필살기 장면을 모은 영상이면 개인 채널 영상도 됩니다. 완구·프라모델·피규어·게임·팬메이드(3D·AI 포함) 영상, 화면에 무늬를 덧씌운 영상은 넣지 않습니다.'),
              h('label', { class: 'check' }, chkAnime, h('span', {}, '실제 원작 애니메이션 장면입니다.')),
              h('label', { class: 'check' }, chkMatch, h('span', {}, `「${name}」이(가) 실제로 나오는 영상입니다.`))) : null,
            row('영상 제목', tIn),
            row('올린 채널', cIn),
            row('영상 유형', vtypeIn),
            row('표시 이름 (선택)', capIn, '홈페이지 영상 위 꼬리표에 영상 유형 대신 보여 줄 말. 비우면 영상 유형이 보입니다.'),
            row('영상 언어', langIn),
            row('더빙 구분', dubIn, '우선순위: 사용자 지정 → KBS → MBC → 비디오판 → 일본어 원작. 판을 확인하지 못했으면 「판 미확인」.'),
            row('권리 상태', rightsIn, '개인 업로드 영상은 홈페이지에 「권리 확인 안 됨」으로 표시됩니다.'),
            h('label', { class: 'check' }, protectIn, h('span', {}, '사용자가 직접 지정한 영상으로 보호 (자동 교체 안 함 · 지울 때 로봇 이름 입력 · 개별 로봇이어도 영상 영역 표시)')),
            row('시작 시각 (분:초)', startIn, '이 로봇 장면이 시작되는 위치. 영상 설명란이나 직접 보고 확인한 경우에만 적습니다. 홈페이지에서 누르면 이 위치부터 재생됩니다.'),
            row('메모 (장면 위치 등)', noteIn, '영상 설명란이나 직접 본 내용으로 확인한 것만 적습니다.'),
            h('label', { class: 'check' }, primaryIn, h('span', {}, '이 로봇의 대표 영상으로 맨 앞에 보여 주기')),
            h('label', { class: 'check' }, hiddenIn, h('span', {}, '홈페이지에 표시하지 않기 (기록은 남겨 둠)')))),
        h('div', { class: 'dlg-actions' }, h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => dlg.close('cancel') }, '취소'), okBtn)));
    okBtn.addEventListener('click', (e) => {
      if (isNew && (!chkAnime.checked || !chkMatch.checked)) {
        e.preventDefault();
        toast('원작 애니메이션 장면인지, 이 로봇이 나오는 영상인지 확인하고 두 칸 모두 체크해 주세요.', 'error');
      } else if (!tIn.value.trim()) {
        e.preventDefault();
        toast('영상 제목을 적어 주세요.', 'error');
      } else if (Number.isNaN(parseStart(startIn.value))) {
        e.preventDefault();
        toast('시작 시각은 「2:37」처럼 분:초로 적어 주세요.', 'error');
      }
    });
    dlg.addEventListener('close', () => {
      const ok = dlg.returnValue === 'ok';
      const out = ok ? {
        title: tIn.value.trim(), channel: cIn.value.trim() || undefined, lang: langIn.value, rights: protectIn.checked ? 'user_designated' : rightsIn.value,
        vtype: vtypeIn.value, dub: dubIn.value, caption: capIn.value.trim(),
        note: noteIn.value.trim(), primary: primaryIn.checked, start: parseStart(startIn.value), hidden: hiddenIn.checked
      } : null;
      dlg.remove();
      resolve(out);
    });
    document.body.append(dlg);
    dlg.showModal();
  });
}

/**
 * 여러 로봇에 한 영상 연결: 작품의 합체 로봇을 계열별 체크박스로 보여 주고, 로봇마다 시작 시각을 받습니다.
 * @returns {Promise<Array<{ unit: string, start: number|null }> | null>}
 */
export async function bulkLinkDialog({ seriesId, video, linked = [], preselect = [], needChecks = true }) {
  const sd = await getDoc(seriesPath(seriesId));
  const pd = sd.overview?.primaryDub;
  const L = buildLineage((sd.units || []).map((x) => ({ ...x, series: seriesId })), new Map([[seriesId, sd.families || []]]));
  const nm = (u) => u?.nameUser?.ko || u?.dubNames?.[pd]?.ko || tKo(u?.name) || u?.id;
  // 기본은 합체 형태만 보여 주고, 「개별 로봇도 보기」를 켜면 개별 로봇·구성원·지원 메카도 고를 수 있습니다.
  const pickable = (u) => L.isCombo(u) || preselect.includes(u.id) || linked.includes(u.id);
  const fams = [...L.families.values()].filter((f) => f.units.length);
  return new Promise((resolve) => {
    const rows = [];
    const famEls = fams.map((f) => h('fieldset', { class: 'bulk-fam' }, h('legend', {}, f.name),
      f.units.map((u) => {
        const already = linked.includes(u.id);
        const cb = h('input', { type: 'checkbox', checked: already || preselect.includes(u.id), disabled: already });
        const st = h('input', { type: 'text', class: 'input input-sm', inputmode: 'numeric', placeholder: '시작 (예: 1:30)', 'aria-label': nm(u) + ' 시작 시각', disabled: already });
        rows.push({ u, cb, st, already });
        const sub = ' · ' + L.typeLabels(u).join('·') + (already ? ' · 이미 연결됨' : '');
        return h('div', { class: 'bulk-row' + (pickable(u) ? '' : ' bulk-extra'), hidden: !pickable(u) }, h('label', { class: 'check' }, cb, h('span', {}, nm(u), h('small', { class: 'muted' }, sub))), st);
      })));
    for (const fs of famEls) if (![...fs.querySelectorAll('.bulk-row')].some((r) => !r.hidden)) fs.hidden = true;
    const allIn = h('input', { type: 'checkbox' });
    allIn.addEventListener('change', () => {
      for (const r of document.querySelectorAll('dialog[open] .bulk-extra')) r.hidden = !allIn.checked;
      for (const fs of famEls) fs.hidden = ![...fs.querySelectorAll('.bulk-row')].some((r) => !r.hidden);
    });
    // 새 영상(주소로 등록)일 때만: 유형·언어·더빙·보호 설정
    const sel = (opts, val) => h('select', { class: 'input' }, Object.entries(opts).map(([k, l]) => h('option', { value: k, selected: k === val }, l)));
    const vtypeIn = sel(VIDEO_TYPES, 'anime');
    const langIn = sel(LANG, 'ko');
    const dubIn = sel(DUBS, '');
    const protectIn = h('input', { type: 'checkbox' });
    const fld = (label, el) => h('label', { class: 'fld' }, h('span', { class: 'fld-label' }, label), el);
    const chkAnime = h('input', { type: 'checkbox' });
    const chkMatch = h('input', { type: 'checkbox' });
    const okBtn = h('button', { type: 'submit', value: 'ok', class: 'btn btn-primary' }, '고른 로봇에 연결');
    const dlg = h('dialog', { class: 'adm-dialog dlg-wide' },
      h('form', { method: 'dialog' },
        h('h3', { class: 'dlg-title' }, '여러 로봇에 한 번에 연결'),
        h('a', { class: 'yt-preview', href: watchUrl(video.id), target: '_blank', rel: 'noopener noreferrer' }, h('img', { src: thumbUrl(video.id), alt: '' }), h('span', { class: 'yt-play', 'aria-hidden': 'true' }, '▶'), h('span', { class: 'yt-cap' }, (video.title || video.id) + ' ↗')),
        h('p', { class: 'fld-hint' }, '영상에 실제로 나오는 합체 형태를 모두 고르세요. 시작 시각은 영상을 보고 확인한 경우에만 적습니다(비우면 처음부터).'),
        needChecks ? h('div', { class: 'warn-box' },
          h('label', { class: 'check' }, chkAnime, h('span', {}, '실제 원작 애니메이션 장면입니다(완구·게임·팬메이드 아님).')),
          h('label', { class: 'check' }, chkMatch, h('span', {}, '고른 로봇들이 이 영상에 실제로 나옵니다.'))) : null,
        needChecks ? h('div', { class: 'bulk-opts' }, fld('영상 유형', vtypeIn), fld('영상 언어', langIn), fld('더빙 구분', dubIn),
          h('label', { class: 'check' }, protectIn, h('span', {}, '사용자가 직접 지정한 영상으로 보호'))) : null,
        h('label', { class: 'check' }, allIn, h('span', {}, '개별 로봇·합체 구성원·지원 메카도 보기')),
        famEls,
        h('div', { class: 'dlg-actions' }, h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => dlg.close('cancel') }, '취소'), okBtn)));
    okBtn.addEventListener('click', (e) => {
      const err = (m) => { e.preventDefault(); toast(m, 'error'); };
      if (needChecks && (!chkAnime.checked || !chkMatch.checked)) return err('원작 장면인지, 고른 로봇이 영상에 나오는지 확인하고 두 칸 모두 체크해 주세요.');
      if (!rows.some((r) => r.cb.checked && !r.already)) return err('연결할 로봇을 하나 이상 고르세요.');
      const bad = rows.find((r) => r.cb.checked && !r.already && Number.isNaN(parseStart(r.st.value)));
      if (bad) return err('「' + nm(bad.u) + '」의 시작 시각은 「2:37」처럼 분:초로 적어 주세요.');
    });
    dlg.addEventListener('close', () => {
      const out = dlg.returnValue === 'ok' ? rows.filter((r) => r.cb.checked && !r.already).map((r) => ({ unit: r.u.id, start: parseStart(r.st.value) })) : null;
      if (out && needChecks) out.opts = { vtype: vtypeIn.value === 'anime' ? undefined : vtypeIn.value, lang: langIn.value, dub: dubIn.value || undefined, rights: protectIn.checked ? 'user_designated' : undefined };
      dlg.remove();
      resolve(out);
    });
    document.body.append(dlg);
    dlg.showModal();
  });
}

/** 같은 영상을 여러 로봇에 추가(이미 있는 로봇은 건너뜀). base: 제목·채널 등 공통 필드 */
export function addToUnits(d, seriesId, base, picks) {
  let n = 0;
  for (const { unit, start } of picks) {
    if (d.videos.some((x) => x.id === base.id && isUnitOf(x, unit) && x.kind !== 'toy')) continue;
    const v = { id: base.id, series: seriesId, target: { type: 'unit', unit }, kind: UNIT_KIND, lang: base.lang || 'ko', title: base.title, channel: base.channel, rights: base.rights || 'unofficial', verifiedAt: today() };
    if (base.available) { v.available = base.available; v.availableCheckedAt = today(); }
    if (base.seconds) v.seconds = base.seconds;
    for (const k of ['vtype', 'dub', 'caption']) if (base[k]) v[k] = JSON.parse(JSON.stringify(base[k]));
    if (start) { v.start = start; v.startBasis = 'manual'; }
    d.videos.push(v);
    n++;
  }
  return n;
}

/** 입력값을 항목에 반영: 바뀐 값만 쓰고 나머지 필드·순서는 그대로 둡니다. */
function applyForm(v, f) {
  if (f.title !== (v.title || '')) v.title = f.title;
  if ((f.channel || '') !== (v.channel || '')) { if (f.channel) v.channel = f.channel; else delete v.channel; }
  if (f.lang !== v.lang) v.lang = f.lang;
  if (f.rights !== v.rights) v.rights = f.rights;
  if (f.note !== tKo(v.note)) {
    if (f.note) v.note = { ...(v.note && typeof v.note === 'object' ? v.note : {}), ko: f.note };
    else delete v.note;
  }
  if ('vtype' in f && f.vtype !== (v.vtype || 'anime')) { if (f.vtype === 'anime') delete v.vtype; else v.vtype = f.vtype; }
  if ('dub' in f && f.dub !== (v.dub || '')) { if (f.dub) v.dub = f.dub; else delete v.dub; }
  if ('caption' in f && f.caption !== tKo(v.caption)) {
    if (f.caption) v.caption = { ...(v.caption && typeof v.caption === 'object' ? v.caption : {}), ko: f.caption };
    else delete v.caption;
  }
  if (f.primary !== !!v.primary) { if (f.primary) v.primary = true; else delete v.primary; }
  if ('start' in f && (f.start ?? null) !== (Number.isFinite(v.start) ? v.start : null)) {
    if (f.start) { v.start = f.start; v.startBasis = 'manual'; } else { delete v.start; delete v.startBasis; }
  }
  if ('hidden' in f && f.hidden !== (v.hidden === true)) { if (f.hidden) v.hidden = true; else delete v.hidden; }
  return v;
}

/**
 * @param {{ seriesId: string, unitId: string, name: string }} o
 */
export function unitVideoPanel({ seriesId, unitId, name }) {
  const box = h('section', { class: 'img-panel vid-panel' });

  async function render() {
    const doc = await getDoc(VIDEOS_PATH);
    const all = (doc.videos || []).filter((v) => isUnitOf(v, unitId));
    // 이 로봇의 영상 영역이 홈페이지에 보이는지 (개별·구성·지원 메카는 자동으로 숨김)
    let shown = true;
    try {
      const sd = await getDoc(seriesPath(seriesId));
      const L = buildLineage((sd.units || []).map((x) => ({ ...x, series: seriesId })));
      const me = L.byId.get(unitId);
      if (me) shown = me.showVideos === false ? false : L.showVideos(me) || all.some((v) => v.rights === 'user_designated');
    } catch { /* 문서를 못 읽으면 안내만 생략 */ }
    const mine = all.filter((v) => SCENE.has(v.kind));
    const toys = all.filter((v) => v.kind === 'toy');

    const urlIn = h('input', { type: 'url', inputmode: 'url', class: 'input', placeholder: 'YouTube 주소를 붙여 넣으세요', 'aria-label': `${name} 영상 YouTube 주소` });
    const addBtn = h('button', { type: 'button', class: 'btn btn-primary' }, '▶ 영상 추가');
    const bulkBtn = h('button', { type: 'button', class: 'btn' }, '여러 로봇에 한 번에 등록');

    const item = (v, i) => {
      const up = h('button', { type: 'button', class: 'btn btn-sm', 'aria-label': '앞으로', disabled: i === 0 }, '▲');
      const down = h('button', { type: 'button', class: 'btn btn-sm', 'aria-label': '뒤로', disabled: i === mine.length - 1 }, '▼');
      const edit = h('button', { type: 'button', class: 'btn btn-sm' }, '정보 고치기');
      const del = h('button', { type: 'button', class: 'btn btn-sm btn-danger-ghost' }, '삭제');
      const multi = h('button', { type: 'button', class: 'btn btn-sm' }, '여러 로봇에 연결');
      multi.addEventListener('click', () => busy(multi, () => linkMore(v)));
      up.addEventListener('click', () => busy(up, () => move(v, -1)));
      down.addEventListener('click', () => busy(down, () => move(v, 1)));
      edit.addEventListener('click', () => busy(edit, () => editVideo(v)));
      del.addEventListener('click', () => busy(del, () => removeVideo(v)));
      return h('li', { class: 'vid-item' },
        h('a', { class: 'yt-preview vid-thumb', href: watchUrl(v.id), target: '_blank', rel: 'noopener noreferrer', title: 'YouTube 새 탭에서 보기' },
          h('img', { src: thumbUrl(v.id), alt: '', loading: 'lazy' }), h('span', { class: 'yt-play', 'aria-hidden': 'true' }, '▶')),
        h('div', { class: 'vid-info' },
          h('strong', {}, v.title || v.id),
          h('span', { class: 'small muted' }, [videoTypeLabel(v), v.channel, dubLabel(v), v.rights === 'user_designated' ? '사용자 지정(보호)' : '', v.rights === 'unofficial' || v.rights === 'user_designated' ? '권리 확인 안 됨' : RIGHTS[v.rights], fmtStart(v.start) ? `${fmtStart(v.start)}부터` : '', v.primary ? '대표' : '', v.hidden ? '홈페이지에 숨김' : '', v.available === 'gone' ? '재생 불가' : ''].filter(Boolean).join(' · ')),
          tKo(v.note) ? h('span', { class: 'small muted' }, tKo(v.note)) : null,
          h('div', { class: 'btn-row' }, up, down, edit, multi, del)));
    };

    put(box,
      h('div', { class: 'vid-head' },
        h('h3', {}, '로봇 영상 (변형·합체·필살기·변신·첫 등장)'),
        h('p', { class: 'small muted' }, '원작 애니메이션의 변형·합체·무기·필살기 장면을 모은 YouTube 영상입니다. 홈페이지에서 누르면 YouTube 새 탭으로 열립니다. 추가·수정은 바로 저장되며 「홈페이지에 게시」를 눌러야 방문자에게 보입니다.'),
        shown ? null : h('div', { class: 'warn-box' }, h('strong', {}, '지금은 홈페이지에 영상 영역이 보이지 않습니다'), h('p', {}, '개별 로봇·합체 구성 메카·지원 메카는 영상 영역을 자동으로 숨깁니다. 보여 주려면 위쪽 「분류·합체 계열」의 「영상 영역」을 「항상 보이기」로 바꾸고 저장하세요.')),
        h('div', { class: 'row' }, urlIn, addBtn, bulkBtn),
        h('p', { class: 'fld-hint' }, '한 영상에 여러 합체 형태가 나오면 「여러 로봇에 한 번에 등록」으로 로봇을 모두 고르고 로봇마다 시작 시각을 적을 수 있습니다.')),
      mine.length ? h('ol', { class: 'vid-list' }, mine.map(item)) : h('p', { class: 'muted' }, '등록된 영상이 없습니다. 홈페이지에는 「영상 미등록」으로 표시됩니다.'),
      toys.length ? h('div', { class: 'warn-box' },
        h('strong', {}, `완구 영상 ${toys.length}편이 연결돼 있습니다`),
        h('p', {}, '새 기준에서는 완구 영상을 홈페이지에 보여 주지 않습니다. 아래 버튼을 누르면 영상 기록(삭제 기록)으로 옮겨 내용은 보존합니다.'),
        (() => { const b = h('button', { type: 'button', class: 'btn btn-sm' }, '완구 영상을 기록으로 옮기기'); b.addEventListener('click', () => busy(b, archiveToys)); return b; })()) : null);

    const run = () => busy(addBtn, () => addVideo(urlIn.value));
    addBtn.addEventListener('click', run);
    bulkBtn.addEventListener('click', () => busy(bulkBtn, () => addBulk(urlIn.value)));
    urlIn.addEventListener('keydown', (e) => e.key === 'Enter' && (e.preventDefault(), run()));
  }

  /** 문서를 새로 읽어 바꾼 뒤 저장 */
  async function update(fn, note) {
    const d = await getDoc(VIDEOS_PATH, { fresh: true });
    d.videos ||= [];
    if (fn(d) === false) return;
    await saveDoc(VIDEOS_PATH, d, { note });
  }
  const find = (d, v) => d.videos.find((x) => x.id === v.id && isUnitOf(x, unitId) && x.kind === v.kind);

  async function addVideo(input) {
    const p = parseYouTube(input);
    if (!p) throw userError('YouTube 주소를 확인해 주세요. 영상 주소에서 영상 번호를 찾지 못했습니다.');
    const cur = await getDoc(VIDEOS_PATH);
    if ((cur.videos || []).some((x) => x.id === p.id && isUnitOf(x, unitId) && x.kind !== 'toy')) throw userError('이 로봇에 이미 등록된 영상입니다.');
    const info = await oembed(p.id);
    if (info.ok === false) throw userError('YouTube에서 이 영상을 찾지 못했습니다. 삭제·비공개되었거나 재생할 수 없는 영상은 등록하지 않습니다.');
    const base = { id: p.id, title: info.title || '', channel: info.channel, lang: 'ko', rights: 'unofficial' };
    const f = await videoDialog(base, { title: `${name} 영상 추가`, name, isNew: true });
    if (!f) return;
    const v = { id: p.id, series: seriesId, target: { type: 'unit', unit: unitId }, kind: UNIT_KIND };
    applyForm(v, f);
    v.verifiedAt = today();
    if (info.ok) { v.available = 'ok'; v.availableCheckedAt = today(); }
    await update((d) => { d.videos.push(v); }, `로봇 영상 추가: ${name}`);
    toast(info.ok ? '영상을 저장했습니다. 「홈페이지에 게시」를 누르면 방문자에게 보입니다.' : '저장했습니다. YouTube 연결이 안 돼 재생 여부는 확인하지 못했습니다.');
    await render();
  }

  /** 주소로 여러 로봇에 한 번에 등록 */
  async function addBulk(input) {
    const p = parseYouTube(input);
    if (!p) throw userError('YouTube 주소를 확인해 주세요. 영상 주소에서 영상 번호를 찾지 못했습니다.');
    const info = await oembed(p.id);
    if (info.ok === false) throw userError('YouTube에서 이 영상을 찾지 못했습니다. 삭제·비공개되었거나 재생할 수 없는 영상은 등록하지 않습니다.');
    const cur = await getDoc(VIDEOS_PATH);
    const linked = (cur.videos || []).filter((x) => x.id === p.id && x.target?.type === 'unit' && x.kind !== 'toy').map((x) => x.target.unit);
    const picks = await bulkLinkDialog({ seriesId, video: { id: p.id, title: info.title }, linked, preselect: [unitId] });
    if (!picks) return;
    let n = 0;
    await update((d) => { n = addToUnits(d, seriesId, { id: p.id, title: info.title || p.id, channel: info.channel, available: info.ok ? 'ok' : undefined, ...(picks.opts || {}) }, picks); }, '로봇 영상 일괄 등록: ' + picks.length + '기');
    toast(n + '개 로봇에 연결했습니다. 「홈페이지에 게시」를 누르면 방문자에게 보입니다.');
    await render();
  }

  /** 이미 등록된 영상을 다른 로봇에도 연결 */
  async function linkMore(v) {
    const cur = await getDoc(VIDEOS_PATH);
    const linked = (cur.videos || []).filter((x) => x.id === v.id && x.target?.type === 'unit' && x.kind !== 'toy').map((x) => x.target.unit);
    const picks = await bulkLinkDialog({ seriesId, video: v, linked, needChecks: false });
    if (!picks) return;
    let n = 0;
    await update((d) => { n = addToUnits(d, seriesId, v, picks); }, '로봇 영상 연결: ' + picks.length + '기');
    toast(n + '개 로봇에 더 연결했습니다.');
    await render();
  }

  async function editVideo(v) {
    const f = await videoDialog(v, { title: `${name} 영상 정보`, name, isNew: false });
    if (!f) return;
    await update((d) => { const x = find(d, v); if (!x) throw userError('영상을 찾지 못했습니다. 화면을 새로 고쳐 주세요.'); applyForm(x, f); }, `로봇 영상 수정: ${name}`);
    toast('저장했습니다.');
    await render();
  }

  async function move(v, dir) {
    await update((d) => {
      const list = d.videos.filter((x) => isUnitOf(x, unitId) && SCENE.has(x.kind));
      const i = list.findIndex((x) => x.id === v.id && x.kind === v.kind);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= list.length) return false;
      // 이 로봇의 영상끼리만 자리를 바꿉니다(다른 영상의 위치는 그대로)
      const a = d.videos.indexOf(list[i]);
      const b = d.videos.indexOf(list[j]);
      [d.videos[a], d.videos[b]] = [d.videos[b], d.videos[a]];
    }, `로봇 영상 순서: ${name}`);
    await render();
  }

  async function removeVideo(v) {
    // 사용자가 직접 지정한 영상은 로봇 이름을 입력해야 지워집니다.
    const designated = v.rights === 'user_designated';
    if (!(await ask(`「${v.title || v.id}」 영상을 ${name}에서 뺄까요?${designated ? ' 사용자가 직접 지정한 영상입니다.' : ''} 지운 내용은 「고급 설정 → 변경 이력」에서 되살릴 수 있습니다.`, { ok: '삭제', danger: true, ...(designated ? { requireText: name } : {}) }))) return;
    const reason = await ask('지우는 이유를 적어 주세요. (영상 기록에 남습니다)', { prompt: true, placeholder: '예: 다른 로봇 영상이었음', ok: '기록하고 삭제' });
    await update((d) => {
      const x = find(d, v);
      if (!x) return false;
      d.videos = d.videos.filter((y) => y !== x);
      (d.removed ||= []).push({ id: x.id, date: today(), series: x.series, title: x.title, unit: unitId, reason: { ko: reason || '관리자 페이지에서 삭제' }, entry: x });
    }, `로봇 영상 삭제: ${name}`);
    toast('삭제했습니다. 게시하면 홈페이지에서도 빠집니다.');
    await render();
  }

  async function archiveToys() {
    await update((d) => {
      const toys = d.videos.filter((x) => isUnitOf(x, unitId) && x.kind === 'toy');
      if (!toys.length) return false;
      d.videos = d.videos.filter((x) => !toys.includes(x));
      for (const x of toys) (d.removed ||= []).push({ id: x.id, date: today(), series: x.series, title: x.title, unit: unitId, reason: { ko: '로봇 영상 기준 변경(원작 애니메이션 장면만): 완구 영상 제외' }, entry: x });
    }, `완구 영상 기록으로 옮김: ${name}`);
    toast('완구 영상을 기록으로 옮겼습니다.');
    await render();
  }

  render().catch((e) => put(box, h('p', { class: 'notice' }, `영상 정보를 읽지 못했습니다: ${e.message}`)));
  return box;
}

/**
 * 영상 등록부 합치기 (고급 설정): Supabase 임시 저장본을 덮어쓰지 않고 새 기준에 맞춥니다.
 * - 로봇에 연결된 완구 영상 → removed(원래 항목은 entry 에 보존) · 예전 로봇 영상 분류 → anime
 * - 저장소(정적 JSON)에만 있는 로봇 영상(anime)을 추가. 관리자가 지운 영상은 다시 넣지 않습니다.
 * - 다른 영상·주제가 영상과 각 항목의 키 순서는 그대로 둡니다.
 * @returns {{ toys: number, legacy: number, added: number }}
 */
export function mergeVideoRegistry(draft, stat) {
  const removed = (draft.removed ||= []);
  const out = [];
  let toys = 0, legacy = 0, added = 0;
  for (const v of draft.videos || []) {
    if (v?.target?.type === 'unit' && v.kind === 'toy') {
      removed.push({ id: v.id, date: today(), series: v.series, title: v.title, unit: v.target.unit, reason: { ko: '로봇 영상 기준 변경(원작 애니메이션 장면만 등록): 완구 영상 제외. 원래 항목은 entry 에 그대로 보존' }, entry: v });
      toys++;
      continue;
    }
    if (v?.target?.type === 'unit' && LEGACY_KIND[v.kind]) { v.kind = UNIT_KIND; legacy++; }
    out.push(v);
  }
  const key = (v) => `${v.id}~${v.target?.unit || ''}`;
  const has = new Set(out.filter((v) => v?.target?.type === 'unit').map(key));
  const gone = new Set(removed.filter((r) => r.unit && r.entry?.kind !== 'toy').map((r) => `${r.id}~${r.unit}`));
  for (const v of stat.videos || []) {
    if (v?.target?.type !== 'unit' || v.kind !== UNIT_KIND || has.has(key(v)) || gone.has(key(v))) continue;
    out.push(JSON.parse(JSON.stringify(v)));
    has.add(key(v));
    added++;
  }
  draft.videos = out;
  return { toys, legacy, added };
}
