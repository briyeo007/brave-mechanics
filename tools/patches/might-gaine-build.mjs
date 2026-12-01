// 용자특급 마이트가인 데이터 생성 (나무위키 우선, 위키백과 일·영 교차 확인)
// 실행: node tools/patches/might-gaine-build.mjs
import fs from 'node:fs';
import { ko, sp, W, dub, namuRefs, writeJSON, activateSeries, validateSeries } from './build-lib.mjs';

const N = namuRefs({
  main: '용자특급 마이트가인', mg: '마이트가인', gaine: '가인(용자특급 마이트가인)', mk: '마이트카이저', gmg: '그레이트 마이트가인',
  divers: '다이버즈', bombers: '봄버즈', gunner: '마이트건너', station: '마이트스테이션', jdf: '조인트 드래곤 파이어',
  blackgaine: '블랙 가인', hiryu: '비룡(용자특급 마이트가인)', goryu: '굉룡(용자특급 마이트가인)',
  maito: '센푸지 마이토', sari: '요시나가 사리', hamada: '하마다 미츠히코', aoki: '아오키 케이이치로', izumi: '마츠바라 이즈미',
  noir: '블랙 느와르(용자특급 마이트가인)', exeve: '에그제브', purple: '퍼플(용자특급 마이트가인)', wolfgang: '볼프강 박사',
  joe: '라이바루 죠', yurius: '유리우스(용자특급 마이트가인)', hoi: '호이 코우 로우', catherine: '카트리느 비통', mifune: '쇼군 미후네'
});
const JA = { id: 'wp-ja-might-gaine', locator: '登場人物 · 登場メカ' };
const EN = (loc) => ({ id: 'wp-en-might-gaine', locator: loc });
const BOTH = (k) => dub({ video: k, kbs: k }); // 비디오판과 KBS판은 같은 더빙

const units = [];
const U = (o) => { units.push({ side: 'ally', basis: 'secondary', verification: 'checking', ...o }); return o; };

