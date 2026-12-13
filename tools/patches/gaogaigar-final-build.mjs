// 용자왕 가오가이가 FINAL 데이터 생성 (작품 목록에 새 항목 추가)
// 근거: 나무위키(우선) · 위키백과 일본어판 「勇者王ガオガイガーFINAL」(발매·주제가)
import fs from 'node:fs';
import { ko, sp, W, dub, namuRefs, writeJSON, validateSeries } from './build-lib.mjs';
import { applyCleanup } from './gaogaigar-final-2026-12-14.mjs';

const N = namuRefs({
  main: '용자왕 가오가이가 FINAL', gggtv: '용자왕 가오가이가 FINAL GRAND GLORIOUS GATHERING', gf: '가오파이가', genesic: '제네식 가오가이가',
  tenryujin: '천룡신', koryu: '광룡', anryu: '암룡', crusher: '골디온 크러셔', sol11: '솔 11 유성주', renais: '르네 카디프 시시오',
  pisa: '피사 솔', pasq: '파스Q머신', abel: '아벨(용자왕 가오가이가)', pia: '피아데켐', project: '가오파이가 프로젝트'
});
const JA = (loc) => ({ id: 'wp-ja-gaogaigar-final', locator: loc });
const A = (v) => dub({ anibox: v });

// 출처 등록
const SRCF = 'data/sources.json';
const S = JSON.parse(fs.readFileSync(SRCF, 'utf8'));
if (!S.sources.some((s) => s.id === 'wp-ja-gaogaigar-final')) {
  S.sources.push({ id: 'wp-ja-gaogaigar-final', kind: 'web', tier: 'secondary', lang: 'ja', title: '勇者王ガオガイガーFINAL', publisher: 'Wikipedia 日本語版', url: 'https://ja.wikipedia.org/wiki/' + encodeURIComponent('勇者王ガオガイガーFINAL'), accessed: '2026-12-01', note: { ko: '일본어 2차 자료. 정보상자(발매·방송)와 「主題歌」 절을 원문으로 확인했습니다.' } });
  writeJSON(SRCF, S);
}

const units = [];
const U = (o) => { units.push({ side: 'ally', basis: 'secondary', verification: 'checking', group: ko('GGG'), ...o }); return o; };
U({ id: 'gaofighgar', name: { ko: '가오파이가', en: 'GaoFighGar' }, role: 'main', isCombination: true, combineName: ko('파이널 퓨전'), dubNames: A('가오파이거'), pilots: ['guy-shishioh'],
  summary: ko('가오가이가의 후계기 「파이팅 가오가이가」(GBR-11). 갈레온이 마모루와 우주로 떠난 뒤 GGG가 2006년 가오파이가 프로젝트로 개발한 순수 지구제 기체로, 팬텀 가오를 중심으로 한 가오 머신 3대와 파이널 퓨전합니다. 디자인은 Z건담을 디자인한 후지타 카즈미.'),
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태') }],
  combineNote: ko('팬텀 가오를 주축으로 새로 개발된 가오 머신 3대와 파이널 퓨전합니다. 각 머신의 담당 부위는 열람한 서술에서 확인 중입니다.'),
  sources: [N('gf', '개요'), N('project', '개요')] });
