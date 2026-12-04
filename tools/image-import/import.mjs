#!/usr/bin/env node
// image-import 분류 도구 — 사용자가 image-import/ 에 넣은 이미지를 작품·로봇·인물별로 정리합니다.
// 이미지 내용 판별은 Claude Code가 이미지를 직접 보고 decisions 파일로 적고, 이 스크립트는 그 결정을
// 검증(도감 ID·형태 ID 확인)하고 파일 이동·이름 변경·중복 검사·원본 보존·게시(WebP 변환 + 등록부 반영)를 합니다.
//
// 사용법 (저장소 루트에서):
//   node tools/image-import/import.mjs init                 폴더 만들기(여러 번 실행해도 안전)
//   node tools/image-import/import.mjs index                도감 목록(_work/도감목록.md) 다시 만들기
//   node tools/image-import/import.mjs scan                 새 이미지 검사: 원본 보존·중복 검사 → _work/pending.json
//   node tools/image-import/import.mjs apply <decisions>    판별 결과 적용: 이름 변경·작품 폴더/확인 요청/제외 폴더로 이동
//   node tools/image-import/import.mjs review               확인 요청 목록(_review/확인요청.md) 다시 만들기
//   node tools/image-import/import.mjs publish [--dry] [--series <id>]
//                                                           게시 조건을 갖춘 이미지만 WebP로 assets/images/ 에 넣고 data/images/<id>.json 에 등록
//   node tools/image-import/import.mjs designate <key…>|--series <id>   사용자가 직접 게시하기로 정한 권리 미확인 이미지 표시(license 는 not_cleared 그대로)
//   node tools/image-import/import.mjs todo                 아직 이미지가 없는 로봇·부위 목록(image-import/수집목록.md)
//   node tools/image-import/import.mjs status               현황
//
// 의존성: sharp (npm install --prefix tools/image-import). 사이트 자체는 빌드 과정이 없습니다.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const IMP = path.join(ROOT, 'image-import');
const DIR = {
  originals: path.join(IMP, '_originals'),
  review: path.join(IMP, '_review'),
  duplicates: path.join(IMP, '_duplicates'),
  rejected: path.join(IMP, '_rejected'),
  work: path.join(IMP, '_work')
};
const CATALOG = path.join(IMP, 'catalog.json');
const PENDING = path.join(DIR.work, 'pending.json');
const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.avif', '.tif', '.tiff', '.jfif']);

// js/core/media.js 와 같은 기준
const ALLOWED_LICENSES = ['self_made', 'licensed', 'permission_granted', 'public_domain', 'cc0', 'cc-by', 'cc-by-sa', 'cc-by-nc', 'cc-by-nc-sa'];
const ANIME_SUBJECTS = ['anime_scene', 'anime_settei', 'official_art'];
// 원작 애니메이션이 아닌 것은 분류하지 않고 제외 폴더(_rejected)로 보냅니다(원작 애니메이션 전용 도감을 지키는 장치)
const REJECT_SUBJECTS = { toy: '완구', figure: '피규어', plamo: '프라모델', fanart: '팬아트', ai: 'AI 생성', game: '게임 화면', unrelated: '관련 없음', other_design: '원작과 다른 디자인' };
const SUBJECT_KO = { anime_scene: '애니메이션 장면', anime_settei: '공식 설정화', official_art: '공식 애니메이션 아트', ...REJECT_SUBJECTS, unknown: '판별 불가' };

const readJSON = (p, fb) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : fb);
const writeJSON = (p, v) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
};
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const today = () => new Date().toISOString().slice(0, 10);
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

async function loadSharp() {
  try {
    return (await import('sharp')).default;
  } catch {
    console.error('sharp가 없습니다. 먼저 실행: npm install --prefix tools/image-import');
    process.exit(1);
  }
}

// ── 작품·도감 데이터 ─────────────────────────────────────────
function loadSeries() {
  const list = readJSON(path.join(ROOT, 'data/series.json')).series.filter((s) => s.dataFile);
  return list
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
    .map((s) => ({ ...s, detail: readJSON(path.join(ROOT, s.dataFile), {}) }));
}
// 화면 표시 이름: nameUser → 대표 방영판 dubNames → name.ko (js/core/data.js applyDub 와 같음)
function displayName(x, detail) {
  const pd = detail?.overview?.primaryDub;
  return x.nameUser?.ko || (pd && x.dubNames?.[pd]?.ko) || x.name?.ko || x.id;
}
function seriesIndex() {
  const idx = new Map();
  for (const s of loadSeries()) {
    const d = s.detail;
    idx.set(s.id, {
      meta: s,
      units: new Map((d.units || []).map((u) => [u.id, u])),
      chars: new Map((d.characters || []).map((c) => [c.id, c])),
      detail: d
    });
  }
  return idx;
}

