// 장기 엔진 도우미 일꾼(2026-12-07): worker.js 가 띄움. 본 일꾼과 같은 공유 기억·같은 jgt.wasm 으로
// 같은 판을 읽어 치환표를 채워 줌. 본 일꾼이 끝나면(DONE_GEN) 알아서 멈춤.
let E = null, MEM = null;
onmessage = async (e) => {
  const d = e.data;
  if (d.mod) {
    MEM = d.memory;
    E = (await WebAssembly.instantiate(d.mod, { env: { memory: MEM, now_ms: () => performance.now() } })).exports;
    E.__wasm_init_tls(E.tlsb(d.idx));
    E.__stack_pointer.value = E.stk(d.idx);
    E.bind(d.idx);
    postMessage('ready');
    return;
  }
  if (!E) return;
  new Int8Array(MEM.buffer, E.board(), 90).set(d.board);
  E.hsearch(d.side, d.ms, d.gen);
};
