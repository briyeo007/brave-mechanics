// 다간 데이터에 나무위키(2026-12-01 열람) 조사 결과를 병합합니다.
// 실행: node tools/patches/dagarn-namu.mjs
// 나무위키 본문은 복제하지 않고 사실만 정리했습니다. 여러 번 실행해도 결과가 같도록 작성했습니다.
import fs from 'node:fs';
import { namuSource, upsertSources } from './namu-lib.mjs';

const FILE = 'data/series/dagarn.json';
const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const byId = new Map(d.units.map((u) => [u.id, u]));
const charById = new Map(d.characters.map((c) => [c.id, c]));

// ---- 출처 ----
const DOCS = {
  main: '전설의 용자 다간', dagarn: '다간', dgx: '다간 X', gx: '그레이트 다간 GX', gaorn: '가온(전설의 용자 다간)',
  sabers: '세이버즈', sky: '스카이 세이버', hawk: '호크 세이버', pegasus: '페가서스 세이버', jumbo: '점보 세이버',
  jet: '제트 세이버', shuttle: '셔틀 세이버', landers: '랜더즈', bison: '랜드 바이슨', big: '빅 랜더', turbo: '터보 랜더',
  mach: '마하 랜더', drill: '드릴 랜더', seven: '세븐 체인저', redgeist: '레드 가이스트', seiji: '타카스기 세이지',
  hikaru: '코우사카 히카루', hotaru: '사쿠라코지 호타루', yancha: '얀챠', misuzu: '타카스기 미스즈',
  koichiro: '타카스기 코이치로', nemoto: '네모토 타다시', others: '전설의 용자 다간/기타 등장인물', orbos: '오보스',
  cyan: '시안(전설의 용자 다간)', violetze: '비올레체', redlon: '레드론', buccho: '데 붓쵸', pinky: '레이디 핑키',
  army: '오보스 군', orin: '오린(전설의 용자 다간)'
};
const SRC = Object.fromEntries(Object.entries(DOCS).map(([k, t]) => [k, namuSource(t)]));
upsertSources(Object.values(SRC));
const N = (k, locator) => ({ id: SRC[k].id, locator });

const ko = (s) => ({ ko: s });
const sp = (key, label, value, uom, extra = {}) => ({ key, label: ko(label), value, uom, basis: 'secondary', verification: 'checking', ...extra });
const addSrc = (x, ...refs) => {
  x.sources = x.sources || [];
  for (const r of refs) if (!x.sources.some((s) => s.id === r.id)) x.sources.push(r);
};
const norm = (s) => String(s || '').replace(/[\s·・]/g, '');
function addWeapons(u, list) {
  u.weapons = u.weapons || [];
  for (const w of list) {
    const hit = u.weapons.find((x) => norm(x.name.ko) === norm(w.name.ko) || (w.alias || []).some((a) => norm(a) === norm(x.name.ko)));
    const { alias, ...clean } = w;
    if (hit) {
      // 기존 항목 보강: 일본어명·설명·더빙명
      hit.name = { ...hit.name, ...clean.name, ko: hit.name.ko };
      if (clean.desc) hit.desc = clean.desc;
      if (clean.dubNames) hit.dubNames = clean.dubNames;
      if (clean.finisher) hit.finisher = true;
      if (clean.toyOnly) hit.toyOnly = true;
    } else u.weapons.push(clean);
  }
}
function setForm(u, id, patch) {
  u.forms = u.forms || [];
  let f = u.forms.find((x) => x.id === id);
  if (!f) { f = { id, kind: patch.kind || 'robot', name: patch.name || ko(id) }; u.forms.push(f); }
  Object.assign(f, patch);
  return f;
}

// ---- 작품 개요 ----
const ov = d.overview;
ov.primaryDub = 'sbs';
d.nameNote = ko('기본 표시 이름은 SBS 더빙판(1998) 명칭이며, 비디오판·KBS판 명칭과 원작 음역을 함께 적습니다. 국내 더빙판은 판마다 인물 이름과 성우가 다릅니다(나무위키 「전설의 용자 다간」 등장인물 목록 기준). 대표 더빙판은 overview.primaryDub 값으로 바꿀 수 있습니다.');
ov.koreanReleases = [
  {
    version: 'video', label: ko('비디오판'), title: ko('전설의 용사 다간 → 그레이트 다간 → 하이퍼 다간'),
    channel: 'VHS (장프로덕션)', period: '1993 ~ 1994',
    note: ko('발매 도중 제목이 두 번 바뀌었으며 46화 전편이 더빙되었습니다(나무위키). 위키백과 한국어판은 1994년 비디오 출시로 적고 있어 시기는 확인 중입니다.'),
    verification: 'disputed', sources: [N('main', '해외 공개 › 대한민국'), { id: 'wp-ko-dagarn', locator: '개요' }]
  },
  {
    version: 'kbs', label: ko('KBS판'), title: ko('그레이트 다간'), channel: 'KBS 2TV',
    period: '1996-12-09 ~ 1997-04-21',
    note: ko('KBS 영상사업단 제작(번역 윤경아, 연출 김웅종). 1995년 1월 31일~2월 1일 오전에 먼저 맛보기 편성이 있었고, 본 방영은 지구용사 선가드 후속으로 월·화 오후 6시 30분. 주제가는 비디오판 곡을 그대로 썼습니다.'),
    verification: 'checking', sources: [N('main', '해외 공개 › 대한민국'), { id: 'wp-ko-dagarn', locator: '개요' }]
  },
  {
    version: 'sbs', label: ko('SBS판'), title: ko('전설의 용사 다간'), channel: 'SBS (6개 지역민방 포함)',
    period: '1998-04-08 ~ 1998-06-12',
    note: ko('평일 오후 6시 35분, 캡틴 테일러 후속. 시작일을 나무위키는 4월 8일, 위키백과 한국어판은 4월 6일로 적어 서로 다릅니다. 번역 윤경아→이선희, 연출 조희수. 자체 제작 주제가 사용.'),
    verification: 'disputed', sources: [N('main', '해외 공개 › 대한민국'), { id: 'wp-ko-dagarn', locator: '개요' }]
  }
];
ov.synopsis = ko('행성의 생명 에너지 「플래닛 에너지」를 빼앗아 별을 소멸시키는 오보스 군이 지구를 노립니다. 위기를 느낀 지구는 초등학교 5학년 타카스기 세이지에게 성스러운 돌 「오린」을 맡기고, 세이지는 지구의 분신인 전설의 용자들을 지휘하는 대장이 되어 오보스 군과 싸웁니다.');
ov.facts = [
  ko('용자 시리즈 3번째 작품. 작중 배경은 1993년으로 시리즈 안에서 가장 이른 시점입니다.'),
  ko('용자들은 지구가 스스로를 지키려고 만든 분신입니다. 평소에는 「용자의 돌」 속 영혼으로 잠들어 있다가 오린의 빛을 받으면 주변의 탈것에 깃들어 몸을 얻습니다.'),
  ko('지구의 용자는 다간·세이버즈(제트·점보·셔틀)·랜더즈(빅·터보·마하·드릴)의 8명과, 그보다 오래된 「태고의 용자」 가온·호크 세이버가 있습니다. 외계 와일더 성 출신 세븐 체인저가 후반에 합류합니다.'),
  ko('합체에는 대장 세이지의 다이렉터(오린)를 통한 승인이 필요합니다. 이 설정은 이후 시리즈로 이어졌습니다.'),
  ko('행성마다 플래닛 에너지를 분출하는 「해방점」이 5곳 있으며, 작중에는 아프리카·티베트(빛의 동굴)·남미·호주(에어즈 록)·미도리가하마가 등장합니다.'),
  ko('「전설의 힘」은 생명들이 별을 사랑하는 마음에서 나오는 힘으로, 그레이트 다간 GX의 첫 합체 등에서 발동합니다.'),
  ko('오보스 군 간부마다 메카 스타일이 다릅니다: 레드론(군대풍 로봇), 데 붓쵸(생체 병기 장갑수), 레이디 핑키(여성형 킬러 돌), 비올레체(보석형 쥬얼 아머).')
];
ov.toyNotes = [
  ko('국내에서는 손오공이 다간 X·가온·스카이 세이버·호크 세이버·랜드 바이슨·세븐 체인저 DX를 생산했습니다. 레드 가이스트와 GX 버스터 실물 크기 모형은 타카라판에 한글 스티커를 붙여 소량 판매되었습니다.'),
  ko('1994~1996년 초판은 타카라 금형을 그대로 받아 생산해 어스 파이터에 「MADE IN JAPAN」 각인이 남아 스티커로 가렸습니다. 2004~2005년에 재판되었습니다.'),
  ko('손오공 박스는 처음 KBS판 제목·로고를 썼고 SBS 방영 때 「SBS TV 방영」으로 바꾸었으며, 2000년대 재판에서는 SBS판 제목을 썼습니다.'),
  ko('굿스마일 컴퍼니 THE합체 라인으로 다간 X(2020)·가온·세븐 체인저·페가서스 세이버·랜드 바이슨·레드 가이스트가 차례로 제품화되었습니다.')
];
addSrc(ov, N('main', '개요 · 줄거리 · 특징 · 설정 · 해외 공개 · 모형화'));

