// 용자지령 다그온 합체 구조 가이드 (부위 근거: 위키백과 일본어판 「ダグオンの戦力」, 나무위키 교차 확인)
import { namuSource } from '../patches/namu-lib.mjs';
const S = (t, locator) => ({ id: namuSource(t).id, locator });
const JA = (locator) => ({ id: 'wp-ja-dagwon', locator });
const UNK = (code, regions, label) => ({ code, label, short: '?', color: '#8a9bb8', dashed: true, regions, apart: [0, 0, 1] });

export default [
  {
    id: 'fire-dagwon-structure', series: 'dagwon', subject: 'fire-dagwon',
    title: '파이어 다그온 화염합체 구조',
    summary: '파이어 점보·래더·레스큐와 다그 파이어가 파이어 다그온의 어디가 되는지 색으로 나눈 구조도입니다.',
    intro: '파이어 다그온은 다그 파이어를 중심으로 파이어 점보·파이어 래더·파이어 레스큐가 화염합체한 형태입니다.',
    parts: [
      { code: 'jumbo', unit: 'fire-jumbo', label: '파이어 점보 · 몸체 대부분', short: '파이어 점보', color: '#ff5d5d', regions: ['head', 'chest', 'shoulderL', 'shoulderR', 'armL', 'armR', 'waist', 'thighL', 'thighR', 'legL', 'legR'], text: false, apart: [0, 30, 0.9] },
      { code: 'fa', unit: 'fire-rescue', label: '파이어 레스큐 · 팔뚝 (좌우 확인 중)', short: '레스큐', color: '#4fd1ff', regions: ['forearmL'], apart: [-200, 40] },
      { code: 'fb', unit: 'fire-ladder', label: '파이어 래더 · 팔뚝 (좌우 확인 중)', short: '래더', color: '#f6b73c', regions: ['forearmR'], apart: [200, 40] },
      { code: 'df', unit: 'dag-fire', label: '다그 파이어 · 가슴 안 격납', short: '다그 파이어', color: '#ff9ad5', regions: ['chestOrn'], apart: [0, -200] }
    ],
    sequence: [
      { part: 'jumbo', slot: '몸체', title: '파이어 점보 → 몸체', body: '파이어 점보가 몸체 대부분으로 변형합니다.' },
      { part: 'fa', slot: '팔뚝', title: '파이어 레스큐 → 팔뚝', body: '구급차 파이어 레스큐가 팔뚝에 합체합니다. 원문은 「좌우 팔뚝에 각각 레스큐·래더」로 적혀 있어 좌우 배치는 개념도입니다.' },
      { part: 'fb', slot: '팔뚝', title: '파이어 래더 → 팔뚝', body: '사다리 소방차 파이어 래더가 반대쪽 팔뚝에 합체합니다.' },
      { part: 'df', slot: '가슴 안', title: '다그 파이어 → 가슴 안 격납', body: '비클 형태로 변형한 다그 파이어가 가슴 안 공간에 격납되며 합체가 끝납니다.' }
    ],
    finalTitle: '파이어 다그온', finalBody: '공중전에 강한 다그온 팀의 주전력. 30화에서 분리해 다그 파이어로 아크 성에 잠입하기도 했습니다.',
    sources: [JA('ファイヤーダグオン'), S('파이어 다그온', '개요')]
  },
  {
    id: 'super-fire-dagwon-structure', series: 'dagwon', subject: 'super-fire-dagwon',
    title: '슈퍼 파이어 다그온 초화염합체 구조',
    summary: '파워 다그온이 강화 파츠로 나뉘어 파이어 다그온의 어디에 붙는지 색으로 나눈 구조도입니다.',
    intro: '슈퍼 파이어 다그온은 파이어 다그온과 파워 다그온이 초화염합체한 형태입니다.',
    parts: [
      { code: 'fd', unit: 'fire-dagwon', label: '파이어 다그온 · 본체', short: '파이어 다그온', color: '#ff5d5d', regions: ['shoulderL', 'shoulderR', 'armL', 'armR', 'waist', 'thighL', 'thighR', 'legL', 'legR'], apart: [0, 30, 0.9] },
      { code: 'pd', unit: 'power-dagwon', label: '파워 다그온 · 등·팔뚝·양발·가슴·머리 강화 파츠', short: '파워 다그온', color: '#f6b73c', regions: ['head', 'chest', 'forearmL', 'forearmR', 'footL', 'footR', 'wingL', 'wingR'], apart: [240, -20] }
    ],
    sequence: [
      { part: 'fd', slot: '본체', title: '파이어 다그온 → 본체', body: '다그 베이스의 초화염합체 광파를 받은 뒤, 파워 다그온과 파이어 점보가 등을 맞대고 합체하고 파이어 점보가 변형합니다.' },
      { part: 'pd', slot: '강화 파츠', title: '파워 다그온 → 강화 파츠', body: '분리된 파워 다그온이 등·팔뚝·양발·가슴·머리의 강화 파츠로 파이어 다그온에 장착됩니다. 등 파츠는 개념도에서 날개 위치로 나타냈습니다.' }
    ],
    finalTitle: '슈퍼 파이어 다그온', finalBody: '작중 최강의 용자. 엔의 체력을 크게 소모해 최후의 수단으로만 쓰였습니다(총 3회).',
    sources: [JA('スーパーファイヤーダグオン'), S('슈퍼 파이어 다그온', '개요')]
  },
  {
    id: 'liner-dagwon-structure', series: 'dagwon', subject: 'liner-dagwon',
    title: '라이너 다그온 중련합체 구조',
    summary: '다그 터보·다그 아머·다그 윙이 라이너 다그온의 어디가 되는지 색으로 나눈 구조도입니다.',
    intro: '라이너 다그온은 라이너 팀 초기 3인이 중련합체한 형태입니다.',
    parts: [
      { code: 'turbo', unit: 'dag-turbo', label: '다그 터보 · 머리·몸통·왼팔', short: '다그 터보', color: '#4fd1ff', regions: ['head', 'chest', 'waist', 'armL'], apart: [0, -30, 0.9] },
      { code: 'armor', unit: 'dag-armor', label: '다그 아머 · 오른쪽 어깨·오른팔·오른쪽 다리', short: '다그 아머', color: '#9be15d', regions: ['shoulderR', 'armR', 'thighR', 'legR'], apart: [230, 10] },
      { code: 'wing', unit: 'dag-wing', label: '다그 윙 · 왼쪽 어깨·왼쪽 다리·백팩', short: '다그 윙', color: '#c7d2e0', regions: ['shoulderL', 'thighL', 'legL', 'wingL', 'wingR'], apart: [-230, 10] }
    ],
    sequence: [
      { part: 'turbo', slot: '머리·몸통·왼팔', title: '다그 터보 → 머리·몸통·왼팔', body: '다그 터보가 머리·몸통·왼팔을 이룹니다. 머리 디자인은 다그 터보입니다.' },
      { part: 'armor', slot: '오른쪽', title: '다그 아머 → 오른쪽 어깨·팔·다리', body: '다그 아머(국내명 다그 파워)가 오른쪽 어깨·오른팔·오른쪽 다리를 이룹니다.' },
      { part: 'wing', slot: '왼쪽·백팩', title: '다그 윙 → 왼쪽 어깨·다리·백팩', body: '다그 윙이 왼쪽 어깨·왼쪽 다리·백팩을 이룹니다.' }
    ],
    finalTitle: '라이너 다그온', finalBody: '전고 20.5m, 중량 68t, 최대 출력 265,000BP. 주 인격은 카이입니다.',
    sources: [JA('ライナーダグオン'), S('라이너 다그온', '개요')]
  },
  {
    id: 'super-liner-dagwon-structure', series: 'dagwon', subject: 'super-liner-dagwon',
    title: '슈퍼 라이너 다그온 초중련합체 구조',
    summary: '다그 드릴이 라이너 다그온의 어디에 붙는지 색으로 나눈 구조도입니다.',
    intro: '슈퍼 라이너 다그온은 라이너 다그온과 다그 드릴이 초중련합체한 형태입니다.',
    parts: [
      { code: 'ld', unit: 'liner-dagwon', label: '라이너 다그온 · 본체', short: '라이너 다그온', color: '#4fd1ff', regions: ['head', 'shoulderL', 'armL', 'armR', 'waist', 'thighL', 'thighR', 'legL', 'legR'], apart: [0, 20, 0.9] },
      { code: 'drill', unit: 'dag-drill', label: '다그 드릴 · 오른쪽 어깨 드릴·가슴 좌우 증가 파츠·발 파츠', short: '다그 드릴', color: '#8a9bb8', regions: ['shoulderR', 'chest', 'footL', 'footR'], apart: [240, -20] }
    ],
    sequence: [
      { part: 'ld', slot: '본체', title: '라이너 다그온 → 본체', body: '라이너 다그온이 본체입니다.' },
      { part: 'drill', slot: '증가 파츠', title: '다그 드릴 → 증가 파츠', body: '다그 드릴이 오른쪽 어깨 드릴, 가슴 좌우 증가 파츠, 발 파츠를 이룹니다. 합체가 끝나면 네 대원이 차례로 융합합체 완료 포즈를 취합니다.' }
    ],
    finalTitle: '슈퍼 라이너 다그온', finalBody: '전고 24.5m, 중량 110t, 최대 출력 400,000BP. 필살기는 오른쪽 어깨 드릴의 라이너 스파이럴입니다.',
    sources: [JA('スーパーライナーダグオン'), S('슈퍼 라이너 다그온', '개요')]
  },
  {
    id: 'shadow-dagwon-structure', series: 'dagwon', subject: 'shadow-dagwon',
    title: '섀도우 다그온 기수합체 구조',
    summary: '다그 섀도우와 섀도우 가드 3체가 섀도우 다그온의 어디가 되는지 색으로 나눈 구조도입니다.',
    intro: '섀도우 다그온은 다그 섀도우와 섀도우 가드(가드 타이거·가드 울프·가드 호크)가 기수합체(국내판 수호합체)한 형태입니다.',
    parts: [
      { code: 'shadow', unit: 'dag-shadow', label: '다그 섀도우 · 몸통·다리', short: '다그 섀도우', color: '#a78bfa', regions: ['chest', 'waist', 'thighL', 'thighR', 'legR'], apart: [0, 20, 0.9] },
      { code: 'tiger', unit: 'shadow-guard', label: '가드 타이거 · 왼팔·왼발', short: '타이거', color: '#f6b73c', regions: ['shoulderL', 'armL', 'footL'], apart: [-230, 0] },
      { code: 'wolf', unit: 'shadow-guard', label: '가드 울프 · 오른팔·오른발', short: '울프', color: '#4fd1ff', regions: ['shoulderR', 'armR', 'footR'], apart: [230, 0] },
      { code: 'hawk', unit: 'shadow-guard', label: '가드 호크 · 날개', short: '호크', color: '#ff5d5d', regions: ['wingL', 'wingR'], apart: [0, -200] },
      UNK('unk', ['head'], '머리 · 담당 확인 중')
    ],
    sequence: [
      { part: 'shadow', slot: '몸통·다리', title: '다그 섀도우 → 몸통·다리', body: '다그 섀도우가 몸통과 다리를 이룹니다.' },
      { part: 'tiger', slot: '왼팔·왼발', title: '가드 타이거 → 왼팔·왼발', body: '가드 타이거가 왼팔과 왼발이 됩니다.' },
      { part: 'wolf', slot: '오른팔·오른발', title: '가드 울프 → 오른팔·오른발', body: '가드 울프가 오른팔과 오른발이 됩니다.' },
      { part: 'hawk', slot: '날개', title: '가드 호크 → 날개', body: '가드 호크가 날개가 됩니다. 나무위키는 머리도 가드 호크로 적고 있어 머리는 확인 중으로 두었습니다.' }
    ],
    finalTitle: '섀도우 다그온', finalBody: '전고 20.3m, 중량 63.6t, 최대 출력 255,000BP.',
    sources: [JA('シャドーダグオン'), S('섀도우 다그온', '개요')]
  },
  {
    id: 'thunder-dagwon-structure', series: 'dagwon', subject: 'thunder-dagwon',
    title: '썬더 다그온 뇌명합체 구조',
    summary: '썬더 셔틀과 다그 썬더가 썬더 다그온의 어디가 되는지 색으로 나눈 구조도입니다.',
    intro: '썬더 다그온은 다그 썬더와 썬더 셔틀(국내명 썬더 우주선)이 뇌명합체(국내판 번개합체)한 형태입니다.',
    parts: [
      { code: 'shuttle', unit: 'thunder-shuttle', label: '썬더 셔틀 · 몸체', short: '썬더 셔틀', color: '#f6b73c', regions: ['head', 'chest', 'shoulderL', 'shoulderR', 'armL', 'armR', 'waist', 'thighL', 'thighR', 'legL', 'legR'], apart: [0, 30, 0.9] },
      { code: 'dt', unit: 'dag-thunder', label: '다그 썬더 · 등 파츠', short: '다그 썬더', color: '#ffd23f', regions: ['wingL', 'wingR'], apart: [0, -200] }
    ],
    sequence: [
      { part: 'shuttle', slot: '몸체', title: '썬더 셔틀 → 몸체', body: '썬더 셔틀이 변형해 몸체가 됩니다.' },
      { part: 'dt', slot: '등', title: '다그 썬더 → 등 파츠', body: '다그 썬더가 등 파츠가 되어 합체가 끝납니다. 개념도에서는 등을 날개 위치로 나타냈습니다.' }
    ],
    finalTitle: '썬더 다그온', finalBody: '전고 20.7m, 중량 58.5t, 최대 출력 270,000BP.',
    sources: [JA('サンダーダグオン'), S('썬더 다그온', '개요')]
  }
];
