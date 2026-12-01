// 황금용자 골드란 (국내 방영명: 황금로봇 골드런) 데이터 생성
// 근거: 나무위키(우선, 국내 명칭·구성) · 위키백과 일본어판(정보상자 제원·일본어 명칭)
import fs from 'node:fs';
import { ko, sp, W, dub, namuRefs, writeJSON, activateSeries, validateSeries } from './build-lib.mjs';

const N = namuRefs({
  main: '황금용자 골드란', dran: '드란', goldran: '골드란', sky: '스카이 골드란', great: '그레이트 골드란', golgon: '골곤',
  sorakage: '소라카게', leon: '레온(황금용자 골드란)', lk: '레온 카이저', adv: '어드벤저', shark: '캡틴 샤크',
  silver: '실버 나이츠', silverion: '실버리온', god: '갓 실버리온', stone: '파워스톤(황금용자 골드란)',
  walter: '월터 왈자크', sirius: '시리어스 왈자크', treasure: '트레저 왈자크', sharanra: '샤란라 시스루',
  usarin: '우사린 Mk2', dg: '데스개리건', sodra: '소드라 시리즈', maria: '마리아(황금용자 골드란)', kids: '드란의 아이들'
});
const JA = (loc) => ({ id: 'wp-ja-goldran', locator: loc });
const K = (v) => dub({ kbs: v });
const LEG = '레젠드라(국내명 라젠드라)의 용자는 창조신이 만든 존재로, 파워스톤에 봉인되어 있다가 깨운 사람을 주인으로 섬깁니다. 같은 색 파워스톤의 용자끼리 합체할 수 있습니다. 국내판에서는 「용자」를 「영웅」으로 번역했습니다.';

const units = [];
const U = (o) => { units.push({ side: 'ally', basis: 'secondary', verification: 'checking', ...o }); return o; };
const spec = (arr) => arr.map(([k, l, v, u, n]) => sp(k, l, v, u, n ? { note: ko(n) } : {}));

// 황금용자 (빨간 파워스톤)
U({ id: 'dran', name: { ko: '드란', ja: 'ドラン', en: 'Dran' }, role: 'main', group: ko('황금용자 (빨간 파워스톤)'), voice: '成田剣', voiceKo: '이규화', dubNames: K('드란'),
  summary: ko('「황금검사」 드란. 사무라이의 마음을 가진 주인공 용자로, 주인공 3인방을 「주인」이라 부릅니다. 무장은 용아검 한 자루뿐이고 원거리 무기가 없습니다.'), note: ko(LEG),
  forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('비클 모드'), specs: spec([['length', '전장', 4.8, 'm'], ['speed', '최고 속도', 380.5, 'km/h']]) }, { id: 'robot', kind: 'robot', name: ko('로봇 모드'), specs: spec([['height', '전고', 10.0, 'm'], ['weight', '중량', 12.2, 't'], ['speed', '주행 속도', 68.5, 'km/h'], ['jump', '점프력', 78.5, 'm'], ['power', '최대 출력', 15000, '마력', '나무위키 정보상자']]) }],
  transformNote: ko('기존 경찰차 주인공 용자와 앞뒤가 반대인 변형입니다. 보닛 부분이 상반신, 차체 후미가 다리가 됩니다. 골드란 합체 때는 드란의 다리가 가슴이 됩니다(나무위키).'),
  weapons: W([['용아검', '드란의 유일한 무장인 검.', { ja: '竜牙剣', dub: { kbs: '드래곤 검' } }], ['번개베기', '용아검 필살기.', { finisher: true, ja: '稲妻斬り', dub: { kbs: '드래곤 검 천둥번개' } }]]),
  sources: [N('dran', '개요 · 특징 · 정보상자'), JA('ドラン')] });
U({ id: 'golgon', name: { ko: '골곤', ja: 'ゴルゴン', en: 'Golgon' }, role: 'support', group: ko('황금용자 (빨간 파워스톤)'), dubNames: K('울트라 골드'),
  summary: ko('「황금룡」 골곤. 드란의 황금 공룡형 서포트 메카로 입에서 불을 뿜습니다. 의사는 있지만 말은 못 하며 드란만 알아듣습니다. 용자 시리즈 최초로 거대 비클이 아닌 동물형 서포트 메카입니다.'),
  forms: [{ id: 'beast', kind: 'beast', name: ko('황금룡'), specs: spec([['length', '전장', 18.6, 'm'], ['weight', '중량', 25.6, 't'], ['speed', '속도', 88.9, 'km/h']]) }],
  transformNote: ko('골드란 합체 때 드란(가슴)을 제외한 몸체 대부분이 됩니다. 처음엔 땅을 가르고 나타났고, 우주에서는 드란 가슴의 붉은 코어에서 소환됩니다.'),
  sources: [N('golgon', '개요 · 특징'), JA('ゴルゴン')] });
