// 용자지령 다그온 (국내 방영명: 로봇용사 다그온) 데이터 생성
// 근거: 나무위키(우선, 국내 명칭) · 위키백과 일본어판(합체 부위·제원)
import fs from 'node:fs';
import { ko, sp, W, dub, namuRefs, writeJSON, activateSeries, validateSeries } from './build-lib.mjs';
import { applyCleanup } from './dagwon-2026-12-14.mjs';

const N = namuRefs({
  main: '용자지령 다그온', en: '다이도우지 엔', fd: '파이어 다그온', sfd: '슈퍼 파이어 다그온', pd: '파워 다그온',
  kai: '히로세 카이', shin: '사와무라 신', yoku: '카자마츠리 요쿠', liner: '라이너팀', ld: '라이너 다그온', sld: '슈퍼 라이너 다그온',
  geki: '쿠로이와 게키', shadow: '섀도우 다그온', rai: '우츠미 라이', thunder: '썬더 다그온', luna: '갤럭시 루나',
  lian: '라이안(용자지령 다그온)', gunkid: '건키드', maria: '토베 마리아', base: '다그 베이스', waru: '와루가이아 3형제',
  genocide: '초생명체 제노사이드', aliens: '용자지령 다그온/우주인', ryu: '하시바 류'
});
const JA = (loc) => ({ id: 'wp-ja-dagwon', locator: loc });
const S = (v) => dub({ sbs: v });
const DAG = '다그온은 브레이브 성인의 언어로 「용자」라는 뜻입니다. 고등학생들이 강화복 「다그 텍터」를 입고 다그 비클과 융합합체해 거대 로봇이 됩니다.';
const BP = (h, w, run, extra, bp) => [sp('height', '전고', h, 'm'), sp('weight', '중량', w, 't'), sp('speed', '주행 속도', run, 'km/h'), ...extra, sp('power', '최대 출력', bp, 'BP', { note: ko('브레이브 파워 단위') })];

const units = [];
const U = (o) => { units.push({ side: 'ally', basis: 'secondary', verification: 'checking', ...o }); return o; };

// 파이어 비클 (엔)
U({ id: 'fire-stratos', name: { ko: '파이어 스트라토스', ja: 'ファイヤーストラトス', en: 'Fire Stratos' }, role: 'support', group: ko('파이어 비클'), dubNames: S('파이어 경찰차'),
  summary: ko('순찰차를 바탕으로 만든 다그 비클. 작고 빨라 빌딩 벽에 수직으로 붙어 달릴 수 있습니다.'), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('순찰차') }],
  transformNote: ko('사람형으로 변형한 뒤 파이어 엔이 융합합체해 다그 파이어가 됩니다. 엔은 변형한 스트라토스의 발밑에서 거대화하며 융합합니다.'),
  sources: [N('fd', '한국판 명칭'), JA('ファイヤーストラトス')] });
U({ id: 'dag-fire', name: { ko: '다그 파이어', ja: 'ダグファイヤー', en: 'Dag Fire' }, role: 'main', group: ko('파이어 비클'), voiceKo: '엄태국', dubNames: S('다그 파이어'),
  summary: ko('파이어 스트라토스가 사람형으로 변형하고 파이어 엔(다이도우지 엔)이 융합합체한 붉은 거대 로봇. 작중 첫 융합합체 로봇입니다.'), note: ko(DAG),
  forms: [{ id: 'robot', kind: 'robot', name: ko('로봇 형태') }],
  weapons: W([['스파크 플래시', '헤드라이트에서 쏘는 광탄.']]),
  sources: [N('en', '개요'), JA('ダグファイヤー')] });
