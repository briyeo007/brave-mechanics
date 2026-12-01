// 용자경찰 제이데커 합체 구조 가이드
// 부위 배정 근거: 위키백과 일본어판 「登場メカ」(합체 부위), 나무위키 각 문서(교차 확인)
import { namuSource } from '../patches/namu-lib.mjs';
const S = (t, locator) => ({ id: namuSource(t).id, locator });
const JA = (locator) => ({ id: 'wp-ja-j-decker', locator });

export default [
  {
    id: 'j-decker-structure', series: 'j-decker', subject: 'j-decker',
    title: '제이데커 경찰합체 구조',
    summary: '데커드와 제이로더가 제이데커의 어느 부위가 되는지 색으로 나눈 구조도입니다.',
    intro: '제이데커는 데커드가 트레일러형 서포트 메카 제이로더와 경찰합체한 형태입니다.',
    parts: [
      { code: 'loader', unit: 'j-loader', label: '제이로더 · 몸체', short: '제이로더', color: '#f6b73c', regions: ['shoulderL', 'shoulderR', 'armL', 'armR', 'waist', 'thighL', 'thighR', 'legL', 'legR'], apart: [0, 40, 0.9] },
      { code: 'deckard', unit: 'deckard', label: '데커드 · 가슴·머리', short: '데커드', color: '#4fd1ff', regions: ['chest', 'head'], apart: [-240, -20] }
    ],
    sequence: [
      { part: 'loader', slot: '몸체', title: '제이로더 → 몸체', body: '제이로더가 변형해 몸체를 이룹니다. 데커드에게 비행 능력을 줍니다.' },
      { part: 'deckard', slot: '가슴', title: '데커드 → 가슴', body: '데커드가 순찰차 형태로 변형한 뒤 가슴에 합체하고, 머리가 튀어나오며 합체가 끝납니다.' }
    ],
    finalTitle: '제이데커', finalBody: '전고 18.16m, 중량 11.49t. 주 무장은 오른쪽 다리에 수납한 제이 버스터(국내판 케이 버스터)입니다.',
    sources: [JA('ジェイデッカー (合体プロセス)'), S('제이데커', '구성')]
  },
  {
    id: 'duke-fire-structure', series: 'j-decker', subject: 'duke-fire',
    title: '듀크 파이어 구급합체 구조',
    summary: '듀크와 파이어 로더가 듀크 파이어의 어느 부위가 되는지 색으로 나눈 구조도입니다.',
    intro: '듀크 파이어는 구급차로 변형하는 듀크가 소방차형 파이어 로더와 구급합체한 형태입니다.',
    parts: [
      { code: 'loader', unit: 'fire-loader', label: '파이어 로더 · 몸체', short: '파이어 로더', color: '#ff5d5d', regions: ['chest', 'shoulderL', 'shoulderR', 'waist', 'thighL', 'thighR', 'legL', 'legR'], apart: [0, 40, 0.9] },
      { code: 'duke', unit: 'duke', label: '듀크 · 양팔', short: '듀크', color: '#4fd1ff', regions: ['armL', 'armR'], apart: [0, -200] },
      { code: 'unk', label: '머리 외형 · 담당 기체 확인 중 (듀크의 머리는 마스크 안)', short: '?', color: '#8a9bb8', dashed: true, regions: ['head'], apart: [0, 0, 1] }
    ],
    sequence: [
      { part: 'loader', slot: '몸체', title: '파이어 로더 → 몸체', body: '파이어 로더가 전체 중심(몸체)을 맡습니다.' },
      { part: 'duke', slot: '양팔', title: '듀크 → 양팔', body: '듀크가 반으로 갈라져 양팔이 됩니다. 듀크의 머리는 듀크 파이어의 페이스 마스크 안에 수납됩니다.' }
    ],
    finalTitle: '듀크 파이어', finalBody: '전고 18.55m, 중량 14.6t. 합체로 비행 능력을 얻습니다.',
    sources: [S('듀크 파이어', '특징'), JA('デュークファイヤー')]
  },
  {
    id: 'fire-j-decker-structure', series: 'j-decker', subject: 'fire-j-decker',
    title: '파이어 제이데커 그레이트 합체 구조',
    summary: '듀크 파이어가 나뉘어 제이데커의 어디에 붙는지 색으로 나눈 구조도입니다.',
    intro: '파이어 제이데커는 제이데커와 듀크 파이어가 합체한 형태입니다. 듀크 파이어가 다리·팔·흉부·동체 파츠로 나뉩니다.',
    parts: [
      { code: 'jd', unit: 'j-decker', label: '제이데커 · 본체', short: '제이데커', color: '#4fd1ff', regions: ['waist', 'thighL', 'thighR'], apart: [0, 20, 0.9] },
      { code: 'duke', unit: 'duke', label: '듀크 (팔 파츠) · 양팔', short: '듀크', color: '#9be15d', regions: ['shoulderL', 'shoulderR', 'armL', 'armR'], apart: [0, -220] },
      { code: 'fireLegs', unit: 'fire-loader', label: '파이어 로더 (다리 파츠) · 양다리', short: '다리 파츠', color: '#ff5d5d', regions: ['legL', 'legR'], apart: [240, 20] },
      { code: 'fireTop', unit: 'fire-loader', label: '파이어 로더 (흉부·동체 파츠) · 머리·가슴', short: '흉부·동체', color: '#ff9a3d', regions: ['head', 'chest'], apart: [-240, -20] }
    ],
    sequence: [
      { part: 'jd', slot: '본체', title: '제이데커 → 본체', body: '제이데커가 본체가 됩니다.' },
      { part: 'fireLegs', slot: '양다리', title: '다리 파츠 → 양다리', body: '듀크 파이어의 다리 파츠가 제이데커의 양다리에 붙습니다.' },
      { part: 'duke', slot: '양팔', title: '듀크 → 양팔', body: '팔 파츠(듀크)가 제이데커의 양팔에 붙습니다. 안에 파이어 암(집게)과 파이어 드릴이 들어 있습니다.' },
      { part: 'fireTop', slot: '머리·가슴', title: '흉부·동체 파츠 → 머리·가슴', body: '흉부 파츠와 동체 파츠가 각각 머리와 가슴에 장착됩니다. 듀크 파이어 흉부 장식이 파이어 제이데커의 양 뿔이 됩니다.' }
    ],
    finalTitle: '파이어 제이데커', finalBody: '전고 22.3m, 중량 26.09t. 합체 전보다 약 3배의 파워를 냅니다. 성우 두 명(데커드·듀크)이 함께 말합니다.',
    sources: [JA('ファイヤージェイデッカー'), S('파이어 제이데커', '특징'), S('듀크 파이어', '모형화 (흉부 장식)')]
  },
  {
    id: 'build-tiger-structure', series: 'j-decker', subject: 'build-tiger',
    title: '빌드 타이거 건설합체 구조',
    summary: '빌드팀 3대가 빌드 타이거의 어느 부위가 되는지 색으로 나눈 구조도입니다.',
    intro: '빌드 타이거는 맥클레인·파워죠·덤프슨이 건설합체한 형태입니다.',
    parts: [
      { code: 'mc', unit: 'mccrane', label: '맥클레인 · 동체·오른팔', short: '맥클레인', color: '#4fd1ff', regions: ['chest', 'shoulderR', 'armR', 'waist'], apart: [240, -30] },
      { code: 'unk', label: '머리 외형 · 담당 기체 확인 중', short: '?', color: '#8a9bb8', dashed: true, regions: ['head'], apart: [0, 0, 1] },
      { code: 'pj', unit: 'power-joe', label: '파워죠 · 왼팔·발 파츠', short: '파워죠', color: '#f6b73c', regions: ['shoulderL', 'armL', 'footL', 'footR'], apart: [-240, -10] },
      { code: 'dp', unit: 'dumpson', label: '덤프슨 · 양다리', short: '덤프슨', color: '#ff5d5d', regions: ['thighL', 'thighR', 'legL', 'legR'], apart: [0, 60, 0.9] }
    ],
    sequence: [
      { part: 'dp', slot: '양다리', title: '덤프슨 → 양다리', body: '덤프트럭 덤프슨(국내명 덤프)이 양다리를 이룹니다.' },
      { part: 'mc', slot: '동체·오른팔', title: '맥클레인 → 동체·오른팔', body: '크레인차 맥클레인이 동체와 오른팔을 이룹니다. 오른쪽 어깨 크레인이 타이거 캐논이 됩니다.' },
      { part: 'pj', slot: '왼팔·발', title: '파워죠 → 왼팔·발', body: '셔블 탱크 파워죠가 왼팔과 발 파츠를 이룹니다.' }
    ],
    finalTitle: '빌드 타이거', finalBody: '전고 18.08m, 중량 17.11t. 세 대원의 마음이 맞아야 합체에 성공합니다.',
    sources: [JA('ビルドタイガー'), S('빌드 타이거', '특징')]
  },
  {
    id: 'super-build-tiger-structure', series: 'j-decker', subject: 'super-build-tiger',
    title: '슈퍼 빌드 타이거 초건설합체 구조',
    summary: '드릴보이가 빌드 타이거의 어디에 붙는지 색으로 나눈 구조도입니다.',
    intro: '슈퍼 빌드 타이거는 빌드 타이거와 드릴보이가 초건설합체한 형태입니다. 머리는 빌드 타이거 그대로입니다.',
    parts: [
      { code: 'bt', unit: 'build-tiger', label: '빌드 타이거 · 본체', short: '빌드 타이거', color: '#4fd1ff', regions: ['head', 'shoulderL', 'shoulderR', 'armL', 'armR', 'waist', 'thighL', 'thighR'], apart: [0, 0, 0.9] },
      { code: 'db', unit: 'drill-boy', label: '드릴보이 · 가슴·다리·등의 날개', short: '드릴보이', color: '#ff9a3d', regions: ['chest', 'legL', 'legR', 'wingL', 'wingR'], apart: [250, 0] }
    ],
    sequence: [
      { part: 'bt', slot: '본체', title: '빌드 타이거 → 본체', body: '빌드 타이거가 본체가 됩니다. 빌드 타이거 때 발 파츠였던 파워죠의 캐터필러는 등으로 옮겨집니다.' },
      { part: 'db', slot: '가슴·다리·날개', title: '드릴보이 → 가슴·다리·날개', body: '분리된 드릴보이가 가슴과 다리에 붙고, 드릴보이의 양 날개가 등에 장착됩니다.' }
    ],
    finalTitle: '슈퍼 빌드 타이거', finalBody: '전고 21.1m, 중량 20.26t. 최강 필살기는 가슴 사벨타이거 입에서 쏘는 타이거 빔입니다.',
    sources: [JA('スーパービルドタイガー'), S('슈퍼 빌드 타이거', '빌드팀의 최종합체형태')]
  }
];
