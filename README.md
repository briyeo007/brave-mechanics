# BRAVE MECHANICS — 용자 메카닉스 백과

용자 시리즈 로봇의 설정·제원·무장과 변형·합체 구조를 출처와 함께 정리하는 개인 취미용 메카닉 백과입니다.
HTML5 · CSS3 · Vanilla JavaScript(ES Modules) · JSON · SVG만 사용합니다. 빌드 과정이 없습니다.

## 수록 현황 (2026-12-01)

용자 시리즈 TV 8개 작품과 OVA 「용자왕 가오가이가 FINAL」, 모두 9개 작품.

| 항목 | 수 |
|---|---|
| 로봇 | 432 (합체 형태 80 · 합체 계열 33) |
| 등장인물·악당 | 87 |
| 변형·합체 가이드 | 37 (애니메이션 설정 기준, 자체 제작 SVG) |
| 출처 | 238 |
| YouTube 영상 | 주제가·홍보 37편 + 로봇 「변형·합체 및 필살기」 27편(지정 채널 GD-GX의 KBS·MBC판, 로봇 48건 연결) |
| 이미지 | 0 (원작 애니메이션 이미지 중 사용 권한이 확인된 것만 게시 → 현재 미등록) |

작품별 세부 현황과 남은 과제는 `PROGRESS.md`, 작업 규칙은 `CLAUDE.md`에 있습니다.

## 실행

