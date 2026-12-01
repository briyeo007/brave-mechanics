// 용자 엑스카이저 합체 구조 가이드 (근거: 나무위키 「레이커 브라더스」·「맥스팀」·「우주해적 가이스터」)
import { namuSource } from '../patches/namu-lib.mjs';
const S = (t, locator) => ({ id: namuSource(t).id, locator });

export default [
  {
    id: 'ultra-raker-structure', series: 'exkaiser', subject: 'ultra-raker',
    title: '울트라 레이커 좌우합체 구조',
    summary: '블루 레이커와 그린 레이커가 울트라 레이커의 좌우 반신이 되는 구조도입니다.',
    intro: '울트라 레이커는 신칸센에 융합한 쌍둥이 블루 레이커와 그린 레이커가 좌우로 합체한 형태입니다. 용신로보 구조의 원조입니다.',
    parts: [
      { code: 'blue', unit: 'blue-raker', label: '블루 레이커 · 좌반신 (머리는 「형」 쪽 — 블루로 추정)', short: '블루', color: '#4fd1ff', regions: ['head', 'shoulderL', 'armL', 'thighL', 'legL'], apart: [-230, 0] },
      { code: 'green', unit: 'green-raker', label: '그린 레이커 · 우반신 (가슴판은 「동생」 쪽 — 추정)', short: '그린', color: '#9be15d', regions: ['chestOrn', 'shoulderR', 'armR', 'thighR', 'legR'], apart: [230, 0] },
      { code: 'c', label: '몸통 중앙 · 구성 확인 중', short: '?', color: '#8a9bb8', dashed: true, regions: ['chest', 'waist'], apart: [0, 0, 1] }
    ],
    sequence: [
      { part: 'blue', slot: '좌반신', title: '블루 레이커 → 좌반신', body: '블루 레이커가 좌반신이 됩니다. 출처는 「형이 머리, 동생이 가슴판」이라고만 적고 있어, 머리 담당을 블루로 둔 것은 인격 담당(블루)에 근거한 추정입니다.' },
      { part: 'green', slot: '우반신', title: '그린 레이커 → 우반신', body: '그린 레이커가 우반신이 됩니다. 가슴판 담당은 추정입니다.' },
      { type: 'note', title: '몸통 중앙', body: '몸통 중앙이 좌우로 어떻게 나뉘는지는 개념도로만 나타냈습니다.', highlight: ['c'] }
    ],
    finalTitle: '울트라 레이커', finalBody: '전고 21.3m, 중량 70.6t. 각자의 파츠가 하나도 남지 않는 좌우 대칭 합체입니다.',
    sources: [S('레이커 브라더스', '합체 형태 › 울트라 레이커')]
  },
  {
    id: 'god-max-structure', series: 'exkaiser', subject: 'god-max',
    title: '갓 맥스 3체합체 구조',
    summary: '맥스팀 3인이 갓 맥스의 어디가 되는지 색으로 나눈 구조도입니다.',
    intro: '갓 맥스는 스카이 맥스·대시 맥스·드릴 맥스가 3체합체한 형태로, 용자 시리즈 3인 합체 용자의 원조입니다.',
    parts: [
      { code: 'sky', unit: 'sky-max', label: '스카이 맥스 · 머리·가슴·팔', short: '스카이 맥스', color: '#4fd1ff', regions: ['head', 'chest', 'shoulderL', 'shoulderR', 'armL', 'armR'], apart: [0, -200] },
      { code: 'dash', unit: 'dash-max', label: '대시 맥스 · 허리', short: '대시 맥스', color: '#ff5d5d', regions: ['waist'], apart: [-250, 150] },
      { code: 'drill', unit: 'drill-max', label: '드릴 맥스 · 다리', short: '드릴 맥스', color: '#f6b73c', regions: ['thighL', 'thighR', 'legL', 'legR'], apart: [0, 60, 0.9] }
    ],
    sequence: [
      { part: 'drill', slot: '다리', title: '드릴 맥스 → 다리', body: '드릴 전차 드릴 맥스가 다리가 됩니다.' },
      { part: 'dash', slot: '허리', title: '대시 맥스 → 허리', body: '경주용 자동차 대시 맥스가 허리가 됩니다.' },
      { part: 'sky', slot: '머리·가슴·팔', title: '스카이 맥스 → 머리·가슴·팔', body: '전투기 스카이 맥스가 머리·가슴·팔을 맡습니다. 합체 전 머리에 투구만 씌워 그대로 씁니다.' }
    ],
    finalTitle: '갓 맥스', finalBody: '합체 때 셋이 손을 모으고 삼각 포메이션 안에 카이저스 심볼이 뜹니다. 인격은 스카이 맥스입니다.',
    sources: [S('맥스팀', '합체형태 › 갓 맥스')]
  },
  {
    id: 'mad-geister-structure', series: 'exkaiser', subject: 'mad-geister',
    title: '매드 가이스터 합체 구조',
    summary: '가이스터 4장이 매드 가이스터의 어디가 되는지 색으로 나눈 구조도입니다.',
    intro: '매드 가이스터는 32화에서 가이스터 4장이 에너지 박스를 붙이고 합체한 형태입니다.',
    parts: [
      { code: 'ptera', unit: 'ptera-geist', label: '프테라 가이스트 · 머리·몸통·머리 옆 날개', short: '프테라', color: '#a78bfa', regions: ['head', 'chest', 'waist', 'wingL', 'wingR'], apart: [0, -200] },
      { code: 'armor', unit: 'armor-geist', label: '아머 가이스트 · 오른팔', short: '아머', color: '#f6b73c', regions: ['shoulderR', 'armR'], apart: [230, 0] },
      { code: 'horn', unit: 'horn-geist', label: '혼 가이스트 · 왼팔', short: '혼', color: '#ff5d5d', regions: ['shoulderL', 'armL'], apart: [-230, 0] },
      { code: 'thunder', unit: 'thunder-geist', label: '썬더 가이스트 · 다리', short: '썬더', color: '#4fd1ff', regions: ['thighL', 'thighR', 'legL', 'legR'], apart: [0, 60, 0.9] }
    ],
    sequence: [
      { part: 'thunder', slot: '다리', title: '썬더 가이스트 → 다리', body: '해장 썬더 가이스트가 다리가 됩니다.' },
      { part: 'ptera', slot: '머리·몸통', title: '프테라 가이스트 → 머리·몸통', body: '공장 프테라 가이스트가 머리·몸통·머리 옆 날개가 됩니다.' },
      { part: 'armor', slot: '오른팔', title: '아머 가이스트 → 오른팔', body: '지장 아머 가이스트가 오른팔이 됩니다.' },
      { part: 'horn', slot: '왼팔', title: '혼 가이스트 → 왼팔', body: '육장 혼 가이스트가 왼팔이 됩니다.' }
    ],
    finalTitle: '매드 가이스터', finalBody: '설정상 킹 엑스카이저·드래곤 카이저보다 강하지만, 4장의 의사가 통일되지 않아 작중 한 번만 나왔습니다.',
    sources: [S('우주해적 가이스터', '합체 형태')]
  }
];
