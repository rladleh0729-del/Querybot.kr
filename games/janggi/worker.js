// 장기 엔진 일꾼: jg.wasm(C 엔진 + 궁성 NNUE + 선별 읽기)을 화면과 따로 돌림
let E = null;
const imports = { env: { now_ms: () => performance.now() } };
// jg.wasm = SIMD 판(약 3배 빠름). SIMD 를 모르는 옛 브라우저는 jg0.wasm 으로
const loadWasm = f => fetch(f).then(r => r.arrayBuffer()).then(b => WebAssembly.instantiate(b, imports));
const ready = Promise.all([
  loadWasm('jg.wasm?v=q1').catch(() => loadWasm('jg0.wasm?v=q1')),
  fetch('nn.bin').then(r => r.arrayBuffer()),
]).then(([w, nn]) => {
  E = w.instance.exports;
  new Float32Array(E.memory.buffer, E.nn(), nn.byteLength / 4).set(new Float32Array(nn));
});

onmessage = async (e) => {
  await ready;
  const { id, cmd, board, side, ms } = e.data;
  const B = new Int8Array(E.memory.buffer, E.board(), 90);
  B.set(board);
  if (cmd === 'legal') {
    const n = E.legal(side);
    const moves = Array.from(new Int32Array(E.memory.buffer, E.moves(), n));
    B.set(board);
    postMessage({ id, moves, check: E.check(side) });
  } else if (cmd === 'search' || cmd === 'ponder') {
    // ponder = 사람 차례에 짧게 미리 읽기(결과는 기억표에만 남김)
    E.search(side, ms, 0);
    postMessage({ id, out: Array.from(new Int32Array(E.memory.buffer, E.out(), 5)) });
  } else if (cmd === 'clear') {
    E.clear();
    E.hist_clear();
    postMessage({ id });
  }
};
