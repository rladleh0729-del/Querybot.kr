// 장기 엔진 일꾼: jg.wasm(C 엔진 + 궁성 NNUE + 선별 읽기)을 화면과 따로 돌림
// 2026-12-07 여러 코어판: 페이지가 교차 출처 격리(COOP/COEP)면 jgt.wasm + 도우미 일꾼(helper.js)들이
// 공유 기억 하나로 같은 판을 같이 읽음(Lazy SMP — 치환표를 같이 써서 본 일꾼이 더 깊이 봄).
// 격리가 안 되거나 실패하면 예전처럼 jg.wasm(SIMD) → jg0.wasm 한 일꾼.
let E = null, MEM = null, gen = 0;
const helpers = [];
const now = () => performance.now();
const loadWasm = f => fetch(f).then(r => r.arrayBuffer()).then(b => WebAssembly.instantiate(b, { env: { now_ms: now } }));

async function loadMT() {
  if (!self.crossOriginIsolated || typeof SharedArrayBuffer === 'undefined') throw 0;
  const mod = await WebAssembly.compile(await (await fetch('jgt.wasm?v=t21')).arrayBuffer());
  const memory = new WebAssembly.Memory({ initial: 1280, maximum: 1280, shared: true });
  const X = (await WebAssembly.instantiate(mod, { env: { memory, now_ms: now } })).exports;
  X.__wasm_init_tls(X.tlsb(0));
  X.bind(0);
  return { X, memory, mod };
}

const ready = Promise.all([
  loadMT().catch(() => null),
  self.crossOriginIsolated ? fetch('nn.bin?v=n10').then(r => r.arrayBuffer()) : null,
]).then(async ([mt, nn]) => {
  if (mt) {
    E = mt.X; MEM = mt.memory;
  } else {
    const w = await loadWasm('jg.wasm?v=q1').catch(() => loadWasm('jg0.wasm?v=q1'));
    E = w.instance.exports; MEM = E.memory;
    nn = await fetch('nn1.bin?v=n1').then(r => r.arrayBuffer());   // 예비 엔진은 128 크기 · 머리 하나짜리 신경망만 읽음(nn.bin 은 192 · 머리 8개)
  }
  new Float32Array(MEM.buffer, E.nn(), nn.byteLength / 4).set(new Float32Array(nn));
  if (mt) postMessage({ stop: [MEM, E.stopf() >> 2] });   // 화면 쪽이 미리 읽기를 바로 멈출 수 있게 자리를 알려 줌
  if (!mt || typeof Worker === 'undefined') return;
  E.search_nodes(1, 1);   // 정수판 가중치를 도우미 시작 전에 만들어 둠
  E.clear();
  // 도우미 수: 코어 수 - 1 (화면 몫), 최대 3 → 본 일꾼 포함 최대 4개
  const n = Math.max(0, Math.min(3, (navigator.hardwareConcurrency || 2) - 2, E.nt_max() - 1));
  for (let i = 1; i <= n; i++) {
    try {
      const h = new Worker('helper.js?v=t1');
      await new Promise((ok, bad) => {
        h.onmessage = e => (e.data === 'ready' ? ok() : bad());
        h.onerror = bad;
        h.postMessage({ mod: mt.mod, memory: MEM, idx: i });
      });
      helpers.push(h);
    } catch (_) { break; }
  }
});

// 본 일꾼 읽기 + 도우미들에게 같은 판을 알림. 끝나면 C 쪽에서 DONE_GEN=gen 으로 도우미가 멈춤
function search(side, ms, usePrior, board) {
  gen++;
  for (const h of helpers) h.postMessage({ board, side, ms, gen });
  E.search(side, ms, usePrior, gen);
}

onmessage = async (e) => {
  await ready;
  const { id, cmd, board, side, ms } = e.data;
  const B = new Int8Array(MEM.buffer, E.board(), 90);
  B.set(board);
  if (cmd === 'legal') {
    const n = E.legal(side);
    const moves = Array.from(new Int32Array(MEM.buffer, E.moves(), n));
    B.set(board);
    postMessage({ id, moves, check: E.check(side) });
  } else if (cmd === 'search' || cmd === 'ponder') {
    // ponder = 사람 차례에 미리 읽기(결과는 기억표에만 남김). 사람이 두면 화면 쪽이 stopf 자리에 1을 써서 멈춤
    search(side, ms, 0, board);
    postMessage({ id, out: Array.from(new Int32Array(MEM.buffer, E.out(), 5)), nt: helpers.length + 1 });
  } else if (cmd === 'm4search') {
    // m4 직감(pri: [[수, 확률], ...] 높은 순)을 엔진 첫 수 순서·덜 줄이기에 쓰고,
    // 엔진 최선과 졸 0.3개 안으로 비슷하면 직감 1·2순위 수를 둠(PC 앱 think_fast 와 같은 규칙)
    const { pri } = e.data;
    const P = new Int32Array(MEM.buffer, E.prior(), 8100);
    P.fill(0);
    for (const [m, p] of pri) if (m >= 0 && m < 8100) P[m] = 1 + Math.round(p * 1e6);
    search(side, ms, 1, board);
    const out = Array.from(new Int32Array(MEM.buffer, E.out(), 5));
    let pick = 'engine';
    if (out[0] >= 0 && Math.abs(out[1]) < 30000 - 300) {
      for (const [m, p] of pri.slice(0, 2)) {
        if (m === out[0]) { pick = 'same'; break; }
        if (p >= 0.1 && E.probe(m, out[1] - 30, out[2])) { out[0] = m; pick = 'm4'; break; }
      }
    }
    postMessage({ id, out, pick });
  } else if (cmd === 'clear') {
    E.clear();
    E.hist_clear();
    postMessage({ id });
  }
};