for (const [id, nm, ja, en, kdub, desc] of [
  ['fire-jumbo', '파이어 점보', 'ファイヤージャンボ', 'Fire Jumbo', '파이어 점보', '점보 제트기를 바탕으로 만든 다그 비클. 좌우 카고베이와 중앙 격납 공간에 다른 비클을 싣고 나릅니다. 30화에서 아크 성인 요새를 부수려고 희생되었다가 38화에서 부활합니다.'],
  ['fire-ladder', '파이어 래더', 'ファイヤーラダー', 'Fire Ladder', '파이어 소방차', '사다리 소방차를 바탕으로 만든 다그 비클.'],
  ['fire-rescue', '파이어 레스큐', 'ファイヤーレスキュー', 'Fire Rescue', '파이어 구급차', '구급차를 바탕으로 만든 다그 비클.'],
  ['fire-shovel', '파이어 쇼벨', 'ファイヤーショベル', 'Fire Shovel', '파워 포크레인', '굴삭기를 바탕으로 만든 다그 비클. 31화에서 파이어 점보를 잃은 다그 파이어를 구하러 나타났습니다. 국내판은 「파워 포크레인·파이어 포크레인·파이어 굴삭기」를 섞어 불렀습니다.']
]) U({ id, name: { ko: nm, ja, en }, role: 'support', group: ko('파이어 비클'), dubNames: S(kdub), summary: ko(desc), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('비클') }], sources: [N(id === 'fire-shovel' ? 'pd' : 'fd', '개요 · 한국판 명칭'), JA(ja)] });
U({ id: 'fire-dagwon', name: { ko: '파이어 다그온', ja: 'ファイヤーダグオン', en: 'Fire Dagwon' }, role: 'combination', group: ko('파이어 비클'), isCombination: true, combineName: { ko: '화염합체', ja: '火炎合体' }, voiceKo: '엄태국', dubNames: S('파이어 다그온'),
  summary: ko('다그 파이어를 중심으로 파이어 점보·래더·레스큐가 화염합체한 붉은 거대 로봇(2화부터). 공중전에 강하며 파이어 점보를 잃기 전까지 주전력이었습니다.'),
  members: [{ unit: 'fire-jumbo', slot: ko('몸체 대부분'), color: '#ff5d5d' }, { unit: 'fire-rescue', slot: ko('팔뚝 (좌우 중 한쪽)'), color: '#4fd1ff' }, { unit: 'fire-ladder', slot: ko('팔뚝 (좌우 중 한쪽)'), color: '#f6b73c' }, { unit: 'dag-fire', slot: ko('가슴 안 (비클 형태로 격납)'), color: '#ff9ad5' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태') }],
  combineNote: ko('파이어 점보가 몸체 대부분으로 변형하고, 좌우 팔뚝에 파이어 레스큐·래더가 붙으며, 비클 형태로 돌아간 다그 파이어가 가슴 안에 격납됩니다(위키백과 일본어판). 원문은 「좌우 팔뚝에 각각 레스큐·래더」로 적고 있어 좌우 대응은 확인 중입니다.'),
  guides: ['fire-dagwon-structure'],
  sources: [N('fd', '개요'), JA('ファイヤーダグオン')] });
U({ id: 'power-dagwon', name: { ko: '파워 다그온', ja: 'パワーダグオン', en: 'Power Dagwon' }, role: 'combination', group: ko('파이어 비클'), isCombination: true, combineName: { ko: '강력합체', ja: '剛力合体' }, voiceKo: '엄태국',
  summary: ko('다그 파이어와 파이어 쇼벨이 강력합체한 로봇(31화). 다그온 중 손꼽히는 파워로, 오른팔 쇼벨 암을 자유롭게 씁니다. 비행은 못 하지만 하반신만 비클로 돌린 「파워 탱크 모드」가 있습니다.'),
  members: [{ unit: 'fire-shovel', slot: ko('몸체'), color: '#f6b73c' }, { unit: 'dag-fire', slot: ko('가슴 안 (로봇 형태 그대로 격납)'), color: '#ff5d5d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태') }, { id: 'tank', kind: 'vehicle', name: ko('파워 탱크 모드') }],
  sources: [N('pd', '개요'), JA('パワーダグオン')] });
U({ id: 'super-fire-dagwon', name: { ko: '슈퍼 파이어 다그온', ja: 'スーパーファイヤーダグオン', en: 'Super Fire Dagwon' }, role: 'combination', group: ko('파이어 비클'), isCombination: true, combineName: { ko: '초화염합체', ja: '超火炎合体' }, voiceKo: '엄태국',
  summary: ko('파이어 다그온과 파워 다그온이 초화염합체한 작중 최강의 용자(41화 첫 합체, 총 3회 등장). 엔의 체력을 크게 소모해 전투 후 의식을 잃을 정도라 최후의 수단으로만 씁니다. 국내판 45화에서는 「강력화염합체」로 현지화했습니다.'),
  members: [{ unit: 'fire-dagwon', slot: ko('본체'), color: '#ff5d5d' }, { unit: 'power-dagwon', slot: ko('등·팔뚝·양발·가슴·머리 강화 파츠'), color: '#f6b73c' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태') }],
  combineNote: ko('다그 베이스의 초화염합체 광파를 받은 뒤 파워 다그온과 파이어 점보가 등을 맞대고 합체하고, 파이어 점보가 변형하며 분리된 파워 다그온이 등·팔뚝·양발·가슴·머리의 강화 파츠로 파이어 다그온에 장착됩니다(위키백과 일본어판).'),
  weapons: W([['트라이앵글 크리스마스 빔', '필살기. 크리스마스에 방영되지 않은 국내판에서는 「트라이앵글 빔」으로 불렀습니다.', { finisher: true, dub: { sbs: '트라이앵글 빔' } }]]),
  guides: ['super-fire-dagwon-structure'],
  sources: [N('sfd', '개요 · 무장'), JA('スーパーファイヤーダグオン')] });

// 라이너 비클
const LT = ko('라이너 팀은 신칸센 등 열차형 다그 비클과 융합합체합니다. 국내판 1화에서 열차가 「무궁화 열차」로 바뀌었고, 「아머」는 「파워」로 바뀌었습니다. 라이너 팀의 국내 이름은 나대포를 빼면 순우리말입니다(바다·나무·나래).');
for (const [lid, lnm, lja, len, lmodel, rid, rnm, rja, ren, rk, specs, desc, voiceKo] of [
  ['turbo-liner', '터보 라이너', 'ターボライナー', 'Turbo Liner', '신칸센 300계 (노조미)', 'dag-turbo', '다그 터보', 'ダグターボ', 'Dag Turbo', '다그 터보', BP(10.9, 22.5, 480.0, [sp('jump', '도약력', 135, 'm')], 28000), '터보 카이(히로세 카이)가 융합한 파란 로봇(3화부터). 등의 타이어를 가시 타이어로 바꿔 던집니다.', '홍성헌'],
  ['armor-liner', '아머 라이너', 'アーマーライナー', 'Armor Liner', '신칸센 E1계 (Max 야마비코)', 'dag-armor', '다그 아머', 'ダグアーマー', 'Dag Armor', '다그 파워', BP(10.7, 26, 170.0, [sp('jump', '도약력', 120, 'm')], 33000), '아머 신(사와무라 신)이 융합한 초록 로봇(3화부터).', '한호웅'],
  ['wing-liner', '윙 라이너', 'ウイングライナー', 'Wing Liner', '신칸센 400계 (츠바사)', 'dag-wing', '다그 윙', 'ダグウイング', 'Dag Wing', '다그 윙', BP(10.7, 19.5, 180.0, [sp('flight', '비행 속도', 'M3.2', '')], 25000), '윙 요쿠(카자마츠리 요쿠)가 융합한 은색 로봇(3화부터). 융합합체 로봇 중 비행 속도가 가장 빠릅니다.', '변영희'],
  ['drill-liner', '드릴 라이너', 'ドリルライナー', 'Drill Liner', 'C62형 증기 기관차', 'dag-drill', '다그 드릴', 'ダグドリル', 'Dag Drill', '다그 드릴', BP(10.8, 32, 150.0, [sp('jump', '도약력', 110, 'm')], 42000), '드릴 게키(쿠로이와 게키)가 융합한 검은 로봇(20화부터). 콕핏과 가슴 위치가 달라 열차 앞부분이 변형한 동체에서 융합합니다.', '이원준']
]) {
  U({ id: lid, name: { ko: lnm, ja: lja, en: len }, role: 'support', group: ko('라이너 팀'), summary: ko(`${lmodel}을(를) 모델로 한 열차형 다그 비클. 라이너형 비클은 모두 비행할 수 있습니다.`), note: LT, forms: [{ id: 'vehicle', kind: 'vehicle', name: ko(lmodel) }], sources: [N('liner', '개요'), JA(lja)] });
  U({ id: rid, name: { ko: rnm, ja: rja, en: ren }, role: 'main', group: ko('라이너 팀'), voiceKo, dubNames: S(rk), summary: ko(desc), note: LT,
    forms: [{ id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs }], transformNote: ko('융합합체 위치는 머리입니다(다그 드릴은 동체 앞부분).'), sources: [N('liner', '개요'), JA(rja)] });
}
U({ id: 'liner-dagwon', name: { ko: '라이너 다그온', ja: 'ライナーダグオン', en: 'Liner Dagwon' }, role: 'combination', group: ko('라이너 팀'), isCombination: true, combineName: { ko: '중련합체', ja: '重連合体' }, voiceKo: '홍성헌',
  summary: ko('라이너 팀 초기 3인이 중련합체한 로봇(4화부터). 머리 디자인은 다그 터보이며 주 인격은 카이입니다. 신은 처음에 「합체하면 나와 요쿠는 네 손발일 뿐」이라며 반발했습니다.'),
  members: [{ unit: 'dag-turbo', slot: ko('머리·몸통·왼팔'), color: '#4fd1ff' }, { unit: 'dag-armor', slot: ko('오른쪽 어깨·오른팔·오른쪽 다리'), color: '#9be15d' }, { unit: 'dag-wing', slot: ko('왼쪽 어깨·왼쪽 다리·백팩'), color: '#c7d2e0' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: BP(20.5, 68, 450.0, [sp('flight', '비행 속도', 'M5.0', '')], 265000) }],
  guides: ['liner-dagwon-structure'],
  sources: [N('ld', '개요'), JA('ライナーダグオン')] });
U({ id: 'super-liner-dagwon', name: { ko: '슈퍼 라이너 다그온', ja: 'スーパーライナーダグオン', en: 'Super Liner Dagwon' }, role: 'combination', group: ko('라이너 팀'), isCombination: true, combineName: { ko: '초중련합체', ja: '超重連合体' }, voiceKo: '홍성헌',
  summary: ko('라이너 다그온과 다그 드릴이 초중련합체한 로봇(21화부터). 파워를 중심으로 강화되었고 발바닥에서 미끄럼 방지 돌기를 낼 수 있습니다.'),
  members: [{ unit: 'liner-dagwon', slot: ko('본체'), color: '#4fd1ff' }, { unit: 'dag-drill', slot: ko('오른쪽 어깨 드릴·가슴 좌우 증가 파츠·발 파츠'), color: '#8a9bb8' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: BP(24.5, 110, 520.0, [sp('flight', '비행 속도', 'M10', '')], 400000) }],
  weapons: W([['라이너 스파이럴', '오른쪽 어깨 드릴을 회전시켜 나선 빔을 쏘는 필살기.', { finisher: true }]]),
  guides: ['super-liner-dagwon-structure'],
  sources: [N('sld', '개요'), JA('スーパーライナーダグオン')] });

// 섀도우 비클
U({ id: 'shadow-jet', name: { ko: '섀도우 제트', ja: 'シャドージェット', en: 'Shadow Jet' }, role: 'support', group: ko('섀도우 비클'), summary: ko('F-15 이글을 모델로 한 다그 비클. 기수에 검 「카게무라사키」(국내명 보랏빛 그림자 섀도우 검)를 수납합니다.'), forms: [{ id: 'jet', kind: 'jet', name: ko('제트기 (F-15)') }], sources: [N('shadow', '무장'), JA('シャドージェット')] });
U({ id: 'dag-shadow', name: { ko: '다그 섀도우', ja: 'ダグシャドー', en: 'Dag Shadow' }, role: 'main', group: ko('섀도우 비클'), voiceKo: '김민석', dubNames: S('다그 섀도우'),
  summary: ko('섀도우 류(하시바 류)가 섀도우 제트와 융합합체한 보라색 로봇(6화부터). 기수가 분리된 뒤 나오는 머리에서 융합합니다. 용 형태 「섀도우 드래곤」으로 변형합니다.'),
  forms: [{ id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: BP(10.8, 18.0, 190.0, [sp('flight', '비행 속도', 'M1.9', '')], 29000) }, { id: 'dragon', kind: 'beast', name: ko('섀도우 드래곤') }],
  weapons: W([['카게무라사키', '섀도우 제트 기수에 수납한 검.', { dub: { sbs: '보랏빛 그림자 섀도우 검' } }]]),
  sources: [N('shadow', '개요'), JA('ダグシャドー')] });
U({ id: 'shadow-guard', name: { ko: '섀도우 가드', ja: 'シャドーガード', en: 'Shadow Guard' }, role: 'support', group: ko('섀도우 비클'),
  summary: ko('다그온을 돕는 동물형 거대 메카 3체(가드 타이거·가드 울프·가드 호크).'), forms: [{ id: 'tiger', kind: 'beast', name: ko('가드 타이거') }, { id: 'wolf', kind: 'beast', name: ko('가드 울프') }, { id: 'hawk', kind: 'beast', name: ko('가드 호크') }], sources: [JA('シャドーガード')] });
U({ id: 'shadow-dagwon', name: { ko: '섀도우 다그온', ja: 'シャドーダグオン', en: 'Shadow Dagwon' }, role: 'combination', group: ko('섀도우 비클'), isCombination: true, combineName: { ko: '기수합체', ja: '機獣合体' }, voiceKo: '김민석',
  summary: ko('다그 섀도우와 섀도우 가드가 기수합체(국내판 수호합체)한 보라색 로봇(7화부터).'),
  members: [{ unit: 'dag-shadow', slot: ko('몸통·다리'), color: '#a78bfa' }, { unit: 'shadow-guard', slot: ko('가드 타이거: 왼팔·왼발 / 가드 울프: 오른팔·오른발 / 가드 호크: 날개'), color: '#f6b73c' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: BP(20.3, 63.6, 420.0, [sp('flight', '비행 속도', 'M5.2', '')], 255000) }],
  guides: ['shadow-dagwon-structure'],
  sources: [N('shadow', '개요'), JA('シャドーダグオン')] });

// 썬더 비클
U({ id: 'thunder-bike', name: { ko: '썬더 바이크', ja: 'サンダーバイク', en: 'Thunder Bike' }, role: 'support', group: ko('썬더 비클'), summary: ko('사이드카를 모델로 한 다그 비클(35화부터). 평소엔 작지만 융합합체 때 다른 로봇과 같은 크기가 됩니다.'), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('사이드카') }], sources: [JA('サンダーバイク')] });
U({ id: 'dag-thunder', name: { ko: '다그 썬더', ja: 'ダグサンダー', en: 'Dag Thunder' }, role: 'main', group: ko('썬더 비클'), voiceKo: '이미자', summary: ko('썬더 라이(우츠미 라이)가 썬더 바이크와 융합합체한 노란 로봇(35화부터).'),
  forms: [{ id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: BP(10.6, 19.0, 220.0, [sp('jump', '도약력', 165, 'm')], 24000) }], sources: [N('thunder', '개요'), JA('ダグサンダー')] });
U({ id: 'thunder-shuttle', name: { ko: '썬더 셔틀', ja: 'サンダーシャトル', en: 'Thunder Shuttle' }, role: 'support', group: ko('썬더 비클'), dubNames: S('썬더 우주선'), summary: ko('우주왕복선 오비터를 모델로 한 다그 비클(34화부터).'), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('우주왕복선') }], sources: [N('thunder', '개요'), JA('サンダーシャトル')] });
U({ id: 'thunder-dagwon', name: { ko: '썬더 다그온', ja: 'サンダーダグオン', en: 'Thunder Dagwon' }, role: 'combination', group: ko('썬더 비클'), isCombination: true, combineName: { ko: '뇌명합체', ja: '雷鳴合体' }, voiceKo: '이미자',
  summary: ko('다그 썬더와 썬더 셔틀이 뇌명합체(국내판 번개합체)한 노란 로봇(36화부터). 원판의 「Come here! 썬더 셔틀!」은 국내판에서 「와라, 썬더 우주선!」이 되었습니다.'),
  members: [{ unit: 'thunder-shuttle', slot: ko('몸체'), color: '#f6b73c' }, { unit: 'dag-thunder', slot: ko('등 파츠'), color: '#ffd23f' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: BP(20.7, 58.5, 440.0, [sp('flight', '비행 속도', 'M5.8', '')], 270000) }],
  weapons: W([['썬더 건 + 조인트 라이플', '썬더 건(방아쇠)과 조인트 라이플(총신)을 합친 총.']]),
  guides: ['thunder-dagwon-structure'],
  sources: [N('thunder', '개요'), JA('サンダーダグオン')] });