U({ id: 'genesic-gaogaigar', name: { ko: '제네식 가오가이가', en: 'Genesic GaoGaiGar' }, role: 'combination', isCombination: true, combineName: ko('파이널 퓨전'), dubNames: A('제네식 가오가이거'), pilots: ['guy-shishioh'],
  summary: ko('제네식 갈레온과 가이가 퓨전한 제네식 가이가에 5대의 제네식 머신이 파이널 퓨전한 「완성용자왕」. 「파괴신」이라고도 불리는 가오가이가의 진짜 모습이자 원형으로, 녹색 별의 지도자 카인이 솔 11 유성주에 맞서려고 만든 안티 프로그램입니다. GBR-1 가오가이가와 GBR-11 가오파이가는 갈레온 블랙박스에서 얻은 이 기체의 단편적 데이터로 만들어졌습니다.'),
  forms: [
    { id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 31.5, 'm'), sp('length', '전장', '34.7 (가제트 페더 전개 45.5)', 'm'), sp('width', '전폭', '37.5 (가제트 페더 전개 64.1)', 'm'), sp('weight', '중량', 684.7, 't'), sp('power', '출력', '약 1억 이상', 'kW'), sp('speed', '주행 속도', 195.0, 'km/h')] },
    { id: 'galeon', kind: 'beast', name: ko('제네식 갈레온'), specs: [sp('height', '전고', 9.8, 'm'), sp('weight', '중량', 118.1, 't'), sp('power', '출력', 210000, 'kW'), sp('speed', '속도', '지상 450km/h · 공중 마하 2.8', '')] },
    { id: 'gaigar', kind: 'robot', name: ko('제네식 가이가'), specs: [sp('height', '전고', 23.5, 'm'), sp('weight', '중량', 195.3, 't'), sp('power', '출력', '2,500,000+', 'kW')] }
  ],
  combineNote: ko('제네식 가이가와 제네식 머신 5대가 합체합니다. 각 머신의 이름과 담당 부위는 확인 중입니다.'),
  weapons: W([['골디온 크러셔', '하이퍼 툴이자 가오가이가의 궁극 무기(정식 명칭: 그래비티 쇼크웨이브 제네레이팅 디비전 툴). 골디마그의 AI가 탑재되어 있습니다.', { finisher: true }]]),
  sources: [N('genesic', '개요 · 정보상자'), N('sol11', '개요'), N('crusher', '개요')] });
U({ id: 'koryu', name: { ko: '광룡', en: 'Koryu' }, role: 'support', group: ko('용신로보 (프랑스 샤쇠르)'),
  summary: ko('프랑스제 여성형 용신로보(GBR-8). 샤쇠르 소속에서 GGG로 왔으며 메이서포 장갑차로 변형합니다. 천룡신의 언니 쪽으로, 머리(메이저 빔 조종석)를 맡습니다.'), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('메이서포 장갑차') }, { id: 'robot', kind: 'robot', name: ko('로봇 형태') }], sources: [N('koryu', '개요'), N('tenryujin', '개요')] });
U({ id: 'anryu', name: { ko: '암룡', en: 'Anryu' }, role: 'support', group: ko('용신로보 (프랑스 샤쇠르)'),
  summary: ko('프랑스제 여성형 용신로보(GBR-9). MLRS(다연장 로켓)로 변형합니다. 천룡신의 동생 쪽으로, 가슴 파츠인 미러 실드를 가집니다. 오빠들을 존댓말로 부릅니다.'), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('MLRS') }, { id: 'robot', kind: 'robot', name: ko('로봇 형태') }], sources: [N('anryu', '개요'), N('tenryujin', '개요')] });
U({ id: 'tenryujin', name: { ko: '천룡신', en: 'Tenryujin' }, role: 'combination', group: ko('용신로보 (프랑스 샤쇠르)'), isCombination: true, combineName: ko('심메트리컬 도킹'),
  summary: ko('광룡과 암룡이 심메트리컬 도킹한 여성형 로봇. 초룡신·격룡신에게 여동생으로 인식되며, 두 기체 어느 쪽과도 다른 차갑고 냉혹한 인격이 나타납니다.'),
  members: [{ unit: 'koryu', slot: ko('머리 (메이저 빔 조종석)'), color: '#ffd23f' }, { unit: 'anryu', slot: ko('가슴 파츠 (미러 실드)'), color: '#a78bfa' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('power', '최대 출력', 9720000, 'kW')] }],
  sources: [N('tenryujin', '개요 · 정보상자')] });

