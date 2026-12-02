// 고급 설정 (개발자용): 데이터 이전·검증, 백업 내려받기, 변경 이력·되살리기
// 데이터 이전: 정적 JSON(data/…) → Supabase
// - data/manifest.json 의 모든 파일을 빠짐없이 옮기고, 옮긴 뒤 내용이 똑같은지 하나하나 비교합니다.
// - 이미 Supabase에 있는 문서는 기본으로 건너뜁니다. 「다시 가져오기」로 덮어써도 이전 내용은 변경 이력에 남습니다.
// - 반대로 Supabase 내용을 JSON 백업 파일로 내려받아 저장소의 data/ 에 되돌려 쓸 수 있습니다(tools/apply-backup.mjs).
import { h, toast, busy, ask, fmtTime, add } from '../kit.js';
import { staticManifest, staticJSON, statusMap, getDoc, saveDoc, publish, listDrafts } from '../store.js';
import { mergeVideoRegistry, VIDEOS_PATH } from '../unitvideos.js';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function counts(docs) {
  let units = 0, chars = 0, guides = 0, images = 0, themes = 0;
  for (const [p, d] of docs) {
    if (!d) continue;
    if (p.startsWith('data/series/')) { units += d.units?.length || 0; chars += d.characters?.length || 0; }
    if (p.startsWith('data/guides/')) guides++;
    if (p.startsWith('data/images/')) images += d.images?.length || 0;
    if (p.startsWith('data/themes/')) themes += (d.original?.themes?.length || 0) + (d.korean?.versions || []).reduce((n, v) => n + (v.themes?.length || 0), 0);
  }
  const g = (p) => docs.get(p);
  return { 작품: g('data/series.json')?.series?.length || 0, 로봇: units, 인물: chars, 가이드: guides, 주제가: themes, 이미지: images, 영상: g('data/videos.json')?.videos?.length || 0, 출처: g('data/sources.json')?.sources?.length || 0 };
}