// ── 이미지 해시 ─────────────────────────────────────────────
// dHash(64비트): 크기·형식·압축이 달라도 같은 그림이면 거의 같은 값 → 유사 중복 검사
async function imageInfo(sharp, file) {
  const buf = fs.readFileSync(file);
  const img = sharp(buf, { animated: false, failOn: 'none' });
  const meta = await img.metadata();
  const raw = await sharp(buf, { failOn: 'none' }).rotate().greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer();
  let bits = 0n;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits = (bits << 1n) | (raw[y * 9 + x] > raw[y * 9 + x + 1] ? 1n : 0n);
  return {
    sha256: sha256(buf),
    dhash: bits.toString(16).padStart(16, '0'),
    width: meta.autoOrient?.width || meta.width,
    height: meta.autoOrient?.height || meta.height,
    format: meta.format,
    bytes: buf.length
  };
}
const hamming = (a, b) => {
  let x = BigInt('0x' + a) ^ BigInt('0x' + b), n = 0;
  while (x) { n += Number(x & 1n); x >>= 1n; }
  return n;
};
const NEAR = 6; // 이 거리 이하면 유사 이미지(같은 장면의 다른 크기·화질일 가능성)

// ── 카탈로그 ────────────────────────────────────────────────
const loadCatalog = () => readJSON(CATALOG, { _comment: 'image-import 분류 기록. 원본 해시(sha256)가 키입니다. 직접 고치지 말고 import.mjs 로 바꿉니다.', items: {} });
const saveCatalog = (c) => writeJSON(CATALOG, c);

