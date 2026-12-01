// 오프닝·엔딩 주제가 패널
// - 한국어판 / 일본 원작 전환
// - 판(방송사·비디오)별 등록, 전기·후기·최종화 구분
// - YouTube 임베드: data/videos.json 등록부의 영상만, 클릭 시 로드(js/core/video.js)
//   영상·음원은 내려받거나 서버에 저장하지 않습니다.
import { t } from './i18n.js';
import { esc, tx, badgeVerif, sourceRefs, unregistered } from './ui.js';
import { imageSlot } from './media.js';
import { videoCard, videoLinkCard, setupVideos, isPlayable, watchUrl, RIGHTS } from './video.js';
export { isPlayable as isEmbeddable };

export const KIND = { op: '오프닝', ed: '엔딩', theme: '주제곡' };
export const KIND_EN = { op: 'OPENING', ed: 'ENDING', theme: 'THEME' };
const KIND_NOTE = { theme: '오프닝·엔딩 구분 확인 중' };
export const PHASE = { all: '전 기간', main: '정규', early: '전기', late: '후기', final: '최종화', special: '특별 사용' };
const ROLE = {
  lyrics: '작사', music: '작곡', arrangement: '편곡', music_arr: '작곡·편곡',
  lyrics_music: '작사·작곡', all: '작사·작곡·편곡', vocals: '노래', production: '제작'
};
const VERSION_TYPE = { broadcast: 'TV 방영', video: '비디오 출시' };

// 주제가 영상: 대표 1편은 썸네일 카드, 나머지는 링크 목록. 모두 YouTube 새 탭으로 엽니다.
function videoBlock(th, label) {
  const list = (th.videos || (th.video ? [th.video] : [])).filter(isPlayable);
  if (!list.length) return videoCard(null, { label, empty: '영상 미등록' });
  const [first, ...rest] = list;
  return `${videoLinkCard(first, { label })}${
    rest.length
      ? `<ul class="video-alt small">${rest
          .map((v) => `<li><a href="${watchUrl(v.id)}" target="_blank" rel="noopener noreferrer">▶ ${esc(v.title)} ↗</a> <span class="rights rights-${RIGHTS[v.rights].cls}">${esc(RIGHTS[v.rights].label)}</span></li>`)
          .join('')}</ul>`
      : ''
  }`;
}

function credits(list) {
  if (!list?.length) return `<p class="small">${unregistered('크레디트 미등록')}</p>`;
  return `<dl class="credit-list">${list
    .map((c) => `<div><dt>${esc(ROLE[c.role] || c.role)}</dt><dd lang="${esc(c.lang || 'ja')}">${esc(c.name)}</dd></div>`)
    .join('')}</dl>`;
}

function titleBlock(th) {
  if (!th.title) {
    return `<h4 class="theme-title">${unregistered('곡 제목 확인 중')}</h4>`;
  }
  const { orig, lang, ko, koBasis } = th.title;
  const koLine =
    ko && lang !== 'ko'
      ? `<p class="theme-ko">${esc(ko)} ${koBasis === 'estimate' ? '<span class="tag tag-muted" title="출처에 한국어 제목이 없어 자체 번역한 값입니다">자체 번역</span>' : '<span class="tag tag-muted" title="한국어 자료에 실린 표기">한국어 자료 표기</span>'}</p>`
      : '';
  return `<h4 class="theme-title" lang="${esc(lang || 'ja')}">${esc(orig)}</h4>${koLine}`;
}

