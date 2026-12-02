// 로봇 분류·합체 계보 전면 개선 (2026-12-02)
// - 나무위키 개별 문서로 확인한 누락 로봇·합체 형태를 추가하고, 잘못된 합체 관계(구성원)를 바로잡습니다.
// - 모든 로봇에 유형(types)을 적습니다. 한 로봇에 여러 유형이 가능합니다(js/core/lineage.js 의 UNIT_TYPES).
// - 기존 항목의 다른 필드는 그대로 둡니다. 구성원을 바꾼 경우 예전 값은 partMembers 에 보존합니다(부위 배정 정보).
// - 새 로봇의 영상은 이미 원작 장면으로 확인한 영상 중 설명란 시각으로 해당 로봇이 확인되는 것만 붙입니다.
// - 영상 메모의 「설명란 기준 M:SS부터」를 start(초)로 옮깁니다(startBasis: description).
// 여러 번 실행해도 결과가 같습니다. 실행: node tools/patches/lineage-build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { namuSource, upsertSources } from './namu-lib.mjs';

const DATE = '2026-12-02';
const SERIES = ['exkaiser', 'fighbird', 'dagarn', 'might-gaine', 'j-decker', 'goldran', 'dagwon', 'gaogaigar', 'gaogaigar-final'];
const docs = Object.fromEntries(SERIES.map((s) => [s, JSON.parse(readFileSync(`data/series/${s}.json`, 'utf8'))]));
const src = (title, locator = '개요') => ({ id: namuSource(title).id, locator });
const newSources = new Set();
const ref = (title, locator) => { newSources.add(title); return src(title, locator); };
const find = (s, id) => docs[s].units.find((u) => u.id === id);
const log = [];

/** 새 로봇 추가 (이미 있으면 건너뜀). after 뒤에 넣어 도감 순서를 맞춥니다. */
function addUnit(s, after, u) {
  const list = docs[s].units;
  if (list.some((x) => x.id === u.id)) return;
  const unit = { side: 'ally', basis: 'secondary', verification: 'checking', ...u };
  const i = after ? list.findIndex((x) => x.id === after) : -1;
  list.splice(i < 0 ? list.length : i + 1, 0, unit);
  log.push(`추가 ${s}/${u.id}`);
}
/** 구성원 바로잡기: 예전 값은 partMembers 로 보존 */
function setMembers(s, id, members, { note, keepOld = true } = {}) {
  const u = find(s, id);
  if (!u) throw new Error(`${s}/${id} 없음`);
  const same = JSON.stringify((u.members || []).map((m) => m.unit)) === JSON.stringify(members.map((m) => m.unit));
  if (same) return;
  if (keepOld && u.members?.length && !u.partMembers) u.partMembers = u.members;
  // 같은 구성원의 기존 부위·색 정보는 이어받습니다.
  u.members = members.map((m) => ({ ...(u.members || []).find((x) => x.unit === m.unit), ...m }));
  u.isCombination = true;
  if (note) u.combineNote = { ...(u.combineNote || {}), ko: note };
  log.push(`구성원 수정 ${s}/${id}: ${members.map((m) => m.unit).join(' + ')}`);
}
const addSource = (s, id, title, locator) => {
  const u = find(s, id);
  const r = ref(title, locator);
  if (!(u.sources ||= []).some((x) => x.id === r.id)) u.sources.push(r);
};

