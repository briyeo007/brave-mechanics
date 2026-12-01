// 태양의 용자 파이버드 (국내 방영명: 지구용사 선가드) 데이터 생성
// 근거: 나무위키(우선) · 위키백과 일본어판(정보상자 제원·합체 부위) · 위키백과 한국어판(KBS 성우진·주제가)
import fs from 'node:fs';
import { ko, sp, W, dub, namuRefs, writeJSON, activateSeries, validateSeries } from './build-lib.mjs';

const N = namuRefs({
  main: '태양의 용자 파이버드', fb: '파이버드', gb: '그랑버드', great: '그레이트 파이버드', guard: '가드팀', guardion: '가디언(태양의 용자 파이버드)',
  sguardion: '슈퍼 가디언', baron: '바론팀', drias: '드라이어스', shura: '슈라&조르', katori: '카토리 유우타로', kenta: '아마노 켄타',
  haruka: '아마노 하루카', hiroshi: '아마노 히로시(태양의 용자 파이버드)'
});
const JA = (loc) => ({ id: 'wp-ja-fighbird', locator: loc });
const KO = (loc) => ({ id: 'wp-ko-fighbird', locator: loc });
const K = (v) => dub({ kbs: v });
const R = (h, w, run, jump) => [sp('height', '전고', h, 'm'), sp('weight', '중량', w, 't'), sp('speed', '주행 속도', run, 'km/h'), sp('jump', '점프력', jump, 'm')];
const V = (len, top) => [sp('length', '전장', len, 'm'), sp('speed', '최고 속도', top, '')];

const units = [];
const U = (o) => { units.push({ side: 'ally', basis: 'secondary', verification: 'checking', group: ko('우주경비대'), ...o }); return o; };

U({ id: 'fighbird', name: { ko: '파이버드', ja: 'ファイバード', en: 'Fighbird' }, role: 'main', dubNames: K('선가드'), pilots: ['yutaro-katori'],
  summary: ko('우주경비대원 카토리 유우타로(국내명 한불새)가 서포트 메카 「파이어 제트」와 융합한 모습. 평소 인간 형태로 생활하다 전투 때 비클과 융합하는 설정은 이 작품에서 시작되었습니다.'),
  forms: [{ id: 'jet', kind: 'jet', name: ko('파이어 제트'), specs: V(26.2, 'M5.2') }, { id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: R(20.1, 45.5, 150.5, 250.9) }],
  sources: [N('fb', '개요'), N('katori', '개요'), JA('ファイバード')] });