function themeCard(th, sources) {
  const kind = KIND[th.kind] || th.kind;
  const label = `${kind}${th.title ? ` 「${th.title.orig}」` : ''}`;
  return `
  <article class="card theme-card" id="theme-${esc(th.id)}">
    ${isPlayable(th.video) ? `<div class="theme-video-top">${videoBlock(th, label)}</div>` : imageSlot(th.image, { label: `${kind} 대표 이미지`, ratio: '16 / 9' })}
    <div class="theme-body">
      <div class="card-tags">
        <span class="tag tag-kind-${esc(th.kind)}">${esc(kind)}</span>
        <span class="tag tag-phase-${esc(th.phase || 'all')}">${esc(PHASE[th.phase] || PHASE.all)}</span>
        ${th.episodes ? `<span class="tag mono">${esc(th.episodes)}</span>` : ''}
        ${th.variant ? `<span class="tag">${tx(th.variant)}</span>` : ''}
        ${KIND_NOTE[th.kind] ? `<span class="tag tag-muted">${esc(KIND_NOTE[th.kind])}</span>` : ''}
      </div>
      ${titleBlock(th)}
      ${th.titleNote ? `<p class="note small">${tx(th.titleNote)}</p>` : ''}
      ${credits(th.credits)}
      ${
        th.films?.length
          ? `<div class="film-list"><p class="small muted">영상 버전</p><ul>${th.films
              .map((f) => `<li><span class="tag tag-phase-${esc(f.phase)}">${esc(PHASE[f.phase] || f.phase)}</span> <span class="mono">${esc(f.episodes || '')}</span> ${tx(f.note)}</li>`)
              .join('')}</ul></div>`
          : ''
      }
      ${th.notes?.length ? `<ul class="fact-list small">${th.notes.map((n) => `<li>${tx(n)}</li>`).join('')}</ul>` : ''}
      ${isPlayable(th.video) ? '' : videoBlock(th, label)}
      <details class="theme-src">
        <summary>정보 출처 ${badgeVerif(th.verification)}</summary>
        ${sourceRefs(th.sources, sources)}
      </details>
    </div>
  </article>`;
}

// 오프닝 → 엔딩 → 구분 미확인 순, 같은 종류 안에서는 데이터 순서(전기 → 후기 → 최종화)를 유지
function themeGroups(list, sources) {
  if (!list?.length) return '';
  const order = ['op', 'ed', 'theme'];
  return order
    .map((k) => {
      const items = list.filter((x) => x.kind === k);
      if (!items.length) return '';
      return `<section class="theme-group" aria-label="${esc(KIND[k])}">
        <h4 class="theme-group-head"><span class="mono">${KIND_EN[k]}</span> ${esc(KIND[k])}</h4>
        <div class="theme-grid">${items.map((x) => themeCard(x, sources)).join('')}</div>
      </section>`;
    })
    .join('');
}

function broadcastRows(v) {
  const rows = [
    ['구분', esc(VERSION_TYPE[v.type] || v.type || '')],
    ['국내 제목', v.title ? `<strong>${tx(v.title)}</strong>${v.titleNote ? `<br><small class="muted">${tx(v.titleNote)}</small>` : ''}` : unregistered()],
    ['방송사·매체', esc(t(v.broadcaster) || v.broadcaster || '') || unregistered()],
    ['방영·발매', v.period ? `<span class="mono">${esc(v.period)}</span>${v.periodNote ? `<br><small class="muted">${tx(v.periodNote)}</small>` : ''}` : unregistered()]
  ];
  if (v.episodes) rows.push(['화수', `<span class="mono">${esc(v.episodes)}화</span>`]);
  if (v.reruns?.length)
    rows.push([
      '재방영·기타',
      v.reruns
        .map((r) => `${esc(r.broadcaster)}${r.period ? ` <span class="mono">${esc(r.period)}</span>` : ''}${r.note ? ` <small class="muted">(${tx(r.note)})</small>` : ''}`)
        .join('<br>')
    ]);
  if (v.credits?.length) rows.push(['더빙 제작', v.credits.map((c) => esc(c.name)).join(', ')]);
  return `<table class="spec-table version-table"><tbody>${rows
    .map(([k, val]) => `<tr><th scope="row">${k}</th><td>${val}</td></tr>`)
    .join('')}</tbody></table>`;
}