async function migrateSection(view) {
  const manifest = await staticManifest();
  if (!manifest.length) {
    add(view, h('p', { class: 'notice' }, 'data/manifest.json을 읽지 못했습니다. 저장소에서 node tools/build-manifest.mjs 를 실행해 만든 뒤 올려 주세요.'));
    return;
  }
  let status = await statusMap();
  const log = h('ol', { class: 'log mono small' });
  const tableBody = h('tbody');
  const publishAfter = h('input', { type: 'checkbox', id: 'pub-after' });
  const checks = new Map();

  const rowState = (f) => {
    const st = status.get(f.path);
    if (!st?.draft) return ['없음', 'chip-muted'];
    if (st.dirty) return ['미게시 변경', 'chip-warn'];
    return ['게시됨', 'chip-ok'];
  };
  const renderTable = () => {
    tableBody.replaceChildren(...manifest.map((f) => {
      const cb = checks.get(f.path) || h('input', { type: 'checkbox', 'aria-label': f.path });
      checks.set(f.path, cb);
      const [label, cls] = rowState(f);
      return h('tr', {}, h('td', {}, cb), h('td', { class: 'mono' }, f.path), h('td', {}, f.kind), h('td', { class: 'num' }, `${(f.bytes / 1024).toFixed(1)}KB`), h('td', {}, h('span', { class: `chip ${cls}` }, label)), h('td', {}, fmtTime(status.get(f.path)?.draft?.updated_at)));
    }));
  };
  const say = (msg, cls = '') => log.append(h('li', { class: cls }, msg));

  async function importPaths(paths, { overwrite }) {
    log.replaceChildren();
    let done = 0, skipped = 0;
    for (const p of paths) {
      const has = !!status.get(p)?.draft;
      if (has && !overwrite) { skipped++; continue; }
      const content = await staticJSON(p);
      if (has) await getDoc(p, { fresh: true }); // 충돌 검사용 최신 시각
      await saveDoc(p, content, { action: 'import', note: has ? '정적 JSON으로 다시 가져오기' : '정적 JSON에서 이전', force: true });
      done++;
      say(`가져옴 ${p}`);
    }
    if (publishAfter.checked && paths.length) {
      await publish(paths);
      say(`게시 ${paths.length}개`);
    }
    status = await statusMap();
    renderTable();
    say(`완료: 가져옴 ${done} · 건너뜀(이미 있음) ${skipped}`, 'ok');
    await verify();
  }

  async function verify() {
    say('검증: 정적 JSON과 Supabase 임시 저장본을 비교합니다…');
    const drafts = new Set((await listDrafts()).map((d) => d.path));
    const st = new Map(), db = new Map();
    let match = 0;
    const diff = [], missing = [];
    for (const f of manifest) {
      const s = await staticJSON(f.path);
      st.set(f.path, s);
      if (!drafts.has(f.path)) { missing.push(f.path); continue; }
      const d = await getDoc(f.path, { fresh: true });
      db.set(f.path, d);
      if (same(s, d)) match++;
      else diff.push(f.path);
    }
    const cs = counts(st), cd = counts(db);
    say(`일치 ${match} · 수정됨(관리자 편집 등) ${diff.length} · 미이전 ${missing.length} / 전체 ${manifest.length}`, missing.length ? 'warn' : 'ok');
    for (const p of diff) say(`내용 다름: ${p} (관리자 페이지에서 수정했다면 정상)`, 'warn');
    for (const p of missing) say(`미이전: ${p}`, 'warn');
    say(`항목 수 (정적 → Supabase): ${Object.keys(cs).map((k) => `${k} ${cs[k]}→${cd[k]}`).join(' · ')}`);
    const lost = Object.keys(cs).filter((k) => cd[k] < cs[k] && !missing.length);
    if (lost.length) say(`주의: Supabase 쪽 항목 수가 더 적습니다(${lost.join(', ')}). 관리자 페이지에서 삭제한 것이 아니면 다시 가져오세요.`, 'warn');
  }

  async function backup() {
    const all = await listDrafts();
    const out = { exported: new Date().toISOString(), docs: {} };
    for (const d of all) out.docs[d.path] = await getDoc(d.path, { fresh: true });
    const blob = new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `brave-mechanics-backup-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    toast(`${all.length}개 문서를 내려받았습니다.`);
  }

  const btnNew = h('button', { type: 'button', class: 'btn btn-primary' }, '아직 없는 문서 모두 가져오기');
  const btnSel = h('button', { type: 'button', class: 'btn' }, '선택 문서 다시 가져오기 (덮어쓰기)');
  const btnVerify = h('button', { type: 'button', class: 'btn btn-ghost' }, '검증만 하기');
  const btnBackup = h('button', { type: 'button', class: 'btn btn-ghost' }, 'Supabase 내용 백업(JSON) 내려받기');
  const btnMergeVideos = h('button', { type: 'button', class: 'btn' }, '영상 등록부 합치기 (덮어쓰지 않음)');
  btnMergeVideos.addEventListener('click', () => busy(btnMergeVideos, async () => {
    log.replaceChildren();
    if (!status.get(VIDEOS_PATH)?.draft) return say('Supabase에 영상 등록부가 아직 없습니다. 「아직 없는 문서 모두 가져오기」를 먼저 눌러 주세요(그것만으로 새 기준이 적용됩니다).', 'warn');
    const ok = await ask('Supabase의 영상 등록부를 새 기준(로봇 영상 = 변형·합체 및 필살기)에 맞춥니다. 로봇의 완구 영상은 삭제 기록으로 옮기고, 저장소에만 있는 로봇 영상을 추가합니다. 주제가 영상과 관리자가 고친 내용은 그대로 둡니다. 계속할까요?', { ok: '합치기' });
    if (!ok) return;
    const draft = await getDoc(VIDEOS_PATH, { fresh: true });
    const r = mergeVideoRegistry(draft, await staticJSON(VIDEOS_PATH));
    if (!r.toys && !r.legacy && !r.added) return say('바꿀 것이 없습니다. 이미 새 기준입니다.', 'ok');
    await saveDoc(VIDEOS_PATH, draft, { action: 'migrate', note: `로봇 영상 기준 변경: 완구 → 기록 ${r.toys} · 분류 통합 ${r.legacy} · 추가 ${r.added}` });
    say(`완구 영상 기록으로 이동 ${r.toys} · 예전 분류 통합 ${r.legacy} · 로봇 영상 추가 ${r.added}`, 'ok');
    if (publishAfter.checked) { await publish([VIDEOS_PATH]); say('게시했습니다.'); } else say('「홈페이지에 게시」를 누르면 방문자에게 보입니다.');
    status = await statusMap();
    renderTable();
  }));
  btnNew.addEventListener('click', () => busy(btnNew, () => importPaths(manifest.map((f) => f.path), { overwrite: false })));
  btnSel.addEventListener('click', () => busy(btnSel, async () => {
    const paths = [...checks].filter(([, c]) => c.checked).map(([p]) => p);
    if (!paths.length) return toast('다시 가져올 문서를 표에서 고르세요.', 'error');
    const ok = await ask(`${paths.length}개 문서의 임시 저장본을 저장소의 정적 JSON으로 덮어씁니다. 관리자 페이지에서 고친 내용은 변경 이력에서만 되살릴 수 있습니다. 계속할까요?`, { ok: '덮어쓰기', danger: true });
    if (ok) await importPaths(paths, { overwrite: true });
  }));
  btnVerify.addEventListener('click', () => busy(btnVerify, async () => { log.replaceChildren(); await verify(); }));
  btnBackup.addEventListener('click', () => busy(btnBackup, backup));

  add(view, 
    h('section', { class: 'panel stack' },
      h('p', {}, `저장소의 정적 JSON ${manifest.length}개(작품 목록·작품 상세·가이드·주제가·이미지 등록부·영상 등록부·출처)를 Supabase로 옮깁니다. 기존 파일은 지우지 않으며, Supabase가 응답하지 않을 때 홈페이지가 대신 읽는 예비 데이터로 남습니다.`),
      h('label', { class: 'check' }, publishAfter, ' 가져온 뒤 바로 게시 (게시하지 않으면 홈페이지는 계속 정적 JSON을 보여 줍니다 — 내용이 같으므로 어느 쪽이든 화면은 같습니다)'),
      h('div', { class: 'edit-actions' }, btnNew, btnSel, btnVerify, btnBackup),
      h('div', { class: 'warn-box' },
        h('strong', {}, '로봇 영상 기준 변경 (2026-12-02)'),
        h('p', {}, '로봇 페이지의 영상이 「변형·합체 및 필살기 영상」 하나로 바뀌었습니다. Supabase에 영상 등록부가 이미 있으면 아래 버튼으로 새 기준에 맞추세요. 덮어쓰지 않으므로 관리자 페이지에서 고친 내용이 보존됩니다. 바꾸기 전 내용은 변경 이력에 남습니다.'),
        btnMergeVideos),
      h('p', { class: 'muted small' }, '백업 파일은 저장소에서 node tools/apply-backup.mjs <백업파일> 로 data/ 폴더에 되돌려 쓸 수 있습니다(정적 예비 데이터 갱신용).'),
      log),
    h('table', { class: 'adm-table' }, h('thead', {}, h('tr', {}, h('th', {}, '선택'), h('th', {}, '문서'), h('th', {}, '종류'), h('th', {}, '크기'), h('th', {}, 'Supabase'), h('th', {}, '임시 저장'))), tableBody)
  );
  renderTable();
}

export default async function (view, params, nav) {
  const tab = params.tab || 'migrate';
  const T = { migrate: '데이터 이전·검증', history: '변경 이력·되살리기' };
  add(view, 
    h('div', { class: 'notice' }, '이 메뉴는 개발·관리용입니다. 평소 콘텐츠 관리에는 쓰지 않아도 됩니다.'),
    h('div', { class: 'tabs-bar', role: 'tablist' }, Object.entries(T).map(([k, l]) => h('a', { role: 'tab', class: 'tab-btn', href: `#/advanced?tab=${k}`, 'aria-selected': String(k === tab) }, l))));
  const box = h('div');
  add(view, box);
  if (tab === 'history') {
    const mod = await import('./history.js');
    return mod.default(box, params, nav);
  }
  return migrateSection(box);
}
