// 다간 순찰차 → 로봇 변형 구조 가이드 생성
// 근거: 나무위키 「다간」 특징 문단 — "차의 앞부분(운전석과 트렁크 공간)이 뒤로 펼쳐져 다리가 되고,
//        뒷부분(엔진룸)이 둘로 갈라져서 어깨가 되며, 차의 옆부분이 팔이 되는 구조"
// 단계 순서·관절 각도·머리 전개 방식은 출처에 없으므로 orderVerified:false, 머리·가슴은 점선(미확인)으로 둡니다.
import fs from 'node:fs';
import { namuSource } from './namu-lib.mjs';

const src = namuSource('다간');
const ko = (s) => ({ ko: s });
const rect = (x, y, w, h, rx = 6) => ({ t: 'rect', x, y, w, h, rx });

// 로봇 형태(기본 위치) 좌표
const P = {
  head: { label: '머리 (전개 방식 미확인)', color: '#6b7a96', dashed: true, box: [370, 92, 60, 56] },
  chest: { label: '가슴·동체 (차체 대응 미확인)', color: '#6b7a96', dashed: true, box: [340, 152, 120, 128] },
  shoulderL: { label: '왼쪽 어깨 ← 엔진룸 절반', color: '#ff5d5d', box: [266, 150, 72, 56] },
  shoulderR: { label: '오른쪽 어깨 ← 엔진룸 절반', color: '#ff5d5d', box: [462, 150, 72, 56] },
  armL: { label: '왼팔 ← 차 옆면', color: '#4fd1ff', box: [280, 210, 46, 140] },
  armR: { label: '오른팔 ← 차 옆면', color: '#4fd1ff', box: [474, 210, 46, 140] },
  legL: { label: '왼다리 ← 앞부분(운전석·트렁크)', color: '#f6b73c', box: [346, 284, 50, 212] },
  legR: { label: '오른다리 ← 앞부분(운전석·트렁크)', color: '#f6b73c', box: [404, 284, 50, 212] }
};
const center = (k) => { const [x, y, w, h] = P[k].box; return [x + w / 2, y + h / 2]; };
// 비클 형태(측면 개념도)에서 각 부위의 중심 좌표와 회전
const V = {
  head: { at: center('head'), r: 0, o: 0 },
  chest: { at: [420, 330], r: 90, s: 0.85 },
  shoulderL: { at: [575, 318], r: 0 },
  shoulderR: { at: [575, 372], r: 0 },
  armL: { at: [330, 410], r: 90 },
  armR: { at: [520, 410], r: 90 },
  legL: { at: [245, 320], r: 90 },
  legR: { at: [245, 372], r: 90 }
};
const vehicleState = (k) => {
  const [cx, cy] = center(k);
  const v = V[k];
  const st = { x: Math.round(v.at[0] - cx), y: Math.round(v.at[1] - cy) };
  if (v.r) st.r = v.r;
  if (v.s) st.s = v.s;
  if (v.o != null) st.o = v.o;
  return st;
};
const stateWith = (robotParts, extra = {}) => {
  const st = {};
  for (const k of Object.keys(P)) if (!robotParts.includes(k)) st[k] = vehicleState(k);
  return { ...st, ...extra };
};

const parts = Object.entries(P).map(([code, p]) => ({
  code,
  label: ko(p.label),
  color: p.color,
  ...(p.dashed ? { dashed: true } : {}),
  shapes: [rect(...p.box)]
}));