// ---------- 용자특급대 ----------
U({
  id: 'gaine', name: { ko: '가인', ja: 'ガイン', en: 'Gaine' }, role: 'main', group: ko('용자특급대 (용사특급부대)'),
  voice: '中村大樹', voiceKo: '이규화', dubNames: BOTH('가인'),
  summary: ko('초AI 「G(가인) 시스템」을 탑재한 용자특급대의 리더 격 로봇. 신칸센 300계 선두 차량에서 변형하며, 마이토의 파트너입니다. 성실하고 올곧은 성격이지만 한국판에서는 적을 깔보는 등 다소 껄렁한 말투로 해석되었습니다.'),
  forms: [
    { id: 'vehicle', kind: 'vehicle', name: ko('열차 형태 (신칸센 300계 선두차)'), specs: [] },
    { id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: [sp('height', '전고', 15, 'm'), sp('weight', '중량', 26.2, 't'), sp('speed', '주행 속도', 165, 'km/h'), sp('jump', '도약력', 160.2, 'm'), sp('power', '최대 출력', 150000, 'hp')] }
  ],
  transformNote: ko('마이트가인으로 합체할 때 왼팔이 됩니다(중심부가 아닌 한쪽 팔을 맡는 유일한 주역 용자).'),
  weapons: W([
    ['가인 샷', '오른쪽 허리의 빔건.'],
    ['가인 버스터', '다리에 장비한 캐논포. 가인은 쓰지 않았고 블랙 가인이 사용했습니다.'],
    ['가인 소드 (가칭)', '16화 블랙 가인과의 훈련에서만 나온 검.']
  ]),
  toyDiff: [{ aspect: ko('로봇 형태 비율'), anime: ko('균형 잡힌 인간형으로 그려집니다.'), toy: ko('DX는 팔을 담당하는 구조라 로봇 형태가 상자형이고, 다리에 마이트가인의 손을 수납해 통짜에 가깝습니다.'), basis: 'toy', verification: 'checking' }],
  sources: [N('gaine', '개요 · 무장 · 완구 · 정보상자'), JA]
});
U({
  id: 'might-wing', name: { ko: '마이트 윙', ja: 'マイトウイング', en: 'Might Wing' }, role: 'support', group: ko('용자특급대 (용사특급부대)'),
  summary: ko('신칸센 400계에서 변형하는 초전도 제트기. 마이토가 탑승하며, 석유 고갈로 항공기가 사라진 세계에서 완성 초기 유일하게 하늘을 나는 기체였습니다. 마이트카이저 완성 후 자동 조종으로 개조되었습니다.'),
  forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('열차 형태 (신칸센 400계)') }, { id: 'jet', kind: 'jet', name: ko('제트기 형태') }],
  transformNote: ko('마이트가인의 오른팔이 됩니다. 콕핏이 마이트가인의 입 부분으로 옮겨지지만 정확한 이동 과정은 묘사되지 않았습니다.'),
  sources: [N('mg', '구성 › 마이트 윙'), JA]
});
U({
  id: 'locomolizer', name: { ko: '로코모라이저', ja: 'ロコモライザー', en: 'Locomorizer' }, role: 'support', group: ko('용자특급대 (용사특급부대)'),
  summary: ko('거대한 증기 기관차형 서포트 메카. 뒤쪽에 열차 형태의 가인과 마이트 윙을 싣고, 물 위는 호버링으로 달립니다. 지구 어디든 3분 안에 갈 수 있다는 설정입니다. 23화에서 비룡과의 전투로 대파되었습니다.'),
  forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('증기 기관차 형태') }],
  transformNote: ko('마이트가인의 양팔을 뺀 나머지 모든 부분(머리·몸통·다리)이 됩니다.'),
  sources: [N('mg', '구성 › 로코모라이저'), JA]
});
U({
  id: 'might-gaine', name: { ko: '마이트가인', ja: 'マイトガイン', en: 'Might Gaine' }, role: 'combination', group: ko('용자특급대 (용사특급부대)'),
  isCombination: true, combineName: { ko: '특급합체 (렛츠 마이트가인!)', ja: '特急合体' }, voice: '中村大樹', voiceKo: '이규화', dubNames: BOTH('마이트가인'),
  pilots: ['maito-senpuji'],
  summary: ko('가인이 마이토의 마이트 윙, 로코모라이저와 특급합체한 주역 메카. 용자 시리즈 주역 최초로 인간 주인공이 머리 속 조종석에서 직접 조종합니다. 마이토가 지휘·무장·출력을, 가인이 기본 움직임을 맡습니다. 비행용이 아니어서 공중전에 약합니다.'),
  members: [
    { unit: 'gaine', slot: ko('왼팔'), color: '#4fd1ff' },
    { unit: 'might-wing', slot: ko('오른팔'), color: '#ff5d5d' },
    { unit: 'locomolizer', slot: ko('머리·몸통·다리 (나머지 전부)'), color: '#f6b73c' }
  ],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 25.0, 'm'), sp('weight', '중량', 104.7, 't'), sp('speed', '주행 속도', 680.0, 'km/h'), sp('jump', '도약력', 750.8, 'm'), sp('power', '최대 출력', 450000, '마력')] }],
  combineNote: ko('합체 때 세 기체가 공중에서 삼각 포메이션을 만들고 마이트가인 심볼이 나타납니다. 마이트카이저 등장 이후에는 자동 합체 프로그램으로 가인 혼자 「체인지」 구호로 합체할 수 있습니다. 한국판은 합체 BGM으로 오프닝 반주를 썼습니다.'),
  weapons: W([
    ['동륜검', '허리에 장비한 주 무장이자 필살검. 최종화에서는 양 허리에 두 자루를 차고 겹쳐 쓰기도 했습니다.', { ja: '動輪剣', dub: { video: '회전 회오리 검', kbs: '회전 회오리 검' } }],
    ['마이티 슬라이서', '백팩의 바퀴를 꺼내 던지면 날이 생겨 적을 벱니다.', { dub: { video: '마이티 회전톱날', kbs: '마이티 회전톱날' } }],
    ['마이티 발칸', '양 어깨의 발칸. 분당 6,000발.'],
    ['마이티 커터', '설명 미등록.'],
    ['시그널 빔', '신호등 모티브의 빔.'],
    ['세로 일문자베기', '동륜검을 가열하고 부스터로 뛰어올라 낙하하며 세로로 가르는 대표 필살기.', { finisher: true, ja: '縦一文字切り', dub: { video: '필살 번개 가르기', kbs: '필살 번개 가르기' } }],
    ['가로 일문자베기', '돌진하며 가로로 가릅니다.', { finisher: true, dub: { video: '필살 번개 가르기', kbs: '필살 번개 가르기' } }],
    ['십자베기', '가로로 가른 뒤 세로로 한 번 더.', { finisher: true, dub: { video: '필살 십자가르기', kbs: '필살 십자가르기' } }],
    ['더블 동륜검', '두 자루를 결합해 돌진하며 벱니다(최종화).', { finisher: true, dub: { video: '필살 번개 가르기', kbs: '필살 번개 가르기' } }]
  ]),
  toyDiff: [{ aspect: ko('동륜검 개수'), anime: ko('최종화에서 두 자루를 사용합니다.'), toy: ko('DX 일반판에는 한 자루만 들어 있습니다. 두 자루 설정이 최종화 제작 중 즉흥적으로 정해졌기 때문입니다.'), basis: 'toy', verification: 'checking' }],
  guides: ['might-gaine-structure'],
  sources: [N('mg', '개요 · 특징 · 구성 · 무장 · 정보상자'), N('main', '해외 공개 › 대한민국 (기술명 번역)'), JA]
});
for (const [id, nm, ja, desc, gm] of [
  ['kaiser-drill', '카이저 드릴', 'カイザードリル', '앞에 드릴을 단 견인차로 카이저 캐리어를 끕니다. 드릴은 무기(드릴 크래셔)로 쓰입니다.', '마이트카이저의 동체·허리 / 그레이트 마이트가인의 흉부'],
  ['kaiser-carrier', '카이저 캐리어', null, '카이저 1~5호기를 격납하는 화물 차량. 날개와 흉부·머리 장식이 달려 있습니다.', '마이트카이저의 날개·흉부 / 그레이트 마이트가인의 날개·머리 장식'],
  ['kaiser-1', '카이저 1호', 'カイザー1', '소형 정찰기.', '마이트카이저의 흉부·머리 / 그레이트 마이트가인의 앞 스커트'],
  ['kaiser-2', '카이저 2호', 'カイザー2', '지저 전차. 앞의 드릴은 4장의 블레이드를 이어 붙인 구조이며 발사할 수 있습니다.', '마이트카이저의 오른팔 / 그레이트 마이트가인의 왼쪽 팔뚝(가인과 합체)'],
  ['kaiser-3', '카이저 3호', 'カイザー3', '크롤러식 강력 크레인차.', '마이트카이저의 왼팔 / 그레이트 마이트가인의 오른쪽 팔뚝(마이트 윙과 합체)'],
  ['kaiser-4', '카이저 4호', 'カイザー4', '해저 탐사기.', '마이트카이저의 오른쪽 다리 / 그레이트 마이트가인의 왼쪽 발목'],
  ['kaiser-5', '카이저 5호', 'カイザー5', '슈퍼 불도저.', '마이트카이저의 왼발 / 그레이트 마이트가인의 오른쪽 발목']
]) {
  U({
    id, name: { ko: nm, ...(ja ? { ja } : {}), en: nm.replace('카이저 드릴', 'Kaiser Drill').replace('카이저 캐리어', 'Kaiser Carrier').replace(/카이저 (\d)호/, 'Kaiser $1') },
    role: 'support', group: ko('카이저 머신 · 드릴 특급'),
    summary: ko(desc), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('비클 형태') }],
    transformNote: ko('합체 위치: ' + gm + '. 합체 상태에서는 기체 번호 표기가 사라집니다.'),
    sources: [N('mk', '구성'), EN('Might Kaiser')]
  });
}
U({
  id: 'might-kaiser', name: { ko: '마이트카이저', ja: 'マイトカイザー', en: 'Might Kaiser' }, role: 'combination', group: ko('용자특급대 (용사특급부대)'),
  isCombination: true, dubNames: BOTH('마이트카이저'), pilots: ['maito-senpuji'],
  summary: ko('마이토가 직접 조종하는 후속기(24화 정식 참전). 초AI가 없는 유인 로봇으로, 드릴 특급(카이저 드릴 + 카이저 캐리어)에 실린 카이저 1~5호와 즉석에서 합체합니다. 마이트가인에 없는 비행 능력과 민첩성이 장점입니다.'),
  members: [
    { unit: 'kaiser-drill', slot: ko('동체·허리'), color: '#ff5d5d' },
    { unit: 'kaiser-carrier', slot: ko('날개·흉부'), color: '#8a9bb8' },
    { unit: 'kaiser-1', slot: ko('흉부·머리'), color: '#4fd1ff' },
    { unit: 'kaiser-2', slot: ko('오른팔'), color: '#f6b73c' },
    { unit: 'kaiser-3', slot: ko('왼팔'), color: '#9be15d' },
    { unit: 'kaiser-4', slot: ko('오른쪽 다리'), color: '#a78bfa' },
    { unit: 'kaiser-5', slot: ko('왼발(왼쪽 다리)'), color: '#ff9ad5' }
  ],
  forms: [
    { id: 'drill-express', kind: 'vehicle', name: ko('드릴 특급 (카이저 드릴 + 카이저 캐리어)'), desc: ko('자동 조종으로 무인 주행도 가능합니다.') },
    { id: 'kaiser-jet', kind: 'jet', name: ko('카이저 제트'), desc: ko('카이저 캐리어 없이 카이저 드릴과 카이저 머신들만 합체한 제트기 형태.') },
    { id: 'robot', kind: 'combined', name: ko('로봇 형태'), specs: [sp('height', '전고', 23.5, 'm'), sp('weight', '중량', 82.4, 't'), sp('speed', '주행 속도', 560.0, 'km/h'), sp('flight', '최대 비행 속도', '1,860.8km/h (M1.5)', ''), sp('jump', '도약력', 860.8, 'm'), sp('power', '최대 출력', 585000, '마력')] }
  ],
  combineNote: ko('카이저 드릴에서 드릴(드릴 크래셔)이 분리된 뒤 메카들이 합체하고, 머리는 카이저 드릴 안에서 올라옵니다(나무위키, 완구 STD 서술 참고). 카이저 캐리어는 합체 후 따로 사라졌다가 드릴 특급으로 돌아올 때 다시 나타납니다.'),
  weapons: W([
    ['카이저 스파이크', '오른팔 카이저 2호의 드릴을 미사일처럼 발사합니다.'],
    ['카이저 로드', '왼팔 카이저 3호의 크레인을 늘려 공격합니다.'],
    ['카이저 발칸', '몸통의 발칸. 분당 6,000발 이상.'],
    ['카이저 허리케인', '가슴의 수레바퀴에서 쏘는 회오리. 냉풍·열풍 두 종류.'],
    ['임펄스 어택', '설명 미등록.'],
    ['드릴 크래셔', '드릴 특급 앞의 드릴을 손에 끼워 공격하는 필살 무장. 다이아몬드의 10배 강도이며 발사도 가능합니다. 첫 등장 때 비룡을 일격에 격파했습니다.', { finisher: true, dub: { video: '드릴 분쇄기', kbs: '드릴 분쇄기' } }]
  ]),
  toyDiff: [{ aspect: ko('카이저 캐리어'), anime: ko('합체 후 캐리어는 따로 사라집니다.'), toy: ko('구판 DX에는 캐리어가 포함되어 합체 후 잉여로 남습니다. 서포트 메카가 개별 로봇 변형을 포기한 덕에 전체 균형은 좋은 편입니다.'), basis: 'toy', verification: 'checking' }],
  guides: ['might-kaiser-structure'],
  sources: [N('mk', '개요 · 특징 · 구성 · 무장 · 모형화 · 정보상자'), EN('Might Kaiser')]
});
U({
  id: 'might-gunner', name: { ko: '마이트거너', ja: 'マイトガンナー', en: 'Might Gunner' }, role: 'support', group: ko('용자특급대 (용사특급부대)'),
  voice: '鈴木勝美', voiceKo: '김소형',
  summary: ko('증기 기관차·퍼펙트 캐논·로봇으로 3단 변형하는 용자 시리즈 최초의 무기형 용자. 거칠고 터프한 저격수 컨셉으로, 가슴의 셀프 캐논은 500km 떨어진 표적을 오차 1cm로 맞힌다는 설정입니다. 퍼펙트 캐논으로 변신할 때는 「변형!」을 외칩니다.'),
  forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('증기 기관차 형태 (초전도포 운용 가능)') }, { id: 'robot', kind: 'robot', name: ko('로봇 형태') }, { id: 'cannon', kind: 'weapon', name: ko('퍼펙트 캐논') }],
  weapons: W([['셀프 캐논', '가슴의 주력 저격포.'], ['퍼펙트 캐논', '그레이트 마이트가인이 드는 필살 무장으로 변형합니다. 발사 연출은 우주전함 야마토의 파동포 오마주.', { finisher: true }]]),
  sources: [N('gunner', '개요 · 특징 · 모형화'), JA]
});
U({
  id: 'great-might-gaine', name: { ko: '그레이트 마이트가인', ja: 'グレートマイトガイン', en: 'Great Might Gaine' }, role: 'combination', group: ko('용자특급대 (용사특급부대)'),
  isCombination: true, combineName: ko('그레이트 합체'), voice: '中村大樹', voiceKo: '이규화', dubNames: BOTH('그레이트 마이트가인'), pilots: ['maito-senpuji'],
  summary: ko('마이트가인과 마이트카이저가 그레이트 합체한 최종 주역 메카. 역대 그레이트 합체 용자 중 가장 크며, 흉부에 사자 머리 같은 동물 문양이 없는 첫 그레이트 용자입니다. 마이트거너가 변형한 퍼펙트 캐논을 들면 퍼펙트 모드가 됩니다.'),
  members: [
    { unit: 'might-gaine', slot: ko('본체'), slotNote: ko('팔(가인·마이트 윙)이 잠시 분리된 뒤 카이저 드릴이 흉곽을 감싸고 다시 팔이 결합'), color: '#4fd1ff' },
    { unit: 'kaiser-drill', slot: ko('흉부'), color: '#ff5d5d' },
    { unit: 'kaiser-carrier', slot: ko('날개·머리 장식'), color: '#8a9bb8' },
    { unit: 'kaiser-1', slot: ko('앞 스커트'), color: '#9be15d' },
    { unit: 'kaiser-2', slot: ko('왼쪽 팔뚝'), color: '#f6b73c' },
    { unit: 'kaiser-3', slot: ko('오른쪽 팔뚝'), color: '#ffd23f' },
    { unit: 'kaiser-4', slot: ko('왼쪽 발목'), color: '#a78bfa' },
    { unit: 'kaiser-5', slot: ko('오른쪽 발목'), color: '#ff9ad5' }
  ],
  forms: [
    { id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 34.6, 'm', { note: ko('두정고 30.5m') }), sp('weight', '중량', 187.1, 't'), sp('speed', '주행 속도', 1680.0, 'km/h'), sp('flight', '최대 비행 속도', '13,464.8km/h (M11)', ''), sp('jump', '도약력', 2250.8, 'm'), sp('power', '최대 출력', 1250000, '마력')] },
    { id: 'perfect', kind: 'combined', name: ko('퍼펙트 모드'), desc: ko('마이트거너가 변형한 퍼펙트 캐논을 장비한 형태.') }
  ],
  combineNote: ko('합체 테마곡 「그레이트 대시!!」가 흐릅니다. 감독이 처음 생각한 이름은 「고저스 마이트가인」이었습니다. 드릴 특급·카이저 캐리어 위에 마이트거너를 얹고 뒤에 로코모라이저를 이은 「갤럭시 익스프레스」 형태도 있습니다.'),
  weapons: W([
    ['그레이트 동륜검', '동륜검을 그대로 쓰지만 출력 상승으로 위력이 커졌고, 한손으로 씁니다. 35화에서는 참격을 날렸습니다.', { dub: { video: '그레이트 회전 회오리 검', kbs: '그레이트 회전 회오리 검' } }],
    ['마이티 슬라이서', '마이트가인 무장 계승.', { dub: { video: '마이티 회전톱날', kbs: '마이티 회전톱날' } }],
    ['마이티 발칸', '마이트가인 무장 계승.'],
    ['시그널 빔', '마이트가인 무장 계승.'],
    ['마이티 디스차저', '설명 미등록.'],
    ['퍼펙트 캐논', '마이트거너가 변형한 거대 포. 퍼펙트 모드의 필살 무장.', { finisher: true }]
  ]),
  toyDiff: [{ aspect: ko('합체 비율'), anime: ko('벌크업된 그레이트 체형.'), toy: ko('구판 DX는 팔·발에 붙는 마이트카이저 부품의 브라이싱크론 차이가 커서 비율이 어색하다는 평입니다. STD판은 그레이트 형태만 따로 발매했습니다.'), basis: 'toy', verification: 'checking' }],
  guides: ['great-might-gaine-structure'],
  sources: [N('gmg', '개요 · 무장 · 모형화 · 정보상자'), N('mk', '구성 (그레이트 합체 위치)'), JA]
});

