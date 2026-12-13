// 용자 엑스카이저 데이터 생성 (국내 미수입 작품)
// 근거: 나무위키(우선) · 위키백과 일본어판(정보상자 제원·일본어 표기)
import fs from 'node:fs';
import { ko, sp, W, namuRefs, writeJSON, activateSeries, validateSeries } from './build-lib.mjs';
import { applyCleanup } from './exkaiser-2026-12-14.mjs';

const N = namuRefs({
  main: '용자 엑스카이저', ex: '엑스카이저', king: '킹 엑스카이저', dragon: '드래곤 카이저', great: '그레이트 엑스카이저', kaisers: '카이저스',
  raker: '레이커 브라더스', max: '맥스팀', loader: '킹 로더', geister: '우주해적 가이스터', dino: '다이노 가이스트'
});
const JA = (loc) => ({ id: 'wp-ja-exkaiser', locator: loc });
const units = [];
const U = (o) => { units.push({ side: 'ally', basis: 'secondary', verification: 'checking', group: ko('우주경찰 카이저스'), ...o }); return o; };
const KN = ko('카이저스는 육체가 없는 에너지 생명체 우주경찰로, 지구의 탈것에 융합해 몸을 얻습니다. 단독 변형 때는 「체인지 ○○!」, 합체 때는 「폼 업!」을 외칩니다. 스스로를 「용자」라 부르지는 않습니다.');

U({ id: 'exkaiser', name: { ko: '엑스카이저', ja: 'エクスカイザー', en: 'Exkaiser' }, role: 'main', voice: '速水奨',
  summary: ko('용자 시리즈 최초의 주인공 용자이자 우주경찰 카이저스의 리더. 호시카와 가의 낡은 스포츠카와 융합했으며, 정체는 코우타와 애견 마리오만 압니다. 주역 용자 기본형 중 무장이 가장 많고, 초능력도 지녔습니다.'), note: KN,
  forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('스포츠카'), specs: [sp('length', '전장', 5.2, 'm'), sp('speed', '최고 속도', 398.3, 'km/h')] }, { id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: [sp('height', '전고', 10.3, 'm'), sp('weight', '중량', 32.6, 't'), sp('speed', '주행 속도', 82.4, 'km/h'), sp('jump', '점프력', 142.2, 'm')] }],
  weapons: W([['제트 부메랑', '팔에서 발사하는 무장.'], ['스파이크 커터', '무장.']]),
  sources: [N('ex', '개요 · 특징 · 무장 · 능력'), JA('エクスカイザー')] });
U({ id: 'king-loader', name: { ko: '킹 로더', ja: 'キングローダー', en: 'King Loader' }, role: 'support',
  summary: ko('엑스카이저의 서포트 메카. 거대한 갑옷 형태로 변해 엑스카이저를 안에 들입니다. 한 번 가이스터에게 파괴된 뒤 수리되어 복귀했습니다.'), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('비클') }], sources: [N('loader', '개요'), N('king', '특징'), JA('キングローダー')] });
