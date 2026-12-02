// 로봇 「변형·합체 및 필살기 영상」을 지정 채널(GD-GX, @Great-Dagarn-GX)의 KBS·MBC판 영상으로 교체 (2026-12-02)
// - 지정 채널 전체 292편 중 제목에 KBS 또는 MBC가 들어간 43편을 조사했습니다.
//   오프닝·엔딩·AI 커버, 다른 작품(라이징오·캡틴 사우루스)을 빼면 용자 시리즈 로봇 영상 28편이고, 그중 27편을 연결합니다.
//   (제외: -B2kxtq6VGE 「[3D 4K] 드라이어스 [KBS판]」 — 3D 변환·장면 순서를 바꾼 46초 편집본이고, 같은 기체의 일반 KBS판 영상이 있음)
// - 각 영상의 YouTube 스토리보드(일정 간격 자동 캡처)를 직접 보고 등장하는 합체 형태를 모두 연결했습니다.
//   시작 시각은 자막(예: 「무장 합체」「3체 합체」) 또는 구간 경계(검은 화면 뒤 새 장면)로 확인한 경우에만 적습니다(startBasis: storyboard).
// - 기존 로봇 영상(일본어판 등 다른 채널·비 KBS/MBC 영상 204건)은 지우지 않고 backups/unit-videos-2026-12-02.json 에 전체 보존,
//   등록부의 removed 에도 간단한 기록을 남깁니다. 주제가(OP·ED)·홍보 영상은 건드리지 않습니다.
// 여러 번 실행해도 결과가 같습니다. 실행: node tools/patches/unit-videos-kbs.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const DATE = '2026-12-02';
const CHANNEL = 'GD-GX';
export const REASON = '지정 채널(GD-GX @Great-Dagarn-GX) KBS·MBC판 영상으로 교체 (2026-12-02). 원래 항목은 backups/unit-videos-2026-12-02.json 에 보존';
const TILED = '일부 구간은 화면을 여러 칸으로 나눠 반복한 편집이 들어 있습니다.';

