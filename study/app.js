/* 공부방 화면 — 주소: #/ (첫 화면), #/단원/read|lab|quiz|note */
(function () {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const main = $('#main'), KEY = 'clalaStudy.v1', F = STUDY.fig, tx = STUDY.T.tx, val = f => typeof f === 'function' ? f() : f;
  const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    home: ic('<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/>'),
    read: ic('<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500z"/><path d="M12 6.500V19"/>'),
    lab: ic('<path d="M6 4v13.500A2.500 2.500 0 0 0 8.500 20h7a2.500 2.500 0 0 0 2.500-2.500V4"/><path d="M8.500 9h7"/><path d="M10 13h.01M14 14.500h.01M11.500 16.500h.01"/>'),
    quiz: ic('<path d="M4 20l1-4L16 5a2 2 0 0 1 3 3L8 19z"/><path d="M14 7l3 3"/>'),
    note: ic('<path d="M4 12a8 8 0 1 0 2.500-5.800"/><path d="M4 4.500v4h4"/>'),
    ok: ic('<path d="M5 12.500l4.500 4.500L19 7.500"/>'), play: ic('<path d="M8 5.500v13l10-6.500z"/>'), pause: ic('<path d="M9 6v12M15 6v12"/>'),
  };

  /* ── 기록(이 브라우저에만 저장) ── */
  let S = { known: {}, q: {}, note: {} };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const kid = (u, id) => u.id + '.' + id;
  const stat = u => {
    const k = u.concepts.filter(c => S.known[kid(u, c.id)]).length, q = u.quiz.filter(x => (S.q[kid(u, x.id)] || {}).ok).length;
    return { k, q, kt: u.concepts.length, qt: u.quiz.length, pct: Math.round((k + q) / (u.concepts.length + u.quiz.length) * 100), note: u.quiz.filter(x => S.note[kid(u, x.id)]).length };
  };

  let lab = null, keyFn = null, toastT = 0;
  const toast = s => { $('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = s; document.body.append(d); clearTimeout(toastT); toastT = setTimeout(() => d.remove(), 2200); };

  const name = u => `${u.grade} ${u.subject} ${u.no}단원`;
  /* 어느 단원인지 알려 주는 작은 줄. 모든 단원 화면의 제목 위에 둔다 */
  const where = u => `<p class="where">${name(u)}</p>`;

  /* ── 핵심 용어 ── 단원 화면 아래에 펼쳐 두고, 개념이나 문제를 보다가는 창으로 연다 */
  const wordsHtml = u => { const w = (STUDY.words || {})[u.id]; if (!w) return ''; const row = ([t, d, to], old) => { const [a, b] = (to || '').split('/'), x = b ? STUDY.units.find(v => v.id === a) : u; return `<div><dt>${tx(t)}</dt><dd>${tx(d)}${to ? ` <a href="#/${x.id}/read/${b || a}">${old ? `${x.t}에서 다시 보기` : '배우는 곳'}</a>` : ''}</dd></div>`; }; return `<div class="wg"><h3>예전에 배운 말</h3><dl>${w.old.map(r => row(r, 1)).join('')}</dl></div><div class="wg"><h3>이 단원에서 나오는 말</h3><dl>${w.now.map(r => row(r)).join('')}</dl></div>`; };
  const wordsPart = u => `<section class="part" id="words"><header><h2>핵심 용어</h2><p>잊은 말이 있으면 여기서 찾아보세요</p></header>${wordsHtml(u)}</section>`;
  const closeWords = () => { const d = $('.wd'); if (d) d.close(); };
  function openWords(u) {
    closeWords(); const d = document.createElement('dialog'); d.className = 'wd'; d.setAttribute('aria-labelledby', 'wdt');
    d.innerHTML = `<header><h2 id="wdt">${u.t} 핵심 용어</h2><button type="button" class="pill sm" data-x>닫기</button></header><div class="wdb">${wordsHtml(u)}</div>`; document.body.append(d);
    d.onclick = e => { if (e.target === d || e.target.closest('[data-x], a')) d.close(); }; d.onclose = () => d.replaceWith(); d.showModal();
  }

  /* 과목(수학, 과학)을 먼저 나누고, 그 안에서 이른 학년부터 놓는다. 순서는 언제나 같다(자리가 바뀌면 찾기 어렵다) */
  const AREA = ['수학', '과학', '국어', '영어', '사회', '역사'], area = u => u.area || AREA.find(a => u.subject.includes(a)) || u.subject, course = u => u.subject === area(u) ? u.grade : `${u.grade} ${u.subject}`;
  const year = u => { const m = /([초중고])(\d)(?:-(\d))?/.exec(u.grade) || []; return ({ 초: 0, 중: 6, 고: 9 }[m[1]] || 0) + +(m[2] || 0) + (m[3] || 0) / 10; }, rank = u => { const i = AREA.indexOf(area(u)); return i < 0 ? 99 : i; };
  STUDY.units.sort((a, b) => rank(a) - rank(b) || year(a) - year(b));
  const by = (L, f) => { const m = new Map(); L.forEach(u => m.set(f(u), [...(m.get(f(u)) || []), u])); return [...m]; }, shelves = () => by(STUDY.units, area).map(([a, L]) => [a, by(L, course)]);

  /* ── 메뉴 ── */
  const TABS = u => [['read', u.lessons ? '개념' : '요약'], ['lab', '실험실'], ['quiz', '문제'], ['note', '틀린 문제']].filter(t => t[0] !== 'lab' || u.hasLab);
  function chrome(u, view) {
    const all = STUDY.units.map(stat), st = u ? stat(u) : { k: 0, q: 0, kt: 0, qt: 0, note: 0, pct: Math.round(all.reduce((a, s) => a + s.k + s.q, 0) / all.reduce((a, s) => a + s.kt + s.qt, 0) * 100) }, side = $('#side'), top = side.scrollTop;
    const cnt = { read: `${st.k}/${st.kt}`, lab: '', quiz: `${st.q}/${st.qt}`, note: st.note || '' };
    $('#side').innerHTML = `<a class="brand" href="#/" aria-label="공부방 홈"><img src="/ai/favicon.svg" alt="">QueryBot <span>공부방</span></a>
      <a class="nav ${!u ? 'on' : ''}" href="#/" ${!u ? 'aria-current="page"' : ''}>${I.home}공부방 홈</a>` +
      shelves().map(([a, C]) => `<div class="area">${a}</div>` + C.map(([k, L]) => `<div class="lbl">${k}</div>` + L.map(x => x !== u ? `<a class="nav sub" href="#/${x.id}/read">${x.t}<em>${stat(x).pct ? stat(x).pct + '%' : ''}</em></a>` : `<div class="cur"><b>${x.t}</b>${TABS(x).map(([k, t]) => `<a class="nav ${view === k ? 'on' : ''}" ${view === k ? 'aria-current="page"' : ''} href="#/${x.id}/${k}">${I[k]}${t}<em>${cnt[k]}</em></a>`).join('')}</div>`).join('')).join('')).join('') +
      `<div class="foot"><div class="row"><span>${u ? u.t : '전체'} 진도</span><span>${st.pct}%</span></div><div class="bar"><i style="width:${st.pct}%"></i></div><div class="row"><button type="button" id="reset">기록 지우기</button><a href="/">QueryBot AI로 가기</a></div></div>`;
    /* 메뉴를 다시 그려도 보던 자리를 지키고, 지금 단원이 가려지면 보이게 한다 */
    side.scrollTop = top; const cr = $('.cur', side); if (cr) { const a = cr.getBoundingClientRect(), b = side.getBoundingClientRect(); if (a.top < b.top || a.bottom > b.bottom) side.scrollTop += a.top - b.top - 90; }
    $('#tabs').hidden = !u; $('#tabs').innerHTML = !u ? '' : [['', '홈', 'home'], ...TABS(u).map(([k, t]) => [u.id + '/' + k, t, k])].map(([h, t, k]) => { const on = k === 'home' ? !u : u && view === k; return `<a href="#/${h}" class="${on ? 'on' : ''}" ${on ? 'aria-current="page"' : ''}>${I[k]}<span>${t}</span></a>`; }).join('');
    /* 두 번 눌러야 지워진다(창을 띄우지 않으려고) */
    const rb = $('#reset'); let arm = false;
    rb.onclick = () => { if (!arm) { arm = true; rb.textContent = '정말 지울까요? 한 번 더'; setTimeout(() => { if (rb.isConnected) { arm = false; rb.textContent = '기록 지우기'; } }, 3500); return; } S = { known: {}, q: {}, note: {}, last: S.last }; save(); route(); toast('기록을 모두 지웠어요'); };
  }

  /* ── 첫 화면 ── */
  const plain = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\[\[|\]\]/g, ''), norm = t => plain(t).toLowerCase().replace(/\s+/g, '');
  /* 개념 찾기: 제목 → 강조한 낱말 → 설명 순서로 점수를 준다 */
  let bank = null;
  function find(q) {
    q = norm(q); if (!q) return [];
    bank ||= STUDY.units.flatMap(u => u.concepts.map(c => { const body = u.lessons ? c.b.flatMap(b => [b.t, b.k === 'p' || b.k === 'def' ? b.h : ''].flat()).filter(Boolean).join(' ') : [c.d, ...c.pts].join(' '); return { u, c, t: norm(c.t), k: norm((body.match(/\[\[.+?\]\]/g) || []).join(' ')), s: norm([c.hook || '', body, u.t, (u.parts.find(p => p.id === c.part) || {}).t].join(' ')) }; }));
    return bank.map(x => ({ x, n: (x.t === q ? 15 : x.t.startsWith(q) ? 9 : x.t.includes(q) ? 7 : 0) + (x.k.includes(q) ? 3 : 0) + (x.s.includes(q) ? 1 : 0) })).filter(r => r.n).sort((a, b) => b.n - a.n).slice(0, 8).map(r => r.x);
  }
  /* 용어 찾기: 이 단원에서 새로 배우는 말을 먼저 */
  let wbank = null;
  function findWord(q) { q = norm(q); if (!q) return []; wbank ||= [...new Map(['old', 'now'].flatMap(k => STUDY.units.flatMap(u => ((STUDY.words || {})[u.id] || { old: [], now: [] })[k].map(r => [norm(r[0]), { u, t: r[0], d: r[1], n: norm(r[0]) }])))).values()]; return wbank.filter(w => w.n.includes(q)).sort((a, b) => a.n.indexOf(q) - b.n.indexOf(q) || a.n.length - b.n.length).slice(0, 4); }
  const prog = s => `<div class="pg"><span>개념 ${s.k}/${s.kt} · 문제 ${s.q}/${s.qt}</span><span>${s.pct}%</span></div><div class="bar" role="img" aria-label="진도 ${s.pct}%"><i style="width:${s.pct}%"></i></div>`;
  function home() {
    const u = STUDY.units.find(x => x.id === S.last), s = u && stat(u), wide = innerWidth > 900, next = u && u.lessons && u.concepts.find(x => !S.known[kid(u, x.id)]);
    main.innerHTML = `<section class="hero"><h1>오늘은 무엇을 알아볼까요</h1><div class="find"><input type="search" id="find" autocomplete="off" placeholder="개념이나 용어 찾기. 예: 판별식" aria-label="개념이나 용어 찾기"></div><div id="hits" role="status"></div><nav class="jump" aria-label="과목으로 가기">${shelves().map(([a, C], i) => `<button type="button" class="pill sm" data-to="s${i}">${a} <em>${C.reduce((n, c) => n + c[1].length, 0)}단원</em></button>`).join('')}</nav></section>` +
      (u ? `<section class="unit"><div class="l"><p class="where">마지막으로 본 단원</p><h2>${u.t}</h2><p>${name(u)}</p><div class="prog">${prog(s)}</div>
        <div class="go"><a class="pill dark" href="#/${u.id}/${s.note ? 'note' : next && s.k ? 'read/' + next.id : s.k >= s.kt ? 'quiz' : 'read'}">${s.note ? `틀린 문제 ${s.note}개 다시 풀기` : s.k + s.q ? '이어서 하기' : '이 단원 열기'}</a>${u.hasLab ? `<a class="pill" href="#/${u.id}/lab">실험실 열기</a>` : ''}</div></div>
        ${wide ? `<div class="r">${u.hasLab ? '<canvas id="mini" role="img" aria-label="추를 올리고 내릴 때 부피가 변하는 기체 입자"></canvas>' : `<div class="cover">${val(u.cover)}</div>`}</div>` : ''}</section>` : '') +
      shelves().map(([a, C], i) => `<section class="shelf" id="s${i}"><header><h2>${a}</h2>${C.length > 1 ? `<nav class="jump" aria-label="${a} 학년으로 가기">${C.map((c, j) => `<button type="button" class="pill sm" data-to="s${i}c${j}">${c[0]}</button>`).join('')}</nav>` : ''}</header>` + C.map(([k, L], j) => `<h3 class="gh" id="s${i}c${j}">${k}</h3><div class="units">${L.map(x => `<a href="#/${x.id}/read"><span class="tag">${x.no}단원</span><b>${x.t}</b><p>${x.line}</p>${prog(stat(x))}</a>`).join('')}</div>`).join('') + '</section>').join('') +
      `<p class="more">기록은 이 브라우저에만 저장돼요. <a href="/">QueryBot AI로 가기</a></p>`;
    $$('[data-to]').forEach(b => b.onclick = () => $('#' + b.dataset.to).scrollIntoView());
    const f = $('#find'), hits = $('#hits');
    f.oninput = () => { const q = f.value.trim(), L = find(q), WL = findWord(q); hits.innerHTML = !q ? '' : L.length || WL.length ? `<div class="toc">${WL.map(w => `<a href="#/${w.u.id}/words"><span><b>${tx(w.t)} <em class="core">용어</em></b><small>${tx(w.d)}</small></span></a>`).join('')}${L.map(({ u, c }) => `<a href="#/${u.id}/read${u.lessons ? '/' + c.id : ''}"><span><b>${tx(c.t)}</b><small>${u.grade} ${u.subject} · ${u.t}</small></span></a>`).join('')}</div>` : '<p class="none">찾은 것이 없어요. 다른 낱말로 찾아보세요.</p>'; };
    f.onkeydown = e => { if (e.key === 'Enter') $('#hits a')?.click(); if (e.key === 'Escape') { f.value = ''; f.oninput(); } };
    const c = $('#mini'); if (c) { lab = new STUDY.Lab(c, { mini: true, auto: true, n: 26 }); if (matchMedia('(prefers-reduced-motion: reduce)').matches) lab.running = false; }
  }

  /* ── 요약 ── */
  let blank = false;
  const kw = s => s.replace(/\[\[(.+?)\]\]/g, (_, w) => blank ? `<button type="button" class="kw" aria-label="가려진 낱말 보기">${w}</button>` : `<b class="kw">${w}</b>`);
  const IMP = { 3: '꼭 나와요', 2: '자주 나와요', 1: '알아 두면 좋아요' };
  function read(u) {
    main.innerHTML = `<header class="head">${where(u)}<h1>${u.t}</h1><p class="line">${u.line}</p><p>${u.lead}</p>
      <div class="tools"><div class="seg" role="group" aria-label="차례">${u.parts.map(p => `<button type="button" data-go="${p.id}">${p.t}</button>`).join('')}</div>
      <button type="button" class="switch" role="switch" aria-checked="${blank}" id="blank"><i></i>빈칸 모드</button><button type="button" class="pill sm" data-words>용어 정리</button></div></header>` +
      u.parts.map(p => `<section class="part" id="${p.id}"><header><h2>${p.t}</h2><p>${p.d}</p></header>` + u.concepts.filter(c => c.part === p.id).map(c => {
        const on = !!S.known[kid(u, c.id)];
        return `<article class="con" id="${c.id}"><div class="tx"><span class="tag i${c.imp}">${IMP[c.imp]}</span><h3>${c.t}</h3><p class="d">${kw(c.d)}</p><ul>${c.pts.map(x => `<li>${kw(x)}</li>`).join('')}</ul>${c.trap ? `<p class="trap"><b>헷갈려요</b>${c.trap}</p>` : ''}
          <div class="act"><button type="button" class="pill sm know" data-k="${c.id}" aria-pressed="${on}">${on ? I.ok + '알겠어요' : '알겠어요'}</button>${c.lab ? `<a class="pill sm" href="#/${u.id}/lab/${c.lab}">실험실에서 보기</a>` : ''}</div></div>
          <figure>${c.fig()}<figcaption>${c.cap}</figcaption></figure></article>`;
      }).join('') + '</section>').join('') + wordsPart(u) + `<div style="text-align:center;margin-top:40px"><a class="pill dark" href="#/${u.id}/quiz">이제 문제 풀기</a></div>`;
    $$('[data-go]').forEach(b => b.onclick = () => $('#' + b.dataset.go).scrollIntoView()); $('[data-words]').onclick = () => $('#words').scrollIntoView();
    $('#blank').onclick = () => { const id = $$('.con').find(e => e.getBoundingClientRect().bottom > 80), dy = id && id.getBoundingClientRect().top; blank = !blank; read(u); if (id && dy < 0) scrollBy({ top: $('#' + id.id).getBoundingClientRect().top - dy, behavior: 'instant' }); $('#blank').focus({ preventScroll: true }); };
    main.onclick = e => {
      const w = e.target.closest('button.kw'); if (w) { w.classList.toggle('open'); w.setAttribute('aria-label', w.classList.contains('open') ? w.textContent : '가려진 낱말 보기'); return; }
      const k = e.target.closest('[data-k]'); if (k) { const id = kid(u, k.dataset.k), on = !S.known[id]; if (on) S.known[id] = 1; else delete S.known[id]; save(); k.setAttribute('aria-pressed', on); k.innerHTML = on ? I.ok + '알겠어요' : '알겠어요'; chrome(u, 'read'); }
    };
  }

  /* ── 실험실 ── */
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const LAWS = {
    boyle: { name: '누르기', law: '보일 법칙', lead: '온도는 25 ℃로 그대로 두고, 추를 올려 압력만 바꿔 봐요.', label: '압력', unit: '기압', min: 1, max: 4, step: .5, init: 1,
      ms: [['부피를 처음의 절반인 30 mL로 만들어 보세요.', l => Math.abs(l.V - 30) < .3], ['부피가 20 mL가 되는 압력을 찾아보세요.', l => Math.abs(l.V - 20) < .3], ['압력을 바꿔 가며 그래프에 점을 4개 찍어 보세요.', (l, pts) => pts.length >= 4]],
      found: '점을 이으면 <b>내려가는 곡선</b>이 돼요. 압력 × 부피는 언제나 60으로 같아요. 이것이 보일 법칙이에요.' },
    charles: { name: '데우기', law: '샤를 법칙', lead: '압력은 1기압으로 그대로 두고, 온도만 바꿔 봐요.', label: '온도', unit: '℃', min: -50, max: 150, step: 5, init: 25,
      ms: [['데워서 부피를 80 mL로 만들어 보세요.', l => Math.abs(l.V - 80) < .3], ['0 ℃로 식혀 보세요. 부피가 0이 되나요?', l => l.T === 0], ['온도를 바꿔 가며 그래프에 점을 4개 찍어 보세요.', (l, pts) => pts.length >= 4]],
      found: '점을 이으면 <b>올라가는 직선</b>이 돼요. 0 ℃에서도 부피는 55 mL쯤 남아 있어요. 이것이 샤를 법칙이에요.' },
  };
  function labView(u, mode) {
    mode = LAWS[mode] ? mode : 'boyle'; const L = LAWS[mode]; let pts = []; const done = [0, 0, 0];
    main.innerHTML = `<header class="head">${where(u)}<h1>${u.t} 실험실</h1><p>${L.lead}</p><div class="tools"><div class="seg" role="group" aria-label="실험 고르기">${Object.entries(LAWS).map(([k, x]) => `<button type="button" data-m="${k}" aria-pressed="${k === mode}">${x.name} · ${x.law}</button>`).join('')}</div></div></header>
      <div class="lab"><section class="panel stage" aria-label="실린더"><canvas id="cv" role="img" aria-label="피스톤이 달린 실린더 속에서 움직이는 기체 입자 38개"></canvas><button type="button" class="pill sm pause" id="pause">${I.pause}멈추기</button>
        <div class="ctl"><label for="rg">${L.label}<output id="out"></output></label><input type="range" id="rg" min="${L.min}" max="${L.max}" step="${L.step}" value="${L.init}"></div></section>
      <section class="panel" aria-label="측정값과 그래프"><div class="read3"><div><span>압력</span><b id="rP"></b></div><div><span>${mode === 'boyle' ? '부피' : '온도'}</span><b id="r2"></b></div><div><span>${mode === 'boyle' ? '압력 × 부피' : '부피'}</span><b id="r3"></b></div></div>
        <div class="meter"><span>입자 수</span><span id="mN"></span><span>${mode === 'boyle' ? '벽 충돌' : '입자 빠르기'}</span><div class="bar"><i id="mB"></i></div></div>
        <div class="plot" id="plot"></div><div class="row"><button type="button" class="pill sm dark" id="rec">그래프에 점 찍기</button><button type="button" class="pill sm" id="clr">점 지우기</button></div></section></div>
      <section class="panel missions" aria-label="해 볼 것">${L.ms.map(m => `<div><i>${I.ok}</i><span>${m[0]}</span></div>`).join('')}</section><p class="found" id="found" role="status" hidden>${L.found}</p>`;
    const rg = $('#rg'), bar = $('#mB'); let tk = 0;
    lab = new STUDY.Lab($('#cv'), { onframe: l => { if (++tk % 4) return; bar.style.width = Math.min(100, mode === 'boyle' ? l.rate * Math.PI * l.cw * l.ch * (60 / 92) / (l.N * 104) * 22 : Math.sqrt((l.T + 273) / 298) * 62) + '%'; } });
    lab.mode = mode; STUDY._lab = lab;
    $('#mN').textContent = lab.N + '개 그대로';
    const color = () => { if (mode === 'charles') rg.style.setProperty('--rail', 'linear-gradient(90deg,var(--cold),var(--mid) 40%,var(--warm))'); };
    const plot = () => {
      const B = mode === 'boyle', X = B ? p => 52 + p * 54 : t => 52 + (t + 50) * 1.12, Y = v => 172 - v * (B ? 2.1 : 1.5);
      let s = F.axes(B ? '압력(기압)' : '온도(℃)', '부피(mL)');
      for (const v of B ? [1, 2, 3, 4] : [-50, 0, 50, 100, 150]) s += `<text x="${X(v)}" y="188" text-anchor="middle" class="t s">${v}</text>`;
      for (const v of B ? [20, 40, 60] : [30, 60, 90]) s += `<text x="45" y="${Y(v) + 4}" text-anchor="end" class="t s">${v}</text>`;
      if (pts.length >= 4) { let d = ''; if (B) for (let p = .87; p <= 4.3; p += .06) d += (d ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(60 / p).toFixed(1); else d = `M${X(-50)} ${Y(60 * 223 / 298)}L${X(150)} ${Y(60 * 423 / 298)}`; s += `<path d="${d}" fill="none" stroke="var(--line2)" stroke-width="3" stroke-linecap="round"/>`; }
      const x = B ? lab.P : lab.T; s += `<path d="M52 ${Y(lab.V)}H${X(x)}V172" fill="none" stroke="var(--line2)" stroke-width="1.6" stroke-dasharray="4 5"/>`;
      for (const [a, v] of pts) s += `<circle cx="${X(a)}" cy="${Y(v)}" r="5.5" fill="var(--ink)"/>`;
      s += `<circle cx="${X(x)}" cy="${Y(lab.V)}" r="8" fill="none" stroke="var(--warm)" stroke-width="2.6"/>`;
      $('#plot').innerHTML = F.svg(320, 212, s, `${L.label}와 부피 그래프. 찍은 점 ${pts.length}개`);
    };
    const upd = first => {
      const v = +rg.value; if (mode === 'boyle') lab.set(v, 25); else lab.set(1, v); if (first) lab.vShown = lab.V;
      $('#out').textContent = `${v} ${L.unit}`; rg.setAttribute('aria-valuetext', `${v} ${L.unit}, 부피 ${f1(lab.V)} 밀리리터`);
      $('#rP').textContent = f1(lab.P) + '기압'; $('#r2').textContent = mode === 'boyle' ? f1(lab.V) + ' mL' : v + ' ℃'; $('#r3').textContent = mode === 'boyle' ? f1(lab.P * lab.V) : f1(lab.V) + ' mL';
      plot(); if (!first) check();
    };
    const check = () => { L.ms.forEach((m, i) => { if (!done[i] && m[1](lab, pts)) { done[i] = 1; $$('.missions div')[i].classList.add('done'); toast(done.every(Boolean) ? '세 가지를 모두 해냈어요' : '하나 해냈어요'); } }); if (pts.length >= 4) $('#found').hidden = false; };
    color(); upd(true);
    rg.oninput = () => upd();
    $('#rec').onclick = () => { const a = mode === 'boyle' ? lab.P : lab.T; if (pts.some(p => p[0] === a)) return toast(`여기는 이미 찍었어요. ${L.label}${mode === 'boyle' ? '을' : '를'} 바꿔 보세요`); pts.push([a, lab.V]); plot(); check(); };
    $('#clr').onclick = () => { pts = []; plot(); };
    const pb = $('#pause'), setRun = r => { lab.running = r; pb.innerHTML = r ? I.pause + '멈추기' : I.play + '움직이기'; };
    pb.onclick = () => setRun(!lab.running); if (matchMedia('(prefers-reduced-motion: reduce)').matches) setRun(false);
    $$('[data-m]').forEach(b => b.onclick = () => { location.hash = `#/${u.id}/lab/${b.dataset.m}`; });
  }

  /* ── 숫자·근호 답 칸 ── */
  const ansText = x => (x.at != null ? tx(x.at) : x.ans) + (x.unit ? (x.unit === '°' ? '' : ' ') + x.unit : '');
  const ansBox = (x, sm) => { const sym = /√|\{/.test(String(x.at ?? '')) || x.sym, ks = [x.sg && ['−', '음수 부호'], sym && ['√', '근호'], /π/.test(String(x.at ?? '')) && ['π', '파이'], (sym || /π/.test(String(x.at ?? ''))) && ['/', '분수 줄']].filter(Boolean); return `<form class="num ${sm || ''}"><div class="in"><input type="text" ${sym ? 'inputmode="text"' : 'inputmode="decimal"'} autocomplete="off" aria-label="답${x.unit ? ` (${x.unit})` : ''}" placeholder="${sym ? '예: 3√2/2' : '답을 적어 주세요'}">${x.unit ? `<span>${x.unit}</span>` : ''}</div>${ks.length ? `<div class="keys">${ks.map(([k, t]) => `<button type="button" class="pill" data-key="${k}" aria-label="${t} 넣기">${k === '/' ? '／' : k}</button>`).join('')}</div>` : ''}<button class="pill dark">확인</button><p class="pv" aria-live="polite"></p></form>`; };
  function bindAns(el, x, done) {
    const f = $('.num', el), i = $('input', f), pv = $('.pv', f); let over = false;
    const see = () => { const v = i.value.trim(); pv.innerHTML = /[√/루π파]/.test(v) && !isNaN(STUDY.T.parse(v)) ? '이렇게 읽었어요: ' + tx(v.replace(/루트/g, '√').replace(/파이/g, 'π').replace(/[^\d√π+\-−/().\s]/g, '').replace(/^\(?([^()/+]+)\)?\/\(?([^()/+]+)\)?$/, '{$1/$2}')) : ''; };
    i.oninput = see; $$('[data-key]', f).forEach(b => b.onclick = () => { const s = i.selectionStart ?? i.value.length; i.value = i.value.slice(0, s) + b.dataset.key + i.value.slice(i.selectionEnd ?? s); i.focus(); i.setSelectionRange(s + 1, s + 1); see(); });
    f.onsubmit = e => { e.preventDefault(); if (over) return; const v = STUDY.T.parse(i.value); if (isNaN(v)) { toast(i.value.trim() ? '읽을 수 없는 답이에요. 3√2/2 처럼 적어 주세요' : '답을 적어 주세요'); return i.focus(); } over = true; i.readOnly = true; $$('button', f).forEach(b => b.hidden = true); done(Math.abs(v - x.ans) < 1e-7 * Math.max(1, Math.abs(x.ans))); };
  }

  /* ── 문제 ── */
  const opt = { part: 'all', hard: false };
  const LV = { 1: '기본', 2: '응용', 3: '고난도' };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const strip = s => s.replace(/<div class="bogi">.*<\/div>/s, '').replace(/<\/?(?!(?:span|i|sub|sup)\b)[a-z][^>]*>/gi, '');
  const make = q => { const x = Object.assign({}, q, q.gen ? q.gen(Math.random) : {}); if (!x.gen) { const o = typeof x.opts === 'function' ? x.opts() : x.opts, idx = x.fix ? o.map((_, i) => i) : shuffle(o.map((_, i) => i)); x.show = idx.map(i => ({ h: o[i], ok: i === x.a, alt: x.optAlt && x.optAlt[i] })); } return x; };

  function quiz(u, ids) {
    const pool = u.quiz.filter(q => (opt.part === 'all' || q.part === opt.part) && (!opt.hard || q.lv === 3));
    /* 안 푼 문제 → 틀렸던 문제 → 맞힌 문제 순서로 10개 */
    const rank = q => { const s = S.q[kid(u, q.id)]; return !s ? 0 : S.note[kid(u, q.id)] ? 1 : 2; };
    const set = ids ? ids.map(i => u.quiz.find(q => q.id === i)) : shuffle(pool).sort((a, b) => rank(a) - rank(b)).slice(0, 10).sort((a, b) => a.lv - b.lv);
    const res = []; let i = 0, cur = null;
    const bar = ids ? `<header class="head">${where(u)}<h1>${u.t} 틀린 문제 풀기</h1></header>` : `<header class="head">${where(u)}<h1>${u.t} 문제</h1><p>모두 ${u.quiz.length}문제 가운데 ${set.length < 10 ? `${set.length}문제를` : '10문제씩'} 풀어요. 지금까지 ${stat(u).q}문제를 맞혔어요.</p><div class="tools"><div class="seg" role="group" aria-label="범위"><button type="button" data-p="all" aria-pressed="${opt.part === 'all'}">전체</button>${u.parts.map(p => `<button type="button" data-p="${p.id}" aria-pressed="${opt.part === p.id}">${p.s || p.t}</button>`).join('')}</div><button type="button" class="switch" role="switch" id="hard" aria-checked="${opt.hard}"><i></i>고난도만</button><button type="button" class="pill sm" data-words>용어 정리</button></div></header>`;
    main.innerHTML = `<div class="quiz">${bar}<div class="dots" id="dots"></div><div id="card"></div></div>`;
    $$('[data-p]').forEach(b => b.onclick = () => { opt.part = b.dataset.p; keyFn = null; quiz(u); });
    if ($('[data-words]')) $('[data-words]').onclick = () => openWords(u);
    if ($('#hard')) $('#hard').onclick = () => { opt.hard = !opt.hard; keyFn = null; quiz(u); };
    const dots = () => $('#dots').innerHTML = set.map((_, k) => `<i class="${k < res.length ? res[k] ? 'ok' : 'no' : k === i ? 'now' : ''}"></i>`).join('') + `<span>${set.length}문제 중 ${Math.min(i + 1, set.length)}번째</span>`;

    function show() {
      cur = make(set[i]); dots();
      const p = u.parts.find(x => x.id === cur.part);
      $('#card').innerHTML = `<article class="qcard"><div class="meta"><span class="tag">${p.t}</span><span class="lv l${cur.lv}"><i></i><i></i><i></i>${LV[cur.lv]}</span>${cur.gen ? '<span class="memo">풀 때마다 숫자가 바뀌어요</span>' : ''}</div><div class="q" id="q" tabindex="-1">${tx(cur.q)}</div>${cur.fig ? `<div class="qfig">${tx(val(cur.fig))}</div>` : ''}` +
        (cur.gen ? ansBox(cur)
          : `<div class="opts ${cur.optFig ? 'figs' : ''}">${cur.show.map((o, k) => `<button type="button" class="opt" data-o="${k}" ${o.alt ? `aria-label="${k + 1}번 ${o.alt}"` : ''}><i>${k + 1}</i><span>${tx(o.h)}</span></button>`).join('')}</div>`) + `<div id="ex"></div></article>`;
      if (cur.gen) { bindAns($('#card'), cur, grade); if (matchMedia('(pointer:fine)').matches && i) $('#card input').focus({ preventScroll: true }); }
      else $$('.opt').forEach(b => b.onclick = () => answer(+b.dataset.o));
      if (i && !cur.gen) $('#q').focus({ preventScroll: true });
      if (i) { const t = $('#dots').getBoundingClientRect().top; if (t < 0) scrollBy({ top: t - 16 }); }
    }
    function answer(k) {
      if (cur.done) return; const bs = $$('.opt'); bs.forEach((b, j) => { b.disabled = true; if (cur.show[j].ok) b.classList.add('right'); }); if (!cur.show[k].ok) bs[k].classList.add('wrong');
      grade(cur.show[k].ok);
    }
    function grade(ok) {
      cur.done = true; res.push(ok); const id = kid(u, cur.id), s = S.q[id] = S.q[id] || { ok: 0, no: 0 }; ok ? s.ok++ : s.no++; const was = S.note[id]; if (ok) delete S.note[id]; else S.note[id] = 1; save();
      const right = cur.gen ? ansText(cur) : `${cur.show.findIndex(o => o.ok) + 1}번`;
      $('#ex').innerHTML = `<div class="ex ${ok ? 'ok' : 'no'}" role="status"><h3>${ok ? '맞았어요' : `정답 ${right}`}</h3><ol>${cur.ex.map(x => `<li>${tx(x)}</li>`).join('')}</ol></div><div class="next"><p>${ok ? was ? '틀린 문제에서 뺐어요.' : '' : '틀린 문제에 모아 두었어요.'}</p><button type="button" class="pill dark" id="nx">${i + 1 < set.length ? '다음 문제' : '결과 보기'}</button></div>`;
      $('#nx').onclick = next; dots(); chrome(u, ids ? 'note' : 'quiz'); $('#nx').focus({ preventScroll: true });
      const r = $('#nx').getBoundingClientRect(), lim = innerHeight - (innerWidth <= 900 ? 110 : 24); if (r.bottom > lim) scrollBy({ top: r.bottom - lim });
    }
    function next() { i++; i < set.length ? show() : end(); }
    function end() {
      const ok = res.filter(Boolean).length, no = res.length - ok, n = stat(u).note; dots(); cur = null; keyFn = null;
      $('#card').innerHTML = `<article class="qcard end"><div class="big">${ok} / ${res.length}</div><p>${no ? `틀린 ${no}문제는 모아 두었어요. 해설을 읽은 지금 다시 풀면 잘 남아요.` : '모두 맞혔어요. 고난도만 골라 풀어 보는 건 어때요?'}</p><div class="row">${n ? `<a class="pill dark" href="#/${u.id}/note">틀린 문제 보기</a>` : ''}<button type="button" class="pill ${n ? '' : 'dark'}" id="again">${ids ? '새 문제 풀기' : '10문제 더 풀기'}</button></div></article>`;
      $('#again').onclick = () => { if (ids) location.hash = `#/${u.id}/quiz`; else { quiz(u); scrollTo({ top: 0 }); } };
    }
    /* 숫자 키 1~5 로 고르기 */
    keyFn = e => { if (!cur || cur.done || cur.gen || e.ctrlKey || e.metaKey || e.altKey) return; const k = +e.key; if (k >= 1 && k <= cur.show.length) answer(k - 1); };
    if (!set.length) $('#card').innerHTML = '<div class="empty">고른 범위에는 문제가 없어요.</div>'; else show();
  }

  function note(u) {
    const L = u.quiz.filter(q => S.note[kid(u, q.id)]);
    if (!L.length) { main.innerHTML = `<div class="quiz"><header class="head">${where(u)}<h1>${u.t} 틀린 문제</h1></header><div class="empty"><h2>아직 없어요</h2><p>문제를 풀다 틀리면 여기에 모여요. 다시 맞히면 저절로 빠져요.</p><a class="pill dark" href="#/${u.id}/quiz">문제 풀러 가기</a></div></div>`; return; }
    main.innerHTML = `<div class="quiz"><header class="head">${where(u)}<h1>${u.t} 틀린 문제 ${L.length}개</h1><p>다시 맞히면 이 목록에서 저절로 빠져요.</p><div class="tools"><button type="button" class="pill dark" id="all">모두 다시 풀기</button></div></header><div class="list">${L.map(q => `<div class="nrow"><p>${tx(strip(q.title || (q.gen ? q.gen(Math.random).q : q.q)))}</p><button type="button" class="pill sm" data-q="${q.id}">풀기</button></div>`).join('')}</div></div>`;
    $('#all').onclick = () => { quiz(u, shuffle(L.map(q => q.id))); scrollTo({ top: 0 }); };
    $$('[data-q]').forEach(b => b.onclick = () => { quiz(u, [b.dataset.q]); scrollTo({ top: 0 }); });
  }

  /* ── 주소 ── */
  const ctx = { openWords, wordsPart, where, name, main, get S() { return S; }, save, stat, kid, I, $, toast, ansBox, bindAns, ansText };
  function route() {
    if (lab) { lab.destroy(); lab = null; } keyFn = null; main.onclick = null; closeWords();
    const [, uid, view = 'read', sub] = location.hash.split('/'), u = STUDY.units.find(x => x.id === uid);
    if (u && S.last !== u.id) { S.last = u.id; save(); }
    const v = u ? (['read', 'quiz', 'note'].includes(view) || (view === 'lab' && u.hasLab) ? view : 'read') : 'home';
    chrome(u, v); scrollTo({ top: 0, behavior: 'instant' });
    document.title = (u ? { read: u.lessons ? '개념' : '요약', lab: '실험실', quiz: '문제', note: '틀린 문제' }[v] + ' · ' + u.t + ' — ' : '') + '공부방';
    ({ home, read: () => u.lessons ? (sub ? STUDY.lesson.show(ctx, u, sub) : STUDY.lesson.index(ctx, u)) : read(u), lab: () => labView(u, sub), quiz: () => quiz(u), note: () => note(u) })[v]();
    /* #/단원/words 는 용어 자리로, 요약 화면의 #/단원/read/개념 은 그 개념으로 */
    const at = view === 'words' ? $('#words') : u && v === 'read' && !u.lessons && sub ? document.getElementById(sub) : null; if (at) at.scrollIntoView({ behavior: 'instant' });
  }
  addEventListener('hashchange', () => { route(); main.focus({ preventScroll: true }); });
  addEventListener('keydown', e => keyFn && keyFn(e));
  route();
})();
