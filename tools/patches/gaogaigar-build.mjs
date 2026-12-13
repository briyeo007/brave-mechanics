// 용자왕 가오가이가 (국내 방영명: 사자왕 가오가이거) TV판 데이터 생성
// 근거: 나무위키(우선) · 위키백과 일본어판/한국어판(교차 확인)
import fs from 'node:fs';
import { ko, sp, W, dub, namuRefs, writeJSON, activateSeries, validateSeries } from './build-lib.mjs';
import { applyCleanup } from './gaogaigar-2026-12-14.mjs';
import { addCharacters } from './gaogaigar-chars-2026-12-14.mjs';

const N = namuRefs({
  main: '용자왕 가오가이가', chars: '용자왕 가오가이가/등장인물', galeon: '갈레온', ggg: '가오가이가', gaomachine: '가오 머신', star: '스타 가오가이가',
  hyoryu: '빙룡(용자왕 가오가이가)', enryu: '염룡(용자왕 가오가이가)', choryujin: '초룡신', gekiryujin: '격룡신', furyu: '풍룡', rairyu: '뇌룡',
  volfogg: '볼포그', bigvolfogg: '빅 볼포그', gunmachine: '건머신', gundober: '건도벨', gungle: '건글', goldymarg: '골디마그', hammer: '골디언 해머',
  mic: '마이크 사운더스', kingj: '킹 제이더', jark: '제이 아크', soldat: '솔다토 J-002', genshu: '기계31원종', zonder: '존더', zlist: '존더/목록',
  shitenno: '기계사천왕', pasder: '파스다', genryujin: '환룡신', kouryujin: '강룡신', guy: '시시오 가이', mamoru: '아마미 마모루', mikoto: '우츠기 미코토', taiga: '타이가 코타로',
  hana: '하츠노 하나', ikumi: '카이도 이쿠미', geki: '휴마 게키', leo: '시시오 레오', swan: '스완 화이트', ushiyama: '우시야마 카즈오', raiga: '시시오 라이가'
});
const K = (v) => dub({ kbs: v });
const kw = (v) => sp('power', '최대 출력', v, 'kW');

const units = [];
const U = (o) => { units.push({ side: 'ally', basis: 'secondary', verification: 'checking', group: ko('GGG (가츠 가츠 가츠)'), ...o }); return o; };

U({ id: 'galeon', name: { ko: '갈레온', ja: 'ギャレオン', en: 'Galeon' }, role: 'main', dubNames: K('가이거'),
  summary: ko('외계에서 온 사자형 로봇. 스스로 의지가 있지만 평소엔 GGG의 명령을 따릅니다. 내부 블랙박스에 오버 테크놀로지 정보가 기록되어 있으며, 2년 전 사고로 중상을 입은 시시오 가이를 구했습니다.'),
  forms: [{ id: 'lion', kind: 'beast', name: ko('사자 형태'), specs: [sp('height', '전고', 9.8, 'm'), sp('weight', '무게', 112.5, 't'), kw('120,000+'), sp('flight', '최고 비행 속도', '마하 2.5', '')] }],
  transformNote: ko('가이와 퓨전해 인간형 메카노이드 「가이가」(전고 23.5m)가 되고, 가오 머신과 파이널 퓨전해 가오가이가의 몸통이 됩니다.'),
  sources: [N('galeon', '개요 · 정보상자')] });
U({ id: 'gaigar', name: { ko: '가이가', ja: 'ガイガー', en: 'Guy-Gar' }, role: 'main', pilots: ['guy-shishioh'],
  summary: ko('사이보그 시시오 가이가 갈레온과 「퓨전」한 인간형 메카노이드. 가오 머신과 파이널 퓨전해 가오가이가가 됩니다.'),
  forms: [{ id: 'robot', kind: 'robot', name: ko('메카노이드'), specs: [sp('height', '전고', 23.5, 'm'), kw('185,000+'), sp('flight', '최고 비행 속도', '마하 1.0', '')] }],
  sources: [N('galeon', '정보상자 (가이가)')] });