// ───────────────── 태양의 용자 파이버드(지구용사 선가드) ─────────────────
addUnit('fighbird', null, {
  id: 'fire-jet', name: { ko: '파이어 제트', en: 'Fire Jet' }, role: 'support', group: { ko: '우주경비대' },
  summary: { ko: '아마노 히로시 박사가 구조용으로 개발한 전투기. 카토리 유우타로가 힘을 불어넣어 합체하면 파이버드(선가드)가 됩니다.' },
  sources: [ref('파이버드', '특징 · 구성 메카')]
});
/** 이미 있는 로봇을 다른 로봇 바로 앞으로 옮깁니다(항목은 그대로). */
function moveBefore(s, id, beforeId) {
  const L = docs[s].units;
  const i = L.findIndex((u) => u.id === id);
  const j = L.findIndex((u) => u.id === beforeId);
  if (i < 0 || j < 0 || i === j - 1) return;
  const [x] = L.splice(i, 1);
  L.splice(L.findIndex((u) => u.id === beforeId), 0, x);
}
moveBefore('fighbird', 'fire-jet', 'fighbird');
addUnit('fighbird', 'fighbird', {
  id: 'flame-brester', name: { ko: '플레임 브레스터', en: 'Flame Brester' }, role: 'support', group: { ko: '우주경비대' },
  summary: { ko: '파이버드의 보조 전투기. 파이버드와 합체(「폼 업」)하면 무장합체 파이버드(KBS판 「선가드 전신무장」)가 됩니다. 파이버드는 이 메카를 장착해야 비행할 수 있습니다.' },
  sources: [ref('파이버드', '무장합체 파이버드 · 구성 메카')]
});
addUnit('fighbird', 'armed-fighbird', {
  id: 'fire-shuttle', name: { ko: '파이어 셔틀', en: 'Fire Shuttle' }, role: 'support', group: { ko: '우주경비대' },
  summary: { ko: '아마노 박사가 새로 만든 우주왕복선. 29화에서 카토리가 파이어 제트의 에너지 일부를 주입해 그랑버드(슈퍼 선가드)로 합체했습니다.' },
  sources: [ref('그랑버드', '특징 · 구성 메카')]
});
addUnit('fighbird', 'granbird', {
  id: 'brester-jet', name: { ko: '브레스터 제트', en: 'Brester Jet' }, role: 'support', group: { ko: '우주경비대' },
  summary: { ko: '그랑버드의 보조 전투기. 그랑버드와 제트합체하면 제트합체 그랑버드(전신무장 슈퍼 선가드)가 됩니다. 그랑 로케터·윙 슬라이서가 이 메카에 달려 있습니다.' },
  sources: [ref('그랑버드', '제트합체 그랑버드 · 구성 메카')]
});
setMembers('fighbird', 'fighbird', [{ unit: 'fire-jet', role: 'member', slot: { ko: '본체' } }], { note: '카토리 유우타로가 파이어 제트와 합체한 형태(카토리의 1차 합체 형태).', keepOld: false });
find('fighbird', 'fighbird').isCombination = true;
setMembers('fighbird', 'armed-fighbird', [{ unit: 'fighbird', role: 'base' }, { unit: 'flame-brester', role: 'support' }], { note: '파이버드가 보조 전투기 플레임 브레스터와 무장합체한 형태. 구호는 「폼 업」(KBS판 「전신 무장」).' });
find('fighbird', 'armed-fighbird').summary = { ko: '파이버드가 보조 전투기 플레임 브레스터와 합체한 무장합체 형태(KBS판 「선가드 전신무장」). 사용할 수 있는 무장이 크게 늘고, 플레임 소드를 씁니다.' };
setMembers('fighbird', 'granbird', [{ unit: 'fire-shuttle', role: 'member', slot: { ko: '본체' } }], { note: '카토리 유우타로가 파이어 셔틀과 합체한 형태. 로봇 형태로도 자유롭게 비행할 수 있습니다.', keepOld: false });
setMembers('fighbird', 'jet-granbird', [{ unit: 'granbird', role: 'base' }, { unit: 'brester-jet', role: 'support' }], { note: '그랑버드가 보조 전투기 브레스터 제트와 제트합체한 형태(전신무장 슈퍼 선가드).' });
find('fighbird', 'jet-granbird').dubNames ||= { kbs: { ko: '전신무장 슈퍼 선가드' } };
find('fighbird', 'jet-granbird').summary = { ko: '그랑버드가 보조 전투기 브레스터 제트와 합체한 제트합체 형태(국내명 「전신무장 슈퍼 선가드」). 그랑 캐논·그랑 로케터를 씁니다.' };
setMembers('fighbird', 'great-fighbird', [{ unit: 'fighbird', role: 'base', slot: { ko: '확인 중' } }, { unit: 'granbird', role: 'base', slot: { ko: '가슴(그랑버드의 등판)' } }], { note: '파이버드와 그랑버드가 최강합체(국내판 구호 「무적의 용사」)한 형태. 32화에서 카토리의 즉흥적인 발상으로 처음 합체했고, 마지막 화에서는 카토리 상태에서 바로 합체했습니다(직접 합체).' });
find('fighbird', 'great-fighbird').directCombine = true;
addSource('fighbird', 'great-fighbird', '그레이트 파이버드', '개요 · 작중 묘사');
addUnit('fighbird', 'sky-baron', {
  id: 'thunder-jet', name: { ko: '썬더 제트', en: 'Thunder Jet' }, role: 'combination', side: 'neutral', group: { ko: '바론팀' }, isCombination: true,
  summary: { ko: '바론팀 5대가 합체한 대형 비행정. 아마노 박사가 의도해 설계한 합체로, 썬더 바론으로 합체하기 전 이동 형태로 쓰입니다.' },
  members: ['ace-baron', 'drill-baron', 'road-baron', 'aqua-baron', 'sky-baron'].map((unit) => ({ unit })),
  sources: [ref('바론팀', '특징 · 합체 형태')]
});
for (const b of ['ace-baron', 'drill-baron', 'road-baron', 'aqua-baron', 'sky-baron']) addSource('fighbird', b, '바론팀', '특징');

// ───────────────── 전설의 용자 다간 ─────────────────
setMembers('dagarn', 'da-garn-gx', [{ unit: 'great-da-garn-gx', role: 'base' }], { note: '최종 결전에서 그레이트 다간 GX가 전설의 힘을 모두 받아들인 레전드 모드. 새로운 합체가 아니라 강화 상태입니다.', keepOld: false });