U({ id: 'king-exkaiser', name: { ko: '킹 엑스카이저', ja: 'キングエクスカイザー', en: 'King Exkaiser' }, role: 'combination', isCombination: true, combineName: ko('거대합체'), voice: '速水奨',
  summary: ko('엑스카이저가 킹 로더와 거대합체한 용자 시리즈 최초의 주역 합체 메카. 킹 로더가 갑옷이 되어 엑스카이저가 그 안에 들어가는 방식입니다. 날개가 있지만 비행은 못 하고 잠깐 호버링만 합니다.'),
  members: [{ unit: 'king-loader', slot: ko('갑옷 (몸체 전체)'), color: '#4fd1ff' }, { unit: 'exkaiser', slot: ko('내부 (갑옷 안에 수납)'), color: '#ff5d5d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 22.1, 'm'), sp('weight', '중량', 86.8, 't'), sp('speed', '주행 속도', 186.7, 'km/h'), sp('jump', '점프력', 378.5, 'm')] }],
  weapons: W([['카이저 소드', '오른쪽 다리에 수납한 필살검. 31화에서 나스카 지상화에 남겨진 새 카이저 소드를 얻습니다.'], ['카이저 블래스터', '자주 쓰는 무장.'], ['썬더 플래시', '불에 달군 카이저 소드로 카이저 플레임으로 묶은 적을 일도양단하는 필살기.', { finisher: true }]]),
  sources: [N('king', '개요 · 특징 · 무장'), JA('キングエクスカイザー')] });
U({ id: 'dragon-jet', name: { ko: '드래곤 제트', ja: 'ドラゴンジェット', en: 'Dragon Jet' }, role: 'support',
  summary: ko('엑스카이저의 두 번째 서포트 메카(제트기). 엑스카이저를 수납한 채 제트기 형태로도 변형합니다.'), forms: [{ id: 'jet', kind: 'jet', name: ko('제트기') }, { id: 'robot', kind: 'robot', name: ko('드래곤') }], sources: [N('dragon', '특징'), JA('ドラゴンジェット')] });
U({ id: 'dragon-kaiser', name: { ko: '드래곤 카이저', ja: 'ドラゴンカイザー', en: 'Dragon Kaiser' }, role: 'combination', isCombination: true, combineName: ko('거대합체'), voice: '速水奨',
  summary: ko('엑스카이저가 드래곤 제트에 수납되어 거대합체한 용자 시리즈 최초의 세컨드 주역 메카. 중국풍 무술가 모티브로 킹 엑스카이저보다 민첩하지만 힘은 약합니다. 로봇 형태에서는 날지 못합니다.'),
  members: [{ unit: 'dragon-jet', slot: ko('몸체 전체'), color: '#9be15d' }, { unit: 'exkaiser', slot: ko('내부 (수납)'), color: '#ff5d5d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태') }],
  weapons: W([['드래곤 빔', '이마의 초록 보석에서 쏘는 빔.'], ['드래곤 아처리', '활.']]),
  sources: [N('dragon', '개요 · 특징 · 무장'), JA('ドラゴンカイザー')] });
U({ id: 'great-exkaiser', name: { ko: '그레이트 엑스카이저', ja: 'グレートエクスカイザー', en: 'Great Exkaiser' }, role: 'combination', isCombination: true, combineName: ko('초거대합체'), voice: '速水奨',
  summary: ko('킹 엑스카이저와 드래곤 제트(드래곤)가 초거대합체한 형태(32화 첫 등장). 나스카 지상화에 선대 우주경찰이 남긴 힘을 깨우친 엑스카이저가 처음 합체에 성공했습니다. 역대 그레이트 합체 중 두 번째로 큰 32.9m. 합체 후 단 한 번도 지지 않았습니다.'),
  members: [{ unit: 'king-exkaiser', slot: ko('본체'), color: '#4fd1ff' }, { unit: 'dragon-jet', slot: ko('확인 중'), color: '#9be15d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 32.9, 'm')] }],
  combineNote: ko('드래곤 카이저로 먼저 싸우다 킹 로더를 불러 합체하는 패턴이 많았고, 후반에는 킹 로더와 드래곤 제트를 동시에 불러 바로 합체했습니다. 킹 엑스카이저와 드래곤으로 분리·재합체도 가능합니다. 드래곤 측의 담당 부위는 확인 중입니다.'),
  weapons: W([['그레이트 블래스터', '가슴 사자 입의 회오리 불꽃. 가장 자주 쓰는 무장.'], ['그레이트 캐논', '무장.'], ['그레이트 카이저 소드', '카이저 소드와 드래곤 아처리가 융합한 양손검. 한 손으로도 휘두릅니다.', { finisher: true }]]),
  sources: [N('great', '개요 · 특징 · 무장')] });
// 레이커 브라더스
for (const [id, nm, ja, en, hspec, slot] of [
  ['blue-raker', '블루 레이커', 'ブルーレイカー', 'Blue Raker', [11.2, 35.7, 558.9, 140.1], '좌반신 (합체 후 인격 담당)'],
  ['green-raker', '그린 레이커', 'グリーンレイカー', 'Green Raker', [10.8, 34.9, 549.7, 148.9], '우반신']
]) U({ id, name: { ko: nm, ja, en }, role: 'support', group: ko('레이커 브라더스'), summary: ko('신칸센에 융합한 쌍둥이 에너지 생명체.'), note: KN,
  forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('신칸센'), specs: [sp('length', '전장', 27.2, 'm'), sp('speed', '최고 속도', hspec[2], 'km/h')] }, { id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: [sp('height', '전고', hspec[0], 'm'), sp('weight', '중량', hspec[1], 't'), sp('jump', '점프력', hspec[3], 'm')] }],
  transformNote: ko('울트라 레이커 합체 위치: ' + slot + '.'), sources: [N('raker', '구성원 · 합체 형태'), JA(ja)] });
U({ id: 'ultra-raker', name: { ko: '울트라 레이커', ja: 'ウルトラレイカー', en: 'Ultra Raker' }, role: 'combination', group: ko('레이커 브라더스'), isCombination: true, combineName: ko('폼 업 (좌우합체)'),
  summary: ko('블루 레이커가 좌반신, 그린 레이커가 우반신이 되어 좌우합체한 형태. 색만 다른 두 로봇이 좌우 대칭으로 합체하는 용신로보 구조의 원조로, 「형이 머리, 동생이 가슴판 파츠를 가진다」고 서술되어 있으며 인격은 블루 레이커입니다.'),
  members: [{ unit: 'blue-raker', slot: ko('좌반신'), color: '#4fd1ff' }, { unit: 'green-raker', slot: ko('우반신'), color: '#9be15d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 21.3, 'm'), sp('weight', '중량', 70.6, 't'), sp('speed', '주행 속도', '386.3 / 698.9 (롤러 대시)', 'km/h'), sp('jump', '점프력', 246.4, 'm')] }],
  guides: ['ultra-raker-structure'],
  sources: [N('raker', '합체 형태 › 울트라 레이커'), JA('ウルトラレイカー')] });
// 맥스팀
for (const [id, nm, ja, en, vehicle, desc, slot] of [
  ['sky-max', '스카이 맥스', 'スカイマックス', 'Sky Max', '전투기 (F-18)', '맥스팀 리더. 냉정침착한 우등생 타입으로, 드래곤 제트를 빼면 유일하게 비행할 수 있는 카이저스 멤버입니다.', '머리·가슴·팔'],
  ['dash-max', '대시 맥스', 'ダッシュマックス', 'Dash Max', '경주용 자동차', '형님 같은 성격. 일이 없을 때는 레이싱 대회에 참가합니다.', '허리'],
  ['drill-max', '드릴 맥스', 'ドリルマックス', 'Drill Max', '드릴 전차', '상냥한 성격으로 카이저스 중 힘이 가장 세고 최연장자입니다.', '다리']
]) U({ id, name: { ko: nm, ja, en }, role: 'support', group: ko('맥스팀'), summary: ko(desc), note: KN, forms: [{ id: 'vehicle', kind: id === 'sky-max' ? 'jet' : 'vehicle', name: ko(vehicle) }, { id: 'robot', kind: 'robot', name: ko('로봇 형태') }], transformNote: ko('갓 맥스 합체 위치: ' + slot + '.'), sources: [N('max', '구성원'), JA(ja)] });
U({ id: 'god-max', name: { ko: '갓 맥스', ja: 'ゴッドマックス', en: 'God Max' }, role: 'combination', group: ko('맥스팀'), isCombination: true, combineName: ko('폼 업 (3체합체)'),
  summary: ko('스카이 맥스(머리·가슴·팔), 대시 맥스(허리), 드릴 맥스(다리)가 3체합체한 형태로 용자 시리즈 3인 합체 용자의 원조입니다. 합체 전 머리에 투구만 씌워 그대로 쓰는 유일한 보조 용자입니다. 인격은 스카이 맥스.'),
  members: [{ unit: 'sky-max', slot: ko('머리·가슴·팔'), color: '#4fd1ff' }, { unit: 'dash-max', slot: ko('허리'), color: '#ff5d5d' }, { unit: 'drill-max', slot: ko('다리'), color: '#f6b73c' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태') }],
  weapons: W([['합체검', '맥스팀 셋의 무기를 합친 거대검. 작중 미사용.']]),
  guides: ['god-max-structure'],
  sources: [N('max', '합체형태 › 갓 맥스'), JA('ゴッドマックス')] });

// 우주해적 가이스터
const E = (o) => U({ side: 'enemy', group: ko('우주해적 가이스터'), ...o });
E({ id: 'dino-geist', name: { ko: '다이노 가이스트', ja: 'ダイノガイスト', en: 'Dino Geist' }, role: 'final_boss',
  summary: ko('우주해적 가이스터의 수장이자 최종 보스. 박물관의 티라노사우루스 모형과 융합해 티라노사우루스·비행기·로봇의 세 형태로 변형합니다. 중반부터 직접 전선에 나서며, 그레이트 엑스카이저가 나와서야 겨우 우위를 점할 수 있었습니다. 최종화에서 달에서 그레이트 엑스카이저와 1:1로 싸웁니다.'),
  forms: [{ id: 'dino', kind: 'beast', name: ko('티라노사우루스') }, { id: 'jet', kind: 'jet', name: ko('비행기') }, { id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: [sp('height', '전고', 32.2, 'm'), sp('weight', '중량', 128.8, 't')] }],
  weapons: W([['다이노 블레이드', '등의 검 두 자루. 이도류로 쓰거나 손잡이를 합쳐 「다이노 트윈 블레이드」로 씁니다.'], ['다이노 캐논', '다리(공룡 모드에서는 어깨)의 중성자 빔 캐논.']]),
  sources: [N('dino', '개요 · 특징 · 무장'), JA('ダイノガイスト')] });
for (const [id, nm, ja, rank, dino] of [
  ['ptera-geist', '프테라 가이스트', 'プテラガイスト', '공장(空將)', '프테라노돈. 4장 중 유일하게 날 수 있으며 에너지 박스 개발자입니다.'],
  ['thunder-geist', '썬더 가이스트', 'サンダーガイスト', '해장(海將)', '브론토사우루스. 4장 중 가장 힘이 세고 수중전이 특기입니다.'],
  ['horn-geist', '혼 가이스트', 'ホーンガイスト', '육장(陸將)', '트리케라톱스. 지상 격투가 특기이며 지구에서 처음 엑스카이저와 싸웠습니다.'],
  ['armor-geist', '아머 가이스트', 'アーマーガイスト', '지장(地將)', '스테고사우루스. 화염·사격 공격이 특기입니다.']
]) E({ id, name: { ko: nm, ja }, role: 'leader', group: ko('가이스터 4장'), summary: ko(`가이스터 4장의 ${rank}. 지구에서 ${dino}`), forms: [{ id: 'beast', kind: 'beast', name: ko(dino.split('.')[0]) }, { id: 'robot', kind: 'robot', name: ko('로봇 형태') }], sources: [N('geister', '가이스터 4장'), JA(ja)] });
E({ id: 'mad-geister', name: { ko: '매드 가이스터', ja: 'マッドガイスター' }, role: 'villain-mech', isCombination: true, group: ko('가이스터 4장'),
  summary: ko('32화에서 가이스터 4장이 에너지 박스를 붙이고 합체한 형태. 설정상 킹 엑스카이저·드래곤 카이저보다 강하지만 의사가 통일되지 않아 제멋대로 움직였습니다.'),
  members: [{ unit: 'ptera-geist', slot: ko('머리·몸통·머리 옆 날개'), color: '#a78bfa' }, { unit: 'armor-geist', slot: ko('오른팔'), color: '#f6b73c' }, { unit: 'horn-geist', slot: ko('왼팔'), color: '#ff5d5d' }, { unit: 'thunder-geist', slot: ko('다리'), color: '#4fd1ff' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태') }],
  guides: ['mad-geister-structure'],
  sources: [N('geister', '합체 형태')] });
E({ id: 'pteder', name: { ko: '프테더' }, role: 'villain-mech', isCombination: true, group: ko('가이스터 4장'),
  summary: ko('매드 가이스터의 교훈을 살려 프테라 가이스트(날개·상반신)와 썬더 가이스트(하반신)가 합체한 켄타우로스형. 랜스를 씁니다.'),
  members: [{ unit: 'ptera-geist', slot: ko('날개·상반신'), color: '#a78bfa' }, { unit: 'thunder-geist', slot: ko('하반신'), color: '#4fd1ff' }], sources: [N('geister', '합체 형태')] });
E({ id: 'horn-armor', name: { ko: '혼 가이스트 + 아머 가이스트 합체형' }, role: 'villain-mech', isCombination: true, group: ko('가이스터 4장'),
  summary: ko('혼 가이스트의 상반신과 아머 가이스트의 하반신을 합친 듯한 합체 형태.'), note: ko('형태 이름은 확인 중입니다.'),
  members: [{ unit: 'horn-geist', slot: ko('상반신'), color: '#ff5d5d' }, { unit: 'armor-geist', slot: ko('하반신'), color: '#f6b73c' }], sources: [N('geister', '합체 형태')] });
E({ id: 'koumori', name: { ko: '코우모리' }, role: 'other', group: ko('우주해적 가이스터'), summary: ko('다이노 가이스트의 측근이자 지령 전달책인 박쥐형 로봇. 가이스터 로봇 중 유일하게 변형 기능이 없습니다.'), sources: [N('geister', '그 외')] });
E({ id: 'geister-robo', name: { ko: '가이스터 로보' }, role: 'grunt', group: ko('우주해적 가이스터'), summary: ko('가이스터가 물체에 에너지 박스를 붙여 AI와 구동 장치를 의사적으로 만들어 낸 마물 로봇의 총칭. 에너지 박스를 부수면 멈추지만 완전히 원래대로 돌아오지는 않습니다. 매회 다른 로봇이 등장합니다.'), sources: [N('geister', '가이스터 로보')] });

// 인물 (국내 미수입이라 원작 음역만 표기)
const C = [
  { id: 'kouta-hoshikawa', name: { ko: '호시카와 코우타', en: 'Kouta Hoshikawa' }, side: 'ally', role: 'protagonist', related: ['exkaiser'], desc: ko('용자 시리즈의 초대 주인공. 아사히다이 초등학교 3학년(9세)으로 스포츠를 좋아합니다. 엑스카이저의 정체를 아는 몇 안 되는 인물입니다.'), verification: 'checking', sources: [N('main', '등장인물')] },
  { id: 'kotomi', name: { ko: '코토미' }, side: 'ally', role: 'other', desc: ko('코우타의 동급생이자 용자 시리즈 초대 히로인. 피아노 연주가 특기입니다.'), verification: 'checking', sources: [N('main', '등장인물')] },
  { id: 'mario-ex', name: { ko: '마리오' }, side: 'ally', role: 'other', desc: ko('호시카와 가의 차우차우 계통 잡종견. 엑스카이저의 비밀을 아는 몇 안 되는 존재입니다.'), verification: 'checking', sources: [N('main', '등장인물')] }
];

const d = {
  id: 'exkaiser',
  nameNote: ko('국내에 수입·방영되지 않은 작품이라 국내 더빙 명칭이 없습니다. 원작 음역(나무위키 표기)으로 적습니다.'),
  overview: {
    synopsis: ko('인류의 보물을 노리는 우주해적 가이스터를 쫓아 지구에 온 우주경찰 카이저스. 리더 엑스카이저는 초등학생 호시카와 코우타네 자동차와 융합해 정체를 숨기고 함께 살며, 가이스터와 싸웁니다.'),
    broadcast: { start: '1990-02-03', end: '1991-01-26', episodes: 48, network: { ko: '나고야 TV 제작 · TV 아사히 계열', ja: '名古屋テレビ・テレビ朝日系列' }, slot: { ko: '토요일 17:30 (일본 시간)' } },
    koreanReleases: [],
    production: ko('나고야 TV · 도큐 에이전시 · 선라이즈'),
    staff: [{ role: ko('감독'), name: '谷田部勝義' }, { role: ko('메카 디자인'), name: '大河原邦男' }, { role: ko('음악'), name: '田中公平' }],
    facts: [
      ko('선라이즈가 새로 기획한 용자 시리즈의 첫 작품이자 야타베 3부작의 첫 작품입니다.'),
      ko('외계에서 온 형사가 지구의 탈것에 몸을 빌리고 소년과 교류하며, 패배 → 부활 → 새 서포트 메카 → 옛 서포트 메카와 합체(그레이트 합체)라는 시리즈의 공식을 세웠습니다.'),
      ko('우주「경찰」이지만 용자 시리즈에서 유일하게 경찰차로 변신하는 용자가 없는 작품입니다.'),
      ko('용자 시리즈 중 유일하게 음악 제작·주제가 발매가 킹 레코드입니다. 음악은 타나카 코헤이.'),
      ko('용자 시리즈 중 유일하게 한국에 수입되지 않았습니다. KBS가 수입을 계획했으나 스폰서 문제 등으로 무산되었다고 하며, 홍콩·대만에서도 방영되지 않았습니다(나무위키).')
    ],
    basis: 'secondary', verification: 'checking',
    sources: [N('main', '개요 · 특징 · 대한민국 방영 무산'), JA('정보상자')]
  },
  characters: C, units,
  guides: ['ultra-raker-structure', 'god-max-structure', 'mad-geister-structure']
};
const others = new Set();
for (const f of fs.readdirSync('data/series')) if (f !== 'exkaiser.json') for (const u of JSON.parse(fs.readFileSync('data/series/' + f, 'utf8')).units) others.add(u.id);
applyCleanup(d); // 2026-12-14 정리(이미지 없는 로봇 제외·원작 명칭·새 인물) — 다시 생성해도 같은 결과
validateSeries(d, others);
writeJSON('data/series/exkaiser.json', d);
activateSeries('exkaiser', { period: '1990-02-03 ~ 1991-01-26', sources: [JA('정보상자'), N('main', '정보상자')] });

// 주제가: 한국어판 없음 (근거 있음)
const tf = 'data/themes/exkaiser.json';
const t = JSON.parse(fs.readFileSync(tf, 'utf8'));
t.korean = { status: 'none', note: ko('용자 시리즈 중 유일하게 한국에 수입되지 않은 작품입니다(나무위키 「대한민국 방영 무산」). 한국어 더빙판과 한국어 주제가가 없습니다.'), sources: [N('main', '대한민국 방영 무산'), { id: 'wp-ko-exkaiser', locator: '국내 방영 기술 없음' }], versions: [] };
writeJSON(tf, t);
console.log('exkaiser units', units.length, 'chars', C.length);
