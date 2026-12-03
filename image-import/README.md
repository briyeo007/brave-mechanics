# image-import — 이미지 수집 폴더

모은 이미지를 **이 폴더(image-import/) 바로 아래에 한꺼번에 넣고** Claude Code에 「image-import 분류해 줘」라고 말하면 됩니다.

## 폴더

| 폴더 | 내용 |
|---|---|
| `image-import/` (바로 아래) | 새로 넣는 이미지 (jpg·png·webp·gif·bmp·avif·tif) |
| `exkaiser/` … `gaogaigar-final/` | 작품별로 분류·이름 정리가 끝난 이미지 (작품 목록: `작품폴더.md`) |
| `_originals/<날짜>/` | 넣은 그대로의 원본 사본. 절대 고치지 않습니다 |
| `_review/` | 판별하기 어려운 이미지 + `확인요청.md`(질문 목록) |
| `_duplicates/` | 이미 있는 이미지와 바이트까지 똑같은 파일 |
| `_rejected/<사유>/` | 완구·피규어·프라모델·팬아트·AI·게임 화면 등 원작 애니메이션이 아닌 이미지 |
| `_work/` | 작업 파일(판별 대기 목록, 도감 목록) |
| `catalog.json` | 분류 기록(원본 해시·원래 이름·새 이름·대상·상태) |

## 파일 이름 규칙

`<작품ID>/<대상>_<부위>[_<설명>]_<번호>.<확장자>`

- 대상: `unit-<로봇ID>` · `char-<인물ID>` · `series`
- 부위: `main`(대표) · `front`/`side`/`back` · `form-<형태ID>`(예: `form-vehicle`) · `gallery` · `keyVisual`
- 예: `dagarn/unit-da-garn_form-vehicle_01.png`, `gaogaigar/char-mike-sounders-13_main_01.jpg`

## 홈페이지 게시 조건

원작 애니메이션 이미지(작중 장면·공식 설정화·공식 아트)이고 **사용 권한이 확인된 경우에만** 홈페이지에 올립니다.
권한이 확인되지 않은 이미지는 분류·도감 연결까지만 해 두고 「게시 대기」로 남습니다.

이 폴더의 이미지는 저장소(GitHub)에 올라가지 않습니다(.gitignore). 폴더 구조와 이 안내문만 올라갑니다.
