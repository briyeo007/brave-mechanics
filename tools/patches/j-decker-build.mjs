// 용자경찰 제이데커 (국내 방영명: 로봇수사대 K캅스) 데이터 생성
// 근거: 나무위키(우선) · 위키백과 일본어판(합체 부위) · 영어판(적 메카 목록) · 한국어판(MBC 성우진)
import fs from 'node:fs';
import { ko, sp, W, dub, namuRefs, writeJSON, activateSeries, validateSeries } from './build-lib.mjs';
import { applyCleanup } from './j-decker-2026-12-11.mjs';

const N = namuRefs({
  main: '용자경찰 제이데커', chars: '용자경찰 제이데커/등장인물', deckard: '데커드', jd: '제이데커', fjd: '파이어 제이데커',
  duke: '듀크(용자경찰 제이데커)', dukefire: '듀크 파이어', build: '빌드팀', bt: '빌드 타이거', sbt: '슈퍼 빌드 타이거',
  mccrane: '맥클레인(용자경찰 제이데커)', powerjoe: '파워죠', dumpson: '덤프슨', drillboy: '드릴보이', shadow: '섀도우마루',
  gunmax: '건맥스', kagero: '카게로우(용자경찰 제이데커)', yuuta: '토모나가 유우타', regina: '레지나 아르진',
  saejima: '사에지마 쥬조', chieftain: '치프턴', victim: '빅팀 오랜드', eva: '에바 포르초이크', neuva: '노이바 포르초이크'
});
const JA = (loc) => ({ id: 'wp-ja-j-decker', locator: loc });
const EN = (loc) => ({ id: 'wp-en-j-decker', locator: loc });
const KO = (loc) => ({ id: 'wp-ko-j-decker', locator: loc });
const M = (v) => dub({ mbc: v });

const units = [];
const U = (o) => { units.push({ side: 'ally', basis: 'secondary', verification: 'checking', group: ko('브레이브 폴리스 (로봇수사대 K-캅스)'), ...o }); return o; };
const BP = '브레이브 폴리스(국내명 로봇수사대 K-캅스)는 경시청 소속 로봇 형사 부서입니다. 대원들은 초AI로 「마음」을 가지며, 두뇌를 옮겨 사람 크기 몸체로도 활동합니다.';

U({ id: 'deckard', name: { ko: '데커드', ja: 'デッカード', en: 'Deckard' }, role: 'main', voice: '古澤徹', voiceKo: '김관철', dubNames: M('데커드'),
  summary: ko('브레이브 폴리스 1호 대원(BP-110, 용자형사). 순찰차로 변형하며, 원래 감정 없는 AI였지만 토모나가 유우타와 만나 처음으로 초AI가 각성했습니다. 다른 승용차 용자와 달리 5m 크기로 변형하며, 순찰차 상태 주행 속도는 427km/h입니다. 이름은 소설 「안드로이드는 전기양의 꿈을 꾸는가?」의 데커드에서 따왔습니다.'),
  note: ko(BP),
  forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('순찰차'), specs: [sp('speed', '주행 속도', 427, 'km/h')] }, { id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: [sp('height', '전고', 5, 'm', { note: ko('약 5m') })] }],
  transformNote: ko('제이데커 합체 때 순찰차 형태로 변형한 뒤 제이로더 몸체의 가슴에 들어가고, 머리가 튀어나옵니다(위키백과 일본어판).'),
  weapons: W([['핸드건', '브레이브 폴리스 기본 장비인 리볼버. 데커드의 명중률은 98.91%라는 설정입니다.']]),
  sources: [N('deckard', '개요 · 특징 · 정보상자'), JA('デッカード')] });
U({ id: 'j-loader', name: { ko: '제이로더', ja: 'ジェイローダー', en: 'J-Loader' }, role: 'support',
  summary: ko('트레일러 형태의 대형 서포트 메카. 합체 명령이 내려지면 현장 근처에서 자동으로 오는 것으로 보입니다. 차체 뒤쪽 2연장 빔 캐논으로 화력 지원도 합니다.'),
  forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('트레일러') }],
  transformNote: ko('제이데커의 몸체가 되고 데커드에게 비행 능력을 줍니다.'),
  sources: [N('jd', '구성 › 제이로더'), JA('ジェイローダー')] });