// 기타 아군
U({ id: 'lian', name: { ko: '라이안', ja: 'ライアン', en: 'Lian' }, role: 'support', group: ko('다그온 협력자'), voiceKo: '장성호', dubNames: S('라이언'),
  summary: ko('장검 「라이오 소드」로 변형하는 로봇. 늘었다 줄었다 하는 성질로 등신대부터 거대전까지 대응합니다.'),
  forms: [{ id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: BP(10.7, 18.5, 190.0, [sp('jump', '도약력', 160, 'm'), sp('flight', '비행 속도', 'M3.5', '', { note: ko('검 형태') })], 30000) }, { id: 'sword', kind: 'weapon', name: ko('라이오 소드') }], sources: [N('lian', '개요'), JA('ライアン')] });
U({ id: 'gunkid', name: { ko: '건키드', ja: 'ガンキッド', en: 'Gunkid' }, role: 'support', group: ko('다그온 협력자'), voiceKo: '은영선',
  summary: ko('기계식물 메카쥬 성인이 만든 건드로이드 T96(23~24화). 로봇·전투기 「키드 파이터」·전차 「키드 탱크」·대포 「무한포」로 4단 변형하며, 무한포는 파이어 다그온 등이 듭니다. 성우는 토베 마리아와 같습니다.'),
  forms: [{ id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: BP(10.1, 27.5, 160.0, [sp('jump', '도약력', 130, 'm'), sp('flight', '비행 속도', 'M2.3', '', { note: ko('키드 파이터') })], 36000) }, { id: 'fighter', kind: 'jet', name: ko('키드 파이터') }, { id: 'tank', kind: 'vehicle', name: ko('키드 탱크') }, { id: 'cannon', kind: 'weapon', name: ko('무한포') }], sources: [N('gunkid', '개요'), JA('ガンキッド')] });