// 다이버즈
const diversNote = ko('다이버즈는 인명 구조를 맡는 침착한 팀입니다. 멤버의 비클은 열차가 아니지만 합체 비클인 「레스큐 특급」(TGV 쉬드-에스트형)은 열차입니다. 다음 작품 제이데커의 영국 브레이브 폴리스 디자인으로 재사용되었습니다.');
for (const [id, nm, ja, en, vehicle, slot, desc, ws, vk] of [
  ['fire-diver', '파이어 다이버', 'ファイアダイバー', 'Fire Diver', '고가 사다리 소방차', '상반신 (머리·팔·가슴)', '다이버즈의 리더. 용자 시리즈 소방차 용자 중 유일한 조연 팀 리더입니다.', [['파이어 디스차저', '어깨의 물대포.'], ['파이어 로켓터', '가슴에서 쏘는 미사일.']], '한호웅'],
  ['police-diver', '폴리스 다이버', 'ポリスダイバー', 'Police Diver', '순찰차 (로터스 에스프리 5세대 모델)', '허리~허벅지 (골반)', '지상 기동성이 가장 빠른, 작품 유일의 승용차 메카.', [['폴리스 매그넘', '전용 총.'], ['폴리스 미사일', '가슴에서 쏘는 미사일.']], '구자형'],
  ['jet-diver', '제트 다이버', 'ジェットダイバー', 'Jet Diver', '제트기', '왼쪽 다리', '조준 성능과 민첩성이 가장 뛰어납니다. 21화에서 볼프강 일행의 트레일러를 역추적했습니다.', [['제트 엘리미네이터', '고주파 라이플.'], ['제트 타이푼', '어깨에서 일으키는 회오리바람.'], ['제트 클러스터', '제트기 기수의 기관총.']], '김정호'],
  ['drill-diver', '드릴 다이버', 'ドリルダイバー', 'Drill Diver', '드릴 탱크', '오른쪽 다리', '힘과 방어력이 가장 강합니다.', [['드릴 그레네이드', '전용 총.'], ['드릴 하켄', '어깨 캐터필러를 늘여 칩니다.']], '김소형']
]) {
  U({ id, name: { ko: nm, ja, en }, role: 'support', group: ko('다이버즈'), voiceKo: vk, summary: ko(desc), note: diversNote,
    forms: [{ id: 'vehicle', kind: 'vehicle', name: ko(vehicle) }, { id: 'robot', kind: 'robot', name: ko('로봇 형태') }],
    transformNote: ko('가드 다이버 합체 시 ' + slot + '을(를) 맡습니다.'), weapons: W(ws), sources: [N('divers', '각 멤버 구성원 및 합체'), JA] });
}
U({
  id: 'guard-diver', name: { ko: '가드 다이버', ja: 'ガードダイバー', en: 'Guard Diver' }, role: 'combination', group: ko('다이버즈'), isCombination: true, combineName: ko('긴급 4체합체'),
  voiceKo: '한호웅', summary: ko('다이버즈 4대가 합체한 구조용 용자. 인격은 파이어 다이버가 맡습니다. 46화에서 소녀를 구하려다 퍼플의 로봇 군단에게 파괴되는 장면으로 유명하며, 최종 결전 뒤 다시 제작됩니다.'),
  members: [
    { unit: 'fire-diver', slot: ko('상반신 (머리·팔·가슴)'), color: '#ff5d5d' },
    { unit: 'police-diver', slot: ko('허리·허벅지'), color: '#4fd1ff' },
    { unit: 'jet-diver', slot: ko('왼쪽 다리'), color: '#9be15d' },
    { unit: 'drill-diver', slot: ko('오른쪽 다리'), color: '#f6b73c' }
  ],
  forms: [{ id: 'rescue-express', kind: 'vehicle', name: ko('레스큐 특급'), desc: ko('TGV 쉬드-에스트형 열차로 연결한 형태.') }, { id: 'combined', kind: 'combined', name: ko('합체 형태') }],
  combineNote: ko('양 어깨에 캐논 두 개가 붙는 구성은 랜더즈·바론팀을 계승했습니다. 합체 구조가 빅토리 로보와 비슷합니다.'),
  weapons: W([
    ['다이버 데토네이터', '양 어깨 총구(다이버 발칸)에서 쏘는 미사일.', { dub: { video: '다이버 미사일', kbs: '다이버 미사일' } }],
    ['다이버 앵커', '관통하는 닻 사출. 가드 다이버가 유일하게 마무리를 낸 기술(18화).', { finisher: true }],
    ['하이드로 캐논', '초고압 물대포. 화재 진압과 공격 모두에 씁니다.'],
    ['다이버 기믈렛', '오른발 드릴을 고속 회전시키는 킥.'],
    ['다이버 라이플', '다이버즈 무기(파이어 다이버 제외)를 결합한 화기. 결합 방식에 따라 전투·구조용으로 씁니다.']
  ]),
  guides: ['guard-diver-structure'],
  sources: [N('divers', '가드 다이버 · 기술'), JA]
});