// ---- 등장인물 ----
const dub = (video, kbs, sbs) => {
  const o = {};
  if (video) o.video = ko(video);
  if (kbs) o.kbs = ko(kbs);
  if (sbs) o.sbs = ko(sbs);
  return o;
};
const vko = (video, kbs, sbs) => Object.fromEntries(Object.entries({ video, kbs, sbs }).filter(([, v]) => v));

function upChar(id, patch, ...refs) {
  let c = charById.get(id);
  if (!c) { c = { id, verification: 'checking', sources: [] }; d.characters.push(c); charById.set(id, c); }
  Object.assign(c, patch);
  addSrc(c, ...refs);
  return c;
}
upChar('seiji-takasugi', {
  name: { ko: '타카스기 세이지', ja: '高杉 星史（たかすぎ せいじ）', en: 'Seiji Takasugi' },
  dubNames: dub('장민호', '강철', '김준영'), voiceKo: vko('강수진', '박영남', '손정아'),
  desc: ko('초등학교 5학년(후반 6학년). 지구에게 오린을 받아 전설의 용자들의 대장이 됩니다. 오린이 끼워진 다이렉터로 명령하며, 합체 명령에는 오린의 빛이 필요합니다. 오린의 힘으로 방호 슈트를 입을 수 있습니다. 세이버즈는 「캡틴」, 랜더즈는 「대장(KBS판 두목, 비디오·SBS판 왕초)」이라고 부릅니다.')
}, N('seiji', '개요 · 특징'), N('main', '등장인물 (한국명: 비디오/KBS/SBS)'), N('big', '특징 (호칭)'));
upChar('hikaru-kosaka', {
  name: { ko: '코우사카 히카루', ja: '香坂 ひかる', en: 'Hikaru Kosaka' }, side: 'ally', role: 'other',
  voice: '山内さゆり', dubNames: dub('민희경', '유혜리', '김가영'), voiceKo: vko('조진숙', '이현선', '정미숙'),
  desc: ko('세이지의 이웃 소꿉친구이자 동급생. 부모님이 운영하는 음식점 「츠쿠시」의 외동딸로, 발랄하고 운동·공부 모두 잘합니다.')
}, N('hikaru', '개요'), N('main', '등장인물'));
upChar('hotaru-sakurakoji', {
  name: { ko: '사쿠라코지 호타루', ja: '桜小路 蛍', en: 'Hotaru Sakurakoji' }, side: 'ally', role: 'other',
  voice: '白鳥由里', dubNames: dub('윤소영', '윤지혜', '송수민'),
  desc: ko('세이지의 동급생. 과묵하고 신비로운 성격으로 동물과 마음을 나누는 능력이 있으며, 세이버즈 부활과 호크 세이버 각성에 도움을 줍니다. 삽입곡 「LOVE EARTH」를 부릅니다.')
}, N('hotaru', '개요 · 특징'), N('sabers', '특징'), N('main', '등장인물'));
upChar('yancha', {
  name: { ko: '얀챠', ja: 'ヤンチャー', en: 'Yancha' }, side: 'ally', role: 'other',
  dubNames: dub('응석', '아레스', '오리온'),
  desc: ko('오보스에게 멸망한 와일더 성의 마지막 생존자이자 왕자. 세이지처럼 오린과 다이렉터를 가진 와일더 성 용자의 대장이며, 세븐 체인저의 주인입니다.'),
  related: ['seven-changer']
}, N('yancha', '개요'), N('main', '등장인물'));
upChar('misuzu-takasugi', {
  name: { ko: '타카스기 미스즈', ja: '高杉 美鈴', en: 'Misuzu Takasugi' }, side: 'ally', role: 'other',
  dubNames: dub('조미령', '박지수', '김민주'),
  desc: ko('세이지의 어머니. TV 아나운서로 출장이 잦아 집을 비우는 날이 많습니다.')
}, N('misuzu', '개요'), N('main', '등장인물'));
upChar('koichiro-takasugi', {
  name: { ko: '타카스기 코이치로', ja: '高杉 浩一郎', en: 'Koichiro Takasugi' }, side: 'ally', role: 'other',
  dubNames: dub('장강진', '강준구', '김광호'),
  desc: ko('세이지의 아버지. UN 산하 지구방위기구(GDO) 참모인 대령으로, 후반에 일본지부로 옮깁니다.')
}, N('koichiro', '개요'), N('main', '등장인물'));
upChar('tadashi-nemoto', {
  name: { ko: '네모토 타다시', ja: '根元 正', en: 'Tadashi Nemoto' }, side: 'ally', role: 'other',
  dubNames: dub('모두영', '조만석', null), voiceKo: vko('김준', '장정진', '윤기황'),
  desc: ko('세이지 집 근처 파출소의 순경. 다간이 깃든 순찰차의 주인으로, 순찰차가 자꾸 없어졌다 돌아온다고 하소연하다가 44화에서 다간의 정체를 알게 됩니다.'),
  related: ['da-garn']
}, N('nemoto', '개요'), N('dagarn', '특징'), N('main', '등장인물'));
upChar('orbos', {
  role: 'final_boss', dubNames: dub('오보스', '검은 마왕', '검은 마왕'), voiceKo: vko('김준', '문관일', '한상덕'),
  desc: ko('오보스 군의 수령이자 최종 보스. 우주의 탄생과 함께 태어난 불로불사에 가까운 존재로, 생명이 사는 별을 파괴하며 「전설의 힘」의 존재를 확인하려 합니다. 진짜 모습은 작중에서 드러나지 않습니다.'),
  note: ko('KBS판과 SBS판에서는 「검은 마왕」으로 이름이 바뀌었습니다.')
}, N('orbos', '개요'), N('main', '등장인물 › 오보스 군'));
upChar('cyan', {
  role: 'leader', dubNames: dub('시안', '시안', '블랙 드래곤'), voiceKo: vko('한호웅', '서광재', null),
  desc: ko('오보스의 오른팔이자 무력 대행자. 평소에는 거대한 UFO, 전투 시에는 군청색 용으로 변신합니다. 후반부터 해방점을 차례로 폭발시키고 다간을 직접 상대합니다.')
}, N('cyan', '개요'), N('main', '설정 › 해방점'));
upChar('violetze', {
  dubNames: dub('피올레체', '피올레체', '피올레체'), voiceKo: vko('이재용', '장정진', '구자형'),
  desc: ko('지구 침략을 총지휘하는 대간부로 다른 간부를 감시·징계할 권한이 있습니다. 작은 고양이나 늑대로 변신하며, 보석형 로봇 쥬얼 아머를 씁니다. 24화에서 아프리카 해방점을 폭발시킵니다.')
}, N('violetze', '개요'), N('main', '등장인물'));
upChar('redlon', {
  voiceKo: vko('조동희', '장정진(전기) → 문관일(후기)', '강구한'),
  desc: ko('오보스 군이 처음 보낸 사자. 기계를 좋아해 지구의 탈것을 수집하고, 합체 3초의 빈틈을 노리는 레이더나 해방점 탐지 장치 「레드론 아이」를 만듭니다. 군대풍 로봇을 쓰며 후반 전용기는 레드 가이스트입니다.')
}, N('redlon', '개요'), N('main', '등장인물'));
upChar('de-buccho', {
  dubNames: dub('쿨리', '쟈크', null), voiceKo: vko('조동희', '온영삼', '장승길'),
  desc: ko('「단장」 차림의 오보스 군 간부. 기계와 생물을 섞은 생체 병기 「장갑수」를 만들며 여자 이름을 붙여 부릅니다. 20화에서 기지가 파괴되어 사실상 퇴장하지만 끝까지 살아남습니다.')
}, N('buccho', '개요'), N('main', '설정 › 오보스 군 기체'));
upChar('lady-pinky', {
  voiceKo: vko('김혜미', '김은아', '정옥주'),
  desc: ko('레드론의 뒤를 이어 지구 침략을 지휘한 간부이자 비올레체의 직속 부하. 전학생 「야마모토 핑크」와 서커스단의 「매지컬 핑키」로 변장해 활동하며, 명품 브랜드에서 이름을 딴 여성형 로봇 킬러 돌을 조종합니다.'),
  note: ko('변장 이름 야마모토 핑크는 비디오판 「연핑크」, KBS판 「송지연」입니다.')
}, N('pinky', '개요'), N('main', '설정 › 오보스 군 기체'));

