// 출처 관리: data/sources.json 의 sources[]
// 삭제할 때 다른 문서에서 참조 중이면 막습니다.
import { h, checkId, today, ask } from '../kit.js';
import { getDoc, staticManifest, listDrafts } from '../store.js';
import { collectionEditor } from '../collection.js';

const TIER = { secondary: '2차 자료', official: '공식 자료' };
const KIND = { web: '웹 문서', book: '책·무크', toy: '완구 설명서', video: '영상', other: '기타' };

function namuUrl(title) {
  return `https://namu.wiki/w/${encodeURIComponent(title)}`;
}

/** 모든 문서에서 출처 ID를 쓰는 곳을 찾습니다. */
async function findRefs(id) {
  const paths = new Set([...(await staticManifest()).map((f) => f.path), ...(await listDrafts()).map((d) => d.path)]);
  paths.delete('data/sources.json');
  const hits = [];
  const walk = (node, trail, path) => {
    if (Array.isArray(node)) node.forEach((x, i) => walk(x, `${trail}[${i}]`, path));
    else if (node && typeof node === 'object') {
      if ((node.id === id && 'locator' in node) || node.sourceId === id) hits.push(`${path} ${trail}`);
      for (const [k, v] of Object.entries(node)) walk(v, trail ? `${trail}.${k}` : k, path);
    }
  };
  for (const p of paths) {
    const d = await getDoc(p, { optional: true });
    if (d) walk(d, '', p);
  }
  return hits;
}

export const sourceFields = (isNew) => [
  { k: 'id', label: 'ID', type: 'text', required: true, readonly: !isNew, hint: '예: namu-<문서>, wp-ja-<작품>. 각 항목의 출처 목록에서 이 ID로 연결합니다.' },
  { k: 'title', label: '문서·자료 제목', type: 'text', required: true },
  { k: 'publisher', label: '발행처 (나무위키·Wikipedia 日本語版 등)', type: 'text', list: ['나무위키', 'Wikipedia 日本語版', '위키백과 한국어판', 'Wikipedia (English)'] },
  { k: 'url', label: '주소', type: 'url' },
  { k: 'kind', label: '종류', type: 'select', options: KIND },
  { k: 'tier', label: '등급', type: 'select', options: TIER },
  { k: 'lang', label: '언어', type: 'select', options: { ko: '한국어', ja: '일본어', en: '영어' } },
  { k: 'accessed', label: '열람일', type: 'date' },
  { k: 'revision', label: '판(리비전)', type: 'text' },
  { k: 'license', label: '문서 라이선스', type: 'text', list: ['CC BY-NC-SA 2.0 KR', 'CC BY-SA 4.0'] },
  { k: 'note', label: '메모', type: 'i18nText', langs: ['ko'] }
];

export default async function (view, params) {
  const box = h('div');
  view.append(
    h('p', { class: 'muted' }, '나무위키를 기본 출처로, 없는 정보는 공식 자료·완구 설명서, 그다음 위키백과(일·한·영)로 교차 확인합니다. 본문은 복제하지 않고 사실만 정리합니다.'),
    box
  );
  await collectionEditor(box, {
    title: '출처',
    path: 'data/sources.json',
    arrayOf: (d) => (d.sources ||= []),
    labelOf: (s) => `${s.title || s.id}`,
    tagsOf: (s) => [s.publisher, s.lang?.toUpperCase(), TIER[s.tier]],
    searchText: (s) => `${s.id} ${s.title} ${s.publisher} ${s.url}`,
    selectId: params.id,
    fields: (s, { isNew }) => sourceFields(isNew),
    newItem: () => ({ id: '', kind: 'web', tier: 'secondary', lang: 'ko', publisher: '나무위키', accessed: today(), license: 'CC BY-NC-SA 2.0 KR' }),
    normalize: (s) => {
      if (!s.url && s.publisher === '나무위키' && s.title) s.url = namuUrl(s.title);
      return s;
    },
    validate: (s, { isNew, doc }) => {
      if (isNew) checkId(s.id, doc.sources.map((x) => x.id));
      if (s.url && !/^https?:\/\//.test(s.url)) throw new Error('주소는 http(s)://로 시작해야 합니다.');
    },
    beforeDelete: async (s) => {
      const refs = await findRefs(s.id);
      if (!refs.length) return true;
      await ask(`「${s.id}」는 ${refs.length}곳에서 쓰고 있어 삭제할 수 없습니다.\n\n${refs.slice(0, 12).join('\n')}${refs.length > 12 ? '\n…' : ''}`, { ok: '닫기' });
      return false;
    },
    previewUrl: () => '../sources.html',
    extraHead: (s) => (s.url ? h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', class: 'small' }, '원문 열기 ↗') : null),
    helpText: '나무위키 문서는 제목만 넣으면 주소가 자동으로 채워집니다.'
  });
}
