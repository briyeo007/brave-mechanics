# BRAVE MECHANICS — 용자 메카닉스 백과

용자 시리즈 로봇의 설정·제원·무장과 변형·합체 구조를 출처와 함께 정리하는 개인 취미용 메카닉 백과입니다.
HTML5 · CSS3 · Vanilla JavaScript(ES Modules) · JSON · SVG만 사용합니다. 빌드 과정이 없습니다.

## 수록 현황 (2026-12-01)

용자 시리즈 TV 8개 작품과 OVA 「용자왕 가오가이가 FINAL」, 모두 9개 작품.

| 항목 | 수 |
|---|---|
| 로봇 | 400 |
| 등장인물·악당 | 87 |
| 변형·합체 가이드 | 37 (애니메이션 설정 기준, 자체 제작 SVG) |
| 출처 | 238 |
| YouTube 영상 | 50 (한국어판 16) |
| 이미지 | 0 (원작 애니메이션 이미지 중 사용 권한이 확인된 것만 게시 → 현재 미등록) |

작품별 세부 현황과 남은 과제는 `PROGRESS.md`, 작업 규칙은 `CLAUDE.md`에 있습니다.

## 실행

JSON을 `fetch`로 읽기 때문에 HTML 파일을 더블클릭(file://)하면 동작하지 않습니다. 로컬 서버로 여세요.

- **VS Code Live Server**: `index.html` 우클릭 → *Open with Live Server*
- **Node**: `npx serve .`
- **Python**: `python -m http.server 8000`

## 배포 (Vercel)

설정 파일 없이 정적 사이트로 배포됩니다.
1. 이 폴더를 GitHub 저장소에 올립니다.
2. Vercel에서 *Add New Project* → 저장소 선택 → Framework Preset: **Other**, Build Command 비움, Output Directory 비움(루트) → Deploy.
   (또는 `npx vercel` 로 폴더에서 바로 배포)

## 폴더 구조

```
index.html        메인
series.html       작품 목록 / ?id=작품ID 작품 상세 (소개·등장인물·아군·적군·수장·가이드 탭)
units.html        로봇 도감 (검색·필터, URL 쿼리로 상태 공유)
unit.html         ?id=로봇ID 로봇 상세
guide.html        ?id=가이드ID&step=N 단계별 변형·합체·분리 뷰어
sources.html      출처 목록과 표기 기준
css/main.css      전체 스타일 (디자인 토큰은 :root 변수)
js/core/          data.js(로더) · i18n.js(다국어·라벨) · ui.js(공용 UI) · scene.js(가이드 SVG)
                  media.js(이미지·확대 보기) · video.js(YouTube 카드·플레이어) · themes.js(주제가) · mediatab.js(영상·이미지 탭)
js/pages/         페이지별 스크립트
data/series.json        작품 목록 (TV 8개 작품 + OVA 가오가이가 FINAL)
data/series/<id>.json   작품별 상세: overview, characters, units, guides
data/guides/<id>.json   가이드(단계) 데이터
data/themes/<id>.json   오프닝·엔딩 주제가 (일본 원작 / 한국어판 판별)
data/videos.json        YouTube 영상 등록부
data/images/<id>.json   이미지 등록부 (원작 애니메이션 기준)
data/sources.json       출처 목록
assets/                 파비콘 · images/<작품ID>/ (권한 확인된 WebP만)
tools/                  데이터·가이드 생성 스크립트 (Node, 사이트 실행에는 필요 없음)
CLAUDE.md · PROGRESS.md 작업 규칙 · 진행 상황
```

## 저작권·이용 안내
- 비영리 개인 취미 사이트입니다. 작품·캐릭터·메카닉의 권리는 원저작권자(선라이즈 등)에게 있습니다.
- 본문은 나무위키(CC BY-NC-SA 2.0 KR)·위키백과 등에서 사실만 뽑아 새로 쓴 것이며, 항목마다 출처를 표기합니다.
- 이미지는 사용 권한이 확인된 원작 애니메이션 이미지만 게시합니다(현재 없음).
- 영상·음원은 저장하지 않습니다. 주제가는 YouTube 영상 페이지로 새 탭 연결, 그 밖의 영상은 YouTube 임베드로만 재생합니다. 개인 업로드 영상은 화면에 '권리 확인 안 됨'으로 표시합니다.

## 데이터 추가 방법

### 새 작품의 도감 열기
1. `data/series/<작품ID>.json` 을 만듭니다 (`dagarn.json` 구조 참고).
2. `data/series.json` 에서 해당 작품의 `"dataFile"` 을 `"data/series/<작품ID>.json"`, `"status"` 를 `"active"` 로 바꿉니다.

엘드란·슈퍼전대 등 다른 프랜차이즈는 `franchises` 배열에 추가하고 작품의 `"franchise"` 값으로 연결합니다.

### 로봇(unit) 필드

| 필드 | 설명 |
|---|---|
| `id` | 전체 사이트에서 고유한 영문 소문자·하이픈 ID |
| `name` | `{ "ko", "ja", "en" }` |
| `side` | `ally` / `enemy` / `neutral` |
| `role` | `main` `support` `combination` `ancient` `leader` `final_boss` `villain-mech` `grunt` `other` |
| `forms[]` | `{ id, kind(vehicle/robot/beast/combined), name, desc, specs[] }` |
| `specs[]` | `{ key, label, value, uom, basis?, verification? }` — 값이 없으면 넣지 않거나 `value: null` |
| `weapons[]` | `{ name, desc, finisher?: true, related?: [unitId] }` |
| `isCombination`, `combineName`, `members[]` | 합체 형태. `members: [{ unit, slot, slotNote }]` — 합체체를 멤버로 넣으면 다단 합체 계보가 자동으로 그려집니다 |
| `toyDiff[]` | `{ aspect, anime, toy, basis }` 애니메이션 vs 완구 비교 |
| `guides[]` | 연결할 가이드 ID |
| `basis` | `official` 공식 설정 / `anime` 애니 분석 / `toy` 완구 구조 / `estimate` 자체 추정 / `secondary` 2차 자료 |
| `verification` | `verified` / `checking` / `disputed` |
| `sources[]` | `[{ id: sources.json의 ID, locator: "쪽수·회차·타임코드" }]` |

### 가이드(단계) 데이터
`data/guides/<id>.json`. `demo-frame.json` 에 모든 기능이 들어 있습니다.

- `parts[]`: 부위 정의. `shapes` (rect/path/circle, 좌표는 `viewBox` 기준), `color`, `dashed`(미확인 부위 표시용)
- `steps[]`: 단계마다
  - `state`: `{ 부위코드: { x, y, r(회전°), s(배율), o(불투명도) } }` — 생략된 부위는 기본 위치
  - `highlight`: 강조할 부위 코드
  - `arrows`: `{ from:[x,y], to:[x,y], curve, label }`
  - `rotations`: `{ center:[x,y], radius, direction:"cw"|"ccw", angle, label }`
  - `callouts`: `{ at:[x,y], to:[x,y], text }`
  - `movements`: `{ part, kind(fold/rotate/slide/detach/attach/stow/deploy/flip…), direction, angle, axis, destination }`
- `kind`: `transform` / `combine` / `separate`
- `orderVerified: false` 이면 '순서 미확인' 배지가 표시됩니다.

## 콘텐츠 원칙
- 확인되지 않은 설정·제원·합체 구조는 만들지 않습니다. 비워 두면 화면에 **미등록** 으로 표시됩니다.
- 근거 유형(`basis`)과 검증 상태(`verification`)를 항상 함께 기록합니다.
- 이미지는 원작 애니메이션(작중 장면·공식 설정화) 중 사용 권한이 확인된 것만 씁니다. 현재는 자체 제작 SVG 엠블럼·개념도만 표시됩니다.
- 나무위키를 기본 출처로, 위키백과 일·한·영으로 교차 확인했습니다(모두 2차 자료, 2026-12-01 열람). 전 항목이 '확인 중' 상태이며, 출처끼리 다른 값은 '이견 있음'으로 표시합니다.
- 작업 규칙 전문은 `CLAUDE.md`, 작품별 진행 상황은 `PROGRESS.md`에 있습니다.

## 다국어
데이터는 `{ko, ja, en}` 구조입니다. `<html lang>` 값에 따라 `js/core/i18n.js` 의 `t()` 가 언어를 고르며, UI 라벨은 같은 파일의 `LABELS` 에 있습니다.

## 이미지 등록 (v2)

이미지는 **원작 애니메이션 이미지이고 사용 권한이 확인된 경우에만** 표시됩니다. `subject`가 `anime_scene`·`anime_settei`·`official_art`이고 `license`가 아래 중 하나여야 합니다. 그 외는 '미등록'으로 나옵니다(v5 등록부 형식 참고).
`self_made` · `licensed` · `permission_granted` · `public_domain` · `cc0` · `cc-by` · `cc-by-sa` · `cc-by-nc` · `cc-by-nc-sa`

이미지 파일은 `assets/images/` 에 두고 다음 형식으로 연결합니다.

```json
{ "src": "assets/images/da-garn-front.png", "alt": { "ko": "다간 정면" },
  "credit": "촬영·작성자", "license": "self_made", "sourceId": "sources.json의 ID" }
```

| 위치 | 필드 |
|---|---|
| 작품 대표 이미지 | `series.json` 작품 항목의 `keyVisual` |
| 로봇 대표·삼면도 | unit의 `images.main` / `images.front` / `images.side` / `images.back` |
| 형태별 이미지 | unit의 `images["form:<형태 id>"]` (예: `form:vehicle`, `form:robot`) |
| 무기·필살기 | weapon의 `image` |
| 등장인물·악당 | character의 `image` |
| 애니 vs 완구 비교 | toyDiff 항목의 `images.anime` / `images.toy` |
| 가이드 단계 | step의 `images.before` / `images.after` |

## 국내 더빙 명칭 (v2)

작품의 `overview.koreanReleases` 에 판(`video` / `kbs` / `sbs`)을 정의하고, 로봇·인물에 `dubNames` 를 넣습니다.

```json
"dubNames": { "kbs": { "ko": "..." }, "sbs": { "ko": "..." } }
```

값이 없으면 '확인 중'으로 표시되고, 통용 표기와 다르면 '원작명과 다름' 표시가 붙습니다.

## 합체 구조 가이드 생성

`tools/build-guides.mjs` 의 `SPECS` 에 구성 기체와 담당 부위(공통 인체 템플릿 `REGIONS`)를 적고 `node tools/build-guides.mjs` 를 실행하면 `data/guides/*.json` 이 생성됩니다. 출처가 없는 부위는 `dashed: true` 회색 파트로 두세요.

## 오프닝·엔딩 주제가 (v3)

작품 상세 페이지의 **주제가** 탭에 표시됩니다. 도감이 준비 중인 작품에서도 볼 수 있습니다. 데이터는 `data/themes/<작품ID>.json` 이며, `series.json`의 `themesFile` 로 연결합니다.

- `original`: 일본 원작 방영 정보와 `themes[]`
- `korean.status`: `registered`(판 등록) / `unregistered`(미등록: 정보 미확인) / `none`(한국어판 없음: 없다는 근거가 확인된 경우에만)
- `korean.versions[]`: 판마다 `{ id, type(broadcast/video), label, title, broadcaster, period, periodNote, reruns[], credits[], themes[], themesStatus, sources }`
- 곡(`themes[]`): `{ id, kind(op/ed/theme), phase(all/main/early/late/final/special), episodes, title:{orig, lang, ko, koBasis}, credits:[{role, name, lang}], films[], notes[], image, video, verification, sources }`
  - `kind: theme` 은 출처가 오프닝·엔딩을 구분하지 않은 '주제곡'입니다.
  - `title.koBasis: estimate` 는 자체 번역이며 화면에 '자체 번역'으로 표시됩니다. 제목이 확인되지 않았으면 `title: null`.
  - `credits.role`: `lyrics` `music` `arrangement` `music_arr` `lyrics_music` `all` `vocals` `production`
- 대표 이미지(`image`)는 다른 이미지와 같은 라이선스 규칙을 따릅니다.

### YouTube 영상
영상·음원은 내려받거나 저장하지 않고, 아래 조건을 모두 만족할 때만 클릭 시 `youtube-nocookie.com` 임베드로 불러옵니다.

```json
"video": { "provider": "youtube", "id": "11자리영상ID", "rights": "official",
           "channel": "업로드 채널명", "sourceId": "sources.json의 ID" }
```

`rights` 는 `official`(권리자 공식 채널 업로드) 또는 `rights_holder_permitted`(권리자 허락 확인)만 재생됩니다. 그 외에는 '공식 영상 미등록' 임시 화면이 나옵니다. 현재 등록된 영상은 없습니다. 2020년 선라이즈 공식 채널의 오프닝 영상 공개는 기간 한정이었고, 지금 재생 가능한 공식 영상 주소는 확인하지 못했습니다.

## 작품 데이터 생성 스크립트 (v4)

작품 데이터는 손으로 JSON을 고치는 대신 `tools/patches/`의 스크립트로 만듭니다. 다시 실행해도 같은 결과가 나옵니다.

| 스크립트 | 내용 |
|---|---|
| `build-lib.mjs` · `namu-lib.mjs` | 공용 도우미. 나무위키 문서를 `sources.json`의 `namu-*` 출처로 등록 |
| `dagarn-namu.mjs` · `dagarn-toydiff.mjs` · `dagarn-transform-guide.mjs` | 다간 보강(기존 데이터에 병합) |
| `<작품ID>-build.mjs` | 마이트가인·제이데커·골드란·다그온·가오가이가·가오가이가 FINAL·엑스카이저·파이버드 생성 |

합체 구조 가이드는 `tools/guide-specs/<작품ID>.mjs`에 부위 배정을 적고 `node tools/build-guides.mjs [작품ID]`로 생성합니다. 확인되지 않은 부위는 `dashed: true` 회색 파트로 둡니다. 인체 템플릿에는 `crest`·`wingL/R`·`forearmL/R`·`skirt`·`footL/R` 세부 부위가 추가되었습니다.

### 추가 필드
| 위치 | 필드 | 설명 |
|---|---|---|
| `overview.primaryDub` | `video` / `kbs` / `sbs` / `mbc` / `anibox` | 기본 표시 이름으로 쓸 더빙판. 해당 판의 `dubNames`가 있으면 화면 이름이 바뀌고 원래 표기는 `name.koOrig`(원작 음역)로 남습니다 |
| unit·character | `dubNames` | `{ 판: { ko } }` 판별 국내 명칭 |
| unit·character | `voiceKo` | 국내 성우. 인물은 `{ 판: 이름 }` |
| weapon | `dubNames` · `toyOnly` | 기술명의 더빙판 번역, 완구 오리지널 무장 표시 |
| unit | `combineNote` · `toyNote` · `modes` | 합체 메모, 완구 메모, 다단 변형 형태 목록 |
| unit | `nameBasis: "estimate"` | 국내 표기가 없어 영문명을 음역한 경우 |
| themes `korean.status` | `none` | 한국어판이 없다는 근거가 있을 때(예: 엑스카이저 국내 미수입) |

## 영상·이미지 (v5)

### 영상 등록부 `data/videos.json`
```json
{ "id": "YouTube 11자리 ID", "series": "작품ID 또는 *", "target": { "type": "theme|unit|series", "version": "jp|kbs|…", "theme": "주제가ID", "unit": "기체ID" },
  "kind": "op|ed|episode|song|transform|combine|finisher|final|toy|promo", "lang": "ko|ja", "title": "…", "channel": "…",
  "rights": "official|label_audio|unofficial|rights_holder_permitted|user_designated", "primary": true, "available": "ok", "embed": "ok|blocked", "verifiedAt": "YYYY-MM-DD", "note": { "ko": "…" } }
```
- 주제가 카드(`target.type: theme`)·기체 페이지(`unit`)·작품 「영상·이미지」 탭에 자동으로 연결됩니다(`js/core/video.js`).
- 주제가(`target.type: theme`)는 썸네일·재생 버튼·제목을 누르면 YouTube 영상 페이지가 새 탭으로 열립니다. 한 곡에 여러 영상이 있으면 `primary` → 방영 영상 → 공식 음원 순입니다.
- 그 밖의 영상은 클릭할 때만 YouTube IFrame API(youtube-nocookie)로 만듭니다. 재생 오류(101·150 외부 재생 제한, 100 삭제 등)는 안내 문구와 「YouTube에서 보기」 버튼으로 바뀝니다. `embed: blocked`는 처음부터 링크만 보여 줍니다.

### 이미지 등록부 `data/images/<작품ID>.json`
```json
{ "images": [ { "id": "…", "src": "assets/images/<작품ID>/….webp", "width": 0, "height": 0, "subject": "anime_scene|anime_settei|official_art",
    "caption": { "ko": "…" }, "alt": { "ko": "…" }, "targets": [ { "type": "unit|character|series", "id": "…", "slot": "main|form:<형태ID>|toy|gallery|keyVisual" } ],
    "license": "permission_granted", "episode": "화수(장면일 때)", "licenseUrl": "…", "author": "…", "authorUrl": "…", "sourceName": "Flickr", "sourceUrl": "…" } ],
  "refs": [ { "title": { "ko": "…" }, "url": "…", "note": { "ko": "권한 미확인 · 링크만" } } ] }
```
- `series.json`의 `imagesFile`로 연결되며, `data.js`가 기체(`images`·`gallery`)·인물(`image`)·작품(`keyVisual`)에 붙입니다.
- 사진은 클릭하면 확대되고, 같은 그룹(`data-gallery`) 안에서 이전/다음 버튼·좌우 방향키·스와이프로 넘깁니다. 불러오지 못한 이미지는 임시 이미지로 바뀝니다.
- 이미지 출처·라이선스와 영상 권리 상태 전체 목록은 출처 페이지(`sources.html#image-credits`, `#video-credits`)에 있습니다.

현재 등록: 영상 50편(모두 재생 가능 확인, 한국어판 16), 이미지 0장(원작 애니메이션 기준, 권한 확인된 이미지 없음).