const steps = [
  {
    title: ko('비클 형태 · 순찰차'),
    body: ko('람보르기니 디아블로형 순찰차를 옆에서 본 개념도입니다. 노란색이 앞부분(운전석·트렁크), 빨간색이 뒷부분(엔진룸), 파란색이 옆면입니다.'),
    state: stateWith([]),
    callouts: [
      { at: [245, 345], to: [190, 250], text: '앞부분 → 다리' },
      { at: [575, 345], to: [640, 250], text: '엔진룸 → 어깨' },
      { at: [420, 410], to: [420, 470], text: '옆면 → 팔' }
    ]
  },
  {
    title: ko('앞부분이 뒤로 펼쳐져 다리로'),
    body: ko('차의 앞부분(운전석과 트렁크 공간)이 뒤로 펼쳐지며 두 다리가 됩니다. 접히는 축과 각도는 출처에 없어 개념적으로만 나타냈습니다.'),
    highlight: ['legL', 'legR'],
    state: stateWith(['legL', 'legR']),
    arrows: [{ from: [245, 300], to: [375, 470], curve: -80, label: '뒤로 펼침' }],
    movements: [
      { part: 'legL', kind: 'deploy', destination: ko('왼다리') },
      { part: 'legR', kind: 'deploy', destination: ko('오른다리') }
    ]
  },
  {
    title: ko('엔진룸이 둘로 갈라져 어깨로'),
    body: ko('차의 뒷부분(엔진룸)이 좌우 둘로 갈라져 양 어깨가 됩니다.'),
    highlight: ['shoulderL', 'shoulderR'],
    state: stateWith(['legL', 'legR', 'shoulderL', 'shoulderR']),
    arrows: [
      { from: [560, 315], to: [310, 175], curve: -60, label: '분할' },
      { from: [590, 370], to: [500, 180], curve: 40 }
    ],
    movements: [
      { part: 'shoulderL', kind: 'detach', destination: ko('왼쪽 어깨') },
      { part: 'shoulderR', kind: 'detach', destination: ko('오른쪽 어깨') }
    ]
  },
  {
    title: ko('차의 옆면이 팔로'),
    body: ko('차의 옆면이 양팔이 됩니다.'),
    highlight: ['armL', 'armR'],
    state: stateWith(['legL', 'legR', 'shoulderL', 'shoulderR', 'armL', 'armR']),
    arrows: [
      { from: [330, 400], to: [303, 300], curve: 30, label: '옆면 → 팔' },
      { from: [520, 400], to: [497, 300], curve: -30 }
    ],
    movements: [
      { part: 'armL', kind: 'deploy', destination: ko('왼팔') },
      { part: 'armR', kind: 'deploy', destination: ko('오른팔') }
    ]
  },
  {
    title: ko('로봇 형태'),
    body: ko('로봇 형태(전고 10.0m). 회색 점선 부분(머리, 가슴·동체)은 차체의 어느 부분에서 나오는지 출처로 확인되지 않았습니다. 가슴에는 세이지가 타는 공간이 있습니다.'),
    highlight: ['head', 'chest'],
    state: {},
    callouts: [
      { at: [400, 120], to: [520, 80], text: '머리: 전개 방식 미확인' },
      { at: [400, 215], to: [580, 250], text: '가슴: 탑승 공간' }
    ]
  }
];

const guide = {
  id: 'da-garn-transform',
  series: 'dagarn',
  kind: 'transform',
  subject: 'da-garn',
  title: ko('다간 변형 구조 (순찰차 → 로봇)'),
  summary: ko('차의 앞부분·엔진룸·옆면이 각각 다리·어깨·팔이 되는 다간의 변형 구조를 색으로 나눠 보여 줍니다.'),
  orderVerified: false,
    reference: 'anime',
    referenceNote: {"ko":"애니메이션 설정 기준: 나무위키·위키백과의 작중(애니메이션) 서술에서 부위 배정을 가져왔고, 완구의 변형 방식은 쓰지 않았습니다. 애니메이션 장면과 프레임 단위로 대조하지는 않았으며, 순서가 확인되지 않은 단계는 「순서 미확인」으로 표시합니다."},
  notice: ko('출처(나무위키)에는 부위 대응만 있고 단계 순서·관절 회전 방향·각도는 없습니다. 단계 순서는 이해를 돕기 위한 배열이며, 머리와 가슴은 미확인 부위(점선)입니다.'),
  basis: 'secondary',
  verification: 'checking',
  sources: [{ id: src.id, locator: '특징 (변형 프로세스)' }],
  viewBox: '0 0 800 600',
  parts,
  steps,
  separation: {
    available: false,
    note: ko('로봇 → 순찰차 역변형 과정은 출처가 없어 등록하지 않았습니다.')
  }
};

fs.writeFileSync('data/guides/da-garn-transform.json', JSON.stringify(guide, null, 2) + '\n');

// 작품·로봇에 연결
const f = 'data/series/dagarn.json';
const d = JSON.parse(fs.readFileSync(f, 'utf8'));
if (!d.guides.includes(guide.id)) d.guides.unshift(guide.id);
const u = d.units.find((x) => x.id === 'da-garn');
u.guides = [...new Set([guide.id, ...(u.guides || [])])];
fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
console.log('ok', steps.length, 'steps');
