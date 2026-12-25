// 실제 비율 3D 사람 (Quaternius Universal Base Characters + Universal Animation Library, 둘 다 CC0)
// 기본 몸은 근육질 · 속옷 차림이라, 불러올 때 한 번:
//  1) 팔 · 다리 · 몸통 · 목을 뼈 축 쪽으로 당겨 보통 체형으로 줄이고
//  2) 셔츠 · 바지 · 신발 자리의 삼각형을 떼어 내 근육 굴곡을 매끈하게 펴고 바깥으로 부풀린 "옷 껍데기"를 만든다
//     (옷 밑의 살은 지워서 옷을 뚫고 나오지 않게)
import * as THREE from '../three.module.min.js';
import { GLTFLoader } from './GLTFLoader.js';

const loader = new GLTFLoader();
const load = u => new Promise((res, rej) => loader.load(u, res, undefined, rej));
const cache = {};
const once = u => (cache[u] ||= load(u));
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// 기본 자세(T자, 미터 단위) 기준 체형 줄이기
function slim(x, y, z, out) {
  const ax = Math.abs(x), sx = x < 0 ? -1 : 1;
  const arm = ss(0.17, 0.27, ax) * (y > 1.25 ? 1 : 0) * (1 - ss(0.62, 0.70, ax));
  const leg = 1 - ss(0.86, 0.99, y);
  const torso = (1 - ss(0.22, 0.30, ax)) * (1 - leg) * (1 - ss(1.50, 1.58, y));
  const neck = ss(1.48, 1.54, y) * (1 - ss(1.62, 1.68, y)) * (1 - arm);
  let qx = x, qy = y, qz = z;
  // 팔: 팔 축(y 1.455, z -0.07) 쪽으로
  { const k = 0.72; const ny = 1.455 + (qy - 1.455) * k, nz = -0.07 + (qz + 0.07) * k; qy += (ny - qy) * arm; qz += (nz - qz) * arm; }
  // 다리: 각 다리 축 쪽으로
  { const k = 0.8, cx = sx * 0.105, cz = -0.035; const nx = cx + (qx - cx) * k, nz = cz + (qz - cz) * k; qx += (nx - qx) * leg; qz += (nz - qz) * leg; }
  // 몸통: 어깨 폭 · 가슴 두께
  qx += (qx * 0.88 - qx) * torso; qz += (qz * 0.8 - qz) * torso;
  // 목
  { const k = 0.76; const nx = qx * k, nz = -0.03 + (qz + 0.03) * k; qx += (nx - qx) * neck; qz += (nz - qz) * neck; }
  out[0] = qx; out[1] = qy; out[2] = qz;
}
// 어느 옷 자리인지 (원래 기본 자세 좌표로, 비트로: 1 셔츠 · 2 바지 · 4 신발). 셔츠는 바지 위를, 바지는 신발 위를 조금 덮는다
function region(x, y) {
  const ax = Math.abs(x); let m = 0;
  if (y < 0.13) m |= 4;
  if (y > 0.09 && y < 0.985 && ax < 0.27) m |= 2;
  if ((ax < 0.235 && y > 0.935 && y < 1.53) || (ax >= 0.17 && ax < 0.43 && y > 1.32)) m |= 1;
  return m;
}
const CLOTH = { 1: { it: 16, off: 0.03 }, 2: { it: 12, off: 0.016 }, 4: { it: 18, off: 0.022 } };
const PREP = new WeakMap();
function prepare(geo) {
  if (PREP.has(geo)) return PREP.get(geo);
  const P = geo.attributes.position, n = P.count, idx = geo.index.array;
  // 1) 위치 줄이기
  const S = new Float32Array(n * 3), t = [0, 0, 0];
  for (let i = 0; i < n; i++) { slim(P.getX(i), P.getY(i), P.getZ(i), t); S[i * 3] = t[0]; S[i * 3 + 1] = t[1]; S[i * 3 + 2] = t[2]; }
  // 2) 같은 자리 점 묶기(UV 이음매 때문에 쪼개진 점)
  const key = new Map(), wid = new Int32Array(n); let W = 0;
  for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * 1e4) + ',' + Math.round(P.getY(i) * 1e4) + ',' + Math.round(P.getZ(i) * 1e4);
    let w = key.get(k); if (w === undefined) { w = W++; key.set(k, w); } wid[i] = w; }
  const reg = new Uint8Array(n); for (let i = 0; i < n; i++) reg[i] = region(P.getX(i), P.getY(i));
  const triReg = new Uint8Array(idx.length / 3);
  const usedByOther = { 1: new Uint8Array(W), 2: new Uint8Array(W), 4: new Uint8Array(W) };
  for (let f = 0; f < triReg.length; f++) {
    const a = idx[f * 3], b = idx[f * 3 + 1], c = idx[f * 3 + 2];
    const r = reg[a] & reg[b] & reg[c]; triReg[f] = r;
    for (const r2 of [1, 2, 4]) if (!(r & r2)) { usedByOther[r2][wid[a]] = 1; usedByOther[r2][wid[b]] = 1; usedByOther[r2][wid[c]] = 1; }
  }
  const bodyIdx = [];
  for (let f = 0; f < triReg.length; f++) if (!triReg[f]) bodyIdx.push(idx[f * 3], idx[f * 3 + 1], idx[f * 3 + 2]);
  const body = geo.clone(); body.setAttribute('position', new THREE.BufferAttribute(S, 3)); body.setIndex(bodyIdx);
  body.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2);
  // 3) 옷 껍데기
  const WP = new Float32Array(W * 3); for (let i = 0; i < n; i++) { const w = wid[i]; WP[w * 3] = S[i * 3]; WP[w * 3 + 1] = S[i * 3 + 1]; WP[w * 3 + 2] = S[i * 3 + 2]; }
  const cloth = {};
  for (const r of [1, 2, 4]) {
    const tris = []; for (let f = 0; f < triReg.length; f++) if (triReg[f] & r) tris.push(f);
    if (!tris.length) continue;
    const nb = new Map(); const add = (a, b) => { let s = nb.get(a); if (!s) nb.set(a, s = new Set()); s.add(b); };
    for (const f of tris) { const a = wid[idx[f * 3]], b = wid[idx[f * 3 + 1]], c = wid[idx[f * 3 + 2]]; add(a, b); add(a, c); add(b, a); add(b, c); add(c, a); add(c, b); }
    const ws = [...nb.keys()], pin = usedByOther[r];
    const Q = new Float32Array(WP), tmp = new Float32Array(W * 3);
    // 근육 굴곡 펴기: 줄어들지 않는 매끈하게 하기(타우빈), 가장자리는 고정
    for (let it = 0; it < CLOTH[r].it * 2; it++) {
      const lam = it % 2 ? -0.53 : 0.5;
      for (const w of ws) { if (pin[w]) continue; let sx = 0, sy = 0, sz = 0; const s = nb.get(w);
        for (const v of s) { sx += Q[v * 3]; sy += Q[v * 3 + 1]; sz += Q[v * 3 + 2]; }
        const m = s.size; tmp[w * 3] = Q[w * 3] + lam * (sx / m - Q[w * 3]); tmp[w * 3 + 1] = Q[w * 3 + 1] + lam * (sy / m - Q[w * 3 + 1]); tmp[w * 3 + 2] = Q[w * 3 + 2] + lam * (sz / m - Q[w * 3 + 2]); }
      for (const w of ws) if (!pin[w]) { Q[w * 3] = tmp[w * 3]; Q[w * 3 + 1] = tmp[w * 3 + 1]; Q[w * 3 + 2] = tmp[w * 3 + 2]; }
    }
    // 밑단 · 소매 끝을 반듯하게: 가장자리 점을 한 높이(한 길이)에 맞춤
    for (const w of ws) { if (!pin[w]) continue; const x = WP[w * 3], y = WP[w * 3 + 1];
      if (r === 1) { if (y < 1.1) Q[w * 3 + 1] = 0.938; else if (Math.abs(x) > 0.33) Q[w * 3] = Math.sign(x) * 0.428; }
      else if (r === 2) { if (y < 0.3) Q[w * 3 + 1] = 0.095; }
      else if (r === 4) { Q[w * 3 + 1] = Math.min(Q[w * 3 + 1], 0.128); } }
    // 묶은 점 기준 법선
    const NW = new Float32Array(W * 3);
    const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();
    for (const f of tris) { const a = wid[idx[f * 3]], b = wid[idx[f * 3 + 1]], c = wid[idx[f * 3 + 2]];
      va.fromArray(Q, a * 3); vb.fromArray(Q, b * 3).sub(va); vc.fromArray(Q, c * 3).sub(va); vb.cross(vc);
      for (const w of [a, b, c]) { NW[w * 3] += vb.x; NW[w * 3 + 1] += vb.y; NW[w * 3 + 2] += vb.z; } }
    for (const w of ws) { const l = Math.hypot(NW[w * 3], NW[w * 3 + 1], NW[w * 3 + 2]) || 1; NW[w * 3] /= l; NW[w * 3 + 1] /= l; NW[w * 3 + 2] /= l;
      const o = CLOTH[r].off; Q[w * 3] += NW[w * 3] * o; Q[w * 3 + 1] += NW[w * 3 + 1] * o; Q[w * 3 + 2] += NW[w * 3 + 2] * o; }
    // 원래 점(스킨 가중치 · UV) 그대로 옮겨 담기
    const map = new Map(), ci = [], pos = [], nor = [], si = [], sw = [];
    const SI = geo.attributes.skinIndex, SW = geo.attributes.skinWeight;
    for (const f of tris) for (let k = 0; k < 3; k++) { const i = idx[f * 3 + k]; let j = map.get(i);
      if (j === undefined) { j = map.size; map.set(i, j); const w = wid[i];
        pos.push(Q[w * 3], Q[w * 3 + 1], Q[w * 3 + 2]); nor.push(NW[w * 3], NW[w * 3 + 1], NW[w * 3 + 2]);
        si.push(SI.getX(i), SI.getY(i), SI.getZ(i), SI.getW(i)); sw.push(SW.getX(i), SW.getY(i), SW.getZ(i), SW.getW(i)); }
      ci.push(j); }
    const cg = new THREE.BufferGeometry();
    cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    cg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); cg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    cg.setIndex(ci); cg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2);
    cloth[r] = cg;
  }
  const out = { body, cloth }; PREP.set(geo, out); return out;
}

