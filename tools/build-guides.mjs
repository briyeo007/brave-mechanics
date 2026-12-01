// 합체 구성 해설 가이드 생성기
// 사용법: node tools/build-guides.mjs
// 공통 인체형 부위 템플릿(REGIONS)에 각 구성 기체의 담당 부위를 배정해 data/guides/*.json 을 만듭니다.
// 담당 부위는 반드시 출처가 있는 정보만 배정하세요. 확인되지 않은 부위는 unknown 파트(점선·회색)로 둡니다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 정면 개념도 템플릿 (viewBox 0 0 800 600)
const REGIONS = {
  back: [312, 100, 176, 124],
  head: [372, 54, 56, 52],
  chest: [326, 112, 148, 104],
  chestOrn: [374, 140, 52, 40],
  shoulderL: [258, 104, 70, 42],
  shoulderR: [472, 104, 70, 42],
  armL: [270, 150, 48, 130],
  armR: [482, 150, 48, 130],
  waist: [338, 220, 124, 52],
  thighL: [342, 276, 54, 78],
  thighR: [404, 276, 54, 78],
  legL: [336, 358, 62, 170],
  legR: [402, 358, 62, 170],
  // 세부 부위 (큰 부위 위에 겹쳐 그림)
  crest: [378, 36, 44, 20],
  wingL: [196, 84, 66, 130],
  wingR: [538, 84, 66, 130],
  forearmL: [270, 214, 48, 66],
  forearmR: [482, 214, 48, 66],
  skirt: [366, 236, 68, 40],
  footL: [326, 520, 82, 32],
  footR: [392, 520, 82, 32]
};
const DRAW_ORDER = Object.keys(REGIONS);