U({ id: 'goldran', name: { ko: '골드란', ja: 'ゴルドラン', en: 'Goldran' }, role: 'combination', group: ko('황금용자 (빨간 파워스톤)'), isCombination: true, combineName: { ko: '황금합체', ja: '黄金合体' }, voice: '成田剣', voiceKo: '이규화', dubNames: K('골드런'),
  summary: ko('드란이 골곤과 황금합체한 주역 용자. 용 형상의 황금 갑주를 두른 무사로, 시리즈에서 드문 전신 금빛 주역입니다. 국내판에서는 「울트라 골드! 황금합체다!」 같은 구호를 씁니다.'),
  members: [{ unit: 'dran', slot: ko('가슴 (드란의 다리)'), color: '#ff5d5d' }, { unit: 'golgon', slot: ko('몸체 대부분'), color: '#f6b73c' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: spec([['height', '전고', 20.0, 'm'], ['weight', '중량', 37.8, 't'], ['speed', '속도', 115.8, 'km/h'], ['jump', '점프력', 198.6, 'm']]) }],
  weapons: W([['슈퍼 용아검', '용아검의 거대화 버전. 용자 시리즈 주역 검 중 유일한 외날입니다.', { dub: { kbs: '슈퍼 드래곤 검' } }], ['일도양단참', '슈퍼 용아검으로 적을 가르는 필살기.', { finisher: true, ja: '一刀両断斬り' }], ['숄더 발칸', '어깨 발칸.'], ['암 슈터', '팔의 사격 무장.'], ['레그 버스터', '다리의 사격 무장.'], ['일제 소사', '전 무장 일제 사격.']]),
  guides: ['goldran-structure'],
  sources: [N('goldran', '개요 · 특징'), N('dran', '특징'), JA('ゴルドラン')] });
U({ id: 'sorakage', name: { ko: '소라카게', ja: '空影', en: 'Sorakage' }, role: 'support', group: ko('황금용자 (빨간 파워스톤)'), voiceKo: '유해무', dubNames: K('스카이호크'),
  summary: ko('「황금닌자」 소라카게. 닌자 모티브로 매 형태(비스트 모드)로 변신하며, 6번째로 깨어났습니다. 제멋대로인 츤데레 성격이며 합체 후에도 인격이 따로 남아 수시로 분리하기도 합니다.'),
  forms: [{ id: 'bird', kind: 'beast', name: ko('비스트 모드 (매)'), specs: spec([['length', '전장', 13.5, 'm'], ['flight', '비행 속도', '마하 5.2', '']]) }, { id: 'robot', kind: 'robot', name: ko('로봇 모드'), specs: spec([['height', '전고', 10.2, 'm'], ['weight', '중량', 10.5, 't'], ['speed', '주행 속도', 95.6, 'km/h'], ['flight', '비행 속도', '마하 4.2', ''], ['jump', '점프력', 190.6, 'm'], ['power', '최대 출력', 12500, '마력', '나무위키 정보상자']]) }],
  transformNote: ko('스카이 골드란 합체 때 골드란의 날개(백팩)로 변형해 등에 붙습니다. 마징가 Z의 제트 스크랜더와 같은 역할입니다.'),
  weapons: W([['카게 런처', '어깨에서 전개해 쏘는 무장.'], ['비상검', '새 꼬리가 변형한 검.'], ['수리검', '표창.'], ['사슬낫', '근접 무기.']]),
  sources: [N('sorakage', '개요 · 특징 · 정보상자'), JA('空影')] });
U({ id: 'sky-goldran', name: { ko: '스카이 골드란', ja: 'スカイゴルドラン', en: 'Sky Goldran' }, role: 'combination', group: ko('황금용자 (빨간 파워스톤)'), isCombination: true, combineName: ko('대공합체'), voiceKo: '이규화',
  summary: ko('골드란에 소라카게가 날개로 합체한 형태(15화 첫 등장). 비행 능력을 얻었으며, 어깨의 카게 런처에서 초전자 스톰을 쏜 뒤 질풍신뢰참으로 마무리하는 것이 주 패턴입니다.'),
  members: [{ unit: 'goldran', slot: ko('본체'), color: '#f6b73c' }, { unit: 'sorakage', slot: ko('날개 (등)'), color: '#4fd1ff' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: spec([['height', '전고', 20.0, 'm'], ['weight', '중량', 48.3, 't'], ['speed', '주행 속도', 125.5, 'km/h'], ['flight', '비행 속도', 'M6.7', ''], ['jump', '점프력', 275.2, 'm']]) }],
  weapons: W([['초전자 스톰', '카게 런처에서 쏘는 회오리로 적을 묶습니다.', { ja: '超電磁ストーム' }], ['질풍신뢰참', '슈퍼 용아검 필살기.', { finisher: true, ja: '疾風迅雷斬り' }], ['일제 소사', '전 무장 일제 사격.']]),
  guides: ['sky-goldran-structure'],
  sources: [N('sky', '개요 · 특징'), JA('スカイゴルドラン')] });
U({ id: 'leon', name: { ko: '레온', ja: 'レオン', en: 'Leon' }, role: 'main', group: ko('황금용자 (빨간 파워스톤)'), voiceKo: '이재용', dubNames: K('황금사자 레온'),
  summary: ko('「황금장군」 레온. 장군의 마음을 가진 용자로 고풍스러운 말투를 씁니다. 국내판에서는 처음 「사자왕」으로 소개되다가 「황금사자 레온」이 되었고, 자신을 「맹수들의 제왕」이라 소개합니다.'),
  forms: [{ id: 'jet', kind: 'jet', name: ko('제트 모드'), specs: spec([['length', '전장', 12.5, 'm'], ['flight', '비행 속도', '마하 9.8', '']]) }, { id: 'robot', kind: 'robot', name: ko('로봇 모드'), specs: spec([['height', '전고', 10.0, 'm'], ['weight', '중량', 11.7, 't'], ['speed', '주행 속도', 56.3, 'km/h'], ['flight', '비행 속도', '마하 5.3', ''], ['jump', '점프력', 95.2, 'm'], ['power', '최대 출력', 16000, '마력', '나무위키 정보상자']]) }],
  weapons: W([['나기나타 소드', '언월도형 검.', { ja: 'ナギナタソード' }], ['풍차의 태도', '필살기.', { finisher: true, ja: '風車の太刀' }]]),
  sources: [N('leon', '개요 · 제원 정보'), JA('レオン')] });
