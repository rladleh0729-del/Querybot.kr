/* 식·행렬·그래프 도구 (고등 수학). 다항식은 높은 차수부터 적은 계수 배열 [1,-2,3] = x² − 2x + 3 */
(function () {
  const A = STUDY.A = {}, UP = '⁰¹²³⁴⁵⁶⁷⁸⁹', n1 = v => Math.round(v * 10) / 10;
  A.int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  A.nz = (r, a, b) => { let v; do v = A.int(r, a, b); while (!v); return v; };
  A.till = (f, ok) => { for (let i = 0; i < 6000; i++) { const x = f(); if (ok(x)) return x; } throw new Error('조건에 맞는 수를 못 만듦'); };
  A.Zr = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  A.mix = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  A.memo = f => { const m = {}; return (...a) => { const k = JSON.stringify(a); return k in m ? m[k] : (m[k] = f(...a)); }; };
  A.sup = n => String(n).replace(/\d/g, d => UP[d]);
  A.sg = v => v < 0 ? '−' + -v : String(v);                       /* −3 */
  A.pa = v => v < 0 ? `(−${-v})` : String(v);                      /* 곱할 때 음수는 괄호 */
  A.pl = v => v < 0 ? ` − ${-v}` : ` + ${v}`;                      /* 이어 붙이는 상수 */
  A.poly = (c, v = 'x') => { const n = c.length - 1; let s = ''; c.forEach((a, i) => { if (!a) return; const p = n - i, m = Math.abs(a), t = (m === 1 && p ? '' : m) + (p ? v + (p > 1 ? A.sup(p) : '') : ''); s += s ? (a < 0 ? ' − ' : ' + ') + t : (a < 0 ? '−' : '') + t; }); return s || '0'; };
  A.ev = (c, x) => c.reduce((s, a) => s * x + a, 0);
  A.mul = (a, b) => { const r = Array(a.length + b.length - 1).fill(0); a.forEach((p, i) => b.forEach((q, j) => r[i + j] += p * q)); return r; };
  A.add = (a, b, k = 1) => { const n = Math.max(a.length, b.length), f = c => [...Array(n - c.length).fill(0), ...c], p = f(a), q = f(b); return p.map((v, i) => v + k * q[i]); };
  A.div = (a, b) => { const r = [...a], q = []; for (let i = 0; i <= a.length - b.length; i++) { const k = r[i] / b[0]; q.push(k); b.forEach((v, j) => r[i + j] -= k * v); } return { q, r: r.slice(a.length - b.length + 1) }; };
  A.xm = (a, v = 'x') => a ? `(${v}${a < 0 ? ' + ' : ' − '}${Math.abs(a)})` : v;   /* (x − a) */
  A.cx = (a, b) => { const t = Math.abs(b) === 1 ? 'i' : Math.abs(b) + 'i'; return !b ? A.sg(a) : !a ? (b < 0 ? '−' : '') + t : A.sg(a) + (b < 0 ? ' − ' : ' + ') + t; };
  A.bar = z => `<span class="sg">${z}</span>`;
  A.sys = a => `<span class="sys">${a.map(s => `<i>${s}</i>`).join(' ')}</span>`;
  A.mat = (m, o = {}) => `<span class="mt" style="grid-template-columns:repeat(${m[0].length},auto)" role="img" aria-label="행렬 ${m.map((r, i) => `${i + 1}행 ${r.join(' ')}`).join(', ')}">${m.map((r, i) => r.map((v, j) => `<i${o.hot && o.hot(i, j) ? ' class="h"' : ''}>${typeof v === 'number' ? A.sg(v) : v}</i>`).join(' ')).join(' ')}</span>`;
  A.mm = (a, b) => a.map(r => b[0].map((_, j) => r.reduce((s, v, k) => s + v * b[k][j], 0)));
  A.fact = n => n < 2 ? 1 : n * A.fact(n - 1);
  A.P = (n, r) => r > n ? 0 : A.fact(n) / A.fact(n - r);
  A.C = (n, r) => r > n ? 0 : A.P(n, r) / A.fact(r);
  A.nP = (n, r) => `<span class="nc"><sub>${n}</sub>P<sub>${r}</sub></span>`;
  A.nC = (n, r) => `<span class="nc"><sub>${n}</sub>C<sub>${r}</sub></span>`;
  A.perms = A.memo((n, r) => { const o = [], go = a => { if (a.length === r) return o.push(a); for (let i = 0; i < n; i++) if (!a.includes(i)) go([...a, i]); }; go([]); return o; });
  A.combs = A.memo((n, r) => A.perms(n, r).filter(a => a.every((v, i) => !i || a[i - 1] < v)));

  /* 숫자·문자 뒤의 조사를 읽는 소리에 맞춘다: "x² + 2을" → "x² + 2를" */
  const tail = t => { t = t.replace(/[)\]\s]+$/, ''); if (t.endsWith('}')) { const i = t.lastIndexOf('{'); return tail(t.slice(i + 1, -1).replace(/<[^>]*>/g, '').split('/')[0]); } const c = t.slice(-1), h = c.charCodeAt(0) - 44032; if (h >= 0 && h < 11172) return h % 28 === 0 ? 0 : h % 28 === 8 ? 1 : 2; if (/⁻¹$/.test(t)) return 0; if (c === '′') return 2; if ('₁₂₃'.includes(c)) return { '₁': 1, '₂': 0, '₃': 2 }[c]; return UP.includes(c) ? 2 : /[136780]/.test(c) ? ('178'.includes(c) ? 1 : 2) : /[lrLR]/.test(c) ? 1 : /[mnMN]/.test(c) ? 2 : 0; };
  const PAIR = { 을: ['을', '를'], 를: ['을', '를'], 은: ['은', '는'], 는: ['은', '는'], 이: ['이', '가'], 가: ['이', '가'], 과: ['과', '와'], 와: ['과', '와'], 으로: ['으로', '로'], 로: ['으로', '로'], 이에요: ['이에요', '예요'], 예요: ['이에요', '예요'], 이라: ['이라', '라'], 라: ['이라', '라'] };
  A.fix = s => typeof s !== 'string' || s.includes('<svg') ? s : s.replace(/([0-9a-zA-Z⁰¹²³⁴⁵⁶⁷⁸⁹₁₂₃′)}])((?:<\/[^>]+>|\]\])*)(이에요|예요|으로|이라|을|를|은|는|이|가|과|와|로|라)(?![가-힣])/g, (m, c, mid, j, i) => { const h = s.slice(0, i + 1), k = mid.includes('</i></span>') ? 1 : /\d k?m²?$/.test(h) ? 0 : tail(h); return c + mid + (PAIR[j][0] === '으로' ? (k === 2 ? '으로' : '로') : PAIR[j][k ? 0 : 1]); });
  /* 단원 전체의 글에 적용. 숫자가 바뀌는 문제는 만들 때마다 적용 */
  A.gen = f => { const g = r => { const x = f(r); return { sg: 1, ...x, at: x.at ?? A.sg(x.ans), q: A.fix(x.q), ex: x.ex.map(A.fix) }; }; return g; };
  A.unit = u => { const go = x => typeof x === 'string' ? A.fix(x) : Array.isArray(x) ? x.map(go) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, go(v)])) : x; STUDY.add(go(u)); };

  const col = c => ({ o: 'var(--warm)', b: 'var(--cold)', g: 'var(--ok)', k: 'var(--ink)', m: 'var(--muted)', l: 'var(--line2)' })[c || 'k'];
  const tt = (x, y, t, c, cls = '', an = 'middle') => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${an}" dominant-baseline="central" class="t ${cls}${STUDY.T.vt(t)}" style="fill:${col(c)}">${t}</text>`;
  const ln = (a, b, c, w = 2.4, d) => `<path d="M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}" stroke="${col(c)}" stroke-width="${w}" stroke-linecap="round" fill="none" ${d ? 'stroke-dasharray="3 6"' : ''}/>`;
  A.svg = (w, h, label, s) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${s}</svg>`; A.tt = tt; A.ln = ln; A.col = col;

  /* 좌표평면. A.PL({x:[-2,5],y:[-3,6]}).fn(x=>x*x-4,{c:'o'}).pt(1,2,'A').svg('설명') */
  A.PL = (o = {}) => {
    const [x0, x1] = o.x, [y0, y1] = o.y, W = o.w || 320, p = 20, H = o.eq ? Math.round((y1 - y0) / (x1 - x0) * (W - 2 * p) + 2 * p) : o.h || 250, X = v => p + (v - x0) / (x1 - x0) * (W - 2 * p), Y = v => H - p - (v - y0) / (y1 - y0) * (H - 2 * p), S = [], T = [];
    const g = {
      X, Y,
      fn(f, q = {}) { const [a, b] = q.dom || [x0, x1], N = 200; let d = '', on = false; for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N, y = f(x), ok = y >= y0 - .02 * (y1 - y0) && y <= y1 + .02 * (y1 - y0); if (ok) d += (on ? 'L' : 'M') + n1(X(x)) + ' ' + n1(Y(y)); on = ok; } S.push(`<path d="${d}" fill="none" stroke="${col(q.c)}" stroke-width="${q.w || 3}" stroke-linecap="round" stroke-linejoin="round" ${q.dash ? 'stroke-dasharray="3 6"' : ''}/>`); return g; },
      band(a, b, c = 'o') { S.unshift(`<rect x="${n1(X(Math.max(a, x0)))}" y="${p - 8}" width="${n1(X(Math.min(b, x1)) - X(Math.max(a, x0)))}" height="${H - 2 * p + 16}" fill="${col(c)}" opacity=".1"/>`); return g; },
      seg(a, b, q = {}) { S.push(ln([X(a[0]), Y(a[1])], [X(b[0]), Y(b[1])], q.c, q.w || 2.4, q.dash)); return g; },
      /* 아래 넷은 가로세로 눈금이 같은 평면(eq: 1)에서 쓴다. line = ax + by + c = 0 */
      circ(x, y, r, q = {}) { S.push(`<circle cx="${n1(X(x))}" cy="${n1(Y(y))}" r="${n1(r / (x1 - x0) * (W - 2 * p))}" fill="${q.f ? col(q.f) : 'none'}" fill-opacity=".1" stroke="${col(q.c)}" stroke-width="${q.w || 3}" ${q.dash ? 'stroke-dasharray="3 6"' : ''}/>`); return g; },
      poly(P, q = {}) { S.push(`<path d="M${P.map(v => n1(X(v[0])) + ' ' + n1(Y(v[1]))).join('L')}Z" fill="${col(q.f || 'k')}" fill-opacity="${q.fo ?? .08}" stroke="${q.ns ? 'none' : col(q.c)}" stroke-width="${q.w || 2.8}" stroke-linejoin="round"/>`); return g; },
      line(a, b, c, q = {}) { const e = .6 * (x1 - x0) / 12, P = b ? [[x0 - e, -(a * (x0 - e) + c) / b], [x1 + e, -(a * (x1 + e) + c) / b]] : [[-c / a, y0 - e], [-c / a, y1 + e]]; if (b) { const lo = y0 - e, hi = y1 + e; P.forEach(v => { if (a && v[1] < lo) { v[0] = -(b * lo + c) / a; v[1] = lo; } if (a && v[1] > hi) { v[0] = -(b * hi + c) / a; v[1] = hi; } }); } return g.seg(P[0], P[1], { w: 2.8, ...q }); },
      path(P, q = {}) { S.push(`<path d="M${P.map(v => n1(X(v[0])) + ' ' + n1(Y(v[1]))).join('L')}" fill="none" stroke="${col(q.c)}" stroke-width="${q.w || 3}" stroke-linecap="round" stroke-linejoin="round"/>`); return g; },
      ra(v, a, b) { const u = q => { const x = X(q[0]) - X(v[0]), y = Y(q[1]) - Y(v[1]), l = Math.hypot(x, y) || 1; return [x / l * 10, y / l * 10]; }, r = u(a), t = u(b); S.push(`<path d="M${n1(X(v[0]) + r[0])} ${n1(Y(v[1]) + r[1])}l${n1(t[0])} ${n1(t[1])}L${n1(X(v[0]) + t[0])} ${n1(Y(v[1]) + t[1])}" fill="none" stroke="var(--muted)" stroke-width="1.8"/>`); return g; },
      vl: (v, q = {}) => g.seg([v, y0], [v, y1], { c: 'm', w: 1.8, dash: 1, ...q }),
      pt(x, y, t, q = {}) { T.push(`<circle cx="${n1(X(x))}" cy="${n1(Y(y))}" r="${q.r || 5}" fill="${q.open ? 'var(--soft)' : col(q.c)}" stroke="${col(q.c)}" stroke-width="2.4"/>` + (t ? tt(X(x) + (q.dx ?? 0), Y(y) + (q.dy ?? -16), t, q.c, q.cls ?? '') : '')); return g; },
      txt(x, y, t, q = {}) { T.push(tt(X(x) + (q.dx || 0), Y(y) + (q.dy || 0), t, q.c, q.cls || '', q.an)); return g; },
      xt(v, t, q = {}) { T.push(tt(X(v) + (q.dx || 0), Y(0) + (q.dy ?? 16), t ?? A.sg(v), q.c || 'k')); return g; },
      yt(v, t, q = {}) { T.push(tt(X(0) + (q.dx ?? -13), Y(v) + (q.dy || 0), t ?? A.sg(v), q.c || 'k', '', q.an)); return g; },
      svg(label) { const ax = []; if (o.grid) { for (let i = Math.ceil(x0); i <= x1; i++) ax.push(`<path d="M${n1(X(i))} 6V${H - 6}" stroke="var(--line)" stroke-width="1.2"/>`); for (let i = Math.ceil(y0); i <= y1; i++) ax.push(`<path d="M6 ${n1(Y(i))}H${W - 6}" stroke="var(--line)" stroke-width="1.2"/>`); } const g0 = ax.length; if (y0 <= 0 && y1 >= 0) ax.push(ln([4, Y(0)], [W - 4, Y(0)], 'm', 1.8), `<path d="M${W - 11} ${n1(Y(0)) - 5}l8 5-8 5" fill="none" stroke="var(--muted)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`, tt(W - 8, Y(0) + 16, 'x', 'm', 'pt')); if (x0 <= 0 && x1 >= 0 && !o.noy) ax.push(ln([X(0), 4], [X(0), H - 4], 'm', 1.8), `<path d="M${n1(X(0)) - 5} 11l5-8 5 8" fill="none" stroke="var(--muted)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`, tt(X(0) + 13, 9, 'y', 'm', 'pt')); if (ax.length - g0 > 3 && !o.noO) ax.push(tt(X(0) - 11, Y(0) + 14, 'O', 'm', 'pt')); return A.svg(W, H, label, ax.join('') + S.join('') + T.join('')); },
    }; return g;
  };

  /* 수직선 위의 부등식. 줄 = {a,b 끝값(null = 끝없음), ca,cb 등호 포함, c 색, t 이름} ; hit = [a,b] 겹친 곳 ; ticks = [값 또는 [값,글자]] */
  A.NL = (rows, ticks, o = {}) => {
    const tv = ticks.map(t => [].concat(t)), v = tv.map(t => t[0]), lo = o.lo ?? Math.min(...v) - 1.4, hi = o.hi ?? Math.max(...v) + 1.4, W = 330, X = q => 16 + (q - lo) / (hi - lo) * (W - 32), base = 22 + rows.length * 25; let s = '';
    if (o.hit) s += `<rect x="${n1(X(o.hit[0] ?? lo))}" y="8" width="${n1(X(o.hit[1] ?? hi) - X(o.hit[0] ?? lo))}" height="${base - 8}" fill="var(--warm)" opacity=".14"/>`;
    s += ln([6, base], [W - 6, base], 'k', 2);
    rows.forEach((r, i) => { const y = base - 20 - (rows.length - 1 - i) * 25, a = r.a == null ? 8 : X(r.a), b = r.b == null ? W - 8 : X(r.b), c = r.c || 'kobg'[i % 4]; s += ln([a, y], [b, y], c, 3) + (r.a == null ? `<path d="M15 ${y - 5}l-8 5 8 5" fill="none" stroke="${col(c)}" stroke-width="2.6" stroke-linecap="round"/>` : ln([a, y], [a, base], c, 3)) + (r.b == null ? `<path d="M${W - 15} ${y - 5}l8 5-8 5" fill="none" stroke="${col(c)}" stroke-width="2.6" stroke-linecap="round"/>` : ln([b, y], [b, base], c, 3)) + (r.t ? tt(r.tp != null ? X(r.tp) : (a + b) / 2, y - 11, r.t, c, 's') : ''); });
    rows.forEach((r, i) => { const c = r.c || 'kobg'[i % 4]; for (const [q, f] of [[r.a, r.ca], [r.b, r.cb]]) if (q != null) s += `<circle cx="${n1(X(q))}" cy="${base}" r="5.5" fill="${f ? col(c) : 'var(--card)'}" stroke="${col(c)}" stroke-width="2.6"/>`; });
    return A.svg(W, base + 32, '수직선 위에 나타낸 부등식의 해', s + tv.map(t => tt(X(t[0]), base + 19, t[1] ?? A.sg(t[0]))).join(''));
  };

  /* 벤 다이어그램. fill = 칠할 곳 ['a','ab','b','o'(바깥)], tx = 곳마다 쓸 글자 */
  A.co = s => s + '<sup>C</sup>';
  A.ven = (fill = [], tx = {}, o = {}) => { const T = 'M160 46.600', R = 'A62 62 0 ', p = { ab: `${T}${R}0 1 160 141.400${R}0 1 160 46.600Z`, a: `${T}${R}1 0 160 141.400${R}0 1 160 46.600Z`, b: `${T}${R}1 1 160 141.400${R}0 0 160 46.600Z`, o: `M32 10H288A20 20 0 0 1 308 30V158A20 20 0 0 1 288 178H32A20 20 0 0 1 12 158V30A20 20 0 0 1 32 10Z${T}${R}1 0 160 141.400${R}1 0 160 46.600Z` }, [a, b, u] = o.n || ['A', 'B', 'U']; return A.svg(320, 188, o.label || `두 집합 ${a}, ${b}의 벤 다이어그램`, fill.map(k => `<path d="${p[k]}" fill="${col(o.c || 'o')}" fill-opacity=".26" fill-rule="evenodd"/>`).join('') + `<rect x="12" y="10" width="296" height="168" rx="20" fill="none" stroke="${col('m')}" stroke-width="2.2"/><circle cx="120" cy="94" r="62" fill="none" stroke="${col('k')}" stroke-width="2.6"/><circle cx="200" cy="94" r="62" fill="none" stroke="${col('k')}" stroke-width="2.6"/>` + tt(66, 40, a, 'k', 'pt') + tt(254, 40, b, 'k', 'pt') + tt(30, 28, u, 'm', 'pt') + Object.entries(tx).map(([k, t]) => { const [x, y] = { a: [94, 94], ab: [160, 94], b: [226, 94], o: [284, 160] }[k]; return [].concat(t).map((v, i, L) => tt(x, y + (i - (L.length - 1) / 2) * 20, v)).join(''); }).join('')); };
  /* 큰 집합 안에 작은 집합 */
  A.sub = (big, small) => A.svg(300, 170, `${small}가 ${big} 안에 들어 있는 그림`, `<ellipse cx="150" cy="85" rx="132" ry="74" fill="${col('b')}" fill-opacity=".1" stroke="${col('b')}" stroke-width="2.6"/><ellipse cx="128" cy="92" rx="66" ry="42" fill="${col('o')}" fill-opacity=".18" stroke="${col('o')}" stroke-width="2.6"/>` + tt(128, 92, small, 'o', 'pt') + tt(236, 66, big, 'b', 'pt'));
  /* 대응 그림. A.mp([[1,2,3],['a','b']], [[[0,0],[1,1]]], {n:['X','Y'], f:['f']}) */
  A.mp = (sets, arr, o = {}) => { const w = 128, W = 60 + (sets.length - 1) * w + 60, m = Math.max(...sets.map(s => s.length)), H = 62 + m * 34, y = (i, n) => 44 + (H - 62) / 2 + (i - (n - 1) / 2) * 34, x = k => 60 + k * w; let s = sets.map((S, k) => `<rect x="${x(k) - 32}" y="34" width="64" height="${H - 44}" rx="32" fill="${col('k')}" fill-opacity=".05" stroke="${col('m')}" stroke-width="2.2"/>` + tt(x(k), 16, (o.n || ['X', 'Y', 'Z'])[k], 'k', 'pt') + S.map((v, i) => tt(x(k), y(i, S.length), v)).join('')).join('');
    arr.forEach((L, k) => { L.forEach(([i, j]) => { const a = [x(k) + 15, y(i, sets[k].length)], b = [x(k + 1) - 16, y(j, sets[k + 1].length)], t = Math.atan2(b[1] - a[1], b[0] - a[0]), h = d => [b[0] - 9 * Math.cos(t + d), b[1] - 9 * Math.sin(t + d)], c = k % 2 ? 'b' : 'o'; s += ln(a, b, c, 2.2) + ln(h(.45), b, c, 2.2) + ln(h(-.45), b, c, 2.2); }); s += tt(x(k) + w / 2, 16, (o.f || ['f', 'g'])[k], k % 2 ? 'b' : 'o', 'pt'); }); return A.svg(W, H, '두 집합 사이의 대응', s); };

  /* 조립제법 표. A.syn([1,-2,-5,6], 1) */
  A.synRows = (c, a) => { const m = [], q = [c[0]]; for (let i = 1; i < c.length; i++) { m.push(q[i - 1] * a); q.push(c[i] + m[i - 1]); } return { m, q }; };
  A.syn = (c, a, o = {}) => { const { m, q } = A.synRows(c, a), n = c.length, w = 52, x = i => 74 + i * w, W = x(n - 1) + 40; let s = tt(24, 26, A.sg(a), 'o', 'pt') + ln([46, 10], [46, 78], 'k', 2) + ln([46, 78], [W - 8, 78], 'k', 2);
    c.forEach((v, i) => { s += tt(x(i), 26, A.sg(v)) + (i ? tt(x(i), 58, o.ask ? '□' : A.sg(m[i - 1]), 'b') : ''); }); q.forEach((v, i) => { const z = i === n - 1; s += (z ? `<rect x="${x(i) - 21}" y="86" width="42" height="30" rx="10" fill="var(--warm)" opacity=".16"/>` : '') + tt(x(i), 101, o.lab ? o.lab[i] : A.sg(v), z ? 'o' : 'k'); }); return A.svg(W, 124, '조립제법 표', s); };
  /* 다항식의 세로 나눗셈 */
  A.long = (a, b) => { const { q } = A.div(a, b), n = a.length, bw = A.poly(b).length * 8.2 + 14, w = 58, x = i => bw + 34 + i * w, W = x(n - 1) + 34, term = (v, p, first) => !v ? '' : (v < 0 ? '−' : first ? '' : '+') + (Math.abs(v) === 1 && p ? '' : Math.abs(v)) + (p ? 'x' + (p > 1 ? A.sup(p) : '') : ''); let y = 52, r = [...a], s = '';
    q.forEach((v, i) => s += tt(x(i + b.length - 1), 20, term(v, q.length - 1 - i, !i), 'o')); s += ln([bw + 4, 34], [W - 4, 34], 'k', 2) + `<path d="M${bw + 4} 34q7 14-2 32" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round"/>` + tt(bw - 6, 52, A.poly(b), 'k', '', 'end'); r.forEach((v, i) => s += tt(x(i), y, term(v, n - 1 - i, !i)));
    q.forEach((k, i) => { if (!k) return; y += 27; b.forEach((v, j) => s += tt(x(i + j), y, term(k * v, n - 1 - i - j, !j), 'b')); s += ln([x(i) - 24, y + 14], [W - 6, y + 14], 'm', 1.6); y += 29; b.forEach((v, j) => r[i + j] -= k * v); const last = i === q.length - 1, st = r.findIndex((v, j) => j > i && v); r.forEach((v, j) => { if (j > i && (last || j <= i + b.length)) s += tt(x(j), y, term(v, n - 1 - j, j === st), last ? 'g' : 'k'); }); });
    return A.svg(W, y + 20, '다항식의 세로 나눗셈', s); };
})();
