/* 고등 수학의 움직이는 그림. widgets.js 다음에 불러온다. */
(function () {
  const W = STUDY.W, A = STUDY.A, { frame, L, X, n1 } = W._, sg = A.sg, O = 'var(--warm)', B = 'var(--cold)', G = 'var(--ok)', K = 'var(--ink)', M = 'var(--muted)';
  const put = (f, s) => { const v = /viewBox="([^"]+)"/.exec(s)[1]; f.S.setAttribute('viewBox', v); f.S.innerHTML = s.replace(/^<svg[^>]*>|<\/svg>$/g, ''); };

  W.sq3 = el => {
    const f = frame(el, 300, 290, '한 변의 길이가 a+b+c인 정사각형을 아홉 조각으로 나눈 그림', [['큰 정사각형의 넓이', K], ['색칠한 정사각형 셋', O], ['나머지 직사각형 여섯', M]], [{ t: 'a', min: 1, max: 6, v: 5 }, { t: 'b', min: 1, max: 6, v: 3 }, { t: 'c', min: 1, max: 6, v: 2 }], '직사각형은 ab, bc, ca가 두 개씩이에요. 정사각형 셋만으로는 큰 정사각형을 채우지 못해요.');
    f.on(() => { const v = [0, 1, 2].map(f.val), t = v[0] + v[1] + v[2], u = 238 / t, at = i => 44 + v.slice(0, i).reduce((a, b) => a + b, 0) * u, cs = [O, B, G], nm = 'abc'; let s = '';
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const w = v[j] * u - 3, h = v[i] * u - 3, d = i === j, x = at(j), y = at(i) - 8; s += `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="7" fill="${d ? cs[i] : K}" opacity="${d ? .32 : .08}"/>` + (Math.min(w, h) > 19 ? X(x + w / 2, y + h / 2, d ? nm[i] + '²' : [nm[i], nm[j]].sort().join('').replace('ac', 'ca'), d ? cs[i] : M) : ''); }
      for (let i = 0; i < 3; i++) s += X(at(i) + v[i] * u / 2, 20, nm[i], cs[i], 'pt') + X(24, at(i) - 8 + v[i] * u / 2, nm[i], cs[i], 'pt'); f.S.innerHTML = s;
      const p = v[0] ** 2 + v[1] ** 2 + v[2] ** 2; f.show(`${t}² = <b>${t * t}</b>`, `${v.map(x => x + '²').join(' + ')} = <b>${p}</b>`, `2(ab + bc + ca) = <b>${t * t - p}</b>`); f.out(...v.map(String)); });
  };
  W.synth = el => {
    const c = [1, -2, -5, 6], f = frame(el, 270, 124, '조립제법 표', [['f(a)에 직접 넣어 계산', B], ['조립제법의 맨 끝 수', O], ['x − a로 나누어떨어지나요', G]], [{ t: '나누는 식 x − a의 a', min: -4, max: 4, v: 2 }], 'f(x) = x³ − 2x² − 5x + 6이에요. 두 값은 언제나 같아요. 0이 되는 a를 세 개 찾아보세요.');
    f.on(() => { const a = f.val(0), v = A.ev(c, a); put(f, A.syn(c, a)); f.show(`f(${sg(a)}) = <b>${sg(v)}</b>`, `<b>${sg(A.synRows(c, a).q[3])}</b>`, v ? `나머지가 ${sg(v)}` : `<b>네, ${A.xm(a)}은 인수예요</b>`); f.out(sg(a)); });
  };
  W.icyc = el => {
    const f = frame(el, 300, 270, 'i의 거듭제곱이 네 자리를 도는 바퀴', [['지금 자리', O], ['지수를 4로 나눈 나머지', B]], [{ t: '지수 n', min: 1, max: 30, v: 1 }], 'i를 한 번 곱할 때마다 다음 자리로 넘어가요. 네 번이면 제자리로 돌아와요.');
    f.on(() => { const n = f.val(0), k = n % 4, nm = ['1', 'i', '−1', '−i'], p = i => [150 + 88 * Math.cos(i * Math.PI / 2), 135 - 88 * Math.sin(i * Math.PI / 2)]; let s = `<circle cx="150" cy="135" r="88" fill="none" stroke="var(--line2)" stroke-width="3"/>`; const e = p(n), b = p(n - 1); s += `<path d="M${b.map(n1)}A88 88 0 0 0 ${e.map(n1)}" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/>`;
      for (let i = 0; i < 4; i++) { const q = p(i), on = i === k; s += `<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="27" fill="${on ? O : 'var(--card)'}" stroke="${on ? O : 'var(--line2)'}" stroke-width="2.6"/>` + X(q[0], q[1], nm[i], on ? 'var(--card)' : K, 'pt'); } s += X(150, 128, 'i' + A.sup(n), K, 'pt') + X(150, 151, '= ' + nm[k], O, 'pt'); f.S.innerHTML = s; f.show(`i${A.sup(n)} = <b>${nm[k]}</b>`, `${n} = 4 × ${Math.floor(n / 4)} + ${k} → <b>${k}</b>`); f.out(String(n)); });
  };
  const two = (p, d) => d === 0 ? sg(p) : Number.isInteger(Math.sqrt(Math.abs(d))) && d > 0 ? `${sg(p - Math.sqrt(d))}, ${sg(p + Math.sqrt(d))}` : `${p} ± ${d < 0 ? (d === -1 ? '' : Number.isInteger(Math.sqrt(-d)) ? Math.sqrt(-d) : '√' + -d) + 'i' : '√' + d}`;
  W.parab = el => {
    const f = frame(el, 320, 260, '이차함수 y = x² − 4x + k의 그래프', [['판별식 D', K], ['x축과 만나는 점', B], ['방정식 x² − 4x + k = 0의 근', O]], [{ t: '상수항 k', min: -1, max: 8, v: 3 }], 'k를 올리면 그래프가 위로 올라가요. x축에 딱 닿는 순간의 k를 찾아보세요.');
    f.on(() => { const k = f.val(0), d = 4 - k, g = A.PL({ x: [-1.6, 5.6], y: [-6, 9], h: 260 }).fn(x => x * x - 4 * x + k, { c: 'k' }); if (d >= 0) [...new Set([2 - Math.sqrt(d), 2 + Math.sqrt(d)])].forEach(x => g.pt(x, 0, '', { c: 'o', r: 6 })); g.vl(2).pt(2, k - 4, '', { c: 'b' }); put(f, g.svg('')); f.show(`16 − 4k = <b>${sg(16 - 4 * k)}</b>`, `<b>${d > 0 ? '두 점' : d ? '만나지 않아요' : '한 점(접해요)'}</b>`, `${two(2, d)}<br><b>${d > 0 ? '서로 다른 두 실근' : d ? '서로 다른 두 허근' : '중근'}</b>`); f.out(sg(k)); });
  };
  W.pline = el => {
    const f = frame(el, 320, 270, '이차함수 y = x²과 직선 y = 2x + n', [['x² = 2x + n을 정리하면', K], ['D/4', B], ['위치 관계', O]], [{ t: '직선의 y절편 n', min: -4, max: 5, v: 3 }], '직선을 아래로 내리면 두 교점이 점점 가까워지다가 하나로 합쳐져요. 그 순간이 접할 때예요.');
    f.on(() => { const n = f.val(0), d = 1 + n, g = A.PL({ x: [-3, 4.4], y: [-5, 12], h: 270 }).fn(x => x * x, { c: 'k' }).fn(x => 2 * x + n, { c: 'b' }); if (d >= 0) [...new Set([1 - Math.sqrt(d), 1 + Math.sqrt(d)])].forEach(x => g.pt(x, x * x, '', { c: 'o', r: 6 })); put(f, g.svg('')); f.show(`<b>${A.poly([1, -2, -n])} = 0</b>`, `1 + n = <b>${sg(d)}</b>`, `<b>${d > 0 ? '서로 다른 두 점에서 만나요' : d ? '만나지 않아요' : '한 점에서 만나요(접해요)'}</b>`); f.out(sg(n)); });
  };
  W.range = el => {
    const q = x => (x - 2) ** 2 + 1, f = frame(el, 320, 270, '이차함수의 그래프에서 잘라 낸 구간', [['최댓값', O], ['최솟값', B], ['꼭짓점의 x좌표 2가 구간 안에', M]], [{ t: '구간의 시작', min: -1, max: 3, step: .5, v: 0 }], 'y = (x − 2)² + 1에서 길이가 2인 구간만 봐요. 꼭짓점이 구간 안에 있을 때와 없을 때 최솟값의 자리가 달라져요.');
    f.on(() => { const a = f.val(0), b = a + 2, g = A.PL({ x: [-1.6, 5.6], y: [-1.6, 11], h: 270 }).fn(q, { c: 'l' }).fn(q, { c: 'k', dom: [a, b], w: 5 }).band(a, b, 'm'), mx = Math.max(q(a), q(b)), xs = [a, b].filter(x => q(x) === mx), inn = a <= 2 && 2 <= b, mn = inn ? 1 : Math.min(q(a), q(b)), xn = inn ? 2 : q(a) < q(b) ? a : b; xs.forEach(x => g.pt(x, mx, '', { c: 'o', r: 6.5 })); g.pt(xn, mn, '', { c: 'b', r: 6.5 }); put(f, g.svg('')); f.show(`x = ${xs.map(sg).join(', ')}에서 <b>${n1(mx * 100) / 100}</b>`, `x = ${sg(xn)}에서 <b>${n1(mn * 100) / 100}</b>`, `<b>${inn ? '있어요' : '없어요'}</b>`); f.out(`${sg(a)} ≤ x ≤ ${sg(b)}`); });
  };
  W.qineq = el => {
    const f = frame(el, 320, 260, '이차함수 y = x² − 2x + k의 그래프와 부등식의 해', [['x² − 2x + k > 0의 해', O], ['x² − 2x + k < 0의 해', B], ['등호가 있으면(≥ 0, ≤ 0)', M]], [{ t: '상수항 k', min: -3, max: 3, step: 1, v: -3 }], '주황은 그래프가 x축보다 위에 있는 곳, 파랑은 아래에 있는 곳이에요. k = 1과 k = 2에서 해가 어떻게 변하는지 꼭 보세요.');
    f.on(() => { const k = f.val(0), d = 1 - k, q = x => x * x - 2 * x + k, r = Math.sqrt(Math.max(0, d)), a = 1 - r, b = 1 + r, g = A.PL({ x: [-2.6, 4.6], y: [-5, 8], h: 260 }); if (d > 0) g.fn(q, { c: 'o', dom: [-2.6, a], w: 4 }).fn(q, { c: 'b', dom: [a, b], w: 4 }).fn(q, { c: 'o', dom: [b, 4.6], w: 4 }).seg([-2.6, 0], [a, 0], { c: 'o', w: 5 }).seg([b, 0], [4.6, 0], { c: 'o', w: 5 }).seg([a, 0], [b, 0], { c: 'b', w: 5 }).pt(a, 0, '', { open: 1 }).pt(b, 0, '', { open: 1 }); else { g.fn(q, { c: 'o', w: 4 }).seg([-2.6, 0], [4.6, 0], { c: 'o', w: 5 }); if (!d) g.pt(1, 0, '', { open: 1 }); } put(f, g.svg(''));
      const it = Number.isInteger(r), s = it ? sg(a) : `1 − √${d}`, t = it ? sg(b) : `1 + √${d}`; d > 0 ? f.show(`<b>x < ${s} 또는 x > ${t}</b>`, `<b>${s} < x < ${t}</b>`, '두 끝점도 해에 들어가요') : d === 0 ? f.show('<b>x ≠ 1인 모든 실수</b>', '<b>해가 없어요</b>', '≥ 0은 모든 실수, ≤ 0은 x = 1') : f.show('<b>모든 실수</b>', '<b>해가 없어요</b>', '≥ 0은 모든 실수, ≤ 0은 해가 없어요'); f.out(sg(k)); });
  };
  W.pairs = el => {
    const f = frame(el, 300, 240, '윗옷과 아래옷을 선으로 이은 그림', [['하나를 고르는 방법(합의 법칙)', B], ['한 벌로 입는 방법(곱의 법칙)', O]], [{ t: '윗옷', min: 1, max: 5, v: 3 }, { t: '아래옷', min: 1, max: 5, v: 2 }], '둘 가운데 하나만 고르면 점의 개수, 둘 다 골라 입으면 선의 개수예요.');
    f.on(() => { const a = f.val(0), b = f.val(1), y = (i, n) => 124 + (i - (n - 1) / 2) * 42; let s = ''; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) s += L([80, y(i, a)], [220, y(j, b)], O, 2.2); for (let i = 0; i < a; i++) s += `<circle cx="80" cy="${y(i, a)}" r="13" fill="${B}"/>`; for (let j = 0; j < b; j++) s += `<circle cx="220" cy="${y(j, b)}" r="13" fill="${K}"/>`; f.S.innerHTML = s + X(34, 124, '윗옷', B) + X(268, 124, '아래옷', K); f.show(`${a} + ${b} = <b>${a + b}</b>`, `${a} × ${b} = <b>${a * b}</b>`); f.out(a + '벌', b + '벌'); });
  };
  W.perm = el => {
    const f = frame(el, 360, 200, '순열을 같은 문자끼리 묶은 표', [['순열: 줄을 세우는 방법', K], ['한 묶음에 든 개수', B], ['조합: 묶음의 개수', O]], [{ t: '전체 n', min: 3, max: 5, v: 4 }, { t: '뽑는 수 r', min: 1, max: 3, v: 2 }], '세로로 한 묶음은 뽑은 문자가 같아요. 순서를 무시하면 한 묶음이 하나로 줄어요.');
    f.on(() => { const n = f.val(0), r = f.val(1), C = A.combs(n, r), ar = A.perms(r, r), w = 336 / C.length, h = 26 + ar.length * 24 + 12; f.S.setAttribute('viewBox', `0 0 360 ${h + 12}`); f.S.innerHTML = C.map((c, i) => `<rect x="${n1(12 + i * w + 2)}" y="8" width="${n1(w - 4)}" height="${h - 8}" rx="12" fill="${O}" opacity=".14"/>` + ar.map((p, j) => X(12 + (i + .5) * w, 30 + j * 24, p.map(k => 'abcde'[c[k]]).join(''), j ? M : K)).join('')).join(''); f.show(`${A.nP(n, r)} = <b>${A.P(n, r)}</b>`, `${r}! = <b>${A.fact(r)}</b>`, `${A.nC(n, r)} = ${A.P(n, r)} ÷ ${A.fact(r)} = <b>${C.length}</b>`); f.out(n + '개', r + '개'); });
  };
  W.matmul = el => {
    let P = [[1, 2], [3, 1]], Q = [[2, 4], [5, 0]], at = [0, 0]; const rnd = () => Array.from({ length: 2 }, () => [0, 0].map(() => A.int(Math.random, -2, 5)));
    el.innerHTML = '<div class="mmv"></div><div class="wside"><dl class="vals"><div><dt style="color:var(--warm)">고른 성분</dt><dd></dd></div><div><dt style="color:var(--muted)">계산</dt><dd></dd></div></dl><p class="wnote">결과의 네 칸을 눌러 보세요. 앞 행렬의 가로줄과 뒤 행렬의 세로줄이 만나 한 칸이 돼요.</p><button type="button" class="pill sm">숫자 바꾸기</button></div>';
    const v = el.querySelector('.mmv'), dd = el.querySelectorAll('dd'), go = foc => { const [i, j] = at, R = A.mm(P, Q); v.innerHTML = A.mat(P, { hot: a => a === i }) + A.mat(Q, { hot: (a, b) => b === j }) + '<b>=</b>' + `<span class="mt" style="grid-template-columns:auto auto">${R.map((r, a) => r.map((x, b) => `<button type="button" data-c="${a}${b}" aria-label="${a + 1}행 ${b + 1}열 ${sg(x)}" aria-pressed="${a === i && b === j}">${sg(x)}</button>`).join('')).join('')}</span>`; v.querySelectorAll('button').forEach(q => q.onclick = () => { at = [+q.dataset.c[0], +q.dataset.c[1]]; go(true); }); if (foc) v.querySelector('[aria-pressed=true]').focus({ preventScroll: true }); dd[0].innerHTML = `<b>${i + 1}행 ${j + 1}열</b>`; dd[1].innerHTML = `${A.pa(P[i][0])} × ${A.pa(Q[0][j])} + ${A.pa(P[i][1])} × ${A.pa(Q[1][j])} = <b>${sg(R[i][j])}</b>`; };
    el.querySelector('.wside button').onclick = () => { P = rnd(); Q = rnd(); go(); }; go();
  };

  /* ── 공통수학2 ── */
  const R2 = v => { const q = Math.round(v * 100) / 100; return sg(q); }, clampY = v => Math.max(-99, Math.min(99, v));
  W.divp = el => {
    const f = frame(el, 320, 260, '두 점 A, B를 잇는 선분을 나누는 점 P', [['AP : PB', O], ['P의 x좌표', K], ['P의 y좌표', K]], [{ t: 'm', min: 1, max: 6, v: 2 }, { t: 'n', min: 1, max: 6, v: 1 }], 'A(0, 1), B(9, 7)이에요. m이 커지면 P는 B 쪽으로 가까워져요. m과 n이 같으면 한가운데예요.');
    f.on(() => { const m = f.val(0), n = f.val(1), x = 9 * m / (m + n), y = (7 * m + n) / (m + n); put(f, A.PL({ x: [-1.4, 10.4], y: [-1.4, 8.4], eq: 1, w: 340 }).seg([0, 1], [x, y], { c: 'o', w: 5 }).seg([x, y], [9, 7], { c: 'b', w: 5 }).seg([x, y], [x, 0], { c: 'm', w: 1.8, dash: 1 }).pt(0, 1, 'A', { dx: 14, dy: 12, cls: 'pt' }).pt(9, 7, 'B', { cls: 'pt' }).pt(x, y, 'P', { c: 'o', r: 6.5, dx: -12, cls: 'pt' }).svg('')); f.show(`<b>${m} : ${n}</b>`, `{${m} × 9 + ${n} × 0/${m} + ${n}} = <b>${R2(x)}</b>`, `{${m} × 7 + ${n} × 1/${m} + ${n}} = <b>${R2(y)}</b>`); f.out(String(m), String(n)); });
  };
  W.perpl = el => {
    const f = frame(el, 320, 280, '원점을 지나는 두 직선', [['기울기의 곱', K], ['두 직선이 이루는 각', O], ['지금은', G]], [{ t: '주황 직선의 기울기', min: -3, max: 3, step: .5, v: 2 }, { t: '파랑 직선의 기울기', min: -3, max: 3, step: .5, v: 1 }], '두 직선이 직각이 되게 만들어 보세요. 그때마다 기울기의 곱을 확인해요.');
    f.on(() => { const a = f.val(0), b = f.val(1), p = a * b, d = Math.abs(Math.atan(a) - Math.atan(b)) * 180 / Math.PI, t = d > 90 ? 180 - d : d, g = A.PL({ x: [-4, 4], y: [-3.4, 3.4], eq: 1 }).line(a, -1, 0, { c: 'o', w: 3.4 }).line(b, -1, 0, { c: 'b', w: 3.4 }); if (p === -1) { const u = a => [1 / Math.hypot(1, a), a / Math.hypot(1, a)]; g.ra([0, 0], u(a), u(b)); } put(f, g.svg('')); f.show(`${A.pa(a)} × ${A.pa(b)} = <b>${sg(p)}</b>`, `<b>${Math.round(t * 10) / 10}°</b>`, `<b>${p === -1 ? '수직이에요' : a === b ? '두 직선이 겹쳐요' : '비스듬히 만나요'}</b>`); f.out(sg(a), sg(b)); });
  };
  W.dline = el => {
    const f = frame(el, 320, 280, '점 P와 직선 위를 움직이는 점 Q', [['PQ의 길이', O], ['공식으로 구한 거리', B]], [{ t: '점 Q의 x좌표', min: -.6, max: 4.2, step: .2, v: .2 }], '직선은 4x + 3y − 12 = 0, 점은 P(5, 4)예요. PQ가 가장 짧아지는 순간의 각을 보세요.');
    f.on(() => { const x = f.val(0), y = (12 - 4 * x) / 3, d = Math.hypot(5 - x, 4 - y), on = Math.abs(d - 4) < 1e-6, g = A.PL({ x: [-1.6, 6.6], y: [-1.8, 5.6], eq: 1, w: 340 }).line(4, 3, -12, { c: 'k' }).seg([5, 4], [x, y], { c: 'o', w: 4 }).pt(5, 4, 'P', { cls: 'pt' }).pt(x, y, 'Q', { c: 'o', dx: -14, dy: 8, cls: 'pt' }); if (on) g.ra([x, y], [5, 4], [x - .6, y + .8]); put(f, g.svg('')); f.show(`<b>${R2(d)}</b>${on ? ' 가장 짧아요' : ''}`, `{|4 × 5 + 3 × 4 − 12|/√(4² + 3²)} = <b>4</b>`); f.out(R2(x)); });
  };
  W.cline = el => {
    const f = frame(el, 320, 290, '원 x² + y² = 8과 직선 y = x + k', [['중심에서 직선까지의 거리 d', O], ['반지름 r', K], ['위치 관계', B]], [{ t: '직선의 y절편 k', min: -6, max: 6, step: .5, v: 2 }], 'd와 r만 비교하면 돼요. d = r가 되는 k를 두 개 찾아보세요.');
    f.on(() => { const k = f.val(0), d = Math.abs(k) / Math.SQRT2, r = Math.sqrt(8), h = [-k / 2, k / 2], e = Math.abs(d - r) < 1e-9, g = A.PL({ x: [-5, 5], y: [-4.2, 4.2], eq: 1, w: 340 }).circ(0, 0, r, { c: 'k', f: 'k' }).line(1, -1, k, { c: 'b' }).seg([0, 0], h, { c: 'o', w: 4 }).pt(0, 0, '', { r: 4 }); if (d < r - 1e-9) { const t = Math.sqrt(8 - d * d) / Math.SQRT2; g.pt(h[0] + t, h[1] + t, '', { c: 'b' }).pt(h[0] - t, h[1] - t, '', { c: 'b' }); } else if (e) g.pt(h[0], h[1], '', { c: 'b', r: 6 }); put(f, g.svg('')); f.show(`{|k|/√2} = <b>${R2(d)}</b>`, `2√2 = <b>2.83</b>`, `<b>${e ? '한 점에서 만나요(접해요)' : d < r ? '두 점에서 만나요' : '만나지 않아요'}</b>`); f.out(sg(k)); });
  };
  W.move = el => {
    const f = frame(el, 320, 280, '원을 평행이동한 그림', [['중심이 옮겨 간 곳', O], ['옮긴 원의 방정식', K]], [{ t: 'x축의 방향으로', min: -4, max: 4, v: 3 }, { t: 'y축의 방향으로', min: -3, max: 3, v: 1 }], '처음 원은 x² + y² = 4예요. 오른쪽으로 3만큼 옮기면 식에는 x + 3이 아니라 x − 3이 들어가요.');
    const sq = (v, a) => a ? `(${v}${a < 0 ? ' + ' : ' − '}${Math.abs(a)})²` : v + '²';
    f.on(() => { const a = f.val(0), b = f.val(1); put(f, A.PL({ x: [-6.4, 6.4], y: [-5.2, 5.2], eq: 1, w: 340 }).circ(0, 0, 2, { c: 'l' }).circ(a, b, 2, { c: 'o', f: 'o' }).seg([0, 0], [a, 0], { c: 'b', w: 3 }).seg([a, 0], [a, b], { c: 'g', w: 3 }).pt(0, 0, '', { c: 'm', r: 4 }).pt(a, b, '', { c: 'o' }).svg('')); f.show(`(0, 0) → <b>(${sg(a)}, ${sg(b)})</b>`, `<b>${sq('x', a)} + ${sq('y', b)} = 4</b>`); f.out(sg(a), sg(b)); });
  };
  W.flip = el => {
    const T = [['x축', p => [p[0], -p[1]], '(x, −y)', 'y를 −y로', [0, 1, 0]], ['y축', p => [-p[0], p[1]], '(−x, y)', 'x를 −x로', [1, 0, 0]], ['원점', p => [-p[0], -p[1]], '(−x, −y)', 'x를 −x로, y를 −y로', null], ['직선 y = x', p => [p[1], p[0]], '(y, x)', 'x와 y를 서로 바꾸기', [1, -1, 0]]];
    const f = frame(el, 320, 290, '도형을 대칭이동한 그림', [['점 (x, y)가 가는 곳', O], ['도형의 식은', K], ['점 P(4, 1)은', B]], [{ t: '무엇에 대한 대칭인가요', min: 0, max: 3, v: 0 }], '파란 도형을 접거나 돌린 것이 주황 도형이에요. 접는 선이 어디인지 살펴보세요.');
    f.on(() => { const [n, g, a, b, l] = T[f.val(0)], S = [[1, .6], [4, 1], [2.4, 3.2]], Q = S.map(g), p = A.PL({ x: [-5, 5], y: [-4.2, 4.2], eq: 1, w: 340 }); if (l) p.line(...l, { c: 'g', w: 2.6, dash: 1 }); p.poly(S, { f: 'b', c: 'b', fo: .16 }).poly(Q, { f: 'o', c: 'o', fo: .16 }).pt(4, 1, 'P', { c: 'b', dx: 13, dy: -9, cls: 'pt' }).pt(Q[1][0], Q[1][1], 'P′', { c: 'o', dx: Q[1][0] < 0 ? -13 : 13, dy: Q[1][1] < 0 ? 12 : -9, cls: 'pt' }); if (!l) p.pt(0, 0, '', { c: 'g', r: 6 }); put(f, p.svg('')); f.show(`<b>${a}</b>`, `<b>${b}</b>`, `P′<b>(${sg(Q[1][0])}, ${sg(Q[1][1])})</b>`); f.out(n + ' 대칭'); });
  };
  W.venn = el => {
    const c = A.co, L = [['A ∪ B', ['a', 'ab', 'b'], 'A 또는 B에 들어 있는 것'], ['A ∩ B', ['ab'], 'A에도 B에도 들어 있는 것'], ['A − B', ['a'], 'A에는 있고 B에는 없는 것'], [c('A'), ['b', 'o'], 'U에서 A에 없는 것'], [c('(A ∪ B)'), ['o'], '둘 중 어디에도 없는 것'], [`${c('A')} ∩ ${c('B')}`, ['o'], 'A에도 없고 B에도 없는 것'], [c('(A ∩ B)'), ['a', 'b', 'o'], '둘 다에 들어 있지는 않은 것'], [`${c('A')} ∪ ${c('B')}`, ['a', 'b', 'o'], 'A에 없거나 B에 없는 것']];
    el.innerHTML = `<div class="vnv"></div><div class="wside"><div class="pks">${L.map((x, i) => `<button type="button" class="pill sm" data-i="${i}"><span>${x[0]}</span></button>`).join('')}</div><dl class="vals" style="margin-top:14px"><div><dt style="color:var(--warm)">색칠한 곳</dt><dd></dd></div></dl><p class="wnote">뒤의 네 개를 차례로 눌러 보세요. 식은 다른데 색칠한 곳이 같은 짝이 두 쌍 있어요. 이것이 드모르간의 법칙이에요.</p></div>`;
    const bs = [...el.querySelectorAll('.pks button')], go = i => { el.querySelector('.vnv').innerHTML = A.ven(L[i][1]); el.querySelector('dd').textContent = L[i][2]; bs.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); }; bs.forEach((b, i) => b.onclick = () => go(i)); go(0);
  };
  W.truth = el => {
    const f = frame(el, 330, 110, '두 조건의 진리집합을 수직선에 나타낸 그림', [['p → q', O], ['q → p', B], ['p는 q이기 위한', K]], [{ t: 'p: x > a의 a', min: -1, max: 7, v: 5 }], 'q는 x > 3이에요. 주황(P)이 파랑(Q) 안에 쏙 들어가면 p → q가 참이에요.');
    f.on(() => { const a = f.val(0), pq = a >= 3, qp = a <= 3; put(f, A.NL([{ a, c: 'o', t: 'P' }, { a: 3, c: 'b', t: 'Q' }], a === 3 ? [3] : [a, 3], { lo: -2.5, hi: 9 })); f.show(`<b>${pq ? '참' : '거짓'}</b>${pq ? '' : `, 반례 x = ${sg(a + 1)}`}`, `<b>${qp ? '참' : '거짓'}</b>${qp ? '' : ', 반례 x = 4'}`, `<b>${pq && qp ? '필요충분조건' : pq ? '충분조건' : '필요조건'}</b>`); f.out(sg(a)); });
  };
  W.amgm = el => {
    const f = frame(el, 330, 220, '지름이 a + b인 반원 안의 두 선분', [['{a + b/2} (반지름)', B], ['√(ab) (세로 선분)', O], ['둘을 비교하면', K]], [{ t: 'a의 길이 (a + b = 10)', min: 1, max: 9, v: 2 }], '세로 선분은 반지름보다 길어질 수 없어요. 두 길이가 같아지는 a를 찾아보세요.');
    f.on(() => { const a = f.val(0), b = 10 - a, h = Math.sqrt(a * b), u = 28, x = v => 25 + v * u, y = 176, C = [x(5), y], H = [x(a), y], T = [x(a), y - h * u]; f.S.innerHTML = `<path d="M${x(0)} ${y}A${5 * u} ${5 * u} 0 0 1 ${x(10)} ${y}Z" fill="var(--fig-in)" stroke="${K}" stroke-width="2.6"/>` + L(H, T, O, 4.5) + L(C, [C[0] + (a === 5 ? 0 : 0), C[1]], K, 1) + L(C, T, B, a === 5 ? 1.5 : 4) + `<circle cx="${C[0]}" cy="${y}" r="4" fill="${K}"/>` + X((x(0) + H[0]) / 2, y + 18, 'a = ' + a, K) + X((x(10) + H[0]) / 2, y + 18, 'b = ' + b, K); f.show('<b>5</b>', `√${a * b} = <b>${R2(h)}</b>`, `<b>${a === 5 ? '같아요 (a = b)' : '반지름이 더 길어요'}</b>`); f.out(String(a)); });
  };
  W.comp = el => {
    const f = frame(el, 360, 190, '두 함수를 차례로 지나는 두 가지 길', [['(g ∘ f)(x) = g(f(x))', O], ['(f ∘ g)(x) = f(g(x))', B]], [{ t: '넣는 수 x', min: -3, max: 6, v: 2 }], 'f(x) = 2x, g(x) = x + 3이에요. 같은 두 상자라도 지나는 순서가 다르면 나오는 수가 달라요.');
    const box = (x, y, t, c) => `<rect x="${x - 27}" y="${y - 21}" width="54" height="42" rx="15" fill="${c}" opacity=".16"/><rect x="${x - 27}" y="${y - 21}" width="54" height="42" rx="15" fill="none" stroke="${c}" stroke-width="2.4"/>` + X(x, y, t, c, 'pt'), ar = (a, b, y) => L([a, y], [b, y], M, 2) + `<path d="M${b - 7} ${y - 5}l7 5-7 5" fill="none" stroke="${M}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    f.on(() => { const x = f.val(0), row = (y, a, b, u, v, c, d) => X(26, y, sg(x), K, 'pt') + ar(42, 68, y) + box(98, y, a, c) + ar(128, 152, y) + X(174, y, sg(u), K, 'pt') + ar(194, 218, y) + box(248, y, b, d) + ar(278, 302, y) + X(328, y, sg(v), c, 'pt'); f.S.innerHTML = row(54, 'f', 'g', 2 * x, 2 * x + 3, O, B) + row(136, 'g', 'f', x + 3, 2 * x + 6, B, O); f.show(`2x + 3 = <b>${sg(2 * x + 3)}</b>`, `2(x + 3) = <b>${sg(2 * x + 6)}</b>`); f.out(sg(x)); });
  };
  W.inv = el => {
    const f = frame(el, 320, 300, '함수의 그래프와 그 역함수의 그래프', [['f 위의 점', B], ['역함수 위의 점', O]], [{ t: 'x의 값', min: 0, max: 4, step: .5, v: 3 }], '파랑은 f(x) = {1/2}x² (x ≥ 0)이에요. 두 점을 이은 선은 언제나 초록 직선 y = x와 직각으로 만나요. 두 그래프가 만나는 점이 어디에 있는지도 보세요.');
    f.on(() => { const a = f.val(0), b = a * a / 2, g = A.PL({ x: [-1, 8.6], y: [-1, 8.6], eq: 1, w: 320 }).line(1, -1, 0, { c: 'g', w: 2.2, dash: 1 }).fn(x => x * x / 2, { c: 'b', dom: [0, 4.2] }).fn(x => Math.sqrt(2 * x), { c: 'o', dom: [0, 8.6] }).seg([a, b], [b, a], { c: 'm', w: 2, dash: 1 }).pt(a, b, '', { c: 'b', r: 6 }).pt(b, a, '', { c: 'o', r: 6 }); put(f, g.svg('')); f.show(`<b>(${R2(a)}, ${R2(b)})</b>`, `<b>(${R2(b)}, ${R2(a)})</b>`); f.out(R2(a)); });
    const n = el.querySelector('.wnote'); n.innerHTML = STUDY.T.tx(n.innerHTML);
  };
  W.rat = el => {
    const f = frame(el, 320, 300, '유리함수의 그래프와 두 점근선', [['함수의 식', K], ['점근선', O], ['정의역과 치역', B]], [{ t: 'k', min: -4, max: 4, v: 2 }, { t: 'p (좌우)', min: -3, max: 3, v: 1 }, { t: 'q (위아래)', min: -3, max: 3, v: 1 }], 'k의 부호가 바뀌면 곡선이 놓인 자리가 바뀌어요. 점근선이 만나는 점 (p, q)가 그래프의 중심이에요.');
    f.on(() => { const k = f.val(0) || .001, z = f.val(0) === 0, p = f.val(1), q = f.val(2), F = x => clampY(k / (x - p) + q), g = A.PL({ x: [-7, 7], y: [-6.4, 6.4], eq: 1, w: 330 }).line(1, 0, -p, { c: 'o', w: 2.2, dash: 1 }).line(0, 1, -q, { c: 'o', w: 2.2, dash: 1 }); if (!z) g.fn(F, { c: 'b', dom: [-7.4, p - .02] }).fn(F, { c: 'b', dom: [p + .02, 7.4] }); g.pt(p, q, '', { c: 'o', r: 4 }); put(f, g.svg('')); const s = `{${sg(f.val(0))}/x${p ? A.pl(-p) : ''}}${q ? A.pl(q) : ''}`; f.show(z ? 'k = 0이면 유리함수가 아니라 상수예요' : `y = ${s}`, `<b>x = ${sg(p)}, y = ${sg(q)}</b>`, `x ≠ ${sg(p)}, y ≠ ${sg(q)}인 실수`); f.out(sg(f.val(0)), sg(p), sg(q)); });
  };
  W.sqrtw = el => {
    const f = frame(el, 320, 290, '무리함수의 그래프', [['함수의 식', K], ['정의역', O], ['치역', B]], [{ t: 'a', min: -3, max: 3, v: 1 }, { t: 'p (좌우)', min: -3, max: 3, v: -1 }, { t: 'q (위아래)', min: -2, max: 2, v: 0 }], 'a가 양수이면 오른쪽으로, 음수이면 왼쪽으로 뻗어요. 시작하는 점은 언제나 (p, q)예요.');
    f.on(() => { const a = f.val(0), p = f.val(1), q = f.val(2), g = A.PL({ x: [-7, 7], y: [-4, 6], eq: 1, w: 330 }); if (a) g.fn(x => Math.sqrt(Math.max(0, a * (x - p))) + q, { c: 'b', dom: a > 0 ? [p, 7.4] : [-7.4, p] }); g.pt(p, q, '', { c: 'o', r: 6 }); put(f, g.svg('')); const co = a === 1 ? '' : a === -1 ? '−' : sg(a), t = p ? (co === '' ? `x${A.pl(-p)}` : `${co}(x${A.pl(-p)})`) : co + 'x'; f.show(a ? `y = √(${t})${q ? A.pl(q) : ''}` : 'a = 0이면 무리함수가 아니에요', a ? `<b>x ${a > 0 ? '≥' : '≤'} ${sg(p)}</b>` : '모든 실수', a ? `<b>y ≥ ${sg(q)}</b>` : `y = ${sg(q)}`); f.out(sg(a), sg(p), sg(q)); });
  };
})();
