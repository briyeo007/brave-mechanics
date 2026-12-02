// 로봇 영상 기준 변경 (2026-12-02)
// - 로봇 상세의 「변형 영상」「완구 변형·합체 영상」을 없애고 「변형·합체 및 필살기 영상」(kind: anime) 하나로 통합합니다.
// - 로봇에 연결된 완구 영상(kind: toy)은 지우지 않고 removed 로 옮겨 원래 항목 전체(entry)를 보존합니다.
// - 예전 로봇 영상 분류(transform·combine·finisher·final)는 anime 로 바꿉니다.
// - 아래 목록의 원작 애니메이션 장면 영상을 등록합니다. 2026-12-02에 watch 페이지 재생 상태(OK)와
//   영상 25·50·75% 지점 자동 캡처로 원작 셀 애니메이션 장면인지(완구·게임·3D·AI·무늬 덧씌움 아님) 확인했습니다.
//   기체 대응은 영상 제목 또는 설명란의 기체별 시작 시각(예: 2:37～ファイヤージェイデッカー)으로 확인한 것만 넣었습니다.
// - 주제가(OP·ED) 영상은 건드리지 않습니다. 여러 번 실행해도 결과가 같습니다.
// - 같은 SQL(Supabase 임시 저장본용)을 supabase/migrations/2026-12-02-unit-anime-videos.sql 로 만듭니다.
// 실행: node tools/patches/unit-anime-videos.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const DATE = '2026-12-02';
const PATH = 'data/videos.json';
const SQL_PATH = 'supabase/migrations/2026-12-02-unit-anime-videos.sql';
const LEGACY = new Set(['transform', 'combine', 'finisher', 'final']);
const TOY_REASON = '로봇 영상 기준 변경(원작 애니메이션 장면만 등록): 완구 영상 제외. 원래 항목은 entry 에 그대로 보존';