U({ id: 'kaiser-gr', name: { ko: '카이저', ja: 'カイザー', en: 'Kaiser' }, role: 'support', group: ko('황금용자 (빨간 파워스톤)'),
  summary: ko('「황금수」 카이저. 레온이 불러 수왕합체하는 짐승형 메카입니다. 꼬리는 카이저 건이 됩니다.'),
  forms: [{ id: 'beast', kind: 'beast', name: ko('황금수'), specs: spec([['length', '전장', 16.2, 'm'], ['weight', '중량', 28.2, 't'], ['speed', '속도', 255.3, 'km/h']]) }],
  transformNote: ko('그레이트 골드란 합체 때 머리는 가슴의 사자 머리, 하반신은 확장된 발이 되고, 상반신과 꼬리는 활 「그레이트 아처리」가 됩니다.'),
  sources: [N('lk', '개요 · 특징'), N('great', '특징'), JA('カイザー')] });
U({ id: 'leon-kaiser', name: { ko: '레온 카이저', ja: 'レオンカイザー', en: 'Leon Kaiser' }, role: 'combination', group: ko('황금용자 (빨간 파워스톤)'), isCombination: true, combineName: { ko: '수왕합체', ja: '獣王合体' }, voiceKo: '이재용',
  summary: ko('「황금대장군」 레온 카이저. 레온이 카이저와 수왕합체한 세컨드 주역 메카(28화). 시리어스의 로봇에게 모든 용자가 패한 위기에 드라마틱하게 등장했습니다. 소라카게와 합체하는 설정은 완구에만 있습니다.'),
  members: [{ unit: 'leon', slot: ko('확인 중'), color: '#f6b73c' }, { unit: 'kaiser-gr', slot: ko('확인 중'), color: '#ff5d5d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: spec([['height', '전고', 20.5, 'm'], ['weight', '중량', 39.3, 't'], ['speed', '주행 속도', 185.5, 'km/h'], ['jump', '점프력', 248.2, 'm']]) }],
  combineNote: ko('레온과 카이저가 각각 어느 부위를 맡는지는 열람한 자료에서 확인하지 못했습니다.'),
  weapons: W([['카이저 재벌린', '양쪽으로 가지가 뻗은 십문자창.'], ['카이저 건', '카이저의 꼬리가 변형한 총.'], ['카이저 미사일', '다리의 미사일.'], ['카이저 판', '부채.', { ja: 'カイザーファン' }], ['대성패', '카이저 재벌린을 휘둘러 창날 모양 에너지를 날리는 필살기.', { finisher: true, ja: '大成敗' }]]),
  sources: [N('lk', '개요 · 특징'), JA('レオンカイザー')] });
U({ id: 'great-goldran', name: { ko: '그레이트 골드란', ja: 'グレートゴルドラン', en: 'Great Goldran' }, role: 'combination', group: ko('황금용자 (빨간 파워스톤)'), isCombination: true, combineName: { ko: '황금수합체', ja: '黄金獣合体' }, voice: '成田剣', voiceKo: '이규화', dubNames: K('그레이트 골드런'),
  summary: ko('골드란·소라카게·레온 카이저 3대가 합체하는 최강 용자이자 레젠드라로 가는 길을 여는 열쇠. 반드시 3체가 합체해야 하는 유일한 최종 합체이며, 주인공 3인방의 마음이 하나가 되어야 합체할 수 있습니다. 가슴 사자 머리가 포효하는 마지막 용자입니다.'),
  members: [
    { unit: 'sky-goldran', slot: ko('본체'), color: '#f6b73c' },
    { unit: 'leon', slot: ko('스커트 (고간)'), color: '#ff5d5d' },
    { unit: 'kaiser-gr', slot: ko('가슴 사자 머리 · 확장된 발 · 활(상반신·꼬리)'), color: '#4fd1ff' }
  ],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: spec([['height', '전고', 26.2, 'm'], ['weight', '중량', 88.2, 't'], ['speed', '주행 속도', 236.5, 'km/h'], ['flight', '비행 속도', '마하 15.5', ''], ['jump', '점프력', 1560.8, 'm']]) }],
  combineNote: ko('레온 카이저가 레온과 카이저로 분리된 뒤, 레온은 스커트, 카이저의 머리는 가슴 장식, 하반신은 확장된 발이 되어 스카이 골드란에 붙습니다. 카이저의 머리를 뺀 상반신과 꼬리는 통째로 활 「그레이트 아처리」가 됩니다(나무위키).'),
  weapons: W([['그레이트 아처리', '레온 카이저 상반신이 변형한 거대한 활.', { dub: { kbs: '정의의 황금화살' } }], ['골든 애로우 · 파이널 슛', '등에서 전개되는 화살을 장전해 쏘는 필살기. 한 번도 막힌 적이 없습니다.', { finisher: true, dub: { kbs: '황금 사자의 화살 - 그레이트 파워' } }], ['그레이트 재벌린 소드', '검.'], ['그레이트 스타마인', '전 무장 일제 사격.', { finisher: true }], ['슈퍼 용아검', '41화에서 사용.']]),
  guides: ['great-goldran-structure'],
  sources: [N('great', '개요 · 특징 · 무장'), JA('グレートゴルドラン')] });