// [영상 ID, 작품, 제목, 길이(초), 판, [[로봇ID, 시작(초)|null, 메모], ...], 영상 메모]
export const LIST = [
  ['UzJR-IgpHqc', 'fighbird', '선가드 [KBS판] [4K UHD 60F]', 250, 'KBS', [['fighbird', null, '선가드 합체'], ['armed-fighbird', 56, '0:56부터 무장 합체(1:16 「무장 합체」 자막)']], TILED],
  ['UmykuNw_CAA', 'fighbird', '슈퍼 선가드 [KBS판] [4K]', 154, 'KBS', [['granbird', null, '슈퍼 선가드 합체(0:28 자막)'], ['jet-granbird', 34, '0:36 「브레스터 제트」 자막, 0:48 「제트 합체」 → 전신무장 슈퍼 선가드']]],
  ['XI59lhdcaVM', 'fighbird', '그레이트 선가드 [KBS판] [4K UHD 60F]', 145, 'KBS', [['great-fighbird', null, '그레이트 선가드 합체·필살기']]],
  ['cVYhbcIX1YM', 'fighbird', '(슈퍼) 가디언 [KBS판] [4K]', 202, 'KBS', [['guardion', 12, '0:12부터 가드팀 폼 업(0:32 「3체 합체」, 0:36 「가디언」 자막). 0:00~0:11은 업로더 안내 화면'], ['super-guardion', 88, '1:24 구간 경계 뒤 1:28부터 가드 윙 합류·슈퍼 가디언']]],
  ['2iwYobc-xVQ', 'fighbird', '썬더 바론 [KBS판] [4K]', 177, 'KBS', [['thunder-baron', null, '썬더 바론 합체(0:40 자막)·필살기']]],
  ['wCVOsZDMwMA', 'fighbird', '드라이어스 [KBS판] [4K]', 356, 'KBS', [['drias', null, '데스 이글·데스 타이거·데스 드래곤 합체 → 드라이어스']]],
  ['j5FdSb_gxg0', 'might-gaine', '마이트 가인 [KBS판] [4K 블루레이 60F]', 239, 'KBS', [['might-gaine', null, '「렛츠 마이트가인」 합체·동륜검']], TILED],
  ['UjxznnREMiY', 'might-gaine', '마이트 카이저 [KBS판] [4K 블루레이 60F]', 104, 'KBS', [['might-kaiser', null, '마이트카이저 합체·무장']], TILED],
  ['MCXgIeogKdE', 'might-gaine', '그레이트 마이트 가인 [KBS판] [4K 블루레이 60F]', 357, 'KBS', [['great-might-gaine', null, '초특급 합체(1:10 완성)'], ['great-might-gaine-perfect', 160, '2:40 조준 화면부터 퍼펙트 캐논(2:10 「초전도포」 자막 뒤)']]],
  ['6clJzW3S1dg', 'might-gaine', '트라이 + 배틀 봄버 [KBS판] [4K 블루레이 60F]', 82, 'KBS', [['tri-bomber', null, '트라이 봄버 합체'], ['battle-bomber', 42, '0:40 구간 경계 뒤 0:42부터 혼 봄버 합류(1:02 「배틀 봄버」 자막)']]],
  ['4XmPRpHZpuE', 'might-gaine', '가드 다이버 [KBS판] [4K 블루레이 60F]', 58, 'KBS', [['guard-diver', null, '긴급 4체 합체(0:21 자막)·무장']]],
  ['Y8YWOS3vYLg', 'might-gaine', '블랙 마이트 가인 [KBS판] [4K 블루레이 60F]', 427, 'KBS', [['black-might-gaine', null, '블랙 마이트가인 합체·전투'], ['guard-diver', 70, '1:10부터 가드 다이버 전투 장면'], ['might-gaine', 220, '3:40부터 마이트가인과의 대결']]],
  ['b_ILrDxuDDA', 'might-gaine', '마이트가인 합체 방해 + 합체기 [KBS판] [4K 블루레이 60F]', 119, 'KBS', [['great-might-gaine', null, '합체 방해 장면'], ['guard-diver', 34, '0:34 합체 상태로 등장(「나머지도 미리 합체하고 옴」 자막)'], ['battle-bomber', 34, '0:34 합체 상태로 등장'], ['joint-dragon-fire', 64, '1:04부터 조인트 드래곤 파이어(합체기)']]],
  ['pg7dkA8ABMM', 'might-gaine', '비룡 [KBS판] [4K 블루레이]', 191, 'KBS', [['hiryu', null, '비룡 등장·변형'], ['might-gaine', 152, '2:32부터 마이트가인과의 전투']]],
  ['b0MWghemY8Q', 'might-gaine', '창룡 [KBS판] [4K 블루레이 60F]', 750, 'KBS', [['goryu', null, '영상 제목의 「창룡」은 굉룡 영상(같은 채널 일본어판 「Gouryuu」와 같은 길이·장면)'], ['might-kaiser', 30, '0:30부터 마이트카이저 전투'], ['great-might-gaine', 480, '8:00부터 그레이트 마이트가인']]],
  ['hQBZsyELOdU', 'j-decker', '제이데커 [MBC판] [4K 블루레이 60F]', 296, 'MBC', [['j-decker', null, '경찰 합체 제이데커(3:48 맥스 캐논 모드 포함)'], ['build-tiger', 54, '0:54부터 빌드 타이거 전투 장면']]],
  ['02wL3nm1lhA', 'j-decker', '제이데커 합체 방해 + 실패 [MBC판] [4K 블루레이 60F]', 211, 'MBC', [['j-decker', 4, '0:04부터 제이데커 합체 방해'], ['build-tiger', 44, '0:44 「빌드 타이거」 자막부터 합체 실패'], ['super-build-tiger', 116, '1:56 「슈퍼 빌드 타이거」 자막부터'], ['duke-fire', 152, '2:32 「슈퍼 빌드 타이거 + 듀크 파이어」 자막부터']]],
  ['YNqg8wFDmPw', 'j-decker', '듀크 파이어 [MBC판] [4K 블루레이]', 97, 'MBC', [['duke-fire', null, '구급 합체(0:22 자막)·파이어 소드']]],
  ['GxzXF62c33M', 'j-decker', '파이어 제이데커 [MBC판] [4K 블루레이]', 326, 'MBC', [['fire-j-decker', null, '그레이트 합체(1:10 자막), 5:05 맥스 캐논 모드']]],
  ['jbLNn_4n3P0', 'j-decker', '빌드 타이거 [MBC판] [4K 블루레이 60F]', 182, 'MBC', [['build-tiger', null, '건설 합체(1:00 자막)'], ['j-decker', 104, '1:44부터 제이데커 등장']]],
  ['NzrFzSSug4E', 'j-decker', '건맥스 아머 [MBC판] [4K UHD 60F]', 51, 'MBC', [['gunmax-armor', null, '체인지 → 건맥스 아머(0:06 자막)·리볼버·샷건']]],
  ['H47k_uFBaSY', 'goldran', '(스카이) 골드런 [KBS판] [2K QHD 60F]', 205, 'KBS', [['goldran', null, '황금 합체 골드런'], ['sky-goldran', 124, '2:04부터 스카이호크(소라카게) 합체 → 스카이 골드런']], TILED],
  ['TBUSM5k-IXk', 'goldran', '레온 카이저 [KBS판] [4K]', 105, 'KBS', [['leon-kaiser', null, '수왕 합체(0:54 자막)·무장']]],
  ['bycNFUKT8E4', 'goldran', '그레이트 골드런 [KBS판] [4K UHD 60F]', 172, 'KBS', [['great-goldran', null, '황금수합체(1:04 자막)·필살기']], TILED],
  ['sztaTtvuLxo', 'goldran', '(슈퍼) 실버리온 [KBS판] [4K UHD 60F]', 153, 'KBS', [['silverion', null, '실버 나이츠 폼 업 → 실버리온'], ['god-silverion', 80, '1:16 구간 경계 뒤 1:20부터 파이어 실버 합류 → 슈퍼 실버리온']], TILED],
  ['U_bGlHrRVtU', 'goldran', '캡틴 샤크 [KBS판] [4K UHD 60F]', 151, 'KBS', [['captain-shark', null, '캡틴 샤크 변형·무장, 1:28 하이퍼 갤럭티카 버스터 모드(어드벤저와 합체기)']]],
  ['-tPHL_rq23A', 'gaogaigar', '(스타) 가오가이거 [KBS판] [4K 블루레이 60F]', 522, 'KBS', [['gaogaigar', null, '파이널 퓨전(1:10 「가오가이거」 자막), 5:10 이후 골디언 해머'], ['star-gaogaigar', 130, '2:10부터 두 번째 파이널 퓨전(스텔스 가오 II) → 스타 가오가이거']], TILED]
];

