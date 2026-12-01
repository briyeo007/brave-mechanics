// 나무위키 문서를 sources.json 항목으로 만드는 도우미
import fs from 'node:fs';

const ACCESSED = '2026-12-01';

// 문서 제목 → 안정적인 ASCII ID (FNV-1a 해시)
function slug(title) {
  let h = 0x811c9dc5;
  for (const ch of title) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

export function namuSource(title) {
  return {
    id: `namu-${slug(title)}`,
    kind: 'web',
    tier: 'secondary',
    lang: 'ko',
    title,
    publisher: '나무위키',
    url: `https://namu.wiki/w/${encodeURIComponent(title)}`,
    accessed: ACCESSED,
    license: 'CC BY-NC-SA 2.0 KR',
    note: { ko: '한국어 2차 자료(기본 출처). 본문을 복제하지 않고 사실만 자체 문장으로 정리했습니다. 나무위키 텍스트는 CC BY-NC-SA 2.0 KR 라이선스입니다.' }
  };
}

export function upsertSources(list, file = 'data/sources.json') {
  const S = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const s of list) {
    const i = S.sources.findIndex((x) => x.id === s.id);
    if (i >= 0) S.sources[i] = s;
    else S.sources.push(s);
  }
  fs.writeFileSync(file, JSON.stringify(S, null, 2) + '\n');
}