// ---- 로봇 ----
const U = (id) => byId.get(id);
// 2026-12-04 도감에서 뺀 적군 로봇(tools/patches/dagarn-enemy-cleanup.mjs)은 건너뜁니다.
function up(id, patch, ...refs) { const u = U(id); if (!u) return null; Object.assign(u, patch); addSrc(u, ...refs); return u; }

up('da-garn', {
  summary: ko('네모토 순경의 순찰차(람보르기니 디아블로형)에 깃든 지구 용자대의 리더. 어스 파이터·어스 라이너와 합체해 다간 X가 됩니다.'),
  transformNote: ko('차 앞부분(운전석·트렁크)이 뒤로 펼쳐져 다리가 되고, 뒷부분(엔진룸)이 둘로 갈라져 어깨가 되며, 차의 옆면이 팔이 됩니다(나무위키). 관절 회전 방향과 각도는 미등록입니다.'),
  dubNames: dub('다간', '다간', '다간')
}, N('dagarn', '특징 · 무장 · 정보상자'));
setForm(U('da-garn'), 'robot', { specs: [sp('height', '전고', 10.0, 'm'), sp('weight', '중량', 13.5, 't'), sp('speed', '주행 속도', 150.5, 'km/h'), sp('jump', '도약력', 60.2, 'm'), sp('power', '최대 출력', 125000, '마력')] });
U('da-garn').forms.find((f) => f.id === 'vehicle').desc = ko('람보르기니 디아블로를 모델로 한 순찰차. 디자인 단계부터 사이드 미러가 없습니다. 가슴에 세이지를 태우는 공간이 있습니다.');
addWeapons(U('da-garn'), [
  { name: { ko: '다간 매그넘', ja: 'ダ・ガーンマグナム' }, desc: ko('오른쪽 허벅지에 수납한 권총형 광선총. 총신 뒤쪽으로 카트리지를 교체하며 1화 묘사상 장탄은 약 9발입니다.') },
  { name: { ko: '다간 네이팜', ja: 'ダ・ガーンナパーム' }, desc: ko('가슴 오른쪽 노란 장식에서 한 발씩, 최대 3발 쏘는 미사일.'), dubNames: { kbs: ko('다간 미사일'), sbs: ko('다간 미사일') } },
  { name: { ko: '다간 봄버', ja: 'ダ・ガーンボンバー' }, desc: ko('어깨의 타이어를 던지는 공격. 작중 다간이 처음 쓴 무장입니다.') },
  { name: { ko: '다간 플레임', ja: 'ダ・ガーンフレイム' }, desc: ko('양팔에서 불을 뿜습니다. 4화에서만 사용.') },
  { name: { ko: '다간 래리어트', ja: 'ダ・ガーンラリアット' }, desc: ko('순찰차로 돌진하다 한쪽 팔만 변형해 래리어트를 먹입니다. 4화에서만 사용.') }
]);

up('earth-fighter', {
  summary: ko('레드론 메카와의 전투로 추락한 지구방위군 신형 전투기에 오린의 빛이 깃든 다간의 서포트 메카. 실제 모델이 없는 가상 디자인입니다. 다간 X의 상반신이 됩니다.'),
  transformNote: ko('전투기의 발칸포가 다간 X의 양팔(어스 발칸)이 됩니다. 완구에서는 기수를 뒤로 접고 수직 날개를 내린 뒤 뒤집으면 몸통 앞쪽이 됩니다(나무위키, 완구 기준).')
}, N('dagarn', '서포트 메카 › 어스 파이터'));
setForm(U('earth-fighter'), 'vehicle', { specs: [sp('length', '전장', 25.0, 'm'), sp('weight', '중량', 19.2, 't'), sp('speed', '최대 비행 속도', 'M3.5', '')] });
addWeapons(U('earth-fighter'), [{ name: { ko: '발칸포' }, desc: ko('4문 장비. 합체 후 어스 발칸이 됩니다.') }]);

