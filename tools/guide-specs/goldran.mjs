// 황금용자 골드란 합체 구조 가이드 (근거: 나무위키 각 문서)
import { namuSource } from '../patches/namu-lib.mjs';
const S = (t, locator) => ({ id: namuSource(t).id, locator });
const UNK = (code, regions, label) => ({ code, label, short: '?', color: '#8a9bb8', dashed: true, regions, apart: [0, 0, 1] });

export default [
  {
    id: 'goldran-structure', series: 'goldran', subject: 'goldran',
    title: '골드란 황금합체 구조',
    summary: '드란과 골곤이 골드란의 어느 부위가 되는지 색으로 나눈 구조도입니다.',
    intro: '골드란은 드란이 황금룡 골곤을 불러 황금합체한 형태입니다.',
    parts: [
      { code: 'golgon', unit: 'golgon', label: '골곤 · 몸체 대부분', short: '골곤', color: '#f6b73c', regions: ['shoulderL', 'shoulderR', 'armL', 'armR', 'waist', 'thighL', 'thighR', 'legL', 'legR'], apart: [0, 40, 0.9] },
      { code: 'dran', unit: 'dran', label: '드란 · 가슴 (드란의 다리)', short: '드란', color: '#ff5d5d', regions: ['chest'], apart: [-240, -20] },
      UNK('unk', ['head'], '머리 · 담당 기체 확인 중')
    ],
    sequence: [
      { part: 'golgon', slot: '몸체', title: '골곤 → 몸체', body: '황금룡 골곤이 몸체 대부분을 이룹니다.' },
      { part: 'dran', slot: '가슴', title: '드란 → 가슴', body: '드란의 다리가 골드란의 가슴이 됩니다(전작 주인공 용자와 같은 방식).' },
      { type: 'note', title: '머리 부분', body: '머리가 어느 쪽 부품인지는 출처에서 확인하지 못해 회색 점선으로 두었습니다.', highlight: ['unk'] }
    ],
    finalTitle: '골드란', finalBody: '전고 20.0m, 중량 37.8t. 국내명 골드런.',
    sources: [S('드란', '특징'), S('골드란', '특징')]
  },
  {
    id: 'sky-goldran-structure', series: 'goldran', subject: 'sky-goldran',
    title: '스카이 골드란 대공합체 구조',
    summary: '소라카게가 골드란의 날개가 되는 구조도입니다.',
    intro: '스카이 골드란은 골드란에 소라카게가 날개로 합체한 형태입니다.',
    parts: [
      { code: 'goldran', unit: 'goldran', label: '골드란 · 본체', short: '골드란', color: '#f6b73c', regions: ['head', 'chest', 'shoulderL', 'shoulderR', 'armL', 'armR', 'waist', 'thighL', 'thighR', 'legL', 'legR'], apart: [0, 20, 0.9] },
      { code: 'sora', unit: 'sorakage', label: '소라카게 · 날개 (등)', short: '소라카게', color: '#4fd1ff', regions: ['wingL', 'wingR'], apart: [0, -200] }
    ],
    sequence: [
      { part: 'goldran', slot: '본체', title: '골드란 → 본체', body: '골드란이 본체입니다.' },
      { part: 'sora', slot: '날개', title: '소라카게 → 날개', body: '소라카게가 날개(백팩)로 변형해 등에 붙습니다. 합체 후에도 소라카게의 인격은 따로 남습니다.' }
    ],
    finalTitle: '스카이 골드란', finalBody: '전고 20.0m, 중량 48.3t, 비행 속도 M6.7.',
    sources: [S('스카이 골드란', '특징'), S('소라카게', '특징')]
  },
  {
    id: 'great-goldran-structure', series: 'goldran', subject: 'great-goldran',
    title: '그레이트 골드란 황금수합체 구조',
    summary: '레온 카이저가 분해되어 스카이 골드란의 어디에 붙는지 색으로 나눈 구조도입니다.',
    intro: '그레이트 골드란은 골드란·소라카게·레온 카이저 3대가 합체한 형태입니다. 레온 카이저는 레온과 카이저로 나뉩니다.',
    parts: [
      { code: 'sky', unit: 'sky-goldran', label: '스카이 골드란 · 본체', short: '스카이 골드란', color: '#f6b73c', regions: ['head', 'chest', 'shoulderL', 'shoulderR', 'armL', 'armR', 'waist', 'thighL', 'thighR', 'legL', 'legR', 'wingL', 'wingR'], text: false, apart: [0, 20, 0.9] },
      { code: 'leon', unit: 'leon', label: '레온 · 스커트', short: '레온', color: '#ff5d5d', regions: ['skirt'], apart: [-240, 120] },
      { code: 'kHead', unit: 'kaiser-gr', label: '카이저 머리 · 가슴 사자 머리', short: '카이저 머리', color: '#4fd1ff', regions: ['chestOrn'], apart: [240, -40] },
      { code: 'kLegs', unit: 'kaiser-gr', label: '카이저 하반신 · 확장된 발', short: '카이저 하반신', color: '#9be15d', regions: ['footL', 'footR'], apart: [240, 0] }
    ],
    sequence: [
      { part: 'sky', slot: '본체', title: '스카이 골드란 → 본체', body: '스카이 골드란이 본체가 됩니다.' },
      { part: 'kLegs', slot: '발', title: '카이저 하반신 → 확장된 발', body: '카이저의 하반신이 확장된 발로 변형해 장착됩니다.' },
      { part: 'leon', slot: '스커트', title: '레온 → 스커트', body: '레온이 스커트(고간)가 됩니다.' },
      { part: 'kHead', slot: '가슴 장식', title: '카이저 머리 → 가슴 사자 머리', body: '카이저의 머리가 가슴의 사자 머리 장식이 됩니다.' },
      { type: 'note', title: '그레이트 아처리', body: '카이저의 머리를 뺀 레온 카이저 상반신과 카이저의 꼬리는 통째로 활 「그레이트 아처리」(국내명 정의의 황금화살)가 됩니다. 몸체에는 붙지 않습니다.' }
    ],
    finalTitle: '그레이트 골드란', finalBody: '전고 26.2m, 중량 88.2t, 비행 속도 마하 15.5. 필살기는 골든 애로우 파이널 슛입니다.',
    sources: [S('그레이트 골드란', '특징 (합체 과정 각주)')]
  },
  {
    id: 'silverion-structure', series: 'goldran', subject: 'silverion',
    title: '실버리온 합체 구조',
    summary: '실버 나이츠 3인이 실버리온의 어느 부위가 되는지 색으로 나눈 구조도입니다.',
    intro: '실버리온은 실버 나이츠 3인이 추가 분리 없이 그대로 변형해 3단으로 쌓인 형태입니다.',
    parts: [
      { code: 'drill', unit: 'drill-silver', label: '드릴 실버 · 하반신 전체', short: '드릴 실버', color: '#f6b73c', regions: ['thighL', 'thighR', 'legL', 'legR'], apart: [0, 60, 0.9] },
      { code: 'jet', unit: 'jet-silver', label: '제트 실버 · 복부', short: '제트 실버', color: '#9be15d', regions: ['waist'], apart: [-250, 150] },
      { code: 'star', unit: 'star-silver', label: '스타 실버 · 머리·양팔', short: '스타 실버', color: '#4fd1ff', regions: ['head', 'shoulderL', 'shoulderR', 'armL', 'armR'], apart: [0, -200] },
      UNK('unk', ['chest'], '가슴 · 자료마다 다름 (스타 실버 / 제트 실버)')
    ],
    sequence: [
      { part: 'drill', slot: '하반신', title: '드릴 실버 → 하반신', body: '드릴 전차 드릴 실버가 하반신 전체를 이룹니다.' },
      { part: 'jet', slot: '복부', title: '제트 실버 → 복부', body: '전투기 제트 실버가 복부를 이룹니다.' },
      { part: 'star', slot: '머리·양팔', title: '스타 실버 → 머리·양팔', body: '경찰차 스타 실버가 머리와 양팔을 맡습니다. 실버리온의 머리는 스타 실버에 내장되어 있습니다.' },
      { type: 'note', title: '가슴 담당', body: '가슴은 나무위키 문단마다 스타 실버 또는 제트 실버로 서로 다르게 적혀 있어 점선으로 표시했습니다.', highlight: ['unk'] }
    ],
    finalTitle: '실버리온', finalBody: '전고 20.3m, 중량 44.2t, 비행 속도 마하 8.9.',
    sources: [S('갓 실버리온', '각주 (분할 구조)'), S('실버 나이츠', '멤버')]
  },
  {
    id: 'god-silverion-structure', series: 'goldran', subject: 'god-silverion',
    title: '갓 실버리온 합체 구조',
    summary: '파이어 실버가 실버리온의 어디에 붙는지 색으로 나눈 구조도입니다.',
    intro: '갓 실버리온(국내명 슈퍼 실버리온)은 실버리온에 파이어 실버가 흉판·백팩·깔창으로 나뉘어 붙은 형태입니다.',
    parts: [
      { code: 'silverion', unit: 'silverion', label: '실버리온 · 본체', short: '실버리온', color: '#4fd1ff', regions: ['head', 'chest', 'shoulderL', 'shoulderR', 'armL', 'armR', 'waist', 'thighL', 'thighR', 'legL', 'legR'], apart: [0, 20, 0.9] },
      { code: 'fChest', unit: 'fire-silver', label: '파이어 실버 · 흉판', short: '흉판', color: '#ff5d5d', regions: ['chestOrn'], apart: [240, -40] },
      { code: 'fPack', unit: 'fire-silver', label: '파이어 실버 · 백팩', short: '백팩', color: '#ff9a3d', regions: ['wingL', 'wingR'], apart: [0, -200] },
      { code: 'fFeet', unit: 'fire-silver', label: '파이어 실버 · 깔창 2개', short: '깔창', color: '#ffd23f', regions: ['footL', 'footR'], apart: [240, 0] }
    ],
    sequence: [
      { part: 'silverion', slot: '본체', title: '실버리온 → 본체', body: '실버리온이 본체입니다.' },
      { part: 'fFeet', slot: '깔창', title: '파이어 실버 → 깔창', body: '파이어 실버의 일부가 양발의 깔창이 됩니다.' },
      { part: 'fChest', slot: '흉판', title: '파이어 실버 → 흉판', body: '흉판(가슴 장식)이 됩니다.' },
      { part: 'fPack', slot: '백팩', title: '파이어 실버 → 백팩', body: '백팩이 됩니다. 백팩의 정확한 형태는 개념도로만 나타냈습니다.' }
    ],
    finalTitle: '갓 실버리온', finalBody: '전고 23.5m, 중량 55.5t. 필살기는 갓 피니시입니다.',
    sources: [S('갓 실버리온', '각주 (분할 구조)'), S('실버 나이츠', '파이어 실버')]
  }
];