// 봄버즈
const bombersNote = ko('봄버즈는 용자특급 계획 초기의 프로토타입으로, 처음 초AI를 탑재한 로봇들입니다. 모두 열차에서 동물 형태로 변형하며, 열차 연결 형태 「애니멀 특급」도 있습니다.');
for (const [id, nm, ja, en, vehicle, animal, slot, desc] of [
  ['lio-bomber', '라이온 봄버', 'ライオボンバー', 'Lio Bomber', '신칸센 200계(2000번대)', '사자', '머리·가슴', '봄버즈의 리더. 육상전이 특기입니다.'],
  ['dino-bomber', '다이노 봄버', 'ダイノボンバー', 'Dino Bomber', '특급 슈퍼 히타치(651계)', '티라노사우루스', '오른쪽 다리·오른팔', '육탄전과 수중전이 특기. 용자 시리즈 최초의 공룡 메카입니다.'],
  ['bird-bomber', '버드 봄버', 'バードボンバー', 'Bird Bomber', '나리타 익스프레스(253계)', '새', '왼쪽 다리·왼팔', '공중전이 특기. 6만Hz 초음파를 쏩니다.'],
  ['horn-bomber', '혼 봄버', 'ホーンボンバー', 'Horn Bomber', '신칸센 100계', '트리케라톱스(수륙양용)', '배틀 봄버의 머리·오른쪽 어깨 무장·가슴 장식판·날개', '용자특급대 프로토타입으로 처음 초AI를 탑재한 기체. 오래 봉인되었다가 트라이 봄버가 비룡에게 당한 뒤 강화 멤버로 개조되었습니다. 한국판에서는 데뷔 회(쇼군 미후네 편)가 빠져 16화에 갑자기 등장합니다.']
]) {
  U({ id, name: { ko: nm, ja, en }, role: 'support', group: ko('봄버즈'), summary: ko(desc), note: bombersNote,
    forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('열차 형태 · ' + vehicle) }, { id: 'animal', kind: 'beast', name: ko('애니멀 모드 · ' + animal) }, ...(id === 'horn-bomber' ? [] : [{ id: 'robot', kind: 'robot', name: ko('로봇 형태') }])],
    transformNote: ko((id === 'horn-bomber' ? '' : '트라이 봄버 합체 시 ') + slot + '을(를) 맡습니다.'), sources: [N('bombers', '멤버 · 합체 형태'), JA] });
}
U({
  id: 'tri-bomber', name: { ko: '트라이 봄버', ja: 'トライボンバー', en: 'Tribomber' }, role: 'combination', group: ko('봄버즈'), isCombination: true, combineName: ko('맹수 3체합체'),
  voiceKo: '구자형', summary: ko('라이온·다이노·버드 봄버가 맹수 3체합체한 파워형 용자. 봄버즈 3대의 5배 파워를 내며 전용 무기 없이 격투로 싸웁니다. 14화에서 비룡에게 대파되었습니다.'),
  members: [
    { unit: 'lio-bomber', slot: ko('머리·가슴'), color: '#f6b73c' },
    { unit: 'dino-bomber', slot: ko('오른쪽 다리·오른팔'), color: '#9be15d' },
    { unit: 'bird-bomber', slot: ko('왼쪽 다리·왼팔'), color: '#4fd1ff' }
  ],
  forms: [{ id: 'animal-express', kind: 'vehicle', name: ko('애니멀 특급'), desc: ko('라이온 봄버의 애니멀 머리가 앞으로 돌출된 열차 연결 형태.') }, { id: 'combined', kind: 'combined', name: ko('합체 형태') }],
  weapons: W([['봄버 건틀릿', '관수로 찔러 중심부를 뽑아냅니다(기술명은 작중에서 외치지 않음).'], ['봄버 크래쉬', '급강하 날아차기.'], ['봄버 미사일', '흉부 미사일. 트라이 봄버가 유일하게 기술명을 외친 무장.'], ['봄버 스트리머', '머리의 기관총.'], ['봄버 브레이크', '설정만 있고 작중 미사용인 로켓펀치.']]),
  guides: ['tri-bomber-structure'],
  sources: [N('bombers', '트라이 봄버 · 무장 및 기술'), JA]
});
U({
  id: 'battle-bomber', name: { ko: '배틀 봄버', ja: 'バトルボンバー', en: 'Battle Bomber' }, role: 'combination', group: ko('봄버즈'), isCombination: true, combineName: ko('맹수 4단 합체'),
  voiceKo: '구자형', summary: ko('비룡에게 당한 트라이 봄버를 개수·강화한 형태. 혼 봄버가 강화 파츠로 나뉘어 트라이 봄버 상반신에 붙습니다. 46화에서 마이토를 지키다 파괴됩니다.'),
  members: [
    { unit: 'tri-bomber', slot: ko('기본 몸체'), color: '#f6b73c' },
    { unit: 'horn-bomber', slot: ko('머리·오른쪽 어깨 무장·가슴 장식판·날개'), color: '#ff5d5d' }
  ],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태') }],
  weapons: W([['배틀 런처', '오른쪽 어깨의 미사일 런처. 주력 무장이자 필살기.', { finisher: true }], ['봄버 건틀릿', '트라이 봄버에서 계승(본편에서는 트라이 봄버일 때만 사용).']]),
  guides: ['battle-bomber-structure'],
  sources: [N('bombers', '배틀 봄버 · 무장 및 기술'), JA]
});
U({
  id: 'might-station', name: { ko: '마이트스테이션', ja: 'マイトステーション', en: 'Might Station' }, role: 'other', group: ko('용자특급대 기지'),
  summary: ko('용자특급대를 수납하는 격납고(20화에서 정식 공개). 이동식 기지 「대열차 포트리스」로 변형해 최종화에서 마이토를 지원했습니다. 완구에서는 1~4번 게이트에서 로코모라이저·봄버즈·다이버즈·마이트카이저가 발진합니다.'),
  forms: [{ id: 'base', kind: 'other', name: ko('기지 형태') }, { id: 'fortress', kind: 'vehicle', name: ko('대열차 포트리스'), desc: ko('이동식 기지 형태.') }],
  sources: [N('station', '개요 · 완구'), JA]
});
U({
  id: 'joint-dragon-fire', name: { ko: '조인트 드래곤 파이어', ja: 'ジョイントドラゴンファイヤー', en: 'Joint Dragon Fire' }, role: 'other', group: ko('합체 필살기'),
  summary: ko('하마다 미츠히코가 개발한 합체 필살기. 용자 시리즈 합체 궁극기 중 유일하게 모든 멤버가 비클(열차) 형태인 채로 직렬로 연결해 시전합니다.'),
  sources: [N('jdf', '개요'), JA]
});