U({ id: 'armed-fighbird', name: { ko: '무장합체 파이버드', ja: '武装合体ファイバード', en: 'Armed Fighbird' }, role: 'combination', isCombination: true, combineName: ko('무장합체'), dubNames: K('선가드 전신무장'),
  summary: ko('파이버드의 합체 강화 형태. 합체 구성은 확인 중입니다.'), members: [{ unit: 'fighbird', slot: ko('본체'), color: '#ff5d5d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: R(20.2, 65.0, 166.0, 280.8) }],
  sources: [N('fb', '개요 (국내 명칭)'), JA('武装合体ファイバード')] });
U({ id: 'granbird', name: { ko: '그랑버드', ja: 'グランバード', en: 'Granbird' }, role: 'main', dubNames: K('슈퍼 선가드'),
  summary: ko('카토리가 우주왕복선형 「파이어 셔틀」과 융합한 형태. 국내에서는 명절 특선 방영 때 「그랑버드」로 나왔다가 정식 방영부터 「슈퍼 선가드」가 되었습니다.'),
  forms: [{ id: 'shuttle', kind: 'vehicle', name: ko('파이어 셔틀'), specs: V(28.0, 'M9.2') }, { id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: R(21.0, 60.0, 140.0, 220.9) }],
  sources: [N('gb', '개요'), N('katori', '개요'), JA('グランバード')] });
U({ id: 'jet-granbird', name: { ko: '제트합체 그랑버드', ja: 'ジェット合体グランバード', en: 'Jet Granbird' }, role: 'combination', isCombination: true, combineName: ko('제트합체'),
  summary: ko('그랑버드의 합체 강화 형태.'), members: [{ unit: 'granbird', slot: ko('본체'), color: '#4fd1ff' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: R(21.2, 85.6, 166.0, 280.8) }],
  sources: [JA('ジェット合体グランバード')] });
U({ id: 'great-fighbird', name: { ko: '그레이트 파이버드', ja: 'グレートファイバード', en: 'Great Fighbird' }, role: 'combination', isCombination: true, dubNames: K('그레이트 선가드'),
  summary: ko('파이어 제트와 파이어 셔틀 두 대와 모두 합체한 최종 형태. 국내판에서는 합체 구호가 「무적의 용사」로 바뀌었습니다. 용자 시리즈에서 유일하게 주역 용자가 모두 비행체로만 구성된 작품입니다.'),
  members: [{ unit: 'fighbird', slot: ko('확인 중'), color: '#ff5d5d' }, { unit: 'granbird', slot: ko('확인 중'), color: '#4fd1ff' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: R(30.5, 105.5, 250.6, 590.2) }],
  sources: [N('great', '개요'), N('katori', '개요'), N('main', '특징'), JA('グレートファイバード')] });

// 가드팀
const GN = ko('가드팀은 구조용 비클로 통일된 팀입니다(가드 윙 제외 백팩에 전투용 헬멧 내장, 「메트 온」으로 착용). 합체 구호는 「폼 업」.');
for (const [id, nm, ja, en, veh, vs, rs, slot] of [
  ['guard-star', '가드 스타', 'ガードスター', 'Guard Star', '순찰차', V(5.6, '450km/h'), R(10.2, 25.5, 300.6, 90.6), '가디언의 흉부·머리 (가디언 인격 담당)'],
  ['guard-fire', '가드 파이어', 'ガードファイアー', 'Guard Fire', '소방차', V(8.6, '320.9km/h'), R(10.5, 32.6, 260.0, 60.8), '가디언의 양팔·동체'],
  ['guard-rescue', '가드 레스큐', 'ガードレスキュー', 'Guard Rescue', '구급차', V(6.2, '380km/h'), R(9.8, 27.9, 280.0, 75.0), '가디언의 양다리'],
  ['guard-wing', '가드 윙', 'ガードウィング', 'Guard Wing', '제트 헬기', V(12.5, 'M0.98'), R(11.0, 32.0, 62.6, 190.6), '슈퍼 가디언의 추가 파츠 (카토리의 구원 요청으로 온 대원)']
]) U({ id, name: { ko: nm, ja, en }, role: 'support', group: ko('가드팀'), summary: ko(`${veh}에서 변형하는 가드팀 대원.`), note: GN, forms: [{ id: 'vehicle', kind: 'vehicle', name: ko(veh), specs: vs }, { id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: rs }], transformNote: ko('합체 위치: ' + slot + '.'), sources: [N('guard', '개요'), N('guardion', '개요'), JA(ja)] });
U({ id: 'guardion', name: { ko: '가디언', ja: 'ガーディオン', en: 'Guardion' }, role: 'combination', group: ko('가드팀'), isCombination: true, combineName: ko('폼 업'),
  summary: ko('가드팀 초기 3인의 합체. 가드 스타의 인격이 중심이며 구조가 주 임무입니다. 국내판 등장 구호는 「대지의 용사! 가디언!」.'),
  members: [{ unit: 'guard-star', slot: ko('흉부·머리'), color: '#4fd1ff' }, { unit: 'guard-fire', slot: ko('양팔·동체'), color: '#ff5d5d' }, { unit: 'guard-rescue', slot: ko('양다리'), color: '#f6b73c' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: R(20.2, 85.0, 250.5, 98.0) }],
  weapons: W([['가디언 스타 플래시', '국내판 기술명.', { finisher: true }]]),
  guides: ['guardion-structure'],
  sources: [N('guardion', '개요'), JA('ガーディオン')] });
U({ id: 'super-guardion', name: { ko: '슈퍼 가디언', ja: 'スーパーガーディオン', en: 'Super Guardion' }, role: 'combination', group: ko('가드팀'), isCombination: true,
  summary: ko('가디언에 가드 윙이 더해진 4체 합체로 공중전도 가능해졌습니다. 국내 구호는 「대지의 용사 슈퍼 가디언!」. 인격은 위키백과 일본어판이 가드 윙 중심, 나무위키는 한국판에서 가드 스타가 맡는다고 적고 있습니다.'),
  members: [{ unit: 'guardion', slot: ko('본체'), color: '#4fd1ff' }, { unit: 'guard-wing', slot: ko('추가 파츠 (부위 확인 중)'), color: '#9be15d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: R(25.0, 117.0, 600, 125.2) }],
  verification: 'disputed',
  sources: [N('sguardion', '개요'), JA('スーパーガーディオン')] });

// 바론팀
for (const [id, nm, ja, en, veh, vs, rs, slot] of [
  ['ace-baron', '에이스 바론', 'エースバロン', 'Ace Baron', '비클', V(12.5, '200.5km/h'), R(13.1, 50.0, 150.0, 60.5), '썬더 바론의 중심 (확인 중)'],
  ['drill-baron', '드릴 바론', 'ドリルバロン', 'Drill Baron', '드릴 전차', V(8.1, '105.0km/h (지상) · 79.5km/h (지중)'), R(9.0, 20.5, 85.0, 45.5), '썬더 바론의 왼팔·썬더 제트 기수'],
  ['road-baron', '로드 바론', 'ロードバロン', 'Road Baron', '비클', V(7.6, '210.0km/h'), R(8.0, 17.5, 105.2, 50.2), '썬더 바론의 오른팔 쪽 (다리가 오른쪽 어깨)'],
  ['aqua-baron', '아쿠아 바론', 'アクアバロン', 'Aqua Baron', '수중 비클', V(9.0, '수중 75kt · 수상 120kt'), R(8.5, 16.5, 75.0, 40.5), '확인 중'],
  ['sky-baron', '스카이 바론', 'スカイバロン', 'Sky Baron', '항공기', V(9.05, 'M1.5'), R(8.5, 15.5, 80.5, 90.0), '확인 중']
]) U({ id, name: { ko: nm, ja, en }, side: 'neutral', role: 'support', group: ko('바론팀'), summary: ko(`${veh}에서 변형하는 바론팀 대원.`), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko(veh), specs: vs }, { id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: rs }], transformNote: ko('합체 위치: ' + slot + '.'), sources: [N('baron', '개요'), JA(ja)] });
U({ id: 'thunder-baron', name: { ko: '썬더 바론', ja: 'サンダーバロン', en: 'Thunder Baron' }, side: 'neutral', role: 'combination', group: ko('바론팀'), isCombination: true,
  summary: ko('바론팀이 합체한 형태. 드릴 탱크로 변신하는 멤버와 양 어깨의 대포 구성은 이후 랜드 바이슨 등으로 계승되었습니다. 국내판 성우 평가는 한국판이 더 좋다는 의견이 있습니다.'),
  members: [{ unit: 'ace-baron', slot: ko('확인 중'), color: '#ff5d5d' }, { unit: 'drill-baron', slot: ko('왼팔'), color: '#f6b73c' }, { unit: 'road-baron', slot: ko('오른팔 쪽'), color: '#4fd1ff' }, { unit: 'aqua-baron', slot: ko('확인 중'), color: '#9be15d' }, { unit: 'sky-baron', slot: ko('확인 중'), color: '#a78bfa' }],
  forms: [{ id: 'jet', kind: 'jet', name: ko('썬더 제트'), specs: V(22.5, 'M3.5') }, { id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: R(22.0, 120.0, 120.0, 150.0) }],
  sources: [] });

// 적
const E = (o) => U({ side: 'enemy', group: ko('드라이어스 일당'), ...o });
E({ id: 'drias', name: { ko: '드라이어스', ja: 'ドライアス', en: 'Drias' }, role: 'final_boss', dubNames: K('드라이어스'),
  summary: ko('지구를 암흑 세계로 만들려는 사악한 우주 에너지 생명체이자 최종 보스. 모든 용자가 덤벼도 상대가 안 되는 압도적 강적으로 그려진 첫 최종 보스입니다. 국내에서는 주인공 측보다 인기가 많았을 정도입니다. 데스 이글·데스 타이거·데스 드래곤이 「야수 합체」해 완성됩니다.'),
  isCombination: true,
  members: [{ unit: 'death-eagle', slot: ko('상반신'), color: '#a78bfa' }, { unit: 'death-tiger', slot: ko('오른쪽 반신 (등의 데스 캐논은 분할되어 양 어깨)'), color: '#f6b73c' }, { unit: 'death-dragon', slot: ko('왼쪽 반신 (등의 날개는 데스 실드)'), color: '#ff5d5d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: R(33.5, 120.8, 200.0, 360.5) }],
  weapons: W([['드라이어스의 검', '국내판 명칭 「악마의 검」.', { dub: { kbs: '악마의 검' } }]]),
  guides: ['drias-structure'],
  sources: [N('drias', '개요'), N('main', '인기 › 대한민국'), JA('ドライアス')] });
for (const [id, nm, ja, en, desc, rs] of [
  ['death-eagle', '데스 이글', 'デス・イーグル', 'Death Eagle', '독수리형 메카. 드라이어스의 상반신이 되는 분신체.', [sp('height', '전고', 19.1, 'm')]],
  ['death-tiger', '데스 타이거', 'デス・タイガー', 'Death Tiger', '주황색 호랑이형 메카. 드라이어스의 오른쪽 반신이 되는 분신체. 데스 이글에 타고 날기도 합니다.', R(18.1, 40.5, 285.0, 245.5)],
  ['death-dragon', '데스 드래곤', 'デス・ドラゴン', 'Death Dragon', '붉은 드래곤형 메카. 드라이어스의 왼쪽 반신이 되는 분신체. 수중전에 대응합니다.', R(24.0, 44.0, 155.2, 150.2)]
]) E({ id, name: { ko: nm, ja, en }, role: 'villain-mech', summary: ko(desc), forms: [{ id: 'beast', kind: 'beast', name: ko('짐승형'), specs: rs }], sources: [JA(ja)] });

const C = [
  { id: 'yutaro-katori', name: { ko: '카토리 유우타로', en: 'Yutaro Katori' }, side: 'ally', role: 'protagonist', dubNames: K('한불새'), voiceKo: { kbs: '김일' }, related: ['fighbird', 'granbird', 'great-fighbird'], desc: ko('우주경비대원. 평소 인간 형태로 생활하다 파이어 제트와 합체하면 파이버드(선가드), 파이어 셔틀과 합체하면 그랑버드(슈퍼 선가드)가 됩니다. 존경하는 인물은 우주경찰 엑스카이저라는 설정입니다. 국내명은 원판 성 「불새(火鳥)」를 참고했습니다.'), verification: 'checking', sources: [N('katori', '개요'), N('main', '특징'), KO('한국어판 › 더빙판 성우진')] },
  { id: 'kenta-amano', name: { ko: '아마노 켄타', en: 'Kenta Amano' }, side: 'ally', role: 'protagonist', dubNames: K('나용기'), voiceKo: { kbs: '박영남' }, desc: ko('아마노 일가의 소년. KBS 더빙판 캐스팅 목록에서는 불새보다 위에 올라 있습니다.'), verification: 'checking', sources: [N('kenta', '개요'), KO('한국어판 › 더빙판 성우진')] },
  { id: 'haruka-amano', name: { ko: '아마노 하루카', en: 'Haruka Amano' }, side: 'ally', role: 'other', dubNames: K('나희망'), voiceKo: { kbs: '배정미' }, desc: ko('아마노 일가의 딸. 국내명과 달리 초현실주의자입니다.'), verification: 'checking', sources: [N('haruka', '개요'), KO('한국어판 › 더빙판 성우진')] },
  { id: 'hiroshi-amano', name: { ko: '아마노 히로시', en: 'Hiroshi Amano' }, side: 'ally', role: 'other', dubNames: K('나천재'), voiceKo: { kbs: '이완호' }, desc: ko('아마노 일가의 박사. 국내명에도 「천재(天才)」의 천(天) 자가 들어갑니다. 용자들을 돕는 지구인이 모두 아마노 일가인 설정은 「썬더버드」의 영향으로 보입니다.'), verification: 'checking', sources: [N('hiroshi', '개요'), N('main', '특징'), KO('한국어판 › 더빙판 성우진')] },
  { id: 'drias-char', name: { ko: '드라이어스 (인간형)', en: 'Drias' }, side: 'enemy', role: 'final_boss', voiceKo: { kbs: '김현직' }, related: ['drias'], desc: ko('우주 황제 드라이어스. 적 간부가 변신 로봇이 아니라 인간 형태로 등장하는 설정이 이 작품에서 시작되었습니다.'), verification: 'checking', sources: [N('drias', '개요'), N('main', '특징'), KO('한국어판 › 더빙판 성우진')] },
  { id: 'shura-zoru', name: { ko: '슈라 & 조르', en: 'Shura & Zoru' }, side: 'enemy', role: 'villain', dubNames: K('수라 & 조르'), voiceKo: { kbs: '신흥철 · 안종익' }, desc: ko('드라이어스의 부하인 사악한 에너지 생명체들. 장고 박사가 만든 안드로이드에 깃들어 활동합니다.'), verification: 'checking', sources: [N('shura', '개요'), KO('한국어판 › 더빙판 성우진')] },
  { id: 'dr-jango', name: { ko: '장고 박사', en: 'Dr. Jango' }, side: 'enemy', role: 'villain', voiceKo: { kbs: '성창수' }, desc: ko('드라이어스 일당의 과학자. 슈라·조르가 깃드는 안드로이드를 만들었습니다.'), verification: 'checking', sources: [N('shura', '개요'), KO('한국어판 › 더빙판 성우진')] }
];

const d = {
  id: 'fighbird',
  nameNote: ko('기본 표시 이름은 KBS 더빙판(지구용사 선가드) 명칭이며 원작 음역을 함께 적습니다. 김웅종 PD와 윤경아 번역가의 로컬라이징으로 유명합니다.'),
  overview: {
    primaryDub: 'kbs',
    synopsis: ko('지구를 암흑 세계로 만들려는 우주 에너지 생명체 드라이어스에 맞서 우주경비대원 카토리 유우타로가 인간의 몸으로 지구에 와 아마노 일가와 함께 살며, 파이어 제트와 융합한 파이버드로 싸웁니다.'),
    broadcast: { start: '1991-02-02', end: '1992-02-01', episodes: 48, network: { ko: '나고야 TV 제작 · TV 아사히 계열', ja: '名古屋テレビ・テレビ朝日系列' }, slot: { ko: '토요일 17:00 (일본 시간)' } },
    koreanReleases: [
      { version: 'kbs', label: ko('KBS판'), title: ko('지구용사 선가드'), channel: 'KBS 2TV', period: '1996-01-01 ~ (정규 방영 1996 ~ 1998)', note: ko('1996년 1월 1~2일 신정 특선(오후 4시 10분, 2편씩 50분)으로 처음 방영된 뒤 정규 편성되었습니다. KBS 영상사업단 제작(연출 김웅종, 번역 윤경아). 지상파 방영이라 편집이 많았고, 투니버스가 2000·2005년에 재방영했습니다. 서울애니메이션이 비디오를 냈습니다.'), verification: 'checking', sources: [N('main', '해외 공개 › 대한민국'), KO('정보상자 · 도입부 · 한국어판')] }
    ],
    production: ko('나고야 TV · 도큐 에이전시 · 선라이즈'),
    staff: [{ role: ko('감독'), name: '谷田部勝義' }, { role: ko('메카 디자인'), name: '大河原邦男' }, { role: ko('음악'), name: '渡辺俊幸' }],
    facts: [
      ko('용자 시리즈 2번째 작품. 70년대 거대로봇물과 슈퍼맨 같은 미국 슈퍼히어로 느낌을 섞었습니다. 제목은 태양→불새(Firebird)→파이버드로 지은 것으로 추정되며, 영문 표기는 Fighbird입니다.'),
      ko('주역 용자가 평소 인간 형태로 생활하다 비클과 융합하는 설정, 인간형 적 간부, 조연 용자의 마무리 공격, 압도적인 최종 보스, 3+1 합체 등 많은 시리즈 공식이 이 작품에서 시작되었습니다.'),
      ko('용자 시리즈 최초로 아군 용자가 파괴되는 장면이 도입되었습니다.'),
      ko('국내 첫 방영 이전인 1991년 가을 「태양의 용사 파이어버드」라는 비디오가 나왔다는 주장이 있으나, 나무위키는 KBS 신정 특선을 국내 첫 도입으로 적고 있어 확인 중입니다.')
    ],
    toyNotes: [ko('국내 완구는 손오공이 라이선스 생산했습니다. 초판은 일본판에 맞춘 「화이어버드」 표기로 나오기도 했고, 이후 선가드 이름으로 출시되었습니다. 굿스마일 THE합체로 파이버드(2025년 3월)와 그랑버드가 제품화되었습니다.')],
    basis: 'secondary', verification: 'checking',
    sources: [N('main', '개요 · 특징 · 해외 공개 · 장난감'), JA('정보상자')]
  },
  characters: C, units,
  guides: ['guardion-structure', 'drias-structure']
};
// 썬더 바론 출처 정리
units.find((u) => u.id === 'thunder-baron').sources = [N('baron', '합체'), JA('サンダーバロン · ドリルバロン')];
const others = new Set();
for (const f of fs.readdirSync('data/series')) if (f !== 'fighbird.json') for (const u of JSON.parse(fs.readFileSync('data/series/' + f, 'utf8')).units) others.add(u.id);
validateSeries(d, others);
writeJSON('data/series/fighbird.json', d);
activateSeries('fighbird', { period: '1991-02-02 ~ 1992-02-01', sources: [JA('정보상자'), N('main', '정보상자')] });
console.log('fighbird units', units.length, 'chars', C.length);