U({ id: 'dag-base', name: { ko: '다그 베이스', ja: 'ダグベース', en: 'Dag Base' }, role: 'other', group: ko('다그온 기지'),
  summary: ko('다그온의 기지. 제노사이드 전에서 엔이 항공모함 모드와 초융합합체하며 숨겨진 전투 모드로 변형했습니다. 최종 결전에서 다그 광파 배리어로 산카이 시를 지켰습니다.'), forms: [{ id: 'carrier', kind: 'vehicle', name: ko('항공모함 모드') }, { id: 'battle', kind: 'robot', name: ko('전투 모드') }], sources: [N('base', '개요'), JA('ダグベース')] });

// 적: 사르갓소 죄수 우주인 (나무위키 「용자지령 다그온/우주인」 목록)
const E = (o) => U({ side: 'enemy', role: 'grunt', ...o });
const aliens = [
  ['1', '샌들 성인', '우주 모래먼지'], ['2·8·16·31', '자고스 성인', '우주개미'], ['3', '갤런 성인', '액체 생명체'], ['4', '데스펄스 성인', '우주 선인(仙人)'], ['5', '일렉트론 성인', '우주 전인(電人)'],
  ['6', '카오스 성인', '우주 유령'], ['7', '공격원반 고소사', '공격 원반'], ['7·44', '간수 가드로이드', '사르갓소 간수'], ['8', '모그넬', '폭수(爆睡) 우주수'], ['9', '가라버드 성인 & 잠자', '우주 조인 & 우주곤충'],
  ['10', '킬러드 성인', '흡수 우주인'], ['12', '아르마 성인', '우주 철수(鐵獸)'], ['13', '와일디 & 와일돈', '은하 수인 & 은하괴수'], ['14', '그리핀 & 로드 성인', '성수와 성수 조련사'], ['15', '서큐버스', '우주 마녀'],
  ['17', '피닉스 성인', '우주 염인(炎人)'], ['18', '반다 성인', '우주 유령선'], ['19', '시드 성인 & 드란고란', '우주 식물과 식물수'], ['20', '누벨 성인', '우주 상인'], ['21', '휴드론 성인', '사신 우주인. 쓰러진 우주인들을 강화해 부활시킴'],
  ['22', '데모스', '우주의 악마'], ['23·24', '메카쥬 성인', '기계식물. 건드로이드 T96(건키드)을 만듦'], ['25', '캬멜론', '우주 아메바'], ['26', '데막카 성인', '우주의 파괴자'], ['27', '마우저 성인', '우주쥐 (국내 표기 마우스 성인으로도)'],
  ['28', '파이더 성인', '우주 거미'], ['29', '라돈파 성인', '공포 우주인'], ['31', '퀸 자고스', '자고스 성인의 여왕'], ['32', '데스캅', '흉악 우주 경관'], ['33', '훗토바 성인', '태풍 우주인'],
  ['34', '패트 성인', '요새 우주인'], ['35', '사바라스 성인', '우주 어인(魚人)'], ['36', '펄스 성인', '전파 우주인'], ['37', '트럭커 성인', '폭주 우주인'], ['38', '슈라', '우주의 아수라'],
  ['41', '제르마', '패배한 우주인들을 합성한 합성 우주인. 슈퍼 파이어 다그온에게 패배'], ['43', '봄버 성인', '폭탄 우주인']
];
aliens.forEach(([ep, k, desc], i) => E({ id: `dw-alien-${i + 1}`, name: { ko: k }, summary: ko(`${ep}화 등장. ${desc}.`), sources: [N('aliens', '말단 범죄자')] }));