// ───────────────── 용자특급 마이트가인 ─────────────────
setMembers('might-gaine', 'great-might-gaine', [{ unit: 'might-gaine', role: 'base' }, { unit: 'might-kaiser', role: 'base' }], { note: '마이트카이저가 분리된 뒤 마이트가인과 초특급합체(더빙판 「최강특급합체」)합니다. 열차 형태에서 바로 합체하는 「급속 합체」도 있습니다(37화).' });
addSource('might-gaine', 'great-might-gaine', '그레이트 마이트가인', '작중 묘사');
addUnit('might-gaine', 'great-might-gaine', {
  id: 'great-might-gaine-perfect', name: { ko: '그레이트 마이트가인 퍼펙트 모드', en: 'Great Might Gaine Perfect Mode' }, role: 'combination', group: { ko: '용자특급대' }, isCombination: true,
  summary: { ko: '그레이트 마이트가인이 퍼펙트 캐논으로 변형(구호 「변형!」)한 마이트거너와 합체한 형태. 이 형태에서 최강 필살기 퍼펙트 캐논을 발사합니다.' },
  members: [{ unit: 'great-might-gaine', role: 'base' }, { unit: 'might-gunner', role: 'support', slot: { ko: '퍼펙트 캐논' } }],
  weapons: [{ name: { ko: '퍼펙트 캐논' }, finisher: true, desc: { ko: '마이트거너와 합체한 퍼펙트 모드에서 발사하는 필살기. 최종화에서는 임페리얼에게 반사당해 마이트거너가 파괴되었습니다.' } }],
  sources: [ref('그레이트 마이트가인', '무장 · 퍼펙트 캐논'), ref('마이트건너', '특징')]
});
find('might-gaine', 'might-gunner').summary ||= { ko: '증기기관차·퍼펙트 캐논·로봇으로 3단 변형하는 용자.' };
const jdf = find('might-gaine', 'joint-dragon-fire');
jdf.combineNote ||= { ko: '용자특급대 전원이 비클 형태로 연결해 쓰는 합체 필살기. 공중요새 라이고를 파괴할 때 한 번 사용했습니다.' };
addSource('might-gaine', 'joint-dragon-fire', '조인트 드래곤 파이어', '개요');

// ───────────────── 용자경찰 제이데커(로봇수사대 K캅스) ─────────────────
setMembers('j-decker', 'fire-j-decker', [{ unit: 'j-decker', role: 'base' }, { unit: 'duke-fire', role: 'base' }], { note: '제이데커와 듀크 파이어가 합체(그레이트 합체)합니다. 듀크 파이어의 다리는 제이데커의 발에, 양팔(듀크)은 제이데커의 양팔에, 몸체는 흉부에 붙습니다.' });
addSource('j-decker', 'fire-j-decker', '파이어 제이데커', '개요 · 특징');
addUnit('j-decker', 'gun-bike', {
  id: 'gunmax-armor', name: { ko: '건맥스 아머', en: 'Gunmax Armor' }, dubNames: { mbc: { ko: '건맥스 무장' } }, role: 'combination', group: { ko: '브레이브 폴리스' }, isCombination: true,
  summary: { ko: '건맥스가 타는 오토바이 건바이크가 갑옷으로 변형해 건맥스에 장착된 무장 형태(국내판 「건맥스 무장」).' },
  members: [{ unit: 'gunmax', role: 'base' }, { unit: 'gun-bike', role: 'support', slot: { ko: '갑옷' } }],
  sources: [ref('건맥스', '건맥스 아머(건맥스 무장)')]
});

// ───────────────── 황금용자 골드란 ─────────────────
setMembers('goldran', 'great-goldran', [{ unit: 'sky-goldran', role: 'base' }, { unit: 'leon-kaiser', role: 'base' }], { note: '레온 카이저가 레온과 카이저로 분리되어 스카이 골드란에 장착되는 황금수합체. 골드란·소라카게·레온 카이저 3대가 모두 있어야 하는 최종 합체입니다.' });
addSource('goldran', 'great-goldran', '그레이트 골드란', '개요 · 특징');
addSource('goldran', 'sky-goldran', '레온 카이저', '각주(소라카게는 무장합체)');
addUnit('goldran', 'gr-waldran', {
  id: 'dark-goldran', name: { ko: '다크 골드란', en: 'Dark Goldran' }, side: 'enemy', role: 'villain-mech', group: { ko: '왈자크 공화제국' }, isCombination: true,
  summary: { ko: '월터 왈자크가 월트란으로 드란의 합체를 방해한 뒤, 드란 대신 코어가 되어 골곤과 합체한 악역 합체 형태. 27화에서 쓰러졌고 골곤은 드란에게 돌아왔습니다.' },
  members: [{ unit: 'gr-waldran', role: 'member', slot: { ko: '코어' } }, { unit: 'golgon', role: 'member' }],
  sources: [ref('골곤', '개요'), ref('월터 왈자크', '작중 행적'), ref('골드란', '작중 묘사')]
});
const sodra = { side: 'enemy', role: 'villain-mech', group: { ko: '소드라 시리즈' }, verification: 'checking' };
const sodraSrc = () => [ref('소드라 시리즈', '본편에 나오는 소드라 시리즈')];
addUnit('goldran', 'sodra-series', { ...sodra, id: 'gr-gol-sodran', name: { ko: '골소드란' }, isCombination: true, types: ['basic_combo'],
  summary: { ko: '소드라 별의 왕이 TV 애니를 보고 만든 골드란의 짝퉁. 「소드라 합체! 골소드란!」 구호로 합체합니다(국내판 「날-샌드런」 계열). 합체 구성 메카는 확인 중입니다.' }, sources: sodraSrc() });