function versionBlock(v, sources, i) {
  return `
  <section class="version-block panel" id="ver-${esc(v.id)}">
    <header class="version-head">
      <p class="kicker mono">VERSION ${String(i + 1).padStart(2, '0')}</p>
      <h3>${tx(v.label)}${v.title ? ` <span class="muted">《${tx(v.title)}》</span>` : ''}</h3>
      ${badgeVerif(v.verification)}
    </header>
    <div class="version-meta">
      ${broadcastRows(v)}
      <details class="theme-src"><summary>방영 정보 출처</summary>${sourceRefs(v.sources, sources)}</details>
    </div>
    ${
      v.themes?.length
        ? themeGroups(v.themes, sources)
        : `<p class="theme-empty">${unregistered('주제가 미등록')} <span class="muted small">${tx(v.themesStatus) || '확인된 자료가 없습니다.'}</span></p>`
    }
  </section>`;
}

function koreanPanel(k, sources) {
  if (!k || k.status === 'unregistered' || !k.versions?.length) {
    const none = k?.status === 'none';
    return `
    <div class="theme-state ${none ? 'is-none' : ''}">
      <p class="kicker mono">${none ? 'NO KOREAN VERSION' : 'NOT REGISTERED'}</p>
      <h3>${none ? '한국어판 없음' : '미등록'}</h3>
      <p class="muted">${tx(k?.note) || (none ? '한국어판이 제작·방영되지 않은 것으로 확인되었습니다.' : '한국어판 정보를 아직 확인하지 못했습니다.')}</p>
      ${k?.sources?.length ? sourceRefs(k.sources, sources) : ''}
    </div>`;
  }
  const jump =
    k.versions.length > 1
      ? `<nav class="version-jump" aria-label="더빙판 바로가기">${k.versions
          .map((v) => `<a class="tag" href="#ver-${esc(v.id)}">${tx(v.label)}</a>`)
          .join('')}</nav>`
      : '';
  return `${k.note ? `<p class="note">${tx(k.note)}</p>` : ''}${jump}${k.versions.map((v, i) => versionBlock(v, sources, i)).join('')}`;
}

function originalPanel(o, sources) {
  if (!o) return `<div class="theme-state"><h3>미등록</h3></div>`;
  return versionBlock(
    {
      id: 'jp',
      type: 'broadcast',
      label: o.label,
      broadcaster: t(o.broadcaster),
      period: o.period,
      episodes: o.episodes,
      verification: o.verification,
      sources: o.sources,
      themes: o.themes
    },
    sources,
    0
  );
}

function summaryTable(data) {
  const rows = [];
  for (const th of data.original?.themes || []) rows.push(['일본 원작', th]);
  for (const v of data.korean?.versions || []) {
    if (!v.themes?.length) rows.push([t(v.label), null, v]);
    for (const th of v.themes || []) rows.push([t(v.label), th]);
  }
  if (!rows.length) return '';
  return `
  <div class="table-wrap"><table class="compare-table theme-summary">
    <caption class="sr-only">주제가 요약</caption>
    <thead><tr><th scope="col">판</th><th scope="col">구분</th><th scope="col">사용</th><th scope="col">제목</th><th scope="col">노래</th><th scope="col">영상</th></tr></thead>
    <tbody>${rows
      .map(([ver, th, v]) => {
        if (!th) return `<tr><th scope="row">${esc(ver)}</th><td colspan="5">${unregistered('주제가 미등록')}</td></tr>`;
        const vocals = (th.credits || []).find((c) => c.role === 'vocals');
        return `<tr><th scope="row">${esc(ver)}</th>
          <td>${esc(KIND[th.kind])}</td>
          <td>${esc(PHASE[th.phase] || '')}${th.episodes ? ` <span class="mono small">${esc(th.episodes)}</span>` : ''}</td>
          <td>${th.title ? `<a href="#theme-${esc(th.id)}" data-theme-jump="${esc(th.id)}" lang="${esc(th.title.lang || 'ja')}">${esc(th.title.orig)}</a>` : unregistered('확인 중')}</td>
          <td lang="${esc(vocals?.lang || 'ja')}">${vocals ? esc(vocals.name) : unregistered()}</td>
          <td>${isPlayable(th.video) ? `<a href="${watchUrl(th.video.id)}" target="_blank" rel="noopener noreferrer" class="tag tag-ok">▶ ${th.video.rights === 'label_audio' ? '음원' : '영상'} ↗</a>` : '<span class="muted small">미등록</span>'}</td></tr>`;
      })
      .join('')}</tbody>
  </table></div>`;
}

