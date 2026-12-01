// 용자특급 마이트가인 합체 구조 가이드 (부위 배정 근거: 나무위키 각 문서)
import { namuSource } from '../patches/namu-lib.mjs';
const S = (t, locator) => ({ id: namuSource(t).id, locator });
const UNK = (code = 'unk', regions = ['head'], label = '머리 · 담당 기체 확인 중') => ({ code, label, short: '?', color: '#8a9bb8', dashed: true, regions, apart: [0, 0, 1] });

export default [
  {
    id: 'might-gaine-structure', series: 'might-gaine', subject: 'might-gaine',
    title: '마이트가인 특급합체 구조',
    summary: '가인·마이트 윙·로코모라이저가 마이트가인의 어느 부위를 맡는지 색으로 나눈 구조도입니다.',
    intro: '마이트가인은 가인, 마이토가 탄 마이트 윙, 증기 기관차형 로코모라이저가 특급합체한 형태입니다. 주역 용자인 가인이 중심이 아니라 한쪽 팔이 되는 것이 특징입니다.',
    parts: [
      { code: 'loco', unit: 'locomolizer', label: '로코모라이저 · 머리·몸통·다리', short: '로코모라이저', color: '#f6b73c', regions: ['head', 'chest', 'shoulderL', 'shoulderR', 'waist', 'thighL', 'thighR', 'legL', 'legR'], apart: [0, 40, 0.9] },
      { code: 'gaine', unit: 'gaine', label: '가인 · 왼팔', short: '가인', color: '#4fd1ff', regions: ['armL'], apart: [-230, 0] },
      { code: 'wing', unit: 'might-wing', label: '마이트 윙 · 오른팔', short: '마이트 윙', color: '#ff5d5d', regions: ['armR'], apart: [230, 0] }
    ],
    sequence: [
      { part: 'loco', slot: '본체', title: '로코모라이저 → 본체', body: '로코모라이저가 양팔을 뺀 나머지 모든 부분을 이룹니다.' },
      { part: 'gaine', slot: '왼팔', title: '가인 → 왼팔', body: '열차 형태의 가인이 왼팔이 됩니다.' },
      { part: 'wing', slot: '오른팔', title: '마이트 윙 → 오른팔', body: '마이토가 탄 마이트 윙이 오른팔이 됩니다. 조종석은 머리 쪽으로 옮겨지지만 이동 과정은 작중에 묘사되지 않았습니다.' }
    ],
    finalTitle: '마이트가인', finalBody: '특급합체 완료. 전고 25.0m, 중량 104.7t. 마이토가 머리 속 조종석에서 지휘·무장을, 가인이 기본 움직임을 맡습니다.',
    finalCallouts: [{ at: [428, 80], to: [560, 60], text: { ko: '머리 속 조종석 (마이토)' } }],
    sources: [S('마이트가인', '특징 · 구성'), S('가인(용자특급 마이트가인)', '정보상자')]
  },
  {
    id: 'might-kaiser-structure', series: 'might-gaine', subject: 'might-kaiser',
    title: '마이트카이저 합체 구조',
    summary: '드릴 특급과 카이저 1~5호가 마이트카이저의 어느 부위가 되는지 색으로 나눈 구조도입니다.',
    intro: '마이트카이저는 카이저 드릴이 끄는 카이저 캐리어에 실린 카이저 1~5호와 합체합니다. 초AI가 없어 마이토가 직접 조종합니다.',
    parts: [
      { code: 'drill', unit: 'kaiser-drill', label: '카이저 드릴 · 동체·허리', short: '카이저 드릴', color: '#ff5d5d', regions: ['waist'], apart: [-250, 240] },
      { code: 'carrier', unit: 'kaiser-carrier', label: '카이저 캐리어 · 날개·흉부', short: '캐리어', color: '#8a9bb8', regions: ['wingL', 'wingR', 'chest'], apart: [0, -30, 0.9] },
      { code: 'k1', unit: 'kaiser-1', label: '카이저 1호 · 흉부·머리', short: '1호', color: '#4fd1ff', regions: ['head', 'chestOrn'], apart: [0, -30, 0.9] },
      { code: 'k2', unit: 'kaiser-2', label: '카이저 2호 · 오른팔', short: '2호', color: '#f6b73c', regions: ['armR'], apart: [220, 0] },
      { code: 'k3', unit: 'kaiser-3', label: '카이저 3호 · 왼팔', short: '3호', color: '#9be15d', regions: ['armL'], apart: [-220, 0] },
      { code: 'k4', unit: 'kaiser-4', label: '카이저 4호 · 오른쪽 다리', short: '4호', color: '#a78bfa', regions: ['thighR', 'legR'], apart: [220, 20] },
      { code: 'k5', unit: 'kaiser-5', label: '카이저 5호 · 왼쪽 다리', short: '5호', color: '#ff9ad5', regions: ['thighL', 'legL'], apart: [-220, 20] }
    ],
    sequence: [
      { part: 'drill', slot: '동체·허리', title: '카이저 드릴 → 동체·허리', body: '드릴이 분리된 카이저 드릴이 동체와 허리가 됩니다. 머리는 카이저 드릴 안에서 올라옵니다.' },
      { part: 'k4', slot: '오른쪽 다리', title: '카이저 4호 → 오른쪽 다리', body: '해저 탐사기 카이저 4호가 오른쪽 다리가 됩니다.' },
      { part: 'k5', slot: '왼쪽 다리', title: '카이저 5호 → 왼쪽 다리', body: '슈퍼 불도저 카이저 5호가 왼발(왼쪽 다리)이 됩니다.' },
      { part: 'k2', slot: '오른팔', title: '카이저 2호 → 오른팔', body: '지저 전차 카이저 2호가 오른팔이 되고, 드릴은 카이저 스파이크로 발사됩니다.' },
      { part: 'k3', slot: '왼팔', title: '카이저 3호 → 왼팔', body: '크레인차 카이저 3호가 왼팔이 되고, 크레인은 카이저 로드로 쓰입니다.' },
      { part: 'k1', slot: '흉부·머리', title: '카이저 1호 → 흉부·머리', body: '소형 정찰기 카이저 1호가 흉부·머리 부분에 합체합니다.' },
      { part: 'carrier', slot: '날개·흉부', title: '카이저 캐리어 → 날개·흉부', body: '카이저 캐리어에 달린 날개와 흉부 장식이 장착됩니다.' }
    ],
    finalTitle: '마이트카이저', finalBody: '전고 23.5m, 중량 82.4t, 최대 비행 속도 M1.5. 드릴 크래셔(국내판 드릴 분쇄기)가 필살 무장입니다.',
    finalCallouts: [{ at: [474, 140], to: [600, 120], text: { ko: '전고 23.5m · 82.4t' } }],
    sources: [S('마이트카이저', '구성 · 모형화')]
  },
  {
    id: 'great-might-gaine-structure', series: 'might-gaine', subject: 'great-might-gaine',
    title: '그레이트 마이트가인 그레이트 합체 구조',
    summary: '마이트가인에 카이저 머신이 어디에 붙는지 색으로 나눈 구조도입니다.',
    intro: '그레이트 마이트가인은 마이트가인과 마이트카이저(카이저 드릴·캐리어·카이저 1~5호)가 그레이트 합체한 형태입니다. 마이트카이저는 분해되어 마이트가인의 각 부위에 붙습니다.',
    parts: [
      { code: 'mg', unit: 'might-gaine', label: '마이트가인 · 본체', short: '마이트가인', color: '#4fd1ff', regions: ['head', 'shoulderL', 'shoulderR', 'armL', 'armR', 'waist', 'thighL', 'thighR', 'legL', 'legR'], text: false, apart: [0, 30, 0.9] },
      { code: 'drill', unit: 'kaiser-drill', label: '카이저 드릴 · 흉부', short: '카이저 드릴', color: '#ff5d5d', regions: ['chest'], apart: [-250, -40] },
      { code: 'carrier', unit: 'kaiser-carrier', label: '카이저 캐리어 · 날개·머리 장식', short: '캐리어', color: '#8a9bb8', regions: ['wingL', 'wingR', 'crest'], apart: [0, -40, 0.9] },
      { code: 'k1', unit: 'kaiser-1', label: '카이저 1호 · 앞 스커트', short: '1호', color: '#9be15d', regions: ['skirt'], apart: [-240, 120] },
      { code: 'k2', unit: 'kaiser-2', label: '카이저 2호 · 왼쪽 팔뚝 (가인과 합체)', short: '2호', color: '#f6b73c', regions: ['forearmL'], apart: [-190, 40] },
      { code: 'k3', unit: 'kaiser-3', label: '카이저 3호 · 오른쪽 팔뚝 (마이트 윙과 합체)', short: '3호', color: '#ffd23f', regions: ['forearmR'], apart: [190, 40] },
      { code: 'k4', unit: 'kaiser-4', label: '카이저 4호 · 왼쪽 발목', short: '4호', color: '#a78bfa', regions: ['footL'], apart: [-200, 0] },
      { code: 'k5', unit: 'kaiser-5', label: '카이저 5호 · 오른쪽 발목', short: '5호', color: '#ff9ad5', regions: ['footR'], apart: [200, 0] }
    ],
    sequence: [
      { part: 'mg', slot: '본체', title: '마이트가인 → 본체', body: '마이트가인이 본체가 됩니다. 합체 중 양팔(가인·마이트 윙)이 잠시 분리됩니다.' },
      { part: 'drill', slot: '흉부', title: '카이저 드릴 → 흉부', body: '카이저 드릴이 마이트가인의 흉곽을 감싸고, 그 위에 다시 팔이 결합되어 흉부가 크게 벌크업됩니다.' },
      { part: 'k2', slot: '왼쪽 팔뚝', title: '카이저 2호 → 왼쪽 팔뚝', body: '카이저 2호가 가인(왼팔)과 합체해 왼쪽 팔뚝을 이룹니다.' },
      { part: 'k3', slot: '오른쪽 팔뚝', title: '카이저 3호 → 오른쪽 팔뚝', body: '카이저 3호가 마이트 윙(오른팔)과 합체해 오른쪽 팔뚝을 이룹니다.' },
      { part: 'k4', slot: '왼쪽 발목', title: '카이저 4호 → 왼쪽 발목', body: '카이저 4호가 왼쪽 발목을 구성합니다.' },
      { part: 'k5', slot: '오른쪽 발목', title: '카이저 5호 → 오른쪽 발목', body: '카이저 5호가 오른쪽 발목을 구성합니다.' },
      { part: 'k1', slot: '앞 스커트', title: '카이저 1호 → 앞 스커트', body: '카이저 1호가 스커트 앞쪽에 붙습니다.' },
      { part: 'carrier', slot: '날개·머리 장식', title: '카이저 캐리어 → 날개·머리 장식', body: '카이저 캐리어의 날개와 머리 장식이 장착됩니다.' }
    ],
    finalTitle: '그레이트 마이트가인', finalBody: '전고 34.6m(두정고 30.5m), 중량 187.1t로 역대 그레이트 합체 용자 중 가장 큽니다. 마이트거너가 퍼펙트 캐논으로 변형해 퍼펙트 모드가 됩니다.',
    finalCallouts: [{ at: [474, 140], to: [620, 110], text: { ko: '전고 34.6m · 187.1t' } }],
    sources: [S('마이트카이저', '구성 (그레이트 합체 위치)'), S('그레이트 마이트가인', '특징 · 정보상자')]
  },
  {
    id: 'guard-diver-structure', series: 'might-gaine', subject: 'guard-diver',
    title: '가드 다이버 긴급 4체합체 구조',
    summary: '다이버즈 4대가 가드 다이버의 어느 부위를 맡는지 색으로 나눈 구조도입니다.',
    intro: '가드 다이버는 파이어·폴리스·제트·드릴 다이버가 합체한 구조용 용자입니다.',
    parts: [
      { code: 'fire', unit: 'fire-diver', label: '파이어 다이버 · 상반신(머리·팔·가슴)', short: '파이어', color: '#ff5d5d', regions: ['head', 'chest', 'shoulderL', 'shoulderR', 'armL', 'armR'], apart: [0, -30, 0.9] },
      { code: 'police', unit: 'police-diver', label: '폴리스 다이버 · 허리·허벅지', short: '폴리스', color: '#4fd1ff', regions: ['waist', 'thighL', 'thighR'], apart: [-250, 150] },
      { code: 'jet', unit: 'jet-diver', label: '제트 다이버 · 왼쪽 다리', short: '제트', color: '#9be15d', regions: ['legL'], apart: [-220, 10] },
      { code: 'drill', unit: 'drill-diver', label: '드릴 다이버 · 오른쪽 다리', short: '드릴', color: '#f6b73c', regions: ['legR'], apart: [220, 10] }
    ],
    sequence: [
      { part: 'jet', slot: '왼쪽 다리', title: '제트 다이버 → 왼쪽 다리', body: '제트기에서 변형하는 제트 다이버가 왼쪽 다리가 됩니다.' },
      { part: 'drill', slot: '오른쪽 다리', title: '드릴 다이버 → 오른쪽 다리', body: '드릴 탱크 드릴 다이버가 오른쪽 다리가 됩니다. 오른발 드릴은 다이버 기믈렛에 쓰입니다.' },
      { part: 'police', slot: '허리·허벅지', title: '폴리스 다이버 → 허리', body: '순찰차 폴리스 다이버가 허리에서 허벅지까지(골반)를 맡습니다.' },
      { part: 'fire', slot: '상반신', title: '파이어 다이버 → 상반신', body: '고가 사다리 소방차 파이어 다이버가 머리·팔·가슴을 맡고 인격이 됩니다.' }
    ],
    finalTitle: '가드 다이버', finalBody: '구조용 용자. 대표 기술은 하이드로 캐논(초고압 물대포)입니다.',
    sources: [S('다이버즈', '각 멤버 구성원 및 합체')]
  },
  {
    id: 'tri-bomber-structure', series: 'might-gaine', subject: 'tri-bomber',
    title: '트라이 봄버 맹수 3체합체 구조',
    summary: '봄버즈 3대가 트라이 봄버의 어느 부위를 맡는지 색으로 나눈 구조도입니다.',
    intro: '트라이 봄버는 라이온 봄버·다이노 봄버·버드 봄버가 합체한 파워형 용자입니다.',
    parts: [
      { code: 'lio', unit: 'lio-bomber', label: '라이온 봄버 · 머리·가슴', short: '라이온', color: '#f6b73c', regions: ['head', 'chest'], apart: [0, -30, 0.9] },
      UNK('unk', ['waist'], '허리 · 담당 기체 확인 중'),
      { code: 'dino', unit: 'dino-bomber', label: '다이노 봄버 · 오른팔·오른쪽 다리', short: '다이노', color: '#9be15d', regions: ['shoulderR', 'armR', 'thighR', 'legR'], apart: [230, 10] },
      { code: 'bird', unit: 'bird-bomber', label: '버드 봄버 · 왼팔·왼쪽 다리', short: '버드', color: '#4fd1ff', regions: ['shoulderL', 'armL', 'thighL', 'legL'], apart: [-230, 10] }
    ],
    sequence: [
      { part: 'lio', slot: '머리·가슴', title: '라이온 봄버 → 머리·가슴', body: '리더 라이온 봄버가 머리와 가슴을 맡습니다. 허리 부분의 담당 기체는 출처에 없어 회색 점선으로 두었습니다.' },
      { part: 'dino', slot: '오른쪽', title: '다이노 봄버 → 오른팔·오른쪽 다리', body: '다이노 봄버가 오른팔과 오른쪽 다리를 맡습니다.' },
      { part: 'bird', slot: '왼쪽', title: '버드 봄버 → 왼팔·왼쪽 다리', body: '버드 봄버가 왼팔과 왼쪽 다리를 맡습니다.' }
    ],
    finalTitle: '트라이 봄버', finalBody: '봄버즈 3대의 5배 파워를 내는 격투형 용자입니다.',
    sources: [S('봄버즈', '트라이 봄버')]
  },
  {
    id: 'battle-bomber-structure', series: 'might-gaine', subject: 'battle-bomber',
    title: '배틀 봄버 맹수 4단 합체 구조',
    summary: '혼 봄버가 강화 파츠로 나뉘어 트라이 봄버에 붙는 위치를 보여 주는 구조도입니다.',
    intro: '배틀 봄버는 트라이 봄버를 바탕으로 혼 봄버가 머리·오른쪽 어깨 무장·가슴 장식판·날개로 나뉘어 상반신에 붙은 형태입니다.',
    parts: [
      { code: 'tri', unit: 'tri-bomber', label: '트라이 봄버 · 기본 몸체', short: '트라이 봄버', color: '#f6b73c', regions: ['chest', 'shoulderL', 'armL', 'armR', 'waist', 'thighL', 'thighR', 'legL', 'legR'], apart: [0, 30, 0.9] },
      { code: 'horn', unit: 'horn-bomber', label: '혼 봄버 · 머리·오른쪽 어깨 무장·가슴 장식판·날개', short: '혼', color: '#ff5d5d', regions: ['head', 'shoulderR', 'chestOrn', 'wingL', 'wingR'], apart: [230, -40] }
    ],
    sequence: [
      { part: 'tri', slot: '기본 몸체', title: '트라이 봄버 → 기본 몸체', body: '비룡에게 당한 뒤 개수된 트라이 봄버가 바탕이 됩니다.' },
      { part: 'horn', slot: '강화 파츠', title: '혼 봄버 → 강화 파츠', body: '혼 봄버가 머리, 오른쪽 어깨 무장(배틀 런처), 가슴 장식판, 날개로 나뉘어 상반신에 붙습니다.' }
    ],
    finalTitle: '배틀 봄버', finalBody: '주력 무장이자 필살기는 오른쪽 어깨의 배틀 런처입니다.',
    sources: [S('봄버즈', '배틀 봄버')]
  }
];