const E = (o) => U({ side: 'enemy', group: ko('솔 11 유성주'), ...o });
E({ id: 'pisa-sol', name: { ko: '피사 솔', en: 'Pisa Sol' }, role: 'final_boss', dubNames: A('피사 소울'),
  summary: ko('솔 11 유성주의 본체이자 최종 보스. 소녀 형상은 중추 프로그램 AI일 뿐이고, 실체는 태양만 한 크기로 빛을 내는 거대 구조물입니다. 국내판은 「피사 소-루」를 잘못 옮겨 「피사 소울」로 표기했습니다.'), sources: [N('pisa', '개요')] });
E({ id: 'pia-decem', name: { ko: '피아데켐', en: 'Pia Decem' }, role: 'villain-mech',
  summary: ko('솔 11 유성주의 일원으로 명왕성에 대응하며, 팔루스 아벨의 친위대입니다. 칠흑 갑옷에 거대한 낫 두 자루를 든 사신 같은 모습이고, 솔다토 J와 라이벌 관계입니다. 전용 메카 「피아데켐 피트」로 처음 등장했습니다.'), sources: [N('pia', '개요')] });
E({ id: 'pas-q-machine', name: { ko: '파스Q머신', en: 'Pas-Q Machine' }, role: 'other',
  summary: ko('피사 솔 코어 유닛의 부품으로 창조·재생 능력의 기반이 되는 물질. 2006년 6월부터 세계 각지에 「Q파츠」로 나타났습니다. 우주를 팽창시키는 암흑 물질이 삼중련 태양계로 빠져나가는 「우주 축소 현상」의 원인입니다.'), sources: [N('pasq', '개요'), N('main', '설정')] });

const C = [
  { id: 'renais-shishioh', name: { ko: '르네 카디프 시시오', ja: 'ルネ・カーディフ・獅子王', en: 'Renais Cardiff Shishioh' }, side: 'ally', role: 'other', related: ['koryu', 'anryu', 'tenryujin'],
    desc: ko('프랑스 대테러·특수범죄조직 샤쇠르의 에이스 수사관(1988년생). 광룡·암룡의 파트너이자 시시오 라이가 박사의 딸로, 가이의 사촌입니다. 바이오네트의 바이오 사이보그 시작 실험체였으며, G스톤의 용자입니다.'), verification: 'checking', sources: [N('renais', '개요')] },
  { id: 'abel', name: { ko: '팔루스 아벨', en: 'Abel' }, side: 'enemy', role: 'final_boss', voiceKo: { anibox: '홍희숙' },
    desc: ko('붉은 별의 지도자로 작중 시점에는 이미 사망. 삼중련 태양계를 다른 우주의 암흑 물질로 재생하려고 솔 11 유성주를 만든, FINAL의 메인 빌런이자 근원입니다. 녹색 별의 카인과 의견 차이로 갈라섰습니다.'), verification: 'checking', sources: [N('abel', '개요'), N('sol11', '개요')] }
];