/** 주제가 패널 HTML */
export function renderThemes(data, sources, { defaultView = 'ko' } = {}) {
  if (!data) {
    return `<div class="theme-state"><h3>미등록</h3><p class="muted">이 작품의 주제가 데이터가 아직 없습니다.</p></div>`;
  }
  const kState =
    data.korean?.status === 'none' ? '한국어판 없음' : data.korean?.versions?.length ? `${data.korean.versions.length}개 판` : '미등록';
  return `
  <div class="themes" data-themes>
    <div class="theme-toolbar">
      <div class="seg" role="group" aria-label="주제가 판 전환">
        <button type="button" data-view="ko" aria-pressed="${defaultView === 'ko'}">한국어판 <small>${esc(kState)}</small></button>
        <button type="button" data-view="ja" aria-pressed="${defaultView === 'ja'}">일본어판(원작) <small>${(data.original?.themes || []).length}곡</small></button>
      </div>
      <p class="muted small">썸네일·재생 버튼·제목을 누르면 YouTube 영상이 새 탭에서 열립니다. 영상마다 권리 상태(공식·레이블 음원·개인 업로드)를 표시하며, 영상과 음원은 저장하지 않습니다.</p>
    </div>
    <div class="theme-view" data-view-panel="ko" ${defaultView === 'ko' ? '' : 'hidden'}>${koreanPanel(data.korean, sources)}</div>
    <div class="theme-view" data-view-panel="ja" ${defaultView === 'ja' ? '' : 'hidden'}>${originalPanel(data.original, sources)}</div>
    <h3 class="h-sub">한눈에 보기</h3>
    ${summaryTable(data)}
    <aside class="note small">
      공식 채널: <a href="${esc(sources.get('sunrise-yt')?.url || '#')}" target="_blank" rel="noopener noreferrer">SUNRISE Official (YouTube) ↗</a>
      — 2020년 시리즈 30주년 기념으로 각 작품 오프닝 영상이 기간 한정(2020-05-31까지) 공개된 바 있으나
      (<a href="${esc(sources.get('phileweb-2020-brave-yt')?.url || '#')}" target="_blank" rel="noopener noreferrer">PHILE WEB 2020-01-31 보도</a>),
      지금은 종료되었습니다. 일본어판은 레이블 공식 음원(Topic 채널), 한국어판은 방영분 녹화 영상(개인 업로드)과 KBS 미디어 공식 음원을 연결했습니다.
    </aside>
  </div>`;
}

/** 전환 버튼·영상 로드 이벤트 연결 */
export function setupThemes(root) {
  const box = root.querySelector('[data-themes]');
  if (!box) return;
  const buttons = [...box.querySelectorAll('[data-view]')];
  const show = (view) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    box.querySelectorAll('[data-view-panel]').forEach((p) => (p.hidden = p.dataset.viewPanel !== view));
    try { sessionStorage.setItem('bm-theme-view', view); } catch { /* 저장 불가 환경 */ }
  };
  buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.view)));
  let saved = null;
  try { saved = sessionStorage.getItem('bm-theme-view'); } catch { /* noop */ }
  if (saved === 'ko' || saved === 'ja') show(saved);

  // 요약표에서 곡으로 이동할 때 해당 판으로 전환
  box.addEventListener('click', (e) => {
    const a = e.target.closest('[data-theme-jump]');
    if (!a) return;
    const card = box.querySelector(`#theme-${CSS.escape(a.dataset.themeJump)}`);
    const panel = card?.closest('[data-view-panel]');
    if (panel?.hidden) show(panel.dataset.viewPanel);
    if (card) {
      e.preventDefault();
      card.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      card.classList.add('is-flash');
      setTimeout(() => card.classList.remove('is-flash'), 1200);
    }
  });

  setupVideos();
}
