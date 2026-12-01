// 용자왕 가오가이가 합체 구조 가이드 (근거: 나무위키 「가오 머신」·「빅 볼포그」·「초룡신」·「격룡신」)
import { namuSource } from '../patches/namu-lib.mjs';
const S = (t, locator) => ({ id: namuSource(t).id, locator });
const CENTER = { code: 'c', label: '머리·몸통 중앙 · 구성 확인 중', short: '?', color: '#8a9bb8', dashed: true, regions: ['head', 'chest', 'waist'], apart: [0, 0, 1] };

export default [
  {
    id: 'gaogaigar-structure', series: 'gaogaigar', subject: 'gaogaigar',
    title: '가오가이가 파이널 퓨전 구조',
    summary: '가이가와 가오 머신 3기가 가오가이가의 어디가 되는지 색으로 나눈 구조도입니다.',
    intro: '가오가이가는 시시오 가이와 갈레온이 퓨전한 가이가에 라이너 가오·드릴 가오·스텔스 가오가 파이널 퓨전한 형태입니다. 발동에는 GGG의 승인이 필요합니다.',
    parts: [
      { code: 'gaigar', unit: 'gaigar', label: '가이가 · 몸통·머리 (가슴 사자 머리)', short: '가이가', color: '#f6b73c', regions: ['head', 'chest', 'waist'], apart: [0, -20, 0.9] },
      { code: 'liner', unit: 'liner-gao', label: '라이너 가오 · 양 어깨·상완부', short: '라이너 가오', color: '#4fd1ff', regions: ['shoulderL', 'shoulderR', 'armL', 'armR'], apart: [0, -220] },
      { code: 'stealth', unit: 'stealth-gao', label: '스텔스 가오 · 등 날개·하완부', short: '스텔스 가오', color: '#9be15d', regions: ['wingL', 'wingR', 'forearmL', 'forearmR'], apart: [240, -40] },
      { code: 'drill', unit: 'drill-gao', label: '드릴 가오 · 양 다리', short: '드릴 가오', color: '#ff5d5d', regions: ['thighL', 'thighR', 'legL', 'legR'], apart: [0, 60, 0.9] }
    ],
    sequence: [
      { part: 'gaigar', slot: '몸통', title: '가이가 → 몸통', body: '갈레온과 가이가 퓨전한 가이가가 몸통이 됩니다.' },
      { part: 'drill', slot: '양 다리', title: '드릴 가오 → 양 다리', body: '드릴 전차 드릴 가오가 양 다리가 됩니다.' },
      { part: 'liner', slot: '어깨·상완부', title: '라이너 가오 → 양 어깨·상완부', body: '신칸센 500계 모델의 라이너 가오가 가이가 내부로 들어가 양 어깨와 상완부가 됩니다. 가장 위험한 합체 과정입니다.' },
      { part: 'stealth', slot: '날개·하완부', title: '스텔스 가오 → 등 날개·하완부', body: 'B-2 모델의 스텔스 가오가 등 날개와 하완부(팔뚝)를 이룹니다.' }
    ],
    finalTitle: '가오가이가', finalBody: '전고 31.5m, 중량 630.0t, 최대 출력 750만kW 이상. 국내명 가오가이거.',
    sources: [S('가오 머신', '구성'), S('가오가이가', '정보상자')]
  },
  {
    id: 'choryujin-structure', series: 'gaogaigar', subject: 'choryujin',
    title: '초룡신 심메트리컬 도킹 구조',
    summary: '빙룡과 염룡이 좌우로 합체하는 구조도입니다.',
    intro: '초룡신은 빙룡(국내명 블루건)과 염룡(국내명 레드건)이 심메트리컬 도킹한 형태입니다. 국내판 구호는 「블루건, 레드건, 좌우로 합체!」입니다.',
    parts: [
      { code: 'a', unit: 'hyoryu', label: '빙룡 · 반신 (좌우 배치 확인 중)', short: '빙룡', color: '#4fd1ff', regions: ['shoulderL', 'armL', 'thighL', 'legL'], apart: [-230, 0] },
      { code: 'b', unit: 'enryu', label: '염룡 · 반신 (좌우 배치 확인 중)', short: '염룡', color: '#ff5d5d', regions: ['shoulderR', 'armR', 'thighR', 'legR'], apart: [230, 0] },
      CENTER
    ],
    sequence: [
      { part: 'a', slot: '반신', title: '빙룡 → 한쪽 반신', body: '크레인차형 빙룡이 한쪽 반신이 됩니다. 어느 쪽인지는 출처에 명시되지 않아 개념도로만 나타냈습니다.' },
      { part: 'b', slot: '반신', title: '염룡 → 다른 쪽 반신', body: '소방차형 염룡이 다른 쪽 반신이 됩니다. 가슴의 미러 실드는 염룡의 것입니다.' },
      { type: 'note', title: '몸통 중앙', body: '머리와 몸통 중앙부가 어떻게 구성되는지는 확인하지 못해 회색 점선으로 두었습니다.', highlight: ['c'] }
    ],
    finalTitle: '초룡신', finalBody: '최대 출력 600만kW 이상. 국내명 썬더 바이킹.',
    sources: [S('초룡신', '개요 · 무장')]
  },
  {
    id: 'gekiryujin-structure', series: 'gaogaigar', subject: 'gekiryujin',
    title: '격룡신 심메트리컬 도킹 구조',
    summary: '풍룡과 뇌룡이 좌우로 합체하는 구조도입니다.',
    intro: '격룡신은 풍룡(국내명 윈드건)과 뇌룡(국내명 플래쉬건)의 싱크로율이 90% 이상일 때 심메트리컬 도킹한 형태입니다.',
    parts: [
      { code: 'a', unit: 'furyu', label: '풍룡 · 반신 (좌우 배치 확인 중)', short: '풍룡', color: '#9be15d', regions: ['shoulderL', 'armL', 'thighL', 'legL'], apart: [-230, 0] },
      { code: 'b', unit: 'rairyu', label: '뇌룡 · 반신 (좌우 배치 확인 중)', short: '뇌룡', color: '#f6b73c', regions: ['shoulderR', 'armR', 'thighR', 'legR'], apart: [230, 0] },
      CENTER
    ],
    sequence: [
      { part: 'a', slot: '반신', title: '풍룡 → 한쪽 반신', body: '레미콘 트럭형 풍룡이 한쪽 반신이 됩니다. 풍룡의 믹서 무장이 오른팔 대신 장비됩니다.' },
      { part: 'b', slot: '반신', title: '뇌룡 → 다른 쪽 반신', body: '덤프트럭형 뇌룡이 다른 쪽 반신이 됩니다. 뇌룡의 실드형 방전기는 가슴판 방패가 됩니다.' },
      { type: 'note', title: '몸통 중앙', body: '머리와 몸통 중앙부 구성은 확인하지 못해 회색 점선으로 두었습니다.', highlight: ['c'] }
    ],
    finalTitle: '격룡신', finalBody: '최대 출력 950만kW 이상. 국내명 썬더 카이저.',
    sources: [S('격룡신', '개요 · 무장')]
  },
  {
    id: 'big-volfogg-structure', series: 'gaogaigar', subject: 'big-volfogg',
    title: '빅 볼포그 삼신일체 구조',
    summary: '볼포그와 건머신 2대가 빅 볼포그의 어디가 되는지 색으로 나눈 구조도입니다.',
    intro: '빅 볼포그는 볼포그와 건도벨·건글이 「삼신일체」(국내판 「거인합체」)로 합체한 형태입니다.',
    parts: [
      { code: 'v', unit: 'volfogg', label: '볼포그 · 동체·다리', short: '볼포그', color: '#a78bfa', regions: ['chest', 'waist', 'thighL', 'thighR', 'legL', 'legR'], apart: [0, 20, 0.9] },
      { code: 'h', label: '머리 · 담당 확인 중', short: '?', color: '#8a9bb8', dashed: true, regions: ['head'], apart: [0, 0, 1] },
      { code: 'd', unit: 'gun-dober', label: '건도벨 · 오른팔', short: '건도벨', color: '#4fd1ff', regions: ['shoulderR', 'armR'], apart: [230, 0] },
      { code: 'g', unit: 'gun-gle', label: '건글 · 왼팔', short: '건글', color: '#f6b73c', regions: ['shoulderL', 'armL'], apart: [-230, 0] }
    ],
    sequence: [
      { part: 'v', slot: '동체·다리', title: '볼포그 → 동체·다리', body: '소형 경찰차 볼포그가 20m가 넘는 동체와 다리가 됩니다(브라이싱크론이 극심한 예).' },
      { part: 'd', slot: '오른팔', title: '건도벨 → 오른팔', body: '건도벨(국내명 건호버)이 오른팔이 됩니다.' },
      { part: 'g', slot: '왼팔', title: '건글 → 왼팔', body: '건글(국내명 헬리거)이 왼팔이 됩니다.' }
    ],
    finalTitle: '빅 볼포그', finalBody: '총 출력 100만kW 이상. 주력 견제 무장은 4000 매그넘(국내명 거인 기관포)입니다.',
    sources: [S('빅 볼포그', '개요')]
  }
];