const d = {
  id: 'gaogaigar-final',
  nameNote: ko('국내판은 애니박스 방영판(용자왕 가오가이거 파이널) 명칭을 따릅니다. TV판(KBS)의 화려한 성우진과 달리 신인 위주로 캐스팅되었고 오역이 많아 평가가 좋지 않았습니다. TV판 등장 기체·인물은 「용자왕 가오가이가」 도감을 참고하세요.'),
  overview: {
    primaryDub: 'anibox',
    synopsis: ko('TV판 이후의 이야기. 지구에서 우주를 팽창시키는 암흑 물질이 삼중련 태양계로 빠져나가는 「우주 축소 현상」이 일어나고, 그 배후의 솔 11 유성주와 GGG가 최후의 결전을 벌입니다. 가오가이가의 진짜 모습 「제네식 가오가이가」가 등장합니다.'),
    broadcast: { start: '2000-01-21', end: '2003-03-21', episodes: 8, network: { ko: 'OVA (약 30분 × 8화, 6개월 간격 발매)', ja: 'OVA' } },
    koreanReleases: [
      { version: 'anibox', label: ko('애니박스판'), title: ko('용자왕 가오가이거 파이널'), channel: '애니박스', period: '2006-11 ~', note: ko('더빙 PD 김정령, 조연출 황태훈. 마지막 화에서 천룡신을 초룡신으로, 제네식 가오가이가를 가오파이거로 부르는 등 오류가 많았습니다. 2025-09-23 ~ 10-21 라프텔에서 전편 공개.'), verification: 'checking', sources: [N('main', '해외 공개 › 대한민국')] }
    ],
    production: ko('빅터 엔터테인먼트 · 선라이즈'),
    staff: [{ role: ko('총감독'), name: '米たにヨシトモ' }, { role: ko('감독'), name: '山口祐司', note: ko('2화까지') }, { role: ko('캐릭터 디자인'), name: '木村貴宏' }, { role: ko('메카 디자인'), name: '大河原邦男 · 藤田一己' }, { role: ko('음악'), name: '田中公平' }],
    facts: [
      ko('용자왕 가오가이가의 OVA이자 용자 시리즈 애니메이션의 최후 작품. 2000~2003년에 약 6개월 간격으로 8화가 발매되었습니다.'),
      ko('2005년 TV 도쿄에서 12화 TV판 「FINAL GRAND GLORIOUS GATHERING」으로 리뉴얼 방영되었습니다(2005-04-11 ~ 06-27).'),
      ko('작화·메카 디자인·성우 열연은 호평받았지만, TV판과의 일관성 부족과 맹목적인 용기 예찬은 비판받았습니다.'),
      ko('2016년 12월 21일 블루레이가 발매되었습니다.')
    ],
    basis: 'secondary', verification: 'checking',
    sources: [N('main', '개요 · 설정 · 해외 공개 · 평가'), JA('정보상자')]
  },
  characters: C, units, guides: []
};
const others = new Set();
for (const f of fs.readdirSync('data/series')) if (f !== 'gaogaigar-final.json') for (const u of JSON.parse(fs.readFileSync('data/series/' + f, 'utf8')).units) others.add(u.id);
applyCleanup(d); // 2026-12-14 정리(이미지 없는 4기 제외, 제네식 가이거, 솔 11 유성주 기체 7기·인물 7명) — 다시 생성해도 같은 결과
validateSeries(d, others);
writeJSON('data/series/gaogaigar-final.json', d);

// 작품 목록에 추가
const IF = 'data/series.json';
const I = JSON.parse(fs.readFileSync(IF, 'utf8'));
if (!I.series.some((s) => s.id === 'gaogaigar-final')) {
  I.series.push({ id: 'gaogaigar-final', franchise: 'brave', order: 9, title: { ko: '용자왕 가오가이가 FINAL', ja: '勇者王ガオガイガーFINAL', en: 'The King of Braves GaoGaiGar Final' }, year: 2000, period: '2000-01-21 ~ 2003-03-21', status: 'active', verification: 'checking', sources: [JA('정보상자')], dataFile: 'data/series/gaogaigar-final.json', themesFile: 'data/themes/gaogaigar-final.json', format: ko('OVA') });
  writeJSON(IF, I);
}