function moveFile(from, to) {
  if (path.resolve(from) === path.resolve(to)) return to;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  let dest = to;
  for (let i = 2; fs.existsSync(dest); i++) dest = to.replace(/(\.[^.]+)$/, `~${i}$1`);
  fs.renameSync(from, dest);
  return dest;
}
// 파일 이름 설명(label)은 홈페이지 주소가 되므로 영문 소문자·숫자·하이픈만 씁니다(한국어 설명은 caption).
const asciiLabel = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const safeName = (s) => String(s).normalize('NFC').replace(/[\\/:*?"<>|\s]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');

// ── init ───────────────────────────────────────────────────
function cmdInit() {
  const series = loadSeries();
  for (const d of Object.values(DIR)) fs.mkdirSync(d, { recursive: true });
  for (const s of series) fs.mkdirSync(path.join(IMP, s.id), { recursive: true });
  for (const d of [...Object.values(DIR), ...series.map((s) => path.join(IMP, s.id))]) {
    const keep = path.join(d, '.gitkeep');
    if (!fs.existsSync(keep)) fs.writeFileSync(keep, '');
  }
  const lines = series.map((s) => `| \`${s.id}/\` | ${s.title.ko} | ${s.title.ja} | ${s.year} |`);
  fs.writeFileSync(path.join(IMP, '작품폴더.md'), `# 작품별 폴더\n\n| 폴더 | 작품 | 원제 | 방영 |\n|---|---|---|---|\n${lines.join('\n')}\n`);
  cmdIndex();
  console.log(`폴더 준비 완료: image-import/ (작품 ${series.length}개 + _originals · _review · _duplicates · _rejected · _work)`);
}

// ── index: Claude가 판별할 때 보는 도감 목록 ────────────────────
function cmdIndex() {
  const out = ['# 도감 목록 (이미지 판별용 · 자동 생성)', '', '`node tools/image-import/import.mjs index` 로 다시 만듭니다. 이름은 홈페이지 표시 이름(사용자 지정 → 대표 방영판 → 원작) / 원작 이름 순입니다.', ''];
  for (const s of loadSeries()) {
    const d = s.detail;
    out.push(`## ${s.id} — ${s.title.ko} (${s.title.ja}, ${s.year})`, '', '### 로봇', '');
    for (const u of d.units || []) {
      const nm = displayName(u, d);
      const alt = [u.name?.ko !== nm ? u.name?.ko : null, u.name?.ja, u.name?.en].filter(Boolean).join(' / ');
      const forms = (u.forms || []).map((f) => `form:${f.id}(${f.name?.ko || f.kind || ''})`).join(', ');
      out.push(`- \`${u.id}\` **${nm}**${alt ? ` — ${alt}` : ''} · ${u.side || ''}${(u.types || []).length ? ` · ${u.types.join(',')}` : ''}${forms ? `\n  - 형태: ${forms}` : ''}`);
    }
    out.push('', '### 등장인물', '');
    for (const c of d.characters || []) {
      const nm = displayName(c, d);
      out.push(`- \`${c.id}\` **${nm}** — ${[c.name?.ja, c.name?.en].filter(Boolean).join(' / ')} · ${c.side || ''}`);
    }
    out.push('');
  }
  fs.mkdirSync(DIR.work, { recursive: true });
  fs.writeFileSync(path.join(DIR.work, '도감목록.md'), out.join('\n'));
}

// ── scan ───────────────────────────────────────────────────
async function cmdScan() {
  const sharp = await loadSharp();
  cmdInit();
  const cat = loadCatalog();
  const known = Object.values(cat.items);
  // 이미 게시된 사이트 이미지(assets/images)도 유사 중복 비교 대상
  const published = [];
  const assetRoot = path.join(ROOT, 'assets/images');
  if (fs.existsSync(assetRoot)) {
    for (const sid of fs.readdirSync(assetRoot)) {
      const d = path.join(assetRoot, sid);
      if (!fs.statSync(d).isDirectory()) continue;
      for (const f of fs.readdirSync(d)) {
        if (!IMAGE_EXT.has(path.extname(f).toLowerCase())) continue;
        try { published.push({ path: rel(path.join(d, f)), ...(await imageInfo(sharp, path.join(d, f))) }); } catch {}
      }
    }
  }
  // 새 이미지 = image-import/ 바로 아래(하위 폴더 「_inbox」 포함)에 있는 파일
  const inbox = [IMP, path.join(IMP, '_inbox')].filter(fs.existsSync);
  const files = inbox.flatMap((d) => fs.readdirSync(d).map((f) => path.join(d, f))).filter((f) => fs.statSync(f).isFile() && IMAGE_EXT.has(path.extname(f).toLowerCase()));
  const pending = readJSON(PENDING, { items: [] });
  const pendingKeys = new Set(pending.items.map((p) => p.sha256));
  const batch = [];
  const report = { new: 0, duplicate: 0, similar: 0, failed: [] };
  for (const file of files) {
    let info;
    try { info = await imageInfo(sharp, file); } catch (e) { report.failed.push(`${path.basename(file)}: ${e.message}`); continue; }
    const originalName = path.basename(file).normalize('NFC');
    const key = info.sha256.slice(0, 10);
    // ① 완전히 같은 파일(바이트 동일) → _duplicates
    const same = cat.items[info.sha256] || batch.find((b) => b.sha256 === info.sha256);
    if (same) {
      const dest = moveFile(file, path.join(DIR.duplicates, `${key}__${safeName(originalName)}`));
      const rec = cat.items[info.sha256];
      if (rec) (rec.duplicates ||= []).push({ name: originalName, at: today(), path: rel(dest) });
      report.duplicate++;
      continue;
    }
    // ② 원본 보존: 바이트 그대로 _originals/<날짜>/ 에 복사하고 해시로 확인
    const orig = path.join(DIR.originals, today(), `${key}__${safeName(originalName)}`);
    fs.mkdirSync(path.dirname(orig), { recursive: true });
    if (!fs.existsSync(orig)) fs.copyFileSync(file, orig);
    if (sha256(fs.readFileSync(orig)) !== info.sha256) throw new Error(`원본 보존 실패: ${originalName}`);
    // ③ 유사 이미지(크기·화질만 다른 같은 그림)
    const similar = [
      ...known.filter((k) => k.dhash && hamming(k.dhash, info.dhash) <= NEAR).map((k) => ({ key: k.key, path: k.path, status: k.status, distance: hamming(k.dhash, info.dhash) })),
      ...batch.filter((b) => hamming(b.dhash, info.dhash) <= NEAR).map((b) => ({ key: b.key, path: b.file, status: 'pending', distance: hamming(b.dhash, info.dhash) })),
      ...published.filter((p) => hamming(p.dhash, info.dhash) <= NEAR).map((p) => ({ path: p.path, status: 'published', distance: hamming(p.dhash, info.dhash) }))
    ];
    if (similar.length) report.similar++;
    const item = { key, sha256: info.sha256, dhash: info.dhash, file: rel(file), originalName, original: rel(orig), width: info.width, height: info.height, format: info.format, bytes: info.bytes, scannedAt: today(), ...(similar.length ? { similar } : {}) };
    batch.push(item);
    if (!pendingKeys.has(info.sha256)) pending.items.push(item);
    report.new++;
  }
  writeJSON(PENDING, pending);
  saveCatalog(cat);
  console.log(`검사 완료: 새 이미지 ${report.new} · 완전 중복 ${report.duplicate}(→ _duplicates) · 유사 이미지 표시 ${report.similar}`);
  if (report.failed.length) console.log(`읽지 못한 파일 ${report.failed.length}:\n  ${report.failed.join('\n  ')}`);
  console.log(`판별 대기 ${pending.items.length}건: ${rel(PENDING)}`);
  for (const p of pending.items) console.log(`  ${p.key}  ${p.file}  ${p.width}x${p.height}${p.similar ? `  ⚠ 유사: ${p.similar.map((s) => s.path).join(', ')}` : ''}`);
}

// ── apply ──────────────────────────────────────────────────
// decisions 파일 형식 (Claude가 이미지를 보고 작성):
// { "items": [ {
//   "key": "sha256 앞 10자리 (pending.json·catalog.json 의 key)",
//   "series": "dagarn" | null,
//   "subject": "anime_scene|anime_settei|official_art|toy|figure|plamo|fanart|ai|game|unrelated|other_design|unknown",
//   "targets": [ { "type": "unit|character|series", "id": "da-garn", "slot": "main|front|side|back|form:<형태ID>|gallery|keyVisual" } ],
//   "label": "파일 이름에 넣을 짧은 설명(선택, 예: 합체-장면)",
//   "caption": "화면 설명(한국어)", "episode": "화수(확인된 경우만)",
//   "confidence": "high|medium|low", "decision": "ok|review|reject",
//   "question": "사용자에게 물을 내용(확인 요청일 때)", "note": "판별 근거",
//   "license": "...", "author": "...", "sourceUrl": "...", "sourceName": "..."   (사용자가 권한을 확인해 준 경우만)
//   "filename": "사용자가 정한 파일 이름(선택, 영문 소문자·숫자·하이픈 + 확장자). 있으면 자동 이름 대신 그대로 씁니다",
//   "rightsNote": "권리 상태 메모", "download": { "url", "status", "at", "contentType", "lastModified" }  (내려받은 이미지일 때)
// } ] }
function cmdApply(file) {
  if (!file) throw new Error('decisions 파일을 지정하세요.');
  const dec = readJSON(path.resolve(file));
  const idx = seriesIndex();
  const cat = loadCatalog();
  const pending = readJSON(PENDING, { items: [] });
  const byKey = (k) => pending.items.find((p) => p.key === k) || Object.values(cat.items).find((c) => c.key === k);
  const counts = { classified: 0, review: 0, rejected: 0, error: 0 };
  // 같은 대상·부위의 번호 매기기
  const usedNames = new Set(Object.values(cat.items).map((c) => c.path));

  for (const d of dec.items || []) {
    const src = byKey(d.key);
    if (!src) { console.log(`✗ ${d.key}: 대기 목록·카탈로그에 없음`); counts.error++; continue; }
    const prev = cat.items[src.sha256] || {};
    if (prev.status === 'published' && !d.force) { console.log(`- ${d.key}: 이미 게시됨(바꾸려면 force)`); continue; }
    const cur = path.join(ROOT, prev.path || src.file);
    if (!fs.existsSync(cur)) { console.log(`✗ ${d.key}: 파일 없음 ${rel(cur)}`); counts.error++; continue; }
    const ext = path.extname(cur).toLowerCase().replace('.jpeg', '.jpg').replace('.jfif', '.jpg');

    // 검증: 작품·대상 ID·부위가 도감에 있는지
    const problems = [];
    const s = d.series ? idx.get(d.series) : null;
    if (d.series && !s) problems.push(`없는 작품 ID: ${d.series}`);
    const targets = (d.targets || []).map((t) => (t.type === 'guide' ? { type: 'guide', id: t.id, step: Number(t.step), slot: t.slot || 'before' } : { type: t.type, id: t.id, slot: t.slot || 'gallery' }));
    for (const t of targets) {
      if (!s) break;
      if (t.type === 'unit') {
        const u = s.units.get(t.id);
        if (!u) problems.push(`도감에 없는 로봇 ID: ${t.id}`);
        else if (t.slot.startsWith('form:') && !(u.forms || []).some((f) => `form:${f.id}` === t.slot)) problems.push(`${t.id}에 없는 형태: ${t.slot}`);
        else if (!t.slot.startsWith('form:') && !['main', 'front', 'side', 'back', 'gallery'].includes(t.slot)) problems.push(`로봇 부위가 아님: ${t.slot}`);
      } else if (t.type === 'character') {
        if (!s.chars.has(t.id)) problems.push(`도감에 없는 인물 ID: ${t.id}`);
        else if (!['main', 'gallery'].includes(t.slot)) problems.push(`인물 부위가 아님: ${t.slot}`);
      } else if (t.type === 'guide') {
        // 합체·변형 가이드 단계 이미지: { type: 'guide', id: 가이드ID, step: 단계 번호(1부터), slot: 'before'|'after' }
        const g = readJSON(path.join(ROOT, 'data/guides', `${t.id}.json`), null);
        if (!g || g.series !== d.series) problems.push(`이 작품의 가이드가 아님: ${t.id}`);
        else if (!(t.step >= 1 && t.step <= (g.steps || []).length)) problems.push(`${t.id}에 없는 단계: ${t.step}`);
        else if (!['before', 'after'].includes(t.slot)) problems.push(`가이드 부위는 before/after: ${t.slot}`);
      } else if (t.type === 'series') {
        if (!['keyVisual', 'gallery'].includes(t.slot)) problems.push(`작품 부위가 아님: ${t.slot}`);
        t.id = d.series;
      } else problems.push(`대상 종류 오류: ${t.type}`);
    }
    if (d.license && !ALLOWED_LICENSES.includes(d.license)) problems.push(`허용되지 않는 라이선스: ${d.license}`);

    let decision = d.decision || 'ok';
    if (REJECT_SUBJECTS[d.subject]) decision = 'reject';
    else if (decision === 'ok' && (problems.length || !s || !ANIME_SUBJECTS.includes(d.subject) || d.confidence === 'low' || !targets.length)) decision = 'review';

    let dest;
    if (decision === 'reject') {
      dest = path.join(DIR.rejected, safeName(REJECT_SUBJECTS[d.subject] || '기타'), `${src.key}__${safeName(src.originalName)}`);
    } else if (decision === 'review') {
      dest = path.join(DIR.review, `${src.key}__${safeName(src.originalName)}`);
    } else {
      // 이름 규칙: <작품ID>/<대상>_<부위>[_<설명>]_<번호>.<확장자>
      const t = targets[0];
      if (d.filename) {
        if (!/^[a-z0-9][a-z0-9_-]*.[a-z0-9]+$/.test(d.filename)) throw new Error(`파일 이름은 영문 소문자·숫자·하이픈만: ${d.filename}`);
        dest = path.join(IMP, d.series, d.filename);
        if (rel(dest) !== prev.path && (usedNames.has(rel(dest)) || fs.existsSync(dest))) throw new Error(`같은 이름의 파일이 이미 있음: ${rel(dest)}`);
      }
      const head = t.type === 'series' ? 'series' : `${{ character: 'char', guide: 'guide' }[t.type] || 'unit'}-${t.id}`;
      const slot = t.type === 'guide' ? `step${t.step}-${t.slot}` : t.slot.replace(':', '-');
      const base = [head, slot, asciiLabel(d.label) || null].filter(Boolean).join('_');
      for (let n = 1; !dest; n++) {
        const cand = rel(path.join(IMP, d.series, `${base}_${String(n).padStart(2, '0')}${ext}`));
        if (cand === prev.path || !usedNames.has(cand)) { dest = path.join(ROOT, cand); break; }
      }
    }
    const moved = moveFile(cur, dest);
    usedNames.delete(prev.path);
    usedNames.add(rel(moved));
    const status = decision === 'reject' ? 'rejected' : decision === 'review' ? 'review' : 'classified';
    cat.items[src.sha256] = {
      ...prev,
      key: src.key, sha256: src.sha256, dhash: src.dhash, originalName: src.originalName, original: src.original,
      width: src.width, height: src.height, format: src.format, bytes: src.bytes,
      ...(src.similar ? { similar: src.similar } : {}),
      path: rel(moved), status,
      series: d.series || null, subject: d.subject || 'unknown', targets,
      label: d.label || undefined, caption: d.caption || undefined, episode: d.episode || undefined,
      confidence: d.confidence || undefined, note: d.note || undefined,
      question: status === 'review' ? [d.question, ...problems].filter(Boolean).join(' / ') || '판별 근거 부족' : undefined,
      license: d.license ?? prev.license, author: d.author ?? prev.author, sourceUrl: d.sourceUrl ?? prev.sourceUrl, sourceName: d.sourceName ?? prev.sourceName,
      licenseUrl: d.licenseUrl ?? prev.licenseUrl,
      rightsNote: d.rightsNote ?? prev.rightsNote, download: d.download ?? prev.download, filename: d.filename ?? prev.filename,
      classifiedAt: today()
    };
    counts[status]++;
    console.log(`${status === 'classified' ? '✓' : status === 'review' ? '?' : '✗'} ${src.key} ${src.originalName} → ${rel(moved)}${problems.length ? `  (${problems.join(', ')})` : ''}`);
  }
  // 처리한 항목은 대기 목록에서 뺌
  const done = new Set(Object.values(cat.items).filter((c) => c.status !== undefined).map((c) => c.sha256));
  pending.items = pending.items.filter((p) => !done.has(p.sha256));
  writeJSON(PENDING, pending);
  saveCatalog(cat);
  writeReview(cat);
  console.log(`\n분류 ${counts.classified} · 확인 요청 ${counts.review} · 제외 ${counts.rejected}${counts.error ? ` · 오류 ${counts.error}` : ''} · 남은 대기 ${pending.items.length}`);
}

function writeReview(cat) {
  const items = Object.values(cat.items).filter((c) => c.status === 'review');
  const lines = ['# 확인 요청', '', '판별하기 어려운 이미지입니다. 아래 질문에 답해 주시면 분류를 마무리합니다.', ''];
  if (!items.length) lines.push('_확인할 이미지가 없습니다._');
  for (const c of items) {
    lines.push(`## ${c.key} — ${c.originalName}`, '', `- 파일: \`${c.path}\` (${c.width}×${c.height})`, `- 추정: ${c.series || '작품 미상'} · ${SUBJECT_KO[c.subject] || c.subject}${c.targets?.length ? ` · ${c.targets.map((t) => `${t.type}:${t.id}/${t.slot}`).join(', ')}` : ''}${c.confidence ? ` · 확신도 ${c.confidence}` : ''}`);
    if (c.note) lines.push(`- 근거: ${c.note}`);
    if (c.similar) lines.push(`- 유사 이미지: ${c.similar.map((s) => `${(s.key && Object.values(cat.items).find((x) => x.key === s.key)?.path) || s.path} (차이 ${s.distance})`).join(', ')}`);
    lines.push(`- **질문: ${c.question}**`, '');
  }
  fs.mkdirSync(DIR.review, { recursive: true });
  fs.writeFileSync(path.join(DIR.review, '확인요청.md'), lines.join('\n'));
}

// ── publish ────────────────────────────────────────────────
// 드라이브 문자 경로(C:\… , C:/…) 또는 …\Users\… · /Users/… — 주소의 https:// 는 걸리지 않습니다
export const LOCAL_PATH = /(^|[^A-Za-z])[A-Za-z]:[\\/](?!\/)|[\\/]Users[\\/]/;
async function cmdPublish(args) {
  const dry = args.includes('--dry');
  const only = args.includes('--series') ? args[args.indexOf('--series') + 1] : null;
  const cat = loadCatalog();
  const idx = seriesIndex();
  const ready = [], waiting = [];
  for (const c of Object.values(cat.items)) {
    if (c.status !== 'classified' || (only && c.series !== only)) continue;
    (ANIME_SUBJECTS.includes(c.subject) && (ALLOWED_LICENSES.includes(c.license) || c.rights === 'user_designated') ? ready : waiting).push(c);
  }
  if (waiting.length) {
    console.log(`게시 대기 ${waiting.length}건 — 사용 권한(license)이 확인되지 않아 홈페이지에 올리지 않습니다:`);
    for (const c of waiting) console.log(`  ${c.key}  ${c.path}`);
  }
  if (!ready.length) { console.log('게시할 이미지가 없습니다.'); return; }
  const sharp = dry ? null : await loadSharp();
  const touched = new Set();
  for (const c of ready) {
    const s = idx.get(c.series);
    const base = path.basename(c.path, path.extname(c.path)).toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/-*_-*/g, '_').replace(/_+/g, '_').replace(/-+/g, '-').replace(/^[-_]+|[-_]+$/g, '');
    const id = `${c.series}-${base}`.toLowerCase();
    const outRel = `assets/images/${c.series}/${base}.webp`;
    const regPath = path.join(ROOT, s.meta.imagesFile || `data/images/${c.series}.json`);
    const reg = readJSON(regPath, { series: c.series, images: [] });
    let w = c.width, h = c.height;
    if (!dry) {
      fs.mkdirSync(path.join(ROOT, 'assets/images', c.series), { recursive: true });
      const info = await sharp(path.join(ROOT, c.path), { failOn: 'none' }).rotate().resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(ROOT, outRel));
      w = info.width; h = info.height;
    }
    const t0 = c.targets[0];
    const tName = t0.type === 'guide' ? (readJSON(path.join(ROOT, 'data/guides', `${t0.id}.json`), {}).title?.ko || t0.id) : t0.type === 'unit' ? displayName(s.units.get(t0.id), s.detail) : t0.type === 'character' ? displayName(s.chars.get(t0.id), s.detail) : s.meta.title.ko;
    const entry = {
      id, src: outRel, width: w, height: h, subject: c.subject,
      caption: { ko: c.caption || tName }, alt: { ko: `${tName}${c.caption ? ` — ${c.caption}` : ''}` },
      targets: c.targets, license: c.license || 'not_cleared',
      ...(c.rights ? { rights: c.rights, rightsDesignatedAt: c.rightsDesignatedAt } : {}), ...(c.rightsNote ? { rightsNote: { ko: c.rightsNote } } : {}),
      ...(c.episode ? { episode: c.episode } : {}), ...(c.licenseUrl ? { licenseUrl: c.licenseUrl } : {}),
      ...(c.author ? { author: c.author } : {}), ...(c.sourceName ? { sourceName: c.sourceName } : {}), ...(c.sourceUrl ? { sourceUrl: c.sourceUrl } : {}),
      import: { sha256: c.sha256, dhash: c.dhash, at: today() }
    };
    // 내 컴퓨터 경로(사용자 이름 포함)가 공개 페이지에 나가지 않게 막습니다
    if (LOCAL_PATH.test(JSON.stringify(entry))) throw new Error(`게시 내용에 로컬 경로가 있습니다: ${c.key} — sourceName 등을 고친 뒤 다시 실행하세요.`);
    const i = (reg.images ||= []).findIndex((x) => x.id === id || x.import?.sha256 === c.sha256);
    if (i >= 0) reg.images[i] = { ...reg.images[i], ...entry }; else reg.images.push(entry);
    if (!dry) {
      writeJSON(regPath, reg);
      c.status = 'published'; c.publishedAs = outRel; c.publishedAt = today();
    }
    touched.add(rel(regPath));
    console.log(`${dry ? '(미리보기) ' : ''}게시 ${c.key} → ${outRel} (${w}×${h})`);
  }
  if (!dry) saveCatalog(cat);
  console.log(`\n바뀐 등록부: ${[...touched].join(', ')}`);
  console.log('Supabase 반영: 관리자 「고급 설정 → 데이터 이전·검증」에서 위 문서를 「선택 문서 다시 가져오기」 → 「홈페이지에 게시」. 이미지 파일(assets/images)은 저장소에 커밋·배포해야 보입니다.');
}