addUnit('goldran', 'gr-gol-sodran', { ...sodra, id: 'gr-sodkage', name: { ko: '소드카게' }, dubNames: { kbs: { ko: '샌드호크' } },
  summary: { ko: '소라카게의 짝퉁. 나오자마자 골소드란과 합체해 개별 모습은 거의 나오지 않았습니다.' }, sources: sodraSrc() });
addUnit('goldran', 'gr-sodkage', { ...sodra, id: 'gr-sky-gol-sodran', name: { ko: '스카이 골소드란' }, dubNames: { kbs: { ko: '나무나무로봇 날-샌드런' } }, isCombination: true,
  summary: { ko: '골소드란이 소드카게와 합체한 형태(스카이 골드란의 짝퉁). 그레이트 골드란에게 파괴되었습니다.' },
  members: [{ unit: 'gr-gol-sodran', role: 'base' }, { unit: 'gr-sodkage', role: 'support' }], sources: sodraSrc() });
addUnit('goldran', 'gr-sky-gol-sodran', { ...sodra, id: 'gr-soden-kaiser', name: { ko: '소든 카이저' }, dubNames: { kbs: { ko: '샌드카이저' } },
  summary: { ko: '스카이 골소드란과 합체해 「그레이트 골소드란」이 될 예정이던 짝퉁 메카. 합체 전에 캡틴 샤크에게 파괴되어 그레이트 골소드란은 등장하지 못했습니다.' }, sources: sodraSrc() });
addUnit('goldran', 'gr-soden-kaiser', { ...sodra, id: 'gr-god-sodrion', name: { ko: '갓 소드리온' }, dubNames: { kbs: { ko: '슈퍼 샌드리온' } }, isCombination: true, types: ['additional_combo'],
  summary: { ko: '갓 실버리온의 짝퉁. 합체 구성 메카는 확인 중입니다.' }, sources: sodraSrc() });
addUnit('goldran', 'gr-god-sodrion', { ...sodra, id: 'gr-sodvenger', name: { ko: '소드벤저' }, dubNames: { kbs: { ko: '샌드벤저' } },
  summary: { ko: '어드벤저의 짝퉁. 소드라 왕이 타고 나온 것과 로봇 형태로 나온 것 2대가 있습니다.' }, sources: sodraSrc() });

// ───────────────── 용자지령 다그온 ─────────────────
const fusion = [['dag-fire', 'fire-stratos'], ['dag-turbo', 'turbo-liner'], ['dag-armor', 'armor-liner'], ['dag-wing', 'wing-liner'], ['dag-drill', 'drill-liner'], ['dag-shadow', 'shadow-jet'], ['dag-thunder', 'thunder-bike']];
for (const [robot, vehicle] of fusion) {
  setMembers('dagwon', robot, [{ unit: vehicle, role: 'member', slot: { ko: '본체' } }], { note: '다그온 멤버가 다그 텍터를 입고 자신의 비클과 융합합체한 형태.', keepOld: false });
  addSource('dagwon', robot, '용자지령 다그온', '다그온 팀(융합합체)');
}
for (const [id, ko, en, slot] of [['guard-tiger', '가드 타이거', 'Guard Tiger', '왼팔'], ['guard-wolf', '가드 울프', 'Guard Wolf', '오른팔'], ['guard-hawk', '가드 호크', 'Guard Hawk', '날개·머리']]) {
  addUnit('dagwon', 'shadow-guard', {
    id, name: { ko, en }, dubNames: { sbs: { ko: ko.replace('가드', '수호') } }, role: 'support', group: { ko: '섀도우 가드' },
    summary: { ko: `류를 돕는 동물형 메카 섀도우 가드 중 하나. 섀도우 다그온으로 합체할 때 ${slot}가 됩니다.` },
    sources: [ref('섀도우 다그온', '구성 · 섀도우 가드')]
  });
}
// 순서: 가드 타이거 → 울프 → 호크
{
  const L = docs.dagwon.units;
  const ids = ['guard-tiger', 'guard-wolf', 'guard-hawk'];
  const items = ids.map((id) => L.splice(L.findIndex((u) => u.id === id), 1)[0]);
  L.splice(L.findIndex((u) => u.id === 'shadow-guard') + 1, 0, ...items);
}
find('dagwon', 'shadow-guard').note ||= { ko: '가드 타이거·가드 울프·가드 호크 3대를 함께 부르는 이름입니다.' };
setMembers('dagwon', 'shadow-dagwon', [{ unit: 'dag-shadow', role: 'member', slot: { ko: '몸통' } }, { unit: 'guard-tiger', slot: { ko: '왼팔' } }, { unit: 'guard-wolf', slot: { ko: '오른팔' } }, { unit: 'guard-hawk', slot: { ko: '날개·머리' } }], { note: '다그 섀도우가 몸통, 가드 타이거가 왼팔, 가드 울프가 오른팔, 가드 호크가 날개·머리가 되는 기수합체(국내판 「수호합체」).' });
addSource('dagwon', 'shadow-dagwon', '섀도우 다그온', '특징');
addUnit('dagwon', 'dag-base', {
  id: 'final-dagwon', name: { ko: '파이널 다그온', en: 'Final Dagwon' }, role: 'combination', group: { ko: '다그온' }, isCombination: true,
  summary: { ko: 'OVA 「용자지령 다그온 수정 눈동자의 소년」에 등장하는, 다그온 전원이 합체한 형태. 합체 구성 방식은 확인 중입니다.' },
  note: { ko: 'TV 시리즈가 아닌 OVA 등장 형태입니다. 나무위키에서도 최종형으로 볼지 애매하다고 적고 있습니다.' },
  sources: [ref('파이널 다그온', '개요')]
});