for (const [id, nm, ja, en, desc, slot] of [
  ['liner-gao', '라이너 가오', 'ライナーガオー', 'Liner Gao', '신칸센 500계를 모델로 한 가오 머신. 바퀴를 바꿔 어떤 레일이든, 레일이 없는 땅이나 하늘도 달립니다. 앞의 만능 연결기로 적을 붙잡기도 합니다.', '양 어깨와 상완부. 파이널 퓨전 때 가이가 내부로 들어가는 유일한 가오 머신이라 실패 위험이 가장 큽니다.'],
  ['drill-gao', '드릴 가오', 'ドリルガオー', 'Drill Gao', '지중 이동용 드릴 전차. 보통 땅속에서 나타납니다.', '양 다리'],
  ['stealth-gao', '스텔스 가오', 'ステルスガオー', 'Stealth Gao', 'B-2 스텔스 폭격기를 모델로 한 가오 머신. 멀티 파일런에 미사일이나 다른 가오 머신을 실을 수 있습니다.', '등 날개와 하완부(팔뚝)']
]) U({ id, name: { ko: nm, ja, en }, role: 'support', group: ko('가오 머신 (국내명 가오 삼총사)'), summary: ko(desc), forms: [{ id: 'vehicle', kind: id === 'stealth-gao' ? 'jet' : 'vehicle', name: ko('비클') }], transformNote: ko('가오가이가 합체 위치: ' + slot + '.'), sources: [N('gaomachine', '구성')] });
U({ id: 'gaogaigar', name: { ko: '가오가이가', ja: 'ガオガイガー', en: 'GaoGaiGar' }, role: 'combination', isCombination: true, combineName: { ko: '파이널 퓨전', ja: 'ファイナルフュージョン' }, voiceKo: '강수진', dubNames: K('가오가이거'), pilots: ['guy-shishioh'],
  summary: ko('가이가와 가오 머신 3기가 파이널 퓨전한 슈퍼 메카노이드. 원거리 무장은 브로큰 매그넘뿐이고 근접 격투가 중심입니다. 존더 로보의 핵을 맨손으로 뽑아내는 「헬 앤드 헤븐」이 대표 기술입니다.'),
  members: [
    { unit: 'gaigar', slot: ko('몸통·머리 (가슴 사자 머리)'), color: '#f6b73c' },
    { unit: 'liner-gao', slot: ko('양 어깨·상완부'), color: '#4fd1ff' },
    { unit: 'drill-gao', slot: ko('양 다리'), color: '#ff5d5d' },
    { unit: 'stealth-gao', slot: ko('등 날개·하완부'), color: '#9be15d' }
  ],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '전고', 31.5, 'm'), sp('weight', '중량', 630.0, 't'), kw('7,500,000+'), sp('flight', '최고 비행 속도', '마하 3.0', '', { note: ko('보조 로켓 분사 시') })] }],
  combineNote: ko('파이널 퓨전은 GGG 본부(타이거 본부장)의 승인이 필요합니다. 라이너 가오가 양 어깨·상완부(가이가 내부로 진입), 드릴 가오가 양 다리, 스텔스 가오가 등 날개·하완부를 이룹니다(나무위키).'),
  weapons: W([
    ['브로큰 매그넘', '오른팔을 회전시켜 발사하는 로켓 펀치. 가오가이가의 유일한 원거리 무장.'],
    ['드릴 니', '양 무릎 드릴을 회전시켜 박는 니킥.'],
    ['프로텍트 셰이드', '방어 기술. 세부 설명은 확인 중입니다.'],
    ['헬 앤드 헤븐', '공격(헬)과 방어(헤븐)의 에너지를 합쳐 존더 로보의 핵을 뽑아내는 필살기.', { finisher: true }],
    ['디바이딩 드라이버', '공간을 일시적으로 갈라 전장을 만드는 툴.'],
    ['골디언 해머', '골디마그가 변형한 해머로 대상을 광자로 분해하는 최강 툴. 발동에 GGG 승인이 필요합니다.', { finisher: true, dub: { kbs: '정의의 황금망치 (승인 명령은 「황금 사막 작전」)' } }]
  ]),
  guides: ['gaogaigar-structure'],
  sources: [N('ggg', '정보상자 · 특징 · 무장'), N('gaomachine', '구성'), N('main', '해외 공개 › 대한민국')] });
U({ id: 'stealth-gao-2', name: { ko: '스텔스 가오 II', ja: 'ステルスガオーII', en: 'Stealth Gao II' }, role: 'support', group: ko('가오 머신 (국내명 가오 삼총사)'),
  summary: ko('원종 침공 뒤 우주전을 위해 스텔스 가오에 울테크 엔진 추진 탱크와 팬텀 링·월 링을 단 기체. 거대한 탱크 때문에 스텔스 능력은 잃었습니다.'), forms: [{ id: 'jet', kind: 'jet', name: ko('비클') }], sources: [N('gaomachine', '스텔스 가오 II')] });
