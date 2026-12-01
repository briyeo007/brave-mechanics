// 관리자 페이지 「데이터 이전 → Supabase 내용 백업(JSON) 내려받기」로 받은 파일을 data/ 폴더에 되돌려 씁니다.
// Supabase가 멈췄을 때 홈페이지가 읽는 정적 예비 데이터를 최신으로 맞출 때 씁니다.
//   node tools/apply-backup.mjs brave-mechanics-backup-YYYY-MM-DD.json [--dry]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

const [file, flag] = process.argv.slice(2);
if (!file) {
  console.error('사용법: node tools/apply-backup.mjs <백업 파일> [--dry]');
  process.exit(1);
}
const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const backup = JSON.parse(readFileSync(file, 'utf8'));
const PATH_RE = /^data\/([a-z0-9-]+\/)?[a-z0-9-]+\.json$/;
let written = 0, same = 0;
for (const [path, content] of Object.entries(backup.docs || {})) {
  if (!PATH_RE.test(path) || path === 'data/manifest.json') {
    console.warn('건너뜀(잘못된 경로):', path);
    continue;
  }
  const target = join(root, path);
  const text = JSON.stringify(content, null, 2) + '\n';
  if (existsSync(target)) {
    const cur = JSON.parse(readFileSync(target, 'utf8'));
    if (JSON.stringify(cur) === JSON.stringify(content)) { same++; continue; }
  }
  console.log(flag === '--dry' ? '바뀔 파일:' : '씀:', path);
  if (flag !== '--dry') {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, text);
  }
  written++;
}
console.log(`완료: ${flag === '--dry' ? '바뀔' : '쓴'} 파일 ${written} · 같음 ${same}. 파일을 추가했다면 node tools/build-manifest.mjs 도 실행하세요.`);