// 어드벤저 · 캡틴 샤크
U({ id: 'advenger', name: { ko: '어드벤저', ja: 'アドベンジャー', en: 'Advenger' }, role: 'support', group: ko('푸른 파워스톤'), voiceKo: '이재용',
  summary: ko('「강철무장」 어드벤저. C62형 증기 기관차에서 변형하는 용자로 주인공 3인방의 장거리 이동 수단이자 전초기지입니다. 현대 군인 모티브로 정의롭고 차분하며, 실버 나이츠를 뒤쪽 화물칸에 싣고 다닙니다. 「은하철도 999」 오마주입니다.'),
  forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('증기 기관차 (C62형)'), specs: spec([['length', '전장', 26.5, 'm'], ['speed', '최고 속도', 2550.5, 'km/h']]) }, { id: 'robot', kind: 'robot', name: ko('로봇 모드'), specs: spec([['height', '전고', 20.1, 'm'], ['weight', '중량', 38.2, 't'], ['speed', '주행 속도', 135.2, 'km/h'], ['jump', '점프력', 250.3, 'm'], ['power', '최대 출력', 96000, '마력', '나무위키 정보상자']]) }],
  weapons: W([['메가 라이플', '오른손 라이플.'], ['스마트 건', '오른팔 빔포.'], ['개틀링 샷', '연사 무장.'], ['헤드 플래셔 · 아이언 캐논 · 숄더 런처 · 풋 런처', '내장 무장(위키백과 일본어판).'], ['갤럭티카 버스터', '내장 필살 무장. 미라클 갤럭티카 버스터 때는 골드란이 이를 쥡니다.', { finisher: true }]]),
  sources: [N('adv', '개요 · 특징 · 무장'), JA('アドベンジャー')] });
U({ id: 'captain-shark', name: { ko: '캡틴 샤크', ja: 'キャプテンシャーク', en: 'Captain Shark' }, role: 'support', group: ko('노란 파워스톤'), voiceKo: '유해무',
  summary: ko('「해적전함」 캡틴 샤크. 레젠드라의 9번째이자 마지막 용자로, 달에 봉인되어 있던 비상용 용자입니다. 개과천선한 월터를 「선장」으로 모십니다. 다른 용자들이 모두 밀릴 때 압도적인 힘으로 해결하는 최강급 용자입니다.'),
  forms: [{ id: 'ship', kind: 'vehicle', name: ko('전함 모드 (상어형 우주전함)'), specs: spec([['length', '전장', 42.5, 'm'], ['flight', '비행 속도', '마하 15.5', '']]) }, { id: 'tank', kind: 'vehicle', name: ko('배틀 탱크'), specs: spec([['speed', '최고 속도', 546.5, 'km/h']]) }, { id: 'robot', kind: 'robot', name: ko('로봇 모드'), specs: spec([['height', '전고', 20.7, 'm'], ['weight', '중량', 68.3, 't'], ['speed', '주행 속도', 260.2, 'km/h'], ['jump', '점프력', 674.2, 'm'], ['power', '최대 출력', 1072000, '마력', '나무위키 정보상자']]) }],
  weapons: W([['숄더 캐논', '양 어깨 8문. 전함에서는 함포.'], ['캡틴 소드', '커틀러스. 휘두르기만 해도 대부분의 적을 격침합니다.'], ['16연장 스파이럴 런처', '연발 로켓.', { dub: { kbs: '16연발 회전 캐논포' } }], ['하이퍼 갤럭티카 버스터', '필살기.', { finisher: true }], ['미라클 갤럭티카 버스터', '어드벤저 등과 함께 쓰는 최강 합체 기술. 플래닛 버스터를 압도합니다.', { finisher: true }]]),
  sources: [N('shark', '개요 · 특징 · 무장 · 정보상자'), JA('キャプテンシャーク')] });