U({ id: 'star-gaogaigar', name: { ko: '스타 가오가이가', ja: 'スターガオガイガー', en: 'Star GaoGaiGar' }, role: 'combination', isCombination: true, dubNames: K('스타 가오가이거'),
  summary: ko('스텔스 가오 대신 스텔스 가오 II와 파이널 퓨전한 우주전용 형태. 팬텀 링을 쓴 브로큰 매그넘 강화판 「브로큰 팬텀」(국내명 매그넘 핵 펀치)을 씁니다. 초기 기획의 「그레이트 가오가이가」는 감독 뜻에 따라 이 형태로 바뀌었습니다.'),
  members: [{ unit: 'gaigar', slot: ko('몸통'), color: '#f6b73c' }, { unit: 'liner-gao', slot: ko('양 어깨·상완부'), color: '#4fd1ff' }, { unit: 'drill-gao', slot: ko('양 다리'), color: '#ff5d5d' }, { unit: 'stealth-gao-2', slot: ko('등 날개·하완부·추진 탱크'), color: '#9be15d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [kw('3.8×10⁹')] }],
  weapons: W([['브로큰 팬텀', '팬텀 링으로 강화한 브로큰 매그넘.', { dub: { kbs: '매그넘 핵 펀치' } }]]),
  sources: [N('star', '개요 · 무장'), N('gaomachine', '스텔스 가오 II')] });

// 용신로보 · 볼포그 · 골디마그
for (const [id, nm, ja, en, kdub, desc, doc] of [
  ['hyoryu', '빙룡', null, 'Hyoryu', '블루건', '형식 번호 GBR-2. 크레인차로 변형하는 용신로보의 맏이(용자 시리즈 마지막 크레인형).', 'hyoryu'],
  ['enryu', '염룡', null, 'Enryu', '레드건', '형식 번호 GBR-3. 소방차로 변형하는 용신로보(용자 시리즈 마지막 소방차형). 빙룡보다 5초 늦게 기동한 차남이며, 미러 실드를 가집니다.', 'enryu'],
  ['furyu', '풍룡', null, 'Furyu', '윈드건', '형식 번호 GBR-6. 중국과학성에서 GGG로 온 용신로보로 레미콘 트럭으로 변형합니다. 국내명 윈드 드래건(윈드건).', 'furyu'],
  ['rairyu', '뇌룡', null, 'Rairyu', '플래쉬건', '형식 번호 GBR-7. 중국과학성에서 GGG로 온 용신로보로 덤프트럭으로 변형합니다. 국내명 플래시 드래건(플래시건).', 'rairyu']
]) U({ id, name: { ko: nm, ...(ja ? { ja } : {}), en }, role: 'support', group: ko('용신로보'), dubNames: K(kdub), summary: ko(desc), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('비클') }, { id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: [kw(id === 'hyoryu' || id === 'enryu' ? '225,000+' : '340,000')] }], sources: [N(doc, '개요 · 정보상자')] });
U({ id: 'choryujin', name: { ko: '초룡신', ja: '超竜神', en: 'Choryujin' }, role: 'combination', group: ko('용신로보'), isCombination: true, combineName: ko('심메트리컬 도킹'), dubNames: K('썬더 바이킹'),
  summary: ko('빙룡과 염룡이 심메트리컬 도킹한 로봇. 국내판 합체 구호는 「블루건, 레드건, 좌우로 합체!」. 인격은 두 인격을 합쳐 나눈 듯해 목소리는 염룡, 말투는 빙룡에 가깝습니다. 출력은 GGG 최고치지만 구조용이라 무장이 빈약하고, 이레이저 헤드로 존더 로보의 폭발을 우주로 보내는 지원을 맡습니다.'),
  members: [{ unit: 'hyoryu', slot: ko('좌우 반신 중 한쪽'), color: '#4fd1ff' }, { unit: 'enryu', slot: ko('좌우 반신 중 한쪽'), color: '#ff5d5d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [kw('6,000,000+')] }],
  weapons: W([['더블 건', '팔의 멜팅 건·프리징 건 교차 사격.'], ['더블 라이플', '허리의 멜팅·프리징 라이플(후에 울테크 라이플).'], ['더블 톤파', '크레인 톤파와 래더 톤파.'], ['미러 실드', '염룡의 가슴 방패. 에너지 병기를 집속·반사.'], ['이레이저 헤드', '폭발 에너지를 우주로 보내는 툴.']]),
  guides: ['choryujin-structure'],
  sources: [N('choryujin', '개요 · 특징 · 무장')] });
U({ id: 'gekiryujin', name: { ko: '격룡신', ja: '撃龍神', en: 'Gekiryujin' }, role: 'combination', group: ko('용신로보'), isCombination: true, combineName: ko('심메트리컬 도킹'), dubNames: K('썬더 카이저'),
  summary: ko('풍룡(국내명 윈드건)과 뇌룡(국내명 플래쉬건)의 싱크로율이 90% 이상일 때 심메트리컬 도킹으로 합체하는 로봇.'),
  members: [{ unit: 'furyu', slot: ko('좌우 반신 중 한쪽'), color: '#9be15d' }, { unit: 'rairyu', slot: ko('좌우 반신 중 한쪽'), color: '#f6b73c' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [kw('9,500,000+')] }],
  weapons: W([['실드형 방전기', '뇌룡에게서 이어받아 가슴판의 방패가 됩니다.'], ['믹서 건틀릿', '풍룡에게서 이어받은 오른팔 대체 무장. 공기탄과 회오리를 쏩니다.']]),
  guides: ['gekiryujin-structure'],
  sources: [N('gekiryujin', '개요 · 무장')] });
U({ id: 'genryujin', name: { ko: '환룡신', en: 'Genryujin' }, role: 'combination', group: ko('용신로보'), isCombination: true, combineName: ko('심메트리컬 도킹'), dubNames: K('썬더 마커스'), voiceKo: '김익태',
  summary: ko('빙룡과 뇌룡의 싱크로율이 200%에 이르렀을 때 용기로 심메트리컬 도킹에 성공한 로봇. 주도권은 빙룡에게 있어 초룡신처럼 냉정침착합니다. 46화 아이캐치 기준 싱크로율 180~200% 이상.'),
  members: [{ unit: 'hyoryu', slot: ko('좌우 반신 중 한쪽'), color: '#4fd1ff' }, { unit: 'rairyu', slot: ko('좌우 반신 중 한쪽'), color: '#f6b73c' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('width', '전폭', 18.0, 'm'), sp('power', '최대 출력', null, '', { note: ko('측정 불가') })] }],
  sources: [N('genryujin', '개요')] });
U({ id: 'kouryujin', name: { ko: '강룡신', en: 'Kouryujin' }, role: 'combination', group: ko('용신로보'), isCombination: true, combineName: ko('심메트리컬 도킹'),
  summary: ko('더 파워의 힘을 지닌 염룡과 풍룡의 싱크로율이 200%에 이르렀을 때 심메트리컬 도킹에 성공한 로봇. 원래 합체 프로그램이 없었지만, 빙룡이 동형기끼리 합체하자고 제안해 성공했습니다. 측정 불가의 파워를 냅니다.'),
  members: [{ unit: 'enryu', slot: ko('좌우 반신 중 한쪽'), color: '#ff5d5d' }, { unit: 'furyu', slot: ko('좌우 반신 중 한쪽'), color: '#9be15d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('width', '전폭', 18.0, 'm'), sp('power', '최대 출력', null, '', { note: ko('측정 불가') })] }],
  sources: [N('kouryujin', '개요')] });
U({ id: 'volfogg', name: { ko: '볼포그', ja: 'ボルフォッグ', en: 'Volfogg' }, role: 'support', group: ko('GGG 첩보부'),
  summary: ko('GGG 첩보부 소속의 초AI 비클 로봇(소형 경찰차). 건머신 2대를 원격 조작합니다. 국내판에서는 「보라돌이 로봇」이라 불리기도 했습니다.'), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('소형 경찰차') }, { id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: [sp('height', '전고', 10.7, 'm'), kw('100,000+')] }], sources: [N('volfogg', '개요 · 정보상자')] });
U({ id: 'gun-dober', name: { ko: '건도벨', ja: 'ガンドーベル', en: 'Gun Dober' }, role: 'support', group: ko('GGG 첩보부 · 건머신'), dubNames: K('건호버'), summary: ko('볼포그를 지원하는 소형 건머신(드론). 초AI 없이 볼포그가 원격 조작합니다. 건머신 2대는 헬기와 오토바이이며, 건도벨이 어느 쪽인지는 열람한 서술에서 확인 중입니다.'), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('비클') }], sources: [N('volfogg', '개요'), N('gundober', '개요')] });
U({ id: 'gun-gle', name: { ko: '건글', ja: 'ガングルー', en: 'Gun Glue' }, role: 'support', group: ko('GGG 첩보부 · 건머신'), dubNames: K('헬리거'), summary: ko('볼포그를 지원하는 소형 건머신(드론). 건머신 2대는 헬기와 오토바이이며, 건글이 어느 쪽인지는 확인 중입니다.'), forms: [{ id: 'vehicle', kind: 'vehicle', name: ko('비클') }], sources: [N('volfogg', '개요'), N('gungle', '개요')] });
U({ id: 'big-volfogg', name: { ko: '빅 볼포그', ja: 'ビッグボルフォッグ', en: 'Big Volfogg' }, role: 'combination', group: ko('GGG 첩보부'), isCombination: true, combineName: { ko: '삼신일체 (국내판 거인합체)', ja: '三身一体' },
  summary: ko('볼포그와 건머신 2대가 「삼신일체」(국내판 「거인합체」)로 합체한 전투 형태. 작은 덩치 덕에 지하·시가지 같은 좁은 곳에서 강합니다. 소형 경찰차가 20m가 넘는 몸통·다리가 되는 등 브라이싱크론이 극심합니다.'),
  members: [{ unit: 'volfogg', slot: ko('동체·다리'), color: '#a78bfa' }, { unit: 'gun-dober', slot: ko('오른팔'), color: '#4fd1ff' }, { unit: 'gun-gle', slot: ko('왼팔'), color: '#f6b73c' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [kw('1,000,000+ (총합)')] }],
  weapons: W([['4000 매그넘', '건도벨 배기구에서 쏘는 주력 견제 무장.', { dub: { kbs: '거인 기관포' } }], ['초분신살법', '미러 코팅 상태로 분리·합체를 반복하며 공격.', { finisher: true }]]),
  guides: ['big-volfogg-structure'],
  sources: [N('bigvolfogg', '개요 · 특징 · 무장')] });
