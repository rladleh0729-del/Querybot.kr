/* 수학 글과 도형 그림
   글: {a/b} 분수, √3 · √(a+b) 근호, [[낱말]] 강조.  T.tx(글) → HTML
   답: T.parse("3√2/2") → 숫자.  T.R(p,m,q) → p√m/q 를 약분해 { v:값, t:글 }
   그림: G().poly(…).seg(…).svg("설명") — 좌표는 수학 좌표(y가 위), 크기는 저절로 맞춘다. */
(function () {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const root = s => s.replace(/√(?:\(((?:[^()]|\([^()]*\))+)\)|(\d+|[a-zA-Z]²?))(?![^<]*">)/g, (_, a, b) => `<span class="rt">√<i>${a ? root(a) : b}</i></span>`);
  /* 소문자 한 글자짜리 문자(x, a, m…)는 기울여 써서 곱하기 ×와 구별한다. sin, cm 같은 말과 숫자 뒤의 단위 m은 그대로 둔다 */
  const WORD = new Set(['sin', 'cos', 'tan', 'cm', 'km', 'mm', 'kg', 'mg', 'mL', 'dL', 'log', 'dB', 'pH', 'mol']);
  const vars = h => h.split(/(<\/?[a-z][^>]*>)/i).map((p, i) => i % 2 ? p : p.replace(/[A-Za-z]+/g, (w, at) => WORD.has(w) || /^[A-Z][a-z]{2,}/.test(w) || (/^[mgsh]$/.test(w) && /[\d)] $/.test(p.slice(0, at))) ? w : w.replace(/[a-z]+/g, x => `<var>${x}</var>`))).join('');
  const T = STUDY.T = {
    vars,
    gcd,
    /* 그림(svg) 속 글자는 건드리지 않는다. ~AB = 윗줄 그은 선분 */
    tx: s => String(s).split(/(<svg[\s\S]*?<\/svg>)/).map((p, i) => i % 2 ? p : p.replace(/\{((?:<[^>]*>|[^{}<])+?)\/((?:<[^>]*>|[^{}\/<])+)\}/g, (_, a, b) => `<span class="fr" role="math" aria-label="${(b + '분의 ' + a).replace(/~|<[^>]*>/g, '')}"><i>${a}</i><i>${b}</i></span>`)
      .replace(/^[\s\S]*$/, root)
      .replace(/~([A-Z]{2})(?![^<]*">)/g, '<span class="sg">$1</span>').replace(/°(?=[가-힣])/g, '°\u2060')).map((p, i) => i % 2 ? p : vars(p).replace(/｛/g, '{').replace(/｝/g, '}')).join(''),
    /* 숫자 뒤 조사: J(12,'을','를') → "12를" */
    J(t, a, b) { let q = String(t).replace(/\{([^{}]+?)\/[^{}]+\}\s*$/, '$1'), d = (q.match(/\d(?=\D*$)/) || ['0'])[0], has = '013678'.includes(d); if (a === '으로') has = '036'.includes(d); return t + (has ? a : b); },
    /* 숫자, √, 분수, 더하기·빼기, 괄호를 읽는다 */
    parse(s) {
      s = String(s).replace(/\{([^{}]+?)\/([^{}]+)\}/g, '(($1)/($2))').replace(/루트/g, '√').replace(/파이/g, 'π').replace(/[−–]/g, '-').replace(/[×·*]/g, '*').replace(/÷/g, '/').replace(/[\s,°]/g, ''); let i = 0; if (!s) return NaN;
      const atom = () => { if (s[i] === '(') { i++; const v = sum(); if (s[i] !== ')') return NaN; i++; return v; } if (s[i] === '√') { i++; return Math.sqrt(atom()); } if (s[i] === 'π') { i++; return Math.PI; } const m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) return NaN; i += m[0].length; return +m[0]; };
      const run = () => { let v = atom(); while (i < s.length && /[\d(√π]/.test(s[i])) v *= atom(); return v; };
      const mul = () => { let v = run(); while (s[i] === '*' || s[i] === '/') { const o = s[i++], w = run(); v = o === '*' ? v * w : v / w; } return v; };
      const sum = () => { let g = 1; if (s[i] === '-') { g = -1; i++; } else if (s[i] === '+') i++; let v = g * mul(); while (s[i] === '+' || s[i] === '-') { const o = s[i++], w = mul(); v = o === '+' ? v + w : v - w; } return v; };
      const v = sum(); return i === s.length ? v : NaN;
    },
    R(p, m = 1, q = 1) { const v = p * Math.sqrt(m) / q; for (let k = Math.floor(Math.sqrt(m)); k > 1; k--) if (m % (k * k) === 0) { m /= k * k; p *= k; break; } const g = gcd(p, q) || 1; p /= g; q /= g; if (q < 0) { p = -p; q = -q; } const n = m === 1 ? String(p) : (p === 1 ? '' : p === -1 ? '-' : p) + '√' + m; return { v, t: q === 1 ? n : `{${n}/${q}}` }; },
    pick: (r, a) => a[Math.floor(r() * a.length)],
  };

  const D = Math.PI / 180, n1 = v => Math.round(v * 10) / 10;
  /* 그림 속 글자도 문자 하나면 기울인다: x, 2a, y₁ */
  const VT = T.vt = t => /^[−-]?\d*[a-z]{1,2}[₀-₉′²]?$/.test(String(t)) && !/^\d* ?[ckm]m$/.test(String(t)) ? ' vt' : '';
  /* 다각형 한 번에: 꼭짓점, 이름, 변 글자(글자 또는 [글자,색]), 각 글자('R' = 직각, [글자,색]) */
  STUDY.pg = (ps, names, sides = [], angs = [], o = {}) => {
    const n = ps.length, un = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, ar = ps.reduce((s, p, i) => { const q = ps[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), g = STUDY.G(o).poly(ps, { f: 'k', fo: .05, ns: 1 });
    ps.forEach((p, i) => { const a = angs[i], P = ps[(i + n - 1) % n], Q = ps[(i + 1) % n]; if (a === 'R') g.right(p, P, Q); else if (a) { const [t, c] = [].concat(a); g.ang(p, P, Q, { t, c }); } });
    ps.forEach((p, i) => { const [t, c] = [].concat(sides[i] || ''); g.seg(p, ps[(i + 1) % n], { t, c, w: c ? 3.6 : 2.6, sd: ar > 0 ? -1 : 1 }); });
    ps.forEach((p, i) => { if (!names[i] || names[i] === ' ') return; const a = un(p, ps[(i + n - 1) % n]), b = un(p, ps[(i + 1) % n]); let x = -(a[0] + b[0]), y = -(a[1] + b[1]), l = Math.hypot(x, y); if (l < .1) { x = a[1]; y = -a[0]; l = 1; } g.pt(p, names[i], x / l * 15, -y / l * 15); });
    return g;
  };
  STUDY.G = function (o = {}) {
    const B = [], ops = [], add = (ps, f) => { B.push(...ps); ops.push(f); return api; }; let m, sc;
    const col = c => ({ o: 'var(--warm)', b: 'var(--cold)', g: 'var(--ok)', k: 'var(--ink)', m: 'var(--muted)', l: 'var(--line2)' })[c || 'k'];
    const text = (x, y, t, c, big, an) => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${an || 'middle'}" dominant-baseline="central" class="t${big ? ' pt' : ''}${VT(t)}" style="fill:${col(c)}">${t}</text>`;
    const api = {
      poly: (ps, p = {}) => add(ps, () => `<path d="M${ps.map(q => m(q).map(n1).join(' ')).join('L')}Z" fill="${p.f ? col(p.f) : 'none'}" fill-opacity="${p.fo ?? .13}" stroke="${p.ns ? 'none' : col(p.c)}" stroke-width="${p.w || 2.6}" stroke-linejoin="round"/>`),
      /* off: 글자를 선에서 옆으로 띄우는 거리(부호로 방향) */
      seg: (a, b, p = {}) => add([a, b], () => { const [x, y] = m(a), [u, v] = m(b), L = Math.hypot(u - x, v - y) || 1, k = p.off ?? (p.sd || 1) * (10 + Math.abs(v - y) / L * String(p.t || '').length * 4.3 + Math.abs(u - x) / L * 3), at = p.at ?? .5; return `<path d="M${n1(x)} ${n1(y)}L${n1(u)} ${n1(v)}" fill="none" stroke="${col(p.c)}" stroke-width="${p.w || 2.6}" stroke-linecap="round" ${p.dash ? 'stroke-dasharray="3 6"' : ''}/>` + (p.t ? text(x + (u - x) * at + (v - y) / L * k, y + (v - y) * at - (u - x) / L * k, p.t, p.tc || p.c) : ''); }),
      pt: (p, name, dx = 0, dy = -14, q = {}) => add([p], () => { const [x, y] = m(p); return (q.dot ? `<circle cx="${n1(x)}" cy="${n1(y)}" r="4" fill="${col(q.c)}"/>` : '') + (name ? text(x + dx, y + dy, name, q.c, 1) : ''); }),
      ang: (v, a, b, p = {}) => add([v], () => { const [x, y] = m(v), A = m(a), C = m(b); let s = Math.atan2(A[1] - y, A[0] - x), e = Math.atan2(C[1] - y, C[0] - x), d = e - s; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; if (p.big) d += d > 0 ? -2 * Math.PI : 2 * Math.PI; const r = p.r || 24, q = t => n1(x + r * Math.cos(t)) + ' ' + n1(y + r * Math.sin(t)), h = s + d / 2, k = r + (p.k ?? (Math.abs(d) < .62 ? 25 : Math.abs(d) < .95 ? 18 : 15)), f = `A${r} ${r} 0 ${Math.abs(d) > Math.PI ? 1 : 0} ${d > 0 ? 1 : 0} ${q(e)}`; return `<path d="M${n1(x)} ${n1(y)}L${q(s)}${f}Z" fill="${col(p.c || 'o')}" opacity=".2"/><path d="M${q(s)}${f}" fill="none" stroke="${col(p.c || 'o')}" stroke-width="2.2"/>` + (p.t ? text(x + k * Math.cos(h), y + k * Math.sin(h), p.t, p.c || 'o') : ''); }),
      right: (v, a, b) => add([v], () => { const [x, y] = m(v), A = m(a), C = m(b), s = 11, u = [(A[0] - x), (A[1] - y)], w = [(C[0] - x), (C[1] - y)], lu = Math.hypot(...u), lw = Math.hypot(...w), p = u.map(q => q / lu * s), q = w.map(t => t / lw * s); return `<path d="M${n1(x + p[0])} ${n1(y + p[1])}l${n1(q[0])} ${n1(q[1])}L${n1(x + q[0])} ${n1(y + q[1])}" fill="none" stroke="var(--muted)" stroke-width="1.8"/>`; }),
      circ: (c, r, p = {}) => add([[c[0] - r, c[1] - r], [c[0] + r, c[1] + r]], () => { const [x, y] = m(c); return `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r * sc)}" fill="${p.f ? col(p.f) : 'none'}" fill-opacity=".1" stroke="${col(p.c)}" stroke-width="${p.w || 2.6}"/>`; }),
      arc: (c, r, a, b, p = {}) => add([0, .25, .5, .75, 1].map(t => { const h = (a + (b - a) * t) * D; return [c[0] + r * Math.cos(h), c[1] + r * Math.sin(h)]; }), () => { const q = h => m([c[0] + r * Math.cos(h * D), c[1] + r * Math.sin(h * D)]).map(n1).join(' '), R = n1(r * sc), h = (a + b) / 2, [tx, ty] = m([c[0] + r * Math.cos(h * D), c[1] + r * Math.sin(h * D)]), k = p.off ?? 16; return `<path d="M${q(a)}A${R} ${R} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 0 : 1} ${q(b)}" fill="none" stroke="${col(p.c)}" stroke-width="${p.w || 4.5}" stroke-linecap="round"/>` + (p.t ? text(tx + k * Math.cos(h * D), ty - k * Math.sin(h * D), p.t, p.c) : ''); }),
      txt: (p, t, q = {}) => add([p], () => { const [x, y] = m(p); return text(x + (q.dx || 0), y + (q.dy || 0), t, q.c, q.big, q.an); }),
      /* 길이가 같다는 표시 */
      tick: (a, b, n = 1, c) => add([], () => { const [x, y] = m(a), [u, v] = m(b), L = Math.hypot(u - x, v - y), d = [(u - x) / L, (v - y) / L]; let s = ''; for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * 5, cx = (x + u) / 2 + d[0] * k, cy = (y + v) / 2 + d[1] * k; s += `<path d="M${n1(cx - d[1] * 6)} ${n1(cy + d[0] * 6)}L${n1(cx + d[1] * 6)} ${n1(cy - d[0] * 6)}" stroke="${col(c)}" stroke-width="2.2" stroke-linecap="round"/>`; } return s; }),
      raw: f => add([], () => f(m, sc)),
      svg(label, W = o.w || 320, H = o.h || 230) {
        const pad = o.pad ?? 34, x0 = Math.min(...B.map(p => p[0])), x1 = Math.max(...B.map(p => p[0])), y0 = Math.min(...B.map(p => p[1])), y1 = Math.max(...B.map(p => p[1]));
        sc = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad) / (y1 - y0 || 1)); const h = Math.round((y1 - y0) * sc + 2 * pad), ox = (W - (x1 - x0) * sc) / 2; m = p => [ox + (p[0] - x0) * sc, h - pad - (p[1] - y0) * sc];
        return `<svg class="fig" viewBox="0 0 ${W} ${h}" role="img" aria-label="${label}">${ops.map(f => f()).join('')}</svg>`;
      },
    };
    return api;
  };
})();