U({ id: 'j-decker', name: { ko: '제이데커', ja: 'ジェイデッカー', en: 'J-Decker' }, role: 'combination', isCombination: true, combineName: { ko: '경찰합체', ja: '警察合体' },
  voice: '古澤徹', voiceKo: '김관철', dubNames: M('제이데커'),
  summary: ko('데커드가 제이로더와 경찰합체한 주역 로봇. 이름은 일본 경시청의 J와 형사를 뜻하는 속어 「데카」에서 왔으며, 국내판은 J를 JET의 J로 설명합니다. MBC판은 이마·가슴의 일본 경찰 문장과 비슷한 장식에 태극무늬를 칠했습니다.'),
  members: [{ unit: 'deckard', slot: ko('가슴 (순찰차 형태로 수납)·머리'), color: '#4fd1ff' }, { unit: 'j-loader', slot: ko('몸체 전체'), color: '#f6b73c' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 18.16, 'm'), sp('weight', '중량', 11.49, 't'), sp('power', '최고 출력', 12900, '마력')] }, { id: 'max-cannon', kind: 'combined', name: ko('맥스 캐논 장비형'), desc: ko('21화부터. 건맥스가 변형한 맥스 캐논을 장비한 형태.') }],
  combineNote: ko('노란 가슴 장식은 비클 상태에서는 보이지 않다가 합체 뱅크에서 갑자기 생기는 눈속임이 있습니다.'),
  weapons: W([['제이 버스터', '오른쪽 다리에 수납한 전용 총. 빔 점사와 실탄 연사를 고를 수 있습니다.', { dub: { mbc: '케이 버스터' } }], ['전자 경봉', '4단 신축식 전자 경봉. 로봇 진압용.'], ['맥스 캐논', '건맥스가 변형한 캐논을 장비해 쏩니다.', { finisher: true }], ['타이거 팽', '슈퍼 빌드 타이거와의 합체 기술. 사용 후 두 기체의 에너지가 0이 됩니다.', { finisher: true }]]),
  guides: ['j-decker-structure'],
  sources: [N('jd', '개요 · 구성 · 정보상자'), JA('ジェイデッカー')] });
U({ id: 'duke', name: { ko: '듀크', ja: 'デューク', en: 'Duke' }, role: 'main', voice: '森川智之', voiceKo: '이병식', dubNames: M('듀크'),
  summary: ko('영국에서 제작된 8번째 대원(BP-119, 기사 형사). 구급차(토요타 에스티마 1세대 모델)로 변형하며 검술이 뛰어납니다. 개발자 레지나를 주인처럼 섬기며, 한국판에서는 레지나에게 존댓말을 씁니다. 한국판에서 드릴보이가 「기사」를 「택시 기사」로 놀리는 대사가 유명합니다.'),
  note: ko(BP),
  forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('구급차') }, { id: 'robot', kind: 'robot', name: ko('로봇 형태') }],
  transformNote: ko('듀크 파이어에서는 반으로 갈라져 양팔이 되고, 머리는 페이스 마스크 안에 수납됩니다.'),
  weapons: W([['양날검', '브레이브니움 γ로 단조한 전용 검.'], ['핸드건', '기본 장비.']]),
  sources: [N('duke', '개요'), N('main', '해외 공개 (번역)'), JA('デューク')] });
U({ id: 'fire-loader', name: { ko: '파이어 로더', ja: 'ファイヤーローダー', en: 'Fire Loader' }, role: 'support',
  summary: ko('구조·소화 작업에 맞춰 개발된 소방차형 서포트 메카. 화기는 없습니다.'), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('소방차') }],
  transformNote: ko('듀크 파이어의 몸체 전체가 됩니다.'), sources: [N('dukefire', '파이어 로더'), JA('ファイヤーローダー')] });
U({ id: 'duke-fire', name: { ko: '듀크 파이어', ja: 'デュークファイヤー', en: 'Duke Fire' }, role: 'combination', isCombination: true, combineName: ko('구급합체'),
  voiceKo: '이병식', dubNames: M('듀크 파이어'),
  summary: ko('듀크가 파이어 로더와 구급합체한 세컨드 용자. 머리는 영국 경찰 모자를 형상화했습니다. 합체로 비행 능력을 얻으며, 주력은 등의 사다리에 수납한 파이어 소드를 쓴 검술입니다.'),
  members: [{ unit: 'fire-loader', slot: ko('몸체'), color: '#ff5d5d' }, { unit: 'duke', slot: ko('양팔 (머리는 페이스 마스크 안)'), color: '#4fd1ff' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 18.55, 'm'), sp('weight', '중량', 14.6, 't'), sp('power', '최고 출력', 21200, '마력')] }],
  weapons: W([['파이어 소드', '등의 사다리에 칼집째 수납한 장검.', { dub: { mbc: '파이어 검' } }], ['파이어 버스터', '제이 버스터와 같은 계열의 총. 열선을 쏩니다.'], ['더블 제이 버스터', '제이데커의 제이 버스터와 함께 쏘는 연계 공격.']]),
  guides: ['duke-fire-structure'],
  sources: [N('dukefire', '개요 · 특징 · 무장 · 정보상자'), JA('デュークファイヤー')] });
