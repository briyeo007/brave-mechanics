// 가오가이가 등장인물 2명 추가 (2026-12-14, 사용자 요청 — 「용자/가오가이가/등장인물/주인공 아군측」에 새 이미지 2장)
// - 태산(우시야마 카즈오 牛山 一男): 같은 날 이미지가 없어 뺐던 항목을 백업(backups/gaogaigar-cleanup-2026-12-14.json)에서 되살리고
//   일본어 이름·일본어판 성우를 더합니다(위키백과 일본어판 「勇者王ガオガイガーシリーズの登場人物」, KBS명은 위키백과 한국어판 KBS 우리말녹음 목록).
// - 나유성(엔토우지 코스케 猿頭寺 耕助): 새 인물. 표시 이름 「나유성」은 사용자 폴더 이름(사용자 지정 nameUser),
//   위키백과 한국어판 KBS 우리말녹음 목록의 KBS명은 「유성」(dubNames.kbs).
// - 두 명 모두 아군(GGG). 다른 인물·로봇은 바꾸지 않습니다. 같은 ID가 있으면 더하지 않습니다(중복 방지).
// 실행: node tools/patches/gaogaigar-chars-2026-12-14.mjs   (여러 번 실행해도 결과 같음)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const FILE = 'data/series/gaogaigar.json';
const SRC_FILE = 'data/sources.json';
const JA = (locator) => ({ id: 'wp-ja-gaogaigar-chars', locator });
const KO = (locator) => ({ id: 'wp-ko-gaogaigar', locator });

export const SOURCE = {
  id: 'wp-ja-gaogaigar-chars', kind: 'web', tier: 'secondary', lang: 'ja', title: '勇者王ガオガイガーシリーズの登場人物', publisher: 'Wikipedia 日本語版',
  url: 'https://ja.wikipedia.org/wiki/%E5%8B%87%E8%80%85%E7%8E%8B%E3%82%AC%E3%82%AA%E3%82%AC%E3%82%A4%E3%82%AC%E3%83%BC%E3%82%B7%E3%83%AA%E3%83%BC%E3%82%BA%E3%81%AE%E7%99%BB%E5%A0%B4%E4%BA%BA%E7%89%A9',
  accessed: '2026-12-14', note: { ko: '일본어 2차 자료. 등장인물 이름·성우·소속을 확인했습니다.' }
};

const USHIYAMA = {
  verification: 'checking', id: 'kazuo-ushiyama', name: { ko: '우시야마 카즈오', ja: '牛山 一男', en: 'Kazuo Ushiyama' }, side: 'ally', role: 'other',
  dubNames: { kbs: { ko: '태산' } }, voice: '石川ひろあき',
  desc: { ko: '용자 로봇과 툴 관리를 맡는 GGG 대원. GGG 정비부 오퍼레이터인 22세 남성으로, 마음씨가 착하고 메카닉에 밝습니다. 밀리터리 마니아입니다.' },
  sources: [{ id: 'namu-qn5dxp', locator: '개요' }, JA('牛山一男'), KO('KBS 우리말녹음 인물명 (우시야마 카즈오 → 태산)')]
};
const ENTOJI = {
  verification: 'checking', id: 'kosuke-entoji', name: { ko: '엔토우지 코스케', ja: '猿頭寺 耕助', en: 'Kosuke Entoji' }, side: 'ally', role: 'other',
  nameUser: { ko: '나유성' }, dubNames: { kbs: { ko: '유성' } }, voice: '柏倉つとむ',
  desc: { ko: 'GGG 첩보부 주임 오퍼레이터로, GGG 전체 오퍼레이터 치프를 겸하는 27세 남성. IQ 300을 기록한 천재입니다.' },
  note: { ko: '표시 이름 「나유성」은 사용자 지정 명칭(이미지 폴더 이름). 위키백과 한국어판 KBS 우리말녹음 목록에는 「유성」으로 적혀 있습니다.' },
  sources: [JA('猿頭寺耕助'), KO('KBS 우리말녹음 인물명 (엔토우지 코스케 → 유성)')]
};

export function addCharacters(d) {
  const chars = (d.characters ||= []);
  let added = 0;
  const after = (id, c) => {
    if (chars.some((x) => x.id === c.id)) return;
    const i = chars.findIndex((x) => x.id === id);
    chars.splice(i < 0 ? chars.length : i + 1, 0, c);
    added++;
  };
  after('raiga-shishioh', USHIYAMA); // 원래 자리(라이거 박사 다음)
  after('kazuo-ushiyama', ENTOJI);
  return added;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const n = addCharacters(d);
  if (n) fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + '\n');
  const s = JSON.parse(fs.readFileSync(SRC_FILE, 'utf8'));
  if (!s.sources.some((x) => x.id === SOURCE.id)) {
    s.sources.push(SOURCE);
    fs.writeFileSync(SRC_FILE, JSON.stringify(s, null, 2) + '\n');
  }
  console.log(`인물 추가 ${n} → 인물 ${d.characters.length}`);
}