up('earth-liner', {
  name: { ...U('earth-liner').name, ko: '어스 라이너' },
  summary: ko('탈선한 300계 신칸센의 선두차와 후미차가 이어진 다간의 서포트 메카. 빛의 레일을 만들어 선로·수면 위를 달릴 수 있지만 지하로는 못 갑니다. 다간 X의 하반신이 됩니다.'),
  transformNote: ko('가운데를 기준으로 접혀 선두 차량이 왼쪽 다리, 후미 차량이 오른쪽 다리가 됩니다(나무위키).')
}, N('dagarn', '서포트 메카 › 어스 라이너'));
setForm(U('earth-liner'), 'vehicle', { specs: [sp('length', '전장', 44.0, 'm'), sp('weight', '중량', 33.6, 't'), sp('speed', '최대 속도', 650.0, 'km/h')] });

up('da-garn-jet', {
  summary: ko('어스 파이터를 중심으로 기수 쪽에 어스 라이너, 위에 다간이 붙는 대형 중전투기. 먼 거리 이동에 쓰며 다간은 순찰차·로봇 어느 형태로든 탑승합니다. 이 형태에서 바로 다간 X로 합체하기도 합니다.')
}, N('dagarn', '서포트 메카 › 다간 제트'));
setForm(U('da-garn-jet'), 'jet', { specs: [sp('length', '전장', 49.5, 'm'), sp('weight', '중량', 66.3, 't'), sp('speed', '최대 비행 속도', 'M4.5', '')] });

up('da-garn-x', {
  summary: ko('다간이 어스 파이터(상반신)·어스 라이너(하반신)와 지구합체한 모습. 등의 날개가 X자로 펼쳐져 다간 X라 부릅니다. 용자 시리즈 주역 최초의 3단 합체입니다.'),
  combineNote: ko('합체 구호 「지구합체」는 22화에서 한 번만 외쳤습니다. 합체에는 세이지의 명령이 필요하지만 분리는 스스로 할 수 있습니다(24화). 공중·지상 두 가지 합체 완료 포즈가 있습니다.')
}, N('dgx', '개요 · 특징 · 무장 · 정보상자'));
setForm(U('da-garn-x'), 'combined', { specs: [sp('height', '전고', 22.5, 'm'), sp('weight', '중량', 66.3, 't'), sp('speed', '주행 속도', 165.0, 'km/h'), sp('jump', '도약력', 250.8, 'm'), sp('power', '최대 출력', 405000, '마력')] });
addWeapons(U('da-garn-x'), [
  { name: { ko: '다간 블레이드' }, desc: ko('왼쪽 사이드 스커트에 수납한 검. 초반 주력 무기.'), dubNames: { kbs: ko('다간 양날검 (초반 일부 화)') } },
  { name: { ko: '일자베기' }, alias: ['일자가르기'], desc: ko('다간 블레이드로 점프해 내려베는 초기 필살기. 기술명을 외치지 않습니다.') },
  { name: { ko: '십자베기' }, alias: ['십자가르기'], desc: ko('가로로 벤 뒤 세로로 마무리합니다(5화).') },
  { name: { ko: '어스 발칸' }, desc: ko('양팔을 어스 파이터의 발칸 부분으로 바꿔 쏘는 견제용 사격 무기. 그레이트 다간 GX에서도 사용.') },
  { name: { ko: '어스 캐논' }, desc: ko('양다리의 파츠를 합쳐 양손으로 드는 포. 다리에 붙인 채 방향만 바꿔 쏠 수도 있습니다.'), finisher: true },
  { name: { ko: '어스 글레이저' }, desc: ko('가슴 장식에서 가시 모양 빔을 발사(19화 1회).') },
  { name: { ko: '브레스트 어스 버스터' }, desc: ko('가슴의 지구 문양에서 에너지를 빔으로 방출하는 최대 필살기. 첫 사용과 마지막 사용(29화) 때는 에너지가 바닥나는 묘사가 있습니다.'), finisher: true, dubNames: { kbs: ko('그레이트 회오리 광선') } },
  { name: { ko: '브레스트 어스 플래시' }, desc: ko('어스 버스터를 양손의 에너지 렌즈로 확산시키는 다수 대응 기술.'), finisher: true },
  { name: { ko: '브레스트 프리징 어택' }, desc: ko('가슴 지구의에 모은 냉기를 던져 적을 얼립니다(15화 1회).') },
  { name: { ko: '트랙션 빔' }, desc: ko('모든 지구 용자가 쓰는 에너지 밧줄. 25화에서 갈라진 아프리카 대륙을 붙였습니다.'), dubNames: { video: ko('트랙션 광선') } },
  { name: { ko: '트리플 포메이션 어택' }, alias: ['포메이션 어택'], desc: ko('다간 X·스카이 세이버·랜드 바이슨이 고속 회전하며 적을 관통하는 합체 기술.'), finisher: true },
  { name: { ko: '어스 플레어' }, desc: ko('어스 파이터 안에 넣은 양손에서 화염구를 쏘는 기술. 애니메이션에서는 쓰지 않았고 PS 게임 「브레이브 사가」에서 사용합니다.'), toyOnly: false, note: ko('게임 한정') }
]);

up('great-da-garn-gx', {
  summary: ko('다간 X와 태고의 용자 가온이 전설합체한 최종 형태. 29화에서 「전설의 힘」으로 처음 합체했습니다. 합체 때 바람·파도·번개·화산·햇빛이 이어지는 연출로 유명합니다.'),
  combineNote: ko('합체 명칭은 「전설합체」지만 작중에서는 「합체!」라고만 외칩니다. 지구본 장식이 가슴에서 이마로 옮겨집니다.')
}, N('gx', '개요 · 특징 · 무장 · 정보상자'));
setForm(U('great-da-garn-gx'), 'combined', {
  kind: 'combined', name: ko('합체 형태'),
  specs: [sp('height', '전고', 27.2, 'm', { note: ko('안테나 제외') }), sp('weight', '중량', 124.3, 't'), sp('speed', '주행 속도', 180.6, 'km/h'), sp('flight', '최대 비행 속도', 'M10.5', ''), sp('jump', '도약력', 300.0, 'm'), sp('power', '최대 출력', 1200000, '마력')]
});
addWeapons(U('great-da-garn-gx'), [
  { name: { ko: 'GX 버스터' }, finisher: true, desc: ko('G 캐논을 앞, G 발칸을 뒤로 잇고 G 버드를 조준경으로 얹은 최강 무장. 첫 등장에서 핑키의 모함을 한 발에 격추했습니다.'), dubNames: { kbs: ko('그레이트 버스터'), sbs: ko('그레이트 버스터') } },
  { name: { ko: 'GX 버스터 발칸' }, finisher: true, desc: ko('G 발칸을 앞, G 캐논을 뒤로 이은 형태. 시가지 전투(32·39화)에서 사용했습니다.') },
  { name: { ko: '그레이트 발리스타' }, alias: ['그레이트 바리스터'], desc: ko('양 어깨 미사일 포트의 초대형 미사일. 가온의 무장을 이어받았습니다.') },
  { name: { ko: '그레이트 블래스터' }, desc: ko('가슴의 사자 머리에서 화염을 뿜습니다.') },
  { name: { ko: '그레이트 봄버' }, desc: ko('주먹에서 빔을 쏩니다. 빔 에너지로 방어막을 만들기도 합니다.') },
  { name: { ko: '어스 발칸' }, desc: ko('다간 X와 같은 방식.') },
  { name: { ko: '어스 캐논' }, desc: ko('왼팔에 장착. 작중 미사용.') },
  { name: { ko: '트리플 포메이션 어택' }, finisher: true, desc: ko('페가서스 세이버·랜드 바이슨과 함께 쓰는 합체 기술(37화).') }
]);