const bbox = (regions) => {
  const xs = regions.flatMap((r) => [REGIONS[r][0], REGIONS[r][0] + REGIONS[r][2]]);
  const ys = regions.flatMap((r) => [REGIONS[r][1], REGIONS[r][1] + REGIONS[r][3]]);
  return { x1: Math.min(...xs), y1: Math.min(...ys), x2: Math.max(...xs), y2: Math.max(...ys) };
};
const center = (regions) => {
  const b = bbox(regions);
  return [(b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2];
};

function buildGuide(spec) {
  const parts = spec.parts
    .slice()
    .sort((a, b) => Math.min(...a.regions.map((r) => DRAW_ORDER.indexOf(r))) - Math.min(...b.regions.map((r) => DRAW_ORDER.indexOf(r))))
    .map((p) => {
      const big = p.regions.reduce((m, r) => (REGIONS[r][2] * REGIONS[r][3] > REGIONS[m][2] * REGIONS[m][3] ? r : m), p.regions[0]);
      const [x, y, w, h] = REGIONS[big];
      return {
        code: p.code,
        unit: p.unit || undefined,
        label: { ko: p.label },
        color: p.color,
        dashed: p.dashed || undefined,
        shapes: p.regions.map((r) => {
          const [rx, ry, rw, rh] = REGIONS[r];
          return { t: 'rect', x: rx, y: ry, w: rw, h: rh, rx: 6 };
        }),
        text: p.text === false ? undefined : { x: x + w / 2, y: y + h / 2, value: { ko: p.text || p.short || p.label } }
      };
    });

  const apartState = (codes) =>
    Object.fromEntries(
      spec.parts
        .filter((p) => codes.includes(p.code) && p.apart)
        .map((p) => [p.code, { x: p.apart[0], y: p.apart[1], s: p.apart[2] ?? 0.85, ...(p.dashed ? { o: 0.35 } : {}) }])
    );

  const steps = [];
  const all = spec.parts.map((p) => p.code);
  steps.push({
    title: { ko: '구성 기체' },
    body: { ko: spec.intro },
    highlight: [],
    state: apartState(all),
    movements: []
  });

  let attached = [];
  for (const st of spec.sequence) {
    if (st.type === 'note') {
      steps.push({
        title: { ko: st.title },
        body: { ko: st.body },
        highlight: st.highlight || [],
        state: apartState(all.filter((c) => !attached.includes(c))),
        callouts: st.callouts,
        movements: []
      });
      continue;
    }
    const p = spec.parts.find((x) => x.code === st.part);
    attached = [...attached, p.code];
    const [tx, ty] = center(p.regions);
    const fx = tx + p.apart[0];
    const fy = ty + p.apart[1];
    steps.push({
      title: { ko: st.title },
      body: { ko: st.body },
      highlight: [p.code],
      state: apartState(all.filter((c) => !attached.includes(c))),
      arrows: [{ from: [Math.round(fx), Math.round(fy)], to: [Math.round(tx + (fx > tx ? 40 : fx < tx ? -40 : 0)), Math.round(ty)], curve: fx > tx ? -0.2 : 0.2, label: { ko: st.slot } }],
      movements: [{ part: p.code, kind: 'attach', destination: { ko: st.slot } }]
    });
  }

  steps.push({
    title: { ko: spec.finalTitle },
    body: { ko: spec.finalBody },
    highlight: all,
    state: {},
    callouts: spec.finalCallouts,
    movements: []
  });

  return {
    id: spec.id,
    series: spec.series,
    kind: 'combine',
    subject: spec.subject,
    title: { ko: spec.title },
    summary: { ko: spec.summary },
    orderVerified: false,
    reference: 'anime',
    referenceNote: {"ko":"애니메이션 설정 기준: 나무위키·위키백과의 작중(애니메이션) 서술에서 부위 배정을 가져왔고, 완구의 변형 방식은 쓰지 않았습니다. 애니메이션 장면과 프레임 단위로 대조하지는 않았으며, 순서가 확인되지 않은 단계는 「순서 미확인」으로 표시합니다."},
    notice: {
      ko: '이 가이드는 실제 합체 순서가 아니라 구성 부위별 설명 순서입니다. 도식은 실제 기체 형상이 아닌 정면 개념도이며, 색상은 각 기체가 담당하는 부위를 나타냅니다. 관절의 접힘·회전 방향과 부품 수납 위치는 출처가 확인되지 않아 표시하지 않았습니다.'
    },
    separation: spec.separation || { available: false },
    basis: 'secondary',
    verification: 'checking',
    sources: spec.sources,
    viewBox: '0 0 800 600',
    parts,
    steps
  };
}

const SPECS = [
  {
    id: 'da-garn-x-structure',
    series: 'dagarn',
    subject: 'da-garn-x',
    title: '다간 X 지구합체 구조',
    summary: '다간, 어스 파이터, 어스라이너가 다간 X의 어느 부위를 담당하는지 색상으로 구분한 구조도입니다.',
    intro: '다간 X는 다간, 어스 파이터, 어스라이너 3기가 지구합체한 형태입니다. 서포트 메카인 어스 파이터와 어스라이너는 단독으로 행동할 수 없습니다.',
    parts: [
      { code: 'fighter', unit: 'earth-fighter', label: '어스 파이터 · 상반신', short: '어스 파이터', color: '#4fd1ff', regions: ['chest', 'armL', 'armR'], apart: [-215, -30] },
      { code: 'head', label: '머리 · 담당 기체 확인 중', short: '?', color: '#8a9bb8', dashed: true, regions: ['head'], apart: [0, 0, 1] },
      { code: 'dagarn', unit: 'da-garn', label: '다간 · 복부', short: '다간', color: '#ff5ca8', regions: ['waist'], apart: [-245, 250] },
      { code: 'liner', unit: 'earth-liner', label: '어스라이너 · 하반신', short: '어스라이너', color: '#f6b73c', regions: ['thighL', 'thighR', 'legL', 'legR'], apart: [215, 20] }
    ],
    sequence: [
      { part: 'liner', slot: '하반신', title: '어스라이너 → 하반신', body: '300계 신칸센을 바탕으로 한 어스라이너가 하반신을 이룹니다.' },
      { part: 'dagarn', slot: '복부', title: '다간 → 복부', body: '다간 본체가 복부를 이룹니다(한국어판 위키). 영어판 위키는 몸통(torso)으로 기술합니다. 다간이 어떤 모습으로 수납되는지는 미등록입니다.' },
      { part: 'fighter', slot: '상반신', title: '어스 파이터 → 상반신', body: '지구방위기구군의 시제 전투기였던 어스 파이터가 상반신을 이룹니다. 팔의 전개 방식은 미등록입니다.' },
      { type: 'note', title: '머리 부분', body: '머리가 어느 기체의 부품인지는 아직 확인하지 못해 회색 점선으로 표시했습니다.', highlight: ['head'], callouts: [{ at: [428, 80], to: [560, 60], text: { ko: '머리 담당 기체 확인 중' } }] }
    ],
    finalTitle: '다간 X',
    finalBody: '지구합체 완료. 전고 22.5m, 중량 66.3t. 중량은 다간(13.5t), 어스 파이터(19.2t), 어스라이너(33.6t)의 합과 같습니다.',
    finalCallouts: [{ at: [474, 140], to: [560, 120], text: { ko: '전고 22.5m · 중량 66.3t' } }],
    sources: [
      { id: 'wp-ko-dagarn', locator: '다간 X (상반신·하반신·복부)' },
      { id: 'wp-ja-dagarn', locator: 'アースファイター · アースライナー · ダ・ガーンX' },
      { id: 'wp-en-dagarn', locator: 'Da-Garn · Earth Fighter · Earth Liner' }
    ]
  },
  {
    id: 'great-da-garn-gx-structure',
    series: 'dagarn',
    subject: 'great-da-garn-gx',
    title: '그레이트 다간 GX 전설합체 구조',
    summary: '다간 X와 상·하로 분리된 가온이 그레이트 다간 GX의 어느 부위가 되는지 색상으로 구분한 구조도입니다.',
    intro: '그레이트 다간 GX는 다간 X와 태고의 용자 가온이 전설합체한 최강의 형태입니다.',
    parts: [
      { code: 'gaUpper', unit: 'ga-orn', label: '가온 상반신 · 등·어깨·가슴', short: '가온 상반신', color: '#f6b73c', regions: ['back', 'shoulderL', 'shoulderR', 'chest'], text: false, apart: [235, -20] },
      { code: 'dgx', unit: 'da-garn-x', label: '다간 X · 본체', short: '다간 X', color: '#4fd1ff', regions: ['armL', 'armR', 'waist', 'thighL', 'thighR'], text: '다간 X', apart: [0, 0, 1] },
      { code: 'gaHead', unit: 'ga-orn', label: '가온 머리 · 가슴 장식', short: '가온 머리', color: '#ff5d5d', regions: ['chestOrn'], text: '', apart: [250, 112, 1] },
      { code: 'gaLower', unit: 'ga-orn', label: '가온 하반신 · 다리', short: '가온 하반신', color: '#ff8a3d', regions: ['legL', 'legR'], apart: [235, 40] },
      { code: 'newHead', label: '새 머리 · 출처 확인 중', short: '?', color: '#8a9bb8', dashed: true, regions: ['head'], apart: [0, 0, 1] }
    ],
    sequence: [
      { type: 'note', title: '가온 분리', body: '가온이 상반신과 하반신으로 나뉩니다.', highlight: ['gaUpper', 'gaLower', 'gaHead'] },
      { part: 'gaLower', slot: '다리', title: '가온 하반신 → 다리', body: '가온의 하반신이 다리가 되어 다간 X의 하반신을 강화합니다.' },
      { part: 'gaUpper', slot: '등·어깨·가슴', title: '가온 상반신 → 등·어깨·가슴', body: '가온의 상반신이 등, 어깨, 가슴을 이룹니다.' },
      { part: 'gaHead', slot: '가슴 장식', title: '가온 머리 → 가슴 장식', body: '가온의 머리는 가슴 장식이 됩니다. 필살기 그레이트 블래스터는 가슴에 위치한 가온의 입에서 화염을 뿜습니다.' },
      { type: 'note', title: '머리 교체', body: '다간 X의 머리는 새 머리로 교체된다고 기술되어 있습니다. 새 머리가 어디서 나오는지는 확인 중이라 회색 점선으로 표시했습니다.', highlight: ['newHead'], callouts: [{ at: [428, 80], to: [560, 60], text: { ko: '새 머리 · 출처 확인 중' } }] }
    ],
    finalTitle: '그레이트 다간 GX',
    finalBody: '전설합체 완료. 왼쪽 허리의 다간 블레이드, G 캐논과 G 발칸을 연결한 필살기 GX 버스터를 사용합니다. 제원은 미등록입니다.',
    finalCallouts: [{ at: [426, 160], to: [570, 200], text: { ko: '가온 머리 = 가슴 장식' } }],
    sources: [
      { id: 'wp-ko-dagarn', locator: '그레이트 다간 GX' },
      { id: 'wp-en-dagarn', locator: 'Great Da-Garn GX' }
    ]
  },
  {
    id: 'sky-saber-structure',
    series: 'dagarn',
    subject: 'sky-saber',
    title: '스카이 세이버 3체 합체 구조',
    summary: '제트 세이버, 점보 세이버, 셔틀 세이버가 스카이 세이버의 어느 부위를 담당하는지 색상으로 구분한 구조도입니다.',
    intro: '스카이 세이버는 세이버즈의 제트 세이버(F-14), 점보 세이버(보잉 747), 셔틀 세이버(우주왕복선)가 합체한 로봇입니다.',
    parts: [
      { code: 'jet', unit: 'jet-saber', label: '제트 세이버 · 머리·가슴·어깨·팔', short: '제트 세이버', color: '#4f8dff', regions: ['head', 'shoulderL', 'shoulderR', 'chest', 'armL', 'armR'], apart: [-215, -20] },
      { code: 'jumbo', unit: 'jumbo-saber', label: '점보 세이버 · 몸통·허벅지', short: '점보 세이버', color: '#d7e3f4', regions: ['waist', 'thighL', 'thighR'], apart: [230, -20] },
      { code: 'shuttle', unit: 'shuttle-saber', label: '셔틀 세이버 · 다리', short: '셔틀 세이버', color: '#ff8a3d', regions: ['legL', 'legR'], apart: [205, 40] }
    ],
    sequence: [
      { part: 'shuttle', slot: '다리', title: '셔틀 세이버 → 다리', body: '우주왕복선에서 변신하는 셔틀 세이버가 다리를 이룹니다.' },
      { part: 'jumbo', slot: '몸통·허벅지', title: '점보 세이버 → 몸통·허벅지', body: '세이버즈의 리더 점보 세이버가 몸통과 허벅지를 이룹니다.' },
      { part: 'jet', slot: '머리·가슴·어깨·팔', title: '제트 세이버 → 머리·가슴·어깨·팔', body: '제트 세이버가 머리, 가슴, 어깨, 팔을 이루고 합체 후의 인격을 담당합니다(한국어판 위키). 영어판 위키는 날개·상체·팔로 기술합니다.' }
    ],
    finalTitle: '스카이 세이버',
    finalBody: '3체 합체 완료. 호크 세이버가 더해지면 4체 합체 페가서스 세이버가 됩니다. 제원은 미등록입니다.',
    finalCallouts: [],
    sources: [
      { id: 'wp-ko-dagarn', locator: '스카이 세이버 · 세이버즈' },
      { id: 'wp-en-dagarn', locator: 'Sky Saber' }
    ]
  },
  {
    id: 'land-bison-structure',
    series: 'dagarn',
    subject: 'land-bison',
    title: '랜드 바이슨 4체 합체 구조',
    summary: '랜더즈 4기가 랜드 바이슨의 어느 부위를 담당하는지 색상으로 구분한 구조도입니다.',
    intro: '랜드 바이슨은 랜더즈의 빅 랜더(트레일러), 드릴 랜더(드릴 굴착차), 마하 랜더(F1 레이싱카), 터보 랜더(스포츠카)가 합체한 지상전용 로봇입니다.',
    parts: [
      { code: 'turbo', unit: 'turbo-lander', label: '터보 랜더 · 머리·가슴', short: '터보 랜더', color: '#ff5d5d', regions: ['head', 'chest'], apart: [-225, -10] },
      { code: 'drill', unit: 'drill-lander', label: '드릴 랜더 · 팔', short: '드릴', color: '#9be15d', regions: ['armL', 'armR'], text: '', apart: [245, -40] },
      { code: 'mach', unit: 'mach-lander', label: '마하 랜더 · 허리', short: '마하 랜더', color: '#ffd23f', regions: ['waist'], apart: [-240, 235] },
      { code: 'big', unit: 'big-lander', label: '빅 랜더 · 다리', short: '빅 랜더', color: '#4f8dff', regions: ['thighL', 'thighR', 'legL', 'legR'], apart: [230, 50] }
    ],
    sequence: [
      { part: 'big', slot: '다리', title: '빅 랜더 → 다리', body: '랜더즈의 리더이자 대형 트레일러인 빅 랜더가 다리를 이룹니다.' },
      { part: 'mach', slot: '허리', title: '마하 랜더 → 허리', body: 'F1 레이싱카 마하 랜더가 허리를 이룹니다(영어판 위키: 하체).' },
      { part: 'turbo', slot: '머리·가슴', title: '터보 랜더 → 머리·가슴', body: '스포츠카 터보 랜더가 머리와 가슴을 이룹니다(영어판 위키: 상체).' },
      { part: 'drill', slot: '팔', title: '드릴 랜더 → 팔', body: '드릴 굴착차 드릴 랜더가 팔을 이룹니다(영어판 위키: 팔과 어깨). 하나의 차량이 양팔로 나뉘는 과정은 미등록입니다.' }
    ],
    finalTitle: '랜드 바이슨',
    finalBody: '4체 합체 완료. 랜드 캐넌과 바이슨 실드를 무장으로 사용합니다. 제원은 미등록입니다.',
    finalCallouts: [],
    sources: [
      { id: 'wp-ko-dagarn', locator: '랜드 바이슨 · 랜더즈' },
      { id: 'wp-en-dagarn', locator: 'Land Bison' }
    ]
  }
];

// 작품별 스펙 파일(tools/guide-specs/*.mjs, export default [...])을 합칩니다.
const specDir = path.join(ROOT, 'tools', 'guide-specs');
if (fs.existsSync(specDir)) {
  for (const file of fs.readdirSync(specDir).filter((x) => x.endsWith('.mjs')).sort()) {
    const mod = await import('./guide-specs/' + file);
    SPECS.push(...mod.default);
  }
}
const only = process.argv[2];
for (const spec of SPECS.filter((x) => !only || x.series === only)) {
  const out = path.join(ROOT, 'data', 'guides', `${spec.id}.json`);
  fs.writeFileSync(out, JSON.stringify(buildGuide(spec), null, 2) + '\n');
  console.log('wrote', path.relative(ROOT, out));
}