// ---------- 적 기체 ----------
const E = (o) => U({ side: 'enemy', role: 'villain-mech', ...o });
E({
  id: 'black-gaine', name: { ko: '블랙 가인', ja: 'ブラックガイン', en: 'Black Gaine' }, voice: '松本保典', voiceKo: '김소형', pilots: ['hoi-kou-rou'],
  summary: ko('마이트가인 인공지능의 비밀을 알아낸 호이 코우 로우가 만든 가인의 완전 카피 로봇(16화). 블랙 로코모라이저·블랙 마이트 윙과 합체해 블랙 마이트가인이 됩니다.'),
  forms: [{ id: 'robot', kind: 'robot', name: ko('로봇 형태') }],
  weapons: W([['가인 샷', '가인과 같은 사양으로 보이는 빔건.'], ['가인 버스터', '다리의 캐논포.'], ['가인 소드 (가칭)', '훈련 장면에만 등장.']]),
  sources: [N('blackgaine', '개요 · 무장'), EN('Black Gaine · Black Locomorizer · Black Might Wing')]
});
E({
  id: 'black-might-gaine', name: { ko: '블랙 마이트가인', ja: 'ブラックマイトガイン', en: 'Black Might Gaine' }, isCombination: true, role: 'villain-mech',
  summary: ko('블랙 가인이 블랙 로코모라이저·블랙 마이트 윙과 합체한 형태(16화). 제어용 마스크 「블랙 파일더」로 조종됩니다.'),
  members: [{ unit: 'black-gaine', slot: ko('팔 (마이트가인과 같은 구조로 추정, 확인 중)'), color: '#8a9bb8' }],
  weapons: W([['블랙 시그널 빔', '흑백 빔. 발사 포즈가 반대입니다.'], ['블랙 발칸', '양 어깨의 발칸.'], ['블랙 캐논', '양 허리의 포. 처음 마이트가인을 쓰러뜨린 무기.'], ['블랙 동륜검', '날밑이 양날 도끼 모양으로 고정되어 엄밀히는 「동륜」검이 아닙니다.']]),
  sources: [N('blackgaine', '무장'), EN('Black Might Gaine · Black Pilder')]
});
E({
  id: 'hiryu', name: { ko: '비룡', ja: '飛龍', en: 'Hiryu' }, pilots: ['ace-joe'], dubNames: BOTH('비룡'),
  summary: ko('볼프강 박사의 메가소닉 8823 프로토타입 「소닉」을 파일럿 에이스 죠가 비룡이라 이름 붙인 가변 전투 로봇. 초전도 전투기에서 변형하며, 포르쉐 928 전기차 「하야부사호」(국내명 쥬니어 비룡)가 흉부에 합체해 콕핏이 됩니다. 마이트가인과 대등하고 비행이 가능해 한때 마이트가인을 쓰러뜨렸지만, 24화에서 마이트카이저의 드릴 크래셔에 파괴됩니다.'),
  forms: [{ id: 'jet', kind: 'jet', name: ko('초전도 전투기') }, { id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: [sp('height', '전고', 25.5, 'm'), sp('weight', '중량', 76.4, 't'), sp('speed', '주행 속도', 780.0, 'km/h'), sp('jump', '도약력', 870.3, 'm'), sp('power', '최대 모터 출력', 770000, '마력')] }],
  weapons: W([['비룡 자벨린', '사슬이 든 창으로 삼절곤처럼도 씁니다.'], ['비룡 톤파', '팔 장식을 떼어 만든 톤파.'], ['비룡 스트라이커', '설명 미등록.'], ['비룡 블레이저', '메가소닉에게서 빼앗은 빔 라이플. 세로 일문자베기와 두 번 맞부딪혀 모두 이겼습니다.', { finisher: true }]]),
  sources: [N('hiryu', '개요 · 특징 · 무장'), EN('Hiryu')]
});
E({
  id: 'goryu', name: { ko: '굉룡', ja: '轟龍', en: 'Goryu' }, pilots: ['ace-joe'], dubNames: BOTH('굉룡'),
  summary: ko('에그제브 밑으로 들어간 볼프강 박사가 비룡을 개량한 4단 변형 로봇(본명 아틀라스). 에이스 죠가 굉룡이라 이름 붙였습니다. 그레이트 마이트가인과 대등한 파워를 보였고, 최종화에서 협력해 에그제브의 임페리얼 콕핏으로 돌진합니다.'),
  forms: [{ id: 'jet', kind: 'jet', name: ko('제트기 형태'), desc: ko('기수에 드릴을 장비합니다.') }, { id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: [sp('height', '전고', 34.4, 'm', { note: ko('두정고 30m') }), sp('weight', '중량', 98.7, 't'), sp('power', '최대 출력', 1680000, 'hp'), sp('speed', '최고 속도', 'M1.45', ''), sp('flight', '최고 비행 속도', 'M8', ''), sp('jump', '도약력', 1870, 'm')] }],
  weapons: W([['굉룡 캐논', '비룡 블레이저보다 훨씬 강한 빔 라이플.', { finisher: true }], ['부스터 너클', '체인으로 연결해 발사하는 팔.'], ['드릴', '제트기 기수의 드릴. 에그제브의 최후를 장식했습니다.'], ['기관포·다연장 미사일', '양팔 기관포와 동체 미사일.']]),
  toyDiff: [{ aspect: ko('비룡과의 합체'), anime: ko('작중에서는 나오지 않습니다.'), toy: ko('완구는 금형을 재활용해 비룡과 합체한 거대 제트기 기믹이 재현됩니다.'), basis: 'toy', verification: 'checking' }],
  sources: [N('goryu', '개요 · 특징 · 무장'), EN('Goryu')]
});
// 영어판 위키백과의 적 메카 목록 (국내 표기 미확인 → 영문 음역)
const enemyList = [
  ['ether-5656', '에테르 5656', 'Ether 5656', 1, '오른팔 플러그로 전기를 흡수, 입 화염방사기, 몸통 미사일 포드.'],
  ['paozuu', '파오즈', 'Paozuu', 2, '금속과 동화해 커지고 재생, 발 바퀴, 앞머리 입속 기관총 2정.'],
  ['kengo', '켄고', 'Kengo', 3, '카타나와 비행.'],
  ['hamoloon', '하모룬', 'Hamoloon', 4, '코 드릴, 무한궤도, 가시 손가락, 몸통의 철제 쥐.'],
  ['churenpai', '츄렌파이', 'Churenpai', 5, '발 무한궤도, 오른쪽 어깨 미사일포, 기관총, 오른팔 나이프.'],
  ['probebot', '프로브봇', 'Probebot', 6, '왼팔 화염방사기, 양 어깨 미사일 포드.'],
  ['trainingbot', '트레이닝봇', 'Trainingbot', 6, '권총.'],
  ['panzer-cr-17', '판처 CR-17', 'Panzer CR-17', 6, '내탄 장갑과 권총.'],
  ['yakko', '얏코', 'Yakko', 7, '부유, 하부 눈 모양 열 캐논, 전기장, 포획 케이블, 로봇 형태.'],
  ['fromage', '프로마주', 'Fromage', 8, '가시 발톱, 몸통 철구 공격, 개미핥기 입 열선.'],
  ['train-bomb', '트레인 밤', 'Train Bomb', 9, '열차 탈취, 시속 45km 이하로 떨어지면 폭발, 유도 로켓 포탑, 비행선으로 위장한 상반신.'],
  ['ninja', '닌자', 'Ninja', 10, '미사일 포드 달린 사슬 손, 낫·창, 입 화염방사기, 민첩성.'],
  ['mega-sonic-8823', '메가소닉 8823', 'Mega Sonic 8823', 11, '볼프강 박사의 완성형 기체. 비행, 어깨 4연장 미사일, 허리 유도 로켓, 오른팔 방사선포. 비룡의 원형 「소닉」의 완성형으로, 마이트가인의 동륜검에 격파되었습니다.'],
  ['mylenes', '밀레네스', 'Mylenes', 12, '비행, 머리 기관총, 보석을 빨아들이는 흡입기, 음파, 합체해 밀레니안이 됨(12·36화).'],
  ['milenian', '밀레니안', 'Milenian', 12, '밀레네스가 합체한 형태. 음파와 비행.'],
  ['assassinbot', '어새신봇', 'Assassinbot', 13, '양 가슴 기관총.'],
  ['death-fire', '데스 파이어', 'Death Fire', 13, '대형 윈체스터 라이플.'],
  ['chivalry-robot', '협객 로봇', 'Chivalry Robot', 14, '발 무한궤도와 카타나.'],
  ['gang-robot', '갱 로봇', 'Gang Robot', 14, '발 무한궤도와 톰슨 기관단총.'],
  ['karate', '가라테', 'Karate', 15, '가라테 기술과 내탄성.'],
  ['gunger', '건거', 'Gunger', 16, '어깨 5연장 미사일, 오른팔 기관총, 몸통 화염방사기, 거미형 탐사 로봇.'],
  ['mars-1133', '마르스 1133', 'Mars 1133', 17, '볼프강 박사의 로봇. 양 가슴 4연장 개틀링과 집게손. 세로 일문자베기를 칼날잡기로 막았다가 동륜검 최대 출력에 베였습니다.'],
  ['stark-4126', '슈타르크 4126', 'Stark 4126', 17, '몸통 3연장 미사일, 클램프 손, 이마 에너지포, 부유, 발 스파이크.'],
  ['kruta', '크루타', 'Kruta', 18, '전기톱·삽·크레인·드릴 팔 등 다수의 작업용 팔과 폭탄·기관총·로켓 런처.'],
  ['octopussy', '옥토퍼시', 'Octopussy', 18, '비행, 재생하는 촉수 6개, 머리 에너지포 6문.'],
  ['ashura', '아수라', 'Ashura', 19, '헬리콥터 형태, 발사식 팔 6개, 회전 머리의 화염방사기·레이저.'],
  ['cool-mint-3636', '쿨민트 3636', 'Cool Mint 3636', 21, '트럭 형태, 손목 기관총, 전자 신호 교란 젤리탄, 야간 투시, 등의 토마호크.'],
  ['red-shaomai', '레드 샤오마이', 'Red Shaomai', 22, '자동 소총과 중국검. 호이 코우 로우 진영.'],
  ['blue-shaomai', '블루 샤오마이', 'Blue Shaomai', 22, '자동 소총과 중국검. 호이 코우 로우 진영.'],
  ['krappe-4545', '크라페 4545', 'Krappe 4545', 23, '게 집게 한 쌍과 머리 캐논 2문.'],
  ['lenglen-issue', '렝렝 이슈', 'Lenglen Issue', 25, '굴착, 몸통 기관총 7정, 벽돌 같은 용으로 합체.'],
  ['lingling-issue', '링링 이슈', 'Lingling Issue', 25, '전기 캐논, 어깨 에너지포를 단 로봇으로 합체.'],
  ['dark-wind-robo', '암풍 로보', 'Dark Wind Robo', 26, '닌자도, 고도 도약, 수리검, 방해 내성.'],
  ['magic-wind-robo', '마풍 로보', 'Magic Wind Robo', 26, '손가락 절단 와이어, 고도 도약.'],
  ['mystic-wind-robo', '요풍 로보', 'Mystic Wind Robo', 26, '곤봉, 근접 내성 장갑, 원반형 회전톱 형태.'],
  ['nio', '인왕', 'Nio', 28, '창, 투구의 전기 천, 몸통 6연장 미사일. 그레이트 동륜검에 반으로 갈라졌습니다.'],
  ['sunobi', '스노비', 'Sunobi', 29, '수영, 바닷물을 얼음으로 바꿈, 비행, 열파, 부리 얼음 폭탄.'],
  ['guyaton', '가야통', 'Guyaton', 30, '비행선 위장, 허리 에너지포와 집게, 머리 대형 집게.'],
  ['telecaster', '텔레캐스터', 'Telecaster', 31, '토마호크, 몸통 에너지총, 손목 전선.'],
  ['stratocaster', '스트라토캐스터', 'Stratocaster', 31, '몸통 에너지총, 손목 전선, 팔뚝 곡도, 어깨 미사일.'],
  ['doraitsuen-1313', '드라이첸 1313', 'Doraitsuen 1313', 32, '어깨 미사일 런처, 비행, 오른팔 전기 촉수 5개.'],
  ['arson', '아르송', 'Arson', 33, '부유, 하부 자석, 코 미사일, 입 드릴.'],
  ['rickenbacker', '리켄배커', 'Rickenbacker', 34, '머리 헬리콥터 날개, 오른쪽 어깨 방패, 왼손 기관총, 어깨 로켓 런처.'],
  ['pumpkin', '펌프킨', 'Pumpkin', 36, '카트리느 비통의 호박 로봇. 비행, 파괴적 덩굴을 내는 거대 호박 씨앗, 긴 낫, 눈 빔.'],
  ['kochou', '호접', 'Kochou', 37, '비행, 날개의 폭풍, 폭발하는 금가루.'],
  ['hannya', '반야', 'Hannya', 37, '투명화, 부유, 해골 몸통의 에너지구, 카타나, 손목 포획 케이블.'],
  ['shogun-robo', '쇼군', 'Shogun', 38, '쇼군 미후네의 로봇. 굴착과 등의 카타나 두 자루.'],
  ['margarita', '마르가리타', 'Margarita', 39, '속도와 멧돼지 엄니.'],
  ['pression', '프레시옹', 'Pression', 40, '고속 수영, 꼬리·입 고압 호스.'],
  ['atlas-mk2', '아틀라스 마크 II', 'Atlas Mark II', 41, '제트기 변형, 빔 글레이브·토마호크·소드. 굉룡(아틀라스)의 양산형 계열. 디자인은 트랜스포머 존의 다이아틀라스에서 왔습니다.'],
  ['raigo', '라이고', 'Raigo', 42, '비행. 라이진·진라이의 방해 전파를 증폭합니다.'],
  ['raijin', '라이진', 'Raijin', 42, '비행, 쿵후, 방해 신호, 손목 전기 촉수, 쌍절곤과 사이.'],
  ['jinrai', '진라이', 'Jinrai', 42, '비행, 쿵후, 방해 신호, 손목 전기 촉수, 삼지창.'],
  ['blanca', '공중요새 블랑카', 'Blanca', 45, '블랙 느와르 세력의 공중 요새. 비행과 방어막(45·46화).'],
  ['imperial', '임페리얼', 'Imperial', 47, '에그제브의 전용기. 퍼펙트 캐논보다 강한 흉부 빔, 비행, 전기장, 대검, 입 에너지탄.']
];
for (const [id, k, en, ep, desc] of enemyList) {
  E({
    id: `mg-${id}`, name: { ko: k, en }, role: id === 'imperial' ? 'final_boss' : id === 'blanca' ? 'villain-mech' : 'grunt',
    summary: ko(`${ep}화 등장. ${desc}`),
    note: ko('국내 표기를 확인하지 못해 영문명을 음역했습니다(자체 표기).'),
    nameBasis: 'estimate',
    sources: [EN(en)]
  });
}