up('ga-orn', {
  summary: ko('대지의 생명을 지켜 온 태고의 용자. 용자의 돌 없이 로봇 모습으로 잠들어 있었고 스스로 깨어날 수 있습니다. 사자(애니멀 모드)와 인디언 전사 모티브의 로봇으로 변형하며, 세이지를 「추장」이라 부릅니다.'),
  dubNames: dub('가온', '카온', '카옹'),
  note: ko('이름은 세이지가 포효 소리를 듣고 붙였습니다. 비디오판 초반에는 「커호옹」, KBS판은 「카온」에 가깝게, SBS판은 「카옹」으로 불립니다. 서포트 메카로 새 「G 버드」가 있습니다.')
}, N('gaorn', '개요 · 특징 · 무장 · 정보상자'));
for (const f of U('ga-orn').forms) {
  if (f.kind === 'robot' || f.id === 'humanoid') f.specs = [sp('height', '전고', 21.0, 'm'), sp('weight', '중량', 58.0, 't'), sp('speed', '주행 속도', 200.6, 'km/h'), sp('jump', '도약력', 350.0, 'm')];
  if (f.kind === 'beast' || f.id === 'lion') f.specs = [...(f.specs || []).filter((s) => s.key === 'length'), sp('height', '전고', 14.5, 'm'), sp('speed', '주행 속도', 380.0, 'km/h')];
}
addWeapons(U('ga-orn'), [
  { name: { ko: '가온 토마호크' }, desc: ko('양 어깨에 한 자루씩 수납한 손도끼. 베거나 부메랑처럼 던집니다. 구판 DX 완구에는 들어 있지 않았습니다.') },
  { name: { ko: 'G 발칸' }, desc: ko('오른쪽 다리에 장비한 연사형 총.'), dubNames: { video: ko('K 발칸'), kbs: ko('카온 발칸') } },
  { name: { ko: 'G 캐논' }, desc: ko('왼쪽 다리에 장비한, 가온 무장 중 가장 강한 에너지 병기.'), dubNames: { video: ko('K 캐논'), kbs: ko('카온 캐논') } },
  { name: { ko: 'G 버드' }, desc: ko('가슴의 G 버드 날개를 떼어 부메랑처럼 던집니다.') },
  { name: { ko: '가온 발리스타' }, alias: ['가온 배리스터'], desc: ko('사자 등의 대형 4연장 미사일 포트. 로봇 모드에서는 어깨에 있습니다.') },
  { name: { ko: '가온 선더' }, desc: ko('사자의 눈에서 빔을 쏩니다.') },
  { name: { ko: '가온 배시' }, alias: ['가온 배쉬'], desc: ko('로봇 팔의 발톱으로 공격.') },
  { name: { ko: '가온 스플릿' }, desc: ko('팔의 발톱을 앵커처럼 발사.') },
  { name: { ko: 'G 캐논 + G 발칸' }, finisher: true, desc: ko('두 총을 즉석으로 이어 쏜 고위력 사격. 여기에 G 버드를 얹은 것이 GX 버스터입니다.') }
]);