// 천 느낌: 아주 옅은 결 무늬
function fabric(color, rough) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;')
      .replace('#include <map_fragment>', '#include <map_fragment>\n{ float g = sin(vOP.y * 900.0) * sin(vOP.x * 900.0 + vOP.z * 900.0); diffuseColor.rgb *= 0.96 + 0.04 * g; }');
  };
  m.customProgramCacheKey = () => 'fabric';
  return m;
}

export async function makeChar(base, opt = {}) {
  const body = opt.body || 'Superhero_Male_FullBody', hair = opt.hair === undefined ? 'Hair_SimpleParted' : opt.hair;
  const U = opt.urls || {};   // 올린 자산 주소가 있으면 그쪽, 없으면 같은 폴더
  const [g, h, a] = await Promise.all([once(U.body || base + body + '.glb'), hair ? once(U.hair || base + hair + '.glb') : null, once(U.anims || base + 'anims.glb')]);
  const { clone } = await import('./SkeletonUtils.js');
  const root = clone(g.scene);
  const bones = {}; let bodyMesh = null;
  root.traverse(o => {
    if (o.isBone) bones[o.name] = o;
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      o.material = o.material.clone();
      if (/Superhero/i.test(o.material.name)) bodyMesh = o; }
  });
  const mats = {};
  if (bodyMesh) {
    const pr = prepare(bodyMesh.geometry);
    bodyMesh.geometry = pr.body;
    if (bodyMesh.material.normalScale) bodyMesh.material.normalScale.set(0.25, 0.25);   // 드러난 팔 · 목의 근육 굴곡도 흐리게
    const spec = { 1: ['shirt', 0x2d4f7c, 0.9], 2: ['pants', 0x23252b, 0.85], 4: ['shoe', 0x1a1a1c, 0.55] };
    for (const r in pr.cloth) {
      const [nm, col, ro] = spec[r]; const m = fabric(col, ro); mats[nm] = m;
      const sm = new THREE.SkinnedMesh(pr.cloth[r], m); sm.castShadow = true; sm.receiveShadow = true; sm.frustumCulled = false;
      bodyMesh.parent.add(sm); sm.bind(bodyMesh.skeleton, bodyMesh.bindMatrix);
    }
  }
  let hairMat = null;
  if (h) {
    const hr = clone(h.scene), list = [];
    hr.traverse(o => { if (o.isSkinnedMesh) list.push(o); });
    for (const m of list) {
      const sk = m.skeleton;
      const nb = sk.bones.map(b => bones[b.name] || b);
      m.removeFromParent(); (bodyMesh ? bodyMesh.parent : root).add(m);
      m.bind(new THREE.Skeleton(nb, sk.boneInverses), m.bindMatrix);
      m.castShadow = true; m.frustumCulled = false; m.material = m.material.clone(); hairMat = m.material;
    }
  }
  const mixer = new THREE.AnimationMixer(root), act = {};
  for (const c of a.animations) {
    // 몸 자체를 옮기는 트랙(Armature·root 위치)은 빼서 제자리에서 움직이게
    const cl = c.clone(); cl.tracks = cl.tracks.filter(t => !/^(Armature|root)\.(position|scale)/.test(t.name));
    act[c.name] = mixer.clipAction(cl);
  }
  return {
    root, mixer, act, cur: '',
    colors(shirt, pants, hairC, shoe) {
      if (shirt && mats.shirt) mats.shirt.color.copy(shirt);
      if (pants && mats.pants) mats.pants.color.copy(pants);
      if (shoe && mats.shoe) mats.shoe.color.copy(shoe);
      if (hairMat && hairC) hairMat.color.copy(hairC).multiplyScalar(2.2);
    },
    play(n, fade = 0.2) {
      const ac = act[n]; if (!ac || this.cur === n) return ac;
      const old = act[this.cur];
      ac.reset(); ac.enabled = true; ac.setEffectiveWeight(1); ac.play();
      if (old && fade > 0) old.crossFadeTo(ac, fade, false); else if (old) old.stop();
      this.cur = n; return ac;
    }
  };
}
