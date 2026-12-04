import { loadJSON, getAllUnits, getSeriesList } from '../core/data.js';
import { t, label, LABELS } from '../core/i18n.js';
import { renderShell, setMeta, esc, tx, badgeBasis, badgeVerif, loading, fetchErrorHint } from '../core/ui.js';
import { LICENSE_LABEL } from '../core/media.js';
import { RIGHTS, VIDEO_KIND, watchUrl, normalizeVideos } from '../core/video.js';

renderShell('sources');
setMeta('출처 및 자료 기준', '데이터 출처 목록과 정보 표기 기준');
const root = document.getElementById('app');
loading(root);

try {
  const [{ sources }, units, series, vids] = await Promise.all([loadJSON('data/sources.json'), getAllUnits(), getSeriesList(), loadJSON('data/videos.json').catch(() => ({ videos: [] }))]);
  // 같은 영상이 여러 로봇에 연결돼 있으면 한 줄로 묶습니다.
  const unitName = (id) => t(units.find((u) => u.id === id)?.name) || id;
  const videoRows = [];
  for (const v of normalizeVideos(vids.videos)) {
    const prev = videoRows.find((x) => x.id === v.id && x.kind === v.kind && x.series === v.series);
    if (prev && v.target?.type === 'unit') { prev.units.push(v.target.unit); continue; }
    videoRows.push({ ...v, units: v.target?.type === 'unit' ? [v.target.unit] : [] });
  }
  const regs = await Promise.all(series.map((x) => (x.imagesFile ? loadJSON(x.imagesFile).catch(() => null) : null)));
  const images = regs.flatMap((r) => (r?.images || []).map((i) => ({ ...i, series: r.series })));
  const sTitle = (id) => (id === '*' ? '공통' : t(series.find((x) => x.id === id)?.title) || id);

  const usage = (sid) => units.filter((u) => (u.sources || []).some((r) => r.id === sid));

  root.innerHTML = `
  <section class="container section page-head">
    <p class="kicker mono">REFERENCES &amp; POLICY</p>
    <h1>출처 및 자료 기준</h1>
    <p class="muted">BRAVE MECHANICS에 등록된 모든 정보의 출처와, 정보를 구분해 표시하는 기준입니다.</p>
  </section>

  <section class="container section-tight">
    <header class="section-head"><p class="kicker mono">01 · SOURCES</p><h2>등록된 출처 <span class="mono muted">${sources.length}</span></h2></header>
    <div class="guide-grid">
      ${sources
        .map((s) => {
          const used = usage(s.id);
          return `
        <article class="card source-card" id="src-${esc(s.id)}">
          <div class="card-tags"><span class="tag">${esc(label('sourceKind', s.kind))}</span>${s.tier ? `<span class="tag tag-muted">${esc(label('tier', s.tier))}</span>` : ''}</div>
          <h3>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>` : esc(s.title)}</h3>
          <dl class="source-meta">
            <dt>발행처</dt><dd>${esc(s.publisher || '-')}</dd>
            ${s.author ? `<dt>저자</dt><dd>${esc(s.author)}</dd>` : ''}
            ${s.published ? `<dt>발행일</dt><dd class="mono">${esc(s.published)}</dd>` : ''}
            ${s.accessed ? `<dt>열람일</dt><dd class="mono">${esc(s.accessed)}</dd>` : ''}
            ${s.revision ? `<dt>판본</dt><dd>${esc(s.revision)}</dd>` : ''}
            <dt>사용 항목</dt><dd>${used.length ? used.map((u) => `<a href="unit.html?id=${encodeURIComponent(u.id)}">${tx(u.name)}</a>`).join(', ') : '-'}</dd>
          </dl>
          ${s.note ? `<p class="note small">${tx(s.note)}</p>` : ''}
        </article>`;
        })
        .join('')}
    </div>
  </section>

  <section class="container section">
    <header class="section-head"><p class="kicker mono">02 · EVIDENCE BASIS</p><h2>근거 유형</h2></header>
    <div class="legend-grid">
      ${Object.keys(LABELS.basis).map((b) => `<div class="legend-item">${badgeBasis(b)}<p>${esc(LABELS.basisDesc[b])}</p></div>`).join('')}
    </div>
  </section>

  <section class="container section">
    <header class="section-head"><p class="kicker mono">03 · VERIFICATION</p><h2>검증 상태</h2></header>
    <div class="legend-grid">
      ${Object.keys(LABELS.verification).map((v) => `<div class="legend-item">${badgeVerif(v)}<p>${esc(LABELS.verificationDesc[v])}</p></div>`).join('')}
      <div class="legend-item"><span class="unreg">미등록</span><p>자료가 없어 비워 둔 항목. 임의로 채우지 않습니다.</p></div>
    </div>
  </section>

  <section class="container section">
    <header class="section-head"><p class="kicker mono">04 · EDITORIAL POLICY</p><h2>편집 원칙</h2></header>
    <div class="panel">
      <ul class="policy-list">
        <li>확인되지 않은 로봇 설정, 제원, 합체 구조는 임의로 만들지 않고 <span class="unreg">미등록</span> 또는 <span class="unreg">미확인</span>으로 표시합니다.</li>
        <li>BRAVE MECHANICS는 원작 애니메이션 전문 로봇도감입니다. 작품·로봇·등장인물·변형·합체·무기·필살기·주제가 등 원작 애니메이션 콘텐츠만 다룹니다.</li>
        <li>공식 설정, 애니메이션 분석, 2차 자료, 자체 추정을 구분하고, 자체 추정은 공식 정보처럼 표기하지 않습니다.</li>
        <li>변형·합체 가이드의 도식은 실제 기체 형상이 아닌 자체 제작 개념도입니다. 단계 순서가 확인되지 않은 가이드에는 <span class="tag tag-warn">순서 미확인</span>을 표시합니다.</li>
        <li>이미지는 원작 애니메이션의 작중 장면과 공식 애니메이션 설정화만 게재합니다. 그 밖의 이미지는 쓰지 않습니다. 사용 권한이 확인되지 않으면 다른 이미지로 대체하지 않고 <span class="unreg">미등록</span>으로 둡니다.</li>
        <li>변형·합체 가이드는 애니메이션 설정(작중 서술)을 기준으로 부위를 배정합니다.</li>
        <li>영상과 음원은 내려받거나 저장하지 않고 YouTube 임베드로만 재생합니다. 권리자·제조사·레이블 공식 채널 영상을 우선하며, 사용자가 지정한 영상은 '권리 확인 안 됨'으로 표시합니다. 외부 재생이 막힌 영상은 YouTube로 연결만 합니다.</li>
        <li>출처를 바탕으로 도감에 수록한 정보는 <span class="badge badge-v-checking">수록 완료</span>, 여러 자료로 대조가 끝난 정보는 <span class="badge badge-v-verified">확인됨</span>, 자료끼리 다른 정보는 <span class="badge badge-v-disputed">이견 있음</span>으로 표시합니다.</li>
      </ul>
      <p class="muted small">수록 작품 ${series.length}개 · 등록 기체 ${units.length}기 · 등록 출처 ${sources.length}건 · 이미지 ${images.length}장 · 영상 ${new Set(videoRows.map((v) => v.id)).size}편</p>
    </div>
  </section>

  <section class="container section" id="image-credits">
    <header class="section-head"><p class="kicker mono">05 · IMAGE CREDITS</p><h2>이미지 출처·라이선스</h2>
      <p class="muted">원작 애니메이션 이미지 중 이용 허락이 확인된 것만 이곳에 출처와 함께 기록합니다.</p></header>
    ${images.length ? '' : '<p><span class="unreg">미등록</span> 현재 게재 중인 이미지는 없습니다.</p>'}
    ${images.length ? `<div class="table-wrap"><table class="compare-table">
      <thead><tr><th scope="col">작품</th><th scope="col">내용</th><th scope="col">저작권자·제공</th><th scope="col">라이선스</th><th scope="col">원본</th></tr></thead>
      <tbody>${images
        .map((i) => `<tr><td>${esc(sTitle(i.series))}</td><td>${tx(i.caption)}</td><td>${i.authorUrl ? `<a href="${esc(i.authorUrl)}" target="_blank" rel="noopener noreferrer">${esc(i.author)}</a>` : esc(i.author || '')}</td>
          <td>${i.licenseUrl ? `<a href="${esc(i.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(LICENSE_LABEL[i.license] || i.license)} ${esc(i.licenseVersion || '')}</a>` : esc(LICENSE_LABEL[i.license] || i.license)}</td>
          <td><a href="${esc(i.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(i.sourceName || '원본')} ↗</a></td></tr>`)
        .join('')}</tbody>
    </table></div>` : ''}
  </section>

  <section class="container section" id="video-credits">
    <header class="section-head"><p class="kicker mono">06 · VIDEO SOURCES</p><h2>영상 출처·권리 상태</h2>
      <p class="muted">2026-12-01·02 YouTube에서 존재·채널·재생 가능 여부를 확인했습니다. 로봇의 「변형·합체 및 필살기」 영상은 영상 장면 캡처로 원작 애니메이션 장면인지 확인했고, 장면 시작 시각은 영상 설명란에 적힌 것만 메모에 옮겼습니다.</p></header>
    <div class="table-wrap"><table class="compare-table">
      <thead><tr><th scope="col">작품</th><th scope="col">종류</th><th scope="col">제목</th><th scope="col">연결 로봇</th><th scope="col">채널</th><th scope="col">권리 상태</th><th scope="col">외부 재생</th></tr></thead>
      <tbody>${videoRows
        .map((v) => `<tr><td>${esc(sTitle(v.series))}</td><td>${esc(VIDEO_KIND[v.kind] || v.kind)}</td>
          <td><a href="${watchUrl(v.id)}" target="_blank" rel="noopener noreferrer">${esc(v.title)} ↗</a></td><td>${v.units.length ? esc(v.units.map(unitName).join(', ')) : '—'}</td><td>${esc(v.channel)}</td>
          <td>${esc(RIGHTS[v.rights]?.label || v.rights)}</td><td>${v.kind === 'anime' ? '새 탭 링크' : v.embed === 'ok' ? '가능' : v.embed === 'blocked' ? '<span class="unreg">제한</span>' : '미확인'}</td></tr>`)
        .join('')}</tbody>
    </table></div>
  </section>`;
} catch (e) {
  fetchErrorHint(root, e);
}