// [영상 ID, 작품, 제목, 채널, 길이(초), "로봇ID[@설명란 시작 시각] ..."]
const LIST = [
  ["j7kNmwHyHTs", "dagarn", "Da-Garn X [4K Blu-Ray]", "GD-GX", 321, "da-garn-x"],
  ["lAYUo1r-5SM", "dagarn", "Great Da-Garn GX [4K Blu-Ray]", "GD-GX", 348, "great-da-garn-gx"],
  ["l1x-TbE_sVY", "dagarn", "Legendary Da-Garn GX [4K Blu-Ray]", "GD-GX", 141, "da-garn-gx"],
  ["PqJsswKLC60", "dagarn", "Seven Changer + Red Geist [4K Blu-Ray]", "GD-GX", 489, "seven-changer@0:00 red-geist@3:40"],
  ["pgdeyjTAjPg", "dagarn", "Ga-Orn [4K Blu-Ray]", "GD-GX", 226, "ga-orn"],
  ["IB5focwjm14", "dagarn", "Sky + Pegasus Saber [4K Blu-Ray]", "GD-GX", 209, "sky-saber@0:00 pegasus-saber@1:23"],
  ["z_A25_6_5_k", "dagarn", "Land Bison [4K Blu-Ray]", "GD-GX", 107, "land-bison"],
  ["7-sGrmfDcNQ", "dagarn", "陸の四体合体シーン　ランドバイソン", "近藤ヒヨコ", 26, "land-bison"],
  ["OKJI7xs3w1Y", "dagarn", "Da-Garn Enemy Unit [4K Blu-Ray]", "GD-GX", 1313, "killer-doll@3:03 armored-beast@8:23 jewel-armor@13:55"],
  ["vfEFaPYuvrI", "might-gaine", "Might Gaine [4K Blu-Ray]", "GD-GX", 339, "might-gaine"],
  ["wmm8klRP6Jg", "might-gaine", "勇者特急(1)　アバン & OP & マイトガイン", "Garrod9100", 405, "might-gaine@2:00 gaine@2:00 might-wing@2:00 locomolizer@2:00"],
  ["Jiy_d00egnk", "might-gaine", "Might Kaiser [4K Blu-Ray]", "GD-GX", 169, "might-kaiser"],
  ["7VdEbmHqI3E", "might-gaine", "勇者特急(4)　マイトカイザー & 轟龍", "Garrod9100", 301, "might-kaiser@0:00 goryu@2:13"],
  ["RJS9QbUdGD8", "might-gaine", "Great Might Gaine [4K Blu-Ray]", "GD-GX", 304, "great-might-gaine"],
  ["DUxvF8eA9vM", "might-gaine", "勇者特急(5)　グレートマイトガイン & マイトガンナー", "Garrod9100", 289, "great-might-gaine@0:00 might-gunner@3:03"],
  ["Mj6J4TTLJhg", "might-gaine", "Guard Diver [4K Blu-Ray]", "GD-GX", 63, "guard-diver"],
  ["NKppggGTpo0", "might-gaine", "勇者特急(2)　トライボンバー & ガードダイバー", "Garrod9100", 215, "tri-bomber@0:00 lio-bomber@0:00 bird-bomber@0:00 dino-bomber@0:00 guard-diver@2:09 fire-diver@2:09 police-diver@2:09 jet-diver@2:09 drill-diver@2:09"],
  ["RM2c6SbCi38", "might-gaine", "Tri + Battle Bomber [4K Blu-Ray]", "GD-GX", 89, "tri-bomber battle-bomber"],
  ["FQMgyn1VKkQ", "might-gaine", "勇者特急(3)　飛龍 & バトルボンバー", "Garrod9100", 236, "hiryu@0:00 horn-bomber@1:54 battle-bomber@1:54"],
  ["uv8Br31nATc", "might-gaine", "Hiryuu [4K Blu-Ray]", "GD-GX", 589, "hiryu"],
  ["LEzX28WTpdw", "might-gaine", "Gouryuu [4K Blu-Ray]", "GD-GX", 733, "goryu"],
  ["ZPPZ4W9ly9M", "might-gaine", "Black Might Gaine [4K Blu-Ray]", "GD-GX", 307, "black-might-gaine"],
  ["Pf8ZS0TQCiI", "might-gaine", "Joint Dragon Fire [4K Blu-Ray]", "GD-GX", 297, "joint-dragon-fire"],
  ["Y9AEc6v8o7o", "j-decker", "J-Decker [4K Blu-Ray]", "GD-GX", 245, "j-decker"],
  ["uTPwCbvsGwE", "j-decker", "勇者警察(1)　アバン & OP & ジェイデッカー", "Garrod9100", 385, "j-decker@2:10 deckard@2:10 j-loader@2:10"],
  ["BGkn37pBhlQ", "j-decker", "J-Decker All Detective [4K Blu-Ray]", "GD-GX", 480, "deckard@0:00 duke@1:17 gunmax@4:11 shadow-maru@5:27"],
  ["mshl3udoNak", "j-decker", "Fire J-Decker [4K Blu-Ray]", "GD-GX", 335, "fire-j-decker"],
  ["0woGPwL0w60", "j-decker", "勇者警察(4)　デュークファイヤー & ファイヤージェイデッカー", "Garrod9100", 455, "duke@0:00 fire-loader@0:00 duke-fire@0:00 fire-j-decker@2:37"],
  ["uSzfKq2oTOE", "j-decker", "Duke Fire [4K Blu-Ray]", "GD-GX", 86, "duke-fire"],
  ["Kry73Pq4-Dc", "j-decker", "(Super) Build Tiger [4K Blu-Ray]", "GD-GX", 311, "build-tiger@0:00 super-build-tiger@1:22"],
  ["6pP3_Xb6jC8", "j-decker", "勇者警察(2)　ビルドタイガー & シャドウ丸", "Garrod9100", 407, "mccrane@0:00 power-joe@0:00 dumpson@0:00 build-tiger@0:00 shadow-maru@4:07"],
  ["af9W-aFJXQw", "j-decker", "勇者警察(3)　スーパービルドタイガー & ガンマックス", "Garrod9100", 486, "drill-boy@0:00 super-build-tiger@0:00 gunmax@4:08 gun-bike@4:08"],
  ["T3jH3xKloko", "j-decker", "Gunmax Armor [4K Blu-Ray]", "GD-GX", 32, "gunmax"],
  ["XEfNfYTsfOU", "j-decker", "Satan J-Decker [4K Blu-Ray]", "GD-GX", 233, "jd-satan-j-decker"],
  ["wr5WdvHUBhs", "goldran", "黄金勇者(1)　アバン & OP & ゴルドラン", "Garrod9100", 541, "dran@3:12 golgon@3:12 goldran@3:12"],
  ["bNhDsMICF5U", "goldran", "黄金勇者(4)　空影 & スカイゴルドラン", "Garrod9100", 292, "sorakage@0:00 sky-goldran@2:07"],
  ["NYRB4rIH3xw", "goldran", "Leon Kaiser [4K UHD 60F]", "GD-GX", 103, "leon-kaiser"],
  ["YdzbadaWkEw", "goldran", "黄金勇者(6)　レオンカイザー", "Garrod9100", 320, "leon@0:00 kaiser-gr@0:00 leon-kaiser@0:00 usarin-mk2@5:00"],
  ["r_29uCMh7rs", "goldran", "Great Goldran [4K]", "GD-GX", 117, "great-goldran"],
  ["IDNWnqlZrtc", "goldran", "黄金勇者(8)　デスギャリガン & グレートゴルドラン", "Garrod9100", 510, "death-garrygun@0:00 gr-revivaron@0:00 great-goldran@4:21"],
  ["4ZUQchlVcfM", "goldran", "黄金勇者(2)　アドベンジャー & シルバーナイツ", "Garrod9100", 520, "advenger@0:00 jet-silver@2:35 drill-silver@4:51 star-silver@6:39"],
  ["qaFKZeOwxEc", "goldran", "(God) Silverion [4K]", "GD-GX", 156, "silverion god-silverion"],
  ["EgnM99VwUgE", "goldran", "黄金勇者(3)　シルバリオン", "Garrod9100", 368, "silverion@2:41"],
  ["C7BQvviIXec", "goldran", "黄金勇者(5)　ファイヤーシルバー & ゴッドシルバリオン", "Garrod9100", 444, "fire-silver@0:00 god-silverion@2:05"],
  ["rbkGUXb7zM4", "goldran", "Captain Shark [4K]", "GD-GX", 146, "captain-shark"],
  ["R2OYoYR3fVg", "goldran", "黄金勇者(9)　キャプテンシャーク", "Garrod9100", 529, "captain-shark@4:42"],
  ["1hvFjGwtLUk", "goldran", "Death Garrygun [4K UHD 60F]", "GD-GX", 374, "death-garrygun"],
  ["XLqsUQP0tHU", "dagwon", "Fire Dagwon [4K UHD 60F]", "GD-GX", 310, "fire-dagwon"],
  ["epz6ZkuyaQg", "dagwon", "勇者指令(1)　アバン & OP & ファイヤーダグオン", "Garrod9100", 277, "fire-stratos@2:11 dag-fire@2:11 fire-jumbo@2:41 fire-ladder@2:41 fire-rescue@2:41 fire-dagwon@2:41"],
  ["DB9KY_mmvjI", "dagwon", "Super Fire Dagwon [4K]", "GD-GX", 500, "super-fire-dagwon"],
  ["kzN0wYez1DE", "dagwon", "勇者指令(5)　スーパーファイヤーダグオン & ダグベース & ED", "Garrod9100", 511, "super-fire-dagwon@0:00 dag-base@3:54"],
  ["dpxycSqO_wE", "dagwon", "(Super) Liner Dagwon [HQ]", "GD-GX", 317, "liner-dagwon super-liner-dagwon"],
  ["KNqiw1tQlU4", "dagwon", "勇者指令(2)　ライナーダグオン & シャドーダグオン", "Garrod9100", 377, "turbo-liner@0:00 armor-liner@0:00 wing-liner@0:00 dag-turbo@0:46 dag-armor@1:13 dag-wing@1:41 liner-dagwon@2:07 shadow-jet@3:21 dag-shadow@3:21 shadow-guard@4:36 shadow-dagwon@4:52"],
  ["DCMMBDN1O3w", "dagwon", "Shadow Dagwon [4K UHD 60F]", "GD-GX", 100, "shadow-dagwon"],
  ["ywfogawrna0", "dagwon", "勇者指令(3)　スーパーライナーダグオン & サンダーダグオン", "Garrod9100", 350, "drill-liner@0:00 dag-drill@0:00 super-liner-dagwon@1:27 thunder-bike@3:32 dag-thunder@3:32 thunder-shuttle@4:20 thunder-dagwon@4:20"],
  ["oTZ0_j3jhb4", "dagwon", "Thunder Dagwon [4K UHD 60F]", "GD-GX", 107, "thunder-dagwon"],
  ["Bdofr2l2WBk", "dagwon", "Power Dagwon [4K UHD 60F]", "GD-GX", 189, "power-dagwon"],
  ["vOiIYK1X8Bc", "dagwon", "勇者指令(4)　ライアン & ガンキッド & パワーダグオン", "Garrod9100", 294, "lian@0:00 gunkid@0:00 fire-shovel@2:43 power-dagwon@2:43"],
  ["R87OCLZlU70", "gaogaigar", "【勇者王】合体、攻撃、爆砕ガオガイガーアツいシーン集", "マツダハチ公の研究ラボ", 664, "gaogaigar goldymarg"],
  ["DHfcT6ERh-4", "gaogaigar", "ガオガイガー合体シーン", "kaleidostar2003", 48, "gaogaigar"],
  ["yV-O8zQnGos", "gaogaigar", "? Ryuu jin [4K Blu-Ray 60F]", "GD-GX", 521, "choryujin@0:00 gekiryujin@2:50 genryujin@4:14 kouryujin@5:28"],
  ["PljJ0yyiLmk", "gaogaigar", "Choryujin & Gekiryujin", "Blitz Knight ID", 28, "choryujin gekiryujin"],
  ["s2GOawMQprQ", "gaogaigar", "Genryujin & Gouryujin", "Blitz Knight ID", 36, "genryujin kouryujin"],
  ["SJ6-rbVF3io", "gaogaigar", "Big Volfogg [4K Blu-Ray 60F]", "GD-GX", 145, "big-volfogg volfogg"],
  ["FOAo5pLaUkA", "gaogaigar", "King J-Der [4K Blu-Ray 60F]", "GD-GX", 274, "king-j-der j-ark"],
  ["yV-O8zQnGos", "gaogaigar-final", "? Ryuu jin [4K Blu-Ray 60F]", "GD-GX", 521, "tenryujin@6:59"],
  ["abVsSppHZ-w", "gaogaigar-final", "Genesic GaoGaiGar [4K Blu-Ray]", "GD-GX", 113, "genesic-gaogaigar"],
  ["jwxs4jUb2QY", "gaogaigar-final", "ジェネシックガオガイガー合体シーン", "kaleidostar2003", 109, "genesic-gaogaigar"],
  ["zJXd5hYJbLQ", "exkaiser", "勇者(1)　アバン & OP & エクスカイザー", "Garrod9100", 385, "exkaiser@2:04 king-loader@2:04 king-exkaiser@2:04"],
  ["BH3YcXfhSUw", "exkaiser", "Dragon Kaiser [4K]", "GD-GX", 293, "dragon-kaiser"],
  ["U8j0tumZZyI", "exkaiser", "勇者(4)　ドラゴンカイザー", "Garrod9100", 200, "dragon-jet@0:00 dragon-kaiser@0:50"],
  ["_R7x0iXT8Rc", "exkaiser", "Great Exkaiser [4K]", "GD-GX", 258, "great-exkaiser"],
  ["ybDg_oMWITc", "exkaiser", "勇者(5)　グレートエクスカイザー & ED", "Garrod9100", 374, "great-exkaiser@1:51"],
  ["GQboVB_SM-8", "exkaiser", "勇者(2)　ウルトラレイカー & ゴッドマックス", "Garrod9100", 212, "blue-raker@0:00 green-raker@0:00 ultra-raker@0:00 dash-max@1:54 drill-max@1:54 sky-max@1:54 god-max@1:54"],
  ["RMWqhWo7xJw", "exkaiser", "Dino Geist [4K]", "GD-GX", 271, "dino-geist"],
  ["Qfz5bnpHvr8", "exkaiser", "勇者(3)　ガイスター四将 & ダイノガイスト", "Garrod9100", 323, "horn-geist@0:00 ptera-geist@0:00 armor-geist@0:00 thunder-geist@0:00 pteder@1:06 horn-armor@1:06 dino-geist@1:25"],
  ["w8vcqCHEpvg", "fighbird", "太陽の勇者(1)　アバン & OP & ファイバード & リスター", "Garrod9100", 404, "fighbird@2:00 armed-fighbird@2:00"],
  ["yUYrru1NHy0", "fighbird", "Granbird [4K]", "GD-GX", 165, "granbird"],
  ["q4KA5ZTIqsg", "fighbird", "太陽の勇者(4)　グランバード & グレートファイバード & ED", "Garrod9100", 484, "granbird@0:00 jet-granbird@0:00 great-fighbird@3:40"],
  ["it2flnHM4qU", "fighbird", "(Super) Guardion [4K]", "GD-GX", 202, "guardion super-guardion"],
  ["ng4bdZVuFCI", "fighbird", "太陽の勇者(2)　サンダーバロン & ガーディオン", "Garrod9100", 300, "thunder-baron@0:00 ace-baron@0:00 drill-baron@0:00 road-baron@0:00 aqua-baron@0:00 sky-baron@0:00 guard-fire@2:37 guard-rescue@2:37 guard-star@2:37 guardion@2:37"],
  ["5r7AFCGiqPQ", "fighbird", "Thunder Baron [4K]", "GD-GX", 177, "thunder-baron"],
  ["bj7n3GpLa2Y", "fighbird", "太陽の勇者(3)　ドライアス & スーパーガーディオン", "Garrod9100", 269, "death-eagle@0:00 death-dragon@0:00 death-tiger@0:00 drias@0:00 guard-wing@2:06 super-guardion@2:06"],
  ["bYxebIf-Cjg", "fighbird", "Draias [4K]", "GD-GX", 356, "drias"]
];

