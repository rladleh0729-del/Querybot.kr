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
})();
