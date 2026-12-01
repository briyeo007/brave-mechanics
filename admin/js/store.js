// 문서 저장소: 사이트의 JSON 파일 하나 = Supabase 문서 하나(path가 같음)
// - 임시 저장본 bm_drafts / 게시본 bm_published / 이력 bm_revisions
// - 아직 이전하지 않은 문서는 정적 JSON(../data/…)을 읽어 편집을 시작하고, 저장하면 임시 저장본이 생깁니다.
import { sb, BUCKET } from './sb.js';
import { clone } from './kit.js';

const docs = new Map(); // path → { content, updatedAt, kind, fromStatic }

export function kindOf(path) {
  if (path === 'data/series.json') return 'index';
  if (path === 'data/sources.json') return 'sources';
  if (path === 'data/videos.json') return 'videos';
  return { series: 'series', guides: 'guide', themes: 'themes', images: 'images' }[path.split('/')[1]] || 'other';
}

export const PATH_RE = /^data\/([a-z0-9-]+\/)?[a-z0-9-]+\.json$/;

export async function staticJSON(path) {
  const r = await fetch(`../${path}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`${path} (${r.status})`);
  return r.json();
}

export async function staticManifest() {
  try {
    return (await staticJSON('data/manifest.json')).files || [];
  } catch {
    return [];
  }
}

const must = ({ data, error }) => {
  if (error) throw error;
  return data;
};

export async function listDrafts() {
  return must(await sb().from('bm_drafts').select('path,kind,updated_at').order('path'));
}

export async function listPublished() {
  return must(await sb().from('bm_published').select('path,kind,published_at,draft_updated_at').order('path'));
}

/** 문서 상태 표: path → { draft, published, dirty } */
export async function statusMap() {
  const [d, p] = await Promise.all([listDrafts(), listPublished()]);
  const m = new Map();
  for (const x of d) m.set(x.path, { path: x.path, kind: x.kind, draft: x, published: null });
  for (const x of p) {
    const e = m.get(x.path) || { path: x.path, kind: x.kind, draft: null };
    e.published = x;
    m.set(x.path, e);
  }
  for (const e of m.values()) {
    e.dirty = !!e.draft && (!e.published || +new Date(e.published.draft_updated_at) !== +new Date(e.draft.updated_at));
  }
  return m;
}

/** 편집용 문서(임시 저장본 → 없으면 정적 파일). 돌려주는 content는 복사본입니다. */
export async function getDoc(path, { fresh = false, optional = false } = {}) {
  if (fresh || !docs.has(path)) {
    const row = must(await sb().from('bm_drafts').select('content,updated_at,kind').eq('path', path).maybeSingle());
    if (row) docs.set(path, { content: row.content, updatedAt: row.updated_at, kind: row.kind, fromStatic: false });
    else {
      try {
        docs.set(path, { content: await staticJSON(path), updatedAt: null, kind: kindOf(path), fromStatic: true });
      } catch (e) {
        if (optional) return null;
        throw e;
      }
    }
  }
  return clone(docs.get(path).content);
}

export const docInfo = (path) => docs.get(path);

/** 임시 저장. 다른 창에서 먼저 저장했으면 conflict 오류가 납니다. */
export async function saveDoc(path, content, { action = 'save', note = null, force = false } = {}) {
  if (!PATH_RE.test(path)) throw new Error(`잘못된 문서 경로: ${path}`);
  const prev = docs.get(path);
  const updatedAt = must(
    await sb().rpc('bm_save', {
      p_path: path,
      p_kind: kindOf(path),
      p_content: content,
      p_expected: force ? null : prev?.updatedAt || null,
      p_action: action,
      p_note: note
    })
  );
  docs.set(path, { content: clone(content), updatedAt, kind: kindOf(path), fromStatic: false });
  notifyDocs();
  return updatedAt;
}

export async function publish(paths) {
  const r = must(await sb().rpc('bm_publish', { p_paths: [].concat(paths) }));
  notifyDocs();
  return r;
}

export async function unpublish(paths) {
  const r = must(await sb().rpc('bm_unpublish', { p_paths: [].concat(paths) }));
  notifyDocs();
  return r;
}

export async function deleteDraft(path) {
  must(await sb().from('bm_drafts').delete().eq('path', path));
  docs.delete(path);
}

export async function revisions(path, limit = 60) {
  let q = sb().from('bm_revisions').select('id,path,action,note,created_at,created_by').order('id', { ascending: false }).limit(limit);
  if (path) q = q.eq('path', path);
  return must(await q);
}

export async function revisionContent(id) {
  return must(await sb().from('bm_revisions').select('content').eq('id', id).single()).content;
}

export async function publishedContent(path) {
  return must(await sb().from('bm_published').select('content').eq('path', path).maybeSingle())?.content ?? null;
}

// ---------- 편의 함수 ----------
export const seriesPath = (id) => `data/series/${id}.json`;
export const guidePath = (id) => `data/guides/${id}.json`;
export const themesPath = (id) => `data/themes/${id}.json`;
export const imagesPath = (id) => `data/images/${id}.json`;

export async function seriesList() {
  const idx = await getDoc('data/series.json');
  return [...(idx.series || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function sourceOptions() {
  const d = await getDoc('data/sources.json');
  return (d.sources || []).map((s) => ({ value: s.id, label: `${s.publisher ? `${s.publisher} · ` : ''}${s.title || s.id}` }));
}

// ---------- Storage ----------
export async function uploadImage(objectPath, blob) {
  must(await sb().storage.from(BUCKET).upload(objectPath, blob, { upsert: true, contentType: blob.type, cacheControl: '31536000' }));
  const { data } = sb().storage.from(BUCKET).getPublicUrl(objectPath);
  return `${data.publicUrl}?v=${Date.now()}`;
}

export function storagePathOf(src) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const i = (src || '').indexOf(marker);
  return i < 0 ? null : decodeURIComponent(src.slice(i + marker.length).split('?')[0]);
}

export async function removeImage(objectPath) {
  must(await sb().storage.from(BUCKET).remove([objectPath]));
}

// ---------- 변경 알림 (상단 「게시 대기」 막대 갱신용) ----------
export const notifyDocs = () => window.dispatchEvent(new Event('bm-docs'));

/** 문서 경로 → 사람이 읽는 이름 */
export function docLabel(path, list = []) {
  const name = (id) => {
    const s = list.find((x) => x.id === id);
    return s ? (typeof s.title === 'object' ? s.title.ko : s.title) : id;
  };
  if (path === 'data/series.json') return '작품 목록·순서';
  if (path === 'data/sources.json') return '출처 목록';
  if (path === 'data/videos.json') return '주제가·영상 목록';
  const [, dir, file] = path.match(/^data\/([a-z]+)\/([a-z0-9-]+)\.json$/) || [];
  if (dir === 'series') return `${name(file)} · 작품 정보·로봇·등장인물`;
  if (dir === 'themes') return `${name(file)} · 주제가 정보`;
  if (dir === 'images') return `${name(file)} · 이미지`;
  if (dir === 'guides') return `변형·합체 가이드 「${file}」`;
  return path;
}