const GDGX_NOTE = '원작 Blu-ray 장면을 기체별로 모은 영상(화질 개선 편집, 기술명 한국어 자막). 설명란에 원작과 국내 방영판(VHS·KBS·SBS·MBC 등)이 함께 적혀 있어 국내판 음성 구간이 섞여 있을 수 있습니다.';
const GARROD_NOTE = '원작 일본어판 본편에서 변형·합체·필살기 장면을 모은 영상.';
function noteOf(channel, unitTs, allUnits) {
  const base = channel === 'GD-GX' ? GDGX_NOTE : channel === 'Garrod9100' ? GARROD_NOTE : '원작 애니메이션 장면.';
  const ts = unitTs ? ` 설명란 기준 ${unitTs}부터 이 로봇 장면.` : '';
  return { ko: base + ts };
}

export function newEntries() {
  const out = [];
  for (const [id, series, title, channel, seconds, units] of LIST) {
    const us = units.split(' ');
    for (const u of us) {
      const [unit, ts] = u.split('@');
      out.push({
        id, series, target: { type: 'unit', unit }, kind: 'anime', lang: 'ja', title, channel, rights: 'unofficial',
        verifiedAt: DATE, note: noteOf(channel, ts, us), available: 'ok', availableCheckedAt: DATE, seconds
      });
    }
  }
  return out;
}

