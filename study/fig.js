/* 공부방 그림 — 모두 코드로 그리는 SVG. 색은 study.css 의 변수(--ink, --cold, --warm …)를 쓴다. */
window.STUDY = window.STUDY || { units: [], add(u) { this.units.push(u); } };
(function () {
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const n = v => Math.round(v * 10) / 10;
  const svg = (w, h, body, label) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const txt = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" class="${o.c || 't'}">${s}</text>`;

  /* 겹치지 않게 흩뿌린 입자. len = 꼬리 길이(빠르기), test = 들어갈 수 있는 자리 */
  function dots(x, y, w, h, count, o = {}) {
    const r = o.r || 4.2, r0 = rng(o.seed || 7), pts = [], pad = r + 4;
    let gap = Math.sqrt((w - 2 * pad) * (h - 2 * pad) / count) * .82;
    for (let tries = 0; pts.length < count && tries < 9000; tries++) {
      if (tries % 500 === 499) gap *= .9;
      const px = x + pad + r0() * (w - 2 * pad), py = y + pad + r0() * (h - 2 * pad);
      if (o.test && !o.test(px, py)) continue;
      if (pts.every(p => Math.hypot(p[0] - px, p[1] - py) > gap)) pts.push([px, py]);
    }
    const col = o.c || 'var(--mid)', len = o.len == null ? 11 : o.len;
    return pts.map(([px, py]) => {
      /* 꼬리가 통 밖으로 나가지 않는 방향을 고른다 */
      let a = r0() * Math.PI * 2;
      for (let k = 0; k < 24; k++, a += .55) { const tx = px - Math.cos(a) * len, ty = py - Math.sin(a) * len; if (tx > x + r && tx < x + w - r && ty > y + r && ty < y + h - r && (!o.test || o.test(tx, ty))) break; }
      const tail = len ? `<line x1="${n(px)}" y1="${n(py)}" x2="${n(px - Math.cos(a) * len)}" y2="${n(py - Math.sin(a) * len)}" stroke="${col}" stroke-width="${n(r * .9)}" stroke-linecap="round" opacity=".28"/>` : '';
      return tail + `<circle cx="${n(px)}" cy="${n(py)}" r="${r}" fill="${col}"/>`;
    }).join('');
  }
  function arrow(x1, y1, x2, y2, c = 'var(--ink)', w = 2.2) {
    const a = Math.atan2(y2 - y1, x2 - x1), s = 6.5;
    const p = d => `${n(x2 - Math.cos(a + d) * s)} ${n(y2 - Math.sin(a + d) * s)}`;
    return `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}M${p(.55)}L${n(x2)} ${n(y2)}L${p(-.55)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const glass = (x, y, w, h, r = 16) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="glass"/>`;

  /* 피스톤이 있는 실린더: h = 기체 높이 */
  function cyl(x, base, w, H, h, count, o = {}) {
    const top = base - h;
    let s = `<path d="M${x} ${base - H}V${base - 14}a14 14 0 0 0 14 14H${x + w - 14}a14 14 0 0 0 14 -14V${base - H}" class="glass"/>`;
    if (o.glow) s = `<rect x="${x + 8}" y="${base + 7}" width="${w - 16}" height="8" rx="4" fill="${o.glow}" opacity=".85"/>` + s;
    s += dots(x + 2, top, w - 4, h - 2, count, o);
    s += `<rect x="${x + 4}" y="${top - 11}" width="${w - 8}" height="11" rx="5.5" fill="var(--ink)"/>`;
    for (let i = 0; i < (o.weights || 0); i++) s += `<rect x="${x + w / 2 - 19}" y="${top - 26 - i * 16}" width="38" height="13" rx="6.5" fill="var(--ink2)"/>`;
    return s;
  }

  const F = STUDY.fig = {
    dots, arrow, svg,
    box: () => svg(320, 210, glass(50, 22, 220, 166, 26) + dots(52, 24, 216, 162, 13, { seed: 11, len: 20, r: 5 }), '상자 안에서 사방으로 움직이는 기체 입자'),

    pressure() {
      const cx = 160, cy = 108, R = 66; let s = `<circle cx="${cx}" cy="${cy}" r="${R}" class="glass"/>`;
      s += dots(cx - R, cy - R, R * 2, R * 2, 14, { seed: 5, len: 13, r: 4.6, test: (x, y) => Math.hypot(x - cx, y - cy) < R - 11 });
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += arrow(cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6), cx + Math.cos(a) * (R + 31), cy + Math.sin(a) * (R + 31), 'var(--warm)'); }
      return svg(320, 216, s, '둥근 풍선 속 입자가 모든 방향으로 같은 크기의 힘으로 벽을 미는 모습');
    },
    density: () => svg(320, 200, glass(18, 18, 132, 132) + dots(20, 20, 128, 128, 6, { seed: 3, r: 4.8 }) + glass(170, 18, 132, 132) + dots(172, 20, 128, 128, 14, { seed: 9, r: 4.8 }) + txt(84, 180, '(가)') + txt(236, 180, '(나)'), '크기가 같은 두 상자. (가)에는 입자가 6개, (나)에는 14개가 들어 있어요'),
    tire() {
      const cx = 160, cy = 106, R = 88, r = 48; let s = `<circle cx="${cx}" cy="${cy}" r="${(R + r) / 2}" fill="none" stroke="var(--ink)" stroke-width="${R - r + 10}"/><circle cx="${cx}" cy="${cy}" r="${(R + r) / 2}" fill="none" stroke="var(--fig-in)" stroke-width="${R - r}"/>`;
      s += dots(cx - R, cy - R, R * 2, R * 2, 24, { seed: 21, len: 9, r: 4, test: (x, y) => { const d = Math.hypot(x - cx, y - cy); return d < R - 8 && d > r + 8; } });
      s += `<circle cx="${cx}" cy="${cy}" r="9" fill="var(--ink)"/>`;
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .3; s += `<line x1="${n(cx + Math.cos(a) * 13)}" y1="${n(cy + Math.sin(a) * 13)}" x2="${n(cx + Math.cos(a) * 38)}" y2="${n(cy + Math.sin(a) * 38)}" stroke="var(--line2)" stroke-width="3" stroke-linecap="round"/>`; }
      return svg(320, 212, s, '공기 입자가 가득 든 자전거 타이어');
    },

    syringe() {
      const one = (y, w, label, press) => {
        const x = 34, H = 48, full = 190;
        return `<rect x="${x - 20}" y="${y + H / 2 - 5}" width="22" height="10" rx="5" fill="var(--ink)"/>` +
          `<rect x="${x}" y="${y}" width="${full}" height="${H}" rx="14" class="glass"/>` +
          dots(x + 2, y + 1, w - 4, H - 2, 12, { seed: 17, r: 4, len: 8 }) +
          `<rect x="${x + w}" y="${y + 4}" width="11" height="${H - 8}" rx="5.5" fill="var(--ink)"/><line x1="${x + w + 11}" y1="${y + H / 2}" x2="${x + w + 64}" y2="${y + H / 2}" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>` +
          (press ? arrow(x + w + 122, y + H / 2, x + w + 78, y + H / 2, 'var(--warm)', 3) : '') + txt(x + 4, y + H + 20, label, { a: 'start' });
      };
      return svg(320, 184, one(12, 158, '1기압 · 60 mL') + one(102, 79, '2기압 · 30 mL', 1), '주사기를 눌러 부피가 절반이 되었지만 입자 수는 12개로 같은 모습');
    },
    chips() {
      const bag = (cx, w, bulge, label, len, sub) => {
        const t = 40, b = 142, l = cx - w / 2, r = cx + w / 2;
        let s = `<path d="M${l} ${t}Q${cx} ${t - 5} ${r} ${t}Q${r + bulge} ${(t + b) / 2} ${r} ${b}Q${cx} ${b + 5} ${l} ${b}Q${l - bulge} ${(t + b) / 2} ${l} ${t}Z" class="glass"/><path d="M${l + 3} ${t + 10}H${r - 3}M${l + 3} ${b - 10}H${r - 3}" stroke="var(--line2)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 6"/>`;
        s += dots(l - bulge * .4, t + 12, w + bulge * .8, b - t - 24, 9, { seed: 31, r: 4.2, len: 9 });
        const y = (t + b) / 2, e = bulge / 2 + 5;
        for (const d of [-26, 0, 26]) { const k = e - Math.abs(d) * .06; s += arrow(l - k - len, y + d, l - k, y + d, 'var(--cold)') + arrow(r + k + len, y + d, r + k, y + d, 'var(--cold)'); }
        return s + txt(cx, 172, label) + txt(cx, 190, sub, { c: 't s' });
      };
      return svg(320, 200, bag(76, 58, 6, '산 아래', 26, '바깥 압력이 커요') + bag(238, 58, 44, '산꼭대기', 12, '바깥 압력이 작아요'), '산꼭대기에서는 바깥 압력이 작아 과자 봉지가 부풀어 있는 모습');
    },
    heat: () => svg(320, 210, cyl(28, 162, 112, 142, 66, 12, { seed: 13, c: 'var(--cold)', len: 7, glow: 'var(--cold)' }) + cyl(180, 162, 112, 142, 110, 12, { seed: 19, c: 'var(--warm)', len: 21, glow: 'var(--warm)' }) + txt(84, 200, '차가울 때') + txt(236, 200, '뜨거울 때'), '데우면 입자가 빨라져 피스톤이 올라간 실린더'),
    pingpong() {
      const c = (cx, dent) => dent ? `<path d="M${cx + 29.6} 68.8A46 46 0 1 1 ${cx - 11.9} 59.6Q${cx + 2} 92 ${cx + 29.6} 68.8Z" class="glass"/>` : `<circle cx="${cx}" cy="104" r="46" class="glass"/>`;
      let s = c(78, 1) + dots(32, 58, 92, 92, 10, { seed: 4, c: 'var(--cold)', len: 6, r: 4.2, test: (x, y) => Math.hypot(x - 78, y - 104) < 37 && !(y < 95 && x > 58) });
      s += arrow(142, 104, 172, 104);
      s += `<path d="M178 122q10 -8 20 0t20 0t20 0t20 0t20 0t20 0V170a16 16 0 0 1 -16 16H194a16 16 0 0 1 -16 -16Z" fill="var(--warm)" opacity=".16"/>`;
      s += c(238, 0) + dots(192, 58, 92, 92, 10, { seed: 8, c: 'var(--warm)', len: 17, r: 4.2, test: (x, y) => Math.hypot(x - 238, y - 104) < 34 });
      s += txt(78, 180, '찌그러진 공') + txt(238, 176, '뜨거운 물');
      return svg(320, 200, s, '찌그러진 탁구공을 뜨거운 물에 넣어 다시 둥글게 펴진 모습');
    },
    three: () => svg(330, 214, cyl(16, 166, 84, 146, 100, 9, { seed: 13, weights: 1, len: 9 }) + cyl(123, 166, 84, 146, 50, 9, { seed: 23, weights: 3, len: 9 }) + cyl(230, 166, 84, 146, 78, 9, { seed: 29, weights: 3, len: 20, c: 'var(--warm)', glow: 'var(--warm)' }) + txt(58, 204, '(가)') + txt(165, 204, '(나)') + txt(272, 204, '(다)'), '(가)는 추 1개, (나)는 추 3개, (다)는 추 3개에 가열한 실린더'),

    /* 축이 있는 그래프 */
    axes(xl, yl, o = {}) {
      const x0 = 52, y0 = 172, x1 = 296, y1 = 22;
      return arrow(x0, y0, x1, y0, 'var(--ink)', 2) + arrow(x0, y0, x0, y1, 'var(--ink)', 2) + txt(x1, y0 + 30, xl, { a: 'end', c: 't s' }) + txt(x0 - 6, y1 - 8, yl, { a: 'start', c: 't s' });
    },
    boyleGraph(mode) {
      const X = p => 52 + p * 52, Y = v => 172 - v * 2.1; let d = '';
      for (let p = .87; p <= 4.45; p += .06) d += (d ? 'L' : 'M') + n(X(p)) + ' ' + n(Y(60 / p));
      let s = '';
      if (!mode) s += `<rect x="52" y="${Y(60)}" width="52" height="${172 - Y(60)}" rx="5" fill="var(--cold)" opacity=".17"/><rect x="52" y="${Y(20)}" width="156" height="${172 - Y(20)}" rx="5" fill="var(--warm)" opacity=".17"/>`;
      s += this.axes('압력(기압)', '부피(mL)');
      s += `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>`;
      const P = mode ? [[1, 60, 'A'], [2, 30, 'B'], [4, 15, 'C']] : [[1, 60], [2, 30], [3, 20], [4, 15]];
      for (const [p, v, l] of P) {
        if (mode) s += `<path d="M52 ${Y(v)}H${X(p)}V172" fill="none" stroke="var(--line2)" stroke-width="1.6" stroke-dasharray="4 5"/>`;
        s += `<circle cx="${X(p)}" cy="${Y(v)}" r="5.5" fill="var(--card)" stroke="var(--ink)" stroke-width="2.6"/>` + (l ? txt(X(p) + 13, Y(v) - 8, l) : '');
        s += txt(X(p), 188, p, { c: 't s' }) + (mode || p === 1 || p === 3 ? txt(45, Y(v) + 4, v, { a: 'end', c: 't s' }) : '');
      }
      return svg(320, 210, s, mode ? '압력과 부피 그래프. A는 1기압 60 mL, B는 2기압 30 mL, C는 4기압 15 mL' : '압력이 커질수록 부피가 완만하게 줄어드는 곡선');
    },
    charlesGraph(mode) {
      const X = t => 52 + t * 2.1, Y = v => 172 - v * 1.45, V = t => 60 * (1 + t / 273);
      let s = this.axes('온도(℃)', '부피(mL)');
      s += `<path d="M${X(0)} ${Y(V(0))}L${X(108)} ${n(Y(V(108)))}" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>`;
      for (const [t, l] of [[0, 'A'], [50, 'B'], [100, 'C']]) {
        if (mode) s += `<path d="M${X(t)} ${n(Y(V(t)))}V172" stroke="var(--line2)" stroke-width="1.6" stroke-dasharray="4 5"/>`;
        s += `<circle cx="${X(t)}" cy="${n(Y(V(t)))}" r="5.5" fill="var(--card)" stroke="${mode ? 'var(--ink)' : t === 0 ? 'var(--warm)' : 'var(--ink)'}" stroke-width="2.6"/>` + txt(X(t), 188, t, { c: 't s' });
        if (mode) s += txt(X(t) + 4, n(Y(V(t))) - 13, l);
      }
      if (!mode) s += txt(X(0) + 14, Y(V(0)) + 24, '0이 아니에요', { a: 'start', c: 't s warm' });
      return svg(320, 210, s, '온도가 높아질수록 부피가 곧게 늘어나는 직선. 0 ℃에서도 부피가 0이 아니에요');
    },
    /* 보기로 쓰는 작은 그래프 */
    mini(kind, xl, yl) {
      const x0 = 26, y0 = 92; let d;
      if (kind === 'inv') { d = ''; for (let i = 0; i <= 24; i++) { const x = 1 + i * .15; d += (i ? 'L' : 'M') + n(x0 + x * 21 - 9) + ' ' + n(y0 - 66 / x); } }
      else d = { down: 'M34 28L118 86', up: 'M26 92L118 30', flat: 'M26 56H118', upc: 'M26 90Q92 84 114 24', upi: 'M26 66L118 28' }[kind];
      return `<svg class="mini" viewBox="0 0 144 116" aria-hidden="true">${arrow(x0, y0, 132, y0, 'var(--muted)', 1.8)}${arrow(x0, y0, x0, 14, 'var(--muted)', 1.8)}<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${txt(132, 110, xl, { a: 'end', c: 't xs' })}${txt(32, 14, yl, { a: 'start', c: 't xs' })}</svg>`;
    },
    /* 표. hot = 강조할 줄 번호(-1 이면 없음) */
    table: (rows, hot) => `<div class="tbl"><table>${rows.map((r, i) => `<tr class="${i === hot ? 'hot' : ''}">${r.map((c, j) => j === 0 ? `<th scope="row">${c}</th>` : `<td${/^[\d.]{3,}$/.test(c) ? ' class="nm"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</table></div>`,
  };
})();