U({ id: 'fire-j-decker', name: { ko: '파이어 제이데커', ja: 'ファイヤージェイデッカー', en: 'Fire J-Decker' }, role: 'combination', isCombination: true, combineName: ko('그레이트 합체'),
  voice: '古澤徹 · 森川智之', voiceKo: '김관철 · 이병식', dubNames: M('파이어 제이데커'),
  summary: ko('제이데커와 듀크 파이어가 합체한 브레이브 폴리스 최강의 용자. 어느 한쪽이 주도권을 갖지 않아 그레이트 합체 용자 중 유일하게 성우가 둘입니다. 데커드 순직 후 손상된 합체 프로그램 때문에 합체 시 한쪽 기억이 사라질 위험을 감수하고 처음 합체했습니다. 처음 이름은 「그레이트 제이데커」였습니다.'),
  members: [
    { unit: 'j-decker', slot: ko('본체'), color: '#4fd1ff' },
    { unit: 'duke', slot: ko('양팔 강화 (팔 파츠)'), color: '#9be15d' },
    { unit: 'fire-loader', slot: ko('양다리·머리·가슴 (다리 파츠·흉부 파츠·동체 파츠)'), color: '#ff5d5d' }
  ],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 22.3, 'm', { note: ko('그레이트 합체 용자 중 가장 작음') }), sp('weight', '중량', 26.09, 't'), sp('power', '최고 출력', 39800, '마력')] }, { id: 'max-cannon', kind: 'combined', name: ko('맥스 캐논 장비형'), desc: ko('맥스 캐논을 오른쪽 허리에 장비. 세 대원의 에너지를 합쳐 쏩니다.') }],
  combineNote: ko('듀크 파이어가 분리되어 다리 파츠는 제이데커의 양다리에, 팔 파츠(듀크)는 양팔에, 흉부·동체 파츠는 머리·가슴에 붙습니다(위키백과 일본어판). 합체 전보다 약 3배의 파워를 냅니다.'),
  weapons: W([['파이어 소드', '합체 후 왼쪽 허리에 찹니다.'], ['버닝 파이어 소드', '칼날 전체를 불꽃으로 감싸 뛰어오른 뒤 내려베는 필살기.', { finisher: true }], ['파이어 소드 롤링 선더', '검으로 원을 그려 모은 전기를 던집니다. 누에를 쓰러뜨렸습니다.', { finisher: true }], ['제이 버스터 · 파이어 버스터', '쌍권총처럼 쓸 수 있지만 작중에서는 거의 쓰이지 않았습니다.'], ['파이어 암 · 파이어 드릴', '양팔 듀크 파츠에서 나오는 집게(오른팔)와 드릴(왼팔). 30화에서만 사용.'], ['맥스 캐논', '건맥스가 변형한 캐논.', { finisher: true }]]),
  guides: ['fire-j-decker-structure'],
  sources: [N('fjd', '개요 · 특징 · 무장 · 정보상자'), JA('ファイヤージェイデッカー')] });