// 세이버즈
const sabersNote = ko('세이버즈(국내명 세이버 편대)는 하늘을 지키는 용자들입니다. 모두 고글을 쓰고, 세이지를 「캡틴」이라 부릅니다(호크 세이버는 「대장」).');
up('jet-saber', {
  summary: ko('남극 빙하 속 용자의 돌이 지구방위군(GDO)의 F-14 전투기에 깃들었습니다. 호전적이며 정찰 중 영공침범으로 자주 오해받습니다. 스카이 세이버의 인격 담당으로 설정상 세이버즈의 리더입니다.'),
  group: ko('세이버즈 (세이버 편대)'), note: sabersNote, dubNames: dub('제트 세이버', '제트 세이버', '제트 세이버'),
  transformNote: ko('스카이 세이버에서 머리·가슴·등·양팔을 맡습니다. 꼬리 날개 부분은 방패로 쓰이며 합체 시 스카이 세이버의 흉판, 페가서스 세이버의 말 허리 장식이 됩니다.')
}, N('jet', '개요 · 특징 · 무장'), N('sabers', '개요 · 구성원'));
addWeapons(U('jet-saber'), [
  { name: { ko: '제트 디스포저' }, desc: ko('양팔에서 쏘는 전자파.') },
  { name: { ko: '제트 블레이드' }, desc: ko('등에 수납한 검.') },
  { name: { ko: '제트 타이푼' }, desc: ko('어깨에서 일으키는 강풍.') },
  { name: { ko: '제트 발칸' }, desc: ko('비클 모드 기수의 기관총.') }
]);
up('jumbo-saber', {
  summary: ko('이집트 유물(미라 관)에 박힌 용자의 돌이 보잉 747 화물기에 깃들어 3화에서 두 번째로 깨어났습니다. 50m 점보기에서 10m 로봇으로 변형하는 「브라이싱크론」의 원조격입니다. 세이버즈의 얼굴마담이며 KBS판에서는 리더로 고정되었습니다.'),
  group: ko('세이버즈 (세이버 편대)'), note: sabersNote,
  transformNote: ko('스카이 세이버에서 몸통을 맡고, 가슴 문양만 허벅지 쪽에 남아 보입니다.')
}, N('jumbo', '개요 · 특징 · 무장'), N('sabers', '구성원'));
addWeapons(U('jumbo-saber'), [
  { name: { ko: '점보 애로우' }, desc: ko('등에 수납한 석궁. 주 무장.') },
  { name: { ko: '점보 토네이도' }, desc: ko('양손을 넣고 팔에서 쏘는 강풍.') },
  { name: { ko: '점보 래리어트' }, desc: ko('비클 모드에서 팔만 변형해 래리어트.') },
  { name: { ko: '점보 발칸' }, desc: ko('비클 모드 전면의 기관총(10화 1회).') }
]);
up('shuttle-saber', {
  summary: ko('달에서 발견된 용자의 돌이 우주왕복선에 깃들었습니다. 평소 지구 궤도에서 대기하며 지상을 감시하고, 다간을 화물칸에 태워 나르기도 합니다. 30m 셔틀에서 10m 로봇으로 변형합니다.'),
  group: ko('세이버즈 (세이버 편대)'), note: sabersNote,
  transformNote: ko('스카이 세이버에서 둘로 나뉘어 양다리가 되고, 페가서스 세이버에서는 뒷다리가 됩니다.')
}, N('shuttle', '개요 · 특징 · 무장'), N('pegasus', '특징'));
addWeapons(U('shuttle-saber'), [
  { name: { ko: '셔틀 블래스트' }, desc: ko('양 어깨에서 쏘는 화염.') },
  { name: { ko: '셔틀 랜서' }, desc: ko('오른쪽 정강이에 수납한 장창(4화).') },
  { name: { ko: '셔틀 플래셔' }, desc: ko('양팔에서 쏘는 광탄.') },
  { name: { ko: '셔틀 부메랑' }, desc: ko('등의 꼬리 날개를 부메랑으로 던집니다.') },
  { name: { ko: '셔틀 발칸' }, desc: ko('비클 모드 기수의 기관총.') }
]);
up('hawk-saber', {
  summary: ko('날개 달린 생명을 대표하는 태고의 용자. 용자의 돌 없이 메카 형태로 잠들어 있다가, 17~18화에서 푸른 새의 모습으로 세이버즈를 빛의 동굴로 이끌고 로봇으로 부활합니다. 세이지를 「대장」이라 부릅니다. 용자 시리즈 최초의 동물형 변형 용자입니다.'),
  group: ko('세이버즈 · 태고의 용자'),
  transformNote: ko('페가서스 세이버에서 말의 앞쪽 하반신(앞다리)·가슴의 매 머리·날개를 맡고 인격이 됩니다.')
}, N('hawk', '개요 · 특징 · 무장'), N('pegasus', '특징'));
addWeapons(U('hawk-saber'), [
  { name: { ko: '호크 다트' }, desc: ko('어깨에서 쏘는 깃털 모양 미사일.') },
  { name: { ko: '호크 앵커' }, desc: ko('어깨의 새 발톱 장식에서 쏘는 앵커.') },
  { name: { ko: '호크 볼텍스' }, desc: ko('몸을 회전시켜 회오리를 일으킵니다.') },
  { name: { ko: '호크 기믈렛' }, finisher: true, desc: ko('회전하며 적을 관통하는 필살기(18화 1회).') }
]);
up('sky-saber', {
  summary: ko('제트 세이버(머리·가슴·등·양팔), 점보 세이버(몸통), 셔틀 세이버(양다리)가 합체한 하늘의 용자. 지구 용자 중 가장 빠릅니다. 17화에서 세븐 체인저에게 파괴되었다가 빛의 동굴에서 부활합니다.')
}, N('sky', '개요 · 특징 · 무장 · 정보상자'));
setForm(U('sky-saber'), 'combined', { kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 23.2, 'm'), sp('weight', '중량', 93.4, 't'), sp('speed', '주행 속도', 280.5, 'km/h'), sp('flight', '최대 비행 속도', 'M15.0', ''), sp('jump', '도약력', 1030, 'm'), sp('power', '최대 출력', 385000, 'hp')] });
addWeapons(U('sky-saber'), [
  { name: { ko: '세이버 부메랑' }, desc: ko('가슴의 말머리 판을 던지는 주 무장. 페가서스 세이버에서는 말 허리로 옮겨집니다.') },
  { name: { ko: '세이버 윙 커터' }, alias: ['세이버 윙커터'], finisher: true, desc: ko('날개로 돌진해 베는 필살기. 보통 적을 얼린 뒤 씁니다.') },
  { name: { ko: '세이버 대거' }, desc: ko('양팔의 제트 세이버 발이 변형한 단검. 작중 미사용.') },
  { name: { ko: '세이버 블리자드' }, desc: ko('이마의 프로펠러로 냉기를 뿜어 적을 얼립니다(14화).'), dubNames: { kbs: ko('세이버 냉동파') } },
  { name: { ko: '세이버 브레이커' }, desc: ko('이마의 프로펠러로 에너지를 확산시켜 다수를 공격.') },
  { name: { ko: '세이버 블래스터' }, desc: ko('팔의 제트 세이버 엔진에서 화염을 방사.') },
  { name: { ko: '세이버 로케터' }, alias: ['세이버 미사일'], desc: ko('다리에서 쏘는 미사일(15화).') },
  { name: { ko: '세이버 랜스' }, toyOnly: true, desc: ko('제트 블레이드·점보 애로우·셔틀 랜서를 합친 창. 완구 오리지널로 작중에는 나오지 않습니다.') }
]);
up('pegasus-saber', {
  summary: ko('스카이 세이버와 호크 세이버가 합체한 켄타우로스형 용자. 용자 시리즈에서 유일한 4족 보행 합체로, 인격은 호크 세이버가 맡습니다(KBS판은 점보 세이버). 19화 첫 등장, 본격 합체 장면은 23화.'),
  combineNote: ko('셔틀 세이버가 뒷다리로 옮겨지고, 상반신에 가슴 장식과 날개가 붙은 뒤 머리가 바뀝니다. 나머지 배치는 스카이 세이버와 같습니다(나무위키).')
}, N('pegasus', '개요 · 특징 · 무장 · 정보상자'));
setForm(U('pegasus-saber'), 'combined', { kind: 'combined', name: ko('합체 형태 (켄타우로스형)'), specs: [sp('height', '전고', 25.5, 'm'), sp('weight', '중량', 122.4, 't'), sp('speed', '주행 속도', 650, 'km/h'), sp('flight', '최대 비행 속도', 'M23.5', ''), sp('jump', '도약력', 1200, 'm'), sp('power', '최대 출력', 580000, 'hp')] });
addWeapons(U('pegasus-saber'), [
  { name: { ko: '세이버 애로우' }, finisher: true, desc: ko('주 무장인 활. 줄 달린 실체 화살과 빛의 화살 두 가지가 나옵니다.') },
  { name: { ko: '세이버 브레스터' }, desc: ko('가슴의 매 부리를 사출해 원격 공격.') },
  { name: { ko: '세이버 템페스트' }, desc: ko('호크 세이버 날개로 강풍을 일으킵니다.') },
  { name: { ko: '세이버 스톰' }, desc: ko('템페스트의 강화판.') },
  { name: { ko: '세이버 디스퍼스' }, desc: ko('매 부리가 열리며 빔 발사.') },
  { name: { ko: '세이버 레이저' }, desc: ko('가슴 장식에서 가시 모양 빔 발사.') },
  { name: { ko: '트리플 포메이션 어택' }, finisher: true, desc: ko('그레이트 다간 GX·랜드 바이슨과의 합체 기술.') }
]);