// ───────────────── 용자왕 가오가이가 ─────────────────
setMembers('gaogaigar', 'gaigar', [{ unit: 'galeon', role: 'member' }], { note: '시시오 가이가 갈레온과 퓨전한 메카노이드.', keepOld: false });
const star = find('gaogaigar', 'star-gaogaigar');
const sg2 = star.members.find((m) => m.unit === 'stealth-gao-2');
if (sg2 && !sg2.role) { sg2.role = 'replace'; sg2.replaces = 'stealth-gao'; }
addUnit('gaogaigar', 'j-ark', {
  id: 'jeider', name: { ko: '제이더', en: 'J-Der' }, side: 'neutral', role: 'support', group: { ko: '제이 아크' },
  summary: { ko: '솔다토 J가 타는 메카노이드. 제이 아크와 메가 퓨전하면 킹 제이더가 됩니다.' },
  sources: [ref('킹 제이더', '개요')]
});
setMembers('gaogaigar', 'king-j-der', [{ unit: 'j-ark', role: 'member' }, { unit: 'jeider', role: 'member' }], { note: '제이 아크와 제이더가 메가 퓨전해 완성되는 초드레드노트급 메카노이드.' });

// ───────────────── 용자왕 가오가이가 FINAL ─────────────────
const F = 'gaogaigar-final';
const gaoSrc = () => [ref('가오 머신', '가오파이가'), ref('가오파이가', '구성')];
addUnit(F, null, { id: 'phantom-gao', name: { ko: '팬텀 가오', en: 'Phantom Gao' }, role: 'support', group: { ko: 'GGG' }, summary: { ko: '갈레온의 대체기로 개발된 가오 머신. 단독 비행이 가능하고 팬텀 카모플라주로 모습을 숨깁니다. 가이와 퓨전하면 가오파가 됩니다.' }, sources: [ref('가오파이가', '구성 · 팬텀 가오')] });
addUnit(F, 'phantom-gao', { id: 'gaofa', name: { ko: '가오파', en: 'GaoFa' }, role: 'combination', group: { ko: 'GGG' }, isCombination: true, summary: { ko: '에볼류더 가이와 팬텀 가오가 퓨전한 메카노이드. 가오파이가의 코어입니다.' }, members: [{ unit: 'phantom-gao', role: 'member' }], sources: [ref('가오파이가', '구성 · 가오파')] });
addUnit(F, 'gaofa', { id: 'liner-gao-2', name: { ko: '라이너 가오 II', en: 'Liner Gao II' }, role: 'support', group: { ko: 'GGG' }, summary: { ko: '가오파이가용 지구제 가오 머신.' }, sources: gaoSrc() });
addUnit(F, 'liner-gao-2', { id: 'drill-gao-2', name: { ko: '드릴 가오 II', en: 'Drill Gao II' }, role: 'support', group: { ko: 'GGG' }, summary: { ko: '가오파이가용 지구제 가오 머신.' }, sources: gaoSrc() });
addUnit(F, 'drill-gao-2', { id: 'stealth-gao-3', name: { ko: '스텔스 가오 III', en: 'Stealth Gao III' }, role: 'support', group: { ko: 'GGG' }, summary: { ko: '가오파이가용 지구제 가오 머신.' }, sources: gaoSrc() });
// 가오파이가를 구성 메카 뒤로
{
  const L = docs[F].units;
  const g = L.splice(L.findIndex((u) => u.id === 'gaofighgar'), 1)[0];
  L.splice(L.findIndex((u) => u.id === 'stealth-gao-3') + 1, 0, g);
}
setMembers(F, 'gaofighgar', [{ unit: 'gaofa', role: 'member' }, { unit: 'liner-gao-2' }, { unit: 'drill-gao-2' }, { unit: 'stealth-gao-3' }], { note: '가오파와 지구제 가오 머신(라이너 가오 II·드릴 가오 II·스텔스 가오 III)이 파이널 퓨전합니다.', keepOld: false });
find(F, 'gaofighgar').role = 'combination';
const gen = [['genesic-galeon', '제네식 갈레온', 'Genesic Galeon', '가이와 퓨전해 제네식 가이가가 되는 코어 메카'], ['gadget-gao', '가제트 가오', 'Gadget Gao', '거대한 날개(가제트 페더)와 가제트 툴을 담당하는 흑조 모티브 제네식 머신'], ['broken-gao', '브로큰 가오', 'Broken Gao', '어깨를 구성하는 상어 모티브 제네식 머신'], ['protect-gao', '프로텍트 가오', 'Protect Gao', '어깨를 구성하는 돌고래 모티브 제네식 머신'], ['spiral-gao', '스파이럴 가오', 'Spiral Gao', '다리를 구성하는 두더지 모티브 제네식 머신'], ['straight-gao', '스트레이트 가오', 'Straight Gao', '다리를 구성하는 두더지 모티브 제네식 머신']];
let prev = 'gaofighgar';
for (const [id, ko, en, desc] of gen) {
  addUnit(F, prev, { id, name: { ko, en }, role: 'support', group: { ko: 'GGG' }, summary: { ko: `${desc}. 제네식 가오가이가로 파이널 퓨전합니다.` }, sources: [ref('제네식 가오가이가', '구성')] });
  prev = id;
}
{
  const L = docs[F].units;
  const g = L.splice(L.findIndex((u) => u.id === 'genesic-gaogaigar'), 1)[0];
  L.splice(L.findIndex((u) => u.id === 'straight-gao') + 1, 0, g);
}
setMembers(F, 'genesic-gaogaigar', gen.map(([unit]) => ({ unit, role: 'member' })), { note: '제네식 갈레온과 가이가 퓨전한 제네식 가이가에 5대의 제네식 머신이 파이널 퓨전합니다.', keepOld: false });
addUnit(F, 'pas-q-machine', {
  id: 'repli-gaofighgar', name: { ko: '레프리 가오파이가', en: 'Repli GaoFighGar' }, side: 'enemy', role: 'villain-mech', group: { ko: '솔 11유성주' }, isCombination: true,
  summary: { ko: '파스Q머신이 복제한 가오파이가. 케미컬 볼트로 세뇌된 가이가 타고 적으로 등장했습니다. 합체 구성은 확인 중입니다.' },
  sources: [ref('가오파이가', '작중 묘사')]
});
addUnit(F, 'repli-gaofighgar', {
  id: 'repligin-star-gaogaigar', name: { ko: '레프리진 스타 가오가이가', en: 'Repligin Star GaoGaiGar' }, side: 'enemy', role: 'villain-mech', group: { ko: '솔 11유성주' }, isCombination: true,
  summary: { ko: '레프리진 마모루가 중국 GGG 본부에서 빼앗은 초대 가오 머신과 레프리진 갈레온으로 파이널 퓨전한 형태. 가오파이가와 싸우다 파괴되었습니다. 합체 구성은 확인 중입니다.' },
  sources: [ref('가오 머신', '초대 가오 머신')]
});

