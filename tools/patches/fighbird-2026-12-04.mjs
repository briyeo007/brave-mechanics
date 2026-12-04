// 태양의 용자 파이버드(지구용사 선가드) 보완 (2026-12-04, 사용자 요청)
// 1) 바론팀(에이스·드릴·로드·아쿠아·스카이 바론)과 합체 형태(썬더 제트·썬더 바론)를 아군으로(사용자 결정: 처음부터 아군).
//    위키백과 일본어판 「宇宙警備隊 › バロンチーム」: 「天野博士の建造した特殊作業メカから成るチーム」.
// 2) 드라이어스에 「드라이어스 제트」 형태 추가(위키백과 한국어판 「드라이어스 일당」: 드라이어스가 변형하는 거대 전투기).
// 3) 등장인물 3명 추가(사용자 지정: 유미사·허탕만·김미라 기자, KBS 더빙판 이름 기준).
// 다른 작품·기존 인물은 바꾸지 않습니다. 여러 번 실행해도 결과가 같습니다.
// 실행: node tools/patches/fighbird-2026-12-04.mjs
import fs from 'node:fs';

const FILE = 'data/series/fighbird.json';
const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const U = (id) => d.units.find((u) => u.id === id);
const ko = (s) => ({ ko: s });

// 1) 바론팀 아군
const BARON = ['ace-baron', 'drill-baron', 'road-baron', 'aqua-baron', 'sky-baron', 'thunder-jet', 'thunder-baron'];
let sideFixed = 0;
for (const id of BARON) {
  const u = U(id);
  if (!u) throw new Error(`없는 로봇: ${id}`);
  if (u.side !== 'ally') { u.side = 'ally'; sideFixed++; }
  if (!(u.sources || []).some((s) => s.id === 'wp-ja-fighbird' && /バロンチーム/.test(s.locator))) {
    (u.sources ||= []).push({ id: 'wp-ja-fighbird', locator: '登場メカ › 宇宙警備隊 › バロンチーム' });
  }
}

// 2) 드라이어스 제트
const drias = U('drias');
if (!drias.forms.some((f) => f.id === 'jet')) {
  drias.forms.push({
    id: 'jet',
    kind: 'jet',
    name: ko('드라이어스 제트'),
    desc: ko('드라이어스가 변형하는 거대 전투기 형태입니다.'),
    specs: [
      { key: 'length', label: ko('전장'), value: 36.5, uom: 'm', basis: 'secondary', verification: 'checking' },
      { key: 'flight', label: ko('비행 속도'), value: 'M12', uom: '', basis: 'secondary', verification: 'checking' }
    ],
    basis: 'secondary',
    verification: 'checking',
    sources: [{ id: 'wp-ko-fighbird', locator: '드라이어스 일당 › 드라이어스 제트' }]
  });
}

// 3) 등장인물
const NEW_CHARS = [
  {
    id: 'yoshiko-kunieda',
    name: { ko: '쿠니에다 요시코', ja: '国枝美子', en: 'Yoshiko Kunieda' },
    side: 'ally',
    role: 'other',
    dubNames: { kbs: ko('유미사') },
    voice: '勝生真沙子',
    voiceKo: { kbs: '이연희' },
    related: ['fighbird'],
    desc: ko('병원에서 일하는 스물세 살의 젊은 여의사로, 의대를 월반으로 졸업한 수재입니다. 다친 한불새의 피를 검사하다 그의 정체를 의심하게 되고, 이후 나천재 박사의 집에서 함께 지내게 되는 이 작품의 히로인입니다.'),
    verification: 'checking',
    sources: [
      { id: 'wp-ja-fighbird', locator: '登場人物 › 国枝美子' },
      { id: 'wp-ko-fighbird', locator: '등장인물 · 한국어판 › 더빙판 성우진' }
    ]
  },
  {
    id: 'satsuda',
    name: { ko: '사츠다 형사', ja: '佐津田', en: 'Detective Satsuda' },
    side: 'ally',
    role: 'other',
    dubNames: { kbs: ko('허탕만') },
    voice: '笹岡繁蔵',
    voiceKo: { kbs: '강구한' },
    related: ['guard-star'],
    desc: ko('서른다섯 살의 독신 형사로 유도 3단입니다. 엉뚱한 수사와 착각으로 헛다리를 짚는 허술한 면이 있어 나천재 박사를 사건 범인으로 의심하기도 합니다. 국내판에서는 「허형사」로도 불리며, 가드 스타의 비클이 그의 경찰차입니다.'),
    verification: 'checking',
    sources: [
      { id: 'wp-ja-fighbird', locator: '登場人物 › 佐津田' },
      { id: 'wp-ko-fighbird', locator: '등장인물 · 가드스타 · 한국어판 › 더빙판 성우진' }
    ]
  },
  {
    id: 'momoko-yamazaki',
    name: { ko: '야마자키 모모코', ja: '山咲モモコ', en: 'Momoko Yamazaki' },
    side: 'ally',
    role: 'other',
    dubNames: { kbs: ko('김미라') },
    voice: '神代知衣',
    voiceKo: { kbs: '배정미' },
    desc: ko('동서TV의 스물네 살 리포터로, 사건 현장을 쫓아다니며 극의 웃음을 담당합니다. 국내판에서는 「김미라 기자」로 불립니다.'),
    verification: 'checking',
    sources: [
      { id: 'wp-ja-fighbird', locator: '登場人物 › 山咲モモコ' },
      { id: 'wp-ko-fighbird', locator: '등장인물 · 한국어판 › 더빙판 성우진' }
    ]
  }
];
let added = 0;
for (const c of NEW_CHARS) {
  if (d.characters.some((x) => x.id === c.id)) continue;
  // 주인공 측 인물 다음(악당 앞)에 넣습니다.
  const firstEnemy = d.characters.findIndex((x) => x.side === 'enemy');
  d.characters.splice(firstEnemy < 0 ? d.characters.length : firstEnemy, 0, c);
  added++;
}

fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + '\n');
console.log(`바론팀 아군 ${sideFixed}기 · 드라이어스 제트 형태 · 인물 추가 ${added}명`);