/** 문서 하나를 새 기준으로 바꿉니다(원래 객체의 키 순서 유지). */
export function migrate(doc, add = newEntries()) {
  const removed = doc.removed || [];
  const videos = [];
  let toys = 0, legacy = 0, added = 0;
  for (const v of doc.videos || []) {
    if (v.target?.type === 'unit' && v.kind === 'toy') {
      removed.push({ id: v.id, date: DATE, series: v.series, title: v.title, unit: v.target.unit, reason: { ko: TOY_REASON }, entry: v });
      toys++;
      continue;
    }
    if (v.target?.type === 'unit' && LEGACY.has(v.kind)) { v.kind = 'anime'; legacy++; }
    videos.push(v);
  }
  const key = (v) => `${v.id}~${v.target?.type}~${v.target?.unit || ''}`;
  const has = new Set(videos.map(key));
  // 관리자가 일부러 지운 로봇 영상은 다시 넣지 않습니다.
  const gone = new Set(removed.filter((r) => r.unit && r.entry?.kind !== 'toy').map((r) => `${r.id}~unit~${r.unit}`));
  for (const v of add) {
    if (has.has(key(v)) || gone.has(key(v))) continue;
    videos.push(v);
    has.add(key(v));
    added++;
  }
  doc.videos = videos;
  doc.removed = removed;
  return { toys, legacy, added };
}