// ── todo: 아직 이미지가 없는 로봇·부위 목록(직접 수집용) ─────────────
// 로봇마다 대표(main) + 형태별(form:<ID>) 이미지가 필요하다고 보고, 등록부(data/images)나
// 분류 완료(catalog: classified·published) 이미지가 이미 있는 부위는 빼고 image-import/수집목록.md 로 씁니다.
function cmdTodo() {
  const sources = new Map(readJSON(path.join(ROOT, 'data/sources.json')).sources.map((s) => [s.id, s]));
  const cat = loadCatalog();
  const have = new Set();
  const mark = (sid, t) => have.add(`${sid}|${t.type}|${t.id}|${t.slot || 'gallery'}`);
  for (const c of Object.values(cat.items)) if (['classified', 'published'].includes(c.status)) for (const t of c.targets || []) mark(c.series, t);
  const series = loadSeries();
  const lines = [];
  let total = 0, robots = 0;
  for (const s of series) {
    const reg = readJSON(path.join(ROOT, s.imagesFile || `data/images/${s.id}.json`), { images: [] });
    for (const img of reg.images || []) for (const t of img.targets || []) mark(s.id, t);
    const sNamu = (s.sources || []).map((x) => sources.get(x.id)).find((x) => x?.publisher === '나무위키');
    const rows = [];
    for (const u of s.detail.units || []) {
      const need = [{ slot: 'main', label: '대표' }, ...(u.forms || []).map((f) => ({ slot: `form:${f.id}`, label: f.name?.ko || f.id }))];
      const miss = need.filter((n) => !have.has(`${s.id}|unit|${u.id}|${n.slot}`));
      if (!miss.length) continue;
      const namu = (u.sources || []).map((x) => ({ ...x, src: sources.get(x.id) })).filter((x) => x.src?.publisher === '나무위키');
      const own = namu.find((x) => x.src.title !== s.title.ko) || null;
      const doc = own
        ? `[${own.src.title}](${own.src.url})`
        : namu[0] ? `[${namu[0].src.title}](${namu[0].src.url}) 안 「${namu[0].locator || ''}」` : sNamu ? `개별 문서 미확인 · [${sNamu.title}](${sNamu.url})` : '나무위키 문서 미확인';
      const types = (u.types || []).map((t) => TYPE_KO[t] || t).join('·');
      const nm = displayName(u, s.detail);
      const orig = [u.name?.ko !== nm ? u.name?.ko : null, u.name?.ja].filter(Boolean).join(' / ');
      rows.push(`| ${u.side === 'enemy' ? '적' : u.side === 'ally' ? '아군' : u.side || ''} | **${nm}**${orig ? `<br><small>${orig}</small>` : ''} | ${types} | ${miss.map((m) => `${m.label} \`${m.slot}\``).join('<br>')} | \`unit-${u.id}_…\` | ${doc} |`);
      total += miss.length; robots++;
    }
    if (!rows.length) continue;
    lines.push(`## ${s.title.ko} (\`${s.id}/\`) — ${rows.length}기`, '', '| 진영 | 로봇 | 유형 | 필요한 이미지 (부위) | 파일 이름 시작 | 나무위키 문서 |', '|---|---|---|---|---|---|', ...rows, '');
  }
  const head = [
    '# 이미지 수집 목록 (아직 없는 것만)',
    '',
    `생성: ${today()} · \`node tools/image-import/import.mjs todo\` 로 다시 만듭니다 (이미지를 분류하면 목록에서 빠집니다).`,
    '',
    `남은 로봇 ${robots}기 · 이미지 ${total}장. 로봇마다 **대표 이미지 1장 + 형태별(비클·로봇·합체 등) 1장씩**이 목표입니다.`,
    '',
    '수집 기준:',
    '- 원작 애니메이션 작중 장면·공식 설정화만 모아 주세요. 나무위키 문서에는 원작이 아닌 사진도 섞여 있으니 제외해 주세요.',
    '- 합체 형태는 합체 형태 로봇 칸에, 구성 로봇은 구성 로봇 칸에 따로 모읍니다(예: 다간 ≠ 다간 X).',
    '- 이미지마다 **가져온 페이지 주소**와 **사용 권한**(권리자 허락 여부)을 알려 주시면 출처·권한을 함께 기록합니다. 나무위키 이미지 파일은 대개 저작권자(선라이즈 등) 소유의 「제한적 이용」이라 그것만으로는 홈페이지 게시 조건(허용 라이선스)에 해당하지 않습니다.',
    '- 파일 이름은 아무렇게나 두셔도 됩니다. image-import/ 에 넣으면 이미지를 직접 보고 분류·이름 정리합니다.',
    ''
  ];
  fs.writeFileSync(path.join(IMP, '수집목록.md'), [...head, ...lines].join('\n'));
  console.log(`수집 목록: image-import/수집목록.md — 로봇 ${robots}기 · 이미지 ${total}장`);
}
const TYPE_KO = {
  individual: '개별', component_robot: '합체 구성 로봇', component_mecha: '합체 구성 메카', support_mecha: '지원 메카', basic_combo: '기본 합체',
  intermediate_combo: '중간 합체', armed_combo: '무장 합체', full_armor: '전신무장', additional_combo: '추가 합체', power_up_combo: '강화 합체',
  final_combo: '최종 합체', special_combo: '특수 합체', special_power_up: '특수 강화'
};