U({ id: 'goldymarg', name: { ko: '골디마그', ja: 'ゴルディーマーグ', en: 'Goldymarg' }, role: 'support', group: ko('GGG'),
  summary: ko('해머 툴 「골디언 해머」로 변형하는 용자 로봇. 가오가이가의 양팔을 못 쓰는 약점을 보완합니다.'), forms: [{ id: 'robot', kind: 'robot', name: ko('로봇 형태'), specs: [kw('750,000')] }, { id: 'hammer', kind: 'weapon', name: ko('골디언 해머 (마그 핸드와 함께)') }],
  sources: [N('goldymarg', '개요'), N('hammer', '개요')] });
U({ id: 'mic-sounders', name: { ko: '마이크 사운더스 13세', ja: 'マイク・サウンダース13世', en: 'Mic Sounders the 13th' }, role: 'support', group: ko('GGG (미국 출신)'),
  summary: ko('미국에서 온 음악 로봇. 평소의 코스모 로보 모드에서 인간형 「붐 모드」로 변형하며, 프로텍트가 걸려 있었습니다. 인격 베이스는 스완 화이트의 오빠 스탤리언입니다. 기타 툴로 디스크를 연주해 기계를 마비시키는 등 음향 공격을 합니다.'),
  forms: [{ id: 'cosmo', kind: 'robot', name: ko('코스모 로보 모드') }, { id: 'boom', kind: 'robot', name: ko('붐 로봇 모드'), specs: [kw('155,000')] }],
  sources: [N('mic', '개요 · 특징 · 붐 로봇 모드')] });