// 주제가
const jaS = (n, loc) => ({ id: 'wp-ja-gaogaigar-final', locator: loc || '主題歌' });
const cr = (l, m, a, v) => [l && { role: 'lyrics', name: l }, m && { role: 'music', name: m }, a && { role: 'arrangement', name: a }, v && { role: 'vocals', name: v }].filter(Boolean);
const th = (id, kind, phase, episodes, orig, koT, credits, notes = []) => ({ id, kind, phase, episodes, title: { orig, lang: 'ja', ko: koT, koBasis: 'estimate' }, credits, notes: notes.map(ko), image: null, video: null, verification: 'checking', sources: [jaS()] });
const themes = {
  series: 'gaogaigar-final',
  original: {
    label: ko('일본 원작 (OVA · TV판 GGG)'), broadcaster: ko('OVA 발매 / TV판은 TV 도쿄'), period: '2000-01-21 ~ 2003-03-21 (OVA) · 2005-04-11 ~ 06-27 (TV판)', episodes: 8, verification: 'checking', sources: [JA('정보상자')],
    themes: [
      th('op-1', 'op', 'main', 'OVA 1~6화', '勇者王誕生!-神話（マイソロジー）ヴァージョン-', '용자왕 탄생! -신화 버전-', cr('米たにヨシトモ', '田中公平', '根岸貴幸、田中公平', '遠藤正明')),
      th('op-2', 'op', 'late', 'OVA 7화', '勇者王誕生!-究極神話（マイソロジー）ヴァージョン-', '용자왕 탄생! -궁극 신화 버전-', cr('米たにヨシトモ', '田中公平', '根岸貴幸、田中公平', '遠藤正明&GGG少女歌激部隊')),
      th('op-3', 'op', 'final', 'OVA 8화', '勇者王誕生!〜ピアノソロ・ヴァージョン〜', '용자왕 탄생! ~피아노 솔로 버전~', [{ role: 'vocals', name: '島健 (연주)' }]),
      th('op-tv', 'op', 'special', 'TV판 GGG 1~11화 (1절 1~8화, 2절 9~11화)', '勇者王誕生!-集大成神話（ギャザリングマイソロジー）ヴァージョン-', '용자왕 탄생! -집대성 신화 버전-', cr('米たにヨシトモ', '田中公平', '根岸貴幸、田中公平', '遠藤正明&スリージーズ2005')),
      th('ed-1', 'ed', 'main', 'OVA 1~6화 · TV판 1~3, 5~7, 11화', '獅子の女王（リオン・レーヌ）', '사자의 여왕(리온 레느)', cr('米たにヨシトモ、貴三優大', '田中公平', '宮崎慎二', '鈴木佐江子')),
      th('ed-hyper', 'ed', 'late', 'OVA 7화 · TV판 10화', '獅子の女王（リオン・レーヌ）-ハイパーモード-', '사자의 여왕 -하이퍼 모드-', cr('米たにヨシトモ、貴三優大', '田中公平', '宮崎慎二', 'MIQ')),
      th('ed-final', 'ed', 'final', 'OVA 8화 · TV판 12화', 'いつか星の海で -Character Version-', '언젠가 별의 바다에서 -캐릭터 버전-', cr('前田耕一郎', '田中公平', '根岸貴幸', '獅子王凱(檜山修之)·卯都木命·天海護·戒道幾巳·初野華·パピヨン・ノワール·ルネ・カーディフ・獅子王')),
      th('ed-tv4', 'ed', 'special', 'TV판 4화', 'いつか星の海で', '언젠가 별의 바다에서', cr('前田耕一郎', '田中公平', '根岸貴幸', '下成佐登子')),
      th('ed-tv8', 'ed', 'special', 'TV판 8화', 'ねがい星、かなえ星', '소원별, 이뤄지는 별', [{ role: 'lyrics', name: '米たにヨシトモ' }, { role: 'music_arr', name: '岩崎文紀' }, { role: 'vocals', name: '初野華(吉田古奈美)' }]),
      th('ed-tv9', 'ed', 'special', 'TV판 9화', '獅子の女王 -リオン・レーヌ-（French Version）', '사자의 여왕 (프랑스어 버전)', cr('米たにヨシトモ、貴三優大 (프랑스어 번역 Jam Als)', '田中公平', '岸村正実', 'Lige'))
    ]
  },
  korean: { status: 'registered', versions: [{ id: 'anibox', type: 'broadcast', label: ko('애니박스 더빙판'), title: ko('용자왕 가오가이거 파이널'), broadcaster: '애니박스', period: '2006-11 ~', verification: 'checking', sources: [N('main', '해외 공개 › 대한민국')], themesStatus: ko('애니박스판 주제가 정보는 열람한 자료에서 찾지 못해 미등록입니다.'), themes: [] }] }
};
writeJSON('data/themes/gaogaigar-final.json', themes);
console.log('final units', units.length, 'chars', C.length);