// ── designate: 사용자가 권리 미확인 이미지를 직접 게시하기로 정한 경우 (license 는 그대로, rights: user_designated)
function cmdDesignate(keys) {
  if (!keys.length) throw new Error('key를 하나 이상 지정하세요(또는 --series <작품ID>).');
  const cat = loadCatalog();
  const only = keys[0] === '--series' ? keys[1] : null;
  let n = 0;
  for (const c of Object.values(cat.items)) {
    if (c.status !== 'classified' || !ANIME_SUBJECTS.includes(c.subject)) continue;
    if (only ? c.series !== only : !keys.includes(c.key)) continue;
    c.rights = 'user_designated';
    c.rightsDesignatedAt = today();
    c.license ||= 'not_cleared';
    n++;
    console.log(`사용자 지정 게시: ${c.key} ${c.path}`);
  }
  saveCatalog(cat);
  console.log(`${n}건 지정. 이어서 publish 를 실행하세요.`);
}

function cmdStatus() {
  const cat = loadCatalog();
  const pending = readJSON(PENDING, { items: [] });
  const by = {};
  for (const c of Object.values(cat.items)) {
    const k = `${c.status}${c.series ? ` · ${c.series}` : ''}`;
    by[k] = (by[k] || 0) + 1;
  }
  console.log(`판별 대기 ${pending.items.length}`);
  for (const [k, n] of Object.entries(by).sort()) console.log(`  ${k}: ${n}`);
}

const [cmd, ...args] = process.argv.slice(2);
const run = { init: cmdInit, index: cmdIndex, scan: cmdScan, apply: () => cmdApply(args[0]), review: () => writeReview(loadCatalog()), publish: () => cmdPublish(args), designate: () => cmdDesignate(args), todo: cmdTodo, status: cmdStatus }[cmd];
if (!run) {
  console.log('명령: init | index | scan | apply <decisions.json> | review | publish [--dry] [--series id] | designate <key…|--series id> | todo | status');
  process.exit(1);
}
await run();
