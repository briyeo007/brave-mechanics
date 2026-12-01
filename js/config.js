// Supabase 연결 설정 (공개 값만 넣습니다)
// - SUPABASE_URL, SUPABASE_ANON_KEY: Supabase 대시보드 → Project Settings → API 의 Project URL 과
//   Publishable 키(sb_publishable_…, 권장) 또는 Legacy anon 키. 이 두 값은 브라우저에 공개되도록 설계된 값이며, 실제 보호는 RLS가 맡습니다.
// - service_role(secret) 키는 절대 여기에 넣지 마세요. 이 파일은 GitHub에 올라가고 누구나 볼 수 있습니다.
// - 두 값이 비어 있으면 사이트는 기존처럼 data/ 폴더의 JSON 파일만 읽습니다.
export const SUPABASE_URL = 'https://cfxkehbqukfzpdxafhaw.supabase.co';
// 새 Publishable 키(sb_publishable_…)를 씁니다. Legacy anon 키 대신 쓰는 공개용 키입니다.
export const SUPABASE_ANON_KEY = 'sb_publishable_FV1rDkwaVrHRM2z8tg54Bg_qJKTvmzI';

// 이미지 업로드용 Storage 버킷 (supabase/schema.sql 과 같은 이름)
export const STORAGE_BUCKET = 'bm-images';

// 관리자 페이지·미리보기에서만 불러오는 supabase-js (빌드 없이 ES 모듈 CDN 사용)
export const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// Supabase가 응답하지 않을 때(무료 프로젝트 일시 정지 등) 정적 JSON으로 넘어가기까지 기다리는 시간(ms)
export const REMOTE_TIMEOUT = 4000;
