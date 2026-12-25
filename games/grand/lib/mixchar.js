// 옷 입은 3D 사람 (Adobe Mixamo 캐릭터 · 동작, 파일 하나에 동작까지 합쳐 둠)
import * as THREE from '../three.module.min.js';
import { GLTFLoader } from './GLTFLoader.js';

const loader = new GLTFLoader();
const cache = {};
const once = u => (cache[u] ||= new Promise((res, rej) => loader.load(u, res, undefined, rej)));

export const BONE = {   // 게임에서 쓰는 이름 → Mixamo 뼈 이름(':' 는 불러올 때 빠짐)
  Head: 'mixamorigHead', neck_01: 'mixamorigNeck', pelvis: 'mixamorigHips',
  upperarm_l: 'mixamorigLeftArm', upperarm_r: 'mixamorigRightArm', lowerarm_l: 'mixamorigLeftForeArm', lowerarm_r: 'mixamorigRightForeArm',
  hand_l: 'mixamorigLeftHand', hand_r: 'mixamorigRightHand', thigh_l: 'mixamorigLeftUpLeg', thigh_r: 'mixamorigRightUpLeg',
  calf_l: 'mixamorigLeftLeg', calf_r: 'mixamorigRightLeg', foot_l: 'mixamorigLeftFoot', foot_r: 'mixamorigRightFoot'
};

export async function makeChar(url, opt = {}) {
  const g = await once(url);
  const { clone } = await import('./SkeletonUtils.js');
  const inner = clone(g.scene);
  const mats = {}, bones = {};
  inner.traverse(o => {
    if (o.isBone) bones[o.name] = o;
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      const m = o.material = o.material.clone();
      m.metalness = 0; m.metalnessMap = null; m.roughness = Math.max(m.roughness ?? 0.8, 0.6);   // 금속 성분 없애기(밤 장면에서 까맣게 보이는 것 방지)
      if (m.map) { m.emissiveMap = m.map; m.emissive = new THREE.Color(0.16, 0.15, 0.15); }   // 게임 속 다른 사람처럼 은은한 자체 밝기
      mats[o.material.name] = o.material;
    }
  });
  // 키를 1.8m 쯤으로 맞추고 발을 바닥에
  inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner), h = box.max.y - box.min.y;
  const k = (opt.height || 1.8) / Math.max(0.1, h);
  inner.scale.multiplyScalar(k); inner.position.y -= box.min.y * k;
  const root = new THREE.Group(); root.add(inner);
  const mixer = new THREE.AnimationMixer(inner), act = {};
  for (const c of g.animations) {
    const cl = c.clone();
    // 엉덩이가 앞뒤 · 옆으로 흘러가는 움직임은 빼고 위아래만 남김(몸이 제자리에서 움직이게)
    for (const t of cl.tracks) if (/Hips\.position$/.test(t.name)) {
      const v = t.values, x0 = v[0], z0 = v[2];
      for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; }
    }
    act[c.name] = mixer.clipAction(cl);
  }
  const base = {};
  for (const n in mats) base[n] = mats[n].color.clone();
  return {
    root, mixer, act, bones, cur: '',
    colors(shirt, pants) {   // 옷 가게 색을 원래 옷 무늬 위에 물들임
      const tint = (n, c) => { const m = mats[n]; if (!m || !c) return; m.color.copy(c).multiplyScalar(n === 'Topmat' ? 2.6 : 2.0); };   // 원래 옷감이 어두운 회색이라 밝게 곱함
      tint('Topmat', shirt); tint('Bottommat', pants);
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