// ---------- 인물 ----------
const C = [];
const P = (o) => C.push({ verification: 'checking', ...o });
P({ id: 'maito-senpuji', name: { ko: '센푸지 마이토', ja: '旋風寺 舞人', en: 'Maito Senpuji' }, side: 'ally', role: 'protagonist', voice: '檜山修之', voiceKo: { video: '강수진', kbs: '강수진' }, dubNames: BOTH('리키 마이트'), related: ['might-gaine', 'might-kaiser', 'great-might-gaine'],
  desc: ko('15세(중반 16세). 세계 최고 철도회사 센푸지 콘체른(국내명 마이트 그룹) 사장이자 용자특급대 대장. 아버지가 남긴 용자특급 계획을 이어 마이트가인을 조종합니다.'), sources: [N('maito', '개요'), N('main', '등장인물 · 해외 공개')] });
P({ id: 'sari-yoshinaga', name: { ko: '요시나가 사리', ja: '吉永 サリー', en: 'Sally Yoshinaga' }, side: 'ally', role: 'other', voice: '矢島晶子', voiceKo: { video: '송도영', kbs: '송도영' }, dubNames: BOTH('샐리 테일러'),
  desc: ko('입원한 아버지를 대신해 생계를 위해 여러 아르바이트를 하는 소녀. 사건에 자주 휘말려 마이토와 만나며, 훗날 마이토와 결혼합니다.'), sources: [N('sari', '개요'), N('main', '등장인물')] });
