// 용자왕 가오가이가 FINAL 정리 (2026-12-14, 사용자 요청)
// 사용자가 모은 이미지 폴더(「용자/가오가이가 Final」)를 기준으로 도감을 맞춥니다(사용자 폴더 분류 최우선).
// - 이미지가 없는 로봇 4기를 뺍니다: 팬텀 가오(phantom-gao)·파스Q머신(pas-q-machine)·레프리 가오파이가(repli-gaofighgar)·레프리진 스타 가오가이가(repligin-star-gaogaigar).
//   가오파의 구성원(팬텀 가오)도 함께 뺍니다(원래 값은 partMembers 에 남김).
// - 「아군 로봇」 폴더의 제네식 가이거(ジェネシックガイガー)를 독립 로봇으로 등록합니다(TV판 가이가와 같은 방식).
//   제원은 이미 등록돼 있던 제네식 가오가이가의 「제네식 가이가」 형태 값을 그대로 씁니다. 제네식 가오가이가의 몸통 구성원은 제네식 가이거로 바꿉니다
//   (제네식 갈레온 → 가이와 퓨전 → 제네식 가이거 → 파이널 퓨전, 원래 구성원은 partMembers 에 남김).
// - 「적군 로봇」 폴더의 새 기체 7기(솔 11 유성주): 팔파레파 플러스·페츄르온·펠크리오·포르탄·프라누스·피-바터·피아데켐 피크.
//   일본어 이름은 공식 설정화 머리글과 위키백과 일본어판 「勇者王ガオガイガーシリーズの登場人物」으로 확인. 한국어 이름은 사용자 폴더 이름(국내판 이름 미확인).
// - 「등장인물/악당」 새 인물 3명: 팔파레파·페이 라 카인·필너스. 「주인공 아군측」 새 인물 4명: 스탤리언 화이트·야기누마 노리유키·타카노하시 료스케·파피용 누아르.
//   (기존 적군 로봇 중 등장인물 폴더로 옮겨진 항목은 없었습니다 — 팔파레파 등은 도감에 처음 들어갑니다.)
// - 뺀 항목 전체는 backups/gaogaigar-final-cleanup-2026-12-14.json 에 보존합니다. 가오가이가 TV판·다른 작품은 바꾸지 않습니다.
// 실행: node tools/patches/gaogaigar-final-2026-12-14.mjs   (여러 번 실행해도 결과 같음)
// 생성 스크립트(gaogaigar-final-build.mjs)도 저장 전에 applyCleanup 을 거칩니다.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const FILE = 'data/series/gaogaigar-final.json';
const BACKUP = 'backups/gaogaigar-final-cleanup-2026-12-14.json';
export const REMOVED_UNITS = ['phantom-gao', 'pas-q-machine', 'repli-gaofighgar', 'repligin-star-gaogaigar'];
const JA = (locator) => ({ id: 'wp-ja-gaogaigar-chars', locator });
const ART = (locator) => ({ id: 'wp-ja-gaogaigar-chars', locator: `${locator} (일본어 표기는 사용자 폴더의 공식 설정화 머리글로도 확인)` });
const ko = (s) => ({ ko: s });
const SOL = ko('솔 11 유성주');

const enemy = (o) => ({ side: 'enemy', basis: 'secondary', verification: 'checking', group: SOL, role: 'villain-mech', types: ['individual'], ...o });
export const NEW_UNITS = [
  enemy({ id: 'palparepa-plus', name: { ko: '팔파레파 플러스', ja: 'パルパレーパ・プラス', en: 'Palparepa Plus' }, nameUser: ko('팔파레파 플러스 프라즈나'),
    summary: ko('솔 11 유성주 팔파레파가 분자 배열형 거대 구체와 「케미컬 퓨전」해 된 메카노이드. 강화 형태는 「팔파레파 프라쥬나(パルパレーパ・プラジュナー)」입니다.'),
    note: ko('표시 이름은 사용자 폴더 이름. 설정화 머리글은 「パルパレーパ・プラス」이며, 그림 속 두 형태 중 어느 쪽이 플러스·프라쥬나인지는 확인하지 않았습니다.'),
    sources: [JA('パルパレーパ')] }),
  enemy({ id: 'petulion', name: { ko: '페츄르온', ja: 'ペチュルオン', en: 'Petulion' }, summary: ko('솔 11 유성주의 일원. 세부 설정은 확인 중입니다.'), sources: [ART('ペチュルオン')] }),
  enemy({ id: 'pelcrio', name: { ko: '펠크리오', ja: 'ペルクリオ', en: 'Pelcrio' }, summary: ko('솔 11 유성주의 일원. 본래 모습(소체)은 망토로 덮여 있어 알 수 없습니다.'), sources: [ART('ペルクリオ・ポルタン')] }),
  enemy({ id: 'poltan', name: { ko: '포르탄', ja: 'ポルタン', en: 'Poltan' }, summary: ko('솔 11 유성주의 일원. 본래 모습(소체)은 망토로 덮여 있어 알 수 없습니다.'), sources: [ART('ペルクリオ・ポルタン')] }),
  enemy({ id: 'planus', name: { ko: '프라누스', ja: 'プラヌス', en: 'Planus' }, summary: ko('솔 11 유성주의 일원. 세부 설정은 확인 중입니다.'), sources: [ART('プラヌス')] }),
  enemy({ id: 'pi-vata', name: { ko: '피-바터', ja: 'ピーヴァータ', en: 'Pi Vata' }, summary: ko('솔 11 유성주의 일원. 세부 설정은 확인 중입니다.'), sources: [ART('ピーヴァータ')] }),
  enemy({ id: 'pia-decem-peak', name: { ko: '피아데켐 피크', ja: 'ピア・デケム・ピーク', en: 'Pia Decem Peak' },
    summary: ko('피아데켐이 전투 때 탑승함(피아데켐 피트)과 기가 퓨전한 자이언트 메카노이드. 로스 글라시아레스에서 킹 제이더와 싸웁니다.'),
    sources: [JA('ピア・デケム')] })
];
const GENESIC_GAIGAR_AFTER = 'genesic-galeon';