// 실버 나이츠 (초록 파워스톤)
const SK = ko('실버 나이츠(국내명 실버삼총사 → 실버사총사)는 서양 기사 모티브의 은색 용자들입니다. 일본판은 반도 나오키가 전원을 연기했고, 국내판은 모두 반말을 씁니다.');
for (const [id, nm, ja, en, vk, vehicle, vspec, rspec, slot, desc, ws] of [
  ['jet-silver', '제트 실버', 'ジェットシルバー', 'Jet Silver', '성완경', '전투기 (F-14)', [['length', '전장', 14.2, 'm'], ['flight', '비행 속도', '마하 5.5', '']], [['height', '전고', 10.1, 'm'], ['weight', '중량', 12.5, 't'], ['speed', '주행 속도', 60.6, 'km/h'], ['jump', '점프력', 90.6, 'm']], '실버리온·갓 실버리온의 복부', '「하늘의 기사」. 실버 나이츠의 리더이자 레젠드라 용자 중 최고의 신사. 자체 비행이 가능합니다.', [['제트 스피어', '랜스.'], ['제트 실드', '전투기 꼬리날개인 방패. 미사일 버드 체이서를 쏩니다.'], ['음속 찌르기', '필살기.', { finisher: true }]]],
  ['star-silver', '스타 실버', 'スターシルバー', 'Star Silver', '유해무', '경찰차 (페라리 테스타로사)', [['length', '전장', 4.5, 'm'], ['speed', '최고 속도', 395.5, 'km/h']], [['height', '전고', 10.2, 'm'], ['weight', '중량', 14.5, 't'], ['speed', '주행 속도', 80.3, 'km/h'], ['jump', '점프력', 75.2, 'm']], '실버리온·갓 실버리온의 머리·팔 (실버리온의 머리는 스타 실버에 내장)', '「별의 기사」. 로마 병사 모티브로 경박하고 다혈질입니다. 조연이면서 자동차형 주역 용자의 전형적 변형 방식(앞부분이 다리, 뒷부분이 어깨·팔)을 씁니다.', [['스타 소드', '장검.'], ['스타 실드', '엔진룸을 맡는 방패. 수갑 탄환 홀드 어택커를 쏩니다.'], ['유성베기', '필살기.', { finisher: true }]]],
  ['drill-silver', '드릴 실버', 'ドリルシルバー', 'Drill Silver', '서광재', '드릴 전차', [['length', '전장', 6.2, 'm'], ['speed', '최고 속도', 87.5, 'km/h']], [['height', '전고', 10.0, 'm'], ['weight', '중량', 17.2, 't'], ['speed', '주행 속도', 45.2, 'km/h'], ['jump', '점프력', 48.3, 'm']], '실버리온·갓 실버리온의 하체', '「대지의 기사」. 바이킹 모티브의 파워 파이터로 완고하고 도덕적입니다.', [['드릴 액스', '도끼.'], ['드릴 실드', '조종석을 맡는 방패. 드릴 탄환 스핀 런처를 쏩니다.'], ['대절단', '필살기.', { finisher: true }]]],
  ['fire-silver', '파이어 실버', 'ファイヤーシルバー', 'Fire Silver', null, '구급차', [['length', '전장', 4.8, 'm'], ['speed', '최고 속도', 269.3, 'km/h']], [['height', '전고', 10.1, 'm'], ['weight', '중량', 11.3, 't'], ['speed', '주행 속도', 66.3, 'km/h'], ['jump', '점프력', 88.9, 'm']], '갓 실버리온의 흉판·백팩·깔창 2개', '「불꽃의 기사」. 추가 멤버로, 합체 시 여러 파츠로 쪼개져 붙습니다. 합체 뱅크는 제이데커의 듀크 파이어 뱅크를 수정해 재활용했습니다.', [['파이어 보우건', '석궁.'], ['파이어 실드', '양팔 파츠로 만드는 불꽃 방어막.'], ['불꽃의 춤', '필살기.', { finisher: true }]]]
]) {
  U({ id, name: { ko: nm, ja, en }, role: 'support', group: ko('실버 나이츠 (실버삼총사)'), ...(vk ? { voiceKo: vk } : {}), summary: ko(desc), note: SK,
    forms: [{ id: 'vehicle', kind: 'vehicle', name: ko(vehicle), specs: spec(vspec) }, { id: 'robot', kind: 'robot', name: ko('로봇 모드'), specs: spec(rspec) }],
    transformNote: ko('합체 위치: ' + slot + '.'), weapons: W(ws), sources: [N('silver', '멤버'), N('god', '각주 (분할 구조)'), JA(ja)] });
}
U({ id: 'silverion', name: { ko: '실버리온', ja: 'シルバリオン', en: 'Silverion' }, role: 'combination', group: ko('실버 나이츠 (실버삼총사)'), isCombination: true, voiceKo: '성완경',
  summary: ko('실버 나이츠 3인이 합체한 형태. 추가 분리 없이 본체가 그대로 변형해 3단으로 쌓이는 구조입니다. 오래 잠들어 있던 탓에 첫 합체 상황이 우스꽝스러웠던 것으로 유명합니다.'),
  members: [{ unit: 'star-silver', slot: ko('머리·양팔'), color: '#4fd1ff' }, { unit: 'jet-silver', slot: ko('복부 (상반신 중 머리·팔 제외)'), color: '#9be15d' }, { unit: 'drill-silver', slot: ko('하반신 전체'), color: '#f6b73c' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: spec([['height', '전고', 20.3, 'm'], ['weight', '중량', 44.2, 't'], ['speed', '주행 속도', 185.6, 'km/h'], ['flight', '비행 속도', '마하 8.9', ''], ['jump', '점프력', 480.6, 'm']]) }],
  combineNote: ko('가슴 담당은 자료마다 다릅니다: 스타 실버 문단은 「머리와 가슴, 팔」, 각주는 제트 실버가 「상반신 중 머리와 팔을 뺀 나머지」를 맡는다고 적고 있습니다.'),
  weapons: W([['트라이 랜서', '창.'], ['트라이 실드', '방패.'], ['스파이럴 니킥 · 트윈 빔', '기술.'], ['트라이 피니시', '필살기.', { finisher: true }]]),
  guides: ['silverion-structure'],
  sources: [N('silverion', '개요'), N('god', '각주 (분할 구조)'), N('silver', '멤버'), JA('シルバリオン')] });
