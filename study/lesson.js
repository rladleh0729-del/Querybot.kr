/* 개념서 화면 — 단원 목록(#/단원/read)과 개념 한 쪽(#/단원/read/개념)
   개념 하나 = { id, part, t, hook, b:[블록…] }.  블록 종류(k):
   p 글 · def 핵심 · w 움직이는 그림 · fig 그림 · why 왜 그럴까 · tbl 표 · ex 예제(한 줄씩 풀이) · trap 헷갈려요 · chk 바로 해 보기 */
(function () {
  const tx = STUDY.T.tx;
  const key = s => tx(s).replace(/\[\[(.+?)\]\]/g, '<b class="kw">$1</b>');
  /* 명조 제목에서는 아래 첨자 글자(₁)가 벌어져 보여 태그로 바꾼다 */
  const hd = s => tx(s).replace(/[₀-₉]/g, c => `<sub>${'₀₁₂₃₄₅₆₇₈₉'.indexOf(c)}</sub>`);
  const val = f => typeof f === 'function' ? f() : f;

  function index(c, u, blank) {
    const S = c.S, st = c.stat(u), next = u.concepts.find(x => !S.known[c.kid(u, x.id)]) || u.concepts[0]; let no = 0;
    c.main.innerHTML = `<header class="head"><h1>${u.line}</h1><p>${u.lead}</p><div class="tools"><a class="pill dark" href="#/${u.id}/read/${next.id}">${st.k ? st.k < st.kt ? '이어서 배우기' : '처음부터 다시 보기' : '첫 개념부터 시작하기'}</a>${u.sheet ? '<button type="button" class="pill" id="toSheet">공식만 모아 보기</button>' : ''}</div></header>` +
      u.parts.map(p => `<section class="part"><header><h2>${p.t}</h2><p>${p.d}</p></header><div class="toc">${u.concepts.filter(x => x.part === p.id).map(x => { no++; const on = S.known[c.kid(u, x.id)]; return `<a href="#/${u.id}/read/${x.id}" class="${on ? 'done' : ''}"><i>${on ? c.I.ok : no}</i><span><b>${tx(x.t)}</b><small>${tx(x.hook)}</small></span></a>`; }).join('')}</div></section>`).join('') +
      (u.sheet ? `<section class="part" id="sheet"><header><h2>공식 한눈에</h2><p>시험 직전에 훑어보세요</p><button type="button" class="switch" role="switch" aria-checked="${!!blank}" id="blank"><i></i>빈칸 모드</button></header><div class="sheet">${u.sheet.map(x => `<div><h3>${tx(x[0])}</h3><p>${tx(x[1]).replace(/\[\[(.+?)\]\]/g, (_, w) => blank ? `<button type="button" class="kw" aria-label="가려진 공식 보기">${w}</button>` : `<b class="kw">${w}</b>`)}</p></div>`).join('')}</div></section>` : '');
    const ts = c.$('#toSheet'); if (ts) ts.onclick = () => c.$('#sheet').scrollIntoView();
    const b = c.$('#blank'); if (b) b.onclick = () => { const y = scrollY; index(c, u, !blank); scrollTo({ top: y, behavior: 'instant' }); c.$('#blank').focus({ preventScroll: true }); };
    c.main.onclick = e => { const w = e.target.closest('button.kw'); if (w) { w.classList.toggle('open'); w.setAttribute('aria-label', w.classList.contains('open') ? w.textContent : '가려진 공식 보기'); } };
  }

  const R = {
    p: b => `<p class="lp">${key(b.h)}</p>`,
    def: b => `<section class="def"><h2>${hd(b.t)}</h2>${[].concat(b.h).map(h => `<p>${key(h)}</p>`).join('')}${b.f ? `<div class="deff">${val(b.f)}</div>` : ''}</section>`,
    fig: b => `<figure class="lfig">${val(b.f)}${b.cap ? `<figcaption>${tx(b.cap)}</figcaption>` : ''}</figure>`,
    w: (b, i) => `<section class="wcard">${b.t ? `<h2>${tx(b.t)}</h2>` : ''}<div class="wbox" data-w="${i}"></div></section>`,
    why: b => `<section class="why"><h2>${hd(b.t || '왜 그럴까요')}</h2><ol>${b.s.map(s => `<li class="${s.f ? 'hasf' : ''}"><div><p>${key(s.h)}</p></div>${s.f ? `<div class="sf">${val(s.f)}</div>` : ''}</li>`).join('')}</ol></section>`,
    tbl: b => `<div class="ltbl">${tx(STUDY.fig.table(b.r, b.hot ?? -1))}</div>`,
    ex: (b, i) => `<section class="exm" data-ex="${i}"><header><span class="tag ${b.hard ? 'i3' : ''}">${b.hard ? '고난도 예제' : '예제'}</span></header><div class="exq ${b.f ? 'hasf' : ''}"><p>${key(b.q)}</p>${b.f ? `<div>${val(b.f)}</div>` : ''}</div><ol class="exs">${b.s.map(s => `<li hidden><p>${key(s[0])}</p>${s[1] ? `<small>${key(s[1])}</small>` : ''}</li>`).join('')}</ol><p class="exa" hidden>답 <b>${tx(b.a)}</b></p><div class="act"><button type="button" class="pill sm dark" data-step>${'풀이 한 줄 보기'}</button><button type="button" class="pill sm" data-all>풀이 모두 보기</button></div></section>`,
    trap: b => `<section class="trap2"><h2>${tx(b.t || '여기서 많이 틀려요')}</h2><div class="vs"><p class="bad"><small>틀린 풀이</small>${tx(b.bad)}</p><p class="good"><small>맞는 풀이</small>${tx(b.good)}</p></div>${b.h ? `<p class="lp">${key(b.h)}</p>` : ''}</section>`,
    chk: (b, i) => `<section class="chk"><h2>바로 해 보기</h2><p class="lp">숫자를 바꿔 가며 손에 익을 때까지 풀어 보세요.</p>${b.g.map((_, j) => `<div class="ck" data-c="${i}.${j}"></div>`).join('')}</section>`,
  };

  function check(c, el, gen) {
    let last = ''; const go = focus => {
      let x, n = 0; do x = gen(Math.random); while (x.q + (x.fig ? val(x.fig) : '') === last && ++n < 9); last = x.q + (x.fig ? val(x.fig) : '');
      el.innerHTML = `<div class="exq ${x.fig ? 'hasf' : ''}"><p>${key(x.q)}</p>${x.fig ? `<div>${val(x.fig)}</div>` : ''}</div>${c.ansBox(x, 'sm')}<div class="res" role="status"></div>`;
      c.bindAns(el, x, ok => {
        el.querySelector('.res').innerHTML = `<div class="ex ${ok ? 'ok' : 'no'}"><h3>${ok ? '맞았어요' : '정답 ' + c.ansText(x)}</h3><ol>${x.ex.map(s => `<li>${key(s)}</li>`).join('')}</ol></div><button type="button" class="pill sm" data-again>숫자 바꿔 또 풀기</button>`;
        const a = el.querySelector('[data-again]'); a.onclick = () => go(true); a.focus({ preventScroll: true });
      }); if (focus && matchMedia('(pointer:fine)').matches) el.querySelector('input').focus({ preventScroll: true });
    }; go();
  }

  function show(c, u, id) {
    const i = u.concepts.findIndex(x => x.id === id), x = u.concepts[i]; if (!x) return index(c, u); const nx = u.concepts[i + 1], pv = u.concepts[i - 1], k = c.kid(u, x.id);
    c.main.innerHTML = `<article class="les"><nav class="crumb"><a href="#/${u.id}/read">${u.t} 개념 목록</a><span>${i + 1} / ${u.concepts.length}</span></nav><header class="lhead"><h1>${tx(x.t)}</h1><p class="hook">${tx(x.hook)}</p></header>${x.b.map((b, j) => R[b.k](b, j)).join('')}
      <footer class="lend">${pv ? `<a class="pill" href="#/${u.id}/read/${pv.id}">이전 개념</a>` : '<span></span>'}<button type="button" class="pill dark" id="done">${nx ? '알겠어요, 다음 개념' : '알겠어요, 문제 풀러 가기'}</button></footer></article>`;
    x.b.forEach((b, j) => {
      if (b.k === 'w') STUDY.W[b.w](c.$(`[data-w="${j}"]`), b.o);
      if (b.k === 'chk') b.g.forEach((g, m) => check(c, c.$(`[data-c="${j}.${m}"]`), g));
      if (b.k === 'ex') { const e = c.$(`[data-ex="${j}"]`), li = [...e.querySelectorAll('.exs li')], a = e.querySelector('.act'), s = a.querySelector('[data-step]'); let n = 0; const open = to => { while (n < to) li[n++].hidden = false; s.textContent = n < li.length ? '다음 줄 보기' : ''; if (n >= li.length) { e.querySelector('.exa').hidden = false; a.remove(); } }; s.onclick = () => open(n + 1); a.querySelector('[data-all]').onclick = () => open(li.length); }
    });
    c.$('#done').onclick = () => { c.S.known[k] = 1; c.save(); location.hash = nx ? `#/${u.id}/read/${nx.id}` : `#/${u.id}/quiz`; };
  }
  STUDY.lesson = { index, show };
})();