// ───────────────── 유형(types) ─────────────────
const T = {
  exkaiser: {
    exkaiser: ['individual', 'component_robot'], 'king-loader': ['component_mecha'], 'dragon-jet': ['component_mecha'], 'king-exkaiser': ['basic_combo'], 'dragon-kaiser': ['basic_combo'], 'great-exkaiser': ['final_combo'],
    'blue-raker': ['component_robot'], 'green-raker': ['component_robot'], 'ultra-raker': ['basic_combo'], 'sky-max': ['component_robot'], 'dash-max': ['component_robot'], 'drill-max': ['component_robot'], 'god-max': ['basic_combo'],
    'dino-geist': ['individual'], 'ptera-geist': ['individual', 'component_robot'], 'thunder-geist': ['individual', 'component_robot'], 'horn-geist': ['individual', 'component_robot'], 'armor-geist': ['individual', 'component_robot'],
    'mad-geister': ['basic_combo'], pteder: ['basic_combo'], 'horn-armor': ['basic_combo']
  },
  fighbird: {
    'fire-jet': ['component_mecha'], fighbird: ['basic_combo'], 'flame-brester': ['support_mecha'], 'armed-fighbird': ['armed_combo', 'full_armor'], 'fire-shuttle': ['component_mecha'], granbird: ['basic_combo'], 'brester-jet': ['support_mecha'], 'jet-granbird': ['armed_combo', 'full_armor'], 'great-fighbird': ['final_combo'],
    'guard-star': ['individual', 'component_robot'], 'guard-fire': ['individual', 'component_robot'], 'guard-rescue': ['individual', 'component_robot'], 'guard-wing': ['individual', 'component_robot'], guardion: ['basic_combo'], 'super-guardion': ['additional_combo'],
    'ace-baron': ['individual', 'component_robot'], 'drill-baron': ['component_mecha'], 'road-baron': ['component_mecha'], 'aqua-baron': ['component_mecha'], 'sky-baron': ['component_mecha'], 'thunder-jet': ['special_combo'], 'thunder-baron': ['basic_combo'],
    drias: ['basic_combo'], 'death-eagle': ['individual', 'component_robot'], 'death-tiger': ['individual', 'component_robot'], 'death-dragon': ['individual', 'component_robot']
  },
  dagarn: {
    'da-garn': ['individual', 'component_robot'], 'earth-fighter': ['component_mecha'], 'earth-liner': ['component_mecha'], 'da-garn-jet': ['special_combo'], 'da-garn-x': ['basic_combo'], 'great-da-garn-gx': ['final_combo'], 'da-garn-gx': ['special_power_up'],
    'ga-orn': ['individual', 'component_robot'], 'hawk-saber': ['individual', 'component_robot'], 'jumbo-saber': ['individual', 'component_robot'], 'jet-saber': ['individual', 'component_robot'], 'shuttle-saber': ['individual', 'component_robot'], 'sky-saber': ['basic_combo'], 'pegasus-saber': ['additional_combo'],
    'big-lander': ['individual', 'component_robot'], 'drill-lander': ['individual', 'component_robot'], 'mach-lander': ['individual', 'component_robot'], 'turbo-lander': ['individual', 'component_robot'], 'land-bison': ['basic_combo'], 'seven-changer': ['individual']
  },
  'might-gaine': {
    gaine: ['individual', 'component_robot'], 'might-wing': ['component_mecha'], locomolizer: ['component_mecha'], 'might-gaine': ['basic_combo'],
    'kaiser-drill': ['component_mecha'], 'kaiser-carrier': ['component_mecha'], 'kaiser-1': ['component_mecha'], 'kaiser-2': ['component_mecha'], 'kaiser-3': ['component_mecha'], 'kaiser-4': ['component_mecha'], 'kaiser-5': ['component_mecha'], 'might-kaiser': ['basic_combo'],
    'might-gunner': ['individual', 'support_mecha'], 'great-might-gaine': ['final_combo'], 'great-might-gaine-perfect': ['armed_combo'],
    'fire-diver': ['individual', 'component_robot'], 'police-diver': ['individual', 'component_robot'], 'jet-diver': ['individual', 'component_robot'], 'drill-diver': ['individual', 'component_robot'], 'guard-diver': ['basic_combo'],
    'lio-bomber': ['individual', 'component_robot'], 'dino-bomber': ['individual', 'component_robot'], 'bird-bomber': ['individual', 'component_robot'], 'horn-bomber': ['individual', 'component_robot'], 'tri-bomber': ['basic_combo'], 'battle-bomber': ['additional_combo'],
    'might-station': ['support_mecha'], 'joint-dragon-fire': ['special_combo'], 'black-gaine': ['individual', 'component_robot'], 'black-might-gaine': ['basic_combo']
  },
  'j-decker': {
    deckard: ['individual', 'component_robot'], 'j-loader': ['component_mecha'], 'j-decker': ['basic_combo'], duke: ['individual', 'component_robot'], 'fire-loader': ['component_mecha'], 'duke-fire': ['basic_combo'], 'fire-j-decker': ['final_combo'],
    mccrane: ['individual', 'component_robot'], 'power-joe': ['individual', 'component_robot'], dumpson: ['individual', 'component_robot'], 'drill-boy': ['individual', 'component_robot'], 'build-tiger': ['basic_combo'], 'super-build-tiger': ['additional_combo'],
    'shadow-maru': ['individual'], kagero: ['individual'], gunmax: ['individual', 'component_robot'], 'gun-bike': ['support_mecha'], 'gunmax-armor': ['armed_combo']
  },
  goldran: {
    dran: ['individual', 'component_robot'], golgon: ['component_mecha'], goldran: ['basic_combo'], sorakage: ['individual', 'support_mecha'], 'sky-goldran': ['armed_combo', 'full_armor'],
    leon: ['individual', 'component_robot'], 'kaiser-gr': ['component_mecha'], 'leon-kaiser': ['basic_combo'], 'great-goldran': ['final_combo'], advenger: ['individual'], 'captain-shark': ['individual'],
    'jet-silver': ['individual', 'component_robot'], 'star-silver': ['individual', 'component_robot'], 'drill-silver': ['individual', 'component_robot'], 'fire-silver': ['individual', 'component_robot'], silverion: ['basic_combo'], 'god-silverion': ['additional_combo'],
    'gr-waldran': ['individual', 'component_robot'], 'dark-goldran': ['basic_combo'], 'gr-sodkage': ['support_mecha'], 'gr-sky-gol-sodran': ['armed_combo']
  },
  dagwon: {
    'fire-stratos': ['component_mecha'], 'dag-fire': ['basic_combo'], 'fire-jumbo': ['component_mecha'], 'fire-ladder': ['component_mecha'], 'fire-rescue': ['component_mecha'], 'fire-shovel': ['component_mecha'], 'fire-dagwon': ['basic_combo'], 'power-dagwon': ['basic_combo'], 'super-fire-dagwon': ['final_combo'],
    'turbo-liner': ['component_mecha'], 'dag-turbo': ['basic_combo'], 'armor-liner': ['component_mecha'], 'dag-armor': ['basic_combo'], 'wing-liner': ['component_mecha'], 'dag-wing': ['basic_combo'], 'drill-liner': ['component_mecha'], 'dag-drill': ['basic_combo'], 'liner-dagwon': ['basic_combo'], 'super-liner-dagwon': ['additional_combo'],
    'shadow-jet': ['component_mecha'], 'dag-shadow': ['basic_combo'], 'shadow-guard': ['component_mecha'], 'guard-tiger': ['component_mecha'], 'guard-wolf': ['component_mecha'], 'guard-hawk': ['component_mecha'], 'shadow-dagwon': ['basic_combo'],
    'thunder-bike': ['component_mecha'], 'dag-thunder': ['basic_combo'], 'thunder-shuttle': ['component_mecha'], 'thunder-dagwon': ['basic_combo'], lian: ['support_mecha'], gunkid: ['support_mecha'], 'dag-base': ['individual'], 'final-dagwon': ['special_combo']
  },
  gaogaigar: {
    galeon: ['individual', 'component_robot'], gaigar: ['basic_combo'], 'liner-gao': ['component_mecha'], 'drill-gao': ['component_mecha'], 'stealth-gao': ['component_mecha'], gaogaigar: ['basic_combo'], 'stealth-gao-2': ['component_mecha'], 'star-gaogaigar': ['power_up_combo'],
    hyoryu: ['individual', 'component_robot'], enryu: ['individual', 'component_robot'], furyu: ['individual', 'component_robot'], rairyu: ['individual', 'component_robot'], choryujin: ['basic_combo'], gekiryujin: ['basic_combo'], genryujin: ['special_combo'], kouryujin: ['special_combo'],
    volfogg: ['individual', 'component_robot'], 'gun-dober': ['component_mecha'], 'gun-gle': ['component_mecha'], 'big-volfogg': ['basic_combo'], goldymarg: ['individual', 'support_mecha'], 'mic-sounders': ['individual'], 'j-ark': ['component_mecha'], jeider: ['component_robot'], 'king-j-der': ['basic_combo']
  },
  'gaogaigar-final': {
    'phantom-gao': ['component_mecha'], gaofa: ['basic_combo'], 'liner-gao-2': ['component_mecha'], 'drill-gao-2': ['component_mecha'], 'stealth-gao-3': ['component_mecha'], gaofighgar: ['basic_combo'],
    'genesic-galeon': ['component_robot'], 'gadget-gao': ['component_mecha'], 'broken-gao': ['component_mecha'], 'protect-gao': ['component_mecha'], 'spiral-gao': ['component_mecha'], 'straight-gao': ['component_mecha'], 'genesic-gaogaigar': ['final_combo'],
    koryu: ['individual', 'component_robot'], anryu: ['individual', 'component_robot'], tenryujin: ['basic_combo'], 'repli-gaofighgar': ['basic_combo'], 'repligin-star-gaogaigar': ['basic_combo']
  }
};
for (const s of SERIES) {
  const memberOf = new Set(docs[s].units.flatMap((u) => (u.members || []).map((m) => m.unit)));
  for (const u of docs[s].units) {
    const t = T[s][u.id] || u.types;
    if (t) { u.types = t; continue; }
    // 표에 없는 로봇(주로 적 일반 메카·간부 전용기): 구조로 정합니다.
    if (u.members?.length) u.types = ['basic_combo'];
    else if (memberOf.has(u.id)) u.types = ['individual', 'component_robot'];
    else if (u.role === 'support') u.types = ['support_mecha'];
    else u.types = ['individual'];
  }
}