U({ id: 'j-ark', name: { ko: '제이 아크', ja: 'Jアーク', en: 'J-Ark' }, side: 'neutral', role: 'support', group: ko('삼중련 태양계'), summary: ko('솔다토 J가 함장인 함선. 킹 제이더로 합체합니다.'), forms: [{ id: 'ship', kind: 'vehicle', name: ko('함선'), specs: [sp('length', '전장', 107, 'm')] }], sources: [N('jark', '개요'), N('kingj', '제원')] });
U({ id: 'king-j-der', name: { ko: '킹 제이더', ja: 'キングジェイダー', en: 'King J-Der' }, side: 'neutral', role: 'combination', group: ko('삼중련 태양계'), isCombination: true, pilots: ['soldat-j'],
  summary: ko('제이 아크와 제이더가 합체한 거대 전함 용자(전고 101m). 캡틴 샤크 이후 두 번째 우주전함 용자로, 적이었다가 협력하는 가오가이가의 라이벌입니다. 주력 무기가 양팔에 몰려 있어 팔을 못 쓰면 전투력이 크게 떨어집니다.'),
  members: [{ unit: 'j-ark', slot: ko('주체'), color: '#ff5d5d' }],
  forms: [{ id: 'combined', kind: 'combined', name: ko('합체 형태'), specs: [sp('height', '신장', 101, 'm'), sp('weight', '중량', 33700, 't', { note: ko('제이쿼스 980t 포함') }), sp('power', '출력', '243,750,000', 'kW')] }, { id: 'jder', kind: 'robot', name: ko('제이더'), specs: [sp('height', '전장', 25.3, 'm'), sp('weight', '중량', 204, 't')] }],
  weapons: W([['반중간자포', '제이버드 상부 8문. 원자 구조를 붕괴시키는 주포.'], ['제이쿼스', '불새 모양으로 날아가는 활 무장.', { dub: { kbs: '날아라 불새' } }]]),
  sources: [N('kingj', '개요 · 특징 · 제원 · 장비')] });