// 랜더즈
const landersNote = ko('랜더즈(국내명 랜더 부대)는 육상 차량에 깃든 4인의 용자입니다. 비행은 못 하지만 물 위를 달릴 수 있고, 성격이 거칠어 말대답도 합니다.');
up('big-lander', {
  summary: ko('호주 지하 동굴의 공룡 화석 밑에 잠들어 있던 용자의 돌이 대형 캐리어카(켄워스 W900)에 깃들었습니다. 랜더즈의 리더로, 카캐리어에 나머지 셋을 싣고 이동합니다.'),
  group: ko('랜더즈 (랜더 부대)'), note: landersNote,
  transformNote: ko('랜드 바이슨에서 하체를 맡고 인격이 됩니다. 트레일러 문짝은 바이슨 실드가 됩니다. 구판 완구의 변형 과정은 G1 옵티머스와 거의 같습니다(나무위키, 완구 기준).')
}, N('big', '개요 · 특징 · 무장'), N('landers', '특징'));
addWeapons(U('big-lander'), [
  { name: { ko: '스파이크 슛' }, alias: ['스파이크 슈트'], desc: ko('옆구리 바퀴에 가시를 펼쳐 던집니다.') },
  { name: { ko: '빅 클러스터' }, desc: ko('흉부 트럭 그릴에서 쏘는 미사일. 비클 모드에서도 사용.') },
  { name: { ko: '빅 스팅거' }, desc: ko('양팔에서 쏘는 전자파.') },
  { name: { ko: '빅 래리어트' }, alias: ['빅 래리엇'], desc: ko('비클 모드에서 팔만 변형해 래리어트.') },
  { name: { ko: '랜드 캐논' }, desc: ko('배기구가 변형한 두 자루의 장총. 합체 시 무장.') }
]);
up('turbo-lander', {
  summary: ko('영국 헨리 가문의 가보에 붙은 용자의 돌이 줄리아의 스포츠카에 깃들었습니다. 원 소유주의 동의를 받고 넘겨받은 유일한 용자입니다. 평소에는 빅 랜더 안에서 대기합니다.'),
  group: ko('랜더즈 (랜더 부대)'), note: landersNote,
  transformNote: ko('보닛이 가슴에 오는 변형 방식입니다. 랜드 바이슨에서 팔을 제외한 상반신과 머리를 맡지만 인격은 빅 랜더가 맡습니다.')
}, N('turbo', '개요 · 특징 · 무장'));
addWeapons(U('turbo-lander'), [
  { name: { ko: '터보 디스차지' }, desc: ko('팔의 배기 파이프에서 내뿜는 연막.') },
  { name: { ko: '터보 런처' }, desc: ko('양 어깨 배기구를 앞으로 펼쳐 쏘는 기관총.') },
  { name: { ko: '터보 라이플' }, toyOnly: true, desc: ko('전용 총. 완구에만 있고 작중 미사용.') }
]);
up('mach-lander', {
  summary: ko('헨리 가문 문장의 용자의 돌에서 깨어나 노란 F1 경주차에 깃들었습니다. 최대 속도 610km/h. 험지 주행이 어려워 평소에는 대기합니다.'),
  group: ko('랜더즈 (랜더 부대)'), note: landersNote,
  transformNote: ko('랜드 바이슨에서 빅 랜더와 터보 랜더를 잇는 허리(고간 장식)를 맡습니다.')
}, N('mach', '개요 · 특징 · 무장'));
addWeapons(U('mach-lander'), [
  { name: { ko: '윙 커터' }, desc: ko('허리 장갑을 부메랑처럼 던집니다.') },
  { name: { ko: '마하 스톰' }, desc: ko('흉부 아머의 포문에서 발사.') },
  { name: { ko: '마하 샷' }, alias: ['마하 라이플'], toyOnly: true, desc: ko('전용 총. 완구에만 있고 작중 미사용.') }
]);
up('drill-lander', {
  summary: ko('빅 랜더와 함께 호주 지하 동굴에 잠들어 있다가 드릴 채굴기에 깃들었습니다. 랜더즈 중 입이 가장 험하고, 땅을 파고 다니는 것이 취미입니다. 무한궤도라 바퀴 던지기 기술이 없습니다.'),
  group: ko('랜더즈 (랜더 부대)'), note: landersNote,
  transformNote: ko('랜드 바이슨에서 몸이 반으로 갈라져 양팔이 됩니다. 종아리 부분이 팔뚝이 되어 로켓 펀치로 발사됩니다.')
}, N('drill', '개요 · 특징 · 무장'), N('bison', '무장'));
addWeapons(U('drill-lander'), [
  { name: { ko: '드릴 캐논' }, desc: ko('어깨 장갑을 앞으로 펼쳐 쏘는 기관총.') },
  { name: { ko: '숄더 어택' }, desc: ko('양 어깨 드릴을 회전시키며 돌진.') },
  { name: { ko: '드릴 라이저' }, toyOnly: true, desc: ko('전용 총. 완구에만 있고 작중 미사용.') }
]);
up('land-bison', {
  summary: ko('빅 랜더(하체)·마하 랜더(허리)·터보 랜더(상체)·드릴 랜더(양팔)가 아래에서부터 차례로 합체한 대지의 용자. 지구 용자 중 가장 힘이 셉니다. 인격은 머리가 있는 터보 랜더가 아니라 빅 랜더입니다.'),
  dubNames: dub('랜드 바이슨', '랜드 바이슨', '랜드 바이슨'),
  note: ko('KBS판·SBS판에서는 초반에 「랜드 바이킹」으로 불리다가 13화부터 랜드 바이슨이 됩니다. 세이지를 「보스」라 부릅니다.'),
  combineNote: ko('빅 랜더가 하체를 이루고, 마하 랜더가 그 위에 올라 허리가 되며, 터보 랜더가 상체, 드릴 랜더가 양팔이 됩니다(나무위키 서술 순서).')
}, N('bison', '개요 · 특징 · 무장 · 정보상자'));
setForm(U('land-bison'), 'combined', { kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 24.0, 'm'), sp('weight', '중량', 109.5, 't'), sp('speed', '주행 속도', 220.5, 'km/h'), sp('jump', '도약력', 190.0, 'm'), sp('power', '최대 출력', 552000, '마력')] });
addWeapons(U('land-bison'), [
  { name: { ko: '랜드 캐논' }, alias: ['랜드 캐넌'], desc: ko('양 어깨 위의 빔 캐논. 연사와 충전 사격 모두 가능.') },
  { name: { ko: '바이슨 실드' }, desc: ko('빅 랜더 트레일러 문짝을 떼어 만든 방패. 던져서 빔을 반사시키기도 합니다.') },
  { name: { ko: '랜드 크래셔' }, desc: ko('어깨 드릴을 회전시켜 발사하거나 들이받습니다.') },
  { name: { ko: '랜드 컨버터' }, desc: ko('흉부에서 빛의 탄환 발사(25화).') },
  { name: { ko: '로켓 펀치' }, desc: ko('드릴 랜더의 종아리인 팔뚝 전체를 발사(23·25화).') },
  { name: { ko: '트랙션 빔' }, desc: ko('드릴과 연결된 빔으로 발사.') },
  { name: { ko: '트리플 포메이션 어택' }, finisher: true, desc: ko('다간 X(GX)·스카이(페가서스) 세이버와의 합체 기술.') },
  { name: { ko: '바이슨 엘리미네이터' }, toyOnly: true, desc: ko('터보 라이플·마하 샷·드릴 라이저를 합친 완구 오리지널 무장.') }
]);