U({ id: 'god-silverion', name: { ko: '갓 실버리온', ja: 'ゴッドシルバリオン', en: 'God Silverion' }, role: 'combination', group: ko('실버 나이츠 (실버사총사)'), isCombination: true, voiceKo: '성완경', dubNames: K('슈퍼 실버리온'),
  summary: ko('실버리온에 파이어 실버가 합체한 최종 형태. 국내 방영명은 슈퍼 실버리온, 국내 완구 정발명은 가드 실버리온입니다.'),
  members: [{ unit: 'silverion', slot: ko('본체'), color: '#4fd1ff' }, { unit: 'fire-silver', slot: ko('흉판·백팩·깔창 2개'), color: '#ff5d5d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: spec([['height', '전고', 23.5, 'm'], ['weight', '중량', 55.5, 't'], ['speed', '주행 속도', 264.2, 'km/h'], ['flight', '비행 속도', '마하 8.9', ''], ['jump', '점프력', 1210.5, 'm']]) }],
  weapons: W([['트라이 랜서', '창.'], ['버닝 트라이 랜서', '불꽃 창.'], ['트윈 빔', '기술.'], ['갓 피니시', '필살기.', { finisher: true }]]),
  guides: ['god-silverion-structure'],
  sources: [N('god', '개요 · 각주'), N('silver', '파이어 실버'), JA('ゴッドシルバリオン')] });

// 적 · 기타 기체
const E = (o) => U({ side: 'enemy', role: 'villain-mech', ...o });
E({ id: 'death-garrygun', name: { ko: '데스개리건', ja: 'デスギャリガン', en: 'Death Garry Gun' }, dubNames: K('데스케리건'), pilots: ['walter-walzac'],
  summary: ko('월터의 두 번째 전함(12화 첫 등장). 커스텀 기어를 싣는 격납고 6개가 있고, 31화에서 처음으로 로봇 형태 「파이널 모드」로 변형했습니다. 이후 양산형으로 시리어스·트레저의 호위함이 됩니다. 사이버 데스개리건도 있습니다.'),
  forms: [{ id: 'ship', kind: 'vehicle', name: ko('전함') }, { id: 'robot', kind: 'robot', name: ko('파이널 모드 (지옥의 사자)') }],
  weapons: W([['이마 3연장 기관총', '내장 무장.'], ['손목 빔포', '양 손목.'], ['블래스터', '가슴에서 발사. 일격에 어드벤저를 전투불능으로 만듦.'], ['로켓 펀치', '갓 실버리온을 한 방에 제압.']]),
  sources: [N('dg', '개요 · 특징'), JA('デスギャリガン')] });
E({ id: 'usarin-mk2', name: { ko: '우사린 Mk2', ja: 'ウサリンMk-II', en: 'Usarin Mk-II' }, pilots: ['sharanra-seethrough'],
  summary: ko('샤란라가 조종하는 거대한 분홍 토끼 인형 로봇(16화 첫 등장, 약 20m). 용자 시리즈 최고의 개그 기체이자 단일 기체 최강급으로, 그레이트급을 빼면 대등한 용자가 없습니다. 힘의 근원은 「사랑」이라고 합니다.'),
  weapons: W([['캐롯 비트', '바구니의 당근 모양 비트 14기(설정화 기준).'], ['피코피코 해머', '뿅망치. 맞으면 용자들이 격추됩니다.']]),
  sources: [N('usarin', '개요 · 특징 · 무장'), JA('ウサリンMk-II')] });
const enemies = [
  ['zazorigan', '자조리건', 'ザゾリガン', '스콜피건', '월터의 첫 전함. 11화에서 파괴.'],
  ['revivaron', '리바이바론', 'リバイバロン', '검은 독수리 1호', '월터가 시리어스를 막으려 할 때 카넬이 몰래 빼돌려 둔 제트기 변형 기체.'],
  ['waldran', '월트란', 'ワルドラン', '블랙 킹스톤', '「암흑검사」 월트란. 27화.'],
  ['schwanstein', '슈반슈타인', 'シュヴァンシュタイン', '안드로메다', '시리어스의 기함. 함수에 지구 크기 행성을 파괴하는 「플래닛 버스터」를 장비.'],
  ['custom-gear', '커스텀 기어', 'カスタムギア', '카스텀 로봇 군단', '왈자크 공화제국의 양산형 전투 로봇. 이를 바탕으로 국지전용 커스텀기가 매회 등장합니다.'],
  ['excel-gear', '엑셀 기어', 'エクセルギア', null, '시리어스의 양산형 로봇. 커스텀 기어보다 고성능.'],
  ['missile-gear', '미사일 기어', 'ミサイルギア', null, '미사일 탱크에서 로봇으로 변형하는 양산형. 트랜스포머 샷 봄버의 색 변경판.'],
  ['death-mark', '항성간 탄도탄 데스마르크', '恒星間弾道弾デスマルク', '혹성간 탄도미사일 데스마르크', '왈자크 공화제국의 최종 병기이자 진 최종 보스 메카. 미라클 갤럭티카 버스터로도 쓰러뜨리지 못했습니다.']
];
for (const [id, k, ja, kdub, desc] of enemies) E({ id: `gr-${id}`, name: { ko: k, ja }, role: id === 'death-mark' ? 'final_boss' : 'villain-mech', ...(kdub ? { dubNames: K(kdub) } : {}), summary: ko(desc), sources: [N('main', '설정 › 왈자크 공화제국 기체'), JA(ja)] });
const gears = [
  ['1', '캐논가', '매드형'], ['2', '데저트론', '선풍기형'], ['3', '마린다', '잠수부형'], ['4', '소니클', '비행기형'], ['5', '터보라', '레이스 카형'], ['6', '시멘토스', '사무라이형'],
  ['7', '왈츠하이머 X', '전함형 (실버리온의 첫 상대)', '울프 하이퍼 X'], ['8', '람바다', '나무꾼형'], ['9', '케르마딕', '상어 잠수함'], ['10', '킹판판', '엔진 사무라이형'], ['12', '블리자도스', '에스키모형'],
  ['13', '사몬다', '다단 분리하는 총잡이형'], ['14', '플라즈마르스', '뇌신형'], ['15', '카마르다', '곤충형', '칼리만'], ['17', '기가폴리곤', '쿵푸형', '홍비홍 로봇'], ['18', '킹 조인트론', '지네형으로 합체', '킹 꿈틀리온'],
  ['19', '모그라이저', '두더지형'], ['20', '월키온', '총사형', '우르키온'], ['21', '헬 토마스', '증기 기관차형'], ['22', '메탈 사탄', '사신형'], ['23', '쉘 버스터', '소라형'], ['24', '스트라이커', '축구공형'],
  ['25', '단 골렘', '아르마딜로형'], ['28', '데스파이더', '거미형'], ['28', '노바', '골리앗 같은 거대 로봇 (시리어스)'], ['29', '메티아', '거머리형 (시리어스)'], ['30', '울티마', 'M.O.D.O.K.를 연상시키는 로봇 (시리어스)'],
  ['34', '솔벳', '시리어스 진영'], ['35', '뷔다겐', '불가사리형 메카 (시리어스)'], ['36', '바자르트', '원기둥으로 공격. 용자들 정보를 입력해 필살기를 파훼 (시리어스)'], ['38', '비스퀴트', '시리어스가 유일하게 직접 조종한 촉수 우주선'], ['40', '드라이엑', '피라미드형 우주선 (시리어스)']
];
gears.forEach(([ep, k, desc, kdub], i) => E({ id: `gr-gear-${i + 1}`, name: { ko: k }, role: 'grunt', ...(kdub ? { dubNames: K(kdub) } : {}), summary: ko(`${ep}화 등장. ${desc}.`), sources: [N('main', '설정 › 왈자크 공화제국 기체 (회차별 로봇)')] }));
U({ id: 'sodra-series', name: { ko: '소드라 시리즈', ja: 'ソドラ', en: 'Sodra series' }, side: 'enemy', role: 'villain-mech', dubNames: K('샌드라 시리즈'),
  summary: ko('소드라 별의 왕이 TV 애니를 보고 만든 짝퉁 용자들(37화). 원본보다 정확히 22% 강하며, 대표 기체 골소드란은 국내판에서 「날-샌드런」입니다. 하니와 얼굴로 팔다리를 늘려 연타하는 기술과 브레스트 캐논을 씁니다.'),
  sources: [N('sodra', '개요'), N('main', '특징'), JA('ゴルソドラン')] });

// 인물
const C = [];
const P = (o) => C.push({ verification: 'checking', ...o });
P({ id: 'takuya-harashima', name: { ko: '하라시마 타쿠야', ja: '原島 拓矢', en: 'Takuya Harashima' }, side: 'ally', role: 'protagonist', voiceKo: { kbs: '김정애' }, dubNames: K('팽이'),
  desc: ko('주인공 3인방의 리더격인 초등학교 6학년. 개그와 열혈 담당의 개구쟁이로 공부를 싫어합니다. 드란에게서 통신 배지 「골드 시버」를 받았습니다.'), sources: [N('main', '등장인물 › 주인공 3인방')] });
P({ id: 'kazuki-tokimura', name: { ko: '토키무라 카즈키', ja: '時村 和樹', en: 'Kazuki Tokimura' }, side: 'ally', role: 'protagonist', voiceKo: { kbs: '최수민' }, dubNames: K('솔개'),
  desc: ko('3인방의 브레인. 대학생 수준의 지식을 가진 천재로, 손전등 「골드 라이트」를 받았습니다.'), sources: [N('main', '등장인물 › 주인공 3인방')] });
P({ id: 'dai-suganuma', name: { ko: '스가누마 다이', ja: '須賀沼 大', en: 'Dai Suganuma' }, side: 'ally', role: 'protagonist', voiceKo: { kbs: '한인숙' }, dubNames: K('바우'),
  desc: ko('3인방의 기록·힘·상식 담당. 덩치가 크고 운동신경이 좋으며, 쌍안경 「골드 스코프」를 받았습니다.'), sources: [N('main', '등장인물 › 주인공 3인방')] });
P({ id: 'walter-walzac', name: { ko: '월터 왈자크', ja: 'ワルター・ワルザック', en: 'Walter Walzac' }, side: 'neutral', role: 'villain', voiceKo: { kbs: '강수진' }, dubNames: K('울프'), related: ['death-garrygun', 'captain-shark'],
  desc: ko('왈자크 공화제국 황태자로, 겉으로는 주일 대사지만 파워스톤을 노리고 커스텀 기어 부대를 직접 이끕니다. 이후 개과천선해 캡틴 샤크의 주인이 되며 사실상 또 하나의 주인공이 됩니다. 국내판은 용자물 주인공을 여러 번 맡은 강수진을 캐스팅했습니다.'), sources: [N('walter', '개요'), N('main', '해외 공개 › 대한민국'), N('shark', '특징')] });
P({ id: 'carnel-sangross', name: { ko: '카넬 상그로스', ja: 'カーネル・サングロス' }, side: 'enemy', role: 'villain', voiceKo: { kbs: '이근욱' },
  desc: ko('월터의 집사(60세). 처음엔 냉철했지만 점점 마음씨 좋은 할아버지가 됩니다. 이름은 커넬 샌더스와 수량 단위 그로스에서 왔습니다.'), sources: [N('main', '등장인물 › 왈자크 공화제국')] });
P({ id: 'sirius-walzac', name: { ko: '시리어스 왈자크', ja: 'シリアス・ワルザック', en: 'Sirius Walzac' }, side: 'enemy', role: 'leader', voiceKo: { kbs: '성완경' }, dubNames: K('시리어스 우르잭'),
  desc: ko('중간 보스. 월터의 동생으로 냉혹하며, 애완견 레이저(국내명 아폴로)에게만 마음을 엽니다. 기함 슈반슈타인을 지휘합니다.'), sources: [N('sirius', '개요')] });
P({ id: 'treasure-walzac', name: { ko: '트레저 왈자크', ja: 'トレジャー・ワルザック', en: 'Treasure Walzac' }, side: 'enemy', role: 'final_boss', voiceKo: { kbs: '유해무' }, dubNames: K('파트라 우르잭'),
  desc: ko('최종 보스. 왈자크 공화제국 황제로 두 아들을 앞세워 우주 정복을 노리는 흑막입니다. 용자 시리즈에서 유일하게 최종 보스와의 싸움이 결판나지 않고 끝납니다.'), sources: [N('treasure', '개요'), N('main', '특징')] });
P({ id: 'sharanra-seethrough', name: { ko: '샤란라 시스루', ja: 'シャランラ・シースルー', en: 'Sharanra Seethrough' }, side: 'neutral', role: 'other', dubNames: K('샬랄라 발바리'), related: ['usarin-mk2'],
  desc: ko('왈자크 공화국 대귀족 시스루 가의 딸로 월터를 맹목적으로 사랑합니다. 우사린 Mk2를 조종합니다.'), sources: [N('sharanra', '개요')] });
P({ id: 'maria-gr', name: { ko: '마리아', ja: 'マリア' }, side: 'ally', role: 'other', related: ['dran'],
  desc: ko('행성 로보랄드(국내판 로봇랜드)의 여성형 로봇. 다친 드란을 간호하다 드란과의 사이에 네 쌍둥이(드라타로·드라지로·드라사부로·드라요, 국내명 조조·모모·토토·보니)를 낳습니다.'), sources: [N('maria', '개요'), N('kids', '개요'), N('main', '기타 인물')] });

const d = {
  id: 'goldran',
  nameNote: ko('기본 표시 이름은 KBS 더빙판(황금로봇 골드런) 명칭이며 원작 음역을 함께 적습니다. 국내판은 「용자」를 「영웅」, 「레젠드라」를 「라젠드라」, 「왈자크」를 「우르잭」으로 바꿨습니다.'),
  overview: {
    primaryDub: 'kbs',
    synopsis: ko('초등학생 타쿠야·카즈키·다이는 우주를 새로 창조할 수 있다는 전설의 황금향 레젠드라로 가는 열쇠, 파워스톤에 봉인된 용자들을 깨웁니다. 파워스톤을 노리는 왈자크 공화제국의 월터와 함께 지구에서 우주로 무대를 넓혀 가는 코믹 판타지 모험물입니다.'),
    broadcast: { start: '1995-02-04', end: '1996-01-27', episodes: 48, network: { ko: '나고야 TV 제작 · TV 아사히 계열', ja: '名古屋テレビ・テレビ朝日系列' }, slot: { ko: '토요일 17:00 (일본 시간)' } },
    koreanReleases: [
      { version: 'kbs', label: ko('KBS판'), title: ko('황금로봇 골드런'), channel: 'KBS 2TV', period: '1998-07-30 ~ 1999-01-20', note: ko('수·목 오후 6시 40분. KBS 영상사업단 제작(번역 허상희, 연출 김웅종). 사무라이풍 디자인에도 방영되었습니다. 이후 손오공 VHS, 2003년 「New 황금로봇 골드런」, 2006년 DVD 3권으로 출시. 시작일은 7월 29일로 적은 자료도 있습니다.'), verification: 'disputed', sources: [N('main', '해외 공개 › 대한민국'), { id: 'wp-ko-goldran', locator: '정보상자 · 도입부' }] }
    ],
    production: ko('나고야 TV · 도큐 에이전시 · 선라이즈'),
    staff: [{ role: ko('감독'), name: '高松信司' }, { role: ko('캐릭터 디자인'), name: 'タカヤ ヒロトシ' }, { role: ko('메카 디자인'), name: '大河原邦男' }],
    facts: [
      ko('용자 시리즈 6번째 작품이자 타카마츠 3부작의 마지막. 지구 방위라는 틀을 깨고 판타지 모험과 개그를 전면에 내세웠으며, 처음으로 열린 결말로 끝났습니다.'),
      ko('파워스톤 색깔별로 용자가 나뉘며(빨강: 드란·소라카게·레온, 초록: 실버 나이츠, 파랑: 어드벤저, 노랑: 캡틴 샤크), 같은 색끼리 합체합니다.'),
      ko('중반부터 무대가 지구에서 우주로 바뀌는 첫 용자 작품입니다. 증기 기관차로 우주를 여행하는 설정은 「은하철도 999」, 캡틴 샤크는 「캡틴 하록」 오마주입니다.'),
      ko('적 왈자크 공화제국은 작품 끝까지 궤멸되지 않은 유일한 악의 조직입니다.')
    ],
    toyNotes: [ko('국내 구판 완구는 손오공이 타카라 라이선스로 생산했고, 적 메카 데스개리건까지 모두 정식 발매되었습니다. 드란 RC카도 나왔습니다.')],
    basis: 'secondary', verification: 'checking',
    sources: [N('main', '개요 · 특징 · 설정 · 해외 공개'), JA('정보상자')]
  },
  characters: C, units,
  guides: ['goldran-structure', 'sky-goldran-structure', 'great-goldran-structure', 'silverion-structure', 'god-silverion-structure']
};
const others = new Set();
for (const f of fs.readdirSync('data/series')) if (f !== 'goldran.json') for (const u of JSON.parse(fs.readFileSync('data/series/' + f, 'utf8')).units) others.add(u.id);
validateSeries(d, others);
writeJSON('data/series/goldran.json', d);
activateSeries('goldran', { sources: [JA('정보상자'), N('main', '정보상자')] });
console.log('goldran units', units.length, 'chars', C.length);
