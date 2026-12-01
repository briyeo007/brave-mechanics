// 태양의 용자 파이버드 합체 구조 가이드 (근거: 나무위키 「가디언」, 위키백과 일본어판 「ドライアス」 분신체)
import { namuSource } from '../patches/namu-lib.mjs';
const S = (t, locator) => ({ id: namuSource(t).id, locator });
const JA = (locator) => ({ id: 'wp-ja-fighbird', locator });

export default [
  {
    id: 'guardion-structure', series: 'fighbird', subject: 'guardion',
    title: '가디언 3체합체 구조',
    summary: '가드 스타·가드 파이어·가드 레스큐가 가디언의 어디가 되는지 색으로 나눈 구조도입니다.',
    intro: '가디언은 가드팀 초기 3인이 「폼 업」으로 합체한 구조용 로봇입니다.',
    parts: [
      { code: 'star', unit: 'guard-star', label: '가드 스타 · 흉부·머리', short: '가드 스타', color: '#4fd1ff', regions: ['head', 'chest'], apart: [0, -200] },
      { code: 'fire', unit: 'guard-fire', label: '가드 파이어 · 양팔·동체', short: '가드 파이어', color: '#ff5d5d', regions: ['shoulderL', 'shoulderR', 'armL', 'armR', 'waist'], apart: [240, -20] },
      { code: 'rescue', unit: 'guard-rescue', label: '가드 레스큐 · 양다리', short: '가드 레스큐', color: '#f6b73c', regions: ['thighL', 'thighR', 'legL', 'legR'], apart: [0, 60, 0.9] }
    ],
    sequence: [
      { part: 'rescue', slot: '양다리', title: '가드 레스큐 → 양다리', body: '구급차 가드 레스큐가 양다리가 됩니다.' },
      { part: 'fire', slot: '양팔·동체', title: '가드 파이어 → 양팔·동체', body: '소방차 가드 파이어가 양팔과 동체를 이룹니다.' },
      { part: 'star', slot: '흉부·머리', title: '가드 스타 → 흉부·머리', body: '순찰차 가드 스타가 흉부와 머리가 되고 인격을 맡습니다.' }
    ],
    finalTitle: '가디언', finalBody: '전고 20.2m, 중량 85.0t. 국내판 구호는 「대지의 용사! 가디언!」.',
    sources: [S('가디언(태양의 용자 파이버드)', '개요'), JA('ガーディオン')]
  },
  {
    id: 'drias-structure', series: 'fighbird', subject: 'drias',
    title: '드라이어스 야수 합체 구조',
    summary: '데스 이글·데스 타이거·데스 드래곤이 드라이어스의 어디가 되는지 색으로 나눈 구조도입니다.',
    intro: '최종 보스 드라이어스는 세 분신체가 「야수 합체」한 형태입니다.',
    parts: [
      { code: 'eagle', unit: 'death-eagle', label: '데스 이글 · 상반신', short: '데스 이글', color: '#a78bfa', regions: ['head', 'chest', 'wingL', 'wingR'], apart: [0, -200] },
      { code: 'tiger', unit: 'death-tiger', label: '데스 타이거 · 오른쪽 반신', short: '데스 타이거', color: '#f6b73c', regions: ['shoulderR', 'armR', 'thighR', 'legR'], apart: [240, 0] },
      { code: 'dragon', unit: 'death-dragon', label: '데스 드래곤 · 왼쪽 반신', short: '데스 드래곤', color: '#ff5d5d', regions: ['shoulderL', 'armL', 'thighL', 'legL'], apart: [-240, 0] },
      { code: 'c', label: '허리 · 담당 확인 중', short: '?', color: '#8a9bb8', dashed: true, regions: ['waist'], apart: [0, 0, 1] }
    ],
    sequence: [
      { part: 'eagle', slot: '상반신', title: '데스 이글 → 상반신', body: '독수리형 데스 이글이 상반신을 이룹니다. 날개 위치는 개념도입니다.' },
      { part: 'tiger', slot: '오른쪽 반신', title: '데스 타이거 → 오른쪽 반신', body: '호랑이형 데스 타이거가 오른쪽 반신이 됩니다. 등의 데스 캐논은 나뉘어 양 어깨에 붙습니다.' },
      { part: 'dragon', slot: '왼쪽 반신', title: '데스 드래곤 → 왼쪽 반신', body: '드래곤형 데스 드래곤이 왼쪽 반신이 되고, 등의 날개는 데스 실드가 됩니다.' }
    ],
    finalTitle: '드라이어스', finalBody: '전고 33.5m, 중량 120.8t. 국내판 구호는 「야수 합체, 드라이어스!」.',
    sources: [JA('デス・イーグル · デス・タイガー · デス・ドラゴン'), S('드라이어스', '개요')]
  }
];