// 적
const E = (o) => U({ side: 'enemy', group: ko('존더리안'), ...o });
E({ id: 'pasder', name: { ko: '파스다', ja: 'パスダー', en: 'Pasder' }, role: 'leader', dubNames: K('데블 마스터'), summary: ko('EI-01. 존더리안의 수장으로 알려졌지만 실제로는 기계31원종의 첨병이었습니다. 국내판은 EI 명칭을 빼고 「데블 마스터」로 바꿨습니다.'), sources: [N('pasder', '개요'), N('zlist', 'EI-01')] });
for (const [id, nm, ei] of [['pizza', '핏짜', 'EI-26 (정체는 솔다토 J)'], ['penchinon', '펜치논', 'EI-27'], ['polonaise', '폴로네즈', 'EI-28'], ['primada', '프리마다', 'EI-29']])
  E({ id: `ggg-${id}`, name: { ko: nm }, role: 'villain-mech', group: ko('기계사천왕'), summary: ko(`${ei}. 파스다 휘하 기계사천왕의 한 명.`), sources: [N('shitenno', '구성'), N('zlist', ei)] });
E({ id: 'machine-primevals', name: { ko: '기계31원종', ja: '機界31原種', en: 'Machine Primevals' }, role: 'final_boss', group: ko('기계31원종'),
  summary: ko('후반부(31화~)에 지구권에 직접 내습한 진정한 적 31기. 늑골원종·간장원종처럼 신체 부위 이름을 가지며, 국내판에서는 번호로 부릅니다(「젠타 전사 31」).'), sources: [N('genshu', '개요 · 목록'), N('main', '줄거리')] });
