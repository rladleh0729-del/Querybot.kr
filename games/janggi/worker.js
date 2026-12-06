// 장기 엔진 일꾼: jg.wasm(PC fastjang 을 C → WebAssembly 로 옮긴 것)을 화면과 따로 돌림
let E = null;
const imports = { env: { now_ms: () => performance.now() } };
const ready = fetch('jg.wasm')
  .then(r => r.arrayBuffer())
  .then(b => WebAssembly.instantiate(b, imports))
  .then(r => { E = r.instance.exports; });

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
  } else if (cmd === 'search') {
    E.search(side, ms, 0);
    postMessage({ id, out: Array.from(new Int32Array(E.memory.buffer, E.out(), 5)) });
  } else if (cmd === 'clear') {
    E.clear();
    postMessage({ id });
  }
};