// 인물
const C = [];
const P = (o) => C.push({ verification: 'checking', ...o });
const dagChar = (id, ko_, ja, en, kname, vko, related, desc, key) => P({ id, name: { ko: ko_, ja, en }, side: 'ally', role: id === 'en-daidoji' ? 'protagonist' : 'other', voiceKo: { sbs: vko }, dubNames: S(kname), related, desc: ko(desc), sources: [N(key, '개요')] });
dagChar('en-daidoji', '다이도우지 엔', '大堂寺 炎', 'En Daidoji', '강열', '엄태국', ['dag-fire', 'fire-dagwon', 'super-fire-dagwon'], '산카이 고교 2학년으로 다그온 팀 리더. 파이어 엔으로 변신해 불꽃 공격을 쓰고, 새 형태 「파이어 버드」로 날 수 있습니다.', 'en');
dagChar('kai-hirose', '히로세 카이', '広瀬 海', 'Kai Hirose', '한바다', '홍성헌', ['dag-turbo', 'liner-dagwon'], '터보 카이로 변신하는 라이너 팀 리더. 라이너 다그온의 주 인격입니다.', 'kai');
dagChar('shin-sawamura', '사와무라 신', '沢邑 森', 'Shin Sawamura', '전나무', '한호웅', ['dag-armor'], '아머 신으로 변신합니다. 국내판은 원판보다 경박한 톤입니다.', 'shin');
dagChar('yoku-kazamatsuri', '카자마츠리 요쿠', '風祭 翼', 'Yoku Kazamatsuri', '김나래', '변영희', ['dag-wing'], '윙 요쿠로 변신합니다. 변신 후 이름은 국내판에서 「윙 나래」입니다.', 'yoku');
dagChar('geki-kuroiwa', '쿠로이와 게키', '黒岩 激', 'Geki Kuroiwa', '나대포', '이원준', ['dag-drill'], '풍운 고교 학생으로 드릴 게키로 변신합니다. 괴력의 격투가이며 어깨 아머로 머리를 덮는 드릴 모드가 있습니다. 변신 후 국내명은 「드릴 대포」.', 'geki');
dagChar('ryu-hashiba', '하시바 류', '刃柴 竜', 'Ryu Hashiba', '장룡', '김민석', ['dag-shadow', 'shadow-dagwon'], '섀도우 류로 변신합니다. 병원에 있는 여동생 미나코(국내판 장미나)를 위해 방과 후 아르바이트를 합니다.', 'ryu');
dagChar('rai-utsumi', '우츠미 라이', '宇津美 雷', 'Rai Utsumi', '라이', '이미자', ['dag-thunder', 'thunder-dagwon'], '썬더 라이로 변신하며, 독수리 형태 「썬더 이글」로 변형할 수 있습니다. 국내판은 성을 빼고 「라이」로 불렀습니다.', 'rai');
P({ id: 'galaxy-luna', name: { ko: '갤럭시 루나', ja: 'ギャラクシールナ', en: 'Galaxy Luna' }, side: 'ally', role: 'other', voiceKo: { sbs: '김상현' }, desc: ko('다그 커맨더 대신 가슴의 크리스탈로 변신하는 여성 전사. 다그 텍터를 발밑부터 차례로 장착합니다.'), sources: [N('luna', '개요'), N('main', '기타 설정')] });
P({ id: 'maria-tobe', name: { ko: '토베 마리아', ja: '戸部 真理亜', en: 'Maria Tobe' }, side: 'ally', role: 'other', voiceKo: { sbs: '은영선' }, dubNames: S('민마리아'), desc: ko('히로인. 동생 토베 마나부는 다그온과 교류합니다.'), sources: [N('maria', '개요')] });
P({ id: 'hido', name: { ko: '히도', en: 'Hido' }, side: 'enemy', role: 'leader', dubNames: S('히드'), desc: ko('와루가이아 3형제(국내명 와르가이아 3형제)의 막내. 처음에는 혼자 지구에서 활동하며 다그온을 쓰러뜨릴 우주인을 골라 보냈습니다.'), sources: [N('waru', '구성원 › 히도')] });
P({ id: 'gedo', name: { ko: '게도', en: 'Gedo' }, side: 'enemy', role: 'leader', dubNames: S('게드'), desc: ko('와루가이아 3형제의 한 명.'), sources: [N('waru', '구성원 › 게도')] });
P({ id: 'mado', name: { ko: '마도', en: 'Mado' }, side: 'enemy', role: 'leader', desc: ko('와루가이아 3형제의 한 명. 45화에서 다그온과의 마지막 결전에 나서며 트라이앵글 크리스마스 빔에 쓰러집니다. 국내명은 확인 중입니다.'), sources: [N('waru', '구성원 › 마도'), N('genocide', '개요')] });
P({ id: 'genocide', name: { ko: '초생명체 제노사이드', ja: 'ジェノサイド', en: 'Genocide' }, side: 'enemy', role: 'final_boss', voiceKo: { sbs: '한호웅' },
  desc: ko('진 최종 보스. 운석에 붙어 수억 년을 떠돌다 우주감옥 사르갓소에 들러붙어 모든 것을 장악하고, 세뇌 장치로 죄수들을 뒤에서 조종한 흑막입니다. 46화에서 슈퍼 라이너 다그온을 삼키고 지구와 융합하려 합니다.'), sources: [N('genocide', '개요')] });
