// 사이트 공통 로고 (2026-12-14, 사용자 결정)
// - 사용자가 준 「勇者 SERIES」 로고(원본 570×330 WebP, 투명 배경, 13.6KB — 이미 작아서 다시 줄이지 않고 바이트 그대로 사용)를
//   용자 시리즈(franchises[] brave)의 logo 로 등록합니다. 홈 첫 화면·작품 목록 머리에 보입니다(js/core/logo.js).
// - 다그온 로고로 받았으나 다그온 제목 로고가 아닌 시리즈 공통 로고라, 사용자 결정으로 사이트 공통 로고로 씀. 작품별 로고(series[].logo)는 비워 둠.
// - 권리: 권리자 이용 허락 미확인 → license: not_cleared(사실대로) + rights: user_designated(사용자 지정 게시, 2026-12-14 사용자 확인).
// 여러 번 실행해도 결과가 같습니다. 실행: node tools/patches/logos-2026-12-14.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = 'data/series.json';
const LOGO = {
  src: 'assets/images/brand/brave-series-logo.webp',
  width: 570,
  height: 330,
  alt: { ko: '용자 시리즈(勇者 SERIES) 로고' },
  subject: 'official_art',
  license: 'not_cleared',
  rights: 'user_designated',
  author: '선라이즈',
  rightsNote: { ko: '권리자 이용 허락 미확인 — 사용자 지정 게시' },
  addedAt: '2026-12-14'
};

const doc = JSON.parse(readFileSync(FILE, 'utf8'));
const brave = (doc.franchises || []).find((f) => f.id === 'brave');
if (!brave) throw new Error('franchises 에 brave 가 없습니다');
const before = JSON.stringify(brave.logo || null);
if (!brave.logo) brave.logo = LOGO; // 관리자가 바꾼 로고는 덮어쓰지 않음
const changed = before !== JSON.stringify(brave.logo);
if (changed) writeFileSync(FILE, JSON.stringify(doc, null, 2) + '\n');
console.log(changed ? '사이트 공통 로고를 등록했습니다.' : '이미 등록돼 있어 바꾸지 않았습니다.');
