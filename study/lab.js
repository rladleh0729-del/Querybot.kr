/* 입자 실험실 — 피스톤이 있는 실린더 속 기체.
   부피 = 60 mL × (1기압 ÷ 압력) × (절대온도 ÷ 298). 입자 빠르기는 √절대온도에 비례. */
(function () {
  const V0 = 60, T0 = 298, VMAX = 92;
  const css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
  const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };

  class Lab {
    constructor(canvas, o = {}) {
      this.cv = canvas; this.g = canvas.getContext('2d'); this.o = o; this.N = o.n || 38;
      this.P = 1; this.T = 25; this.V = this.target(); this.vShown = this.V; this.mode = 'boyle';
      this.ps = []; this.hits = []; this.rate = 0; this.running = true; this.last = 0; this.dead = false;
      this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas);
      this.resize();
      const loop = t => { if (this.dead) return; this.frame(t); this.raf = requestAnimationFrame(loop); };
      this.raf = requestAnimationFrame(loop);
    }
    destroy() { this.dead = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); }
    target() { return V0 / this.P * (this.T + 273) / T0; }
    set(p, t) { this.P = p; this.T = t; this.V = this.target(); }
    colors() { this.cold = hex(css('--cold')); this.mid = hex(css('--mid')); this.warm = hex(css('--warm')); this.ink = css('--ink'); this.ink2 = css('--ink2'); this.line = css('--line2'); this.card = css('--card'); this.muted = css('--muted'); this.glassIn = css('--fig-in'); }
    tint() { const k = Math.max(-1, Math.min(1, (this.T - 25) / (this.T < 25 ? 75 : 125))), a = this.mid, b = k < 0 ? this.cold : this.warm, m = Math.abs(k); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * m)).join(',')})`; }
    resize() {
      const r = this.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return;
      this.w = r.width; this.h = r.height; this.cv.width = r.width * d; this.cv.height = r.height * d; this.g.setTransform(d, 0, 0, d, 0, 0);
      const mini = this.o.mini, cw = Math.min(this.w * (mini ? .72 : .62), mini ? 260 : 330);
      const oldW = this.cw, oldH = this.gasH();
      this.cw = cw; this.cx = (this.w - cw) / 2 + (mini ? 0 : 8); this.base = this.h - (mini ? 22 : 40); this.ch = this.h - (mini ? 44 : 92);
      const H = this.gasH();
      if (!this.ps.length) for (let i = 0; i < this.N; i++) { const a = Math.random() * 6.283; this.ps.push({ x: 8 + Math.random() * (cw - 16), y: 8 + Math.random() * (H - 16), vx: Math.cos(a), vy: Math.sin(a) }); }
      else if (oldW) for (const p of this.ps) { p.x *= cw / oldW; p.y *= H / (oldH || H); }
      this.colors(); this.draw();
    }
    gasH() { return this.ch ? this.vShown / VMAX * this.ch : 0; }
    frame(t) {
      const dt = Math.min(.034, (t - this.last) / 1000 || 0); this.last = t;
      if (!this.w || !this.cv.isConnected) return;
      if (this.o.auto && this.running) { const s = t / 1000; this.P = 1.75 - Math.cos(s * .7) * .75; this.V = this.target(); }
      /* 피스톤은 멈춰 있어도(일시 정지) 값을 바꾸면 따라 움직인다 */
      const dv = this.V - this.vShown; this.vShown += Math.abs(dv) < .02 ? dv : dv * Math.min(1, dt * 5);
      const H = this.gasH(), W = this.cw, r = this.pr();
      for (const p of this.ps) if (p.y > H - r) p.y = Math.max(r, H - r);
      if (this.running) {
        const sp = (this.o.mini ? 74 : 104) * Math.sqrt((this.T + 273) / T0); let hit = 0;
        for (const p of this.ps) {
          p.x += p.vx * sp * dt; p.y += p.vy * sp * dt;
          if (p.x < r) { p.x = r; p.vx = Math.abs(p.vx); hit += this.mark(0, p.y, 0); } else if (p.x > W - r) { p.x = W - r; p.vx = -Math.abs(p.vx); hit += this.mark(W, p.y, 1); }
          if (p.y < r) { p.y = r; p.vy = Math.abs(p.vy); hit += this.mark(p.x, 0, 2); } else if (p.y > H - r) { p.y = H - r; p.vy = -Math.abs(p.vy); hit += this.mark(p.x, H, 3); }
          /* 둥근 아래 모서리 */
          if (p.y < 22 && (p.x < 22 || p.x > W - 22)) { const qx = p.x < 22 ? 22 : W - 22, ox = p.x - qx, oy = p.y - 22, d = Math.hypot(ox, oy); if (d > 22 - r) { const nx = ox / d, ny = oy / d, k = p.vx * nx + p.vy * ny; p.x = qx + nx * (22 - r); p.y = 22 + ny * (22 - r); if (k > 0) { p.vx -= 2 * k * nx; p.vy -= 2 * k * ny; } } }
          /* 아주 조금씩 방향을 틀어 한 줄로 오가지 않게 */
          const a = Math.atan2(p.vy, p.vx) + (Math.random() - .5) * .02; p.vx = Math.cos(a); p.vy = Math.sin(a);
        }
        /* 벽 길이 1칸당, 1초 동안 부딪힌 횟수를 부드럽게 평균 낸 값 */
        const now = dt ? hit / dt / (2 * (W + H)) : this.rate; this.rate += (now - this.rate) * Math.min(1, dt / 1.6);
      }
      for (const h of this.hits) h.a -= dt * 2.6; this.hits = this.hits.filter(h => h.a > 0);
      this.draw();
      if (this.o.onframe) this.o.onframe(this);
    }
    pr() { return this.o.mini ? 4.4 : 5.4; }
    mark(x, y, s) { if (this.hits.length < 70) this.hits.push({ x, y, s, a: 1 }); return 1; }
    draw() {
      const g = this.g, W = this.cw, H = this.gasH(), x = this.cx, b = this.base, top = b - H, r = this.pr(), mini = this.o.mini; if (!W) return;
      g.clearRect(0, 0, this.w, this.h);
      const R = 22, col = this.tint();
      /* 받침(불·얼음) */
      if (!mini) { g.globalAlpha = this.mode === 'charles' ? .9 : .25; g.fillStyle = col; this.rr(x + 14, b + 12, W - 28, 11, 5.5); g.fill(); g.globalAlpha = 1; }
      /* 기체가 있는 곳 */
      g.fillStyle = this.glassIn; g.beginPath(); g.moveTo(x, top); g.lineTo(x + W, top); g.lineTo(x + W, b - R); g.arcTo(x + W, b, x + W - R, b, R); g.lineTo(x + R, b); g.arcTo(x, b, x, b - R, R); g.closePath(); g.fill();
      /* 충돌 자국 */
      g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = 3.4;
      for (const h of this.hits) { g.globalAlpha = h.a * .8; g.beginPath(); const hx = x + h.x, hy = b - Math.min(h.y, H); if (h.s < 2) { g.moveTo(hx, Math.max(top, hy - 8)); g.lineTo(hx, Math.min(b - 8, hy + 8)); } else { g.moveTo(Math.max(x + 8, hx - 8), hy); g.lineTo(Math.min(x + W - 8, hx + 8), hy); } g.stroke(); }
      g.globalAlpha = 1;
      /* 입자 */
      const len = (mini ? 9 : 13) * ((this.T + 273) / T0) ** 1.6; g.lineWidth = r * 1.7; g.strokeStyle = col; g.globalAlpha = .24;
      for (const p of this.ps) { g.beginPath(); g.moveTo(x + p.x, b - p.y); const ex = Math.max(r, Math.min(W - r, p.x - p.vx * len)), ey = Math.max(r, Math.min(H - r, p.y - p.vy * len)); g.lineTo(x + ex, b - ey); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = col;
      for (const p of this.ps) { g.beginPath(); g.arc(x + p.x, b - p.y, r, 0, 6.284); g.fill(); }
      /* 유리통 */
      g.strokeStyle = this.ink; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, b - this.ch); g.lineTo(x, b - R); g.arcTo(x, b, x + R, b, R); g.lineTo(x + W - R, b); g.arcTo(x + W, b, x + W, b - R, R); g.lineTo(x + W, b - this.ch); g.stroke();
      /* 눈금 */
      if (!mini) { g.font = '600 12px Pretendard Variable, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; for (let v = 20; v <= 80; v += 20) { const y = b - v / VMAX * this.ch; g.strokeStyle = this.line; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x - 14, y); g.stroke(); g.fillStyle = this.muted; g.fillText(v, x - 19, y); } }
      /* 피스톤과 추 */
      g.fillStyle = this.ink; this.rr(x + 4, top - 13, W - 8, 13, 6.5); g.fill();
      const wn = Math.round((this.P - 1) * 2), ww = Math.min(92, W * .32), wh = mini ? 11 : 14;
      g.fillStyle = this.ink2; for (let i = 0; i < wn; i++) { this.rr(x + W / 2 - ww / 2, top - 13 - (i + 1) * (wh + 3), ww, wh, wh / 2); g.fill(); }
    }
    rr(x, y, w, h, r) { const g = this.g; g.beginPath(); g.roundRect(x, y, w, h, r); }
  }
  STUDY.Lab = Lab;
})();