P({ id: 'ark-seijin', name: { ko: '아크 성인', ja: 'アーク星人', en: 'Ark' }, side: 'enemy', role: 'villain', desc: ko('사르갓소의 간부급 우주인(7·11·25·30·39화). 누가 침략하든 상관하지 않았습니다. 30화에서 엔이 아크 성을 부수려고 파이어 점보를 희생시켰습니다.'), sources: [N('aliens', '간부급')] });

const d = {
  id: 'dagwon',
  nameNote: ko('기본 표시 이름은 SBS 더빙판(로봇용사 다그온) 명칭이며 원작 음역을 함께 적습니다. 작중 무대 「산카이 시」는 국내판에서 「강산시」입니다.'),
  overview: {
    primaryDub: 'sbs',
    synopsis: ko('우주의 악당을 가둔 감옥 「사르갓소」에서 반란이 일어나 감옥째로 지구를 노립니다. 브레이브 성인은 산카이 고교의 고등학생들에게 다그온의 힘을 맡기고, 이들은 강화복을 입고 다그 비클과 융합합체해 사르갓소의 우주인들과 싸웁니다.'),
    broadcast: { start: '1996-02-03', end: '1997-01-25', episodes: 48, network: { ko: '나고야 TV 제작 · TV 아사히 계열', ja: '名古屋テレビ・テレビ朝日系列' }, slot: { ko: '토요일 17:00 (일본 시간)' } },
    koreanReleases: [
      { version: 'sbs', label: ko('SBS판'), title: ko('로봇용사 다그온'), channel: 'SBS (8개 지역민방 포함)', period: '2001-11-27 ~ 2002-07-16', note: ko('매주 화요일 오후 6시 15분. 번역 박순아/박주이, 녹음 연출 김성환. 2002 월드컵 등으로 결방이 잦았습니다. 손오공이 VHS를 냈고 2006년 재능방송에서 재방영했습니다.'), verification: 'checking', sources: [N('main', '해외 공개 › 대한민국'), { id: 'wp-ko-dagwon', locator: '도입부' }] }
    ],
    production: ko('나고야 TV · 도큐 에이전시 · 선라이즈'),
    staff: [{ role: ko('감독'), name: '望月智充' }, { role: ko('메카 디자인'), name: '大河原邦男' }, { role: ko('음악'), name: '矢野立美' }],
    facts: [
      ko('용자 시리즈 7번째 작품. 「다그온」은 주역 로봇만이 아니라 모든 용자를 가리키는 이름입니다.'),
      ko('인간 주인공이 직접 용자 로봇이 되는 「융합합체」 컨셉으로, 주인공들이 고등학생인 학원물 요소가 더해졌습니다.'),
      ko('작중 무대는 1996~1997년 시즈오카현을 모델로 한 산카이 시입니다.'),
      ko('다그온 메카 가운데 고글을 쓴 기체가 하나도 없고, 눈 색은 라이너 팀이 주황, 나머지가 초록입니다.')
    ],
    basis: 'secondary', verification: 'checking',
    sources: [N('main', '개요 · 특징 · 설정 · 해외 공개'), JA('정보상자')]
  },
  characters: C, units,
  guides: ['fire-dagwon-structure', 'super-fire-dagwon-structure', 'liner-dagwon-structure', 'super-liner-dagwon-structure', 'shadow-dagwon-structure', 'thunder-dagwon-structure']
};
const others = new Set();
for (const f of fs.readdirSync('data/series')) if (f !== 'dagwon.json') for (const u of JSON.parse(fs.readFileSync('data/series/' + f, 'utf8')).units) others.add(u.id);
applyCleanup(d); // 2026-12-14 정리(이미지 없는 적군·파이널 다그온 제외, 가드 형태, 민혁) — 다시 생성해도 같은 결과
validateSeries(d, others);
writeJSON('data/series/dagwon.json', d);
activateSeries('dagwon', { sources: [JA('정보상자'), N('main', '정보상자')] });
console.log('dagwon units', units.length, 'chars', C.length);