export function newEntries() {
  const out = [];
  for (const [id, series, title, seconds, ver, units, extra] of LIST) {
    for (const [unit, start, memo] of units) {
      out.push({
        id, series, target: { type: 'unit', unit }, kind: 'anime', lang: 'ko', title, channel: CHANNEL, rights: 'unofficial',
        verifiedAt: DATE, available: 'ok', availableCheckedAt: DATE, seconds,
        ...(start ? { start, startBasis: 'storyboard' } : {}),
        note: { ko: `지정 채널 ${ver}판(국내 더빙) 장면 모음. ${memo}.${extra ? ` ${extra}` : ''}` }
      });
    }
  }
  return out;
}

/** 로봇 영상 교체: 지정 채널 KBS·MBC판이 아닌 로봇 영상은 removed 로 옮기고 새 목록을 넣습니다. */
export function replace(doc, add = newEntries(), keepIds = new Set()) {
  const isNew = (v) => v.channel === CHANNEL && / \[(KBS|MBC)판\]/.test(v.title || '') && v.lang === 'ko';
  const removed = [];
  doc.videos = (doc.videos || []).filter((v) => {
    if (v.kind === 'anime' && v.target?.type === 'unit' && !isNew(v) && v.rights !== 'user_designated' && !keepIds.has(v.id)) { removed.push(v); return false; }
    return true;
  });
  doc.removed ||= [];
  for (const v of removed) doc.removed.push({ id: v.id, date: DATE, series: v.series, title: v.title, unit: v.target.unit, reason: { ko: REASON } });
  const key = (v) => `${v.id}~${v.target?.unit}`;
  const has = new Set(doc.videos.map(key));
  let added = 0;
  for (const v of add) if (!has.has(key(v))) { doc.videos.push(v); has.add(key(v)); added++; }
  return { removed, added };
}

if (/unit-videos-kbs\.mjs$/.test(process.argv[1] || '')) {
  const doc = JSON.parse(readFileSync('data/videos.json', 'utf8'));
  const r = replace(doc);
  if (r.removed.length) {
    mkdirSync('backups', { recursive: true });
    const f = 'backups/unit-videos-2026-12-02.json';
    const prev = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).videos : [];
    writeFileSync(f, `${JSON.stringify({ _comment: '2026-12-02 지정 채널 KBS·MBC판으로 교체하기 전의 로봇 「변형·합체 및 필살기」 영상 전체(원래 항목 그대로). 되살리려면 data/videos.json 의 videos 에 다시 넣으세요.', videos: [...prev, ...r.removed] }, null, 2)}\n`);
  }
  doc._comment = doc._comment.replace(/로봇 영상은[^.]*\./, '로봇 영상은 「변형·합체 및 필살기」(kind: anime) 하나로, 지정 채널(GD-GX @Great-Dagarn-GX)의 KBS·MBC판(국내 더빙) 장면 모음만 등록합니다(2026-12-02).');
  writeFileSync('data/videos.json', `${JSON.stringify(doc, null, 2)}\n`);
  console.log(`기존 로봇 영상 → 백업·removed: ${r.removed.length} · 새로 연결: ${r.added} · 영상 ${LIST.length}편`);
}