JSON을 `fetch`로 읽기 때문에 HTML 파일을 더블클릭(file://)하면 동작하지 않습니다. 로컬 서버로 여세요.

- **VS Code Live Server**: `index.html` 우클릭 → *Open with Live Server*
- **Node**: `npx serve .`
- **Python**: `python -m http.server 8000`

## 배포

경로를 모두 상대 경로로 쓰므로 GitHub Pages의 저장소 하위 경로(`https://<계정>.github.io/brave-mechanics/`)와 Vercel 루트 어디서나 그대로 동작합니다. 빌드 과정이 없습니다.

### GitHub Pages
1. 저장소 *Settings → Pages* → Source: **Deploy from a branch**, Branch: `main` / `(root)` → Save.
2. 몇 분 뒤 `https://briyeo007.github.io/brave-mechanics/` 에서 열립니다. 관리자 페이지는 `…/brave-mechanics/admin/`.
   (`.nojekyll` 파일이 있어 Jekyll 처리 없이 그대로 배포됩니다.)

### Vercel
*Add New Project* → 저장소 선택 → Framework Preset: **Other**, Build Command 비움, Output Directory 비움(루트) → Deploy.

## 관리자 CMS (Supabase)

`/admin/` 에서 로그인한 관리자가 작품·로봇·등장인물·가이드·이미지·주제가 영상·출처를 추가·수정·삭제하고, **임시 저장 → 미리보기 → 게시** 순서로 홈페이지에 반영합니다. 게시하면 GitHub에 다시 push하지 않아도 바로 홈페이지에 보입니다.

### 동작 방식
- 사이트의 JSON 파일 하나가 Supabase 문서 하나입니다(경로 그대로, 예: `data/series/dagarn.json`).
  - `bm_drafts` 임시 저장본(관리자만) · `bm_published` 게시본(누구나 읽기) · `bm_revisions` 변경 이력(문서마다 최근 40건, 되살리기 가능)
- 홈페이지는 게시본이 있으면 그것을, 없거나 Supabase가 4초 안에 응답하지 않으면 저장소의 `data/*.json`을 읽습니다. 그래서 Supabase를 설정하기 전에도, Supabase가 멈춰도 사이트는 동작합니다.
- 미리보기: 관리자 화면의 「미리보기」 또는 아무 페이지 주소에 `?preview=1`을 붙이면, 로그인한 관리자에게만 임시 저장본이 보입니다(위쪽 노란 막대). `?preview=0` 또는 막대의 「미리보기 끝내기」로 끕니다.
- 이미지: 관리자 「이미지」에서 파일을 고르면 브라우저에서 WebP(긴 변 최대 1200px)로 바꿔 Storage 버킷 `bm-images/<작품ID>/<이미지ID>.webp`에 올립니다. 같은 이미지를 다시 올리면 교체됩니다. 원작 애니메이션 확인·사용 권한 확인에 체크해야 저장됩니다.
- 영상: 「주제가·영상」에 YouTube 주소(watch?v=·youtu.be·shorts·embed)를 붙여 넣으면 ID·제목·채널을 채웁니다. 대상(주제가 판·곡 ID 또는 기체)을 고르고 게시하면 주제가 카드·기체 페이지에 자동 연결됩니다. 로봇에 연결한 영상은 자동으로 「변형·합체 및 필살기」로 저장됩니다.
- 로봇 영상: 로봇 편집 화면 아래 「변형·합체 및 필살기 영상」 칸에서 YouTube 주소만 붙여 넣고 「▶ 영상 추가」 → 제목·채널 자동 입력 → 「원작 애니메이션 장면」·「이 로봇이 나오는 영상」 체크 → 확인. 썸네일 미리보기(YouTube 새 탭), 정보 고치기, ▲▼ 순서, 삭제(사유 기록)를 그 자리에서 합니다. 바로 저장되며 「홈페이지에 게시」를 누르면 공개됩니다. 사용자 지정 영상(가오가이거 KBS OP `BrEhsJ8sSIg` 등 3편)은 대상 변경이 막혀 있고, 삭제하려면 영상 ID를 직접 입력해야 합니다. 삭제한 영상은 `removed`에 사유와 함께 남습니다.
- 표시 순서: 목록의 ↑↓로 작품(order)·로봇·인물·이미지(갤러리)·영상·가이드 순서를 바꿉니다.
- 모든 항목은 텍스트 칸·선택 메뉴·체크박스·버튼으로 입력합니다(JSON·코드 입력 없음). 폼으로 열고 그대로 저장해도 기존 데이터는 한 글자도 바뀌지 않습니다(기존 항목 812건 왕복 검사).

### 화면 구성 (스마트폰·태블릿·PC)
| 메뉴 | 하는 일 |
|---|---|
| 홈 | 게시 안 한 변경과 「모두 게시」, 바로 가기, 작품별 현황, 최근 작업 |
| 작품 정보 | 작품 카드·순서, [기본 정보]·[작품 소개·방영]·[국내 방영판]·[주제가] 탭 |
| 로봇 / 등장인물·악당 | 작품 칩 → 사진 카드 목록(검색·진영·역할 필터) → 편집(대표 사진 올리기·바꾸기·삭제, 로봇의 「변형·합체 및 필살기 영상」 추가·미리보기·수정·삭제, 형태·제원·무기·합체 참여 로봇·애니 vs 완구) |
| 변형·합체 가이드 | 도면 미리보기 카드 → [기본 정보]·[부위](몸 부위 체크·색)·[단계](「+ 단계 추가」, 강조 부위·위치 슬라이더·화살표·말풍선·회전·움직임)·[분리] |
| 이미지 | 작품별 갤러리, 사진 올리기(보여 줄 곳 선택), 순서, 참고 링크 |
| 주제가·영상 | YouTube 주소 붙여 넣기 → 「판 · 곡」 또는 「로봇」 고르기 |
| 출처 | 나무위키·위키백과 자료 목록(나무위키는 제목만 넣으면 주소 자동) |
| 고급 설정 | 데이터 이전·검증·백업(개발용), 「영상 등록부 합치기」(로봇 영상 기준 변경 반영), 변경 이력·되살리기 |

- 화면 아래에 늘 **저장**(관리자만 보임)과 **홈페이지에 게시**(바로 공개) 버튼이 있습니다. 머리말의 초록 버튼으로 게시 안 한 변경을 한 번에 게시합니다.
- 카드·단계·무기 등 목록은 ⠿ 손잡이를 끌거나 ▲▼ 버튼으로 순서를 바꿉니다(마우스·터치 모두).

### 처음 설정 (한 번만)
1. [Supabase](https://supabase.com)에서 새 프로젝트를 만듭니다.
2. **SQL Editor** → New query → `supabase/schema.sql` 내용을 모두 붙여 넣고 **Run**. (테이블·RLS·게시 함수·Storage 버킷 `bm-images`가 만들어집니다. 다시 실행해도 안전합니다.)
3. **Authentication → Sign In / Providers**: Email 사용, **Allow new users to sign up 끄기**(회원가입 차단).
4. **Authentication → Users → Add user → Create new user**: 관리자 이메일·비밀번호 입력, *Auto Confirm User* 체크.
5. SQL Editor에서 관리자로 등록합니다(이메일을 바꿔 실행):
   ```sql
   insert into public.bm_admins (user_id, email)
     select id, email from auth.users where email = '관리자@이메일'
     on conflict (user_id) do nothing;
   ```
6. **Authentication → URL Configuration**: Site URL에 `https://briyeo007.github.io/brave-mechanics/admin/`, Redirect URLs에 같은 주소(와 로컬 테스트 주소)를 추가합니다(비밀번호 재설정 메일용).
7. **Project Settings → API**(또는 *API Keys*)에서 **Project URL**과 **anon public**(또는 publishable) 키를 복사해 `js/config.js`에 넣고 commit·push 합니다. 이 두 값은 공개되도록 만든 값이고 보호는 RLS가 맡습니다.
   > ⚠️ **service_role / secret 키는 절대 `js/config.js`나 저장소 어디에도 넣지 마세요.** 그 키는 RLS를 무시합니다. 이 CMS는 그 키가 필요 없습니다.
8. `https://briyeo007.github.io/brave-mechanics/admin/` → 로그인 → **고급 설정 → 데이터 이전·검증** → 「가져온 뒤 바로 게시」 체크 → **아직 없는 문서 모두 가져오기**. 끝나면 자동 검증 결과(일치 67/67, 항목 수 정적→Supabase 동일)가 나옵니다.

이후로는 관리자 페이지에서 고치고 게시만 하면 됩니다.

### 보안 요약
| 대상 | 방문자(anon) | 로그인했지만 관리자 아님 | 관리자(`bm_admins`) |
|---|---|---|---|
| `bm_published` 게시본 | 읽기 | 읽기 | 읽기·쓰기 |
| `bm_drafts` 임시 저장본 · `bm_revisions` 이력 | ✕ | ✕ | 읽기·쓰기 |
| Storage `bm-images` | 공개 URL로 보기 | 보기 | 업로드·교체·삭제 |
| `bm_save`·`bm_publish`·`bm_unpublish` 함수 | ✕ | 거부(관리자 검사) | 실행 |

### 정적 JSON과 맞추기
- 관리자 → 고급 설정 → **Supabase 내용 백업(JSON) 내려받기** → `node tools/apply-backup.mjs <백업파일>` (먼저 `--dry`로 바뀔 파일 확인) → commit. Supabase가 멈췄을 때 보이는 예비 데이터가 최신이 됩니다.
- 반대로 스크립트로 `data/*.json`을 고쳤으면 push한 뒤 데이터 이전의 **선택 문서 다시 가져오기**로 반영합니다(덮어쓴 이전 내용은 변경 이력에 남습니다).
- `data/`에 JSON 파일을 추가·삭제했으면 `node tools/build-manifest.mjs`로 `data/manifest.json`을 다시 만듭니다.

### 관리자 파일 구조
```
admin/index.html        관리자 페이지 (해시 라우팅: #/dashboard, #/units?series=dagarn&id=da-garn …)
admin/admin.css         관리자 스타일 (css/main.css 토큰 사용)
admin/js/app.js         로그인·로그아웃·비밀번호 재설정·메뉴
admin/js/sb.js          supabase-js 클라이언트 (anon 키)
admin/js/store.js       문서 읽기·임시 저장(충돌 검사)·게시·이력·Storage
admin/js/kit.js         폼 빌더(필드 정의 → 입력란, 정의 안 된 필드·값 형식 보존), 끌어서 순서, 확인 창, 알림
admin/js/page.js        카드 목록+편집 화면 공용 틀 (검색·필터·끌어서 순서·추가·수정·삭제·저장/게시 버튼)
admin/js/media.js       사진 올리기·바꾸기·삭제 (WebP 변환, 원작·권한 확인 창)
admin/js/views/         dashboard · series · units · characters · guides · images · videos · sources · advanced(이전·백업) · history
js/config.js            Supabase URL·anon 키 (비어 있으면 정적 JSON만 사용)
js/core/remote.js       공개 페이지의 게시본 읽기·미리보기 모드
supabase/schema.sql     테이블·RLS·함수·Storage 정책
tools/build-manifest.mjs · tools/apply-backup.mjs
```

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
- 영상·음원은 저장하지 않습니다. 주제가와 로봇 「변형·합체 및 필살기」 영상은 YouTube 영상 페이지로 새 탭 연결, 홍보 영상은 YouTube 임베드로만 재생합니다. 개인 업로드 영상은 화면에 '권리 확인 안 됨'으로 표시합니다.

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
| unit·character | `nameUser` | 사용자 지정 한국어 대표 명칭 `{ ko }`. 방영판 이름(`primaryDub`)보다 먼저 쓰고, 원래 `name.ko`는 `name.koOrig`(원작 기준 보조 명칭)로 함께 표시 |
| video | `designatedUrl` · `designatedAt` | 사용자가 지정한 영상의 받은 주소·날짜(`rights: user_designated`와 함께). `startBasis: user`는 사용자가 지정한 시작 시각 |
| video | `vtype` · `dub` · `caption` · `lang: und` | 영상 유형(anime/combine/transform/armed/weapon/skill/debut) · 더빙 구분(kbs/mbc/video/sbs/anibox/ja) · 표시 이름 · 언어 미확인. 정의: `js/core/videotypes.js` |
| themes `korean.status` | `none` | 한국어판이 없다는 근거가 있을 때(예: 엑스카이저 국내 미수입) |

## 로봇 분류·합체 계보 (v6, 2026-12-02)
공통 모듈 `js/core/lineage.js`가 유형·계열·합체 단계·구성원 수·구성원 역할을 계산하고, 도감(`js/pages/units.js`)·상세(`js/pages/unit.js`)·관리자(`admin/js/lineage-admin.js`)가 함께 씁니다.

```json
{ "id": "armed-fighbird", "types": ["armed_combo", "full_armor"],
  "members": [ { "unit": "fighbird", "role": "base" }, { "unit": "flame-brester", "role": "support" } ],
  "family": "선택: 작품 상세 families[]의 ID (비우면 자동)", "stage": 2, "memberCount": 2,
  "directCombine": false, "showVideos": true, "partMembers": [ "바로잡기 전 구성원(보존)" ] }
```
| 필드 | 뜻 |
|---|---|
| `types[]` | individual · component_robot · component_mecha · support_mecha · basic_combo · intermediate_combo · armed_combo · full_armor · additional_combo · power_up_combo · final_combo · special_combo · special_power_up (여러 개 가능, 비우면 구조로 추정) |
| `members[].role` | base 이전 합체 형태 · added 추가 구성원 · support 무장 합체 지원 메카 · replace 교체 구성원(`replaces`) · member (비우면 자동) |
| `stage` · `memberCount` | 합체 단계 · 구성원 수. 비우면 자동 계산(단계 = 구성원 최고 단계 + 1, 구성원 수 = 더 나눌 수 없는 구성원 수) |
| `family` + 작품 상세 `families[]` | 합체 계열. 비우면 같은 작품·같은 진영에서 합체로 이어진 로봇끼리 자동으로 묶고 대표 형태 이름 + 「계열」 |
| `showVideos` | 「변형·합체 및 필살기 영상」 영역. 비우면 합체 형태만 표시 |
| 영상 `start` · `startBasis` · `hidden` | 시작 시각(초, description=설명란·manual=직접 확인), 홈페이지 숨김 |

- 도감: 작품 → 합체 계열 → (구성 → 기본 → 무장·추가·강화 → 최종) 순. 필터: 전체·아군·적군·개별 로봇·합체 로봇·무장 합체·강화 및 최종 합체·지원 메카 + 작품·팀·계열 선택 + 검색.
- 상세: 이전 합체 형태·추가 구성원·다음 합체 형태·전체 합체 계보(이미지 + 「+」「→」, 누르면 이동). 해당 없는 항목은 숨김.
- 데이터 이전: `node tools/patches/lineage-build.mjs`(새 로봇 34기·관계 수정·유형·영상 시작 시각, 여러 번 실행해도 같음). Supabase에는 관리자 「고급 설정 → 로봇 분류·합체 계보 합치기」(덮어쓰지 않음, SQL 불필요).

## 영상·이미지 (v5)

### 영상 등록부 `data/videos.json`
```json
{ "id": "YouTube 11자리 ID", "series": "작품ID 또는 *", "target": { "type": "theme|unit|series", "version": "jp|kbs|…", "theme": "주제가ID", "unit": "기체ID" },
  "kind": "op|ed|episode|song|anime|promo", "lang": "ko|ja", "title": "…", "channel": "…", "seconds": 0,
  "rights": "official|label_audio|unofficial|rights_holder_permitted|user_designated", "primary": true, "available": "ok", "embed": "ok|blocked", "verifiedAt": "YYYY-MM-DD", "note": { "ko": "…" } }
```
- 주제가 카드(`target.type: theme`)·기체 페이지(`unit`)·작품 「영상·이미지」 탭에 자동으로 연결됩니다(`js/core/video.js`).
- 로봇 영상(`target.type: unit`)은 `kind: anime` = 「변형·합체 및 필살기 영상」 하나입니다(2026-12-02). 원작 애니메이션의 변형·합체·무기·필살기 장면을 모은 영상만 등록하고, 완구·프라모델·피규어·게임·팬메이드 영상은 넣지 않습니다. 같은 영상을 여러 로봇에 붙일 때는 로봇마다 항목을 둡니다. 썸네일·제목·재생 버튼 어디를 눌러도 YouTube 새 탭으로 열리고, 없으면 「영상 미등록」만 표시합니다.
  - 예전 분류(`transform`·`combine`·`finisher`·`final`)는 화면에서 `anime`로 읽고, `toy`는 표시하지 않습니다(`normalizeVideos`). 기존 완구 영상 13편은 `removed`에 원래 항목(`entry`)째 보존했습니다.
  - 등록 스크립트 `node tools/patches/unit-anime-videos.mjs`: 재생 상태와 장면 캡처(25·50·75% 지점)로 원작 장면인지 확인한 영상 목록, 로봇 대응(제목 또는 설명란 시각 기준)을 담고 있으며 Supabase용 SQL(`supabase/migrations/2026-12-02-unit-anime-videos.sql`)도 함께 만듭니다.
- 주제가(`target.type: theme`)는 썸네일·재생 버튼·제목을 누르면 YouTube 영상 페이지가 새 탭으로 열립니다. 한 곡에 여러 영상이 있으면 `primary` → 방영 영상 → 공식 음원 순입니다.
- 홍보 영상(`promo`) 등 그 밖의 영상은 클릭할 때만 YouTube IFrame API(youtube-nocookie)로 만듭니다. 재생 오류(101·150 외부 재생 제한, 100 삭제 등)는 안내 문구와 「YouTube에서 보기」 버튼으로 바뀝니다. `embed: blocked`는 처음부터 링크만 보여 줍니다.

### 이미지 수집 폴더 `image-import/`
모은 이미지를 `image-import/`에 넣으면 `tools/image-import/import.mjs`(scan → Claude 판별 → apply → publish)로 원본 보존·중복 검사·작품별 분류·이름 정리·도감 연결을 합니다. 사용 권한이 확인된 원작 애니메이션 이미지만 `publish`로 `assets/images/`·이미지 등록부에 반영됩니다. 자세한 순서는 `CLAUDE.md`, 폴더 안내는 `image-import/README.md`.

### 이미지 등록부 `data/images/<작품ID>.json`
```json
{ "images": [ { "id": "…", "src": "assets/images/<작품ID>/….webp", "width": 0, "height": 0, "subject": "anime_scene|anime_settei|official_art",
    "caption": { "ko": "…" }, "alt": { "ko": "…" }, "targets": [ { "type": "unit|character|series|guide", "id": "…", "slot": "main|form:<형태ID>|toy|gallery|keyVisual", "step": "guide일 때 단계 번호" } ],
    "license": "permission_granted", "episode": "화수(장면일 때)", "licenseUrl": "…", "author": "…", "authorUrl": "…", "sourceName": "Flickr", "sourceUrl": "…" } ],
  "refs": [ { "title": { "ko": "…" }, "url": "…", "note": { "ko": "권한 미확인 · 링크만" } } ] }
```
- `series.json`의 `imagesFile`로 연결되며, `data.js`가 기체(`images`·`gallery`)·인물(`image`)·작품(`keyVisual`)에 붙입니다.
- 사진은 클릭하면 확대되고, 같은 그룹(`data-gallery`) 안에서 이전/다음 버튼·좌우 방향키·스와이프로 넘깁니다. 불러오지 못한 이미지는 임시 이미지로 바뀝니다.
- 이미지 출처·라이선스와 영상 권리 상태 전체 목록은 출처 페이지(`sources.html#image-credits`, `#video-credits`)에 있습니다.

현재 등록(2026-12-02): 주제가·홍보 37편, 로봇 영상은 지정 채널 GD-GX(@Great-Dagarn-GX)의 KBS·MBC판 27편을 로봇 48건에 연결(`tools/patches/unit-videos-kbs.mjs`, 교체 전 204건은 `backups/unit-videos-2026-12-02.json`). Supabase에는 관리자 「고급 설정 → 로봇 영상 KBS·MBC판 교체 합치기」로 반영합니다. 관리자 로봇 편집 화면의 「여러 로봇에 한 번에 등록」으로 한 영상을 여러 합체 형태에 로봇별 시작 시각과 함께 연결할 수 있습니다. 주제가·홍보 37편(한국어판 16), 로봇 「변형·합체 및 필살기」 83편이 로봇 154기에 연결(200건). 이미지 0장(원작 애니메이션 기준, 권한 확인된 이미지 없음).

### 로봇 영상 기준 변경을 Supabase에 반영하기 (2026-12-02)
테이블·RLS 구조는 바뀌지 않습니다. `data/videos.json` 문서 내용만 바뀝니다. 아래 중 하나를 하면 됩니다.
1. **권장 — SQL 없음**: 관리자 「고급 설정 → 데이터 이전·검증 → 영상 등록부 합치기」. Supabase 임시 저장본을 덮어쓰지 않고, 로봇의 완구 영상은 삭제 기록으로 옮기고, 저장소에만 있는 로봇 영상을 추가합니다. 관리자가 고친 내용·지운 영상·주제가 영상과 키 순서가 그대로 남습니다. 끝나면 「홈페이지에 게시」.
2. **SQL**: Supabase 대시보드 → SQL Editor에 `supabase/migrations/2026-12-02-unit-anime-videos.sql`을 붙여 넣고 Run → 관리자에서 「홈페이지에 게시」. 실행 전 내용을 `bm_revisions`에 백업하며 여러 번 실행해도 안전합니다(jsonb 처리로 항목 안 키 순서만 바뀔 수 있음).
- Supabase에 영상 등록부가 아직 없으면 「아직 없는 문서 모두 가져오기」만 하면 됩니다.
- 어느 쪽도 하지 않아도 홈페이지는 완구 영상을 숨기고 예전 분류를 새 항목으로 보여 줍니다. 다만 새로 찾은 로봇 영상은 반영해야 게시본에 나타납니다(게시본이 없으면 홈페이지는 저장소의 `data/videos.json`을 읽으므로 바로 보입니다).
