// YouTube 주소 해석과 영상 정보 읽기 (주제가·영상 화면, 로봇 편집 화면에서 함께 씁니다)
export const YT_ID = /^[A-Za-z0-9_-]{11}$/;

/** watch?v= · youtu.be · shorts · embed · live 주소 또는 11자리 번호 → { id, start } */
export function parseYouTube(input) {
  const s = (input || '').trim();
  if (YT_ID.test(s)) return { id: s };
  let u;
  try { u = new URL(s); } catch { return null; }
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  let id = null;
  if (host === 'youtu.be') id = u.pathname.slice(1, 12);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/) || [])[1];
  if (!id || !YT_ID.test(id)) return null;
  const t = u.searchParams.get('t') || u.searchParams.get('start');
  return { id, start: t ? parseInt(t, 10) || undefined : undefined };
}

/** YouTube oEmbed로 제목·채널을 읽습니다. ok: true(공개 영상) · false(삭제·비공개 등) · null(네트워크 문제로 확인 못 함) */
export async function oembed(id) {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`);
    if (!r.ok) return { ok: false, status: r.status };
    const j = await r.json();
    return { ok: true, title: j.title, channel: j.author_name };
  } catch {
    return { ok: null };
  }
}

export const watchUrl = (id) => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
export const thumbUrl = (id) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