up('seven-changer', {
  summary: ko('와일더 성의 용자이자 얀챠 왕자의 부하. 처음에는 오보스 군의 용병으로 다간 일행과 싸우다가 아군이 됩니다. 용자 시리즈 최초의 라이벌 용자로, 인간형을 포함해 7가지 형태로 변형합니다.'),
  modes: [ko('인간형'), ko('트레일러'), ko('전투기'), ko('잠수함'), ko('전차'), ko('재규어'), ko('그리폰')],
  note: ko('나무위키 기준 7형태는 인간형·트레일러·전투기·잠수함·전차·재규어·그리폰입니다. 트레일러 모드는 후반에 등장하며, 설정상 다른 모든 형태의 기본입니다. 무장 이름이 독일어입니다.'),
  verification: 'checking'
}, N('seven', '개요 · 특징 · 변신 형태 · 무장 · 정보상자'));
setForm(U('seven-changer'), 'robot', { kind: 'robot', name: ko('인간형'), specs: [sp('height', '전고', 25.5, 'm'), sp('weight', '중량', 75.0, 't'), sp('speed', '주행 속도', 350.0, 'km/h'), sp('jump', '도약력', 250.5, 'm'), sp('power', '최대 출력', 745000, '마력')] });
for (const [id, kind, name, desc] of [
  ['trailer', 'vehicle', '트레일러', '이동 중심 형태. 후반부에 등장합니다.'],
  ['fighter', 'vehicle', '전투기', '난입 장면에서 주로 쓰는 고속 형태. 발칸포·미사일 사용.'],
  ['submarine', 'vehicle', '잠수함', '17·18·20화에만 등장하며 위성 궤도 대기 때 쓰였습니다.'],
  ['tank', 'vehicle', '전차', '포격 중심 형태.'],
  ['jaguar', 'beast', '재규어', '민첩한 육탄 공격과 화염·광탄 사격.'],
  ['griffon', 'beast', '그리폰', '전투기에 버금가는 기동성과 입의 광선포. 최종화까지 활약.']
]) setForm(U('seven-changer'), id, { kind, name: ko(name), desc: ko(desc) });
addWeapons(U('seven-changer'), [
  { name: { ko: '체인저 슈베르트' }, desc: ko('전격의 장검. 주 무장(Schwert=검).') },
  { name: { ko: '체인저 브뢰센' }, alias: ['체인저 블레셴'], desc: ko('양팔의 캐터필러를 사출해 공격. 스카이 세이버를 쓰러뜨린 무장.') },
  { name: { ko: '체인저 슈튀르멘' }, desc: ko('가슴판에서 쏘는 광선.') },
  { name: { ko: '체인저 메서' }, desc: ko('가슴 브로치를 떼어 쓰는 소도(Messer=칼).') },
  { name: { ko: '체인저 슈페이르' }, desc: ko('메서를 부메랑으로 합쳐 던집니다.') },
  { name: { ko: '체인저 베르퍼' }, alias: ['체인저 벨퍼'], desc: ko('인간형에서 쓰는 다리의 대포.') },
  { name: { ko: '체인저 카노네' }, alias: ['체인저 캐노네'], desc: ko('전차 형태의 주포.') },
  { name: { ko: '체인저 라케텐' }, desc: ko('전투기·잠수함 형태의 미사일.') },
  { name: { ko: '체인저 취니켄' }, alias: ['체인저 츠니겐'], desc: ko('팔 캐터필러 채찍. 소설판에만 등장.') },
  { name: { ko: '체인저 슈메르첸' }, desc: ko('허벅지 캐터필러로 달리는 롤러 대시.') }
]);

up('red-geist', {
  summary: ko('레드론의 두 번째 전용기(32화 첫 등장). 붉은 드래곤과 로봇으로 변형하며, 방패 레드 실드의 방어력이 특히 강합니다. 최종화에서 세븐 체인저와 함께 쓰러집니다.'),
  toyNote: ko('구판 완구는 트랜스포머 데스자라스 금형을 색만 바꿔 출시했습니다. 다간 완구 중 유일하게 손오공 생산판이 없고, 타카라판에 한글 스티커를 붙여 소량 판매되었습니다.')
}, N('redgeist', '개요 · 무장 · 모형화 · 정보상자'));
setForm(U('red-geist'), 'robot', { kind: 'robot', name: ko('로봇 형태'), specs: [sp('height', '신장', 27.5, 'm'), sp('weight', '체중', 98.5, 't'), sp('flight', '최고 비행 속도', 'M7.9', ''), sp('speed', '주행 속도', 280.6, 'km/h'), sp('jump', '점프력', 650.5, 'm')] });
setForm(U('red-geist'), 'dragon', { kind: 'beast', name: ko('드래곤 형태'), specs: [sp('height', '전고', 22.0, 'm'), sp('length', '전장', 35.8, 'm'), sp('speed', '최고 속도', 'M20', '')] });
addWeapons(U('red-geist'), [
  { name: { ko: '레드 소드' }, desc: ko('실드에 수납한 검. 최종화에서 한 번 사용.') },
  { name: { ko: '레드 라이플' }, desc: ko('연사력이 뛰어난 주력 화기. 완구 무기(데스자라스의 데스테러)에서 따왔습니다.') },
  { name: { ko: '레드 실드' }, desc: ko('드래곤 꼬리가 변형한 방패. 끝의 포구 2개에서 빔을 쏩니다.') },
  { name: { ko: '레드 해머' }, desc: ko('머리 양옆의 발칸.') },
  { name: { ko: '레드 미사일' }, desc: ko('드래곤 모드에서는 입, 로봇 모드에서는 등에서 발사.') },
  { name: { ko: '레드 클로' }, desc: ko('팔꿈치의 드래곤 발톱.') },
  { name: { ko: '레드 홀드' }, desc: ko('드래곤 입의 에너지구로 포박(38화).') },
  { name: { ko: '레드 플레일' }, desc: ko('팔뚝에서 쏘는 철퇴.') }
]);
up('killer-doll', { dubNames: dub('암살인형', '공격로봇', null), summary: ko('레이디 핑키가 조종하는 인형형 로봇의 총칭. 여성형이 많고 명품 브랜드에서 이름을 땄습니다(샤넬룬 No.1~3, 브이비통, 주방시, 고르체스 등).') }, N('main', '설정 › 오보스 군 기체'), N('pinky', '부하'));
up('jewel-armor', { summary: ko('비올레체가 쓰는 보석형 로봇의 총칭(머스탱 VX, 조인더 MF 등).') }, N('main', '설정 › 오보스 군 기체'));
up('armored-beast', { summary: ko('데 붓쵸가 만드는, 기계와 생물의 중간 병기. 여자 이름을 붙여 「~짱」으로 부릅니다(조안나, 미저리, 마리 앙투아네트, 플로라 등).') }, N('main', '설정 › 오보스 군 기체'));

fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + '\n');
console.log('units', d.units.length, 'characters', d.characters.length);
