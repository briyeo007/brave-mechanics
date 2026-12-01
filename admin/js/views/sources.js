// 출처(참고 자료) 관리: data/sources.json 의 sources[]
// 다른 곳에서 쓰는 출처는 지울 수 없습니다.
import { h, checkId, makeId, today, ask, userError } from '../kit.js';
import { getDoc, staticManifest, listDrafts } from '../store.js';
import { collectionPage } from '../page.js';

const TIER = { secondary: '2차 자료 (위키 등)', official: '공식 자료' };
const KIND = { web: '웹 문서', book: '책·무크', toy: '완구 설명서', video: '영상', other: '기타' };
const LANG = { ko: '한국어', ja: '일본어', en: '영어' };
const PUBLISHERS = { 나무위키: '나무위키', 'Wikipedia 日本語版': '위키백과 일본어판', '위키백과 한국어판': '위키백과 한국어판', 'Wikipedia (English)': '위키백과 영어판' };

/** 모든 문서에서 이 출처를 쓰는 곳 */
async function findRefs(id) {
  const paths = new Set([...(await staticManifest()).map((f) => f.path), ...(await listDrafts()).map((d) => d.path)]);
  paths.delete('data/sources.json');
  paths.delete('data/manifest.json');
  const hits = [];
  const walk = (node, path) => {
    if (Array.isArray(node)) node.forEach((x) => walk(x, path));
    else if (node && typeof node === 'object') {
      if ((node.id === id && 'locator' in node) || node.sourceId === id) hits.push(path);
      for (const v of Object.values(node)) walk(v, path);
    }
  };
  for (const p of paths) {
    const d = await getDoc(p, { optional: true });
    if (d) walk(d, p);
  }
  return [...new Set(hits)];
}

export const sourceFields = (isNew) => [
  { k: 'publisher', label: '어디의 자료인가요?', type: 'select', options: PUBLISHERS, empty: '(기타)' },
  { k: 'title', label: '문서·자료 제목', type: 'text', required: true, placeholder: '예: 전설의 용자 다간', hint: '나무위키 문서는 제목만 넣으면 주소가 자동으로 채워집니다.' },
  { k: 'url', label: '주소', type: 'url' },
  { k: 'kind', label: '자료 형태', type: 'select', options: KIND },
  { k: 'tier', label: '자료 등급', type: 'select', options: TIER },
  { k: 'lang', label: '언어', type: 'select', options: LANG },
  { k: 'accessed', label: '열람한 날', type: 'date' },
  { k: 'license', label: '문서 라이선스', type: 'select', options: { 'CC BY-NC-SA 2.0 KR': 'CC BY-NC-SA 2.0 KR (나무위키)', 'CC BY-SA 4.0': 'CC BY-SA 4.0 (위키백과)' } },
  { k: 'note', label: '메모', type: 'i18nText', langs: ['ko'], rows: 3 },
  { section: '더 보기', collapsed: true },
  { k: 'revision', label: '판(리비전) 정보', type: 'text' },
  isNew ? null : { k: 'id', label: '주소용 이름 (바꿀 수 없음)', type: 'info' }
];

export default async function (view, params, { go }) {
  await collectionPage(view, {
    route: 'sources', params, go,
    noun: '출처',
    path: 'data/sources.json',
    arrayOf: (d) => (d.sources ||= []),
    cardOf: (s) => ({ title: s.title || s.id, sub: [PUBLISHERS[s.publisher] || s.publisher, LANG[s.lang]].filter(Boolean).join(' · '), tags: [TIER[s.tier]?.replace(/ \(.*\)/, '')], placeholder: s.publisher === '나무위키' ? '나' : /wiki/i.test(s.publisher || '') ? 'W' : '📄' }),
    searchText: (s) => `${s.id} ${s.title} ${s.publisher} ${s.url}`,
    filters: [
      { label: '발행처', options: PUBLISHERS, test: (s, v) => s.publisher === v },
      { label: '언어', options: LANG, test: (s, v) => s.lang === v }
    ],
    listNote: '나무위키를 기본 출처로, 없는 정보는 공식 자료·완구 설명서, 그다음 위키백과(일·한·영)로 확인합니다. 본문을 그대로 옮기지 않고 사실만 정리합니다.',
    fields: (s, { isNew }) => sourceFields(isNew),
    newItem: () => ({ id: '', kind: 'web', tier: 'secondary', lang: 'ko', publisher: '나무위키', title: '', accessed: today(), license: 'CC BY-NC-SA 2.0 KR' }),
    assignId: (s, doc) => {
      const prefix = s.publisher === '나무위키' ? 'namu' : /日本語/.test(s.publisher || '') ? 'wp-ja' : /English/.test(s.publisher || '') ? 'wp-en' : /한국어/.test(s.publisher || '') ? 'wp-ko' : 'src';
      return { ...s, id: makeId(`${prefix}-${Date.now().toString(36)}`, doc.sources.map((x) => x.id)) };
    },
    validate: (s, { isNew, doc }) => {
      if (isNew) checkId(s.id, doc.sources.map((x) => x.id));
      if (!s.url && s.publisher === '나무위키' && s.title) s.url = `https://namu.wiki/w/${encodeURIComponent(s.title)}`;
      if (s.url && !/^https?:\/\//.test(s.url)) throw userError('주소는 http:// 또는 https:// 로 시작해야 합니다.');
    },
    beforeDelete: async (s) => {
      const refs = await findRefs(s.id);
      if (!refs.length) return true;
      await ask(`이 출처는 ${refs.length}개 문서에서 쓰고 있어 지울 수 없습니다. 먼저 해당 항목의 출처에서 빼 주세요.`, { ok: '확인', title: '지울 수 없습니다' });
      return false;
    },
    panels: (s) => (s.url ? h('p', {}, h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', class: 'btn' }, '원문 열어 보기 ↗')) : null),
    previewUrl: () => '../sources.html'
  });
}
