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
  /* 거듭제곱 A.up('2','x+1'), 로그 A.lg(2,'x'), 아래 첨자 A.dn('a','n'), 합 A.sm('k=1','n','k²'), 벡터 A.vc('AB') */
  A.up = (a, n) => `${a}<sup>${n}</sup>`; A.dn = (a, n) => `${a}<sub>${n}</sub>`; A.lg = (b, x) => `log${b === 10 || b == null ? '' : `<sub>${b}</sub>`} ${x}`;
  A.sm = (from, to, body) => `<span class="sgm" role="img" aria-label="합 ${from}부터 ${to}까지"><i>${to}</i><b>∑</b><i>${from}</i></span>${body}`; A.vc = s => `<span class="vc">${s}</span>`;
  A.fr = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = STUDY.T.gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? A.sg(n) : `${n < 0 ? '−' : ''}{${Math.abs(n)}/${d}}`; };
  /* nπ/d */
  A.pz = v => v ? A.pl(v) : '';
  A.pi = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = STUDY.T.gcd(n, d) || 1; n /= g; d /= g; if (!n) return '0'; const t = (Math.abs(n) === 1 ? '' : Math.abs(n)) + 'π', m = n < 0 ? '−' : ''; return d === 1 ? m + t : `${m}{${t}/${d}}`; };
  A.lin0 = F => F(0) / (F(0) - F(1));
  A.gold = (f, a, b) => { const g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 120; i++) { const c = b - g * (b - a), d = a + g * (b - a); f(c) < f(d) ? b = d : a = c; } return f((a + b) / 2); };
  A.bisect = (f, a, b) => { let s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const m = (a + b) / 2; Math.sign(f(m)) === s ? a = m : b = m; } return (a + b) / 2; };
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
  const tail = t => { t = t.replace(/[)\]\s]+$/, ''); if (t.endsWith('}')) { const i = t.lastIndexOf('{'); return tail(t.slice(i + 1, -1).replace(/<[^>]*>/g, '').split('/')[0]); } const c = t.slice(-1), h = c.charCodeAt(0) - 44032; if (h >= 0 && h < 11172) return h % 28 === 0 ? 0 : h % 28 === 8 ? 1 : 2; if (/⁻¹$/.test(t)) return 0; if (c === '′') return 2; if (/[₀-₉]/.test(c)) return [2, 1, 0, 2, 0, 0, 2, 1, 1, 0]['₀₁₂₃₄₅₆₇₈₉'.indexOf(c)]; return UP.includes(c) ? 2 : /[136780]/.test(c) ? ('178'.includes(c) ? 1 : 2) : /[lrLR]/.test(c) ? 1 : /[mnMN]/.test(c) ? 2 : 0; };
  const PAIR = { 을: ['을', '를'], 를: ['을', '를'], 은: ['은', '는'], 는: ['은', '는'], 이: ['이', '가'], 가: ['이', '가'], 과: ['과', '와'], 와: ['과', '와'], 으로: ['으로', '로'], 로: ['으로', '로'], 이에요: ['이에요', '예요'], 예요: ['이에요', '예요'], 이라: ['이라', '라'], 라: ['이라', '라'] };
  /* 짧게 쓰는 표기: C[5|2] H[3|4] ∏[2|5], 2^[x + 1], a_[n], ∑[k = 1|n], vec[AB], root3[8] */
  A.no = s => { s = s.replace(/([CHP∏])\[([^|[\]]+)\|([^[\]]+)\]/g, '<span class="nc"><sub>$2</sub>$1<sub>$3</sub></span>'); for (let i = 0; i < 3; i++) s = s.replace(/_\[([^[\]]+)\]/g, '<sub>$1</sub>').replace(/root(\w)\[([^[\]]+)\]/g, '<sup class="ri">$1</sup>√($2)').replace(/vec\[([^[\]]+)\]/g, '<span class="vc">$1</span>').replace(/∑\[([^|[\]]+)\|([^[\]]+)\]/g, (_, a, b) => A.sm(a, b, '')).replace(/\^\[([^[\]]+)\]/g, '<sup>$1</sup>'); return s; };
  A.fix = s => typeof s !== 'string' || s.includes('<svg') ? s : A.no(s).replace(/([0-9a-zA-Zπθαβγσω⁰¹²³⁴⁵⁶⁷⁸⁹₁₂₃₄₅₆₇₈₉₀′)}])((?:<\/[^>]+>|\]\])*)(이에요|예요|으로|이라|을|를|은|는|이|가|과|와|로|라)(?![가-힣])/g, (m, c, mid, j, i, S) => { const h = S.slice(0, i + 1), k = mid.includes('</i></span>') ? 1 : mid.includes('</sup>') ? (c === 'C' ? 0 : 2) : /\d k?m²?$/.test(h) ? 0 : /[\d>)}] k?g$/.test(h) ? 2 : tail(h); return c + mid + (PAIR[j][0] === '으로' ? (k === 2 ? '으로' : '로') : PAIR[j][k ? 0 : 1]); });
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
      /* 호(각은 도), 타원, 그래프 아래 넓이, 화살표 */
      arc(x, y, r, a, b, q = {}) { const N = Math.max(8, Math.ceil(Math.abs(b - a) / 4)), D = Math.PI / 180, P = Array.from({ length: N + 1 }, (_, i) => { const t = (a + (b - a) * i / N) * D, k = q.spiral ? r * (1 + q.spiral * i / N) : r; return [x + k * Math.cos(t), y + k * Math.sin(t)]; }); if (q.f) S.push(`<path d="M${n1(X(x))} ${n1(Y(y))}L${P.map(v => n1(X(v[0])) + ' ' + n1(Y(v[1]))).join('L')}Z" fill="${col(q.f)}" opacity=".16"/>`); g.path(P, { w: 2.6, ...q }); if (q.t) { const h = (a + b) / 2 * D, k = r + (q.k ?? 16) / (W - 2 * p) * (x1 - x0); T.push(tt(X(x + k * Math.cos(h)), Y(y + k * Math.sin(h)), q.t, q.c, q.cls || '')); } return g; },
      ell(x, y, a, b, q = {}) { S.push(`<ellipse cx="${n1(X(x))}" cy="${n1(Y(y))}" rx="${n1(X(a) - X(0))}" ry="${n1(Y(0) - Y(b))}" fill="${q.f ? col(q.f) : 'none'}" fill-opacity=".1" stroke="${col(q.c)}" stroke-width="${q.w || 3}" ${q.dash ? 'stroke-dasharray="3 6"' : ''}/>`); return g; },
      area(f, a, b, q = {}) { const P = Array.from({ length: 61 }, (_, i) => a + (b - a) * i / 60); S.unshift(`<path d="M${n1(X(a))} ${n1(Y(0))}L${P.map(v => n1(X(v)) + ' ' + n1(Y(f(v)))).join('L')}L${n1(X(b))} ${n1(Y(0))}Z" fill="${col(q.c || 'o')}" opacity="${q.o || .22}"/>`); return g; },
      arr(a, b, q = {}) { const [u, v, s, t] = [X(a[0]), Y(a[1]), X(b[0]), Y(b[1])], h = Math.atan2(t - v, s - u), k = q.w ? q.w + 7 : 10, w = d => `${n1(s - k * Math.cos(h + d))} ${n1(t - k * Math.sin(h + d))}`; S.push(ln([u, v], [s - 4 * Math.cos(h), t - 4 * Math.sin(h)], q.c, q.w || 3.4, q.dash) + `<path d="M${w(.42)}L${n1(s)} ${n1(t)}L${w(-.42)}Z" fill="${col(q.c)}" stroke="${col(q.c)}" stroke-width="1.5" stroke-linejoin="round"/>`); if (q.t) T.push(tt((u + s) / 2 + (q.dx ?? 0), (v + t) / 2 + (q.dy ?? -14), q.t, q.c, q.cls || 'pt')); return g; },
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

  /* 입체 그림. x축은 왼쪽 앞, y축은 오른쪽, z축은 위. A.SP({u:22}).box(3,4,2).seg([0,0,0],[3,4,2]).svg('설명') */
  A.SP = (o = {}) => {
    const W = o.w || 320, H = o.h || 240, u = o.u || 26, f = (o.yaw ?? 28) * Math.PI / 180, t = (o.pitch ?? 18) * Math.PI / 180, c = o.c || [0, 0, 0], S = [], T = [];
    const m = q => { const x = q[0] - c[0], y = q[1] - c[1], z = q[2] - c[2]; return [W / 2 + u * (-x * Math.sin(f) + y * Math.cos(f)), H / 2 - u * (z * Math.cos(t) - (x * Math.cos(f) + y * Math.sin(f)) * Math.sin(t))]; };
    const g = {
      m, seg(a, b, q = {}) { S.push(ln(m(a), m(b), q.c, q.w || 2.6, q.dash)); if (q.t) { const [x, y] = m(a), [v, w] = m(b); T.push(tt((x + v) / 2 + (q.dx || 0), (y + w) / 2 + (q.dy ?? -11), q.t, q.c, q.cls || '')); } return g; },
      poly(P, q = {}) { S.push(`<path d="M${P.map(v => m(v).map(n1).join(' ')).join('L')}Z" fill="${col(q.f || 'k')}" fill-opacity="${q.fo ?? .1}" stroke="${q.ns ? 'none' : col(q.c)}" stroke-width="${q.w || 2.2}" stroke-linejoin="round"/>`); return g; },
      path(P, q = {}) { S.push(`<path d="M${P.map(v => m(v).map(n1).join(' ')).join('L')}" fill="none" stroke="${col(q.c)}" stroke-width="${q.w || 2.4}" stroke-linecap="round" stroke-linejoin="round" ${q.dash ? 'stroke-dasharray="3 6"' : ''}/>`); return g; },
      pt(a, t, q = {}) { const [x, y] = m(a); T.push((q.no ? '' : `<circle cx="${n1(x)}" cy="${n1(y)}" r="${q.r || 4.5}" fill="${col(q.c)}"/>`) + (t ? tt(x + (q.dx ?? 0), y + (q.dy ?? -14), t, q.c, q.cls ?? 'pt') : '')); return g; },
      ra(v, a, b, s = .38) { const n = q => { const d = q.map((k, i) => k - v[i]), l = Math.hypot(...d) || 1; return d.map(k => k / l * s); }, p = n(a), r = n(b), e = (...L) => L.reduce((w, q) => w.map((k, i) => k + q[i]), v); return g.path([e(p), e(p, r), e(r)], { c: 'm', w: 1.8 }); },
      ax(l, q = {}) { [['x', 0], ['y', 1], ['z', 2]].forEach(([n, i]) => { const e = [0, 0, 0]; e[i] = Array.isArray(l) ? l[i] : l; const [a, b] = [m([0, 0, 0]), m(e)], h = Math.atan2(b[1] - a[1], b[0] - a[0]); S.unshift(ln(a, b, 'm', 1.8) + [.5, -.5].map(d => ln([b[0] - 8 * Math.cos(h + d), b[1] - 8 * Math.sin(h + d)], b, 'm', 1.8)).join('')); T.push(tt(b[0] + 13 * Math.cos(h), b[1] + 13 * Math.sin(h), n, 'm', 'pt')); }); if (!q.noO) T.push(tt(m([0, 0, 0])[0] - 11, m([0, 0, 0])[1] - 8, 'O', 'm', 'pt')); return g; },
      box(a, b, h, q = {}) { const V = (i, j, k) => [i * a, j * b, k * h], d = { c: 'm', dash: 1, w: 1.8, ...q.hid }, s = { c: 'k', w: 2.4, ...q }; [[[0, 0, 0], [1, 0, 0]], [[0, 0, 0], [0, 1, 0]], [[0, 0, 0], [0, 0, 1]]].forEach(e => g.seg(V(...e[0]), V(...e[1]), d)); [[1, 0, 0, 1, 1, 0], [0, 1, 0, 1, 1, 0], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1], [0, 0, 1, 1, 0, 1], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1]].forEach(e => g.seg(V(...e.slice(0, 3)), V(...e.slice(3)), { c: s.c, w: s.w })); return g; },
      svg: l => A.svg(W, H, l, S.join('') + T.join('')),
    }; return g;
  };
  /* 정규분포: 높이와 넓이 */
  A.npdf = (x, m = 0, s = 1) => Math.exp(-(((x - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI));
  A.ncdf = z => { const n = 400, h = z / n; let t = 0; for (let i = 0; i < n; i++) t += (A.npdf(i * h) + 4 * A.npdf((i + .5) * h) + A.npdf((i + 1) * h)) * h / 6; return .5 + t; };
  /* 그림 속 분수 */
  A.tf = (x, y, s, n, d, c) => tt(x - 9, y, s, c, 'pt') + tt(x + 9, y - 10, n, c, 's') + ln([x + 2, y], [x + 16, y], c, 1.6) + tt(x + 9, y + 11, d, c, 's');
  /* 막대로 나타낸 확률분포 */
  A.bars = (v, p, o = {}) => { const W = 320, H = 190, n = v.length, w = 280 / n, mx = o.max || Math.max(...p), hot = o.hot || (() => 0); return A.svg(W, H, o.label || '확률분포를 나타낸 막대그래프', ln([14, 156], [306, 156], 'm', 1.8) + v.map((x, i) => { const h = p[i] / mx * 118, c = hot(x, i) ? 'o' : 'b'; return `<rect x="${n1(20 + i * w + w * .16)}" y="${n1(156 - h)}" width="${n1(w * .68)}" height="${n1(Math.max(h, .1))}" rx="${n1(Math.min(8, w * .2))}" fill="${col(c)}" opacity=".75"/>` + tt(20 + (i + .5) * w, 172, x, 'k') + (o.t ? tt(20 + (i + .5) * w, 156 - h - 12, o.t[i], c, 's') : ''); }).join('')); };
  /* 두 단계 나뭇가지. A.tree2(['A','Aᶜ'],['0.3','0.7'],[['B','Bᶜ'],['B','Bᶜ']],[['0.9','0.1'],['0.2','0.8']]) */
  A.tree2 = (a, p, b, q, o = {}) => { const s = [[24, 100]], y = [50, 150], z = [[24, 76], [124, 176]]; let r = ''; a.forEach((t, i) => { r += ln([30, 100], [110, y[i]], i ? 'b' : 'o', 2.4) + tt(62, (100 + y[i]) / 2 + (i ? 14 : -14), p[i], i ? 'b' : 'o') + tt(128, y[i], t, 'k', 'pt'); b[i].forEach((u, j) => { r += ln([146, y[i]], [232, z[i][j]], 'm', 2) + tt(188, (y[i] + z[i][j]) / 2 + (j ? 13 : -13), q[i][j], 'k', 's') + tt(250, z[i][j], u, 'k', 'pt') + (o.end ? tt(300, z[i][j], o.end[i][j], o.hot && o.hot(i, j) ? 'o' : 'm', 's') : ''); }); }); return A.svg(o.end ? 340 : 290, 200, '두 단계로 갈라지는 나뭇가지 그림', r); };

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
