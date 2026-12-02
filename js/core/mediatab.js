// 작품 상세의 「영상·이미지」 탭
// - 한국어판/일본어판/전체 전환 (영상 언어 필터)
// - 종류별 영상(오프닝·엔딩·변형·합체 및 필살기·홍보)과 등록 현황표
// - 로봇 영상은 「변형·합체 및 필살기」 하나로 통합. 여러 로봇에 연결된 같은 영상은 한 번만 보여 주고 로봇 이름을 모두 붙입니다.
// - 사용 권한이 확인된 이미지 갤러리(확대·이전/다음), 권한 미확인 자료는 출처 링크만
import { esc, tx, unregistered } from './ui.js';
import { videoCard, videoLinkCard, VIDEO_KIND, VIDEO_LANG, isPlayable } from './video.js';
import { galleryGrid, isUsable, SUBJECT_LABEL } from './media.js';

const ORDER = ['episode', 'op', 'ed', 'song', 'anime', 'promo'];
const SUBJECT = SUBJECT_LABEL;

function targetLabel(v, unitName) {
  if (v.units?.length) return v.units.map(unitName).join(' · ');
  if (v.target?.type === 'unit') return unitName(v.target.unit);
  if (v.series === '*') return '용자 시리즈 공통';
  return '';
}

/** 로봇 영상(anime)은 같은 YouTube 영상을 한 장으로 묶습니다. */
function mergeUnitVideos(list) {
  const out = [];
  const seen = new Map();
  for (const v of list) {
    if (v.kind !== 'anime' || v.target?.type !== 'unit') { out.push(v); continue; }
    const m = seen.get(v.id);
    if (m) { if (!m.units.includes(v.target.unit)) m.units.push(v.target.unit); continue; }
    const item = { ...v, units: [v.target.unit] };
    seen.set(v.id, item);
    out.push(item);
  }
  return out;
}

