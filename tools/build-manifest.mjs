// data/ 폴더의 모든 JSON 파일 목록을 data/manifest.json 으로 만듭니다.
// 관리자 페이지의 「데이터 이전」이 이 목록을 보고 빠짐없이 Supabase로 옮깁니다.
// 데이터 파일을 추가·삭제했으면 다시 실행하세요:  node tools/build-manifest.mjs
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const dataDir = join(root, 'data');
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.json') && name !== 'manifest.json') files.push(p);
  }
};
walk(dataDir);

const kindOf = (path) => {
  if (path === 'data/series.json') return 'index';
  if (path === 'data/sources.json') return 'sources';
  if (path === 'data/videos.json') return 'videos';
  const dir = path.split('/')[1];
  return { series: 'series', guides: 'guide', themes: 'themes', images: 'images' }[dir] || 'other';
};

const entries = files.map((p) => {
  const path = relative(root, p).split(sep).join('/');
  const raw = readFileSync(p);
  JSON.parse(raw); // 깨진 JSON이면 여기서 멈춥니다
  return { path, kind: kindOf(path), bytes: raw.length, sha1: createHash('sha1').update(raw).digest('hex') };
});

writeFileSync(join(dataDir, 'manifest.json'), JSON.stringify({ generated: new Date().toISOString().slice(0, 10), files: entries }, null, 1) + '\n');
console.log(`data/manifest.json: ${entries.length}개 파일`);