const P = (o) => ({ verification: 'checking', ...o });
export const NEW_CHARACTERS = [
  // 악당
  P({ id: 'palparepa', name: { ko: '팔파레파', ja: 'パルパレーパ', en: 'Palparepa' }, side: 'enemy', role: 'villain', voice: '梁田清之、楠大典', related: ['palparepa-plus'],
    desc: ko('나비 같은 날개와, 주사기와 메스를 합친 검을 든 의사 모습의 솔 11 유성주. 파레스 입자·케미컬 볼트 등 화학 공격을 씁니다. 메카노이드 「팔파레파 플러스」가 되고, 강화 형태는 「팔파레파 프라쥬나」입니다.'), sources: [JA('パルパレーパ')] }),
  P({ id: 'pei-la-cain', name: { ko: '페이 라 카인', ja: 'ペイ・ラ・カイン', en: 'Pei La Cain' }, side: 'enemy', role: 'villain', voice: '千葉耕市（FINAL.04）→大木民夫（FINAL.06、08）',
    desc: ko('마모루의 친아버지이자 녹색 별의 지도자였던 카인을 바탕으로 만들어진 솔 11 유성주(항성계 재생 복원 프로그램). 갈레온과 퓨전할 수 있습니다.'), sources: [JA('ペイ・ラ・カイン')] }),
  P({ id: 'pirnus', name: { ko: '필너스', ja: 'ピルナス', en: 'Pirnus' }, side: 'enemy', role: 'villain', voice: '半場友恵',
    desc: ko('팔루스 아벨의 호위를 맡은 솔 11 유성주. 사슬과 화염방사 팔을 쓰며 적을 괴롭히기를 즐기는 가학적인 성격입니다.'), sources: [JA('ピルナス')] }),
  // 아군
  P({ id: 'stallion-white', name: { ko: '스탤리언 화이트', ja: 'スタリオン・ホワイト', en: 'Stallion White' }, side: 'ally', role: 'other', voice: '岩田光央',
    desc: ko('GGG 연구개발부 소속 28세 과학자로, 원래 NASA 소속이었습니다. 시시오 라이가 박사와 마이크 사운더스 시리즈 개발을 도왔고, 스완 화이트의 오빠입니다.'), sources: [JA('スタリオン・ホワイト')] }),
  P({ id: 'noriyuki-yaginuma', name: { ko: '야기누마 노리유키', ja: '八木沼 範行', en: 'Noriyuki Yaginuma' }, side: 'ally', role: 'other', voice: '真殿光昭',
    desc: ko('GGG 2대 장관. 방위청 출신으로, 열두 살 넘게 어린 타이가 장관과 달리 온건하지만 착실한 지휘로 위기에 대처합니다.'), sources: [JA('八木沼範行')] }),
  P({ id: 'ryosuke-takanohashi', name: { ko: '타카노하시 료스케', ja: '高之橋 両輔', en: 'Ryosuke Takanohashi' }, side: 'ally', role: 'other', voice: '小林清志',
    desc: ko('고텐야마 연구소 소장으로, 뒤에 GGG 3대 슈퍼바이저가 됩니다. 「98%, ○○○」가 입버릇입니다.'), sources: [JA('高之橋両輔')] }),
  P({ id: 'papillon-noir', name: { ko: '파피용 누아르', ja: 'パピヨン・ノワール', en: 'Papillon Noir' }, side: 'ally', role: 'other', voice: '川澄綾子',
    desc: ko('샤쇠르에서 GGG 프랑스를 거쳐 GGG 연구개발부 오퍼레이터(스완의 후임)가 된 여성. 예지 능력 「센싱 마인드」를 지녔습니다.'), sources: [JA('パピヨン・ノワール')] })
];