export function renderMediaTab({ seriesId, videos, detail, unitName }) {
  const all = (videos || []).filter(isPlayable);
  const list = mergeUnitVideos(all);
  const unitsWithVideo = new Set(all.filter((v) => v.kind === 'anime' && v.target?.type === 'unit').map((v) => v.target.unit));
  const byKind = Object.fromEntries(ORDER.map((k) => [k, list.filter((v) => v.kind === k)]));
  const imgs = (detail?.media?.images || []).filter(isUsable);
  const refs = detail?.media?.refs || [];
  const unitsWithImg = new Set(imgs.flatMap((i) => (i.targets || []).filter((x) => x.type === 'unit').map((x) => x.id)));
  const charsWithImg = new Set(imgs.flatMap((i) => (i.targets || []).filter((x) => x.type === 'character').map((x) => x.id)));
  const nUnits = detail?.units?.length || 0;
  const nChars = detail?.characters?.length || 0;
  const count = (k, lang) => byKind[k].filter((v) => !lang || v.lang === lang).length;

  const coverage = [
    ['한국어판 오프닝·엔딩', count('op', 'ko') + count('ed', 'ko')],
    ['한국어판 공식 음원', count('song', 'ko')],
    ['일본어판 오프닝·엔딩', count('op', 'ja') + count('ed', 'ja')],
    ['변형·합체 및 필살기 영상 (원작 애니메이션)', count('anime')],
    ['영상이 있는 로봇', `${unitsWithVideo.size} / ${nUnits}`],
    ['공식 홍보·Blu-ray 영상', count('promo')],
    ['원작 이미지 (사용 권한 확인)', imgs.length],
    ['이미지가 있는 로봇', `${unitsWithImg.size} / ${nUnits}`],
    ['이미지가 있는 인물', `${charsWithImg.size} / ${nChars}`]
  ];

  const section = (k) => {
    const items = byKind[k];
    if (!items.length) return '';
    return `
    <section class="media-group" data-kind="${k}">
      <h3 class="h-sub">${esc(VIDEO_KIND[k])} <span class="count">${items.length}</span></h3>
      <div class="video-grid">${items
        .map(
          (v) => `<div class="video-item" data-lang="${esc(v.lang || '')}">
            <div class="card-tags"><span class="tag">${esc(VIDEO_LANG[v.lang] || v.lang || '')}</span>${
              targetLabel(v, unitName) ? `<span class="tag tag-muted">${esc(targetLabel(v, unitName))}</span>` : ''
            }</div>
            ${v.target?.type === 'theme' || v.kind === 'anime' ? videoLinkCard(v) : videoCard(v)}
          </div>`
        )
        .join('')}</div>
    </section>`;
  };

  const bySubject = {};
  for (const i of imgs) (bySubject[i.subject || 'etc'] ||= []).push(i);

  return `
  <div class="media-tab" data-media-tab>
    <div class="theme-toolbar">
      <div class="seg" role="group" aria-label="영상 언어 전환">
        <button type="button" data-lang-filter="all" aria-pressed="false">전체 <small>${list.length}</small></button>
        <button type="button" data-lang-filter="ko" aria-pressed="true">한국어판 <small>${list.filter((v) => v.lang === 'ko').length}</small></button>
        <button type="button" data-lang-filter="ja" aria-pressed="false">일본어판 <small>${list.filter((v) => v.lang === 'ja').length}</small></button>
      </div>
      <p class="muted small">영상은 YouTube 임베드로만 재생하며 내려받거나 저장하지 않습니다. 외부 재생이 막힌 영상은 「YouTube에서 보기」로 열 수 있습니다.</p>
    </div>

    <h3 class="h-sub">등록 현황</h3>
    <div class="table-wrap"><table class="compare-table media-coverage">
      <caption class="sr-only">영상·이미지 등록 현황</caption>
      <tbody>${coverage
        .map(([k, n]) => `<tr><th scope="row">${esc(k)}</th><td>${n === 0 || n === '0' ? unregistered('미등록') : `<strong class="mono">${esc(String(n))}</strong>`}</td></tr>`)
        .join('')}</tbody>
    </table></div>

    ${ORDER.map(section).join('') || `<p>${unregistered('등록된 영상 없음')}</p>`}
    <p class="media-empty-filter muted" hidden>이 언어로 등록된 영상이 없습니다.</p>

    <h3 class="h-sub">이미지 갤러리 <span class="count">${imgs.length}</span></h3>
    ${
      imgs.length
        ? Object.entries(bySubject)
            .map(([s, l]) => `<h4 class="h-sub small">${esc(SUBJECT[s] || '기타')}</h4>${galleryGrid(l, { group: `series-${seriesId}` })}`)
            .join('')
        : `<p class="muted">${unregistered('미등록')} 사용 권한이 확인된 원작 애니메이션 이미지(작중 장면·공식 설정화)를 확보하지 못했습니다. 관련 없는 이미지로 대체하지 않고 비워 둡니다.</p>`
    }
    ${
      refs.length
        ? `<h3 class="h-sub">공식 이미지 참고 링크 <small class="muted">(권한 미확인 · 링크만 제공)</small></h3>
      <ul class="ref-list">${refs
        .map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${tx(r.title)} ↗</a>${r.note ? ` <span class="muted small">— ${tx(r.note)}</span>` : ''}</li>`)
        .join('')}</ul>`
        : ''
    }
    <aside class="note small">
      이미지는 <strong>원작 애니메이션</strong>의 작중 장면과 공식 애니메이션 설정화만 싣습니다. 완구(DX·SMP·프라모델)·피규어 사진, 팬아트, AI 생성 이미지, 게임 화면, 원작과 디자인이 다른 이미지는 쓰지 않습니다.
      원작 이미지의 권리는 저작권자(선라이즈 등)에게 있으며, 이용 허락이 확인된 것만 게시합니다. 아래 링크에서 원작 이미지를 볼 수 있습니다.
      「변형·합체 및 필살기」 영상은 원작 애니메이션 장면을 모은 YouTube 영상만 싣고, 완구·프라모델·피규어·게임·팬메이드 영상은 싣지 않습니다. 누르면 YouTube 새 탭에서 열립니다.
    </aside>
  </div>`;
}

export function setupMediaTab(root) {
  const box = root.querySelector('[data-media-tab]');
  if (!box) return;
  const btns = [...box.querySelectorAll('[data-lang-filter]')];
  btns.forEach((b) =>
    b.addEventListener('click', () => {
      const lang = b.dataset.langFilter;
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      let shown = 0;
      for (const it of box.querySelectorAll('.video-item')) {
        const on = lang === 'all' || it.dataset.lang === lang;
        it.hidden = !on;
        if (on) shown++;
      }
      for (const g of box.querySelectorAll('.media-group')) g.hidden = ![...g.querySelectorAll('.video-item')].some((x) => !x.hidden);
      box.querySelector('.media-empty-filter').hidden = shown > 0;
    })
  );
  // 한국어판을 기본으로 표시
  box.querySelector('[data-lang-filter="ko"]')?.click();
}

