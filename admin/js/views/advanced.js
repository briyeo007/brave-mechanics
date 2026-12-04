// 고급 설정 (개발자용): 데이터 이전·검증, 백업 내려받기, 변경 이력·되살리기
// 데이터 이전: 정적 JSON(data/…) → Supabase
// - data/manifest.json 의 모든 파일을 빠짐없이 옮기고, 옮긴 뒤 내용이 똑같은지 하나하나 비교합니다.
// - 이미 Supabase에 있는 문서는 기본으로 건너뜁니다. 「다시 가져오기」로 덮어써도 이전 내용은 변경 이력에 남습니다.
// - 반대로 Supabase 내용을 JSON 백업 파일로 내려받아 저장소의 data/ 에 되돌려 쓸 수 있습니다(tools/apply-backup.mjs).
import { h, toast, busy, ask, fmtTime, add } from '../kit.js';
import { staticManifest, staticJSON, statusMap, getDoc, saveDoc, publish, listDrafts } from '../store.js';
import { mergeVideoRegistry, VIDEOS_PATH } from '../unitvideos.js';
import { mergeSeriesDoc, mergeSources, mergeVideoStarts, mergeKbsVideos, mergeUserNames, mergeUserVideos, userNamePairs } from '../merge-lineage.js';
import { cleanDoc } from '../anime-only.js';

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
    const ok = await ask('Supabase의 영상 등록부를 새 기준(로봇 영상 = 변형·합체 및 필살기)에 맞춥니다. 사이트에서 쓰지 않는 영상 종류는 빼고, 저장소에만 있는 로봇 영상을 추가합니다. 주제가 영상과 관리자가 고친 내용은 그대로 둡니다. 계속할까요?', { ok: '합치기' });
    if (!ok) return;
    const draft = await getDoc(VIDEOS_PATH, { fresh: true });
    const r = mergeVideoRegistry(draft, await staticJSON(VIDEOS_PATH));
    if (!r.dropped && !r.legacy && !r.added) return say('바꿀 것이 없습니다. 이미 새 기준입니다.', 'ok');
    await saveDoc(VIDEOS_PATH, draft, { action: 'migrate', note: `로봇 영상 기준 변경: 뺌 ${r.dropped} · 분류 통합 ${r.legacy} · 추가 ${r.added}` });
    say(`쓰지 않는 영상 종류 뺌 ${r.dropped} · 예전 분류 통합 ${r.legacy} · 로봇 영상 추가 ${r.added}`, 'ok');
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

  // 로봇 영상 지정 채널(KBS·MBC판) 교체 합치기 (2026-12-02)
  const btnKbs = h('button', { type: 'button', class: 'btn btn-primary' }, '로봇 영상 KBS·MBC판 교체 합치기');
  btnKbs.addEventListener('click', () => busy(btnKbs, async () => {
    log.replaceChildren();
    if (!status.get(VIDEOS_PATH)?.draft) return say('Supabase에 영상 등록부가 아직 없습니다. 「아직 없는 문서 모두 가져오기」를 누르면 새 영상 목록이 그대로 들어갑니다.', 'warn');
    const ok = await ask('로봇 「변형·합체 및 필살기 영상」을 지정 채널(GD-GX)의 KBS·MBC판 영상으로 바꿉니다. 바뀌는 예전 영상은 삭제 기록(removed)에 원래 내용째 남고, 바꾸기 전 문서는 변경 이력에도 남습니다. 주제가 영상과 관리자가 따로 넣은 영상은 그대로 둡니다. 계속할까요?', { ok: '교체 합치기' });
    if (!ok) return;
    const d = await getDoc(VIDEOS_PATH, { fresh: true });
    const r = mergeKbsVideos(d, await staticJSON(VIDEOS_PATH));
    if (!r.removed && !r.added) return say('바꿀 것이 없습니다. 이미 교체되어 있습니다.', 'ok');
    await saveDoc(VIDEOS_PATH, d, { action: 'migrate', note: '로봇 영상 KBS·MBC판 교체: 예전 ' + r.removed + '건 기록으로 · 새로 ' + r.added + '건' });
    say('예전 로봇 영상 ' + r.removed + '건을 기록으로 옮기고, KBS·MBC판 ' + r.added + '건을 연결했습니다.', 'ok');
    if (publishAfter.checked) { await publish([VIDEOS_PATH]); say('게시했습니다.'); } else say('「홈페이지에 게시」를 누르면 방문자에게 보입니다.');
    status = await statusMap();
    renderTable();
  }));

  // 로봇 분류·합체 계보 합치기 (2026-12-02): 작품 상세·출처·영상 등록부를 덮어쓰지 않고 새 내용만 더합니다.
  const btnMergeLineage = h('button', { type: 'button', class: 'btn' }, '로봇 분류·합체 계보 합치기 (덮어쓰지 않음)');
  btnMergeLineage.addEventListener('click', () => busy(btnMergeLineage, async () => {
    log.replaceChildren();
    const ok = await ask('저장소에 새로 들어온 로봇·합체 형태, 로봇 유형, 바로잡은 합체 관계, 새 출처, 영상 시작 시각을 Supabase 임시 저장본에 더합니다. 관리자가 고친 내용은 바꾸지 않고, 바꾸기 전 내용은 변경 이력에 남습니다. 계속할까요?', { ok: '합치기' });
    if (!ok) return;
    const changed = [];
    for (const f of manifest.filter((x) => /^data\/series\/[a-z0-9-]+\.json$/.test(x.path))) {
      if (!status.get(f.path)?.draft) { say(`건너뜀 ${f.path} (Supabase에 아직 없음 → 「아직 없는 문서 모두 가져오기」만 하면 됩니다)`); continue; }
      const d = await getDoc(f.path, { fresh: true });
      const r = mergeSeriesDoc(d, await staticJSON(f.path));
      if (!r.added && !r.filled && !r.relinked) { say(`변경 없음 ${f.path}`); continue; }
      await saveDoc(f.path, d, { action: 'migrate', note: `로봇 분류·계보 합치기: 새 로봇 ${r.added} · 채움 ${r.filled} · 관계 수정 ${r.relinked}` });
      changed.push(f.path);
      say(`${f.path}: 새 로봇 ${r.added} · 비어 있던 값 채움 ${r.filled} · 합체 관계 바로잡음 ${r.relinked}`, 'ok');
    }
    for (const [path, fn, label] of [['data/sources.json', mergeSources, '출처'], [VIDEOS_PATH, (d, st) => { const a = mergeVideoRegistry(d, st); const b = mergeVideoStarts(d, st); return { added: a.added + a.dropped + a.legacy, filled: b.filled }; }, '영상']]) {
      if (!status.get(path)?.draft) continue;
      const d = await getDoc(path, { fresh: true });
      const r = fn(d, await staticJSON(path));
      if (!r.added && !r.filled) continue;
      await saveDoc(path, d, { action: 'migrate', note: `로봇 분류·계보 합치기(${label}): 추가 ${r.added || 0} · 채움 ${r.filled || 0}` });
      changed.push(path);
      say(`${label}: 추가 ${r.added || 0} · 채움 ${r.filled || 0}`, 'ok');
    }
    if (publishAfter.checked && changed.length) { await publish(changed); say(`게시 ${changed.length}개`); }
    else if (changed.length) say('「홈페이지에 게시」를 누르면 방문자에게 보입니다.');
    status = await statusMap();
    renderTable();
  }));

  // 사용자 지정 명칭·영상 합치기 (2026-12-02): 썬더 자이언트(강룡신) 명칭, 썬더 바이킹 계열·빅 볼포그 지정 영상
  const btnUser = h('button', { type: 'button', class: 'btn btn-primary' }, '사용자 지정 명칭·영상 합치기');
  btnUser.addEventListener('click', () => busy(btnUser, async () => {
    log.replaceChildren();
    const ok = await ask('사용자가 직접 지정한 로봇 이름(예: 썬더 자이언트)과 지정 영상을 Supabase 임시 저장본에 더합니다. 다른 내용은 바꾸지 않고, 바꾸기 전 내용은 변경 이력에 남습니다. 계속할까요?', { ok: '합치기' });
    if (!ok) return;
    const changed = [];
    const seriesFiles = manifest.filter((x) => /^data\/series\/[a-z0-9-]+\.json$/.test(x.path));
    const statics = new Map();
    for (const f of seriesFiles) statics.set(f.path, await staticJSON(f.path));
    // 다른 작품 문장 속 이름도 바꾸도록 모든 작품의 [옛 이름, 사용자 지정 이름]을 모읍니다.
    const allPairs = [...statics.values()].flatMap(userNamePairs);
    for (const f of seriesFiles) {
      const sv = statics.get(f.path);
      if (!status.get(f.path)?.draft) {
        if ((sv.units || []).some((u) => u.nameUser || typeof u.showVideos === 'boolean')) say(`건너뜀 ${f.path} (Supabase에 아직 없음 → 「아직 없는 문서 모두 가져오기」만 하면 됩니다)`);
        continue;
      }
      const d = await getDoc(f.path, { fresh: true });
      const n = mergeUserNames(d, sv, allPairs);
      if (n) { await saveDoc(f.path, d, { action: 'migrate', note: '사용자 지정 명칭 ' + n + '건' }); changed.push(f.path); say(`${f.path}: 이름 ${n}건`, 'ok'); }
    }
    if (status.get(VIDEOS_PATH)?.draft) {
      const d = await getDoc(VIDEOS_PATH, { fresh: true });
      const r = mergeUserVideos(d, await staticJSON(VIDEOS_PATH));
      if (r.added || r.removed || r.upgraded) { await saveDoc(VIDEOS_PATH, d, { action: 'migrate', note: `사용자 지정 영상: 추가 ${r.added} · 정리 ${r.removed} · 보완 ${r.upgraded}` }); changed.push(VIDEOS_PATH); say(`영상 등록부: 지정 영상 추가 ${r.added}건 · 잘못된 연결 정리 ${r.removed}건(삭제 기록에 보존) · 승격·보완 ${r.upgraded}건`, 'ok'); }
    } else say('Supabase에 영상 등록부가 아직 없습니다. 「아직 없는 문서 모두 가져오기」를 누르면 지정 영상이 그대로 들어갑니다.', 'warn');
    if (!changed.length) return say('바꿀 것이 없습니다. 이미 반영되어 있습니다.', 'ok');
    if (publishAfter.checked) { await publish(changed); say('게시했습니다.'); } else say('「홈페이지에 게시」를 누르면 방문자에게 보입니다.');
    status = await statusMap();
    renderTable();
  }));

  // 원작 애니메이션 전용 정리 (2026-12-04): Supabase 임시 저장본의 원작 외 항목·문구를 저장소와 같은 규칙으로 정리
  const btnAnime = h('button', { type: 'button', class: 'btn btn-primary' }, '원작 애니메이션 전용 정리');
  btnAnime.addEventListener('click', () => busy(btnAnime, async () => {
    log.replaceChildren();
    const ok = await ask('Supabase 임시 저장본 전체에서 원작 애니메이션이 아닌 항목(비교 항목·메모·작중에 없는 무기·쓰지 않는 영상 종류)과 그런 문구를 저장소와 같은 규칙으로 정리합니다. 확인 상태·게시 상태와 원작 애니메이션 이미지·영상은 바꾸지 않고, 바꾸기 전 내용은 변경 이력에 남습니다. 계속할까요?', { ok: '정리' });
    if (!ok) return;
    const changed = [];
    for (const f of manifest) {
      if (f.path === 'data/manifest.json' || !status.get(f.path)?.draft) continue;
      const d = await getDoc(f.path, { fresh: true });
      const r = cleanDoc(f.path, d);
      if (!r.removed && !r.text && !r.checking) continue;
      await saveDoc(f.path, d, { action: 'migrate', note: `원작 애니메이션 전용 정리: 삭제 ${r.removed} · 문구 ${r.text} · 「확인 중」 표현 ${r.checking}` });
      changed.push(f.path);
      say(`${f.path}: 삭제 ${r.removed} · 문구 ${r.text} · 「확인 중」 표현 ${r.checking}`, 'ok');
    }
    if (!changed.length) return say('바꿀 것이 없습니다. 이미 정리되어 있습니다.', 'ok');
    if (publishAfter.checked) { await publish(changed); say(`게시 ${changed.length}개`); } else say('「홈페이지에 게시」를 누르면 방문자에게 보입니다.');
    status = await statusMap();
    renderTable();
  }));

  add(view,
    h('section', { class: 'panel stack' },
      h('p', {}, `저장소의 정적 JSON ${manifest.length}개(작품 목록·작품 상세·가이드·주제가·이미지 등록부·영상 등록부·출처)를 Supabase로 옮깁니다. 기존 파일은 지우지 않으며, Supabase가 응답하지 않을 때 홈페이지가 대신 읽는 예비 데이터로 남습니다.`),
      h('label', { class: 'check' }, publishAfter, ' 가져온 뒤 바로 게시 (게시하지 않으면 홈페이지는 계속 정적 JSON을 보여 줍니다 — 내용이 같으므로 어느 쪽이든 화면은 같습니다)'),
      h('div', { class: 'edit-actions' }, btnNew, btnSel, btnVerify, btnBackup),
      h('div', { class: 'warn-box' },
        h('strong', {}, '원작 애니메이션 전용 정리 (2026-12-04)'),
        h('p', {}, '이 도감은 원작 애니메이션 콘텐츠만 다룹니다. Supabase에 문서가 이미 있으면 이 버튼으로 임시 저장본을 저장소와 같게 정리하세요. 여러 번 눌러도 결과가 같습니다.'),
        btnAnime,
        h('strong', {}, '사용자 지정 명칭·영상 (2026-12-02)'),
        h('p', {}, '사용자가 지정한 이름(썬더 자이언트·골디맥)과 지정 영상(가오가이거·FINAL·K캅스·골드런·다그온·다간 31건), 잘못 연결된 영상 정리 14건이 저장소에 들어왔습니다. Supabase에 문서가 이미 있으면 이 버튼을 누르세요. 여러 번 눌러도 결과가 같습니다.'),
        btnUser,
        h('strong', {}, '로봇 영상 KBS·MBC판 교체 (2026-12-02)'),
        h('p', {}, '로봇 영상이 지정 채널(GD-GX)의 KBS·MBC판 장면 모음 27편(로봇 48건 연결)으로 바뀌었습니다. 아래 두 버튼을 위에서부터 차례로 누른 뒤 게시하세요.'),
        btnKbs,
        h('strong', {}, '로봇 분류·합체 계보 개선 (2026-12-02)'),
        h('p', {}, '로봇 유형(개별·합체·무장 합체·전신무장·최종 합체 등), 새로 찾은 로봇·합체 형태 34기, 바로잡은 합체 관계, 영상 시작 시각이 저장소에 들어왔습니다. Supabase에 문서가 이미 있으면 아래 버튼으로 합치세요.'),
        btnMergeLineage,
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