const buildNote = ko('빌드팀(국내명 타이거팀)은 건설 기계로 변형하는 팀입니다. 다른 팀과 달리 팀명이 이름에 붙지 않고 각자 고유한 이름을 씁니다. 한국판에서는 첫 등장 3화가 결방되어 설명 없이 등장했습니다.');
for (const [id, nm, ja, en, vk, kname, vehicle, slot, desc, ws, bp] of [
  ['mccrane', '맥클레인', 'マクレーン', 'McCrane', '한규희', '맥클레인', '크레인차', '빌드 타이거의 동체·오른팔', '빌드팀 리더(BP-301, 컴뱃 형사). 사격이 특기이며 합체 시 주 인격을 맡습니다. 이름은 다이하드의 존 맥클레인을 겸한 것으로 보입니다.', [['샷건', '스톡이 달린 대형 샷건.'], ['핸드건', '기본 장비.']], 'BP-301'],
  ['power-joe', '파워죠', 'パワージョー', 'Power Joe', '홍시호', '파워죠', '셔블 탱크', '빌드 타이거의 왼팔·발 파츠', 'BP-302, 쿵푸 형사. 이름은 굴착기 파워 셔블에서 왔습니다. 빠른 몸놀림과 타격기가 특기입니다.', [['톤파', '근접 타격용.'], ['쌍절곤', '근접 타격용.'], ['핸드건', '기본 장비.']], 'BP-302'],
  ['dumpson', '덤프슨', 'ダンプソン', 'Dumpson', '이종오', '덤프', '덤프트럭', '빌드 타이거의 양다리', 'BP-303, 레슬러 형사. 원판에서는 군인 같은 존댓말 캐릭터지만 한국판은 평범한 말투로 번역되었습니다.', [['덤벨', '훈련에도 쓰는 초중량 덤벨.'], ['핸드건', '기본 장비.']], 'BP-303'],
  ['drill-boy', '드릴보이', 'ドリルボーイ', 'Drill Boy', '이선호', '드릴보이', '드릴 전차 · 드릴 제트', '슈퍼 빌드 타이거의 가슴·다리, 등의 날개', '빌드팀 막내(BP-304, 축구 형사). 1994년 월드컵 무렵의 축구 붐을 반영한 컨셉입니다. 한국판에서 「축구~ 축구~」 대사로 기억됩니다.', [['머신건', '무릎(또는 정강이)의 기관총.'], ['사커 봄', '가슴에서 꺼내는 축구공 폭탄.'], ['핸드건', '기본 장비.']], 'BP-304']
]) {
  U({ id, name: { ko: nm, ja, en }, role: 'support', group: ko('빌드팀 (타이거팀)'), voiceKo: vk, dubNames: M(kname), summary: ko(desc), note: buildNote,
    forms: [{ id: 'vehicle', kind: 'vehicle', name: ko(vehicle) }, { id: 'robot', kind: 'robot', name: ko('로봇 형태') }],
    transformNote: ko('합체 위치: ' + slot + '.'), weapons: W(ws), sources: [N(id === 'mccrane' ? 'mccrane' : id === 'power-joe' ? 'powerjoe' : id === 'dumpson' ? 'dumpson' : 'drillboy', '개요 · 정보상자'), JA(ja)] });
}
U({ id: 'build-tiger', name: { ko: '빌드 타이거', ja: 'ビルドタイガー', en: 'Build Tiger' }, role: 'combination', group: ko('빌드팀 (타이거팀)'), isCombination: true, combineName: { ko: '건설합체', ja: '建設合体' },
  voiceKo: '한규희', dubNames: M('빌드 타이거'),
  summary: ko('빌드팀 3대가 건설합체한 형태. 세 대원의 마음이 맞아야 합체에 성공해, 두 번 실패한 뒤 세 번째에 성공했습니다. 가슴의 호랑이 얼굴은 사에지마 총감이 「멋있기 때문」에 넣었습니다.'),
  members: [{ unit: 'mccrane', slot: ko('동체·오른팔'), color: '#4fd1ff' }, { unit: 'power-joe', slot: ko('왼팔·발 파츠'), color: '#f6b73c' }, { unit: 'dumpson', slot: ko('양다리'), color: '#ff5d5d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 18.08, 'm'), sp('weight', '중량', 17.11, 't'), sp('power', '최고 출력', 19490, '마력')] }],
  weapons: W([['타이거 캐논', '오른쪽 어깨 크레인이 변형한 빔포.', { finisher: true }], ['합체총', '세 대원의 무기를 조합한 총. 빌드 타이거 때는 미사용.']]),
  guides: ['build-tiger-structure'],
  sources: [N('bt', '개요 · 특징 · 정보상자'), JA('ビルドタイガー')] });
U({ id: 'super-build-tiger', name: { ko: '슈퍼 빌드 타이거', ja: 'スーパービルドタイガー', en: 'Super Build Tiger' }, role: 'combination', group: ko('빌드팀 (타이거팀)'), isCombination: true, combineName: { ko: '초건설합체', ja: '超建設合体' },
  voiceKo: '한규희', dubNames: M('슈퍼 빌드 타이거'),
  summary: ko('빌드 타이거와 드릴보이가 초건설합체한 형태. 4명의 마음이 하나가 되어야 힘을 내며, 파이어 제이데커 등장 전까지 브레이브 폴리스 최고의 파워였습니다. 최종 합체에서 머리가 바뀌지 않는 첫 3+1 용자입니다.'),
  members: [{ unit: 'build-tiger', slot: ko('본체'), color: '#4fd1ff' }, { unit: 'drill-boy', slot: ko('가슴·다리·등의 날개'), color: '#ff9a3d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 21.1, 'm'), sp('weight', '중량', 20.26, 't')] }],
  combineNote: ko('분리된 드릴보이가 빌드 타이거의 가슴과 다리에 붙고, 등에는 드릴보이의 양 날개와 (빌드 타이거 때 발 파츠였던) 파워죠의 캐터필러가 붙습니다(위키백과 일본어판).'),
  weapons: W([['타이거 캐논', '빌드 타이거와 같으며 위력이 강화되었습니다.'], ['드릴 펀치', '오른손을 드릴처럼 회전시켜 찌릅니다.'], ['빌드 크래셔', '오른쪽 어깨 크레인에서 쏘는 철구.'], ['타이거 킥', '킥.'], ['타이거 기믈렛', '비클 형태 4대가 연결해 돌격하는 필살기(32화).', { finisher: true, dub: { mbc: '타이거 회전드릴' } }], ['합체총', '40·47화에서 사용.'], ['타이거 빔', '가슴 사벨타이거 입에서 쏘는 최강 필살기.', { finisher: true, dub: { mbc: '필살 타이거 (34화부터 타이거 빔)' } }], ['타이거 팽', '제이데커와의 합체 기술.', { finisher: true }]]),
  guides: ['super-build-tiger-structure'],
  sources: [N('sbt', '무장 · 초기 설정'), JA('スーパービルドタイガー')] });
U({ id: 'shadow-maru', name: { ko: '섀도우마루', ja: 'シャドウ丸', en: 'Shadow-Maru' }, role: 'support', group: ko('브레이브 폴리스 (로봇수사대 K-캅스)'), voice: '立木文彦', voiceKo: '김영훈', dubNames: M('섀도우 Z'),
  summary: ko('극비 수사를 맡는 5번째 대원(BP-501, 닌자 형사). 상황에 따라 여러 형태로 변형하는 다단 변형 로봇이며, 오른쪽 눈의 특수 카메라로 변장을 간파합니다. 변형 구호는 원판 「변화!」, 한국판 「변신!」입니다.'),
  forms: [{ id: 'robot', kind: 'robot', name: ko('인간형') }, { id: 'jet', kind: 'jet', name: ko('제트기'), desc: ko('고공 정찰·추적, 대원 운반.') }, { id: 'patrol', kind: 'vehicle', name: ko('위장 순찰차') }, { id: 'dog', kind: 'beast', name: ko('경찰견 (본인 말로는 늑대)') }, { id: 'tank', kind: 'vehicle', name: ko('전차') }],
  weapons: W([['닌자도', '반듯한 직도 대·소 두 자루.'], ['수리검', '강철도 베는 수리검.'], ['사슬낫', '근접 무기.'], ['발칸 · 라이플 · 핸드건', '은밀 활동이 주라 로봇 형태에서는 거의 쓰지 않습니다.']]),
  sources: [N('shadow', '개요 · 정보상자'), JA('シャドウ丸')] });
U({ id: 'kagero', name: { ko: '카게로우', ja: 'カゲロウ', en: 'Kagero' }, side: 'neutral', role: 'other', voiceKo: '안종덕', dubNames: M('미러'),
  summary: ko('섀도우마루의 시작형(BP-500X). 인간형·익룡형·경찰차형으로 변형하며 사슬낫을 씁니다. 엑셀런트 사의 신죠 켄이 AI를 훔쳐 악용했고, 결국 폭주해 섀도우마루의 손에 최후를 맞습니다. 한국판 이름 「미러」는 그림자 대신 거울에 비친 모습으로 표현한 것입니다.'),
  forms: [{ id: 'robot', kind: 'robot', name: ko('인간형') }, { id: 'ptero', kind: 'beast', name: ko('익룡형') }, { id: 'patrol', kind: 'vehicle', name: ko('경찰차형') }],
  sources: [N('kagero', '개요'), N('shadow', '활동')] });
U({ id: 'gunmax', name: { ko: '건맥스', ja: 'ガンマックス', en: 'Gunmax' }, role: 'support', voiceKo: '안종덕', dubNames: M('건맥스'),
  summary: ko('BP-601, 싸이카 형사. 고속도로 경찰대에서 성질머리 때문에 쫓겨나다시피 브레이브 폴리스에 들어왔습니다. 오토바이 「건바이크」와 함께 변신 형태를 바꿉니다. 개발자는 토도 주임입니다.'),
  forms: [{ id: 'robot', kind: 'robot', name: ko('로봇 형태') }, { id: 'armor', kind: 'combined', name: ko('건맥스 아머 (국내명 건맥스 무장)'), desc: ko('건바이크가 갑옷으로 변형해 합체. 비행 능력과 방어력이 늘어납니다.') }, { id: 'cannon', kind: 'weapon', name: ko('맥스 캐논 (국내명 맥스 캐논포)'), desc: ko('건맥스가 건바이크에 탄 채 변형한 캐논. 제이데커·파이어 제이데커가 장비합니다.') }],
  sources: [N('gunmax', '개요 · 변신 형태'), JA('ガンマックス')] });
U({ id: 'gun-bike', name: { ko: '건바이크', ja: 'ガンバイク', en: 'Gun Bike' }, role: 'support', summary: ko('건맥스 전용 오토바이. 전투 시 건맥스 아머로 변형하거나 맥스 캐논이 됩니다.'), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('오토바이') }], sources: [N('gunmax', '변신 형태'), JA('ガンバイク')] });

// 적 메카
const E = (o) => U({ side: 'enemy', role: 'villain-mech', group: null, ...o });
E({ id: 'chieftain', name: { ko: '치프턴', ja: 'チーフテン', en: 'Chieftain' }, dubNames: M('하이파이 치프턴'), voiceKo: '권혁수 · 이병식 · 홍시호',
  summary: ko('엑셀런트 사의 빅팀 오랜드가 만든 초AI 로봇 시리즈. 브레이브 폴리스의 안티테제로 「악의 마음」을 주입받았으며, 붉은 카메라 아이가 특징입니다. 쌍둥이 치프턴, 개조 치프턴, 하이퍼 치프턴, 이를 합친 아머드 치프턴, 블랙 치프턴 등 여러 형태로 등장합니다(25~47화).'),
  forms: [{ id: 'twins', kind: 'robot', name: ko('치프턴 쌍둥이 (25·26화)') }, { id: 'hyper', kind: 'robot', name: ko('하이퍼 치프턴 (29화)') }, { id: 'armored', kind: 'combined', name: ko('아머드 치프턴 (29화)'), desc: ko('하이퍼 치프턴 둘을 합친 형태. 파이어 제이데커 첫 합체의 계기가 됩니다.') }, { id: 'black', kind: 'robot', name: ko('블랙 치프턴 (44~47화)') }],
  sources: [N('chieftain', '개요'), EN('Chieftain Twins · Hyper Chieftain · Black Chieftains')] });
const enemyList = [
  ['death-magnet', '데스 마그넷', 'Death Magnet', '1', '가우스 박사가 만든 로봇. 몸통 코일의 자력 빔, 비행, 스텔스.', 'MBC판 표기 「데스마그네」(나무위키 기타 로봇 문단)'],
  ['barbarossa', '바르바로사', 'Barbarossa', '2', '비행, 쌍기관총, 비행 전투 유닛 소환. 실은 살아 있는 폭격기.'],
  ['gaizonite', '가이조나이트', 'Gaizonite', '3·26', '운석을 타고 온 규소 생명체. 더듬이의 붉은 전격으로 무기물을 조종합니다. 3화에서 빌드팀을 조종했습니다.'],
  ['dastogon', '다스토곤', 'Dastogon', '3', '오른팔 드릴.'],
  ['screwdriver', '스크루드라이버', 'Screwdriver', '4', '무슈 몽드의 사람 크기 암살 로봇. 굴착과 날카로운 손톱.'],
  ['black-russian', '블랙 러시안', 'Black Russian', '4', '무슈 몽드가 조종. 몸을 조각내 분리하고 가슴의 전기 집게를 씁니다.'],
  ['gawan', '가완', 'Gawan', '5', '긴 혀, 채찍 꼬리, 적응형 장갑.'],
  ['pierorobo', '피에로 로보', 'Pierorobo', '6', '광대 바이오 과학자 도닉이 조종. 신축 팔다리, 손가락 드릴, 허리 회전 기관총.'],
  ['bronze-kong', '브론즈 콩', 'Bronze Kong', '9', '미술품 도둑 와카바야시가 만든 바이오 청동 몸. 분열·충격 흡수·재생.'],
  ['abyss-guards', '어비스 가드', 'Abyss Guards', '11', '신죠 켄의 잠수함 어비스 경비 로봇. 사슬낫과 방패, 레이저총.'],
  ['brelicatodomes', '브렐리카토돔', 'Cabalientro Brelicatodomes', '12', '애벌레→번데기→나방형으로 빠르게 성장하는 괴물.'],
  ['death-metal', '데스메탈', 'Death Metal', '13', '크림슨 X 시스템 완성판. 요시키 일당이 조종. 레이저 흡수 어깨판과 결합식 창 두 자루.'],
  ['robotic-insects', '곤충 로봇', 'Robotic Cockroach · Beetle · Mantis', '14·15', '기가슈타인 3세 박사의 바퀴벌레·장수풍뎅이·사마귀형 로봇.'],
  ['gigazector', '기가젝터', 'Gigazector', '15', '팔 4개, 눈 전격, 지하 왕국 곤충 인간을 조종하는 음파.'],
  ['demars', '대철병 데마스', 'Big Steel Soldier Demars', '16', '굴착, 몸통 불꽃포 8문, 비행, 홀로그램.'],
  ['inti', '인티', 'Inti', '17', '사람의 탐욕을 끌어내 빙의시키는 고대의 석상 존재.'],
  ['doublebots', '더블봇', 'Doublebots', '19', '폐차를 개조한 로봇. 창 다리와 집게.'],
  ['bycross', '바이크로스', 'Bycross', '21', '전직 고속도로 순찰대원 키리사키가 조종. 오토바이로 분리.'],
  ['bullfighter-robo', '투우사 로보', 'Bullfighter Robo', '22', '켄타우로스형. 복면 레슬러 범죄왕 밀 아미고가 조종.'],
  ['gyrobot', '자이로봇', 'Gyrobot', '23', '마도 박사가 조종. 비행과 레이저포.'],
  ['tank-combined-robo', '전차 합체 로보', 'Tank Combined Robo', '26', '가이조나이트가 특수경찰 차량을 합쳐 만든 로봇. 몸 양쪽에 전차포 7문씩.'],
  ['satan-j-decker', '사탄 제이데커', 'Satan J-Decker', '26·27', '빅팀에게 탈취·개조되어 적이 된 제이데커.'],
  ['mechasaura', '메카사우라', 'Mechasaura', '28', '낫 팔과 에너지포 11문.'],
  ['psycho-gunner', '사이코 거너', 'Psycho Gunner', '31', '세 조각으로 분리, 초능력 에너지를 연료로 흡수.'],
  ['wetherd', '웨더드', 'Wetherd', '32', '자기 폭풍과 날씨 조작.'],
  ['janus', '야누스', 'Janus', '34', '버블건 자매가 조종. 방해 신호, 환영, 투명화.'],
  ['armgun', '암건', 'Armgun', '35', '포프킨스 박사가 만든 정밀 사격 로봇. 바퀴 다리 4개.'],
  ['biomecha', '바이오메카', 'Biomecha · Super Biomecha', '36', '바이오 과학자 쿠제의 생체 기계.'],
  ['god-whale', '갓 웨일', 'God Whale', '37', '전직 해양 학자가 만든 거대 사이보그 고래. 일각고래 뿔, 석유를 마셔 입에서 화염.'],
  ['nue', '누에', 'Nue', '38', '환술사 매지 데몬이 만든 인공 유령. 파이어 소드 롤링 선더에 쓰러졌습니다.'],
  ['trailer-robo', '트레일러 로보', 'Trailer Robo', '39', '트럭 트레일러로 위장하는 로봇.'],
  ['minotaur-robo', '미노타우로스 로보', 'Minotaur Robo', '42', '굴착과 눈 열선.'],
  ['baracron', '바라크론', 'Baracron', '42·43', '바라크 성인이 소환하는 괴수.'],
  ['mecha-victim', '메카 빅팀', 'Mecha Victim', '45·46', '빅팀의 AI를 옮긴 거대 로봇. 푸른 불꽃의 마상창.'],
  ['big-mother', '빅 마더', 'Big Mother', '45~47', '포르초이크 모자의 거대 메카. 입에서 하멜른 파를 내보내 포르초이크론 칩을 가진 기계를 조종합니다.'],
  ['mad-mother', '매드 마더', 'Mad Mother', '47', '빅 마더 지휘용 메카. 석상 위장, 등의 촉수, 낫, 복부 에너지포 4문.']
];
for (const [id, k, en, ep, desc, note] of enemyList) {
  E({ id: `jd-${id}`, name: { ko: k, en }, role: ['big-mother', 'mad-mother'].includes(id) ? 'final_boss' : 'grunt',
    summary: ko(`${ep}화 등장. ${desc}`), note: ko(note || '국내 표기를 확인하지 못해 영문명을 음역했습니다(자체 표기).'), nameBasis: 'estimate', sources: [EN(en)] });
}

// 인물
const C = [];
const P = (o) => C.push({ verification: 'checking', ...o });
P({ id: 'yuuta-tomonaga', name: { ko: '토모나가 유우타', ja: '友永 勇太', en: 'Yuuta Tomonaga' }, side: 'ally', role: 'protagonist', voice: '石川寛美', voiceKo: { mbc: '이선주' }, dubNames: M('최종일'), related: ['deckard', 'j-decker'],
  desc: ko('초등학교 4학년(10세)으로 브레이브 폴리스의 보스. 데커드의 초AI를 각성시켰습니다. 밝고 정의감이 강하며 그림을 잘 그립니다. 한국판에서는 계급 대신 이름 「최종일」로 불립니다.'), sources: [N('yuuta', '개요'), KO('한국판 성우진 (MBC)')] });
P({ id: 'jujo-saejima', name: { ko: '사에지마 쥬조', ja: '冴島 十三', en: 'Jujo Saejima' }, side: 'ally', role: 'other', voiceKo: { mbc: '김기현' }, dubNames: M('경찰청장'),
  desc: ko('경시총감이자 브레이브 폴리스 설립 발안자. 젊은 나이에 총감이 된 능력자이며, 빌드 타이거 가슴의 호랑이 얼굴을 「멋있기 때문」에 넣었습니다. 한국판에서는 경찰청장으로 바뀌었습니다. 성우는 내레이션도 겸합니다.'), sources: [N('saejima', '개요'), KO('한국판 성우진 (MBC)')] });
P({ id: 'kazuto-azuma', name: { ko: '아즈마 카즈토', ja: '東 一門' }, side: 'ally', role: 'other', voiceKo: { mbc: '권혁수' }, dubNames: M('마상일'),
  desc: ko('경시청 간부. 빌드 타이거의 호랑이 얼굴에 의문을 품는 장면으로 알려져 있습니다. 한국판 이름은 마상일(차장).'), sources: [N('bt', '특징 (대사 비교)'), KO('한국판 성우진 (MBC)')] });
P({ id: 'regina-argine', name: { ko: '레지나 아르진', ja: 'レジーナ・アルジーン', en: 'Regina Argine' }, side: 'ally', role: 'other', voice: '宮村優子', voiceKo: { mbc: '기경옥' }, dubNames: M('레지나 아르진'), related: ['duke', 'duke-fire'],
  desc: ko('12세에 케임브리지 대학 기계공학 박사가 된 천재 소녀. 스코틀랜드 야드 브레이브 폴리스 개발 주임으로 듀크를 개발했습니다. 유우타의 라이벌이자 이후 서로 의식하는 사이가 됩니다.'), sources: [N('regina', '개요')] });
P({ id: 'todo-chief', name: { ko: '토도 슌스케 (토도 주임)', ja: '藤堂 俊助' }, side: 'ally', role: 'other', related: ['gunmax'],
  desc: ko('건맥스의 개발자. 41화 무렵 영국에 파견되어 런던 브레이브 폴리스 개발을 돕습니다. 한국판 39화 제목은 「박사님이 사랑한 아들」로 의역되었습니다.'), sources: [N('main', '작품의 주제 · 영국의 브레이브 폴리스'), N('gunmax', '한국판')] });
P({ id: 'victim-orand', name: { ko: '빅팀 오랜드', ja: 'ビクティム・オーランド', en: "Victim O'Rand" }, side: 'enemy', role: 'leader', voiceKo: { mbc: '최원형' }, dubNames: M('빅팀 티저'), related: ['chieftain', 'jd-mecha-victim'],
  desc: ko('중간 보스. 엑셀런트 사의 과학자로 치프턴 시리즈를 만들었습니다. 원래 인물은 토니 크루세이더(노이바)에게 살해되었고, 그의 악한 인격을 옮긴 안드로이드가 활동합니다. 한국판 초반에는 「티저」로 더 많이 불렸습니다.'), sources: [N('victim', '개요'), EN("Victim O'Rand")] });
P({ id: 'ken-shinjo', name: { ko: '신죠 켄', en: 'Ken Shinjo' }, side: 'enemy', role: 'villain', dubNames: M('신두수'), related: ['kagero'],
  desc: ko('엑셀런트 사를 세운 전직 경찰 기술자. 카게로우의 AI를 훔쳐 자신의 성격으로 오염시켰습니다.'), note: ko('일본어 표기는 확인 중입니다.'), sources: [N('chars', '악역 › 엑셀런트 사'), EN('Ken Shinjo')] });
P({ id: 'neuva-fahrzeug', name: { ko: '노이바 포르초이크', ja: 'ノイバー・フォルツォイク', en: 'Neuva Fahrzeug' }, side: 'enemy', role: 'final_boss', voice: '飛田展男', voiceKo: { mbc: '안종덕' }, dubNames: M('노이바 포르초이크'),
  desc: ko('최종 보스. 에바의 아들로, 「토니 크루세이더」라는 이름으로 엑셀런트 사에 잠입해 빅팀을 살해했습니다. 이름은 독일어로 탈것을 뜻하는 Fahrzeug에서 왔습니다.'), sources: [N('neuva', '개요'), EN('Neuva Fahrzeug')] });
P({ id: 'eva-fahrzeug', name: { ko: '에바 포르초이크', ja: 'エヴァ・フォルツォイク', en: 'Eva Fahrzeug' }, side: 'enemy', role: 'final_boss', voice: '伊藤美紀', voiceKo: { mbc: '조예신' }, dubNames: M('에바 포르초이크'), related: ['jd-big-mother'],
  desc: ko('최종 보스. 초AI의 원형인 AI 컴퓨터 「포르초이크론」의 개발자로, 불법 인체실험으로 냉동형에 처해졌다가 아들 노이바에게 풀려납니다. 포르초이크론에 숨긴 비밀 회로로 로봇들을 조종하려 합니다.'), sources: [N('eva', '개요'), JA('シークレットサーキット')] });

const d = {
  id: 'j-decker',
  nameNote: ko('기본 표시 이름은 MBC 더빙판(로봇수사대 K캅스) 명칭이며 원작 음역을 함께 적습니다. 출연 성우는 두 명을 빼고 모두 MBC 성우극회 소속입니다. 국내 표기를 확인하지 못한 적 메카는 영문명을 음역했습니다.'),
  overview: {
    primaryDub: 'mbc',
    synopsis: ko('과학이 발전한 21세기(작중 2010년), 로봇 범죄와 바이오 괴물 같은 하이테크 범죄가 늘자 경시청은 로봇 형사 부서 「브레이브 폴리스」를 만듭니다. 초등학생 토모나가 유우타와의 만남으로 마음(초AI)을 얻은 데커드와 동료 로봇 형사들이 사건을 해결하며, 인간이란 무엇인가를 묻는 이야기입니다.'),
    broadcast: { start: '1994-02-05', end: '1995-01-28', episodes: 48, network: { ko: '나고야 TV 제작 · TV 아사히 계열', ja: '名古屋テレビ・テレビ朝日系列' }, slot: { ko: '토요일 17:00 (일본 시간)' } },
    koreanReleases: [
      { version: 'mbc', label: ko('MBC판'), title: ko('로봇수사대 K캅스'), channel: 'MBC', period: '1996-03-21 ~ 1996-06-04', note: ko('월~목 오후 5시 20분, 「나디아」 후속. MBC프로덕션 제작, 녹음 연출 염영돈. 1998-03-13~06-25와 2000년에 두 차례 재방송, 투니버스에서도 방영. 손오공이 판권을 사 대여용 비디오로도 냈습니다. 심의 문제로 일부 에피소드가 결방되었습니다.'), verification: 'checking', sources: [N('main', '해외 공개 › 대한민국 · 정보상자'), KO('정보상자 · 도입부')] }
    ],
    production: ko('나고야 TV · 도큐 에이전시 · 선라이즈'),
    staff: [{ role: ko('감독'), name: '高松信司' }, { role: ko('메카 디자인'), name: '大河原邦男' }, { role: ko('음악'), name: '岩崎文紀' }],
    facts: [
      ko('용자 시리즈 5번째 작품이자 타카마츠 3부작의 두 번째. 용자들이 처음으로 국가기관(경찰)에 소속되어 신분을 드러내고 활동합니다.'),
      ko('용자 시리즈 최고 평균 시청률(4.8%). 인공지능과 마음, 인간성에 대한 깊은 이야기로 스토리 평가가 높습니다.'),
      ko('전작의 조연 용자 홀대를 반성해 모든 대원에게 비중을 나눈 군상극으로 만들었습니다. 3+1 합체와 그레이트 합체 이외의 합체 용자가 없습니다.'),
      ko('대원들은 두뇌(포르초이크론 기반 초AI)를 옮겨 사람 크기 몸체로도 활동하고, 크게 다치면 기름이 피처럼 흐르는 연출로 인간성을 강조합니다.'),
      ko('형사 드라마 「태양에 외쳐라!」 오마주가 많고, 런던 브레이브 폴리스는 전작 다이버즈의 리파인 디자인입니다.')
    ],
    basis: 'secondary', verification: 'checking',
    sources: [N('main', '개요 · 특징 · 설정 · 해외 공개'), JA('정보상자')]
  },
  characters: C,
  units,
  guides: ['j-decker-structure', 'duke-fire-structure', 'fire-j-decker-structure', 'build-tiger-structure', 'super-build-tiger-structure']
};
const others = new Set();
for (const f of fs.readdirSync('data/series')) if (f !== 'j-decker.json') for (const u of JSON.parse(fs.readFileSync('data/series/' + f, 'utf8')).units) others.add(u.id);
validateSeries(d, others);
// 2026-12-11 사용자 요청으로 뺀 적군 로봇은 다시 만들지 않고, 새 인물(박나영·차세라)을 넣습니다(j-decker-2026-12-11.mjs).
applyCleanup(d);
writeJSON('data/series/j-decker.json', d);
activateSeries('j-decker', { sources: [JA('정보상자'), N('main', '정보상자')] });
console.log('j-decker units', units.length, 'chars', C.length);