P({ id: 'tetsuya-yoshinaga', name: { ko: '요시나가 테츠야', ja: '吉永 テツヤ', en: 'Tetsuya Yoshinaga' }, side: 'ally', role: 'other', voiceKo: { video: '배정미', kbs: '배정미' }, dubNames: BOTH('토미 테일러'),
  desc: ko('사리의 남동생.'), sources: [N('sari', '가족'), N('main', '등장인물')] });
P({ id: 'mitsuhiko-hamada', name: { ko: '하마다 미츠히코', ja: '浜田 満彦', en: 'Mitsuhiko Hamada' }, side: 'ally', role: 'other', dubNames: BOTH('제이 스미스'), related: ['joint-dragon-fire', 'might-kaiser'],
  desc: ko('마이토의 단짝 친구(15세). 조인트 드래곤 파이어를 개발했고, 31화에서는 부상당한 마이토 대신 마이트카이저를 조종했습니다.'), sources: [N('hamada', '개요'), N('jdf', '개요'), N('mk', '정보상자')] });
P({ id: 'keiichiro-aoki', name: { ko: '아오키 케이이치로', ja: '青木 桂一郎', en: 'Keiichiro Aoki' }, side: 'ally', role: 'other', voice: '岸野一彦', voiceKo: { video: '김규식', kbs: '김규식' }, dubNames: BOTH('알버트'),
  desc: ko('센푸지 가의 집사(50세)로 마이토의 오른팔이자 아버지 같은 존재. 마이토에게 용자특급 계획을 전해 용자특급대를 세웠습니다.'), sources: [N('aoki', '개요')] });
P({ id: 'izumi-matsubara', name: { ko: '마츠바라 이즈미', ja: '松原 いずみ', en: 'Izumi Matsubara' }, side: 'ally', role: 'other', voiceKo: { video: '배정미', kbs: '배정미' }, dubNames: BOTH('켈리'),
  desc: ko('마이토의 비서이자 용자특급대 오퍼레이터. 로코모라이저 정비에도 참여합니다.'), sources: [N('izumi', '개요')] });
P({ id: 'shoichiro-ozawa', name: { ko: '오자와 쇼이치로', ja: '小沢 昭一郎', en: 'Shoichiro Ozawa' }, side: 'ally', role: 'other', voiceKo: { video: '김소형', kbs: '김소형' }, dubNames: BOTH('프랭크 스탤론'),
  desc: ko('형사. 국내판 이름은 프랭크 스탤론 형사입니다.'), sources: [N('main', '해외 공개 › 대한민국 (성우진)'), JA] });
P({ id: 'black-noir', name: { ko: '블랙 느와르', ja: 'ブラックノワール', en: 'Black Noir' }, side: 'enemy', role: 'final_boss', voiceKo: { video: '노민', kbs: '노민' }, dubNames: BOTH('블랙 노와르'),
  desc: ko('최종 보스. 트레저 로보텍 주식회사의 수장으로 모든 악당을 배후에서 조종한 흑막입니다. 실체 없이 스크린 영상으로만 에그제브에게 지령을 내립니다.'), sources: [N('noir', '개요')] });
P({ id: 'exeve', name: { ko: '에그제브', ja: 'エグゼブ', en: 'Exeve' }, side: 'enemy', role: 'leader', voiceKo: { video: '김소형', kbs: '김소형' }, dubNames: BOTH('이그제브'), related: ['mg-imperial'],
  desc: ko('중간 보스. 트레저 로보텍 총수로 마이토의 양친과 에이스 죠의 아버지 시시도 박사를 죽인 원수입니다. 퍼플 등을 수하로 두며, 최종화에서 전용기 임페리얼로 싸우다 굉룡의 드릴에 최후를 맞습니다.'), sources: [N('exeve', '개요'), N('goryu', '무장')] });
P({ id: 'purple', name: { ko: '퍼플', ja: 'パープル', en: 'Purple' }, side: 'enemy', role: 'villain', voice: '鈴木勝美', voiceKo: { video: '구자형', kbs: '구자형' }, dubNames: BOTH('퍼플'),
  desc: ko('21세 록가수 악당으로 에그제브의 수하. 후기 엔딩 「Black diamond」를 부르는 설정입니다. 블랙 느와르에 따르면 퍼플도 세뇌당했다고 합니다.'), sources: [N('purple', '개요'), N('main', '주제가')] });
P({ id: 'dr-wolfgang', name: { ko: '볼프강 박사', ja: 'ウォルフガング', en: 'Dr. Wolfgang' }, side: 'enemy', role: 'villain', voiceKo: { video: '김정호', kbs: '김정호' }, dubNames: BOTH('볼프강 박사'), related: ['hiryu', 'goryu', 'mg-mega-sonic-8823', 'mg-mars-1133'],
  desc: ko('1화부터 나온 독일인 천재 과학자. 「세상에서 가장 강한 로봇」에 집착하며 비룡·굉룡을 설계했습니다. 패배와 금전 문제로 조수 3명만 남습니다. 국내판은 독일어 기체 이름을 그대로 살렸습니다.'), sources: [N('wolfgang', '개요'), N('main', '해외 공개')] });