// ---------- Supabase SQL (임시 저장본 data/videos.json 에 같은 변경을 적용) ----------
function sql(add) {
  const lit = JSON.stringify(add).replace(/'/g, "''");
  return `-- =========================================================
-- BRAVE MECHANICS — 로봇 영상 기준 변경 (${DATE})
-- 「변형 영상」「완구 변형·합체 영상」 → 「변형·합체 및 필살기 영상」(kind: anime) 하나로 통합
--
-- ※ 이 SQL은 선택 사항입니다. SQL 없이 관리자 페이지
--    「고급 설정 → 데이터 이전·검증 → 영상 등록부 합치기」를 눌러도 같은 결과가 됩니다(그쪽을 권장: 키 순서까지 보존).
--    테이블·RLS 구조는 바뀌지 않습니다. 문서(data/videos.json) 내용만 바꿉니다.
--
-- 하는 일 (Supabase 대시보드 → SQL Editor 에 붙여 넣고 Run, 여러 번 실행해도 안전):
--   1) 바꾸기 전 임시 저장본·게시본을 bm_revisions 에 백업(「변경 이력」에서 되살리기 가능)
--   2) 로봇에 연결된 완구 영상(kind: toy)을 videos 에서 removed 로 옮김(원래 항목은 entry 에 그대로 보존)
--   3) 예전 로봇 영상 분류(transform·combine·finisher·final)를 anime 로 바꿈
--   4) 확인된 원작 애니메이션 장면 영상(로봇 연결 ${add.length}건) 중 아직 없는 것만 추가
--      (관리자가 지운 영상은 다시 넣지 않음). 주제가(OP·ED) 영상은 건드리지 않음.
--   5) 게시는 하지 않습니다. 관리자 페이지에서 「홈페이지에 게시」를 눌러 주세요.
-- 주의: jsonb 로 처리하므로 각 항목 안의 키 순서가 알파벳순으로 바뀔 수 있습니다(값은 그대로).
--
-- 실행 전 확인용 (읽기만 함):
--   select path, (select count(*) from json_array_elements(content->'videos') v
--                 where v->'target'->>'type' = 'unit' and v->>'kind' = 'toy') as toy_unit_videos
--     from public.bm_drafts where path = 'data/videos.json';
-- =========================================================

create or replace function pg_temp.bm_unit_videos(c jsonb, add jsonb) returns jsonb
language plpgsql as $f$
declare
  v jsonb; a jsonb;
  vids jsonb := '[]'::jsonb;
  rem jsonb := coalesce(c->'removed', '[]'::jsonb);
begin
  for v in select value from jsonb_array_elements(coalesce(c->'videos', '[]'::jsonb)) loop
    if v->'target'->>'type' = 'unit' and v->>'kind' = 'toy' then
      rem := rem || jsonb_build_array(jsonb_build_object(
        'id', v->'id', 'date', '${DATE}', 'series', v->'series', 'title', v->'title', 'unit', v->'target'->'unit',
        'reason', jsonb_build_object('ko', '${TOY_REASON}'), 'entry', v));
    elsif v->'target'->>'type' = 'unit' and v->>'kind' in ('transform', 'combine', 'finisher', 'final') then
      vids := vids || jsonb_build_array(jsonb_set(v, '{kind}', '"anime"'));
    else
      vids := vids || jsonb_build_array(v);
    end if;
  end loop;
  for a in select value from jsonb_array_elements(add) loop
    if not exists (select 1 from jsonb_array_elements(vids) x
                    where x->>'id' = a->>'id' and x->'target'->>'type' = 'unit' and x->'target'->>'unit' = a->'target'->>'unit')
       and not exists (select 1 from jsonb_array_elements(rem) r
                    where r->>'id' = a->>'id' and r->>'unit' = a->'target'->>'unit' and coalesce(r->'entry'->>'kind', '') <> 'toy') then
      vids := vids || jsonb_build_array(a);
    end if;
  end loop;
  return jsonb_set(jsonb_set(c, '{videos}', vids), '{removed}', rem);
end
$f$;

begin;

-- 1) 백업
insert into public.bm_revisions (path, action, content, note)
select path, 'backup', content, '${DATE} 로봇 영상 기준 변경 전 임시 저장본 백업' from public.bm_drafts where path = 'data/videos.json';
insert into public.bm_revisions (path, action, content, note)
select path, 'backup', content, '${DATE} 로봇 영상 기준 변경 전 게시본 백업' from public.bm_published where path = 'data/videos.json';

-- 2)~4) 임시 저장본 변경 (임시 저장본이 아직 없으면 아무 일도 하지 않습니다 → 관리자에서 「아직 없는 문서 모두 가져오기」)
select set_config('bm.action', 'migrate', true), set_config('bm.note', '${DATE} 로봇 영상 기준 변경(SQL)', true);
update public.bm_drafts
   set content = pg_temp.bm_unit_videos(content::jsonb, '${lit}'::jsonb)::json
 where path = 'data/videos.json';

commit;

-- 결과 확인 (읽기만 함):
--   select json_array_length(content->'videos') as videos, json_array_length(content->'removed') as removed
--     from public.bm_drafts where path = 'data/videos.json';
`;
}

const isMain = /unit-anime-videos.mjs$/.test(process.argv[1] || '');
if (isMain) {
  const doc = JSON.parse(readFileSync(PATH, 'utf8'));
  const add = newEntries();
  const r = migrate(doc, add);
  if (!/사용자 지정 영상/.test(doc._comment || '')) doc._comment = 'YouTube 영상 등록부. 2026-12-01·02 watch 페이지의 재생 상태(available)와 제목·채널·설명을 확인했습니다. 한국어판 주제가는 화면의 한국어 제목 로고·가사 자막으로 실제 국내판인지 확인한 뒤 등록했습니다. 로봇 영상은 「변형·합체 및 필살기」(kind: anime) 하나로, 원작 애니메이션 장면을 모은 영상만 등록합니다(완구·프라모델·피규어·게임·팬메이드 제외, 2026-12-02). rights: official / label_audio(레이블 공식 음원) / unofficial(개인 업로드, 권리 확인 안 됨) / user_designated(사용자 지정). 주제가와 로봇 영상은 클릭 시 YouTube 새 탭으로 엽니다. 영상·음원은 저장하지 않습니다.';
  doc.kinds = { op: '오프닝', ed: '엔딩', song: '주제가 음원·공연', anime: '변형·합체 및 필살기 (원작 애니메이션 장면)', promo: '공식 홍보·Blu-ray', episode: '공식 본편' };
  writeFileSync(PATH, `${JSON.stringify(doc, null, 2)}\n`);
  writeFileSync(SQL_PATH, sql(add));
  console.log(`완구 영상 → removed: ${r.toys} · 예전 분류 → anime: ${r.legacy} · 새로 추가: ${r.added} · 전체 영상 ${doc.videos.length}`);
}
