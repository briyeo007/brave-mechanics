// 원작 애니메이션 전용 정리 (2026-12-04, 사용자 결정): data/ 의 완구 관련 데이터·문구를 뺍니다.
// 규칙은 admin/js/anime-only.js 한 곳에 있고, 관리자 「원작 애니메이션 전용 정리」 버튼(Supabase 임시 저장본)도 같은 규칙을 씁니다.
// 여러 번 실행해도 결과가 같습니다. 실행: node tools/patches/anime-only-2026-12-04.mjs [--dry]
import fs from 'node:fs';
import path from 'node:path';
import { cleanDoc } from '../../admin/js/anime-only.js';

const dry = process.argv.includes('--dry');
const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : e.name.endsWith('.json') ? [path.join(d, e.name)] : []));
let total = { removed: 0, text: 0, checking: 0 };
for (const f of files('data')) {
  const p = f.split(path.sep).join('/');
  if (p === 'data/manifest.json') continue;
  const doc = JSON.parse(fs.readFileSync(f, 'utf8'));
  const r = cleanDoc(p, doc);
  if (!r.removed && !r.text && !r.checking) continue;
  for (const k of Object.keys(total)) total[k] += r[k];
  console.log(`${p}: 삭제 ${r.removed} · 문구 ${r.text} · 「확인 중」 표현 ${r.checking}${r.details.length ? `  (${r.details.join(', ')})` : ''}`);
  if (!dry) fs.writeFileSync(f, JSON.stringify(doc, null, 2) + '\n');
}
console.log(`${dry ? '(미리보기) ' : ''}합계 삭제 ${total.removed} · 문구 ${total.text} · 「확인 중」 표현 ${total.checking}`);