P({ id: 'ace-joe', name: { ko: '라이바루 죠', ja: '雷張 ジョー', en: 'Joe Rival' }, side: 'enemy', role: 'villain', voiceKo: { video: '구자형', kbs: '구자형' }, dubNames: BOTH('에이스 죠'), related: ['hiryu', 'goryu'],
  desc: ko('「에이스 죠」라는 이명의 현상금 사냥꾼(18세). 마이토의 라이벌로 비룡·굉룡을 조종하며, 국내판에서는 이명으로만 불립니다. 최종화에서 마이토와 협력합니다.'), sources: [N('joe', '개요'), N('goryu', '특징')] });
P({ id: 'hoi-kou-rou', name: { ko: '호이 코우 로우', ja: 'ホイ・コウ・ロウ', en: 'Hoi Kow Lou' }, side: 'enemy', role: 'villain', voiceKo: { video: '노민', kbs: '노민' }, dubNames: BOTH('마오타이'), related: ['black-gaine'],
  desc: ko('중국계 마피아 보스. 블랙 가인을 만들었습니다. 원판 이름은 회과육, 국내판 이름 마오타이는 중국 술에서 따왔습니다.'), sources: [N('hoi', '개요'), N('blackgaine', '개요')] });
P({ id: 'catherine-vitton', name: { ko: '카트리느 비통', ja: 'カトリーヌ・ビトン', en: 'Catherine Vitton' }, side: 'enemy', role: 'villain', voiceKo: { video: '송도영', kbs: '송도영' },
  desc: ko('「영원한 29세의 귀여운 여도적」을 자칭하는 괴도. 부하 오드리를 거느립니다.'), sources: [N('catherine', '개요')] });
P({ id: 'shogun-mifune', name: { ko: '쇼군 미후네', ja: 'ショーグン・ミフネ', en: 'Shogun Mifune' }, side: 'enemy', role: 'villain', voiceKo: { video: '김정호', kbs: '김정호' }, dubNames: BOTH('넬슨 장군'),
  desc: ko('테마파크 「대 에도 랜드」를 본거지로 한 테러 집단 「그림자 군단」의 두령. 왜색 문제로 국내판에서는 관련 6화가 통째로 빠지고 나머지 등장 장면도 삭제되었습니다.'), sources: [N('mifune', '개요'), N('main', '해외 공개 › 대한민국')] });
P({ id: 'yurius', name: { ko: '유리우스', ja: 'ユリウス', en: 'Yurius' }, side: 'enemy', role: 'villain', voiceKo: { video: '구자형', kbs: '구자형' },
  desc: ko('32화에 등장한 100년 전의 안드로이드 킬러. 볼프강 박사와 진공관 공급을 조건으로 계약했습니다.'), sources: [N('yurius', '개요')] });

// ---------- 작품 ----------
const d = {
  id: 'might-gaine',
  nameNote: ko('기본 표시 이름은 국내 더빙판(1997 비디오·2000 KBS 공통) 명칭이며 원작 음역을 함께 적습니다. 국내판은 등장인물 이름을 서양식으로 바꿨고, 기술명은 일본어 한자 기술명을 빼고 대부분 그대로 썼습니다.'),
  overview: {
    primaryDub: 'kbs',
    synopsis: ko('석유가 고갈되어 교통이 철도 중심으로 바뀐 근미래, 대서양 위의 미래 도시 누벨 토키오 시티(국내판 누벨 스타 시티). 재벌 소년 센푸지 마이토는 아버지가 남긴 「용자특급 계획」에 따라 초AI 로봇 마이트가인과 함께 도시를 위협하는 범죄 조직과 싸우고, 그 배후의 「거대한 악」을 쫓습니다.'),
    broadcast: { start: '1993-01-30', end: '1994-01-22', episodes: 47, network: { ko: '나고야 TV 제작 · TV 아사히 계열', ja: '名古屋テレビ・テレビ朝日系列' }, slot: { ko: '토요일 17:00 (일본 시간)' } },
    koreanReleases: [
      { version: 'video', label: ko('비디오판'), title: ko('용사특급 마이트가인'), channel: 'VHS (손오공, KBS 영상사업단 더빙)', period: '1997-12-01', note: ko('대여점용 VHS. 인지도가 낮아 판매가 부진했습니다. 비디오판과 KBS 방영분은 제목과 오프닝 화면 일부를 빼면 같습니다.'), verification: 'checking', sources: [N('main', '해외 공개 › 대한민국'), { id: 'wp-ko-might-gaine', locator: '도입부' }] },
      { version: 'kbs', label: ko('KBS판'), title: ko('마이트가인'), channel: 'KBS 2TV', period: '2000-03-27 ~ 2000-07-05', note: ko('월~목 오후 5시 45분(처음엔 월·화). 47화 중 왜색 문제로 7화(3·10·15·19·28·30·38화)가 빠져 40화가 방영되었고, 이 중 35·41화는 유실되었습니다. 지상파·케이블 재방영은 없었습니다.'), verification: 'checking', sources: [N('main', '해외 공개 › 대한민국 · 정보상자'), { id: 'wp-ko-might-gaine', locator: '정보상자 · 도입부' }] }
    ],
    production: ko('나고야 TV · 도큐 에이전시 · 선라이즈'),
    staff: [
      { role: ko('감독'), name: '高松信司' }, { role: ko('치프 라이터'), name: '小山高生' }, { role: ko('캐릭터 디자인'), name: '石田敦子 · 大黒昭' },
      { role: ko('메카 디자인'), name: '大河原邦男' }, { role: ko('음악'), name: '工藤隆' }
    ],
    facts: [
      ko('용자 시리즈 4번째 작품이자 타카마츠 3부작의 첫 작품. 주역부터 조역 팀의 합체 비클까지 모두 열차를 모티브로 한 유일한 작품입니다.'),
      ko('용자들은 외계·초자연적 존재가 아니라 센푸지 콘체른이 만든 초AI 로봇이며, 부품·에너지를 보급받고 수리를 받습니다. 주역 메카에 인간 주인공이 직접 탑승합니다.'),
      ko('악당이 단일 세력이 아니라 매드 사이언티스트, 중국계 마피아, 여괴도, 현상금 사냥꾼, 록가수 등 각자의 조직으로 움직입니다.'),
      ko('오오바리 마사미가 메인 애니메이터로 참여해 합체·액션 연출이 강화되었고, 캐릭터 디자인이 이시다 아츠코의 미형 스타일로 바뀌었습니다.'),
      ko('합체 BGM에 보컬이 들어간 유일한 용자 시리즈입니다(「렛츠 마이트가인!!」, 「그레이트 대시!!」).')
    ],
    toyNotes: [
      ko('국내 정발은 손오공이 맡았으나 비디오판 시기에는 완구 판매도 부진했습니다.'),
      ko('2005년 타카라가 그레이트 마이트가인 퍼펙트 모드(마이트가인·마이트카이저·마이트거너)를 복각했습니다. 굿스마일 THE합체로 마이트가인·마이트카이저·마이트거너가 제품화되었습니다.')
    ],
    basis: 'secondary', verification: 'checking',
    sources: [N('main', '개요 · 줄거리 · 특징 · 설정 · 해외 공개 · 정보상자'), { id: 'wp-ja-might-gaine', locator: '정보상자' }]
  },
  characters: C,
  units,
  guides: ['might-gaine-structure', 'great-might-gaine-structure', 'might-kaiser-structure', 'guard-diver-structure', 'tri-bomber-structure', 'battle-bomber-structure']
};

// 다른 작품 ID와 겹치지 않는지 확인
const others = new Set();
for (const f of fs.readdirSync('data/series')) if (f !== 'might-gaine.json') for (const u of JSON.parse(fs.readFileSync('data/series/' + f, 'utf8')).units) others.add(u.id);
validateSeries(d, others);
writeJSON('data/series/might-gaine.json', d);
activateSeries('might-gaine', { sources: [{ id: 'wp-ja-might-gaine', locator: '정보상자' }, N('main', '정보상자')] });
console.log('might-gaine units', units.length, 'chars', C.length);