for (const s of SERIES) writeFileSync(`data/series/${s}.json`, `${JSON.stringify(docs[s], null, 2)}\n`);
upsertSources([...newSources].map((t) => namuSource(t)));

// ───────────────── 영상: 시작 시각 + 새 로봇 연결 ─────────────────
const V = JSON.parse(readFileSync('data/videos.json', 'utf8'));
let starts = 0;
for (const v of V.videos) {
  const m = v.kind === 'anime' && !Number.isFinite(v.start) && /설명란 기준 (\d+):(\d\d)부터/.exec(v.note?.ko || '');
  if (m) {
    const sec = +m[1] * 60 + +m[2];
    if (sec > 0) { v.start = sec; v.startBasis = 'description'; starts++; }
  }
}
const base = (id) => V.videos.find((v) => v.id === id);
const link = (id, series, unit, ts) => {
  if (V.videos.some((v) => v.id === id && v.target?.unit === unit)) return;
  const b = base(id);
  // 2026-12-02 KBS·MBC판 교체로 빠진 영상(removed 에 기록)은 다시 넣지 않습니다.
  if (!b || (V.removed || []).some((r) => r.id === id && r.unit === unit)) return;
  const [mm, ss] = (ts || '0:00').split(':').map(Number);
  const sec = mm * 60 + ss;
  const note = b.channel === 'GD-GX' ? '원작 Blu-ray 장면을 기체별로 모은 영상(화질 개선 편집, 기술명 한국어 자막). 설명란에 원작과 국내 방영판(VHS·KBS·SBS·MBC 등)이 함께 적혀 있어 국내판 음성 구간이 섞여 있을 수 있습니다.' : '원작 일본어판 본편에서 변형·합체·필살기 장면을 모은 영상.';
  V.videos.push({
    id, series, target: { type: 'unit', unit }, kind: 'anime', lang: 'ja', title: b.title, channel: b.channel, rights: 'unofficial', verifiedAt: DATE,
    note: { ko: note + (ts ? ` 설명란 기준 ${ts}부터 이 로봇 장면.` : '') }, available: 'ok', availableCheckedAt: DATE, seconds: b.seconds,
    ...(sec > 0 ? { start: sec, startBasis: 'description' } : {})
  });
  log.push(`영상 연결 ${unit} ← ${id}${ts ? ` (${ts})` : ''}`);
};
link('T3jH3xKloko', 'j-decker', 'gunmax-armor');
link('af9W-aFJXQw', 'j-decker', 'gunmax-armor', '4:08');
link('DUxvF8eA9vM', 'might-gaine', 'great-might-gaine-perfect', '3:03');
link('ng4bdZVuFCI', 'fighbird', 'thunder-jet', '0:00');
writeFileSync('data/videos.json', `${JSON.stringify(V, null, 2)}\n`);
console.log(log.join('\n'));
console.log(`영상 시작 시각 적용 ${starts}건`);