function genesicGaigar(d) {
  const gg = d.units.find((u) => u.id === 'genesic-gaogaigar');
  const form = gg?.forms?.find((f) => f.id === 'gaigar');
  return {
    side: 'ally', basis: 'secondary', verification: 'checking', group: ko('GGG'), id: 'genesic-gaigar',
    name: { ko: '제네식 가이가', ja: 'ジェネシックガイガー', en: 'Genesic Guy-Gar' }, nameUser: ko('제네식 가이거'), role: 'main',
    summary: ko('가이와 제네식 갈레온이 퓨전한 인간형 메카노이드. 제네식 머신 5대와 파이널 퓨전해 제네식 가오가이가가 됩니다.'),
    note: ko('표시 이름은 사용자 폴더 이름. 제원은 제네식 가오가이가 항목의 「제네식 가이가」 형태 값과 같습니다.'),
    forms: form ? [{ id: 'robot', kind: 'robot', name: ko('메카노이드'), specs: form.specs }] : [{ id: 'robot', kind: 'robot', name: ko('메카노이드') }],
    members: [{ unit: 'genesic-galeon', slot: ko('몸통 (가이와 퓨전)'), role: 'member' }],
    types: ['basic_combo'],
    sources: (gg?.sources || []).slice(0, 2)
  };
}

export function applyCleanup(d, backup = null) {
  const removed = d.units.filter((u) => REMOVED_UNITS.includes(u.id));
  if (backup) for (const u of removed) if (!backup.units.some((x) => x.id === u.id)) backup.units.push(u);
  d.units = d.units.filter((u) => !REMOVED_UNITS.includes(u.id));
  for (const u of d.units) if ((u.members || []).some((m) => REMOVED_UNITS.includes(m.unit))) {
    u.partMembers ||= u.members.map((m) => ({ ...m }));
    u.members = u.members.filter((m) => !REMOVED_UNITS.includes(m.unit));
  }
  // 제네식 가이거
  if (!d.units.some((u) => u.id === 'genesic-gaigar')) {
    const i = d.units.findIndex((u) => u.id === GENESIC_GAIGAR_AFTER);
    d.units.splice(i < 0 ? d.units.length : i + 1, 0, genesicGaigar(d));
  }
  const gg = d.units.find((u) => u.id === 'genesic-gaogaigar');
  if (gg && (gg.members || []).some((m) => m.unit === 'genesic-galeon')) {
    gg.partMembers ||= gg.members.map((m) => ({ ...m }));
    gg.members = gg.members.map((m) => (m.unit === 'genesic-galeon' ? { ...m, unit: 'genesic-gaigar', role: 'base' } : m));
  }
  // 새 적군 기체(피아데켐 뒤)
  let at = d.units.findIndex((u) => u.id === 'pia-decem');
  for (const u of NEW_UNITS) {
    if (d.units.some((x) => x.id === u.id)) { at = d.units.findIndex((x) => x.id === u.id); continue; }
    d.units.splice(at < 0 ? d.units.length : ++at, 0, structuredClone(u));
  }
  // 새 인물: 아군은 르네 뒤, 악당은 아벨 뒤
  const chars = (d.characters ||= []);
  for (const c of NEW_CHARACTERS) {
    if (chars.some((x) => x.id === c.id)) continue;
    const lastSame = chars.map((x) => x.side === 'enemy').lastIndexOf(c.side === 'enemy');
    chars.splice(lastSame < 0 ? chars.length : lastSame + 1, 0, structuredClone(c));
  }
  return removed.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const d = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const backup = fs.existsSync(BACKUP) ? JSON.parse(fs.readFileSync(BACKUP, 'utf8'))
    : { note: '2026-12-14 가오가이가 FINAL 정리 때 뺀 원래 항목. 되살릴 때 이 값을 data/series/gaogaigar-final.json 에 되돌리세요.', units: [], characters: [] };
  const n = applyCleanup(d, backup);
  fs.mkdirSync('backups', { recursive: true });
  fs.writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + '\n');
  fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + '\n');
  console.log(`로봇 삭제 ${n} → 로봇 ${d.units.length}(아군 ${d.units.filter((u) => u.side === 'ally').length} · 적 ${d.units.filter((u) => u.side === 'enemy').length}) · 인물 ${d.characters.length}`);
}