const zonders = [
  ['EI-02', '도청 출입 건설업자 코다카라야마 킨조(국내판 한심해)가 소체.'], ['EI-03', '악역 프로레슬러 봄버 사신(국내판 불타는 저승사자 하데스)이 소체.'], ['EI-04&05', '지친 철도 동호인 청년이 소체. 목성탐사용 스페이스 셔틀(EI-05)로 진화.'],
  ['EI-06', '트럭 운전수가 소체.'], ['EI-07', '유조선 선장이 소체.'], ['EI-08', '빚을 지고 도망치던 국회의원(국내판 조돈만)이 소체.'], ['EI-09', '무기력한 샐러리맨(추정)이 소체.'],
  ['EI-10', '피자 배달부가 소체. 사람 형태와 존더화를 오가는 드문 사례.'], ['EI-11', '심해잠수정 전문가(국내판 오만해)가 소체.'], ['EI-12', '입자가속기 이졸데 설계자 노자키 토오루(국내판 알렉세이)가 소체.'],
  ['EI-13', '해양유원지 마스코트 인형탈 알바 청년이 소체.'], ['EI-14', '전략게임 마니아 미군 병사(국내판 마이클)가 소체.'], ['EI-15', '가오 머신과 융합한 가오 존더.'], ['EI-16', '재수생이 소체(열차포 존더).'],
  ['EI-17', '소체 인간이 등장하는 존더.'], ['EI-18', '우주개발공단 직원이 소체.'], ['EI-19', '초등학교 교감이 소체.'], ['EI-20', '중력 조작 연구자 히라타 아키코(국내판 명석한)가 소체.'], ['EI-21', '폭격기 시뮬레이션 게임을 하던 남자가 소체.'],
  ['EI-22', '기상캐스터가 소체.'], ['EI-23', '아이스크림 장수가 소체.'], ['EI-24', '출근 시간대 승객이 지시를 듣지 않아 존더화한 사례.'], ['EI-25', '바닷가에서 놀던 소년 토오루가 소체.'],
  ['EI-30~71', '만리장성 관광객 전원이 소체가 된 대량 존더.'], ['EI-74', '방송국 PD가 소체.']
];
zonders.forEach(([ei, desc]) => E({ id: `ggg-zonder-${ei.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, name: { ko: `존더 ${ei}`, en: `Zonder ${ei}` }, role: 'grunt', summary: ko(desc), sources: [N('zlist', ei)] }));

// 인물
const C = [];
const P = (o) => C.push({ verification: 'checking', ...o });
P({ id: 'guy-shishioh', name: { ko: '시시오 가이', ja: '獅子王 凱', en: 'Guy Shishioh' }, side: 'ally', role: 'protagonist', voiceKo: { kbs: '강수진' }, dubNames: K('가이'), related: ['gaigar', 'gaogaigar'],
  desc: ko('우주왕복선 사고로 중상을 입은 뒤 사이보그가 된 GGG 기동대 대장. 갈레온과 퓨전해 가이가, 가오가이가가 됩니다. 국내판 강수진의 열혈 연기가 호평받았습니다.'), sources: [N('guy', '개요'), N('main', '해외 공개 › 대한민국')] });
P({ id: 'mamoru-amami', name: { ko: '아마미 마모루', ja: '天海 護', en: 'Mamoru Amami' }, side: 'ally', role: 'protagonist', dubNames: K('장한별'), desc: ko('작품의 또 다른 주인공인 소년. 존더 핵을 인간으로 되돌리는 「정화(浄解)」를 합니다.'), sources: [N('mamoru', '개요')] });
P({ id: 'mikoto-utsugi', name: { ko: '우츠기 미코토', ja: '卯都木 命', en: 'Mikoto Utsugi' }, side: 'ally', role: 'other', dubNames: K('리카'), desc: ko('GGG 오퍼레이터. 고등학교 시절부터 가이와 사귄 연인이며, 파스다 낙하 충격으로 부모를 잃었습니다.'), sources: [N('mikoto', '개요')] });
P({ id: 'kotaro-taiga', name: { ko: '타이가 코타로', ja: '大河 幸太郎', en: 'Kotaro Taiga' }, side: 'ally', role: 'other', voiceKo: { kbs: '이정구' }, dubNames: K('타이거 본부장'), desc: ko('GGG 장관. 파이널 퓨전과 골디언 해머 발동을 승인합니다. 국내판 「황금사막작전을 시작한다!」 대사로 유명합니다.'), sources: [N('taiga', '개요'), N('main', '해외 공개 › 대한민국')] });
P({ id: 'hana-hatsuno', name: { ko: '하츠노 하나', ja: '初野 華', en: 'Hana Hatsuno' }, side: 'ally', role: 'other', dubNames: K('새롬'), desc: ko('마모루의 소꿉친구이자 또 다른 히로인. 일반인 중 마모루의 정체를 가장 먼저 알아차렸습니다.'), sources: [N('hana', '개요')] });
P({ id: 'ikumi-kaido', name: { ko: '카이도 이쿠미', ja: '戒道 幾巳', en: 'Ikumi Kaido' }, side: 'neutral', role: 'other', dubNames: K('하늘'), desc: ko('마모루의 반 친구인 과묵한 소년(4화 첫 등장). 염력으로 존더를 격퇴하는 등 수상한 행동을 보입니다.'), sources: [N('ikumi', '개요')] });
P({ id: 'geki-hyuma', name: { ko: '휴마 게키', en: 'Geki Hyuma' }, side: 'ally', role: 'other', dubNames: K('아파치'), desc: ko('GGG 대원. 이름은 퓨마와 다그온의 쿠로이와 게키에서 왔습니다.'), sources: [N('geki', '개요')] });
P({ id: 'leo-shishioh', name: { ko: '시시오 레오', en: 'Leo Shishioh' }, side: 'ally', role: 'other', dubNames: K('레오 박사'), desc: ko('GGG 초대 슈퍼바이저이자 세계 10대 두뇌의 한 명. 가이의 아버지입니다.'), sources: [N('leo', '개요'), N('main', '설정')] });
P({ id: 'raiga-shishioh', name: { ko: '시시오 라이가', en: 'Raiga Shishioh' }, side: 'ally', role: 'other', dubNames: K('라이거 박사'), desc: ko('GGG 기술개발 담당이자 세계 10대 두뇌.'), sources: [N('raiga', '개요'), N('main', '설정')] });
P({ id: 'kazuo-ushiyama', name: { ko: '우시야마 카즈오', en: 'Kazuo Ushiyama' }, side: 'ally', role: 'other', dubNames: K('태산'), desc: ko('용자 로봇과 툴 관리를 맡는 GGG 대원. 밀리터리 마니아입니다.'), sources: [N('ushiyama', '개요')] });
P({ id: 'swan-white', name: { ko: '스완 화이트', ja: 'スワン・ホワイト', en: 'Swan White' }, side: 'ally', role: 'other', desc: ko('시시오 레오 박사의 조수로 GGG 기술 개발에 크게 기여한 천재. 마이크 사운더스 13세 인격의 원본인 스탤리언 화이트의 동생입니다.'), sources: [N('swan', '개요'), N('mic', '붐 로봇 모드')] });
P({ id: 'soldat-j', name: { ko: '솔다토 J-002', ja: 'ソルダートJ', en: 'Soldat J-002' }, side: 'neutral', role: 'other', voiceKo: { kbs: '이정구' }, dubNames: K('솔리타드 J'), related: ['king-j-der', 'j-ark'],
  desc: ko('삼중련 태양계의 전사로 제이 아크 함장. 기계사천왕 핏짜(EI-26)의 정체입니다(위키백과 일본어판 「ピッツア / ソルダートJ」). 사이보그 009의 002 오마주이며, 국내판 성우 기용에는 미스캐스팅이라는 의견도 있습니다.'), sources: [N('soldat', '개요'), N('main', '해외 공개 › 대한민국')] });

const d = {
  id: 'gaogaigar',
  nameNote: ko('기본 표시 이름은 KBS 더빙판(사자왕 가오가이거) 명칭이며 원작 음역을 함께 적습니다. 국내판은 일본풍 이름과 일부 영어 기술명을 로컬라이징했고, 「용자」를 「영웅」으로 번역했습니다.'),
  overview: {
    primaryDub: 'kbs',
    synopsis: ko('2005년, 지구에 나타난 기계 생명체 「존더」에 맞서 UN 산하 지구방위기구 GGG가 싸웁니다. 사고로 사이보그가 된 시시오 가이는 외계의 사자 로봇 갈레온과 퓨전하고, 가오 머신과 파이널 퓨전해 가오가이가가 됩니다. 후반에는 존더의 진짜 배후 기계31원종이 지구로 내습합니다.'),
    broadcast: { start: '1997-02-01', end: '1998-01-31', episodes: 49, network: { ko: '나고야 TV · TV 아사히 계열', ja: '名古屋テレビ・テレビ朝日系列' }, slot: { ko: '토요일 17:00 (일본 시간)' } },
    koreanReleases: [
      { version: 'kbs', label: ko('KBS판'), title: ko('사자왕 가오가이거'), channel: 'KBS 2TV', period: '1999-01-21 ~ 1999-07-07', note: ko('황금로봇 골드런 후속. 번역 허상희, 연출 김웅종. 주제가는 가사를 세 번 바꿨습니다. 투니버스·애니박스 등에서도 방영되었습니다.'), verification: 'checking', sources: [N('main', '해외 공개 › 대한민국'), { id: 'wp-ko-gaogaigar', locator: '정보상자 · 방송 일시' }] }
    ],
    production: ko('나고야 TV · 도큐 에이전시 · 선라이즈'),
    staff: [{ role: ko('감독'), name: '米たにヨシトモ' }, { role: ko('프로듀서'), name: '高橋良輔' }, { role: ko('캐릭터 디자인'), name: '木村貴宏' }, { role: ko('메카 디자인'), name: '大河原邦男' }, { role: ko('음악'), name: '田中公平' }],
    facts: [
      ko('용자 시리즈 8번째 작품이자 TV 아사히 계열 용자 시리즈의 마지막 작품입니다.'),
      ko('UN 산하 기관 GGG의 지구방위 이야기로, 기지·조직·메카 설정이 리얼로봇물에 가깝게 방대합니다. 과거 명작 로봇 애니메이션 오마주가 많습니다.'),
      ko('주역 메카가 검 대신 망치(골디언 해머)와 드라이버 같은 「툴」을 쓰고, 「용기」라는 단어를 직접 강조합니다.'),
      ko('구성: 1~26화(존더와의 싸움), 27~30화(분기점), 31~47화(기계31원종과의 결전), 48~49화(엑스트라 배틀).')
    ],
    basis: 'secondary', verification: 'checking',
    sources: [N('main', '개요 · 줄거리 · 특징 · 해외 공개'), { id: 'wp-ja-gaogaigar', locator: '정보상자' }]
  },
  characters: C, units,
  guides: ['gaogaigar-structure', 'choryujin-structure', 'gekiryujin-structure', 'big-volfogg-structure']
};
const others = new Set();
for (const f of fs.readdirSync('data/series')) if (f !== 'gaogaigar.json') for (const u of JSON.parse(fs.readFileSync('data/series/' + f, 'utf8')).units) others.add(u.id);
applyCleanup(d); // 2026-12-14 정리(악당 5명 등장인물로 이동, 이미지 없는 적군 로봇·태산 제외, 건머신 로봇 형태) — 다시 생성해도 같은 결과
addCharacters(d); // 2026-12-14 태산 복원·나유성(엔토우지 코스케) 추가
validateSeries(d, others);
writeJSON('data/series/gaogaigar.json', d);
activateSeries('gaogaigar', { sources: [{ id: 'wp-ja-gaogaigar', locator: '정보상자' }, N('main', '정보상자')] });
console.log('gaogaigar units', units.length, 'chars', C.length);
