// 그랜드 시티 · 구역 생성 일꾼 (Web Worker)
// index.html 의 생성 코드를 그대로 뽑아 만든 파일입니다 (tools/build_worker.cjs). 직접 고치지 말고 index.html 을 고친 뒤 다시 만드세요.
import * as THREE from './three.module.min.js';
let CUR=null;const LAYERS={};const location={hash:''};
// ---- 화면 쪽과 다른 부분: 만든 것을 기록만 한다 ----
function addStatic(b){if(CUR.lod)return b;b.static=true;b.invM=0;b.invI=0;CUR.statics.push(b);return b;}
function addLamp(x,z,a){if(CUR.lod)return;CUR.lamps.push([x,z,a]);}
function addProp(kind,x,z){if(CUR.lod)return null;CUR.props.push([kind,x,z,rand(0,6)]);return null;}   // 화면 쪽 addProp 과 같은 만큼 난수를 쓴다
function addPickup(pk){if(CUR.lod)return;CUR.pickups.push(pk);}
function addLake(x,y,z,R){CUR.extra.push({t:'lake',x,y,z,R});}
function addFountain(pos,uv,ph){CUR.extra.push({t:'fountain',pos:Float32Array.from(pos),uv:Float32Array.from(uv),ph:Float32Array.from(ph)});}
function shopDone(S,M){CUR.shopsOut.push([S,M]);return true;}
function LB(name,x=0,z=0){
  if(CUR.lod){if(name==='stat'&&CUR.statTo)name=CUR.statTo;else if(name!=='lod')return lodProxy[name]||SINK;}
  let mb=CUR.mbs[name];if(!mb){mb=CUR.mbs[name]=new MB();if(LAYERS[name]&&LAYERS[name].extra)mb.e=[];}return mb;}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const C=h=>new THREE.Color(h);
let seed=20261214;
const srand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const srange=(a,b)=>a+srand()*(b-a);
const ROAD=12, BLOCK=58, PITCH=70, NB=143, WORLD=NB*PITCH+ROAD, HALF=WORLD/2;
const rc=i=>-HALF+ROAD/2+i*PITCH;
const OI0=67;
const OLD=i=>i+OI0;
const RJ0=76,RJ1=78,NJ0=79;
const BR_NAMES=['신행주대교','행주대교','방화대교','가양대교','월드컵대교','성산대교','양화대교','당산철교','서강대교','마포대교','원효대교','한강철교','동작대교','한남대교','동호대교','성수대교','영동대교','청담대교','잠실대교','잠실철교','천호대교','광진교','구리암사대교','강동대교','미사대교','팔당대교','김포대교','일산대교'];
const BRIDGES=(()=>{const out=[],cols=[];for(let i=62;i>=4;i-=6)cols.unshift(i);cols.push(68,71,74);for(let i=80;i<=NB-4;i+=6)cols.push(i);
  const styles=['girder','truss','arch','girder','cable','truss','girder','arch'];let n=0;
  for(const i of cols){if(i===68)out.push({i,name:'한강대교',style:'arch'});else if(i===71)out.push({i,name:'반포대교',style:'fountain'});else if(i===74)out.push({i,name:'올림픽대교',style:'cable'});
    else{out.push({i,name:BR_NAMES[n%BR_NAMES.length],style:styles[n%styles.length]});n++;}}
  return out;})();
const BRIDGE_I=BRIDGES.map(b=>b.i),BRIDGE_SET=new Map(BRIDGES.map(b=>[b.i,b]));
const WATER_Y=-3,BED_Y=-8;
const OE=rc(OLD(9))+ROAD/2+3;
const OC=-(rc(OI0)-ROAD/2);
const RB0=rc(RJ0)+ROAD/2,RB1=rc(RJ1+1)-ROAD/2;
const RZ0=OE+1,RZ1=RB1-10;
const XW=rc(NB)+ROAD/2+6;
const BRW=ROAD/2+2.6;
const RCLS=[{k:0,cls:0,hw:3.5,n:1,w:3.2,med:0.1,bus:false,xw:null,stop:[0.5,0.85]},
  {k:1,cls:1,hw:6,n:2,w:2.8,med:0.2,bus:false,xw:[0.4,2.6],stop:[2.8,3.1]},
  {k:2,cls:2,hw:11,n:3,w:3.2,med:1.0,bus:true,xw:[0.6,4.6],stop:[5.4,5.9]},
  {k:3,cls:2,hw:13.2,n:4,w:3.0,med:0.9,bus:true,xw:[0.6,4.6],stop:[5.4,5.9]}];
const LK=(()=>{const X=new Uint8Array(NB+1).fill(1),Z=new Uint8Array(NB+1).fill(1);
  for(let i=1;i<NB;i++){if(i>=OI0&&i<=OI0+9)continue;
    if(BRIDGE_SET.has(i))X[i]=(i===80||i===86)?3:2;
    if(i%7===0&&!(i>=RJ0&&i<=NJ0))Z[i]=i===84?3:2;}
  return {X,Z};})();
function lineKind(ax,idx){if(idx<0||idx>NB)return 1;return (ax==='x'?LK.X:LK.Z)[idx];}
function lineHW(ax,idx){return RCLS[lineKind(ax,idx)].hw;}
const REALZ={I0:24,I1:138,J0:84,J1:138};
const REAL_X0=rc(REALZ.I0),REAL_X1=rc(REALZ.I1),REAL_Z0=rc(REALZ.J0),REAL_Z1=rc(REALZ.J1);
const REAL_IN=[REAL_X0+lineHW('x',REALZ.I0),REAL_Z0+lineHW('z',REALZ.J0),REAL_X1-lineHW('x',REALZ.I1),REAL_Z1-lineHW('z',REALZ.J1)];
const realIJ=(i,j)=>i>=REALZ.I0&&i<REALZ.I1&&j>=REALZ.J0&&j<REALZ.J1;
const inRealZ=(x,z)=>x>REAL_IN[0]&&x<REAL_IN[2]&&z>REAL_IN[1]&&z<REAL_IN[3];
const ALLEY_T=new Set(['villa','park']);
const SEGK=new Uint8Array((NB+2)*(NB+2)*2).fill(255);
function segKind(i,j,di,dj){
  if(di<0){i--;di=1;}else if(dj<0){j--;dj=1;}
  if(i<0||j<0||i>NB||j>NB)return 1;
  const v=dj!==0,key=(i*(NB+2)+j)*2+(v?1:0);let r=SEGK[key];if(r!==255)return r;
  const idx=v?i:j;r=v?LK.X[i]:LK.Z[j];
  if(r===1&&idx>0&&idx<NB&&!(idx>=OI0&&idx<=OI0+9)){const a=v?getBlock0(i-1,j):getBlock0(i,j-1),b=getBlock0(i,j);
    if(a&&b&&ALLEY_T.has(a.type)&&ALLEY_T.has(b.type)&&(a.type==='villa'||b.type==='villa'))r=0;}
  SEGK[key]=r;return r;}
function segClass(i,j,di,dj){return RCLS[segKind(i,j,di,dj)].cls;}
function roadHW(i,j,di,dj){return RCLS[segKind(i,j,di,dj)].hw;}
function laneSpec(i,j,di,dj){return RCLS[segKind(i,j,di,dj)];}
function laneOff(spec,k){return spec.med+(k+0.5)*spec.w;}
function brHW(i){return RCLS[LK.X[i]].hw;}
function brW(i){return RCLS[LK.X[i]].hw+2.6;}
const NEXT=new Float32Array((NB+1)*(NB+1)*2).fill(-1);
function nodeExt(i,j){const k=(i*(NB+1)+j)*2;
  if(NEXT[k]<0){const up=roadSeg(i,j,0,-1),dn=roadSeg(i,j,0,1),lf=roadSeg(i,j,-1,0),rt=roadSeg(i,j,1,0);
    NEXT[k]=Math.max(up?roadHW(i,j,0,-1):0,dn?roadHW(i,j,0,1):0);NEXT[k+1]=Math.max(lf?roadHW(i,j,-1,0):0,rt?roadHW(i,j,1,0):0);}
  return k;}
function nodeHX(i,j){if(i<0||j<0||i>NB||j>NB)return 0;return NEXT[nodeExt(i,j)];}
function nodeHZ(i,j){if(i<0||j<0||i>NB||j>NB)return 0;return NEXT[nodeExt(i,j)+1];}
function nodeInter(i,j){return nodeHX(i,j)>0&&nodeHZ(i,j)>0;}
function crossClass(i,j,dx,dz){let c=-1;for(const s of [1,-1]){const ex=dz?s:0,ez=dx?s:0;if(roadSeg(i,j,ex,ez))c=Math.max(c,segClass(i,j,ex,ez));}return c;}
const RATL=(()=>{const PAD=0.3;let x=0;const col=w=>{x+=PAD;const c=x;x+=w;return c;};
  const M=[col(3.5),col(6),col(11),col(13.2)],A0=col(3.5),A1=col(6),A2=col(13.2);x+=PAD;
  return {W:x,PAD,M,MW:[3.5,6,11,13.2],P:[20,20,40,40],A0,A1,A2,AW:[3.5,6,13.2],LA:[10,20,26,26]};})();
function hash2(i,j,s=0){let h=(i*73856093)^(j*19349663)^(s*83492791);h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);h^=h>>>16;return (h>>>0)/4294967296;}
function vnoise(x,z){const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,ux=fx*fx*(3-2*fx),uz=fz*fz*(3-2*fz);
  const a=hash2(i,j,5),b=hash2(i+1,j,5),c=hash2(i,j+1,5),d=hash2(i+1,j+1,5);return a+(b-a)*ux+(c-a)*uz+(a-b-c+d)*ux*uz;}
const HILL_NAMES=['인왕산','안산','응봉산','매봉산','우면산','관악 공원','개운산','배봉산','아차산','봉화산','용마산','와룡 공원','낙산','북악 공원','청계 공원','매봉 공원','대모산','일자산','개화산','궁산'];
const LANDMARKS=[[59,80,'tower63'],[80,81,'supertall'],[79,81,'lake']];
const _hills=new Map();
function hillGroup(i0,j0){const k=i0*1000+j0;if(_hills.has(k))return _hills.get(k);let h=null;
  const fixed=i0===62&&j0===81;
  const ok=fixed||(!(i0+1>=REALZ.I0-1&&i0<=REALZ.I1&&j0+1>=REALZ.J0-1&&j0<=REALZ.J1)&&i0>=2&&j0>=1&&i0+1<=NB-3&&j0+1<=NB-3&&!(j0+1>=RJ0-1&&j0<=RJ1+1)&&!(i0+1>=OI0-1&&i0<=OI0+9&&j0+1>=OI0-1&&j0<=OI0+9)
    &&!LANDMARKS.some(([li,lj])=>Math.abs(li-i0-0.5)<3&&Math.abs(lj-j0-0.5)<3)&&hash2(i0,j0,7)<0.012);
  if(ok){const x0=rc(i0)+lineHW('x',i0),x1=rc(i0+2)-lineHW('x',i0+2),z0=rc(j0)+lineHW('z',j0),z1=rc(j0+2)-lineHW('z',j0+2);
    h={i0,j0,x:(x0+x1)/2,z:(z0+z1)/2,hw:Math.min(x1-x0,z1-z0)/2,R:Math.min(x1-x0,z1-z0)/2-1,H:HIL_FLAT()?fixed?24:15+hash2(i0,j0,8)*14:fixed?36:28+hash2(i0,j0,8)*7,name:fixed?'남산 공원':HILL_NAMES[Math.floor(hash2(i0,j0,9)*HILL_NAMES.length)],x0,z0,x1,z1,tower:fixed,tunnel:fixed};}
  _hills.set(k,h);return h;}
function hillAtB(i,j){if(i<0||j<1||i>=NB||j>=NB)return null;return hillGroup(i&~1,((j-1)>>1)*2+1);}
const bIdx=x=>Math.floor((x+HALF-ROAD/2)/PITCH);
function mergeXZ(x,z){const h=hillAtB(bIdx(x),bIdx(z));if(h&&x>h.x0&&x<h.x1&&z>h.z0&&z<h.z1)return h;return null;}
var APT_GY=-2.8,APT_CEIL=-0.3,APT_RAMP=24,APT_RATE=0.03,_aptx=null,APT_P=null,APT_L=null;
function aptxGroup(i0,j0){const m=_aptx||(_aptx=new Map()),k=i0*1000+j0;if(m.has(k))return m.get(k);let g=null;
  if(i0>=2&&j0>=1&&i0+1<=NB-3&&j0+1<=NB-3&&!(i0+1>=REALZ.I0-1&&i0<=REALZ.I1&&j0+1>=REALZ.J0-1&&j0<=REALZ.J1)&&!(j0+1>=RJ0-5&&j0<=RJ1+5)
    &&!(i0+1>=OI0-1&&i0<=OI0+9&&j0+1>=OI0-1&&j0<=OI0+9)&&!LANDMARKS.some(([li,lj])=>Math.abs(li-i0-0.5)<3&&Math.abs(lj-j0-0.5)<3)
    &&hash2(i0,j0,61)<APT_RATE&&!hillGroup(i0,j0)){
    const x0=rc(i0)+lineHW('x',i0),x1=rc(i0+2)-lineHW('x',i0+2),z0=rc(j0)+lineHW('z',j0),z1=rc(j0+2)-lineHW('z',j0+2);
    g={i0,j0,x0,x1,z0,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,key:i0+'_'+j0};}
  m.set(k,g);return g;}
function aptxAtB(i,j){if(i<0||j<1||i>=NB||j>=NB)return null;return aptxGroup(i&~1,((j-1)>>1)*2+1);}
function aptxLayout(g){if(g.L)return g.L;
  const sd=Math.floor(hash2(g.i0,g.j0,62)*4),A=[[0,1],[0,-1],[1,0],[-1,0]][sd],ax=A[0],az=A[1],px=Math.abs(az),pz=Math.abs(ax);
  const Ha=(ax?g.x1-g.x0:g.z1-g.z0)/2,Hp=(ax?g.z1-g.z0:g.x1-g.x0)/2;
  const W=(u,w)=>[g.cx+px*u+ax*w,g.cz+pz*u+az*w];
  const R=(u0,u1,w0,w1)=>{const a=W(u0,w0),b=W(u1,w1);return {x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),z0:Math.min(a[1],b[1]),z1:Math.max(a[1],b[1])};};
  const L={sd,ax,az,px,pz,Ha,Hp,W,R};
  const wr0=Ha-23,wr1=wr0-APT_RAMP,sp=W(0,wr0);
  L.ramp={...R(-3.5,3.5,wr1,wr0),sx:sp[0],sz:sp[1],dx:-ax,dz:-az,L:APT_RAMP,wr0,wr1};
  L.gar={...R(-(Hp-22),Hp-22,-(Ha-23),wr1),u0:-(Hp-22),u1:Hp-22,w0:-(Ha-23),w1:wr1};
  const hp=W(-(Hp-22)+7,wr1-6.2);L.hallPt=hp;
  // 동 6개: x(u 방향 긴 동) 4개 + z(w 방향 긴 동) 2개
  const D=[],wc=Ha-37,uc=Hp-30;let n=0;
  const mk=(u,w,du,dw,doorN)=>{const h=hash2(g.i0*7+n,g.j0,63),H=30+Math.floor(h*8)*3.5,fl=Math.round(H/3);const r=R(u-du/2,u+du/2,w-dw/2,w+dw/2);
    const nl=doorN,nw=[nl[0]?px*nl[0]:0,0];void nw;
    // 문 쪽 법선(지역) → 월드
    const nx=px*nl[0]+ax*nl[1],nz=pz*nl[0]+az*nl[1];
    const c=W(u,w),face=du>dw?[u+nl[0]*0,w+nl[1]*dw/2]:[u+nl[0]*du/2,w];
    const f=W(face[0],face[1]);
    D.push({id:g.key+'_'+n,n,u,w,du,dw,H,fl,x:c[0],z:c[1],hw:(r.x1-r.x0)/2,hl:(r.z1-r.z0)/2,r,long:du>dw?'u':'w',nx,nz,
      outP:[f[0]+nx*2.4,f[1]+nz*2.4],inP:[f[0]-nx*1.9,f[1]-nz*1.9],face:f,lift:[c[0]-nx*3.4,c[1]-nz*3.4],
      home:Math.max(4,Math.min(fl-2,4+Math.floor(hash2(g.i0,g.j0,64+n)*(fl-6))))});n++;};
  for(const su of [-1,1])for(const sw of [-1,1])mk(su*22,sw*wc,32,11,[0,-sw]);
  for(const su of [-1,1])mk(su*uc,0,11,32,[-su,0]);
  L.dongs=D;
  // 상가동 둘: 정문 길 양쪽
  L.shops=[-1,1].map(s=>{const u=s*24.5,w=Ha-9.5,r=R(u-15.5,u+15.5,w-5.25,w+5.25);const nl=[-s,0];
    // 가게 문은 정문 길 쪽 (월드 면: 0:+x 1:-x 2:+z 3:-z)
    const nx=px*nl[0],nz=pz*nl[0];const side=nx>0?0:nx<0?1:nz>0?2:3;
    return {u,w,r,cx:(r.x0+r.x1)/2,cz:(r.z0+r.z1)/2,w2:r.x1-r.x0,d2:r.z1-r.z0,side,H:s<0?14.5:11.5,T:s<0?2:0};});
  return g.L=L;}
const APT_CARC=['#c8c9cc','#2b2e33','#a8201a','#e8e6df','#3f5f8f','#6b7b8c','#d9b23a','#4c6b4c'];
function aptBox(mb,R,y0,y1,col,o){mb.box((R.x0+R.x1)/2,(y0+y1)/2,(R.z0+R.z1)/2,R.x1-R.x0,y1-y0,R.z1-R.z0,col,o);}
function aptStatic(R,y0,y1,kind,o){const b=addStatic(new Body({shape:'box',hw:(R.x1-R.x0)/2,hl:(R.z1-R.z0)/2,x:(R.x0+R.x1)/2,z:(R.z0+R.z1)/2,y:y0,h:y1-y0,kind:kind||'bldg',static:true}));if(b&&o)Object.assign(b,o);return b;}
function genAptx(g){
  const L=aptxLayout(g),lod=!!(CUR&&CUR.lod),{x0,x1,z0,z1}=g,SX=x1-x0,SZ=z1-z0,W=L.W,R=L.R,Ha=L.Ha,Hp=L.Hp;
  if(lod)CUR.statTo='lod';
  const st=LB('stat',g.cx,g.cz);
  // 바깥 연석 + 보도 띠 + 잔디
  st.face(x0,0,z1,1,0,0,0,1,0,SX,SIDE_H,COL.curb);st.face(x1,0,z0,-1,0,0,0,1,0,SX,SIDE_H,COL.curb);st.face(x1,0,z1,0,0,-1,0,1,0,SZ,SIDE_H,COL.curb);st.face(x0,0,z0,0,0,1,0,1,0,SZ,SIDE_H,COL.curb);
  const grassC=C('#5d8a3e'),padC=C('#8f8c86');
  if(lod){st.face(x0,SIDE_H+0.02,z1,1,0,0,0,0,-1,SX,SZ,grassC);}
  else{
    const sd=LB('side',g.cx,g.cz),s4=1/2.6,sf=(a0,b0,a1,b1)=>{if(a1-a0>0.01&&b1-b0>0.01)sd.face(a0,SIDE_H,b1,1,0,0,0,0,-1,a1-a0,b1-b0,WHITE,s4,s4,a0*s4,-b1*s4);};
    const B=3.5;sf(x0,z0,x1,z0+B);sf(x0,z1-B,x1,z1);sf(x0,z0+B,x0+B,z1-B);sf(x1-B,z0+B,x1,z1-B);
    const gr=LB('grass',g.cx,g.cz),gf=(a0,b0,a1,b1)=>{if(a1-a0>0.01&&b1-b0>0.01)gr.face(a0,SIDE_H+0.006,b1,1,0,0,0,0,-1,a1-a0,b1-b0,WHITE,1/8,1/8,a0/8,-b1/8);};
    // 잔디 = 안쪽 사각형 − 경사로 홈
    const ix0=x0+B,ix1=x1-B,iz0=z0+B,iz1=z1-B,q=L.ramp;
    if(L.ax){ // 경사로가 x 방향
      gf(ix0,iz0,ix1,q.z0);gf(ix0,q.z1,ix1,iz1);gf(ix0,q.z0,q.x0,q.z1);gf(q.x1,q.z0,ix1,q.z1);
    }else{
      gf(ix0,iz0,q.x0,iz1);gf(q.x1,iz0,ix1,iz1);gf(q.x0,iz0,q.x1,q.z0);gf(q.x0,q.z1,q.x1,iz1);}
    // 정문 길 · 순환 도로 (아스팔트)
    const asp=COL.lot,yl=SIDE_H+0.016,roadR=(u0,u1,w0,w1)=>{const r=R(u0,u1,w0,w1);st.flat(r.x0,r.z0,r.x1,r.z1,yl,asp);};
    const ru=Hp-20,rw=Ha-20,hr=3;
    roadR(-ru-hr,ru+hr,rw-hr,rw+hr);roadR(-ru-hr,ru+hr,-rw-hr,-rw+hr);roadR(-ru-hr,-ru+hr,-rw+hr,rw-hr);roadR(ru-hr,ru+hr,-rw+hr,rw-hr);
    roadR(-4,4,rw+hr,Ha-3.5);
    // 가운데 점선 (정문 길 · 순환 도로)
    const dash=(u0,u1,w0,w1)=>{const r=R(u0,u1,w0,w1);st.flat(r.x0,r.z0,r.x1,r.z1,yl+0.004,COL.yellow);};
    for(let w=rw+hr+0.5;w<Ha-5;w+=3)dash(-0.1,0.1,w,w+1.6);
    for(let u=-ru+hr;u<ru-hr;u+=3)dash(u,u+1.6,rw-0.1,rw+0.1),dash(u,u+1.6,-rw-0.1,-rw+0.1);
    for(let w=-rw+hr;w<rw-hr;w+=3)dash(-ru-0.1,-ru+0.1,w,w+1.6),dash(ru-0.1,ru+0.1,w,w+1.6);
    // 놀이터 (모래 + 그네 + 미끄럼틀 + 벤치)
    {const r=R(-9,9,-9,9);st.flat(r.x0,r.z0,r.x1,r.z1,SIDE_H+0.02,C('#d9c28f'));
      const c=W(0,0);const sc=C('#d94a3a'),sb=C('#3a7bd5'),sy=C('#f1b51c');
      aptBox(st,R(-6,-5.7,-4,-3.7),SIDE_H,3,sc);aptBox(st,R(-6,-5.7,3.7,4),SIDE_H,3,sc);aptBox(st,R(-6,-5.7,-4,4),2.9,3.1,sc);
      aptBox(st,R(-6.1,-5.9,-2.2,-1.8),SIDE_H+0.4,2.9,sy);aptBox(st,R(-6.1,-5.9,1.8,2.2),SIDE_H+0.4,2.9,sy);aptBox(st,R(-6.3,-5.7,-2.4,-1.6),SIDE_H+0.4,0.6,sb);aptBox(st,R(-6.3,-5.7,1.6,2.4),SIDE_H+0.4,0.6,sb);
      aptBox(st,R(2,5,1,2.2),SIDE_H,2.2,sb);aptBox(st,R(2,3,-3,1),SIDE_H,1.2,sy);aptBox(st,R(3,4.4,-4.6,-3.2),SIDE_H,1.8,sc);
      aptBox(st,R(-8.4,-3.4,6.7,7.3),SIDE_H,0.5,C('#8a6a3c'));aptBox(st,R(3.4,8.4,-7.3,-6.7),SIDE_H,0.5,C('#8a6a3c'));
      aptStatic(R(-6.4,-5.6,-4.2,4.2),SIDE_H,3,'prop');aptStatic(R(2,5,1,2.2),SIDE_H,2.2,'prop');}
    // 정문: 기둥 · 경비실 둘 (길 옆) · 차단기 (열림) · 간판 (파란 빛). 길 가운데는 비워 둔다
    {const pc=C('#cfc8b8');aptBox(st,R(-5.0,-4.4,Ha-5.2,Ha-3.8),SIDE_H,4.6,pc);aptBox(st,R(4.4,5.0,Ha-5.2,Ha-3.8),SIDE_H,4.6,pc);aptBox(st,R(-5.0,5.0,Ha-5.4,Ha-3.6),4.6,5.4,pc);
      const gl=LB('glow',g.cx,g.cz);aptlGate(g,L);   // 단지 이름판
      for(const s of [-1,1]){const br=R(s>0?5.6:-8,s>0?8:-5.6,Ha-8,Ha-5.6);aptBox(st,br,SIDE_H,2.8,C('#d8d4ca'),{top:C('#4c4950')});aptStatic(br,0,2.8,'bldg');
        aptBox(gl,R(s*5.5-0.02,s*5.5+0.02,Ha-7.6,Ha-6.0),1.3,2.2,new THREE.Color(1.8,1.7,1.0),{noTop:true});
        aptBox(st,R(s*4.0-0.08,s*4.0+0.08,Ha-6.6,Ha-6.4),SIDE_H,1.4,C('#e8e6e0'));aptBox(st,R(s*4.0,s*5.6,Ha-6.58,Ha-6.42),1.3,1.44,C('#d83a2a'));}}
    // 지상 주차 (옆 · 뒤 띠에 줄과 차)
    const car=(u,w,alongU,k)=>{const col=C(APT_CARC[Math.floor(hash2(g.i0*31+k,g.j0,65)*APT_CARC.length)]),lx=alongU?2.2:0.9,lz=alongU?0.9:2.2;
      const c=W(u,w),sw=alongU?[2.2,0.9]:[0.9,2.2];
      // alongU: 차의 긴 쪽이 지역 u 방향 → 월드에선 px 에 따라 바뀐다
      const hx=L.px?(alongU?2.2:0.9):(alongU?0.9:2.2),hz=L.px?(alongU?0.9:2.2):(alongU?2.2:0.9);void lx;void lz;void sw;
      st.box(c[0],SIDE_H+0.55,c[1],hx*2,0.7,hz*2,col);st.box(c[0],SIDE_H+1.12,c[1],hx*2*(hx>hz?0.5:0.85),0.5,hz*2*(hz>hx?0.5:0.85),C('#2a3038'),{top:col});
      addStatic(new Body({shape:'box',hw:hx,hl:hz,x:c[0],z:c[1],h:1.5,kind:'bldg',static:true}));};
    let kc=0;
    for(const s of [-1,1])for(let w=-Ha+9;w<Ha-30;w+=2.7){const u=s*(Hp-9);if(!lod&&hash2(g.i0*5+(s>0?1:0),g.j0*100+Math.round(w),66)<0.42)car(u,w,true,kc++);
      const r=R(u-2.5,u+2.5,w-1.3,w-1.25);st.flat(r.x0,r.z0,r.x1,r.z1,SIDE_H+0.022,COL.line);}
    for(let u=-Hp+9;u<Hp-9;u+=2.7){const w=-(Ha-9);if(hash2(g.i0*5+2,g.j0*100+Math.round(u),66)<0.42)car(u,w,false,kc++);const r=R(u-1.3,u-1.25,w-2.5,w+2.5);st.flat(r.x0,r.z0,r.x1,r.z1,SIDE_H+0.022,COL.line);}
    // 나무 · 가로등
    for(let k=0;k<12;k++){const s=k%2?1:-1,w=-Ha+14+k*((Ha*2-44)/12);const p=W(s*(Hp-13.5),w);addTree(p[0],p[1],0.75+hash2(k,g.i0,67)*0.3);}
    for(let k=0;k<8;k++){const u=(k%2?1:-1)*(ru+hr+0.8),w=(k%4<2?1:-1)*(rw*(k<4?0.55:-0.55)+0);void w;const p=W(u,(k<4?1:-1)*rw*(k%2?0.5:-0.5));addLamp(p[0],p[1],Math.PI*(k%2));}
  }
  // ---- 동 6개 ----
  for(const d of L.dongs){
    aptlDong(d,g);if(lod)continue;   // src/aptlook.js
    /*동 벽 · 옥상은 aptlDong*/
    // 공동현관: 유리문 (빛) + 차양 + 번호
    const gl=LB('glow',d.x,d.z);const fx=d.face[0],fz=d.face[1],nx=d.nx,nz=d.nz;
    const ex=Math.abs(nz)>0.5?[1,0]:[0,1];   // 문이 있는 면의 가로 방향
    const dw=2.4,dh=2.5;
    /*유리문 · 차양은 aptlDong*/
    /*차양*/
    aptStatic({x0:d.x-d.hw,x1:d.x+d.hw,z0:d.z-d.hl,z1:d.z+d.hl},0,d.H+4,'bldg',{dong:d.id});
    // 복도 쪽 옥상 표지 (빨간 불빛 두 개)
    {const q=Math.min(d.hw,d.hl)-2.4;gl.box(d.x+d.nx*q,d.H+6.8,d.z+d.nz*q,0.3,0.3,0.3,new THREE.Color(2.6,0.3,0.2));}   // 피뢰침 끝
  }
  // ---- 상가동 둘 ----
  const SP=[[2.6,0.8,1.5],[0.5,1.6,2.4],[2.4,1.6,0.4],[2.2,0.4,1.8],[0.4,2.0,1.0],[1.8,2.2,0.4]];
  L.shops.forEach((S,si)=>{
    lodBox(S.cx,S.cz,S.w2,S.d2,SIDE_H,S.H,2);
    if(lod)return;
    const Bdum={nShops:0};
    addBuilding(Bdum,S.cx,S.cz,S.w2,S.d2,S.H,2,{side:S.side,T:SHOP_T[S.T],force:{off:0,door:0}});
    // 층마다 가게 간판 (가상): 두 층 이상 띠 모양 빛 간판
    const gl=LB('glow',S.cx,S.cz);
    for(const fl of UPR.off?[1,2,3]:[]){const y=4.9+fl*3-0.6;if(y+0.9>S.H)break;
      for(const side of [2,3,0,1]){let len,fix;const horiz=side<2;// 면 법선: 0:+x 1:-x 2:+z 3:-z
        const along=horiz?S.d2:S.w2;const n=Math.max(1,Math.round(along/6));
        for(let k=0;k<n;k++){const h1=hash2(si*13+fl*5+side,k+g.i0,69);if(h1<0.18)continue;const col=SP[Math.floor(h1*6)%SP.length];const c=new THREE.Color(col[0],col[1],col[2]);
          const seg=along/n*0.74,t=(k+0.5)/n-0.5;
          if(side===0)gl.box(S.cx+S.w2/2+0.14,y,S.cz+t*along,0.2,0.8,seg,c);
          else if(side===1)gl.box(S.cx-S.w2/2-0.14,y,S.cz+t*along,0.2,0.8,seg,c);
          else if(side===2)gl.box(S.cx+t*along,y,S.cz+S.d2/2+0.14,seg,0.8,0.2,c);
          else gl.box(S.cx+t*along,y,S.cz-S.d2/2-0.14,seg,0.8,0.2,c);void len;void fix;}}}
  });
  // ---- 지하주차장 ----
  aptxGarage(g,L,lod);
  if(lod)CUR.statTo=null;
}
function aptxGarage(g,L,lod){
  if(lod)return;
  const st=LB('stat',g.cx,g.cz),gl=LB('glow',g.cx,g.cz),R=L.R,W=L.W,q=L.ramp,ga=L.gar,GY=APT_GY,CE=APT_CEIL;
  const conc=C('#8a8a86'),concD=C('#6d6d6a'),floorC=C('#4a4b4f'),wallC=C('#9b9a94'),yel=C('#e9b81e');
  // 경사로: 바닥 · 두 옹벽 (안쪽 면)
  const rs=[q.sx,q.sz],re=[q.sx+q.dx*q.L,q.sz+q.dz*q.L],pu=[L.px,L.pz];
  const hw=3.5,P=(s,u,y)=>[rs[0]+q.dx*s+pu[0]*u,y,rs[1]+q.dz*s+pu[1]*u];
  xq(st,P(0,-hw,SIDE_H+0.01),P(0,hw,SIDE_H+0.01),P(q.L,hw,GY+0.01),P(q.L,-hw,GY+0.01),floorC,[0,1,0],false);
  for(const s of [-1,1]){const T=SIDE_H+0.9;
    xq(st,P(0,s*hw,SIDE_H),P(q.L,s*hw,GY),P(q.L,s*hw,T),P(0,s*hw,T),wallC,[-pu[0]*s,0,-pu[1]*s],false);
    xq(st,P(0,s*(hw+0.5),T),P(0,s*hw,T),P(q.L,s*hw,T),P(q.L,s*(hw+0.5),T),concD,[0,1,0],false);   // 옹벽 윗면
    xq(st,P(0,s*(hw+0.5),SIDE_H),P(0,s*(hw+0.5),T),P(q.L,s*(hw+0.5),T),P(q.L,s*(hw+0.5),GY),wallC,[pu[0]*s,0,pu[1]*s],false);
    const wr=R(s>0?hw:-hw-0.5,s>0?hw+0.5:-hw,q.wr1,q.wr0);aptStatic(wr,GY-0.2,T,'bldg');}
  /*garLintel*/xq(st,P(q.L,-hw,CE),P(q.L,hw,CE),P(q.L,hw,SIDE_H+0.01),P(q.L,-hw,SIDE_H+0.01),concD,[-q.dx,0,-q.dz],false);
  {const y0=CE-0.18;xq(st,P(q.L-0.02,-hw,y0),P(q.L-0.02,hw,y0),P(q.L-0.02,hw,CE),P(q.L-0.02,-hw,CE),yel,[-q.dx,0,-q.dz],false);}
  // 입구 표지: 파란 P 판 + 노란 줄무늬 띠
  for(const s of [-1,1]){const p=W(s*5.2,q.wr0+0.6);st.box(p[0],2.2,p[1],0.3,4.4,0.3,C('#55575c'));}
  {const p=W(0,q.wr0+0.6),r=R(-4.4,4.4,q.wr0+0.4,q.wr0+0.9);aptBox(st,r,3.6,4.4,C('#2b2e34'));
   const pp=W(0,q.wr0+0.55);aptBox(gl,{x0:pp[0]-(L.ax?0.06:1.3),x1:pp[0]+(L.ax?0.06:1.3),z0:pp[1]-(L.ax?1.3:0.06),z1:pp[1]+(L.ax?1.3:0.06)},3.7,4.3,new THREE.Color(0.3,0.8,2.6),{noTop:true});void p;}
  // 지하 본체: 바닥 · 천장 · 벽
  const fl=R(ga.u0,ga.u1,ga.w0,ga.w1);
  st.face(fl.x0,GY,fl.z1,1,0,0,0,0,-1,fl.x1-fl.x0,fl.z1-fl.z0,floorC);
  st.face(fl.x0,CE,fl.z0,1,0,0,0,0,1,fl.x1-fl.x0,fl.z1-fl.z0,conc);   // 아래를 보는 천장
  const wH=CE-GY;
  st.face(fl.x1,GY,fl.z1,-1,0,0,0,1,0,fl.x1-fl.x0,wH,wallC);
  st.face(fl.x0,GY,fl.z0,1,0,0,0,1,0,fl.x1-fl.x0,wH,wallC);
  st.face(fl.x0,GY,fl.z1,0,0,-1,0,1,0,fl.z1-fl.z0,wH,wallC);
  st.face(fl.x1,GY,fl.z0,0,0,1,0,1,0,fl.z1-fl.z0,wH,wallC);
  // 벽 충돌 (경사로 입구는 비워 둔다)
  const wall=(a,b,c,d)=>aptStatic({x0:a,x1:b,z0:c,z1:d},GY-0.2,CE+0.2,'bldg');
  const T1=0.8;
  const side=(u0,u1,w0,w1)=>{const r=R(u0,u1,w0,w1);wall(r.x0,r.x1,r.z0,r.z1);};
  side(ga.u0-T1,ga.u1+T1,ga.w0-T1,ga.w0);                       // 먼 벽
  side(ga.u0-T1,ga.u0,ga.w0,ga.w1+T1);side(ga.u1,ga.u1+T1,ga.w0,ga.w1+T1);   // 양옆
  side(ga.u0-T1,-hw-0.5,ga.w1,ga.w1+T1);side(hw+0.5,ga.u1+T1,ga.w1,ga.w1+T1); // 입구 벽
  // 줄 · 기둥 · 차
  const aisle=6.4,stallD=5,stallW=2.6;
  let w=ga.w1,k=0,ccount=0;const lines=C('#d8d4c8'),ped=C('#a7a69f');
  const rows=[];while(w-aisle-2*stallD>ga.w0+1.5){rows.push({a0:w-aisle,a1:w,s0:w-aisle-stallD,s1:w-aisle,t0:w-aisle-2*stallD,t1:w-aisle-stallD});w=w-aisle-2*stallD;}
  // 마지막 통로
  rows.push({a0:Math.max(ga.w0+0.2,w-aisle),a1:w,last:true});
  for(const rw of rows){
    if(rw.last)continue;
    for(const [wa,wb,face] of [[rw.s0,rw.s1,1],[rw.t0,rw.t1,-1]]){
      for(let u=ga.u0+3;u<ga.u1-3;u+=stallW){
        const r=R(u,u+0.07,wa,wb);st.flat(r.x0,r.z0,r.x1,r.z1,GY+0.02,lines);
        if(hash2(g.i0*9+k,g.j0*50+Math.round(u),71)<0.55){k++;
          const col=C(APT_CARC[Math.floor(hash2(k,g.i0,72)*APT_CARC.length)]),uc=u+stallW/2,wc=(wa+wb)/2+(face>0?0.2:-0.2),c=W(uc,wc);
          const cx=L.px?0.9:2.2,cz=L.px?2.2:0.9;
          st.box(c[0],GY+0.55,c[1],cx*2,0.7,cz*2,col);st.box(c[0],GY+1.1,c[1],cx*2*(L.px?0.85:0.5),0.5,cz*2*(L.px?0.5:0.85),C('#2a3038'),{top:col});
          addStatic(new Body({shape:'box',hw:cx,hl:cz,x:c[0],z:c[1],y:GY,h:1.5,kind:'bldg',static:true}));ccount++;}}
      }
    // 기둥 (두 줄 사이)
    for(let u=ga.u0+2.5;u<ga.u1-2;u+=stallW*3){const c=W(u,rw.s0),cr=R(u-0.35,u+0.35,rw.s0-0.35,rw.s0+0.35);
      aptBox(st,cr,GY,CE,conc);aptStatic(cr,GY-0.1,CE,'bldg');void c;
      const bp=R(u-0.36,u+0.36,rw.s0-0.36,rw.s0+0.36);aptBox(st,{x0:bp.x0,x1:bp.x1,z0:bp.z0,z1:bp.z1},GY,GY+0.9,yel,{noTop:true});}
    // 형광등 (통로 위)
    for(let u=ga.u0+5;u<ga.u1-5;u+=7){for(const wl of [(rw.a0+rw.a1)/2]){const r=R(u,u+2.4,wl-0.12,wl+0.12);
      gl.face(r.x0,CE-0.04,r.z0,1,0,0,0,0,1,r.x1-r.x0,r.z1-r.z0,new THREE.Color(2.2,2.3,2.1));}}
    for(let u=ga.u0+8.5;u<ga.u1-5;u+=7){const wl=rw.s0;const r=R(u,u+2.4,wl-0.12,wl+0.12);gl.face(r.x0,CE-0.04,r.z0,1,0,0,0,0,1,r.x1-r.x0,r.z1-r.z0,new THREE.Color(1.9,2.0,1.8));}
  }
  // 마지막 줄 (먼 쪽) 통로 등
  const lr=rows[rows.length-1];for(let u=ga.u0+5;u<ga.u1-5;u+=7){const wl=(lr.a0+lr.a1)/2,r=R(u,u+2.4,wl-0.12,wl+0.12);gl.face(r.x0,CE-0.04,r.z0,1,0,0,0,0,1,r.x1-r.x0,r.z1-r.z0,new THREE.Color(2.0,2.1,1.9));}
  // 바닥 빛 웅덩이 (조명 효과)
  for(let u=ga.u0+5;u<ga.u1-5;u+=14){const wl=(rows[0].a0+rows[0].a1)/2,r=R(u-1,u+9,wl-2.2,wl+2.2);gl.face(r.x0,GY+0.03,r.z1,1,0,0,0,0,-1,r.x1-r.x0,r.z1-r.z0,new THREE.Color(0.1,0.1,0.09));}
  {const r=R(ga.u0,ga.u1,ga.w0,ga.w1);gl.face(r.x0,GY+0.025,r.z1,1,0,0,0,0,-1,r.x1-r.x0,r.z1-r.z0,new THREE.Color(0.12,0.12,0.115));}
  // 엘리베이터 홀: 입구 벽쪽 모서리의 상자 + 빛나는 문
  {const hp=L.hallPt,hr=R(ga.u0+0.2,ga.u0+4.4,ga.w1-10,ga.w1-3.5);aptBox(st,hr,GY,CE,C('#b9b8b2'));aptStatic(hr,GY-0.1,CE,'bldg');
   const fx=hr.x1,fz=(hr.z0+hr.z1)/2;void fx;void fz;
   const dr=R(ga.u0+4.4,ga.u0+4.55,ga.w1-8.6,ga.w1-4.9);aptBox(gl,dr,GY+0.05,GY+2.3,new THREE.Color(0.9,1.5,2.2),{noTop:true});
   const sg=R(ga.u0+4.4,ga.u0+4.6,ga.w1-9.2,ga.w1-4.3);aptBox(gl,{x0:sg.x0,x1:sg.x1,z0:sg.z0,z1:sg.z1},GY+2.4,GY+2.75,new THREE.Color(0.3,2.2,0.6),{noTop:true});void hp;}
}
var ML_FH=5,ML_EL=11,ML_PH=3.6;
var MALL_SITES=[
  {key:'town',i0:74,j0:63,n:3,m:3,name:'가온누리 타운',B:[
    ['main','가온누리 본관','가온누리 백화점','dept',-38,38,-86,-26,2,8,'#e9dfcd','#c9a24a'],
    ['lux','가온누리 명품관','가온누리 노블','lux',-90,-52,-64,-12,0,5,'#2b2a2e','#d9b766'],
    ['young','가온누리 영플라자','가온누리 영','young',52,90,-64,-12,1,6,'#f3f4f6','#ff4f8b'],
    ['cine','가온누리 시네마관','가온누리 시네마','cine',-90,-46,6,62,0,5,'#46506b','#58c7ff']],
    br:[['main','lux','x',-44,-52,-38,3],['main','young','x',-44,38,52,3],['lux','cine','z',-70,-12,6,3]],park:[48,90,10,84]},
  {key:'yeouido',i0:61,j0:81,n:1,m:1,name:'해오름 백화점',one:['hae','해오름 백화점 여의도점','해오름 백화점','dept',2,7,'#dfe6ea','#2f7fd0']},
  {key:'gangnam',i0:82,j0:82,n:1,m:1,name:'별하 백화점',one:['byeol','별하 백화점 강남점','별하 백화점','dept',2,7,'#3a3340','#b98cff']},
  {key:'jamsil',i0:87,j0:81,n:1,m:1,name:'다온 백화점',one:['daon','다온 백화점 잠실점','다온 백화점','dept',2,7,'#f0e4da','#e2603a']},
  {key:'sinchon',i0:50,j0:64,n:2,m:2,name:'온새미로 몰',mall:['onsae','온새미로 몰','온새미로 몰','mall',2,4,'#d7e3dc','#20a37c']},
  {key:'songpa',i0:122,j0:81,n:2,m:2,name:'라온 스퀘어',mall:['raon','라온 스퀘어','라온 스퀘어','mall',2,4,'#e6e1f0','#f0a020']},
];
function mallSiteAtB(i,j){for(const s of MALL_SITES)if(i>=s.i0&&i<s.i0+s.n&&j>=s.j0&&j<s.j0+s.m)return s;return null;}
function mallNoRoad(i,j,v){const s=mallSiteAtB(i,j);return !!s&&s===(v?mallSiteAtB(i-1,j):mallSiteAtB(i,j-1));}
function mlY(f){return SIDE_H+0.03+(f-1)*ML_FH;}
function mallLayout(s){if(s.L)return s.L;
  const x0=rc(s.i0)+lineHW('x',s.i0),x1=rc(s.i0+s.n)-lineHW('x',s.i0+s.n),z0=rc(s.j0)+lineHW('z',s.j0),z1=rc(s.j0+s.m)-lineHW('z',s.j0+s.m),cx=(x0+x1)/2,cz=(z0+z1)/2;
  const L={s,x0,x1,z0,z1,cx,cz,B:[],br:[],pk:null,lot:null,fount:null};
  if(s.one){const [id,nm,sg,kd,side,nf,c1,c2]=s.one;mlPlan(L,[id,nm,sg,kd,x0+4.5-cx,x1-4.5-cx,z0+4.5-cz,z1-7.5-cz,side,nf,c1,c2]);}
  else if(s.mall){const [id,nm,sg,kd,side,nf,c1,c2]=s.mall,hx=(x1-x0)/2,hz=(z1-z0)/2;mlPlan(L,[id,nm,sg,kd,-hx+9,hx-9,-hz+6,hz-40,side,nf,c1,c2]);L.lot={x0:cx+12,x1:x1-7,z0:z1-31,z1:z1-7};L.fount=[cx-26,z1-20];}
  else{for(const b of s.B)mlPlan(L,b);L.fount=[cx,cz+16];
    if(s.park)L.pk={x0:cx+s.park[0],x1:cx+s.park[1],z0:cz+s.park[2],z1:cz+s.park[3]};}
  // 정문 · 뒷문
  for(const b of L.B){const k=b.side,ax=k<2;b.open.push({side:k,c:ax?b.cz:b.cx,w:8,f:1,y1:4.2,door:1});
    if(b.kind==='dept'||b.kind==='mall'){const r=k^1;b.open.push({side:r,c:ax?b.cz:b.cx,w:5,f:1,y1:3.6,door:1});}}
  // 공중 연결 다리
  for(const [a,b2,ax,c,p0,p1,f] of s.br||[]){const A=L.B.find(q=>q.id===a),Bq=L.B.find(q=>q.id===b2),y=mlY(f);
    const r=ax==='x'?{x0:cx+p0,x1:cx+p1,z0:cz+c-2.6,z1:cz+c+2.6}:{x0:cx+c-2.6,x1:cx+c+2.6,z0:cz+p0,z1:cz+p1};Object.assign(r,{y,f,ax,A,B:Bq});L.br.push(r);
    for(const q of [A,Bq]){const side=ax==='x'?(q.cx<(r.x0+r.x1)/2?0:1):(q.cz<(r.z0+r.z1)/2?2:3);q.open.push({side,c:ax==='x'?cz+c:cx+c,w:5.2,f,y1:3.4,br:r});}}
  for(const b of L.B)mlRows(b);
  return s.L=L;}
function mlPlan(L,r){const [id,name,sign,kind,a0,a1,c0,c1,side,nf,col,acc]=r;
  const b={id,name,sign,kind,x0:L.cx+a0,x1:L.cx+a1,z0:L.cz+c0,z1:L.cz+c1,side,nf,col,acc,open:[],site:L.s};
  b.cx=(b.x0+b.x1)/2;b.cz=(b.z0+b.z1)/2;b.nx=side===0?1:side===1?-1:0;b.nz=side===2?1:side===3?-1:0;b.tx=b.nz;b.tz=-b.nx;
  b.W=side<2?b.z1-b.z0:b.x1-b.x0;b.D=side<2?b.x1-b.x0:b.z1-b.z0;b.fx=side===0?b.x1:side===1?b.x0:b.cx;b.fz=side===2?b.z1:side===3?b.z0:b.cz;
  b.cw=b.D<45?4:b.kind==='mall'?6:4.6;b.AW=clamp(b.W*0.28,13,26);b.AD=clamp(b.D*0.36,16,30);b.va0=(b.D-b.AD)/2;b.va1=b.va0+b.AD;
  b.ea=(b.va0+b.va1-ML_EL)/2;b.eb=b.ea+ML_EL;b.eu0=-b.AW/2;b.eu1=b.eu0+3.6;b.lu=b.AW/2-1.55;b.lv=(b.va0+b.va1)/2;b.top=mlY(nf+1);b.wt=0.5;
  b.n=L.B.length;L.B.push(b);return b;}
function mlP(b,u,v){return [b.fx+b.tx*u-b.nx*v,b.fz+b.tz*u-b.nz*v];}
function mlUV(b,x,z){const dx=x-b.fx,dz=z-b.fz;return [dx*b.tx+dz*b.tz,-(dx*b.nx+dz*b.nz)];}
function mlRows(b){const {W,D,AW,cw,wt,va0,va1}=b,hu=AW/2+cw,r0=va0-cw,r1=va1+cw;   // 좌우 줄은 복도에 닿는 구간만 (모서리는 직원 공간)
  b.rows={L:{len:r1-r0,dep:Math.min(13,W/2-hu-wt),full:W/2-hu-wt,m:(a,d)=>[-hu-d,r0+a]},R:{len:r1-r0,dep:Math.min(13,W/2-hu-wt),full:W/2-hu-wt,m:(a,d)=>[hu+d,r1-a]},
    F:{len:2*hu,dep:Math.min(13,va0-cw-wt),full:va0-cw-wt,m:(a,d)=>[hu-a,va0-cw-d]},B:{len:2*hu,dep:Math.min(13,D-wt-va1-cw),full:D-wt-va1-cw,m:(a,d)=>[-hu+a,va1+cw+d]}};
  for(const o of b.open){const w=o.side<2?[o.side===0?b.x1:b.x0,o.c]:[o.c,o.side===2?b.z1:b.z0],[u,v]=mlUV(b,w[0],w[1]);
    if(v<1){o.row='F';o.a=hu-u;}else if(v>D-1){o.row='B';o.a=u+hu;}else if(u<0){o.row='L';o.a=v-r0;}else{o.row='R';o.a=r1-v;}o.x=w[0];o.z=w[1];
    const n=[o.side===0?1:o.side===1?-1:0,o.side===2?1:o.side===3?-1:0];o.nx=n[0];o.nz=n[1];o.out=[o.x+n[0]*3,o.z+n[1]*3];o.inn=[o.x-n[0]*2.5,o.z-n[1]*2.5];}}
function mlIn(r,x,z){return x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1;}
function mlSiteAt(x,z){const s=mallSiteAtB(bIdx(x),bIdx(z));if(!s)return null;const L=mallLayout(s);return mlIn(L,x,z)?L:null;}
function mlPkRamp(p){return {x0:p.x0+2,x1:p.x0+9,a:p.z1-10,b:p.z1-42};}
function mallName(x,z,y){const L=mlSiteAt(x,z);if(!L)return null;
  for(const b of L.B)if(mlIn(b,x,z)){const f=mlFloor(b,y);return b.name+' '+mlFName(b,f);}
  for(const r of L.br)if(mlIn(r,x,z)&&y>r.y-1)return L.s.name+' 연결 다리';
  if(L.pk&&mlIn(L.pk,x,z))return L.s.name+' 주차타워 '+(Math.round(((y||0)-SIDE_H)/ML_PH)+1)+'층';
  return L.s.name;}
function mlFloor(b,y){return clamp(Math.floor(((y===undefined?0:y)-mlY(1)+0.9)/ML_FH)+1,0,b.nf+1);}
function mlFName(b,f){return f===0?'지하 1층':f>b.nf?'옥상':f+'층';}
function mlCut(r,holes){let L=[r];for(const h of holes){const o=[];for(const q of L){if(h.x0>=q.x1||h.x1<=q.x0||h.z0>=q.z1||h.z1<=q.z0){o.push(q);continue;}
    if(h.z0>q.z0)o.push({x0:q.x0,x1:q.x1,z0:q.z0,z1:h.z0});if(h.z1<q.z1)o.push({x0:q.x0,x1:q.x1,z0:h.z1,z1:q.z1});const a=Math.max(q.z0,h.z0),c=Math.min(q.z1,h.z1);
    if(h.x0>q.x0)o.push({x0:q.x0,x1:h.x0,z0:a,z1:c});if(h.x1<q.x1)o.push({x0:h.x1,x1:q.x1,z0:a,z1:c});}L=o;}
  return L.filter(q=>q.x1-q.x0>0.02&&q.z1-q.z0>0.02);}
function mlRect(b,u0,u1,v0,v1){const p=mlP(b,u0,v0),q=mlP(b,u1,v1);return {x0:Math.min(p[0],q[0]),x1:Math.max(p[0],q[0]),z0:Math.min(p[1],q[1]),z1:Math.max(p[1],q[1])};}
function genMall(s){const L=mallLayout(s),lod=!!(CUR&&CUR.lod),{x0,x1,z0,z1}=L,SX=x1-x0,SZ=z1-z0;
  if(lod)CUR.statTo='lod';
  const st=LB('stat',L.cx,L.cz);
  st.face(x0,0,z1,1,0,0,0,1,0,SX,SIDE_H,COL.curb);st.face(x1,0,z0,-1,0,0,0,1,0,SX,SIDE_H,COL.curb);st.face(x1,0,z1,0,0,-1,0,1,0,SZ,SIDE_H,COL.curb);st.face(x0,0,z0,0,0,1,0,1,0,SZ,SIDE_H,COL.curb);
  if(lod){st.face(x0,SIDE_H+0.02,z1,1,0,0,0,0,-1,SX,SZ,C('#a59d92'));
    for(const b of L.B)lodBox(b.cx,b.cz,b.x1-b.x0,b.z1-b.z0,SIDE_H,b.top+1,b.kind==='lux'?3:2);if(L.pk)lodBox((L.pk.x0+L.pk.x1)/2,(L.pk.z0+L.pk.z1)/2,L.pk.x1-L.pk.x0,L.pk.z1-L.pk.z0,SIDE_H,SIDE_H+3*ML_PH+1,2);
    for(const r of L.br)aptBox(st,r,r.y-0.6,r.y+3.6,C('#8fa4b2'));CUR.statTo=null;return;}
  const holes=L.B.slice(),sd=LB('side',L.cx,L.cz),s4=1/2.6,E=5;
  // 둘레 보도(보도블록) + 안쪽 광장 (두 색 돌판)
  const inn={x0:x0+E,x1:x1-E,z0:z0+E,z1:z1-E};
  for(const r of mlCut({x0,x1,z0,z1},[inn,...holes]))sd.face(r.x0,SIDE_H,r.z1,1,0,0,0,0,-1,r.x1-r.x0,r.z1-r.z0,WHITE,s4,s4,r.x0*s4,-r.z1*s4);
  const pA=C('#b9b0a4'),pB=C('#8f867c'),pC=C('#d8cfc0');
  for(const r of mlCut(inn,holes))st.flat(r.x0,r.z0,r.x1,r.z1,SIDE_H,pA);
  for(let k=1;k*9<SX-2*E;k++){const x=inn.x0+k*9;for(const r of mlCut({x0:x-0.35,x1:x+0.35,z0:inn.z0,z1:inn.z1},[...holes,...(L.pk?[L.pk]:[]),...(L.lot?[L.lot]:[])]))st.flat(r.x0,r.z0,r.x1,r.z1,SIDE_H+0.012,pB);}
  for(let k=1;k*9<SZ-2*E;k++){const z=inn.z0+k*9;for(const r of mlCut({x0:inn.x0,x1:inn.x1,z0:z-0.35,z1:z+0.35},[...holes,...(L.pk?[L.pk]:[]),...(L.lot?[L.lot]:[])]))st.flat(r.x0,r.z0,r.x1,r.z1,SIDE_H+0.013,pB);}
  for(const b of L.B)mlFacade(b);
  for(const r of L.br)mlBridge(r);
  if(L.fount)mlFountain(L.fount[0],L.fount[1],st,pC);
  if(L.pk)mlParking(L.pk,s);
  if(L.lot)mlLot(L.lot,s);
  mlPlaza(L,st);
}
function mlFacade(b){
  const st=LB('stat',b.cx,b.cz),gl=LB('glow',b.cx,b.cz),wm=LB('wall',b.cx,b.cz),bc=C(b.col),ac=C(b.acc),dk=C('#26282d'),lux=b.kind==='lux',mall=b.kind==='mall';
  const Y1=5.2,T=b.top;wm.ev=lux?3:b.kind==='young'?0:b.kind==='cine'?5:mall?5:2;
  for(let sd=0;sd<4;sd++){const ax=sd<2,fix=sd===0?b.x1:sd===1?b.x0:sd===2?b.z1:b.z0,s0=ax?b.z0:b.x0,s1=ax?b.z1:b.x1,nx=sd===0?1:sd===1?-1:0,nz=sd===2?1:sd===3?-1:0,ops=b.open.filter(o=>o.side===sd);
    // 벽 조각: [s 범위, y 범위]
    const holes=ops.map(o=>({x0:o.c-o.w/2,x1:o.c+o.w/2,z0:o.f===1?0:mlY(o.f),z1:mlY(o.f)+o.y1}));
    const face=(mb,a,c,y0,y1,col,us,vs,off)=>{const e=off||0;   // 바깥을 보는 면
      if(sd===0)mb.face(fix+e,y0,c,0,0,-1,0,1,0,c-a,y1-y0,col,us,vs,-c*us,y0*vs);else if(sd===1)mb.face(fix-e,y0,a,0,0,1,0,1,0,c-a,y1-y0,col,us,vs,a*us,y0*vs);
      else if(sd===2)mb.face(a,y0,fix+e,1,0,0,0,1,0,c-a,y1-y0,col,us,vs,a*us,y0*vs);else mb.face(c,y0,fix-e,-1,0,0,0,1,0,c-a,y1-y0,col,us,vs,-c*us,y0*vs);};
    const bar=(a,c,y0,y1,t,col,o,mb)=>{const lo=-0.02,p0=fix+(nx+nz)*lo,p1=fix+(nx+nz)*t,q=ax?{x0:Math.min(p0,p1),x1:Math.max(p0,p1),z0:a,z1:c}:{x0:a,x1:c,z0:Math.min(p0,p1),z1:Math.max(p0,p1)};aptBox(mb||st,q,y0,y1,col,o);};
    for(const r of mlCut({x0:s0,x1:s1,z0:Y1,z1:T},holes))face(wm,r.x0,r.x1,r.z0,r.z1,WHITE,1/12,1/24);
    // 돌 기둥 · 층 띠
    const n=Math.max(3,Math.round((s1-s0)/(lux?6.5:mall?13:9))),seg=(s1-s0)/n;
    for(let k=0;k<=n;k++){const c=s0+seg*k,hw=lux?0.35:0.6;if(ops.some(o=>o.br&&Math.abs(o.c-c)<o.w/2+hw))continue;bar(Math.max(s0-0.3,c-hw),Math.min(s1+0.3,c+hw),Y1-0.2,T+0.6,0.4,bc);}
    for(let f=2;f<=b.nf;f++){const y=mlY(f);if(lux&&f%2)continue;for(const r of mlCut({x0:s0,x1:s1,z0:y-0.75,z1:y+(mall?1.4:0.35)},holes))bar(r.x0,r.x1,r.z0,r.z1,0.22,f===2||mall?bc:bc.clone().multiplyScalar(0.92));}
    for(const [y0,y1,t,c] of [[T-0.2,T+1.25,0.6,bc],[T+1.25,T+1.45,0.75,ac],[Y1-0.9,Y1,0.9,bc],[Y1-1.0,Y1-0.9,0.95,ac]])for(const r of mlCut({x0:s0-t,x1:s1+t,z0:y0,z1:y1},holes))bar(r.x0,r.x1,r.z0,r.z1,t,c);
    // 백화점다운 돌 외벽: 칸 셋 중 둘은 창 없는 돌판 (가로 줄눈), 하나는 유리 세로 띠
    if(b.kind==='dept'||b.kind==='mall'){const pc=bc.clone().lerp(WHITE,b.id==='byeol'?0.03:0.16),jc=bc.clone().multiplyScalar(0.7);for(let k=0;k<n;k++){if(k%3===1)continue;const a=s0+seg*k+0.55,c=s0+seg*(k+1)-0.55;
        for(const r of mlCut({x0:a,x1:c,z0:Y1+0.4,z1:T-0.3},holes.map(h=>({...h,x0:h.x0-0.4,x1:h.x1+0.4,z0:h.z0-0.4,z1:h.z1+0.4})))){bar(r.x0,r.x1,r.z0,r.z1,0.24,pc);for(let y=r.z0+1.6;y<r.z1-0.4;y+=2.5)bar(r.x0,r.x1,y,y+0.07,0.26,jc);}}}
    // 1층: 기둥 사이 진열창 (안쪽 불빛 · 마네킹)
    for(const r of mlCut({x0:s0,x1:s1,z0:0,z1:Y1-1},holes))face(st,r.x0,r.x1,r.z0+SIDE_H*0,r.z1,dk,0,0);
    for(let k=0;k<n;k++){const a=s0+seg*k+0.85,c=s0+seg*(k+1)-0.85;if(ops.some(o=>o.f===1&&o.c+o.w/2>a-0.3&&o.c-o.w/2<c+0.3))continue;
      const h=hash2(k+sd*17,b.site.i0*3+b.n,91),w=lux?new THREE.Color(1.5,1.2,0.75):new THREE.Color(1.15,1.05,0.88);face(gl,a,c,0.75,Y1-1.35,w.multiplyScalar(0.55+h*0.2),0,0,0.04);
      const m=Math.max(1,Math.floor((c-a)/2.2));for(let q=0;q<m;q++){const p=a+(c-a)*(q+0.5)/m,h2=hash2(q+k*7,sd+b.n*5,92),cc=C(['#d94841','#22303f','#e8d8b0','#3e7cb1','#f15bb5','#5aa469','#f4f4f0','#c9a227'][Math.floor(h2*8)]);
        bar(p-0.22,p+0.22,1.15,1.75,0.16,cc);bar(p-0.17,p+0.17,0.75,1.16,0.13,C('#2a2d36'));bar(p-0.11,p+0.11,1.8,2.05,0.13,C('#e9d8c6'));
        if(h2>0.6)bar(p+0.5,p+0.95,0.75,1.2+h2*0.3,0.14,ac);}
      bar(a,c,0.55,0.75,0.2,bc);}
    // 문: 틀 + 차양 + 차 막는 말뚝
    for(const o of ops)if(o.door){const w=o.w/2;bar(o.c-w-0.5,o.c-w,0,Y1-0.9,0.7,bc);bar(o.c+w,o.c+w+0.5,0,Y1-0.9,0.7,bc);if(o.y1<4.1)bar(o.c-w,o.c+w,o.y1+0.18,Y1-0.9,0.3,bc);
        bar(o.c-w-1.4,o.c+w+1.4,Y1-0.95,Y1-0.65,3.4,C('#34363c'),{bottom:true,top:ac});bar(o.c-w-0.8,o.c+w+0.8,Y1-1.0,Y1-0.95,3.0,new THREE.Color(1.9,1.7,1.25),{bottom:true},gl);
        for(let q=-w;q<=w+0.01;q+=2){const x=o.x+nx*4.4+(ax?0:q),z=o.z+nz*4.4+(ax?q:0);st.box(x,SIDE_H+0.45,z,0.22,0.9,0.22,C('#4a4d54'),{top:ac});const bd=addStatic(new Body({shape:'circle',r:0.13,x,z,h:1.05,kind:'pole',static:true}));if(bd)bd.carOnly=true;}
        const mt={x0:o.x-(ax?2.2:w),x1:o.x+(ax?2.2:w),z0:o.z-(ax?w:2.2),z1:o.z+(ax?w:2.2)};if(nx>0)mt.x0=o.x;if(nx<0)mt.x1=o.x;if(nz>0)mt.z0=o.z;if(nz<0)mt.z1=o.z;st.flat(mt.x0,mt.z0,mt.x1,mt.z1,SIDE_H+0.02,C('#5a2326'));}
    // 벽 충돌 (지하 바닥부터 옥상 난간까지, 문 · 다리 자리는 비운다)
    for(const r of mlCut({x0:s0,x1:s1,z0:mlY(0)-0.5,z1:T+1.25},holes.map(h=>({...h,z0:(h.z0===0?mlY(1):h.z0)-0.1})))){const t=0.5,q=ax?{x0:sd===0?fix-t:fix,x1:sd===0?fix:fix+t,z0:r.x0,z1:r.x1}:{x0:r.x0,x1:r.x1,z0:sd===2?fix-t:fix,z1:sd===2?fix:fix+t};aptStatic(q,r.z0,r.z1,'bldg',{mall:b.id});}
  }
  // 옥상 바닥 (에스컬레이터 자리는 비움) + 난간 안쪽
  const esc=mlRect(b,b.eu0,b.eu1,b.ea,b.eb);for(const r of mlCut(b,[esc]))st.flat(r.x0,r.z0,r.x1,r.z1,T-0.05,C('#8b8f86'));
  for(const [a,c,e,g,r] of [[b.x0,b.x1,b.z0,b.z0+0.35,0],[b.x0,b.x1,b.z1-0.35,b.z1,0],[b.x0,b.x0+0.35,b.z0,b.z1,0],[b.x1-0.35,b.x1,b.z0,b.z1,0]])aptBox(st,{x0:a,x1:c,z0:e,z1:g},T-0.05,T+1.22,bc);
  mlRoof(b,st,gl);
}
function mlRoof(b,st,gl){const T=b.top,R=(u0,u1,v0,v1)=>mlRect(b,u0,u1,v0,v1),W=b.W/2-2.2,D=b.D,g=C('#5f8f45'),wood=C('#a07850'),wh=C('#eeeae0'),dk=C('#3c4046');
  const box=(u0,u1,v0,v1,y0,y1,c,o)=>aptBox(st,R(u0,u1,v0,v1),T+y0,T+y1,c,o),sol=(u0,u1,v0,v1,h)=>aptStatic(R(u0,u1,v0,v1),T,T+h,'prop');
  const hu=b.AW/2+2.2,va=b.va0-2.2,vb=b.va1+2.2;
  for(const [a,c,e,f] of [[-W,-hu-2.2,2.2,D-2.2],[hu+2.2,W,2.2,D-2.2]]){box(a,c,e,f,0,0.12,g,{});let k=0;const w=c-a;
    for(let v=e+3;v<f-2;v+=6.5){const u=a+w*(0.25+0.5*hash2(k,b.n+b.site.i0,93)),p=mlP(b,u,v);addTree(p[0],p[1],0.62+hash2(k,b.n,94)*0.3,T);k++;}
    for(let v=e+5.5;v<f-4;v+=9){const u=Math.abs(a)<Math.abs(c)?a:c,q=u<0?1:-1;box(u+(q>0?0.2:-0.9),u+(q>0?0.9:-0.2),v-1.1,v+1.1,0.42,0.52,wood);box(u+(q>0?0.35:-0.75),u+(q>0?0.75:-0.35),v-0.9,v+0.9,0,0.42,dk);sol(u+(q>0?0.2:-0.9),u+(q>0?0.9:-0.2),v-1.1,v+1.1,0.5);}}
  // 나무 데크 길
  for(const [a,c,e,f] of [[-hu-2.2,hu+2.2,0.6,va],[-hu-2.2,hu+2.2,vb,D-0.6]])box(a,c,e,f,0,0.03,wood);
  // 파고라 (뒤쪽) + 줄 전구
  {const v0=vb+1.2,v1=Math.min(D-2.4,v0+5),u0=-6,u1=6;for(const u of [u0,0,u1])for(const v of [v0,v1]){box(u-0.12,u+0.12,v-0.12,v+0.12,0,2.8,wh);sol(u-0.12,u+0.12,v-0.12,v+0.12,2.8);}for(let v=v0-0.4;v<=v1+0.4;v+=0.8)box(u0-0.5,u1+0.5,v-0.06,v+0.06,2.8,2.95,wh);
    for(let u=u0;u<=u1;u+=1.5)aptBox(gl,R(u-0.07,u+0.07,v0-0.07,v0+0.07),T+2.55,T+2.72,new THREE.Color(2.6,2.0,1.0));}
  // 가운데 천창 (홀 위) — 안에서는 밝은 하늘 천장으로 보인다
  {const a=b.eu1+0.8,c=b.AW/2-0.4,e=b.va0+1,f=b.va1-1;box(a,c,e,f,0,0.9,dk,{top:C('#9fc4d8')});sol(a,c,e,f,1.0);for(let u=a+2;u<c;u+=2.4)box(u-0.06,u+0.06,e,f,0.9,1.02,wh);}
  // 에스컬레이터 지붕 집
  {const a=b.eu0-0.5,c=b.eu1+0.5;for(const [p,q] of [[a,b.ea-2],[c,b.ea-2],[a,b.eb+2.4],[c,b.eb+2.4]]){box(p-0.12,p+0.12,q-0.12,q+0.12,0,3.1,dk);}box(a-0.4,c+0.4,b.ea-2.6,b.eb+3,3.1,3.3,dk,{bottom:true});}
}
function mlBridge(r){const st=LB('stat',(r.x0+r.x1)/2,(r.z0+r.z1)/2),gl=LB('glow',(r.x0+r.x1)/2,(r.z0+r.z1)/2),fr=C('#dfe5ea'),dk=C('#5b636d'),y=r.y,X=r.ax==='x';
  aptBox(st,r,y-0.7,y,fr,{bottom:true,top:C('#c9b99c')});aptBox(st,r,y+3.4,y+3.75,fr,{bottom:true});
  for(const s of [0,1]){const q=X?{x0:r.x0,x1:r.x1,z0:s?r.z1-0.18:r.z0,z1:s?r.z1:r.z0+0.18}:{x0:s?r.x1-0.18:r.x0,x1:s?r.x1:r.x0+0.18,z0:r.z0,z1:r.z1};aptBox(st,q,y,y+0.55,fr);aptBox(st,q,y+1.05,y+1.12,dk);aptStatic(q,y-0.5,y+3.5,'bldg');
    const L0=X?r.x0:r.z0,L1=X?r.x1:r.z1,n=Math.max(2,Math.round((L1-L0)/2.6));for(let k=0;k<=n;k++){const c=L0+(L1-L0)*k/n,p=X?{x0:c-0.09,x1:c+0.09,z0:q.z0,z1:q.z1}:{x0:q.x0,x1:q.x1,z0:c-0.09,z1:c+0.09};aptBox(st,p,y+0.5,y+3.4,dk);}
    const e=X?{x0:r.x0,x1:r.x1,z0:s?r.z1-0.01:r.z0-0.05,z1:s?r.z1+0.05:r.z0+0.01}:{x0:s?r.x1-0.01:r.x0-0.05,x1:s?r.x1+0.05:r.x0+0.01,z0:r.z0,z1:r.z1};aptBox(gl,e,y-0.32,y-0.2,new THREE.Color(0.5,1.5,2.2));}
  const m=X?{x0:r.x0,x1:r.x1,z0:(r.z0+r.z1)/2-0.15,z1:(r.z0+r.z1)/2+0.15}:{x0:(r.x0+r.x1)/2-0.15,x1:(r.x0+r.x1)/2+0.15,z0:r.z0,z1:r.z1};aptBox(gl,m,y+3.32,y+3.38,new THREE.Color(2.1,2.0,1.7),{bottom:true});}
function mlFountain(x,z,st,pc){const w=C('#3f8fb0'),e=C('#cfc6b6');
  st.geom(new THREE.CylinderGeometry(7.2,7.5,0.55,28),M4(x,SIDE_H+0.27,z),(ly)=>ly>0.2?pc:e);st.geom(new THREE.CylinderGeometry(6.6,6.6,0.06,28),M4(x,SIDE_H+0.56,z),w);
  st.geom(new THREE.CylinderGeometry(2.4,2.8,1.0,20),M4(x,SIDE_H+0.95,z),e);st.geom(new THREE.CylinderGeometry(2.1,2.1,0.05,20),M4(x,SIDE_H+1.47,z),w);st.geom(new THREE.CylinderGeometry(0.4,0.6,1.4,12),M4(x,SIDE_H+2.1,z),e);
  const gl=LB('glow',x,z);for(let k=0;k<12;k++){const a=k/12*6.2832;gl.box(x+Math.cos(a)*5.6,SIDE_H+0.6,z+Math.sin(a)*5.6,0.3,0.06,0.3,new THREE.Color(0.7,1.7,2.4));}
  addStatic(new Body({shape:'circle',r:7.4,x,z,h:0.75,kind:'bench',static:true}));}
function mlBench(st,x,z,ax){st.box(x,SIDE_H+0.45,z,ax?2.4:0.65,0.1,ax?0.65:2.4,C('#8a6238'));for(const s of [-0.85,0.85])st.box(x+(ax?s:0),SIDE_H+0.2,z+(ax?0:s),ax?0.1:0.5,0.4,ax?0.5:0.1,COL.steel);addStatic(new Body({shape:'box',hw:ax?1.2:0.33,hl:ax?0.33:1.2,x,z,h:0.6,kind:'bench',static:true}));}
function mlPlaza(L,st){const [fx,fz]=L.fount||[L.cx,L.cz];
  if(L.fount){for(const [dx,dz,ax] of [[-10.5,0,0],[10.5,0,0],[0,-10.5,1],[0,10.5,1],[-10.5,14,0],[10.5,14,0]]){if(fz+dz<L.z1-6)mlBench(st,fx+dx,fz+dz,ax);}}
  // 화단 + 나무
  const pot=(x,z,s)=>{st.box(x,SIDE_H+0.3,z,2.2,0.6,2.2,C('#a89c8c'),{top:C('#4a3626')});addStatic(new Body({shape:'box',hw:1.1,hl:1.1,x,z,h:0.75,kind:'bench',static:true}));addTree(x,z,s,SIDE_H+0.4);};
  if(L.pk){for(const dx of [-30,30])for(let k=0;k<5;k++)pot(L.cx+dx,L.cz-14+k*22,0.95);for(const dx of [-17,17])for(const dz of [36,58,78])pot(L.cx+dx,L.cz+dz,0.85);
    for(const sx of [-1,1])for(let k=0;k<3;k++)pot(L.cx+sx*(58+k*13),L.cz-80,1.0);
    // 남쪽 정문 기둥
    for(const sx of [-1,1]){const x=L.cx+sx*20,z=L.z1-6;st.box(x,4.2,z,2.2,8.1,2.2,C('#e9dfcd'));st.box(x,8.4,z,2.7,0.4,2.7,C('#c9a24a'));aptStatic({x0:x-1.1,x1:x+1.1,z0:z-1.1,z1:z+1.1},0,8,'bldg');}
    st.box(L.cx,8.0,L.z1-6,38,1.7,0.7,C('#2b2e34'),{bottom:true});
    for(const [x,z,a] of [[-26,20,0],[26,20,0],[-26,50,0],[26,50,0],[-12,86,0],[12,86,0],[-44,-70,0],[44,-70,0]])addLamp(L.cx+x,L.cz+z,x<0?Math.PI/2:-Math.PI/2);}
  else if(L.lot){for(let k=0;k<5;k++)pot(L.x0+12+k*13,L.z1-34,0.9);for(const [x,z] of [[L.x0+14,L.z1-10],[L.x0+40,L.z1-10],[L.cx+6,L.z1-28]])addLamp(x,z,0);}
  else{for(const s of [-1,1])for(const e of [0.5,0.92]){const x=L.cx+s*(L.x1-L.x0)/2*e*0.96;if(Math.abs(x-L.cx)>8)pot(x,L.z1-3.2,0.7);}}
}
function mlParkedCar(st,x,z,y,ax,h){const c=C(APT_CARC[Math.floor(h*APT_CARC.length)%APT_CARC.length]),hx=ax?2.2:0.9,hz=ax?0.9:2.2;st.box(x,y+0.55,z,hx*2,0.7,hz*2,c);st.box(x,y+1.12,z,hx*2*(ax?0.5:0.85),0.5,hz*2*(ax?0.85:0.5),C('#2a3038'),{top:c});
  for(const s of [-1,1])for(const e of [-1,1])st.box(x+(ax?s*1.35:e*0.82),y+0.3,z+(ax?e*0.82:s*1.35),ax?0.6:0.2,0.6,ax?0.2:0.6,C('#141416'));
  addStatic(new Body({shape:'box',hw:hx,hl:hz,x,z,y,h:1.5,kind:'prop',static:true}));}
function mlLot(p,s){const st=LB('stat',p.x0,p.z0);st.flat(p.x0,p.z0,p.x1,p.z1,SIDE_H+0.02,COL.lot);let k=0;
  for(const [za,zb] of [[p.z0,p.z0+5.2],[p.z1-5.2,p.z1]])for(let x=p.x0+0.4;x<p.x1-2.7;x+=2.8){st.flat(x,za,x+0.1,zb,SIDE_H+0.03,COL.line);if(hash2(k++,s.i0,95)<0.55)mlParkedCar(st,x+1.45,(za+zb)/2,SIDE_H,0,hash2(k,s.j0,96));}}
function mlParking(p,s){const st=LB('stat',(p.x0+p.x1)/2,(p.z0+p.z1)/2),gl=LB('glow',(p.x0+p.x1)/2,(p.z0+p.z1)/2),q=mlPkRamp(p),conc=C('#a5a39d'),fl=C('#5a5c61'),yel=C('#e9b81e'),ln=C('#d8d4c8'),wallC=C('#c9c5bb');
  const rampR={x0:q.x0,x1:q.x1,z0:q.b,z1:q.a},yk=k=>SIDE_H+k*ML_PH;
  st.flat(p.x0,p.z0,p.x1,p.z1,SIDE_H+0.01,fl);
  for(let k=1;k<=3;k++)for(const r of mlCut(p,[rampR]))aptBox(st,r,yk(k)-0.32,yk(k),conc,{bottom:true,top:fl});
  for(let k=0;k<3;k++){const a=yk(k),c=yk(k+1);xq(st,[q.x0,a+0.01,q.a],[q.x1,a+0.01,q.a],[q.x1,c+0.01,q.b],[q.x0,c+0.01,q.b],C('#6b6d72'),[0,1,0],false);
    xq(st,[q.x0,a-0.25,q.a],[q.x1,a-0.25,q.a],[q.x1,c-0.25,q.b],[q.x0,c-0.25,q.b],conc,[0,-1,0],false);
    for(let m=1;m<7;m++){const t=m/7,z=q.a+(q.b-q.a)*t;st.box((q.x0+q.x1)/2,a+ML_PH*t+0.03,z,0.16,0.03,1.6,yel);}}
  // 난간 · 벽: 층마다 둘레, 경사로 옆 (낮은 벽)
  const wall=(x0,x1,z0,z1,y0,h,col)=>{const r={x0,x1,z0,z1};aptBox(st,r,y0,y0+h,col||wallC);aptStatic(r,y0-0.1,y0+h+0.3,'prop');};
  for(let k=0;k<=3;k++){const y=yk(k);wall(p.x0,p.x0+0.3,p.z0,p.z1,y,1.05);wall(p.x1-0.3,p.x1,p.z0,p.z1,y,1.05);wall(p.x0,p.x1,p.z0,p.z0+0.3,y,1.05);
    if(k===0){wall(p.x0,p.x0+10,p.z1-0.3,p.z1,y,1.05);wall(p.x0+26,p.x1,p.z1-0.3,p.z1,y,1.05);wall(q.x0,q.x1,q.b-0.3,q.b,y,2.2);}else wall(p.x0,p.x1,p.z1-0.3,p.z1,y,1.05);
    wall(q.x1,q.x1+0.3,q.b,q.a,y,1.0,yel);if(k===3)wall(q.x0,q.x1,q.a,q.a+0.3,y,1.0,yel);}
  for(let k=0;k<3;k++)for(let m=0;m<6;m++){const t0=m/6,t1=(m+1)/6,z0=q.a+(q.b-q.a)*t1,z1=q.a+(q.b-q.a)*t0;aptStatic({x0:q.x1,x1:q.x1+0.3,z0,z1},yk(k)+ML_PH*t0,yk(k)+ML_PH*t1+0.9,'prop');}
  // 기둥 · 칸 · 세워 둔 차 · 등
  const cols=[p.x0+21,p.x1-0.6],z0=p.z0+14,z1=p.z1-12;
  for(let k=0;k<4;k++){const y=yk(k);
    for(const xc of cols){if(k<3)for(let z=z0;z<=z1;z+=8.4){aptBox(st,{x0:xc-0.35,x1:xc+0.35,z0:z-0.35,z1:z+0.35},y,y+ML_PH-0.32,conc);aptBox(st,{x0:xc-0.37,x1:xc+0.37,z0:z-0.37,z1:z+0.37},y,y+0.8,yel,{noTop:true});aptStatic({x0:xc-0.35,x1:xc+0.35,z0:z-0.35,z1:z+0.35},y,y+ML_PH-0.4,'prop');}}
    let n=0;for(const [xa,xb] of [[p.x0+15.6,p.x0+20.6],[p.x0+21.4,p.x0+26.4],[p.x1-6.3,p.x1-1.3]])for(let z=z0+0.6;z<z1-2.6;z+=2.8){st.flat(xa,z,xb,z+0.1,y+0.03,ln);if(hash2(n++*7+k,s.i0+Math.round(xa),97)<0.5)mlParkedCar(st,(xa+xb)/2,z+1.45,y,1,hash2(n,k,98));}
    if(k<3)for(const x of [p.x0+12,p.x0+30])for(let z=p.z0+6;z<p.z1-4;z+=8)gl.face(x-0.12,yk(k+1)-0.36,z,1,0,0,0,0,1,0.24,3,new THREE.Color(2.0,2.1,1.9));}
  // 바깥 세로 루버 + 조명 띠
  for(let z=p.z0+1;z<p.z1;z+=2.4)aptBox(st,{x0:p.x1,x1:p.x1+0.25,z0:z,z1:z+0.35},3.2,yk(3)+1.4,C('#d8dde0'));
  for(let k=1;k<=3;k++)aptBox(gl,{x0:p.x0-0.06,x1:p.x0,z0:p.z0,z1:p.z1},yk(k)-0.22,yk(k)-0.1,new THREE.Color(0.4,1.2,2.4));
  aptBox(st,{x0:p.x0+10,x1:p.x0+26,z0:p.z1-0.1,z1:p.z1+0.5},2.9,3.7,C('#2b2e34'),{bottom:true});
}
function roadSeg(i,j,di,dj){
  if(di<0)return roadSeg(i-1,j,1,0);if(dj<0)return roadSeg(i,j-1,0,1);
  if(i<0||j<0||i+di>NB||j+dj>NB)return false;if(prkNoRoad(i,j,di,dj))return false;if(rvNoRoad(i,j,di,dj))return false;
  if(dj===1?(i>REALZ.I0&&i<REALZ.I1&&j>=REALZ.J0&&j<REALZ.J1):(j>REALZ.J0&&j<REALZ.J1&&i>=REALZ.I0&&i<REALZ.I1))return false;
  if(dj===1){if(j>=RJ0&&j<=RJ1)return BRIDGE_SET.has(i);if(mallNoRoad(i,j,1))return false;if(i>0){const h=hillAtB(i,j);if(h&&h.i0===i-1&&!h.tunnel)return false;const ax=aptxAtB(i,j);if(ax&&ax.i0===i-1)return false;}return true;}
  if(j>RJ0&&j<=RJ1)return false;if(mallNoRoad(i,j,0))return false;
  if(j>0){const h=hillAtB(i,j);if(h&&h.j0===j-1)return false;const ax=aptxAtB(i,j);if(ax&&ax.j0===j-1)return false;}return true;
}
const DIRS4=[[1,0],[-1,0],[0,1],[0,-1]];
function nodeOK(i,j){for(const [di,dj] of DIRS4)if(roadSeg(i,j,di,dj))return true;return false;}
function bridgeAt(x){const i=Math.round((x-rc(0))/PITCH),B=BRIDGE_SET.get(i);return B&&Math.abs(x-rc(i))<brW(i)?B:null;}
function landOld(x,z){return x>-OC&&x<OC&&z>-OC&&z<OC;}
function isLand(x,z){return x>-XW&&x<XW&&z>-XW&&z<XW&&!(z>RZ0&&z<RZ1);}
function onDeck(x,z){return z>RB0-0.5&&z<RB1+0.5&&!!bridgeAt(x);}
function hillH(x,z,H){if(!H)H=mergeXZ(x,z);if(!H)return 0;const dx=x-H.x,dz=z-H.z;const r=Math.hypot(dx,dz)/H.R;if(r>=1)return 0;
  const s=HIL_FLAT()?1-r*r*(3-2*r):hilDome(r);return H.H*s*(1+(HIL_FLAT()?0.07:0.045)*Math.sin(dx*0.11+1.3)*Math.cos(dz*0.09)*Math.min(1,r*4));}
const DN_N=[['은평','서대문','종로','성북','강북','도봉','노원'],['마포','신촌','중구','동대문','성동','중랑','광진']];
const DN_S=[['강서','양천','영등포','동작','반포','강남','송파','강동'],['김포','구로','금천','관악','서초','개포','가락','하남']];
function districtAt(x,z,y){
  {const mn=mallName(x,z,y);if(mn)return mn;}
  {const xn=xwayName(x,z,y);if(xn)return xn;}
  if(inRealZ(x,z))return hilArea(x,z)||realArea(x,z);
  if(landOld(x,z))return '구도심';
  {const pk=prkAt(x,z);if(pk)return pk.name;}
  if(!isLand(x,z)){if(Math.abs(x)>XW||Math.abs(z)>XW)return '바다';const B=z>RB0&&z<RB1?bridgeAt(x):null;return B?B.name:'한강';}
  if(z>RZ1&&z<RB1)return '한강공원';
  const m=mergeXZ(x,z);if(m)return m.name;
  const i=bIdx(x),j=bIdx(z);
  if(Math.abs(i-59)<=1&&Math.abs(j-80)<=1)return '여의도';
  if(z<RZ0){const band=j<54?0:1;return DN_N[band][clamp(Math.floor(i/(NB/7)),0,6)];}
  return DN_S[j<108?0:1][clamp(Math.floor(i/(NB/8)),0,7)];
}
class MB{
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.e=null;this.ev=0;}
  face(ox,oy,oz,rx,ry,rz,ux,uy,uz,w,h,col,us=0,vs=0,u0=0,v0=0){
    const nx=ry*uz-rz*uy,ny=rz*ux-rx*uz,nz=rx*uy-ry*ux;
    const bx=ox+rx*w,by=oy+ry*w,bz=oz+rz*w,cx=bx+ux*h,cy=by+uy*h,cz=bz+uz*h,dx=ox+ux*h,dy=oy+uy*h,dz=oz+uz*h;
    this.p.push(ox,oy,oz,bx,by,bz,cx,cy,cz,ox,oy,oz,cx,cy,cz,dx,dy,dz);
    for(let i=0;i<6;i++){this.n.push(nx,ny,nz);this.c.push(col.r,col.g,col.b);}
    if(this.e)for(let i=0;i<6;i++)this.e.push(this.ev);
    const U1=u0+w*us,V1=v0+h*vs;
    this.u.push(u0,v0,U1,v0,U1,V1,u0,v0,U1,V1,u0,V1);
  }
  box(cx,cy,cz,sx,sy,sz,col,o={}){
    const hx=sx/2,hy=sy/2,hz=sz/2,us=o.us||0,vs=o.vs||0,v0=(cy-hy)*vs;
    this.face(cx+hx,cy-hy,cz+hz,0,0,-1,0,1,0,sz,sy,col,us,vs,0,v0);
    this.face(cx-hx,cy-hy,cz-hz,0,0,1,0,1,0,sz,sy,col,us,vs,0,v0);
    this.face(cx-hx,cy-hy,cz+hz,1,0,0,0,1,0,sx,sy,col,us,vs,0,v0);
    this.face(cx+hx,cy-hy,cz-hz,-1,0,0,0,1,0,sx,sy,col,us,vs,0,v0);
    if(!o.noTop)this.face(cx-hx,cy+hy,cz+hz,1,0,0,0,0,-1,sx,sz,o.top||col);
    if(o.bottom)this.face(cx-hx,cy-hy,cz-hz,1,0,0,0,0,1,sx,sz,col);
  }
  flat(x0,z0,x1,z1,y,col){this.face(x0,y,z1,1,0,0,0,0,-1,x1-x0,z1-z0,col);}
  geom(g,m,col){
    const ng=g.index?g.toNonIndexed():g;const pos=ng.attributes.position,nor=ng.attributes.normal;
    const v=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(m);
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i);const ly=v.y;v.applyMatrix4(m);this.p.push(v.x,v.y,v.z);
      const cc=typeof col==='function'?col(ly,v):col;this.c.push(cc.r,cc.g,cc.b);
      v.fromBufferAttribute(nor,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.u.push(0,0);
    }
  }
  build(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));
    if(this.e)g.setAttribute('fstyle',new THREE.Float32BufferAttribute(this.e,1));
    g.computeBoundingSphere();return g;
  }
}
const M4=(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(s,s,s));
let bodyId=1,pairStamp=1,qStamp=1;
class Body{
  constructor(o){
    this.id=bodyId++;this.kind=o.kind||'prop';this.ref=o.ref||null;
    this.shape=o.shape||'box';this.hw=o.hw||0.5;this.hl=o.hl||0.5;this.r=o.r||0.5;
    this.x=o.x||0;this.z=o.z||0;this.a=o.a||0;this.vx=0;this.vz=0;this.w=0;
    this.y=o.y||0;this.vy=0;this.h=o.h||1;this.grounded=true;this.air=0;
    this.px=this.x;this.pz=this.z;this.pa=this.a;this.py=this.y;
    this.static=!!o.static;this.e=o.e??0.2;this.mu=o.mu??0.5;this.gf=o.gf??0.7;
    this.bound=this.shape==='box'?Math.hypot(this.hw,this.hl):this.r;
    this.sleep=0;this.asleep=!!o.asleep;this.inactive=false;this.gone=false;
    this.ps=0;this.ss=0;this.qs=0;this.cap=o.cap||0;
    this.setMass(o.m||1);
  }
  setMass(m){this.m=m;if(this.static){this.invM=0;this.invI=0;return;}this.invM=1/m;
    const I=this.shape==='box'?m*((2*this.hw)**2+(2*this.hl)**2)/12:0.5*m*this.r*this.r;this.invI=1/I;}
  wake(){this.asleep=false;this.sleep=0;}
}
const bodies=[],statics=[];
const CELL=8;
const ckey=(ix,iz)=>(ix+2000)*8192+(iz+2000);
const sgrid=new Map();
const ramps=[];
const SIDE_H=0.15;
const WHITE=C('#ffffff');
const FAC=[
  {wall:'#5f6d80',frame:'#39424f',glass:'#2f425a',lit:['#ffe0b0','#fff1d8','#cfe4ff'],litP:0.3,mx:6,my:10,mull:1,spandrel:'#46505f',rough:0.06,metal:0.75},
  {wall:'#8a4a38',frame:'#ebe3d3',glass:'#1c2430',lit:['#ffcf7a','#ffb45c','#ffe2a6'],litP:0.38,mx:30,my:26,brick:1,sill:1,ac:1,rough:0.14,metal:0.35},
  {wall:'#c8bfac',frame:'#8e8676',glass:'#273039',lit:['#fff0c4','#ffe6ae'],litP:0.34,mx:14,my:30,band:1,rough:0.1,metal:0.45},
  {wall:'#2a303e',frame:'#1a1e27',glass:'#36506f',lit:['#a8dcff','#d8ecff','#ffe7bd'],litP:0.3,mx:10,my:12,fins:1,rough:0.05,metal:0.8},
  {wall:'#e4ded0',frame:'#bdb6a6',glass:'#2d3945',lit:['#ffe4b0','#fff0d4','#ffcf8c'],litP:0.46,mx:12,my:34,balcony:1,rough:0.1,metal:0.4},
  {wall:'#34495a',frame:'#22303b',glass:'#4c7896',lit:['#d8ecff','#fff2d8','#a9d6ff'],litP:0.24,mx:4,my:5,mull:1,rough:0.04,metal:0.85},
];
const parkBlocks=[],lamps=[],sidePoints=[],pickups=[];
const COL={curb:C('#bdb6aa'),curbTop:C('#d6d0c4'),path:C('#b5a993'),lot:C('#3c3d42'),line:C('#e6e2d6'),yellow:C('#f1b51c'),roof:C('#4c4950'),roof2:C('#6b6660'),parapet:C('#8a857c'),
  trunk:C('#4f3523'),leaf:[C('#36632a'),C('#47752f'),C('#2c5525'),C('#5f8434'),C('#6a7d2e')],dark:C('#22242a'),ramp:C('#d9d2c3'),rampS:C('#e0a820'),wall:C('#7a7470'),bench:C('#7b5433'),steel:C('#3b3e44'),dirt:C('#7d6247'),xwalk:C('#e9e5da')};
const CHN=46,CHW=WORLD/CHN;
function addTree(x,z,s=1,y0=SIDE_H){
  if(CUR&&CUR.lod)return;
  trSkip(42);const H=trAuto(x,z,s,y0);   // 자리만 적는다. 모양은 src/tree.js 가 그린다 (예전 공 나무가 쓰던 난수 42개는 버린다: 뒤 물건이 그대로이게)
  addStatic(new Body({shape:'circle',r:0.3*s,x,z,y:y0-SIDE_H,h:8,kind:'tree',static:true})).tH=H;
}
function addRamp(x,z,a,l,w,H){
  if(CUR&&CUR.lod)return null;
  const r={x,z,a,l,w,H,c:Math.cos(a),s:Math.sin(a),bd:Math.hypot(l,w)/2+0.5};ramps.push(r);if(CUR)CUR.ramps.push(r);
  const hw=w/2,hl=l/2,v=[],n=[],cl=[];const push=(p,nn,cc)=>{v.push(...p);n.push(...nn);cl.push(cc.r,cc.g,cc.b);};
  const seg=8,sl=Math.hypot(l,H),ny=l/sl,nz=-H/sl;
  for(let i=0;i<seg;i++){const z0=-hl+l*i/seg,z1=-hl+l*(i+1)/seg,y0=H*i/seg,y1=H*(i+1)/seg,cc=i%2?COL.rampS:COL.ramp;
    push([-hw,y0,z0],[0,ny,nz],cc);push([hw,y0,z0],[0,ny,nz],cc);push([hw,y1,z1],[0,ny,nz],cc);push([-hw,y0,z0],[0,ny,nz],cc);push([hw,y1,z1],[0,ny,nz],cc);push([-hw,y1,z1],[0,ny,nz],cc);}
  push([hw,0,hl],[0,0,1],COL.wall);push([-hw,0,hl],[0,0,1],COL.wall);push([-hw,H,hl],[0,0,1],COL.wall);push([hw,0,hl],[0,0,1],COL.wall);push([-hw,H,hl],[0,0,1],COL.wall);push([hw,H,hl],[0,0,1],COL.wall);
  push([hw,0,-hl],[1,0,0],COL.wall);push([hw,0,hl],[1,0,0],COL.wall);push([hw,H,hl],[1,0,0],COL.wall);
  push([-hw,0,hl],[-1,0,0],COL.wall);push([-hw,0,-hl],[-1,0,0],COL.wall);push([-hw,H,hl],[-1,0,0],COL.wall);
  const mb=LB('stat',x,z),m=M4(x,0,z,a),nm=new THREE.Matrix3().getNormalMatrix(m),t=new THREE.Vector3();
  // 삼각형마다 0·2·1 순서로 (위 · 바깥에서 보이는 앞면이 되게: 예전엔 감김이 뒤집혀 위에서 보면 면이 사라졌다)
  for(let q=0;q<v.length;q+=9)for(const o of [0,6,3]){const i=q+o;t.set(v[i],v[i+1],v[i+2]).applyMatrix4(m);mb.p.push(t.x,t.y,t.z);t.set(n[i],n[i+1],n[i+2]).applyMatrix3(nm).normalize();mb.n.push(t.x,t.y,t.z);mb.c.push(cl[i/3*3],cl[i/3*3+1],cl[i/3*3+2]);mb.u.push(0,0);}
  const bx=x+Math.sin(a)*(hl+0.25),bz=z+Math.cos(a)*(hl+0.25);
  addStatic(new Body({shape:'box',hw:hw,hl:0.25,x:bx,z:bz,a,h:H*0.5,kind:'rampwall',static:true}));
  return r;
}
function realFrontShut(T,ox,oz,K,x,z,nx,nz){const cb=T.cb;
  for(const d of [1,1.8]){const px=x+nx*d,pz=z+nz*d;let hit=false;for(let i=0;i+5<cb.length;i+=6){const dx=px-(ox+cb[i]*K),dz=pz-(oz+cb[i+1]*K),hw=cb[i+2]*K+0.3,hl=cb[i+3]*K+0.3;if(dx*dx+dz*dz>hw*hw+hl*hl)continue;
      const a=cb[i+4]/10000,c=Math.cos(a),s=Math.sin(a);if(Math.abs(dx*c-dz*s)<hw&&Math.abs(dx*s+dz*c)<hl){hit=true;break;}}if(!hit)return false;}return true;}
function wallBox(mb,cx,cz,w,d,y0,y1,uo,vo){
  const hw=w/2,hd=d/2,h=y1-y0,us=1/12,vs=1/24,v0=vo+y0*vs;UPR.uo=uo;UPR.vo=vo;
  mb.face(cx+hw,y0,cz+hd,0,0,-1,0,1,0,d,h,WHITE,us,vs,uo,v0);
  mb.face(cx-hw,y0,cz-hd,0,0,1,0,1,0,d,h,WHITE,us,vs,uo+0.5,v0);
  mb.face(cx-hw,y0,cz+hd,1,0,0,0,1,0,w,h,WHITE,us,vs,uo+0.25,v0);
  mb.face(cx+hw,y0,cz-hd,-1,0,0,0,1,0,w,h,WHITE,us,vs,uo+0.75,v0);
}
const ssVar=(x,z)=>Math.floor(hash2(Math.round(x),Math.round(z),77)*8);
const SGX_ST=[
 [['dohyeon',1,'#0d4a8f','#ffb400','#f6f9fc','#0d4a8f'],['jua',0,'#15204a','#ffd54a','#f4f6ff','#15204a'],[0,11,'#c81e1e','#ffe14d','#ffd21f','#c81e1e'],['sunflower',7,'#0c5a43','#7ff0bd','#f3faf6','#0c5a43'],['gugi',3,'#1a1230','#b98bff','#f1ebff','#4a2a8a'],['jua',4,'#e0611a','#ffd23f','#fff8ec','#c14a0c'],['dohyeon',9,'#0a6f8f','#ff8a2a','#e9edf0','#0a6f8f'],['bagel',5,'#1b63c4','#ffcf33','#fffbe8','#1b63c4']],
 [['bagel',16,'#8f1410','#ffcf24','#fff3d1','#b8190f'],['jua',5,'#b8390a','#ffb52e','#fff6dd','#b8390a'],['brush',17,'#2a1210','#f2b441','#f7e6c4','#8a1a10'],['yeon',6,'#7a3a12','#e0912f','#f6e6c2','#7a3010'],['gasoek',0,'#c3261b','#ffe14d','#fff3d1','#b8190f'],['dongle',18,'#d8452a','#ffd23f','#fff2d6','#c22a1e'],['gaegu',12,'#24372e','#ffd76a','#f4efe0','#24372e'],['dokdo',10,'#c98a12','#fff0c0','#f8dfa0','#5a2a08']],
 [['hahmlet',7,'#2a1d15','#d9a870','#f3eadb','#3b2618'],['gaegu',2,'#7a4f2c','#fff1d4','#f3eadb','#3b2618'],['song',6,'#1f4a34','#8fbf8a','#eef0dc','#1f4a34'],['orbit',15,'#3a3f46','#e0a040','#c9c6bf','#2b2e33'],['stylish',8,'#8a3f2a','#ffd9a0','#f3eadb','#ffffff'],['pen',12,'#23302b','#ffcf8a','#f3eadb','#23302b'],['dongle',14,'#6a8f7a','#f7efe0','#fffaf0','#3f6a55'],['myeongjo',15,'#5a4634','#8a5a34','#efe8da','#3a2a1e']],
 [['yeon',2,'#4a2c18','#ffe2ae','#f7ecd6','#5a1512'],['brush',13,'#5a1512','#c0271c','#f4ead2','#2a1a12'],['eastsea',10,'#4f5a4a','#ffe9b8','#d9d2b4','#2c2a20'],[0,4,'#7a1512','#f2c14e','#f7ecd6','#7a1512'],['dohyeon',1,'#8a2a14','#f2a53a','#fdf6e6','#8a2a14'],['song',17,'#16110d','#e8c46a','#f7ecd6','#5a1512'],['myeongjo',6,'#4a1210','#b0402a','#f5e8c8','#5a1512'],['brush',8,'#7c3a26','#ffd27a','#f7ecd6','#fff4da']],
 [['dohyeon',1,'#0b6b3a','#1fc068','#f9fdfa','#0a7a40'],['jua',5,'#0a7a40','#ffd0dc','#fffafc','#d0375f'],['sunflower',9,'#2f8f46','#ffb03a','#eef4ee','#2f8f46'],[0,18,'#0a7a40','#ffffff','#e9f7ee','#0a7a40'],['jua',14,'#f08a1a','#fff3d6','#fffdf4','#d8650a'],['dohyeon',11,'#0a7a40','#ffffff','#e4f6ea','#0a7a40'],['sunflower',7,'#0f3f66','#7fd0ff','#f0f7fc','#0f3f66'],[0,0,'#0b5a34','#8ff0b4','#f7fbf8','#0a7a40']],
 [['brush',8,'#5a2a20','#ffb060','#f4e6d2','#fff0dc'],[0,16,'#1c1412','#ffb03a','#f4e6d2','#8c1d10'],['gasoek',0,'#7a1410','#ffcf6a','#f4e6d2','#8c1d10'],['bagel',5,'#c2304a','#ffc2b8','#fff4f0','#b01f3a'],['song',17,'#1d1510','#f0b45a','#f4e6d2','#8c1d10'],['dokdo',3,'#160f0e','#ff7a2e','#f4e6d2','#8c1d10'],['jua',11,'#1a4a8a','#ffe14d','#ffffff','#1a4a8a'],['yeon',2,'#2e2019','#ffb46a','#f4e6d2','#8c1d10']],
 [['jua',14,'#e8641a','#fff6e2','#ffffff','#d23a14'],['gaegu',13,'#8a4a1a','#d23a14','#fbf3dd','#4a2a12'],['bagel',18,'#e0301e','#ffe063','#fff1d8','#d3301a'],['kirang',12,'#2b3a30','#ffe063','#fff6e2','#2b3a30'],['dohyeon',10,'#d9a514','#7a1a10','#ffe9a0','#7a1a10'],['dongle',1,'#1f6a3a','#f0a92c','#fffdf2','#1f5a32'],['jua',11,'#e24a1a','#ffffff','#ffb21a','#a82a08'],['gasoek',3,'#1c0d0b','#ff4a2a','#fff6e2','#d23a14']],
 [['song',17,'#5a0a0e','#ffd34d','#fbeed8','#9c1018'],['brush',16,'#8e0f16','#ffd34d','#fbeed8','#9c1018'],['myeongjo',6,'#8a1216','#c8962e','#fbeed8','#9c1018'],['eastsea',3,'#170c0c','#ff5a3a','#fbeed8','#9c1018'],['yeon',10,'#1c5a52','#ffe2a0','#dcd6b8','#8e1a14'],[0,0,'#a3121a','#ffd34d','#fbeed8','#9c1018'],['hahmlet',8,'#6a2420','#ffd34d','#fbeed8','#ffe6a8'],['gugi',7,'#241014','#ff6a5a','#fbeed8','#9c1018']],
 [['stylish',15,'#3a3338','#d98aa4','#efe6e2','#4a3a42'],['pen',12,'#2d2a34','#ffb7c8','#fbf3f1','#2d2a34'],['jua',1,'#c04a78','#ff9ab8','#fffafb','#b23a68'],['song',6,'#7a2f52','#d08aa4','#fbeff0','#7a2f52'],['dohyeon',10,'#2a5a86','#ffffff','#dfe8ee','#1f3f66'],['gaegu',14,'#d98aa4','#fffafb','#ffffff','#a83a62'],['hahmlet',7,'#231d26','#f0b8c8','#fbf3f1','#8a2f52'],['gugi',3,'#121318','#6ad0ff','#eef2f6','#1c3f6a']]];
const SGX_BD=[[1.22,.97,0,.06],[1.2,.97,0,.1],[1.0,.86,.62,.08],[1.2,.94,0,.05],[1.22,.98,0,.06],[1.12,.92,.1,.06],[1.05,.84,.5,.07],[.92,.97,.15,.05],[1.24,1,.45,.04],[1.18,.96,.3,.07],[1.14,.93,.6,.05],[1.0,.9,.62,.04],[.98,.74,.55,.07],[1.0,.82,.5,.07],[1.14,.96,.35,.05],[1.22,1,.45,.04],[1.2,.93,0,.1],[1.06,.8,.45,.09],[1.1,.92,0,.06]];
const SGX_FR=['#121315','#dedbd3','#3f2c1f','#26332f','#85888c','#2f1614','#1b2438','#b8a684'].map(h=>new THREE.Color(h));
const SGX_K=['#2a2c30','#8b9096','#3a2a1e','#c9c6be','#b8714a','#d9d4c8','#4a4f55','#6a4a34','#e6e2da','#1d4f3c'].map(h=>new THREE.Color(h));
const SGX_C=new THREE.Color();
const SGX_UP=1;
const SGX_WS=['24725','17342','31562','31054','2542','14360','25717','17403','25642','13204675'],SGX_FS=['4160','05210','23017','2075','143','0205','15324','0572','1704','01246703'];
const SGX_KT=[0,2,1,6,3,9,4,10,10,10,9,10,10,10,0,9];
const SGX_AW=['0136','2745','89ab','c5d2','0e1','2f5','347a','25f','6bd','01234567'];
const SGX_PO=['0126','014','0567','014','0','014','014','014','330','02'];
const SGX_AP=[.3,.45,.62,.42,.3,.4,.7,.35,.4,.34];
function sgxH(x,z,s){return hash2(Math.round(x*3),Math.round(z*3),s);}
const SGX_LAST={t:-1};
function sgxShop(t,x,z,first){let r=hash2(Math.round(x),Math.round(z),181)<0.085?8:t;if(!first&&r===SGX_LAST.t)r=(r+1+Math.floor(hash2(Math.round(x),Math.round(z),182)*6))%8;return SGX_LAST.t=r;}
function sgxC(x,z,t){const k=t===41?8:Math.min(9,t>=32?SGX_KT[t-32]:t),W=SGX_WS[k],F=SGX_FS[k],a=sgxH(x,z,84),b=sgxH(x,z,85),c=sgxH(x,z,86);
  return SGX_C.setRGB((+W[Math.floor(a*W.length)]+.5)/9,(+F[Math.floor(b*F.length)]+.5)/9,(Math.floor(c*24)+.5)/25);}
function sgxTile(x,z,rx,rz,w,t){const H=4.2-SIDE_H,c=sgxC(x+rx*w/2,z+rz*w/2,t);
  if(t<8)LB('store',x,z).face(x,SIDE_H,z,rx,0,rz,0,1,0,w,H,c,0.246/w,0.49/H,(t&3)*0.25+0.002,1-((t>>2)+1)*0.5+0.005);
  else LB('rstore',x,z).face(x,SIDE_H,z,rx,0,rz,0,1,0,w,H,c,0.246/w,0.244/H,0.252,0.253);}
function sgxFace(mb,ox,oy,oz,rx,ry,rz,ux,uy,uz,w,h,col,e,X,Y,W,H){const i=1.6,o=mb.ev;mb.ev=e;mb.face(ox,oy,oz,rx,ry,rz,ux,uy,uz,w,h,col,(W-2*i)/2048/w,(H-2*i)/4096/h,(X+i)/2048,1-(Y+H-i)/4096);mb.ev=o;}
function sgxBox(mb,x,y,z,rx,rz,w,h,d,col,bot){const nx=-rz,nz=rx,P=(a,b)=>[x+rx*a+nx*b,z+rz*a+nz*b],a=w/2,b=d/2;let q=P(-a,b);mb.face(q[0],y,q[1],rx,0,rz,0,1,0,w,h,col);q=P(a,-b);mb.face(q[0],y,q[1],-rx,0,-rz,0,1,0,w,h,col);
  q=P(-a,-b);mb.face(q[0],y,q[1],nx,0,nz,0,1,0,d,h,col);q=P(a,b);mb.face(q[0],y,q[1],-nx,0,-nz,0,1,0,d,h,col);q=P(-a,b);mb.face(q[0],y+h,q[1],rx,0,rz,-nx,0,-nz,w,d,col);
  if(bot){q=P(-a,-b);mb.face(q[0],y,q[1],rx,0,rz,nx,0,nz,w,d,col);}}
function sgxRod(mb,x,y,z,rx,rz,w,h,d,col){const nx=-rz,nz=rx,a=w/2,b=d/2;mb.face(x-rx*a-nx*b,y,z-rz*a-nz*b,nx,0,nz,0,1,0,d,h,col);mb.face(x+rx*a+nx*b,y,z+rz*a+nz*b,-nx,0,-nz,0,1,0,d,h,col);mb.face(x-rx*a-nx*b,y,z-rz*a-nz*b,rx,0,rz,nx,0,nz,w,d,col);}
function sgxBlade(st,sg,P,rx,rz,s,d0,y,w,h,th,e,X,Y,W,H,round){const nx=-rz,nz=rx,k=SGX_K[0],D=d0+w,m=th/2;
  let q=P(s+m,D);sgxFace(sg,q[0],y,q[1],-nx,0,-nz,0,1,0,w,h,WHITE,e,X,Y,W,H);q=P(s-m,d0);sgxFace(sg,q[0],y,q[1],nx,0,nz,0,1,0,w,h,WHITE,e,X,Y,W,H);
  if(!round){q=P(s-m,D);st.face(q[0],y,q[1],rx,0,rz,0,1,0,th,h,k);q=P(s-m,D);st.face(q[0],y+h,q[1],rx,0,rz,-nx,0,-nz,th,w,k);q=P(s-m,d0);st.face(q[0],y,q[1],rx,0,rz,nx,0,nz,th,w,k);}
  for(const yy of h>1.6?[y+h*.14,y+h*.82]:[y+h*.5]){q=P(s,(d0+(round?.12:.03))/2);sgxRod(st,q[0],yy,q[1],rx,rz,.05,.07,d0+(round?.12:.03),k);}}
function sgxPole(st,sg,x,z,rx,rz,y,h,r,d){const N=10,nx=-rz,nz=rx,o=sg.ev;sg.ev=2;
  for(let i=0;i<N;i++){const a=-i/N*Math.PI*2,b=-(i+1)/N*Math.PI*2,x0=x+Math.cos(a)*r,z0=z+Math.sin(a)*r,dx=x+Math.cos(b)*r-x0,dz=z+Math.sin(b)*r-z0,L=Math.hypot(dx,dz);sg.face(x0,y,z0,dx/L,0,dz/L,0,1,0,L,h,WHITE,1/N/L,1,i/N,0);}
  sg.ev=o;for(const yy of [y-.1,y+h]){sgxBox(st,x,yy,z,rx,rz,r*2.5,.1,r*2.5,SGX_K[1],1);if(d>0)sgxRod(st,x-nx*(d/2),yy+.02,z-nz*(d/2),rx,rz,.09,.06,d,SGX_K[0]);}
}
function sgxAwn(sg,P,rx,rz,s,w,y,d0,dp,k){const nx=-rz,nz=rx,dy=dp*.42,L=Math.hypot(dp,dy),c=dp/L,v=dy/L,X=(k&7)*256,Y=3456+(k>>3)*128,y1=y-dy,vh=.26,dk=SGX_K[1];
  let q=P(s,d0+dp);sgxFace(sg,q[0],y1,q[1],rx,0,rz,-nx*c,v,-nz*c,w,L,WHITE,.9,X,Y,256,92);sgxFace(sg,q[0],y1-vh,q[1],rx,0,rz,0,1,0,w,vh,WHITE,.9,X,Y+92,256,36);
  q=P(s+w,d0+dp);sgxFace(sg,q[0],y1,q[1],-rx,0,-rz,-nx*c,v,-nz*c,w,L,dk,.95,X,Y,256,92);sgxFace(sg,q[0],y1-vh,q[1],-rx,0,-rz,0,1,0,w,vh,dk,.95,X,Y+92,256,36);}
function sgxProp(st,sg,x,z,rx,rz,kind,t,h){const nx=-rz,nz=rx,Y=SIDE_H,at=(a,b)=>[x+rx*a+nx*b,z+rz*a+nz*b];
  if(kind===0){const w=.56,H=1.0,b=.2,L=Math.hypot(H,b),c=H/L,v=b/L,X=t*96,dk=SGX_K[2];
    let q=at(-w/2,b);sgxFace(sg,q[0],Y,q[1],rx,0,rz,-nx*v,c,-nz*v,w,L,WHITE,.8,X,3712,96,192);q=at(w/2,-b);sgxFace(sg,q[0],Y,q[1],-rx,0,-rz,nx*v,c,nz*v,w,L,WHITE,.8,X,3712,96,192);
    q=at(w/2,b-.03);st.face(q[0],Y,q[1],-rx,0,-rz,-nx*v,c,-nz*v,w,L-.03,dk);q=at(-w/2,.03-b);st.face(q[0],Y,q[1],rx,0,rz,nx*v,c,nz*v,w,L-.03,dk);}
  else if(kind===1){const w=.62,H=1.72,X=960+t*72;let q=at(-w/2,.03);sgxFace(sg,q[0],Y+.1,q[1],rx,0,rz,0,1,0,w,H,WHITE,.7,X,3712,72,192);q=at(w/2,-.03);sgxFace(sg,q[0],Y+.1,q[1],-rx,0,-rz,0,1,0,w,H,WHITE,.7,X,3712,72,192);
    for(const a of [-w/2,w/2-.02]){q=at(a,-.03);if(a<0)st.face(q[0],Y+.1,q[1],nx,0,nz,0,1,0,.06,H,SGX_K[1]);else{q=at(w/2,.03);st.face(q[0],Y+.1,q[1],-nx,0,-nz,0,1,0,.06,H,SGX_K[1]);}}
    q=at(-w/2,.03);st.face(q[0],Y+.1+H,q[1],rx,0,rz,-nx,0,-nz,w,.06,SGX_K[1]);sgxBox(st,x,Y,z,rx,rz,w*.9,.1,.42,SGX_K[0]);}
  else{const k=Math.floor(h*8),sz=[.5,.4,.52,.46,.62,.44,.46,.5][k],hh=[.75,1.35,.6,.95,.55,1.25,.85,1.1][k],ph=[.42,.46,.36,.4,.34,.48,.38,.44][k],pc=SGX_K[[4,3,8,5,7,0,9,4][k]],W=hh*128/192*1.05,yb=Y+ph-.03;
    sgxBox(st,x,Y,z,rx,rz,sz*.8,ph,sz*.8,pc);const w=Math.min(W,1.0),d=.7071;
    for(const [ax,az] of [[(rx+nx)*d,(rz+nz)*d],[(rx-nx)*d,(rz-nz)*d]])for(const g of [1,-1])sgxFace(sg,x-ax*g*w/2,yb,z-az*g*w/2,ax*g,0,az*g,0,1,0,w,hh,WHITE,.95,k*128,3904,128,192);}}
function sgxInAw(a,x,z){const u=(x-a[0])*a[2]+(z-a[1])*a[3],v=(z-a[1])*a[2]-(x-a[0])*a[3];return u>-.2&&u<a[4]+.2&&v>-.1&&v<a[5]+.2;}
function sgxLamp(R,P,s,L,dp){const [T,ox,oz]=R,lp=T.lp||[],o=P(s,0),e=P(s+1,0),a=[o[0],o[1],e[0]-o[0],e[1]-o[1],L,dp];for(let i=0;i+2<lp.length;i+=3)if(sgxInAw(a,ox+lp[i]*.01,oz+lp[i+1]*.01))return true;return false;}
function sgxFr(R){const f=(x,z)=>sgxFree(R,x,z);f.R=R;return f;}
function sgxDeco(st,sg,P,rx,rz,s,w,t,ya,f,nr,cn=0){const c=P(s+w/2,0),h=k=>sgxH(c[0],c[1],k),pl=t>9;if(pl)t=9;const A=SGX_AW[t],O=SGX_PO[t],food=t>0&&t<8&&t!==4;
  const aL=(nr?w*.63:w-.12)-.12,dp=.85+h(92)*.4,aw=!pl&&ya>0&&h(91)<SGX_AP[t]&&w>2.4&&aL>1.6&&!(f&&f.R&&sgxLamp(f.R,P,s+.12,aL,dp));if(aw){sgxAwn(sg,P,rx,rz,s+.12,aL,ya,.035,dp,parseInt(A[Math.floor(h(93)*A.length)],16));if(f&&f.R&&CUR)(CUR.awn=CUR.awn||[]).push([...P(s+.12,0),rx,rz,aL,dp]);}
  if(!pl&&w>4.6){if(h(94)<.42&&t!==4){const q=P(s+w*.1+.15,.07),X=1680+(food&&t!==2?Math.floor(h(95)*3):2)*122;sgxFace(sg,q[0],SIDE_H+1.22,q[1],rx,0,rz,0,1,0,.56,.88,WHITE,.55,X,3712,122,192);}
    else if(h(94)>.7&&!nr){const q=P(s+w*.82-.25,.07);sgxFace(sg,q[0],SIDE_H+1.25,q[1],rx,0,rz,0,1,0,.52,.78,WHITE,.55,1024+(+O[Math.floor(h(95)*O.length)])*128,3904,128,192);}}
  if(w<4.4)return;for(const sd of nr?[0]:[0,1]){const r=h(96+sd*7);if(r>.62)continue;const cr=cn>>sd&1,a=sd?s+w-(cr?.38:.62+h(98)*.3):s+(cr?.38:.72+h(99)*.3),d=.55+h(97+sd*7)*.3,q=P(a,d);if(sd&&a-s<w*.68+.75)continue;if(f&&!f(q[0],q[1])||cr&&t===8&&r<.36)continue;
    if(r<.36){if(!pl)sgxProp(st,sg,q[0],q[1],rx,rz,r<.24?0:1,t,0);}
    else{sgxProp(st,sg,q[0],q[1],rx,rz,2,t,h(100+sd));if(r<.5&&!cr){const g=P(sd?a-.62:a+.62,d-.05);if((!sd||a-.62-s>w*.68+.55)&&(sd||a+.62-s<w*.42-.45)&&(!f||f(g[0],g[1])))sgxProp(st,sg,g[0],g[1],rx,rz,2,t,h(102+sd));}}}}
var SGX_TK=null;
function sgxStop(x,z){const o=rc(0);for(const v of [1,0]){const i=v?Math.round((x-o)/PITCH):Math.floor((x-o)/PITCH),j=v?Math.floor((z-o)/PITCH):Math.round((z-o)/PITCH),di=v?0:1,dj=v?1:0;
    if(i<0||j<0||!roadSeg(i,j,di,dj)||(v?inOldV(i,j):inOldH(i,j)))continue;const sp=laneSpec(i,j,di,dj);if(!sp.bus)continue;
    const lat=Math.abs(v?x-rc(i):z-rc(j))-sp.hw;if(lat<2.6||lat>4.8)continue;const side=(v?x-rc(i):z-rc(j))>0?1:-1,dir=v?-side:side;if(hash2(i*3+dir+1,j*3+di,88)>0.55)continue;
    const ib=i+di,jb=j+dj,sA=(v?rc(j):rc(i))+(v?nodeHZ(i,j):nodeHX(i,j)),sB=(v?rc(jb):rc(ib))-(v?nodeHZ(ib,jb):nodeHX(ib,jb));if(sB-sA<40)continue;
    if(Math.abs((v?z:x)-(dir>0?sA+16:sB-16))<3.3)return true;}return false;}
function ssFront(ox,oz,rx,rz,len,cells,ext=0,R=null){if(CUR&&CUR.lod)return;const nx=-rz,nz=rx,st=LB('stat',ox,oz),sg=LB('ssign',ox,oz),D=0.24,y0=3.2,y1=4.58,a=-ext,L=len+ext*2,col=SGX_FR[Math.floor(sgxH(ox,oz,79)*SGX_FR.length)];
  const P=(s,d)=>[ox+rx*s+nx*d,oz+rz*s+nz*d];let q=P(a,D);st.face(q[0],y0,q[1],rx,0,rz,0,1,0,L,y1-y0,col);
  q=P(a,D);st.face(q[0],y1,q[1],rx,0,rz,-nx,0,-nz,L,D,col);q=P(a,0);st.face(q[0],y0,q[1],rx,0,rz,nx,0,nz,L,D,col);
  q=P(a,0);st.face(q[0],y0,q[1],nx,0,nz,0,1,0,D,y1-y0,col);q=P(a+L,D);st.face(q[0],y0,q[1],-nx,0,-nz,0,1,0,D,y1-y0,col);
  const f=R?sgxFr(R):CUR?(x,z)=>!sgxStop(x,z):null,N=cells.length;
  // 실제 구역의 튀어나온 간판: 진짜 상호 세로 간판 자리에는 달지 않는다
  const bOK=(s,W,y1)=>{if(!R)return !(SGX_TK&&y1>6&&Math.round(-rz)===SGX_TK[0]&&Math.round(rx)===SGX_TK[1]);if(y1>5.8&&typeof adlRealHit==='function'&&adlRealHit(ox,oz,rx,rz,len,5.7,y1).some(q=>s>q[0]-.6&&s<q[1]+.6))return false;const m=P(s,D+W/2);return !(typeof upRS==='function'&&R[4]?upRS(R[4]):[]).some(r=>r[5]>4.6&&r[4]<y1&&Math.hypot((r[0]+r[2])/2-m[0],(r[1]+r[3])/2-m[1])<W/2+.7);};
  for(let i=0;i<N;i++){const [s,w,t,v]=cells[i],h=sgxH(ox+rx*s,oz+rz*s,78),h2=sgxH(ox+rx*s,oz+rz*s,80),[bh,wf,em,off]=SGX_BD[SGX_ST[t][v][1]],bw=Math.min(w*wf,w-0.1),m=s+(w-bw)/2,yb=(y0+y1-bh)/2;
    let k=P(m,D+off);sgxFace(sg,k[0],yb,k[1],rx,0,rz,0,1,0,bw,bh,WHITE,em,(v&3)*512,(t*2+(v>>2))*96,512,96);
    if(off>.045){const c=SGX_K[em>.4?2:0];k=P(m,D);st.face(k[0],yb,k[1],rx,0,rz,nx,0,nz,bw,off,c);st.face(k[0],yb,k[1],nx,0,nz,0,1,0,off,bh,c);k=P(m+bw,D+off);st.face(k[0],yb,k[1],-nx,0,-nz,0,1,0,off,bh,c);}
    const id=t*8+v,end=N<2?(h<.5?0:1):i===0?0:i===N-1?1:-1;   // 세로 간판: 건물 모서리 가게는 자주, 가운데 가게는 가끔. 미용실은 늘
    if(w>2.8&&(t===8||h2<(end<0?.16:.46))){const W=.74+h*.12,e=R?s+Math.max(.42,w*.2):end===1&&!SGX_UP?s+w-.42:s+.42;if(bOK(e,W,4.74+W*368/96))sgxBlade(st,sg,P,rx,rz,e,D+.1,4.74,W,W*368/96,.13,id%3===2?.45:0,(id%21)*96,1984+Math.floor(id/21)*368,96,368);}
    else if(h>.3&&w>3.4){const S=.86+h2*.2,n=t*3+Math.floor(h*97)%3,rd=n%3===1;if(bOK(s+.45,S,4.74+S))sgxBlade(st,sg,P,rx,rz,s+.45,D+.1,4.74,S,S,rd?.03:.1,0,(n&15)*128,1728+(n>>4)*128,128,128,rd);}
    if(t===8&&w>2.8){k=P(s+.32,.36);sgxPole(st,sg,k[0],k[1],rx,rz,1.5,1.25,.14,.36);if(w>5&&!(SGX_UP&&i===N-1)){k=P(s+w-.32,.36);sgxPole(st,sg,k[0],k[1],rx,rz,1.5,1.25,.14,.36);}}
    sgxDeco(st,sg,P,rx,rz,s,w,t,R?3.13:3.18,f,SGX_UP&&i===N-1&&!(R&&R[3]),R||!ext?0:(i?0:1)|(i===N-1?2:0));}}
function sgxIn(R,x,z,m){const [T,ox,oz]=R,cb=T.cb,K=0.01;for(let i=0;i+5<cb.length;i+=6){const dx=x-(ox+cb[i]*K),dz=z-(oz+cb[i+1]*K),hw=cb[i+2]*K+m,hl=cb[i+3]*K+m;if(dx*dx+dz*dz>hw*hw+hl*hl)continue;const a=cb[i+4]/10000,c=Math.cos(a),s=Math.sin(a);if(Math.abs(dx*c-dz*s)<hw&&Math.abs(dx*s+dz*c)<hl)return true;}return false;}
const SGX_DR=[-33230,29501,-33179,22584,-33173,29443,-33130,23556,-33127,11481,-33125,25092,-33113,11298,-33112,28399,-33112,28415,-33076,27759,-33063,28319,-33038,11297,-32982,28696,-32976,23708,-32964,28115,-32951,28696,-32948,25722,-32948,28696,-32916,31047,-32911,23685,-32902,28153,-32890,28161,-32882,29842,-32879,29839,-32877,11294,-32877,29837,-32835,33690,-32825,29785,-32802,29761,-32798,28227,-32796,24464,-32795,24467,-32783,28922,-32770,11212,-32767,27156,-32760,29366,-32749,30390,-32743,28929,-32730,30417,-32715,11296,-32708,29427,-32697,29439,-32696,27790,-32668,28297,-32666,26036,-32658,11298,-32643,29289,-32629,11194,-32628,23365,-32623,29312,-32614,30337,-32607,27844,-32603,29335,-32577,28958,-32559,30021,-32556,29992,-32545,10485,-32541,30210,-32533,28584,-32531,30334,-32531,30336,-32520,23578,-32511,10207,-32497,11176,-32495,30743,-32429,29742,-32428,29755,-32413,10214,-32409,10214,-32388,29647,-32382,29647,-32362,10214,-32355,26563,-32351,26584,-32316,26372,-32284,12402,-32278,30127,-32276,30157,-32274,30188,-32268,26904,-32258,26978,-32248,10207,-32242,26360,-32223,26212,-32214,27807,-32210,27796,-32206,27782,-32204,27980,-32199,28040,-32199,28042,-32196,28064,-32190,28133,-32188,28154,-32183,28205,-32173,26201,-32168,26347,-32147,12395,-32146,26196,-32144,11125,-32138,11237,-32132,26775,-32125,29222,-32125,29226,-32122,29273,-32116,29361,-32114,26772,-32110,29439,-32106,26187,-32088,26183,-32085,10493,-32067,26766,-32055,27668,-32045,23142,-32044,29589,-32043,26174,-32023,11132,-32013,11130,-32010,10492,-32009,30319,-32005,30351,-32003,26319,-32002,26165,-31996,30496,-31996,30503,-31986,25234,-31981,26755,-31981,27661,-31945,27203,-31926,25454,-31919,29580,-31906,27654,-31852,11100,-31852,27649,-31850,29576,-31807,29573,-31781,29571,-31671,27176,-31656,26218,-31636,27169,-31596,27163,-31586,27161,-31499,27592,-31447,26304,-31369,27506,-31309,26848,-31263,26115,-31254,9921,-31210,29540,-31202,10980,-31141,10877,-31073,27518,-31069,10187,-30958,9858,-30936,33816,-30929,27033,-30917,24293,-30746,27012,-30728,9680,-30713,9668,-30710,10742,-30658,26989,-30630,9822,-30596,27379,-30552,9548,-30365,26942,-30302,9294,-30295,9294,-30268,10182,-30228,10155,-30221,9660,-30163,25239,-30160,33496,-30159,10314,-30139,29455,-30127,10025,-30076,27370,-30064,26537,-30058,29520,-29998,9821,-29948,26296,-29834,10136,-29806,10037,-29777,27292,-29747,45417,-29687,9544,-29628,9699,-29605,10439,-29573,27271,-29542,35077,-29502,10580,-29477,27261,-29454,10442,-29442,10457,-29324,10979,-29245,42438,-29245,44237,-29208,26164,-29114,43963,-29101,41523,-29034,42682,-28954,38655,-28927,25154,-28903,43204,-28883,11383,-28824,38326,-28803,42967,-28729,42342,-28688,9008,-28597,8948,-28577,26228,-28558,41647,-28454,42474,-28440,22482,-28431,43698,-28375,43018,-28360,12048,-28355,27099,-28331,43038,-28327,42600,-28281,25811,-28242,40583,-28177,42665,-28137,43691,-28121,44172,-28099,27002,-28038,42726,-28028,43580,-27912,44650,-27862,43460,-27856,42352,-27588,43788,-27546,41988,-27399,26665,-27390,42388,-27343,25057,-27272,45754,-27223,12565,-27087,44087,-27087,44089,-26656,44739,-26636,37198,-26629,45165,-26492,42491,-26421,44289,-26357,44830,-26284,43999,-26283,43245,-26246,43813,-26212,44958,-26194,42817,-26194,44109,-26178,43825,-26175,27621,-26149,15672,-26086,42578,-25886,43178,-25854,26972,-25850,27655,-25806,44109,-25806,44959,-25789,44564,-25748,42118,-25732,36151,-25718,38196,-25686,27273,-25627,27059,-25619,42135,-25602,45042,-25522,43054,-25509,44137,-25494,45253,-25464,8865,-25463,37022,-25433,35511,-25424,26808,-25175,27351,-25136,25972,-25028,38026,-24923,28204,-24867,35100,-24831,28254,-24809,25418,-24808,43843,-24540,43713,-24496,44762,-24469,44260,-24421,28881,-24376,28511,-24325,44070,-24260,25460,-24238,35968,-24208,42828,-24206,25256,-24204,42262,-24179,42694,-24134,42835,-23994,42372,-23973,25275,-23848,37032,-23819,45173,-23804,43988,-23726,42940,-23545,24446,-23504,27340,-23459,40195,-23446,31701,-23405,25476,-23386,25301,-23369,42892,-23231,27988,-23178,27040,-23030,41147,-23029,42771,-22853,32382,-22781,25343,-22767,42838,-22602,28717,-22579,29455,-22484,25542,-22424,29118,-22325,29157,-22284,28029,-22203,25356,-22072,29653,-22051,27808,-22018,27628,-21997,32761,-21993,19431,-21986,27830,-21947,27734,-21858,25369,-21791,29387,-21771,13100,-21699,28314,-21644,29935,-21567,28865,-21551,30323,-21416,25584,-21407,30450,-21394,29036,-21300,29176,-21284,29417,-21283,25292,-21250,10863,-21214,32050,-21150,28494,-21119,30673,-21092,32378,-20795,29914,-20750,32850,-20727,15364,-20659,29522,-20642,29939,-20469,14230,-20411,32634,-20296,30164,-20294,30089,-20243,30271,-20193,28574,-20160,11475,-20138,12902,-20125,29347,-20036,29537,-20004,29257,-19993,28472,-19935,11723,-19922,14388,-19911,32511,-19880,25074,-19862,32726,-19754,30110,-19736,25408,-19508,13148,-19415,28732,-19321,24867,-19166,28761,-19147,32814,-19064,30524,-18904,31312,-18900,28779,-18887,30208,-18763,28692,-18523,24684,-18486,33042,-18422,9246,-18306,33065,-18298,33066,-18262,27448,-18253,30717,-18118,17770,-17987,32641,-17953,31863,-17947,30297,-17926,31255,-17923,31642,-17912,31081,-17852,30313,-17802,30393,-17774,24439,-17668,31668,-17647,24632,-17587,27031,-17586,30881,-17489,27780,-17473,27574,-17470,30888,-17454,12217,-17450,31505,-17429,24659,-17403,30365,-17374,31013,-17354,32516,-17346,26576,-17182,30895,-17100,30906,-17097,31048,-17050,27125,-17023,31058,-16881,25054,-16851,31490,-16801,25594,-16794,25594,-16754,32333,-16704,31935,-16678,33325,-16644,31229,-16604,33335,-16600,30941,-16469,30028,-16447,30734,-16406,33426,-16368,21862,-16352,29128,-16266,31006,-16219,33452,-16177,24642,-15704,32762,-15693,30175,-15644,33506,-15644,33536,-15512,31778,-15227,33557,-15205,24918,-15120,30199,-15111,8856,-14940,22452,-14827,30748,-14779,30754,-14742,33708,-14717,30762,-14509,30792,-14496,33687,-14456,33692,-14446,9027,-14379,33353,-14338,31898,-14305,25054,-14295,33384,-14213,31541,-14170,32374,-14058,30921,-13966,31080,-13954,30042,-13918,31842,-13861,13203,-13793,28353,-13747,32784,-13665,31336,-13661,30455,-13648,30906,-13571,31490,-13559,31351,-13552,33561,-13531,34572,-13510,29608,-13492,32963,-13489,31888,-13321,30970,-13304,30973,-13288,33545,-13264,33354,-13228,30512,-13222,32018,-13154,30522,-13079,30532,-13036,33876,-13029,31850,-13022,33878,-13005,30542,-12996,33881,-12995,32680,-12988,33117,-12985,31213,-12982,33883,-12979,31167,-12978,31162,-12972,11280,-12967,31078,-12887,31682,-12876,29615,-12871,33644,-12868,30386,-12823,31145,-12805,34688,-12747,33660,-12730,31899,-12720,29234,-12714,30995,-12691,11628,-12669,13008,-12662,9950,-12656,31002,-12644,9829,-12628,31007,-12614,32124,-12604,33572,-12603,31009,-12599,33542,-12598,33532,-12578,34223,-12554,32131,-12513,25086,-12500,32138,-12493,32138,-12487,24483,-12472,36226,-12339,25156,-12338,31434,-12336,31411,-12330,46627,-12260,13239,-12255,34598,-12207,34386,-12190,12388,-12119,32893,-12115,34407,-12108,32802,-12100,33153,-12098,13472,-12096,32694,-12085,32604,-12085,35697,-12082,34404,-12077,34404,-12076,32530,-12056,32360,-12031,32151,-12007,31947,-11960,33169,-11958,31598,-11938,34265,-11906,31829,-11894,13533,-11888,34270,-11883,33178,-11870,13766,-11825,37209,-11821,33122,-11799,13868,-11782,12805,-11720,32515,-11712,38171,-11688,31292,-11688,32243,-11683,14036,-11679,32165,-11677,32153,-11670,32091,-11661,32016,-11658,12715,-11645,12706,-11642,14310,-11630,34309,-11627,13243,-11625,30514,-11612,30494,-11612,31796,-11602,12351,-11598,14234,-11594,32667,-11585,32593,-11582,30447,-11546,34615,-11544,32203,-11495,13179,-11445,31697,-11393,33565,-11381,33494,-11370,31440,-11362,31441,-11337,13292,-11314,12697,-11306,32969,-11294,32858,-11278,14644,-11270,13228,-11262,46358,-11259,13294,-11237,14776,-11212,33547,-11206,13299,-11181,14857,-11174,32370,-11147,15052,-11132,14922,-11127,29665,-11076,33458,-11064,32525,-11047,33468,-11029,31640,-11017,33478,-10949,31979,-10945,31973,-10924,33480,-10903,32055,-10899,32049,-10877,31842,-10877,33424,-10842,31776,-10832,34494,-10804,31890,-10776,32458,-10770,33532,-10729,15240,-10704,15895,-10694,33485,-10667,16995,-10652,16062,-10622,15571,-10608,33565,-10561,33539,-10533,33550,-10513,33557,-10400,31972,-10387,32588,-10385,32403,-10381,34763,-10380,32590,-10377,33697,-10317,26675,-10309,25862,-10281,32022,-10253,32636,-10233,32043,-10230,33608,-10184,16006,-10115,34826,-10086,33692,-10062,34728,-10056,33697,-9967,35070,-9928,33802,-9916,32746,-9896,15611,-9888,25464,-9885,15172,-9797,32346,-9785,33024,-9783,33018,-9737,33352,-9736,34301,-9694,35050,-9690,34496,-9659,32880,-9658,32893,-9612,33108,-9605,33159,-9596,33358,-9566,32425,-9532,15251,-9504,34976,-9443,33879,-9431,33965,-9391,32882,-9372,15404,-9340,32990,-9254,33177,-9172,35034,-9169,33975,-9140,33984,-9091,34329,-9082,34301,-9072,34272,-9062,34112,-9059,34013,-9040,34019,-9031,34022,-9029,34186,-9002,34031,-8982,34248,-8974,15612,-8949,15360,-8837,34216,-8766,34240,-8632,26012,-8612,35028,-8514,34201,-8452,32898,-8426,34395,-8423,15468,-8413,34354,-8349,15820,-8342,15822,-8328,34054,-8295,34106,-8235,33848,-8211,33918,-8185,34388,-8149,34325,-8137,33817,-8130,15500,-8091,15959,-8079,34460,-8066,34464,-8040,34383,-8039,34384,-8032,34474,-7988,32635,-7988,34955,-7986,35077,-7982,33539,-7969,34892,-7947,34441,-7941,33457,-7897,34518,-7831,34615,-7809,33973,-7802,15906,-7784,15909,-7707,33258,-7662,33720,-7590,23066,-7590,23173,-7461,34134,-7460,34774,-7373,35482,-7326,34849,-7302,33892,-7300,35465,-7219,34860,-7202,34269,-7182,34780,-7174,35404,-7134,35393,-7090,35306,-7089,34824,-7070,35375,-7037,34721,-6995,34437,-6939,35344,-6937,34758,-6928,34590,-6906,16116,-6804,35243,-6796,35300,-6711,36562,-6697,33104,-6697,34772,-6647,35851,-6647,35926,-6643,25132,-6626,34940,-6603,23370,-6603,35023,-6559,34489,-6474,33913,-6473,34531,-6463,16152,-6381,34584,-6366,34375,-6280,34644,-6261,22980,-6014,34095,-5925,37215,-5894,34849,-5817,23095,-5757,34936,-5412,34865,-5109,35248,-5066,34564,-5050,35054,-5024,35068,-4998,34597,-4947,35338,-4931,34629,-4837,35397,-4827,35157,-4696,34353,-4692,34354,-4603,35232,-4576,34860,-4555,15792,-4522,34885,-4387,35647,-4336,36558,-4320,35682,-4294,34992,-4254,35717,-4246,34562,-4244,34563,-4207,36461,-4164,34600,-4095,35078,-4005,35861,-3799,34756,-3798,35866,-3710,34804,-3506,34790,-3445,34649,-3379,34878,-3296,21472,-3254,34643,-3185,35571,-3159,35584,-3074,35639,-3059,36267,-3026,35664,-2832,35749,-2769,35780,-2766,36398,-2765,35783,-2702,36462,-2568,36526,-2538,38545,-2504,36284,-2476,35825,-2396,36598,-2362,36615,-2360,35988,-2293,36022,-2271,36419,-2157,36751,-1993,36811,-1804,36209,-1763,36664,-1744,38965,-1604,36295,-1580,36763,-1577,36764,-1415,36799,-1318,36869,-1312,36872,-1037,36590,-950,37328,-830,36691,-786,37153,-724,37185,-567,36821,-45,37074,108,36658,285,39227,290,40390,428,41152,458,37314,492,38237,866,42207,1313,25057,1427,25175,2034,26107,2419,25759,2894,26219,2895,26218,3014,26462,3092,26871,3112,28842,3158,18543,3263,37812,4038,27420,4986,27922,5111,28016,5140,31143,5210,27263,5217,27253,5269,27567,5421,27673,5526,28243,5681,28205,5689,27640,5808,29055,5840,29740,5852,29247,5941,27975,5945,27780,6161,31908,6185,27798,6357,29099,6383,28838,6386,28839,6396,28066,6420,28223,6428,28224,6577,29000,6659,29101,6702,28270,6819,28284,6895,36348,7396,23889,7604,36672,7853,29006,7953,36599,8136,28877,8274,39835,8309,29014,8448,36496,8578,36841,9008,38184,9090,36028,9161,34378,9244,37730,9276,38015,9388,38199,9404,35882,9410,37397,9460,28451,9478,38499,9490,31468,9521,36390,9530,38214,9636,27642,9723,36052,9730,36051,9750,36742,9873,36848,9892,37044,9905,36784,9937,36721,9969,35519,10000,36970,10009,36569,10034,35384,10084,35252,10113,36018,10130,37066,10211,36985,10236,36344,10271,36343,10274,37099,10307,29119,10311,36343,10319,36343,10341,30343,10370,32521,10373,35096,10386,36342,10440,35188,10490,35299,10490,36341,10505,34752,10548,36787,10549,35052,10549,36833,10550,36610,10559,35350,10596,36944,10604,35351,10616,37104,10668,36384,10679,35645,10711,37043,10805,37111,10816,35533,10859,34732,10868,36983,10892,35356,10902,34736,10986,18216,11008,36405,11027,37066,11093,37065,11102,27916,11105,28225,11134,34556,11144,35575,11157,27071,11194,36951,11225,34412,11246,26961,11247,26554,11251,33686,11263,34333,11272,34508,11379,34303,11388,22778,11416,34238,11454,34173,11500,35378,11573,32314,11577,33860,11623,29280,11657,30727,11709,28135,11710,30530,11738,33625,11764,37120,11772,35390,11774,23216,11812,35391,11848,28591,11857,37122,11879,35874,11889,23200,11911,31706,11920,37124,11948,37728,11966,24170,12052,36719,12052,36724,12053,36913,12064,34567,12077,24739,12090,24696,12104,35038,12107,27820,12113,35308,12169,27834,12185,37022,12188,24045,12196,32970,12201,27842,12218,24051,12222,24269,12246,37618,12261,24060,12274,19423,12283,33365,12286,27644,12291,27647,12321,27665,12325,26501,12329,28132,12331,20534,12342,26250,12344,26212,12352,27684,12353,26106,12361,22930,12362,23363,12371,34233,12379,26937,12383,27702,12383,35518,12384,24764,12385,30582,12406,37092,12411,26450,12413,27721,12424,35519,12444,27740,12448,13818,12458,26427,12471,24472,12473,24465,12473,36269,12481,37095,12489,25709,12500,34394,12519,37005,12526,35347,12527,31723,12527,32762,12528,34236,12545,24845,12546,24794,12546,34944,12548,34905,12553,34595,12556,37098,12559,34490,12565,24492,12576,26065,12630,34071,12631,37101,12664,33288,12664,33298,12681,33057,12689,37386,12690,34724,12692,34824,12698,35281,12699,35271,12701,35251,12702,35090,12717,29301,12733,26059,12735,29302,12754,31426,12756,23591,12756,37004,12760,28194,12766,26016,12781,26226,12785,25992,12786,34177,12787,34141,12787,34150,12798,25780,12805,32688,12806,33742,12815,32688,12837,31600,12860,27573,12862,25893,12874,27550,12883,29894,12885,28416,12893,24017,12900,27508,12902,33655,12907,27496,12926,27466,12928,36981,12939,26012,12951,27424,12981,26203,12983,24184,12986,24184,13005,32487,13013,34215,13027,23400,13027,29437,13040,37046,13055,23898,13056,23855,13060,37047,13071,37048,13076,24553,13078,24521,13081,24208,13081,24238,13082,24268,13082,24312,13083,24342,13083,24372,13084,24402,13105,25942,13107,23807,13107,25871,13108,37051,13112,30067,13115,37052,13119,25605,13135,23972,13158,24143,13166,27627,13170,26184,13170,33670,13178,25978,13218,23872,13236,25294,13237,30382,13249,34230,13250,23178,13252,23624,13252,24860,13254,26998,13256,27249,13276,24039,13286,25277,13309,32342,13313,26367,13318,34024,13346,34153,13352,32343,13356,33871,13356,33888,13388,32872,13390,32797,13408,32144,13427,31992,13446,31865,13449,22503,13449,24045,13452,27448,13453,31308,13454,31922,13456,27378,13457,27358,13462,27237,13464,27540,13466,27162,13474,30814,13479,24196,13490,26376,13491,24196,13493,26325,13493,26331,13504,26202,13515,22239,13527,22196,13540,25522,13540,25529,13545,21832,13550,25386,13578,24040,13578,27545,13581,23602,13604,23430,13643,21746,13665,21573,13740,24029,13743,23596,13747,25324,13760,24206,13797,25825,13797,36115,13814,24969,13830,34016,13831,33963,13832,33952,13834,24289,13880,37778,13900,37775,13915,31234,13925,37771,13934,23659,13935,23978,13937,23917,13938,31753,13971,33865,13984,34503,14014,35669,14021,20353,14026,31692,14026,32783,14028,32750,14110,34176,14121,20440,14156,35360,14159,35296,14160,35248,14162,27683,14162,35200,14164,35152,14166,35105,14167,35075,14168,35047,14168,35057,14169,35009,14170,34995,14171,34962,14173,34901,14173,34914,14174,34866,14176,21001,14176,34818,14178,34771,14180,34723,14182,34675,14183,34628,14184,34537,14185,34580,14192,29130,14195,29653,14198,20554,14232,25835,14232,25847,14234,25789,14236,25753,14237,25731,14239,25670,14239,25672,14241,25633,14273,35718,14277,17399,14279,17473,14280,17480,14291,25574,14304,35018,14319,24039,14356,23304,14359,23296,14361,24942,14364,24844,14364,24852,14365,24811,14366,25567,14377,33009,14394,35740,14406,32278,14409,32573,14415,27896,14417,32006,14453,25314,14462,22889,14463,35358,14469,23154,14469,31980,14512,30163,14517,23171,14521,24109,14522,29697,14580,34370,14582,35437,14586,34795,14587,35402,14666,34610,14694,30006,14695,27965,14702,36000,14724,34487,14729,35896,14739,19965,14762,31885,14779,26100,14830,35395,14863,27440,14876,19419,14911,27383,14913,21919,14921,23408,14922,36257,14954,34822,14967,31801,14972,24960,14973,35415,14988,24701,15002,27580,15028,32238,15036,32111,15081,35436,15085,33149,15090,24224,15112,24316,15127,36298,15133,34862,15161,30277,15211,34876,15216,26908,15226,34879,15232,35743,15233,34685,15248,28249,15278,35468,15302,34894,15320,33131,15338,34747,15350,30005,15368,31817,15375,31817,15424,33281,15436,27059,15436,34416,15455,26055,15455,34264,15461,35636,15461,35649,15479,33585,15480,33573,15504,30783,15516,32316,15516,32324,15530,26043,15532,29529,15533,27715,15536,26500,15550,33906,15553,33702,15561,15472,15566,33537,15576,34983,15579,29599,15585,26035,15588,16940,15596,33309,15601,33764,15638,35945,15644,32069,15655,28267,15663,16938,15683,35955,15734,31986,15741,15551,15777,15632,15826,33188,15828,30636,15830,29615,15839,35856,15845,26974,15893,35659,15905,29620,15927,14293,15939,36007,15944,31953,15958,25951,15965,26774,16032,25942,16053,16641,16062,27131,16064,15887,16100,35700,16100,35719,16114,25932,16172,14477,16173,14372,16188,25923,16263,24061,16284,35952,16344,18551,16357,29744,16359,35314,16419,27100,16439,16962,16510,24372,16532,33217,16551,17078,16598,14310,16624,36008,16630,16976,16645,36012,16688,33703,16694,18450,16739,35717,16769,12822,16817,14261,16848,33369,16851,14253,16851,26296,16852,35507,16862,26404,16922,14286,16978,27226,16982,13102,16987,14554,17014,14670,17018,24110,17052,14844,17058,13801,17088,35807,17119,15014,17119,15016,17120,13073,17139,30148,17150,13067,17164,15196,17179,13061,17180,20370,17184,15617,17202,27814,17222,13052,17222,15368,17293,24054,17331,25766,17363,16260,17366,16273,17411,15685,17420,15725,17423,36405,17433,17103,17465,16385,17470,9739,17470,16770,17490,24431,17493,24274,17552,24018,17592,16516,17608,17178,17686,17386,17690,34872,17725,31346,17729,12981,17743,16851,17745,17664,17796,18662,17822,18656,17826,17083,17864,20797,17905,34089,17917,20748,17960,17777,17975,17902,17978,17928,17981,19118,18097,19662,18123,36637,18184,17326,18184,17327,18218,19338,18284,19470,18386,35352,18503,19816,18510,14273,18523,34953,18535,36613,18571,19786,18592,21986,18694,19731,18808,36668,18940,25530,18974,23444,19014,34627,19418,18718,19459,14104,19633,23003,19834,45633,19972,18769,19988,18307,20113,20103,20122,15539,20244,15489,20269,17982,20301,15671,20310,17733,20358,17828,20425,17955,20516,18451,20535,18688,20538,18496,20639,15964,20709,25080,20714,16105,20726,17340,20778,16882,20779,20127,20786,20141,20984,18551,20989,18548,20990,17854,21033,18364,21042,16983,21043,16439,21051,17980,21057,16174,21085,23732,21098,15823,21225,18556,21310,16845,21317,16841,21359,22537,21431,18025,21438,18040,21472,19225,21509,24502,21514,26882,21578,22075,21590,18088,21670,23410,21690,18725,21731,22206,21733,12840,21794,19448,21890,18200,21919,19041,21932,18701,21944,38429,21985,19821,21990,21436,22056,19322,22098,18095,22118,20086,22134,20118,22198,19601,22317,23109,22385,12883,22396,23118,22481,20357,22498,12517,22527,20458,22607,24383,22608,12527,22612,29640,22633,21568,22669,20743,22718,23829,22722,19948,22738,19835,22766,21503,22773,27812,22833,17479,22898,17328,22900,17447,22925,24230,22930,21873,22993,22801,23006,23589,23030,17253,23041,17337,23041,17338,23060,21995,23092,21595,23094,23803,23104,21141,23118,17611,23149,22729,23167,23520,23167,30729,23203,22703,23237,21884,23238,21077,23287,22666,23307,17360,23360,29118,23428,24024,23551,21227,23592,23073,23596,23080,23605,21032,23650,20999,23668,22628,23670,21592,23674,24002,23693,21265,23705,22609,23786,23026,23808,25592,23831,25745,23845,20921,23849,32295,23918,25534,23934,23307,23936,24258,23961,22479,23963,17196,23968,22475,23974,20835,24000,22142,24030,17403,24105,28548,24127,23678,24136,20071,24137,39069,24205,22222,24217,20591,24322,27171,24344,23671,24454,32042,24463,22700,24472,22127,24496,22115,24496,22185,24505,28466,24518,22000,24526,21799,24533,22095,24545,22089,24545,24089,24548,22873,24552,24086,24564,22146,24668,30878,24720,22262,24741,23255,24818,22161,24844,22503,24863,18893,24900,26746,24900,28162,24904,12571,24908,28158,24919,27012,24954,24802,24956,12650,25020,12767,25045,22896,25046,28969,25107,27388,25161,26592,25181,17054,25184,17054,25193,23180,25212,27472,25246,23293,25256,17044,25273,29407,25301,30726,25325,29668,25365,21849,25415,29148,25430,30666,25472,28043,25524,26576,25545,27957,25550,23277,25563,28231,25569,28242,25605,27926,25636,30977,25671,27756,25682,28463,25685,28468,25699,27742,25708,28515,25714,26107,25719,11965,25720,27731,25733,28888,25743,27720,25751,29249,25768,28956,25777,26238,25819,28744,25827,29070,25846,31276,25856,28817,25862,29136,25863,27028,25906,23970,25913,28931,25925,26997,25964,31436,25969,29030,25983,29500,25997,27365,26039,23633,26043,29619,26094,29333,26133,27498,26142,29429,26148,27841,26157,26880,26160,22989,26172,26687,26202,29550,26269,27430,26332,29810,26374,28945,26375,28268,26380,28488,26392,28299,26472,28896,26484,28890,26492,27322,26543,30626,26575,27671,26579,30006,26600,28688,26606,30300,26619,28723,26629,27239,26631,30029,26680,12626,26701,29339,26701,30796,26704,30497,26710,12626,26711,25785,26714,22791,26736,27949,26740,12626,26742,29427,26744,30917,26759,30053,26762,29467,26764,30284,26770,12626,26771,30627,26811,30723,26815,23217,26818,12806,26851,28996,26870,28916,26873,29030,26936,29817,26957,31018,26966,28607,26976,31057,27008,28465,27012,29965,27017,27646,27019,29260,27048,12677,27061,29574,27090,30366,27097,30363,27100,26309,27126,29693,27155,12492,27176,11370,27176,11907,27182,12171,27184,30428,27186,13775,27190,12849,27192,12812,27228,30985,27229,23196,27230,12059,27252,29872,27266,11526,27271,11356,27292,29939,27308,30669,27316,29976,27323,30699,27342,11830,27343,11830,27368,12800,27370,30060,27410,30737,27416,30720,27419,11757,27470,31238,27481,11768,27489,12767,27490,14583,27497,11840,27511,30495,27550,30329,27557,11843,27580,10983,27585,11776,27659,12729,27693,13355,27704,15164,27708,11853,27719,11788,27720,13626,27722,11172,27741,29858,27743,12652,27743,12653,27769,30690,27770,12902,27772,30692,27779,11500,27779,12350,27789,12228,27789,12230,27802,12060,27807,11603,27846,11466,27865,11695,27869,13701,27870,12750,27887,15864,27945,11798,27945,31320,27963,12741,27976,12741,27982,12861,27989,12741,28023,14633,28026,15414,28034,12863,28034,14634,28060,10737,28092,12762,28123,12831,28159,12765,28168,14645,28180,15414,28194,12834,28197,14336,28200,14305,28204,14262,28207,11056,28209,12768,28216,14094,28221,14032,28223,23599,28230,13584,28237,12836,28238,13441,28238,30587,28240,11134,28240,11814,28241,13374,28251,13240,28255,10741,28259,14779,28290,14572,28295,14401,28297,14371,28298,14356,28304,12500,28309,11274,28313,14720,28326,12369,28328,12199,28332,11973,28332,12048,28334,10897,28341,11604,28343,10920,28346,30920,28354,10951,28388,14726,28403,13001,28406,12946,28411,13207,28412,13098,28428,12735,28430,12660,28433,13389,28434,13356,28437,31422,28442,12240,28444,12217,28454,11100,28456,11768,28457,13722,28465,11590,28472,12859,28473,13723,28483,11145,28498,11370,28520,11130,28524,11074,28530,11126,28530,32410,28533,13726,28541,11954,28541,32430,28558,11114,28562,11846,28570,12794,28576,10410,28629,11085,28632,12796,28659,12872,28729,11870,28743,11871,28786,10538,28789,10547,28796,12798,28833,10369,28837,31086,28844,11879,28846,12871,28855,12871,28870,12802,28888,10633,28888,10745,28888,32696,28896,32881,28900,32691,28902,32877,28906,12998,28909,10797,28916,32684,28919,11884,28921,11958,28935,10864,28935,12549,28935,32586,28949,12252,28949,12297,28950,10904,28959,12139,28960,11231,28968,11462,28971,11429,28974,11397,28977,11365,28984,11826,28985,10692,28986,11807,29002,12775,29003,12700,29061,12532,29091,11685,29109,11968,29115,30832,29160,12915,29186,31179,29200,31206,29214,31234,29261,12921,29265,10062,29301,11976,29336,12927,29406,11984,29421,11986,29428,13657,29434,13058,29436,31656,29440,12983,29445,13529,29451,13454,29509,12766,29517,13342,29559,31764,29561,12521,29586,14797,29698,31684,29812,16192,29946,16240,29970,33337,29987,34837,29998,33973,30028,13956,30096,13854,30120,34614,30197,13433,30209,34287,30355,12928,30467,16636,30495,13279,30523,34408,30547,16712,30648,16540,30832,14470,30843,32518,30878,16885,30895,34508,31048,15005,31168,14786,31276,17305,31706,12194,33050,9926,33050,32781,33201,26191,33206,26158,33282,32817,33350,26640,33374,30153,33380,29872,33542,25854,33622,25262,33687,30398,33692,29820,33733,30277,33752,26287,33863,23890,33871,23890,33927,29750,33934,29774,33962,29866,33993,22482,34052,30937,34122,29510,34186,21807,34261,30514,34274,33683,34609,33505,34615,30052,34824,32047,34982,30895,35003,30532,35364,25644,35376,32578,35662,23032,35684,33208,35698,20608,35842,22590,35845,22699,35852,21806,35860,29511,35918,21996,35992,25704,36023,22797,36052,22073,36114,21710,36150,20084,36155,29663,36272,29882,36317,22817,36380,17221,36393,18207,36397,21655,36407,17291,36409,22171,36463,17439,36467,21628,36484,22142,36488,25326,36538,28968,36539,22121,36565,25439,36594,22100,36628,20168,36634,21240,36642,20205,36649,22079,36650,18114,36766,21727,36789,17872,36791,21797,36817,21868,36846,22574,36875,18562,36885,22319,36904,17156,36910,22023,36913,22470,36920,21456,36921,20968,36921,22126,36949,24800,37016,28317,37017,28321,37022,18746,37061,22386,37067,18149,37074,22420,37136,28457,37176,28640,37220,18089,37244,24554,37247,17731,37248,21736,37252,22654,37266,24398,37281,18477,37313,28518,37332,19510,37337,19522,37338,18454,37338,23996,37365,19592,37368,23832,37375,23792,37393,19661,37402,22137,37447,20020,37450,20027,37460,23535,37473,23570,37475,24027,37477,23580,37486,23605,37531,24568,37577,18252,37623,20478,37627,17890,37635,28360,37641,20024,37645,32066,37663,32049,37696,27614,37718,28825,37724,28861,37725,29017,37735,21915,37746,17259,37754,31875,37757,20331,37770,31264,37779,19252,37791,27522,37795,19666,37827,28403,37828,19233,37838,18153,37842,17590,37855,19646,37863,18143,37872,19215,37877,23361,37879,17674,37894,22512,37902,23431,37904,20856,37924,16633,37931,19620,37937,19189,37938,22203,37963,21309,37978,18313,38012,28359,38034,27699,38037,19903,38041,29139,38084,21620,38087,18324,38100,21189,38118,19826,38144,21102,38165,18512,38165,20834,38178,21340,38216,23039,38229,17678,38259,25368,38266,20120,38274,19064,38278,18220,38292,19609,38309,11234,38322,19480,38336,28131,38369,19462,38384,18430,38419,22379,38425,26863,38426,28602,38439,19018,38441,22197,38454,8991,38458,25905,38482,19584,38485,26635,38492,18015,38512,19211,38532,19400,38545,19298,38576,10714,38602,21209,38607,20645,38613,9364,38697,19212,38712,24053,38716,10229,38720,10113,38766,25794,38770,19557,38772,19564,38800,30638,38803,20008,38820,19692,38837,26958,38842,19478,38850,22965,38858,26078,38865,19264,38891,30227,38896,19756,38902,17892,38941,31535,38942,9085,38954,29821,38973,19935,38982,19967,38990,30942,38991,20664,38999,31241,39007,30593,39015,27713,39032,28006,39052,17801,39057,28880,39075,9369,39080,19693,39092,31259,39118,17778,39136,29786,39140,9378,39140,20923,39144,29812,39163,16575,39165,31155,39175,20904,39225,9993,39226,20331,39231,20589,39234,20489,39248,18725,39271,27453,39274,20774,39281,19616,39286,10463,39292,10199,39294,20294,39313,28033,39318,24057,39335,16865,39386,28014,39421,27463,39422,17292,39432,25143,39455,17376,39462,27995,39483,19543,39524,9292,39527,20329,39540,9210,39558,23596,39572,19294,39604,19480,39618,30907,39622,18591,39628,19178,39661,8894,39662,17959,39671,29973,39672,19664,39692,9056,39729,9133,39734,18974,39737,18625,39740,18635,39741,30079,39752,23702,39765,20086,39765,20515,39785,19947,39808,18493,39822,18812,39824,30334,39838,32571,39850,9178,39863,9257,39904,20442,39908,24527,39911,23642,39943,30562,39974,10385,40008,10184,40030,20014,40036,20294,40052,30109,40060,29852,40065,29164,40073,19950,40084,32048,40085,8933,40111,8917,40133,30566,40151,10419,40163,20372,40214,28340,40218,10263,40219,29395,40225,28368,40274,20435,40282,17408,40282,29683,40285,30672,40293,19519,40306,18285,40338,24025,40340,11372,40362,17821,40376,10733,40388,30040,40393,29037,40396,18252,40413,30111,40416,29099,40419,19746,40421,27212,40444,19734,40452,10722,40455,19680,40470,16635,40471,20816,40478,28054,40514,26754,40531,17751,40554,17248,40567,24036,40584,19108,40584,26222,40590,11470,40596,19387,40598,11469,40604,19756,40622,17456,40623,19449,40626,26344,40632,19906,40648,28956,40649,28469,40656,31373,40671,20637,40673,23338,40717,17329,40728,30977,40733,18113,40744,17056,40756,31046,40774,16324,40786,23067,40787,20633,40790,28534,40793,26648,40800,26680,40802,29028,40803,18087,40804,27938,40812,19686,40814,29968,40816,29975,40827,20886,40835,19114,40838,23246,40841,27660,40852,18247,40852,19360,40858,18687,40858,23272,40869,20352,40873,20118,40882,16990,40905,28530,40914,18666,40914,19306,40917,16972,40919,19916,40921,20312,40929,21435,40937,30248,40940,23522,40940,28356,40943,18654,40956,30352,40971,20400,40972,19722,40978,27554,40981,22333,40994,21719,40999,11264,41000,19490,41002,19679,41026,23780,41031,21514,41042,28400,41059,11176,41075,11680,41078,26257,41092,11773,41104,11839,41106,11847,41117,23204,41133,11162,41143,18360,41143,19274,41151,30517,41152,30672,41161,19820,41164,19411,41173,18440,41204,21596,41205,19391,41207,11149,41207,28267,41219,30984,41226,19929,41233,27925,41250,23138,41255,18445,41260,17448,41262,27920,41269,18667,41274,19692,41275,16116,41290,18441,41296,17435,41297,18918,41308,17012,41313,17910,41320,28727,41321,22917,41352,30110,41366,19846,41367,17409,41369,21040,41381,29628,41384,16722,41394,18429,41412,19724,41419,30382,41425,22025,41436,15925,41461,23982,41462,23699,41479,25414,41500,21022,41512,14248,41556,14449,41573,14522,41586,8974,41590,19269,41603,19589,41604,26110,41608,30400,41614,13803,41619,28682,41623,30503,41641,21414,41651,31459,41655,25758,41671,17257,41680,15096,41687,11062,41701,18901,41705,15248,41706,31310,41718,19879,41730,31396,41746,21391,41747,20394,41754,22681,41763,18526,41766,20079,41771,18452,41787,15365,41787,30942,41794,28994,41796,22056,41805,15757,41807,18828,41811,18371,41812,21557,41812,28988,41824,19066,41824,30714,41838,22103,41840,18078,41843,18111,41849,31307,41850,18186,41852,16035,41858,26033,41862,25031,41866,26559,41869,23131,41870,26091,41877,21032,41885,19941,41886,21232,41894,22800,41932,23160,41933,22600,41952,21845,41969,15341,41973,22029,41980,23284,41992,21450,41999,25954,42000,14127,42011,25951,42014,25641,42023,16560,42034,25011,42043,15326,42047,14310,42058,22570,42061,20086,42092,14453,42093,16533,42095,27242,42096,23828,42127,22813,42128,22843,42128,27838,42129,14509,42130,27849,42139,23032,42150,21335,42171,23326,42172,22764,42181,23349,42188,15086,42193,24940,42207,18260,42236,25453,42243,20527,42246,18167,42252,18021,42253,15381,42253,18166,42288,20821,42292,16381,42300,24046,42303,25713,42320,26721,42322,14245,42330,15236,42338,16124,42340,15018,42341,16092,42342,14060,42346,21261,42366,25741,42370,23580,42381,21954,42383,21969,42384,25930,42396,22584,42397,25181,42402,22735,42415,19739,42419,26221,42425,26585,42431,18987,42431,26342,42433,14256,42439,15218,42450,14503,42453,15995,42459,17902,42462,15909,42468,23562,42470,15834,42474,20282,42482,24393,42494,16775,42497,18088,42498,17482,42508,18087,42539,14628,42540,14628,42540,23147,42558,15336,42561,16345,42566,15335,42571,14422,42576,24378,42577,26595,42602,27686,42620,26945,42636,23641,42658,18117,42673,19083,42676,27158,42679,19082,42700,18688,42705,15200,42708,19989,42714,18800,42726,24354,42735,14938,42749,15308,42752,27114,42768,15134,42789,19978,42790,31073,42797,17464,42819,19778,42820,25740,42822,27096,42823,17455,42826,16269,42843,29620,42846,13835,42860,16850,42866,15326,42873,30566,42876,18896,42880,18929,42896,17941,42897,16243,42897,18036,42908,17423,42909,26224,42911,19131,42919,19070,42921,24110,42940,19068,42940,19279,42949,25998,42966,16805,42968,30566,42971,17932,42988,28635,42997,26919,43005,16182,43016,23319,43037,16778,43048,18016,43050,17921,43063,26905,43117,23306,43120,15912,43152,16119,43166,24202,43177,17546,43181,15099,43200,16263,43207,16261,43219,17865,43229,19021,43234,17863,43270,16236,43303,15858,43309,18053,43322,15884,43354,18240,43358,16308,43392,17517,43392,22930,43441,16049,43459,26466,43464,17833,43466,17508,43479,18881,43481,19827,43488,17958,43497,17828,43498,15269,43515,26416,43523,16042,43524,26296,43532,18877,43535,17823,43541,17498,43543,17054,43544,16302,43552,15372,43586,17817,43605,17814,43611,17930,43615,17488,43622,15468,43635,17928,43636,19337,43644,24679,43662,16006,43667,27050,43669,17066,43676,17805,43681,25728,43691,24771,43715,16005,43721,17075,43735,19858,43737,19858,43740,27031,43744,18985,43746,17796,43758,15708,43762,18984,43768,27024,43812,27012,43816,17908,43819,23226,43820,17573,43857,16955,43910,25287,43917,25284,43926,22976,43942,18426,43949,25800,43987,17472,43992,25574,44004,18961,44029,18052,44042,26643,44060,26680,44070,17672,44072,26264,44078,15934,44079,26261,44084,18408,44088,16867,44094,15928,44104,26028,44125,16852,44134,15912,44147,15907,44155,17945,44169,26216,44175,15896,44176,17678,44198,17174,44199,22868,44216,15881,44217,18128,44219,17882,44222,18762,44227,25124,44231,15875,44259,16368,44267,17637,44267,26444,44272,16363,44274,18160,44275,17369,44332,17611,44343,16335,44362,18671,44363,26828,44371,18470,44383,18728,44395,26828,44416,17289,44422,17794,44475,16974,44479,18348,44506,19020,44519,17551,44534,16951,44545,19143,44546,25143,44573,16121,44591,26268,44594,17580,44616,17571,44632,17728,44668,19486,44717,22783,44830,26680,44837,17421,44846,25040,44874,15979,44881,15976,44882,23592,44898,28203,44941,22612,44944,15952,44945,28310,44980,17251,44982,22596,44983,15937,45004,17313,45004,22588,45014,15925,45027,16032,45055,16021,45097,16005,45118,15997,45149,24063,45152,17888,45162,27243,45204,27353,45216,27383,45243,27453,45244,15898,45245,27459,45273,27531,45288,15628,45304,27611,45337,18936,45352,10678,45362,17390,45414,10604,45458,10552,45520,17060,45524,23614,45574,16360,45620,29639,45638,15700,45640,16572,45644,15697,45707,15672,45714,16310,45827,17862,45842,18070,45874,16154,45972,16961,46018,27065,46051,16441,46125,26618,46178,17119,46217,27474,46246,16038,46376,15580,46396,16267,46401,16868,46475,17862];
var SGX_DG;
function sgxDoorNear(x,z){const a=x*10,b=z*10;if(!SGX_DG){SGX_DG=new Map();for(let i=0;i<SGX_DR.length;i+=2){const k=Math.floor(SGX_DR[i]/40)*100000+Math.floor(SGX_DR[i+1]/40);let l=SGX_DG.get(k);if(!l)SGX_DG.set(k,l=[]);l.push(i);}}
  const u=Math.floor(a/40),v=Math.floor(b/40);for(let e=u-1;e<=u+1;e++)for(let f=v-1;f<=v+1;f++){const l=SGX_DG.get(e*100000+f);if(l)for(const i of l){const p=SGX_DR[i]-a,q=SGX_DR[i+1]-b;if(p<14&&p>-14&&q<14&&q>-14&&p*p+q*q<196)return true;}}return false;}
function sgxFree(R,x,z){if(Math.abs(x-R[1])>CHW/2-1.5||Math.abs(z-R[2])>CHW/2-1.5||sgxIn(R,x,z,.3)||sgxDoorNear(x,z))return false;const rt=R[0].rt,ox=R[1],oz=R[2],K=0.01,px=(x-ox)/K,pz=(z-oz)/K,g=55;
  for(let i=0;i+5<rt.length;i+=6){const ax=rt[i],az=rt[i+1],bx=rt[i+2],bz=rt[i+3],cx=rt[i+4],cz=rt[i+5];if(px<Math.min(ax,bx,cx)-g||px>Math.max(ax,bx,cx)+g||pz<Math.min(az,bz,cz)-g||pz>Math.max(az,bz,cz)+g)continue;
    const s=(bx-ax)*(cz-az)-(bz-az)*(cx-ax)>0?1:-1,e=(x0,z0,x1,z1)=>((x1-x0)*(pz-z0)-(z1-z0)*(px-x0))*s>-g*Math.hypot(x1-x0,z1-z0);if(e(ax,az,bx,bz)&&e(bx,bz,cx,cz)&&e(cx,cz,ax,az))return false;}
  return true;}
function sgxSeg(Cq,xa,za,rx,rz,a,b,k){if(k>14||CUR&&CUR.lod||b-a<2.4)return;const T=REAL.T.get(Cq.ci*1000+Cq.cj);if(!T)return;const R=[T,(Cq.X0+Cq.X1)/2,(Cq.Z0+Cq.Z1)/2],nx=-rz,nz=rx,st=LB('stat'),sg=LB('ssign'),P=(s,d)=>[xa+rx*s+nx*d,za+rz*s+nz*d],n=Math.max(1,Math.round((b-a)/5.4)),w=(b-a)/n;
  const q=P((a+b)/2,1.7);if(sgxIn(R,q[0],q[1],.1))return;let t=SGX_KT[k];if(k===9){const c=P((a+b)/2,0);t=SGX_HAIR.some(h=>Math.hypot(h[0]-c[0],h[1]-c[1])<(b-a)/2+1)?8:t;}for(let i=0;i<n;i++)sgxDeco(st,sg,P,rx,rz,a+w*i,w,t,3.12,sgxFr(R),SGX_UP&&k===15);}
const SGX_HAIR=[[2620.18,2955.0,-0.894,0.448],[2741.58,3071.99,0.943,0.332],[4332.16,1588.43,-0.815,0.579],[-424.4,3456.33,-0.417,0.909],[2609.35,2933.29,-0.896,0.443],[1354.46,2183.18,0.483,-0.876],[2841.21,1309.75,-0.999,-0.032],[-2560.21,4504.16,0.123,-0.992],[-2128.38,2941.74,-0.163,0.987],[-1640.55,3342.59,0.136,-0.991],[-1259.94,3354.2,0.986,0.169],[514.04,3114.33,-0.893,-0.45],[2943.97,1298.33,0.997,0.074],[3779.1,2752.25,0.408,-0.913],[3656.54,2543.86,-0.297,-0.955],[3952.38,929.25,-0.615,-0.788],[2831.31,1472.01,0.081,-0.997],[-1154.56,3461.48,0.988,-0.151],[1232.14,2766.51,-0.519,0.855],[1603.22,2594.21,0.124,0.992],[-2588.61,4317.76,0.085,-0.996],[2614.15,2942.92,-0.895,0.447]];
function sgxRealHair(Cq,T,ox,oz){const R=[T,ox,oz],hw=(Cq.X1-Cq.X0)/2;for(const [x,z,nx,nz] of SGX_HAIR){if(Math.abs(x-ox)>hw||Math.abs(z-oz)>hw)continue;const rx=nz,rz=-nx;
    for(const u of [1.05,-1.05,.85,-.85]){const wx=x-nx+rx*u,wz=z-nz+rz*u;if(!sgxIn(R,wx-nx*.3,wz-nz*.3,.02)||sgxIn(R,wx+nx*.55,wz+nz*.55,.05))continue;sgxPole(LB('stat'),LB('ssign'),wx+nx*.34,wz+nz*.34,rx,rz,1.4,1.3,.15,.34);break;}}}
function sgxShopX(K){const {S,T,W,dc,P:P0,nx,nz}=K;if(CUR&&CUR.lod||T.key==='subway'||T.L&&T.L.carts)return;const st=LB('stat',S.fx,S.fz),sg=LB('ssign',S.fx,S.fz),rx=nz,rz=-nx,A=P0(-W/2,0),B=P0(W/2,0),fl=(B[0]-A[0])*rx+(B[1]-A[1])*rz<0,O=fl?B:A,P=(s,d)=>[O[0]+rx*s+nx*d,O[1]+rz*s+nz*d];
  const hair=T.key==='hair'&&(!INT_RS||/헤어|hair|미용|바버|barber|이발|살롱|salon|컷/i.test(INT_RS[10]||''));
  if(hair){for(const s of [-.02,W+.02]){const q=P(s,.4);sgxPole(st,sg,q[0],q[1],rx,rz,1.45,1.25,.15,.4);}if(!INT_RS)sgxBlade(st,sg,P,rx,rz,.5,.1,4.36,.86,.86*368/96,.13,0,(64%21)*96,1984+Math.floor(64/21)*368,96,368);}
  const q=P(W/2,0),h=sgxH(q[0],q[1],91),t=T.food?9:T.key==='pharm'?4:T.key==='hair'?8:9;
  if(!INT_RS&&h<.45&&W>4){const w=Math.min(3.2,W-.5),D=W/2+(fl?-dc:dc),s=Math.max(.2,Math.min(W-w-.2,D-w/2));sgxAwn(sg,P,rx,rz,s,w,2.97,.03,.95,Math.floor(h*35.4)&15);}   // 문 위 차양
  if(INT_RS)return;const D=W/2+(fl?-dc:dc);for(const s of [.75,W-.75]){if(Math.abs(s-D)<2.0)continue;const g=P(s,.62),r=sgxH(g[0],g[1],96);if(r<.25)sgxProp(st,sg,g[0],g[1],rx,rz,0,t,0);else if(r<.62)sgxProp(st,sg,g[0],g[1],rx,rz,2,t,sgxH(g[0],g[1],97));}}
function mbSplit(L){const G=new Map();let moved=0;
  for(const mb of L){const p=mb.p,n=mb.n;if(!p||!p.length)continue;const N=p.length;let i=0;
    while(i<N){const ax=Math.abs(n[i])>0.9999?0:Math.abs(n[i+1])>0.9999?1:Math.abs(n[i+2])>0.9999?2:-1;if(ax<0){i+=9;continue;}
      const sg=n[i+ax]>0?1:-1,d=p[i+ax],a=ax===0?1:0,b=ax===2?1:2;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,j=i;
      // 이어진 같은 평면 삼각형을 한 덩이로 (바둑판 바닥 · 원판)
      while(j<N&&n[j+ax]*sg>0.9999&&Math.abs(p[j+ax]-d)<1e-4&&Math.abs(p[j+3+ax]-d)<1e-4&&Math.abs(p[j+6+ax]-d)<1e-4){
        let q0=1e9,q1=-1e9,r0=1e9,r1=-1e9;for(let k=0;k<9;k+=3){const u=p[j+k+a],v=p[j+k+b];if(u<q0)q0=u;if(u>q1)q1=u;if(v<r0)r0=v;if(v>r1)r1=v;}
        if(j>i&&(q0>x1+0.01||q1<x0-0.01||r0>y1+0.01||r1<y0-0.01))break;
        if(q0<x0)x0=q0;if(q1>x1)x1=q1;if(r0<y0)y0=r0;if(r1>y1)y1=r1;j+=9;}
      if(j===i){i+=9;continue;}
      const K=ax*2+(sg>0?1:0);let nd=d;
      if((x1-x0)*(y1-y0)>1e-4){for(let t=0;t<4;t++){let hit=false;const c=Math.round(nd*100);
          for(let q=c-1;q<=c+1&&!hit;q++){const A=G.get(K+q*8);if(A)for(let z=0;z<A.length;z+=5)if(Math.abs(A[z]-nd)<0.0025&&Math.min(A[z+2],x1)-Math.max(A[z+1],x0)>0.015&&Math.min(A[z+4],y1)-Math.max(A[z+3],y0)>0.015){nd=A[z]+sg*0.003;hit=true;break;}}
          if(!hit)break;}
        const k=K+Math.round(nd*100)*8;let A=G.get(k);if(!A)G.set(k,A=[]);A.push(nd,x0,x1,y0,y1);
        if(nd!==d){moved++;const e=nd-d;for(let k2=i+ax;k2<j;k2+=3)p[k2]+=e;}}
      i=j;}}
  return moved;}
const NOCOP_L=['road','inter','side','grass','stat','wall','store','rstore','front','sign','ssign','isign','glow','glass'];
function mbSplitCtx(ctx){if(!ctx.mbs)return 0;return mbSplit(NOCOP_L.map(k=>ctx.mbs[k]).filter(Boolean));}
function realClampTile(ci,cj,T){const Q=getChunk(ci,cj);if(!Q||!T.bv)return;const ox=(Q.X0+Q.X1)/2,oz=(Q.Z0+Q.Z1)/2,m=3,x0=REAL_IN[0]+m,z0=REAL_IN[1]+m,x1=REAL_IN[2]-m,z1=REAL_IN[3]-m;
  if(Q.X0>x0+80&&Q.X1<x1-80&&Q.Z0>z0+80&&Q.Z1<z1-80)return;
  const v=T.bv,B=T.bi,ar=(a,n)=>{let q=0;for(let i=0;i<n;i++){const k=(a+i)*2,m2=(a+(i+1)%n)*2;q+=v[k]*v[m2+1]-v[m2]*v[k+1];}return Math.abs(q)/2e4;},A0=[];
  if(B)for(let k=0;k+14<=B.length;k+=14)A0.push(ar(B[k],B[k+1]));
  for(let i=0;i+1<v.length;i+=2){const x=ox+v[i]*0.01,z=oz+v[i+1]*0.01,a=clamp(x,x0,x1),b=clamp(z,z0,z1);if(a!==x)v[i]=Math.round((a-ox)*100);if(b!==z)v[i+1]=Math.round((b-oz)*100);}
  // 거의 다 길 위에 있던 건물은 납작한 판이 되므로 없앤다
  if(B)for(let k=0,q=0;k+14<=B.length;k+=14,q++){const n=B[k+1],a=ar(B[k],n);if(a<A0[q]-0.5&&(a<A0[q]*0.3||a<20)){B[k+1]=0;B[k+3]=0;B[k+10]=0;B[k+12]=0;}}
  const c=T.cb;if(c)for(let i=0;i+5<c.length;i+=6){const A=c[i+4]/10000,ca=Math.cos(A),sa=Math.sin(A),E=()=>{const x=ox+c[i]*0.01,z=oz+c[i+1]*0.01,w=c[i+2]*0.01,l=c[i+3]*0.01,ex=Math.abs(ca)*w+Math.abs(sa)*l,ez=Math.abs(sa)*w+Math.abs(ca)*l;
        return [[x0-x+ex,1,0],[x+ex-x1,-1,0],[z0-z+ez,0,1],[z+ez-z1,0,-1]].reduce((p,q)=>q[0]>p[0]?q:p);};
      let q=E();const m0=q[0]>0.05;for(let t=0;t<8&&q[0]>0.05;t++){const pw=q[1]*ca-q[2]*sa,pl=q[1]*sa+q[2]*ca,W=Math.abs(pw)>Math.abs(pl),d=W?pw:pl,s=Math.sign(d),h=(W?c[i+2]:c[i+3])*0.01,k=Math.min(q[0]/Math.abs(d)/2,h-0.05);if(k<=0.01)break;
        c[i+(W?2:3)]=Math.max(5,Math.round((h-k)*100));c[i]+=Math.round((W?ca:sa)*s*k*100);c[i+1]+=Math.round((W?-sa:ca)*s*k*100);q=E();}
      if(m0&&(q[0]>0.3||c[i+2]<30||c[i+3]<30)){c[i]=Math.round((clamp(ox+c[i]*0.01,x0+1,x1-1)-ox)*100);c[i+1]=Math.round((clamp(oz+c[i+1]*0.01,z0+1,z1-1)-oz)*100);c[i+2]=c[i+3]=5;c[i+5]=0;}}}
var OLD_DOORS;
function doorPut(x,z,nx,nz,t,w){if(CUR&&CUR.lod)return;(CUR?(CUR.doors||(CUR.doors=[])):(OLD_DOORS||(OLD_DOORS=[]))).push(x,z,nx,nz,t,w);}
function storefronts(cx,cz,w,d,skip=-1){
  const H=4.2-SIDE_H,hw=w/2,hd=d/2,e=0.03;let si=-1;
  for(const [ox,oz,rx,rz,len] of [[cx+hw+e,cz+hd,0,-1,d],[cx-hw-e,cz-hd,0,1,d],[cx-hw,cz+hd+e,1,0,w],[cx+hw,cz-hd-e,-1,0,w]]){if(++si===skip)continue;
    const n=Math.max(1,Math.round(len/6)),uw=len/n,mb=LB('store',ox,oz),sc=[];
    for(let k=0;k<n;k++){let t=Math.floor(Math.random()*8);if(!CUR)t=Math.floor(hash2(Math.round(ox+rx*uw*(k+0.5)),Math.round(oz+rz*uw*(k+0.5)),72)*8);{const dx=ox+rx*uw*(k+0.5)-rz,dz=oz+rz*uw*(k+0.5)+rx;t=sgxShop(t,dx,dz,!k);sgxTile(ox+rx*uw*k,oz+rz*uw*k,rx,rz,uw,t);doorPut(dx,dz,-rz,rx,t<8?t:200+t,uw);sc.push([uw*k,uw,t,ssVar(dx,dz)]);}}
    ssFront(ox,oz,rx,rz,len,sc,0.24);
  }
}
function bladeSign(cx,cz,w,d,h){
  const sides=[[1,0,d],[-1,0,d],[0,1,w],[0,-1,w]];const [nx,nz,len]=pick(sides);const tx=-nz,tz=nx;
  const along=(len/2-1.3)*(Math.random()<0.5?1:-1);const fx=cx+nx*(nx?w/2:0)+tx*along,fz=cz+nz*(nz?d/2:0)+tz*along;
  const sx=fx+nx*0.62,sz=fz+nz*0.62,L=rand(3.4,Math.min(6,h-6))*(upTaken(fx,fz)?0:1),y0=5.2,tile=Math.floor(Math.random()*4);if(L<3||adlNoBlade(cx,cz,w,d,h,nx,nz))return;doorPut(fx+nx,fz+nz,nx,nz,8+tile,0);
  const mb=LB('sign',sx,sz),us=0.125/1.0,vs=0.49/L,u0=tile*0.125+0.004;
  // 넓은 두 면 (법선 ±t)
  mb.face(sx-nx*0.5+tx*0.09,y0,sz-nz*0.5+tz*0.09,nx,0,nz,0,1,0,1.0,L,WHITE,us*0.97,vs,u0,0.505);
  mb.face(sx+nx*0.5-tx*0.09,y0,sz+nz*0.5-tz*0.09,-nx,0,-nz,0,1,0,1.0,L,WHITE,us*0.97,vs,u0,0.505);
  const st=LB('stat',sx,sz);st.box(sx-nx*0.55,y0+L/2,sz-nz*0.55,nx?0.12:0.08,L+0.2,nz?0.12:0.08,COL.steel);
  st.box(sx,y0-0.08,sz,nx?1.1:0.24,0.16,nz?1.1:0.24,COL.steel);st.box(sx,y0+L+0.08,sz,nx?1.1:0.24,0.16,nz?1.1:0.24,COL.steel);
}
function billboard(cx,cz,w,d,h,hr=h){const adR=adlRoof(cx,cz,w,d,hr);
  const [nx,nz]=pick([[1,0],[-1,0],[0,1],[0,-1]]);const tx=-nz,tz=nx;const bw=Math.min(10,(nx?d:w)-2),bh=bw*0.5;if(bw<6)return;
  const px=cx+nx*((nx?w/2:d/2)-1.2),pz=cz+nz*((nz?d/2:w/2)-1.2),y0=h+2.2;
  const tile=Math.floor(Math.random()*4),reg=[[0.5,0.75],[0.5,0.5],[0,0.25],[0.5,0.25]][tile];
  if(adR)return;const ox=px+tx*bw/2+nx*0.12,oz=pz+tz*bw/2+nz*0.12; // 오른쪽 벡터 -t → 법선이 바깥(+n)을 향하고 글자가 바로 읽힘
  LB('sign',px,pz).face(ox,y0,oz,-tx,0,-tz,0,1,0,bw,bh,WHITE,0.49/bw,0.245/bh,reg[0]+0.004,reg[1]+0.003);
  const st=LB('stat',px,pz);st.box(px-nx*0.05,y0+bh/2,pz-nz*0.05,nx?0.15:bw+0.3,bh+0.3,nz?0.15:bw+0.3,COL.steel);
  for(const s of [-0.35,0.35])st.box(px+tx*bw*s-nx*0.6,h+1.1,pz+tz*bw*s-nz*0.6,0.18,2.4,0.18,COL.steel);
  for(const s of [-0.4,-0.13,0.13,0.4])st.box(px+tx*bw*s+nx*0.45,y0+bh+0.3,pz+tz*bw*s+nz*0.45,0.25,0.12,0.5,COL.dark);
}
function roofDetails(mb,cx,cz,w,d,h,tall){
  for(let k=0;k<3;k++)if(srand()<0.6){const ax=cx+srange(-w/3,w/3),az=cz+srange(-d/3,d/3),sx=srange(1.5,3),sy=srange(1,2),sz=srange(1.5,3);
    mb.box(ax,h+sy/2,az,sx,sy,sz,C('#9a9c9f'));mb.geom(new THREE.CylinderGeometry(Math.min(sx,sz)*0.3,Math.min(sx,sz)*0.3,0.08,12),M4(ax,h+sy+0.04,az),C('#2c2e31'));}
  if(srand()<0.3){const tx=cx+w/4,tz=cz-d/4;mb.geom(new THREE.CylinderGeometry(1.3,1.3,2.6,12),M4(tx,h+3.1,tz),C('#7a5a43'));mb.geom(new THREE.ConeGeometry(1.4,0.8,12),M4(tx,h+4.8,tz),C('#5b4231'));
    for(const [lx,lz] of [[1,1],[1,-1],[-1,1],[-1,-1]])mb.box(tx+lx*0.9,h+0.9,tz+lz*0.9,0.14,1.8,0.14,COL.steel);}
  if(Math.random()<0.5){const ax=cx-w/3,az=cz+d/3,ah=rand(3,7);mb.geom(new THREE.CylinderGeometry(0.06,0.09,ah,6),M4(ax,h+ah/2,az),COL.steel);mb.box(ax,h+ah,az,0.5,0.08,0.08,COL.steel);}
  if(Math.random()<0.6){mb.box(cx-w/4,h+1.3,cz+d/4,2.4,2.6,2,C('#86817a'));}
  if(tall&&w>14&&d>14){mb.flat(cx-5,cz-5,cx+5,cz+5,h+0.12,C('#3a3c40'));for(let k=0;k<24;k++){const a=k/24*Math.PI*2;mb.box(cx+Math.cos(a)*3.6,h+0.14,cz+Math.sin(a)*3.6,0.6,0.02,0.6,COL.yellow);}
    mb.box(cx-1.1,h+0.14,cz,0.35,0.02,2.6,WHITE);mb.box(cx+1.1,h+0.14,cz,0.35,0.02,2.6,WHITE);mb.box(cx,h+0.14,cz,1.9,0.02,0.35,WHITE);}
}
const SHOP_T=[
  {key:'mart',tile:0,name:'그랜드마트 24',band:'#1c58c8',acc:'#ff8a1f',msgc:'#8fd0ff',floor:['#ecebe7','#dddbd5'],cell:0.6,low:'#f2f1ec',stripe:'#1c58c8',up:'#f4f3ef',ceil:'#e4e3df',tint:[1.0,0.99,0.96],amb:0.42},
  {key:'chicken',tile:1,name:'황금치킨',band:'#c21f17',acc:'#ffd23f',msgc:'#ffd23f',floor:['#7a4a2a','#6a3f23'],cell:0.3,plank:1,low:'#5e3820',stripe:'#c21f17',up:'#ead3a9',ceil:'#4a3020',tint:[1.0,0.8,0.55],amb:0.36},
  {key:'cafe',tile:2,name:'그랜드 커피',band:'#1d5e43',acc:'#f2e6c9',msgc:'#a6e6c0',floor:['#a5794f','#936a44'],cell:0.45,low:'#24513c',stripe:'#c9ad7f',up:'#ece6da',ceil:'#38322e',tint:[1.0,0.86,0.64],amb:0.36},
  {key:'bunsik',tile:3,name:'분식나라',band:'#e8641a',acc:'#ffffff',msgc:'#ffc27a',floor:['#dcc9a4','#cdb894'],cell:0.5,low:'#f0913a',stripe:'#ffffff',up:'#fff4de',ceil:'#ebe4d6',tint:[1.0,0.95,0.86],amb:0.42},
  {key:'gun',tile:4,name:'그랜드 총포상',band:'#2b2e34',mapc:'#ff5a3c',acc:'#e0402a',msgc:'#ff9a7a',floor:['#6a6d72','#5d6065'],cell:0.8,low:'#4f6150',stripe:'#c8361e',up:'#dcd6ca',ceil:'#4a4a4e',tint:[1.0,0.98,0.95],amb:0.52},
].concat(intTypes());
const SHOP_DOOR=1.7,SHOP_FT=0.3;
class LitMB extends MB{
  constructor(lit){super();this.lit=lit;}
  faceL(ox,oy,oz,rx,ry,rz,ux,uy,uz,w,h,col,nu=1,nv=1,col2=null,raw=false){
    const nx=ry*uz-rz*uy,ny=rz*ux-rx*uz,nz=rx*uy-ry*ux;
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
      const cc=col2&&((i+j)&1)?col2:col;const a0=i/nu*w,a1=(i+1)/nu*w,b0=j/nv*h,b1=(j+1)/nv*h;
      for(const [a,b] of [[a0,b0],[a1,b0],[a1,b1],[a0,b0],[a1,b1],[a0,b1]]){
        const x=ox+rx*a+ux*b,y=oy+ry*a+uy*b,z=oz+rz*a+uz*b;this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(0,0);
        if(raw)this.c.push(cc.r,cc.g,cc.b);else{const L=this.lit(x,y,z,nx,ny,nz);this.c.push(cc.r*L[0],cc.g*L[1],cc.b*L[2]);}}
    }
  }
  // 축 정렬 상자 (월드 좌표 AABB). o.top: 윗면 색, o.raw: 조명 없이 그대로(발광), o.noTop, o.sides: 면 마스크
  boxL(x0,y0,z0,x1,y1,z1,col,o={}){
    const sx=x1-x0,sy=y1-y0,sz=z1-z0,raw=!!o.raw,m=o.sides||63;
    if(m&1)this.faceL(x1,y0,z1,0,0,-1,0,1,0,sz,sy,col,1,1,null,raw);
    if(m&2)this.faceL(x0,y0,z0,0,0,1,0,1,0,sz,sy,col,1,1,null,raw);
    if(m&4)this.faceL(x0,y0,z1,1,0,0,0,1,0,sx,sy,col,1,1,null,raw);
    if(m&8)this.faceL(x1,y0,z0,-1,0,0,0,1,0,sx,sy,col,1,1,null,raw);
    if(!o.noTop&&(m&16))this.faceL(x0,y1,z1,1,0,0,0,0,-1,sx,sz,o.top||col,1,1,null,raw);
    if(o.bottom)this.faceL(x0,y0,z0,1,0,0,0,0,1,sx,sz,col,1,1,null,raw);
  }
}
const _sc=new THREE.Color();
const smooth01=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const MART_CHAINS=[
  {name:'그랜드마트 24',fas:0,band:'#1c58c8',acc:'#ff8a1f',stripe:'#1c58c8',cap:'#1c58c8',para:['#1c58c8','#f4f4f0'],msgc:'#8fd0ff',mapc:'#3f86ff'},
  {name:'새벽24',fas:1,band:'#16244c',acc:'#ffc53d',stripe:'#16244c',cap:'#ffb81c',para:['#16244c','#ffc53d'],msgc:'#ffd77a',mapc:'#ffc53d'},
  {name:'포켓마트',fas:2,fb:0.92,band:'#f3f2ee',acc:'#d7262e',stripe:'#d7262e',cap:'#d7262e',para:['#d7262e','#f6f6f2'],msgc:'#ff9a94',mapc:'#ff4b4b'},
];
const FAS={chicken:3,cafe:4,bunsik:5,gun:6};
const fasUV=i=>[(i%2)*0.5,1-(Math.floor(i/2)+1)*0.125];
const postUV=i=>[(i%8)*0.125,0.5-(Math.floor(i/8)+1)*0.25];
const GC={blk:C('#151619'),gm:C('#2c2f34'),poly:C('#202124'),steel:C('#5a5f66'),wood:C('#5e3419'),wood2:C('#80492a'),od:C('#4b5240'),tan:C('#9a8361'),red:C('#a8231b'),brass:C('#b08a3a'),
  lens:new THREE.Color(0.06,0.16,0.3),dot:new THREE.Color(2.6,0.25,0.15),wht:new THREE.Color(1.5,1.5,1.4)};
function gBox(mb,x,y,z,sx,sy,sz,c,rx=0,ry=0,rz=0){if(!rx&&!ry&&!rz){mb.box(x,y,z,sx,sy,sz,c,{bottom:true});return;}mb.geom(new THREE.BoxGeometry(sx,sy,sz),M4(x,y,z,ry,rx,rz),c);}
let GQ=1;
function gCyl(mb,x,y,z,rB,rF,len,c,seg=12,ax='z'){mb.geom(new THREE.CylinderGeometry(rF,rB,len,Math.max(5,Math.round(seg*GQ))),M4(x,y,z,0,ax==='z'?Math.PI/2:0,ax==='x'?-Math.PI/2:0),c);}
const GUNS={
  pistol(mb){
    gBox(mb,0,0.072,0.055,0.029,0.033,0.2,GC.gm);
    for(let k=0;k<7;k++)gBox(mb,0,0.072,-0.038+k*0.008,0.031,0.027,0.0028,GC.blk);
    gBox(mb,-0.0148,0.079,0.072,0.002,0.013,0.045,GC.blk);
    gBox(mb,0,0.0915,0.146,0.005,0.007,0.008,GC.blk);gBox(mb,0,0.0915,-0.036,0.022,0.008,0.009,GC.blk);
    gBox(mb,0,0.0955,0.146,0.003,0.003,0.002,GC.wht);for(const s of [-1,1])gBox(mb,s*0.006,0.0955,-0.041,0.003,0.003,0.002,GC.wht);
    gBox(mb,0,0.047,0.062,0.026,0.018,0.165,GC.poly);gBox(mb,0,0.037,0.128,0.022,0.01,0.05,GC.poly);
    for(let k=0;k<3;k++)gBox(mb,0,0.031,0.112+k*0.014,0.023,0.003,0.006,GC.blk);
    gCyl(mb,0,0.072,0.156,0.0068,0.0068,0.004,GC.blk,10);gCyl(mb,0,0.072,0.1565,0.0042,0.0042,0.004,new THREE.Color(0,0,0),8);
    gBox(mb,0,0.017,0.052,0.009,0.004,0.06,GC.poly);gBox(mb,0,0.028,0.081,0.009,0.026,0.005,GC.poly);gBox(mb,0,0.027,0.036,0.006,0.022,0.005,GC.blk,0.28);
    gBox(mb,0,-0.015,-0.012,0.03,0.106,0.048,GC.poly,0.28);gBox(mb,0,-0.018,-0.012,0.032,0.066,0.036,GC.blk,0.28);
    gBox(mb,0,-0.07,-0.027,0.032,0.009,0.05,GC.blk,0.28);gBox(mb,0,0.064,-0.045,0.013,0.012,0.012,GC.steel);
  },
  smg(mb){
    gBox(mb,0,0.062,0.07,0.042,0.064,0.25,GC.blk);gBox(mb,0,0.035,0.11,0.04,0.012,0.17,GC.gm);
    gBox(mb,0,0.099,0.08,0.024,0.01,0.21,GC.gm);for(let k=0;k<13;k++)gBox(mb,0,0.106,-0.012+k*0.016,0.026,0.004,0.008,GC.blk);
    gBox(mb,0,0.123,0.05,0.03,0.03,0.052,GC.poly);gBox(mb,0,0.124,0.078,0.024,0.022,0.004,GC.dot);gBox(mb,0,0.124,0.023,0.022,0.02,0.003,GC.lens);
    gCyl(mb,0,0.062,0.25,0.02,0.02,0.11,GC.gm,12);for(const s of [-1,1])for(let k=0;k<4;k++)gBox(mb,s*0.0198,0.062,0.212+k*0.022,0.003,0.011,0.011,GC.blk);
    gCyl(mb,0,0.062,0.32,0.009,0.009,0.03,GC.blk,10);
    gBox(mb,0,-0.058,0.112,0.025,0.17,0.038,GC.poly,-0.12);gBox(mb,0,-0.142,0.122,0.029,0.012,0.044,GC.blk,-0.12);
    gBox(mb,0,-0.012,-0.006,0.03,0.1,0.042,GC.poly,0.26);gBox(mb,0,0.012,0.05,0.008,0.004,0.056,GC.blk);gBox(mb,0,0.022,0.033,0.006,0.02,0.005,GC.blk,0.25);
    gBox(mb,0,-0.026,0.21,0.026,0.074,0.03,GC.poly,-0.14);
    for(const s of [-1,1])gBox(mb,s*0.017,0.072,-0.165,0.006,0.006,0.25,GC.steel);gBox(mb,0,0.047,-0.29,0.042,0.078,0.012,GC.blk);gBox(mb,0,0.072,-0.04,0.04,0.008,0.012,GC.steel);
    gBox(mb,-0.025,0.078,0.03,0.01,0.008,0.022,GC.steel);
  },
  shotgun(mb){
    gBox(mb,0,0.06,0.06,0.045,0.07,0.21,GC.blk);gBox(mb,-0.0228,0.07,0.07,0.002,0.03,0.07,GC.gm);gBox(mb,0,0.097,0.06,0.02,0.006,0.2,GC.gm);
    gCyl(mb,0,0.08,0.43,0.012,0.011,0.55,GC.gm,12);gCyl(mb,0,0.08,0.707,0.0072,0.0072,0.006,new THREE.Color(0,0,0),8);
    gCyl(mb,0,0.051,0.37,0.0125,0.0125,0.43,GC.blk,12);gCyl(mb,0,0.051,0.587,0.0135,0.0135,0.014,GC.steel,12);
    gCyl(mb,0,0.062,0.31,0.026,0.024,0.2,GC.wood2,14);for(let k=0;k<7;k++)gCyl(mb,0,0.062,0.226+k*0.028,0.0268,0.0268,0.007,GC.wood,14);
    gBox(mb,0,0.0915,0.7,0.004,0.006,0.004,GC.wht);
    gBox(mb,0,-0.012,-0.022,0.032,0.09,0.052,GC.wood,0.35);
    gBox(mb,0,0.04,-0.16,0.036,0.068,0.24,GC.wood,-0.1);gBox(mb,0,0.02,-0.285,0.04,0.11,0.06,GC.wood,-0.1);gBox(mb,0,0.018,-0.322,0.043,0.122,0.016,GC.blk,-0.1);
    gBox(mb,0,0.012,0.045,0.009,0.004,0.06,GC.blk);gBox(mb,0,0.022,0.03,0.006,0.02,0.005,GC.blk,0.25);
    for(let k=0;k<5;k++){gCyl(mb,0.027,0.062,0.005+k*0.024,0.0095,0.0095,0.048,GC.red,8,'y');gCyl(mb,0.027,0.036,0.005+k*0.024,0.0098,0.0098,0.008,GC.brass,8,'y');}
    gBox(mb,0.024,0.062,0.053,0.004,0.06,0.115,GC.blk);
  },
  sniper(mb){
    gCyl(mb,0,0.078,0.08,0.021,0.021,0.25,GC.gm,14);gCyl(mb,0,0.078,0.53,0.0135,0.011,0.66,GC.blk,12);
    gBox(mb,0,0.078,0.885,0.031,0.026,0.06,GC.blk);for(const s of [-1,1])for(let k=0;k<3;k++)gBox(mb,s*0.0158,0.078,0.868+k*0.016,0.002,0.015,0.008,GC.gm);
    gBox(mb,0,0.046,0.34,0.052,0.046,0.38,GC.od);for(const s of [-1,1])for(let k=0;k<5;k++)gBox(mb,s*0.0265,0.05,0.2+k*0.06,0.002,0.018,0.03,GC.blk);
    gBox(mb,0,0.042,0.06,0.05,0.052,0.21,GC.od);gBox(mb,0,-0.01,-0.006,0.031,0.1,0.046,GC.poly,0.3);
    gBox(mb,0,-0.034,0.09,0.024,0.074,0.052,GC.blk);gBox(mb,0,0.012,0.045,0.009,0.004,0.058,GC.blk);gBox(mb,0,0.022,0.03,0.006,0.02,0.005,GC.blk,0.25);
    gBox(mb,0,0.05,-0.22,0.042,0.062,0.34,GC.od,-0.05);gBox(mb,0,0.094,-0.18,0.036,0.03,0.17,GC.tan);gBox(mb,0,0.018,-0.395,0.046,0.135,0.026,GC.blk);
    gBox(mb,0,-0.032,-0.26,0.03,0.042,0.13,GC.od);
    gCyl(mb,-0.035,0.078,0.03,0.0045,0.0045,0.04,GC.steel,8,'x');mb.geom(new THREE.SphereGeometry(0.009,8,6),M4(-0.056,0.074,0.03),GC.blk);
    gCyl(mb,0,0.14,0.08,0.016,0.016,0.32,GC.blk,16);gCyl(mb,0,0.14,0.27,0.016,0.027,0.06,GC.blk,16);gCyl(mb,0,0.14,0.306,0.027,0.027,0.012,GC.blk,16);
    gCyl(mb,0,0.14,0.3125,0.023,0.023,0.002,GC.lens,16);gCyl(mb,0,0.14,-0.1,0.022,0.017,0.05,GC.blk,16);gCyl(mb,0,0.14,-0.126,0.02,0.02,0.002,GC.lens,14);
    gCyl(mb,0,0.165,0.1,0.009,0.009,0.022,GC.gm,10,'y');gCyl(mb,-0.024,0.14,0.1,0.009,0.009,0.02,GC.gm,10,'x');
    for(const z of [0.0,0.17]){gBox(mb,0,0.108,z,0.03,0.034,0.016,GC.gm);gCyl(mb,0,0.14,z,0.019,0.019,0.016,GC.gm,14);}
    for(const s of [-1,1])gBox(mb,s*0.013,0.014,0.38,0.006,0.007,0.22,GC.blk);gBox(mb,0,0.02,0.49,0.034,0.014,0.03,GC.blk);
  },
};
const _gv=new THREE.Vector3(),_gn=new THREE.Vector3(),_gnm=new THREE.Matrix3();
function mbAppend(dst,src,m,lit){_gnm.getNormalMatrix(m);
  for(let i=0;i<src.p.length;i+=3){_gv.set(src.p[i],src.p[i+1],src.p[i+2]).applyMatrix4(m);_gn.set(src.n[i],src.n[i+1],src.n[i+2]).applyMatrix3(_gnm).normalize();
    dst.p.push(_gv.x,_gv.y,_gv.z);dst.n.push(_gn.x,_gn.y,_gn.z);dst.u.push(0,0);
    if(lit){const L=lit(_gv.x,_gv.y,_gv.z,_gn.x,_gn.y,_gn.z),hi=0.05*Math.max(0,_gn.y)+0.02;dst.c.push(src.c[i]*L[0]*1.3+hi,src.c[i+1]*L[1]*1.3+hi,src.c[i+2]*L[2]*1.3+hi);}
    else dst.c.push(src.c[i],src.c[i+1],src.c[i+2]);
    if(dst.e)dst.e.push(dst.ev);}}
let martN=1;
function fTri(mb,a,b,c,col){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  mb.p.push(...a,...b,...c);for(let i=0;i<3;i++){mb.n.push(nx,ny,nz);mb.c.push(col.r,col.g,col.b);mb.u.push(0,0);}}
function fTriDir(mb,a,b,c,col,dir){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];const d=(uy*vz-uz*vy)*dir[0]+(uz*vx-ux*vz)*dir[1]+(ux*vy-uy*vx)*dir[2];if(d>=0)fTri(mb,a,b,c,col);else fTri(mb,a,c,b,col);}
function fQuadDir(mb,a,b,c,d,col,dir){fTriDir(mb,a,b,c,col,dir);fTriDir(mb,a,c,d,col,dir);}
function fQuad(mb,a,b,c,d,col,wantUp){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];const ny=uz*vx-ux*vz;
  if((ny>0)===wantUp){fTri(mb,a,b,c,col);fTri(mb,a,c,d,col);}else{fTri(mb,a,c,b,col);fTri(mb,a,d,c,col);}}
function shopFront(K){
  const {S,T,W,dc,DW,F0,P,ob,vfaceOut,st,nx,nz,tx,tz}=K;
  if(T.lay){intFront(K);return;}
  const fr=LB('front',S.fx,S.fz),gw=LB('glow',S.fx,S.fz),band=C(T.band);
  const at=(u,v,y)=>{const p=P(u,v);return [p[0],y,p[1]];};
  // 간판: 몸체 + 가운데 간판 그림 + 양옆은 그림 오른쪽 끝 배경을 늘려 이어 붙인다
  ob(-W/2-0.15,W/2+0.15,-0.32,0,3.04,3.96,band,{top:C('#1d1f24')});
  {const [u0,v0]=fasUV(T.fas),y0=3.05,y1=3.95,h=y1-y0,tw=Math.min(W+0.3,h*8),gc=new THREE.Color(1,1,1).multiplyScalar(T.fb||1.32);
    vfaceOut(fr,-tw/2,tw/2,-0.325,y0,y1,gc,0.497/tw,0.1235/h,u0+0.0015,v0+0.0008);
    const side=(a,b)=>{if(b-a>0.01)vfaceOut(fr,a,b,-0.325,y0,y1,gc,0.0001,0.1235/h,u0+0.4975,v0+0.0008);};
    side(-W/2-0.15,-tw/2);side(tw/2,W/2+0.15);
    const ac=C(T.acc).multiplyScalar(2.2);vfaceOut(gw,-W/2-0.15,W/2+0.15,-0.33,3.0,3.04,ac);}
  // 유리 포스터 (눈높이)
  const PST={mart:[0,1,2,3,4,5,6,7],chicken:[8,9,8],cafe:[10,11,10],bunsik:[12,13,12],gun:[14,15,14]}[T.key];
  {let pi=Math.floor(Math.random()*PST.length);const pc=new THREE.Color(0.95,0.95,0.95);
    for(const [a,b] of [[-W/2+0.25,dc-DW/2-0.25],[dc+DW/2+0.25,W/2-0.25]]){const n=Math.floor((b-a)/1.05);
      for(let k=0;k<Math.min(n,3);k++){if(Math.random()<0.25)continue;const c=a+0.55+k*1.05,sz=k===1?0.5:0.62,y=k===1?2.05:1.2;const [pu,pv]=postUV(PST[pi++%PST.length]);
        vfaceOut(fr,c-sz/2,c+sz/2,0.135,y,y+sz,pc,0.1225/sz,0.245/sz,pu+0.0012,pv+0.0025);}}}
  // 문 손잡이 스티커 · 영업시간 표시 (작은 띠)
  const ry=(u0,u1,v0,v1,h,kind='bench')=>{const [x0,z0,x1,z1]=K.aabb(u0,u1,v0,v1);addStatic(new Body({shape:'box',hw:(x1-x0)/2,hl:(z1-z0)/2,x:(x0+x1)/2,z:(z0+z1)/2,h,kind,static:true}));};
  const free=(u,r)=>Math.abs(u-dc)>DW/2+r+0.6&&Math.abs(u)<W/2-r;
  const cyl=(u,v,y0,y1,r,col,seg=8)=>{const p=P(u,v);st.geom(new THREE.CylinderGeometry(r,r,y1-y0,seg,1,true),M4(p[0],(y0+y1)/2,p[1]),col);};
  // 파라솔 탁자 세트
  const tableSet=(u,v,colA,colB,tableC,chairC)=>{
    ob(u-0.36,u+0.36,v-0.36,v+0.36,F0+0.7,F0+0.74,tableC);ob(u-0.03,u+0.03,v-0.03,v+0.03,F0,F0+0.7,C('#cfcfcb'));ob(u-0.28,u+0.28,v-0.28,v+0.28,F0,F0+0.03,C('#cfcfcb'));
    for(const sd of [-1,1]){const cu=u+sd*0.62;ob(cu-0.22,cu+0.22,v-0.22,v+0.22,F0+0.42,F0+0.46,chairC);ob(cu+sd*0.18,cu+sd*0.22,v-0.22,v+0.22,F0+0.46,F0+0.9,chairC);
      for(const [a,b] of [[-0.18,-0.18],[0.18,-0.18],[-0.18,0.18],[0.18,0.18]])ob(cu+a-0.02,cu+a+0.02,v+b-0.02,v+b+0.02,F0,F0+0.42,chairC);}
    cyl(u,v,F0+0.74,F0+2.25,0.022,C('#e8e8e4'));
    const R=1.1,y0=F0+2.02,y1=F0+2.34,c0=at(u,v,y1+0.02);for(let k=0;k<8;k++){const a0=k/8*Math.PI*2,a1=(k+1)/8*Math.PI*2;
      const p0=at(u+Math.cos(a0)*R,v+Math.sin(a0)*R,y0),p1=at(u+Math.cos(a1)*R,v+Math.sin(a1)*R,y0),col=C(k%2?colA:colB);fTriDir(st,c0,p0,p1,col,[0,1,0]);fTriDir(st,c0,p1,p0,col.clone().multiplyScalar(0.6),[0,-1,0]);
      const mx=(p0[0]+p1[0])/2-c0[0],mz=(p0[2]+p1[2])/2-c0[2];fQuadDir(st,p0,p1,at(u+Math.cos(a1)*R,v+Math.sin(a1)*R,y0-0.12),at(u+Math.cos(a0)*R,v+Math.sin(a0)*R,y0-0.12),col,[mx,0,mz]);}
    ry(u-0.86,u+0.86,v-0.38,v+0.38,0.95);};
  // 줄무늬 차양 (유리 위에서 바깥으로 비스듬히)
  const awning=(ca,cb)=>{const n=Math.max(4,Math.round(W/0.45));for(let k=0;k<n;k++){const u0=-W/2+0.05+(W-0.1)*k/n,u1=-W/2+0.05+(W-0.1)*(k+1)/n,col=C(k%2?ca:cb);
      const a=at(u0,-0.02,3.0),b=at(u1,-0.02,3.0),c=at(u1,-1.35,2.5),d=at(u0,-1.35,2.5);fQuad(st,a,b,c,d,col,true);fQuad(st,a,b,c,d,col.clone().multiplyScalar(0.55),false);
      const e=at(u0,-1.35,2.26),f=at(u1,-1.35,2.26);fQuadDir(st,d,c,f,e,col,[nx,0,nz]);fQuadDir(st,d,c,f,e,col.clone().multiplyScalar(0.55),[-nx,0,-nz]);}
    for(const u of [-W/2+0.08,W/2-0.08]){const p=at(u,-1.3,2.5),q=at(u,-0.05,2.75);const mb=st;mb.geom(new THREE.CylinderGeometry(0.012,0.012,Math.hypot(1.25,0.25),5),new THREE.Matrix4().lookAt(new THREE.Vector3(...p),new THREE.Vector3(...q),new THREE.Vector3(0,1,0)).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2)).setPosition((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2),C('#2a2a2c'));}};
  const aBoard=(u,v,col,poster)=>{ob(u-0.3,u+0.3,v-0.04,v+0.04,F0+0.05,F0+0.95,col);ob(u-0.33,u+0.33,v-0.05,v+0.05,F0+0.92,F0+0.98,C('#3a2a1e'));
    for(const sd of [-0.28,0.28])ob(u+sd-0.02,u+sd+0.02,v-0.12,v+0.12,F0,F0+0.08,C('#3a2a1e'));
    if(poster!=null){const [pu,pv]=postUV(poster);vfaceOut(fr,u-0.26,u+0.26,v-0.045,F0+0.32,F0+0.84,new THREE.Color(0.9,0.9,0.9),0.1225/0.52,0.245/0.52,pu+0.0012,pv+0.0025);}
    ry(u-0.32,u+0.32,v-0.12,v+0.12,1.0,'bench');};
  if(T.key==='mart'){
    const cand=[];for(let u=-W/2+1.0;u<=W/2-1.0;u+=0.5)if(free(u,0.95))cand.push(u);
    const picks=[];for(const u of cand){if(picks.every(p=>Math.abs(p-u)>2.4))picks.push(u);if(picks.length>=2)break;}
    for(const u of picks)tableSet(u,-1.05,T.para[0],T.para[1],C('#f2f2ee'),C(T.key==='mart'&&T.fas===2?'#d8d8d4':'#2f6a3a'));
    // 아이스크림 냉동고 · 분리수거함 (문 반대편 벽 끝)
    const fu=dc<0?W/2-0.75:-W/2+0.75;if(free(fu,0.6)&&picks.every(p=>Math.abs(p-fu)>1.7)){
      ob(fu-0.55,fu+0.55,-0.68,-0.06,F0,F0+0.82,C('#f2f2ee'));ob(fu-0.55,fu+0.55,-0.69,-0.67,F0+0.1,F0+0.5,C(T.acc));
      ob(fu-0.5,fu+0.5,-0.63,-0.11,F0+0.82,F0+0.86,new THREE.Color(0.55,0.72,0.85));ry(fu-0.55,fu+0.55,-0.68,-0.06,0.9);
      const bu=fu+(dc<0?-1:1)*0.95;if(free(bu,0.6))['#2a6fd6','#f2c21c','#2f9a4a'].forEach((c,k)=>{const u=bu+(dc<0?-1:1)*k*0.44;ob(u-0.2,u+0.2,-0.48,-0.08,F0,F0+0.78,C(c),{top:C('#e8e8e4')});});}
  }else if(T.key==='chicken'){
    // 배달 오토바이
    const su=dc<0?W/2-1.3:-W/2+1.3;if(free(su,1.0)){const v=-1.25,w0=(a)=>{const p=P(su+a,v);const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(nx?0:Math.PI/2,0,nx?Math.PI/2:0));
        m.setPosition(p[0],F0+0.22,p[1]);st.geom(new THREE.CylinderGeometry(0.22,0.22,0.1,14),m,C('#1b1b1d'));st.geom(new THREE.CylinderGeometry(0.11,0.11,0.105,10),m,C('#9a9ea4'));};
      w0(-0.62);w0(0.62);ob(su-0.5,su+0.35,v-0.13,v+0.13,F0+0.3,F0+0.42,C('#d9d9d6'));ob(su+0.3,su+0.45,v-0.12,v+0.12,F0+0.3,F0+1.05,C('#b81c14'));
      ob(su+0.38,su+0.44,v-0.32,v+0.32,F0+1.02,F0+1.06,C('#26262a'));ob(su-0.45,su-0.02,v-0.15,v+0.15,F0+0.62,F0+0.74,C('#1f1f22'));ob(su-0.58,su-0.18,v-0.17,v+0.17,F0+0.42,F0+0.62,C('#b81c14'));
      ob(su-0.72,su-0.2,v-0.24,v+0.24,F0+0.75,F0+1.22,C('#c8221a'));ob(su-0.73,su-0.19,v-0.245,v+0.245,F0+1.0,F0+1.08,C('#ffd23f'));
      ob(su+0.45,su+0.52,v-0.06,v+0.06,F0+0.82,F0+0.92,new THREE.Color(1.8,1.7,1.4));ry(su-0.75,su+0.55,v-0.3,v+0.3,1.1);}
    const bu=-(dc<0?W/2-1.3:-W/2+1.3);if(free(bu,0.5))aBoard(bu,-0.9,C('#1c1c1e'),8);
  }else if(T.key==='cafe'){
    awning('#17523a','#efe4c6');
    const cand=[];for(let u=-W/2+0.9;u<=W/2-0.9;u+=0.5)if(free(u,0.7))cand.push(u);const picks=[];for(const u of cand){if(picks.every(p=>Math.abs(p-u)>1.9))picks.push(u);if(picks.length>=2)break;}
    for(const u of picks){const v=-0.95;const p=P(u,v);st.geom(new THREE.CylinderGeometry(0.33,0.33,0.04,14),M4(p[0],F0+0.73,p[1]),C('#2b2b2d'));cyl(u,v,F0,F0+0.72,0.03,C('#1d1d1f'));
      for(const sd of [-1,1]){const cu=u+sd*0.55;const q=P(cu,v);st.geom(new THREE.CylinderGeometry(0.19,0.19,0.04,12),M4(q[0],F0+0.45,q[1]),C('#8a5a3a'));cyl(cu,v,F0,F0+0.44,0.02,C('#1d1d1f'));
        ob(cu+sd*0.16,cu+sd*0.19,v-0.17,v+0.17,F0+0.46,F0+0.86,C('#8a5a3a'));}
      ry(u-0.78,u+0.78,v-0.36,v+0.36,0.9);}
    const bu=dc<0?dc+DW/2+0.7:dc-DW/2-0.7;if(Math.abs(bu)<W/2-0.4&&picks.every(p=>Math.abs(p-bu)>1.1))aBoard(bu,-0.7,C('#1e2a24'),10);
    for(const u of [-W/2+0.35,W/2-0.35]){ob(u-0.22,u+0.22,-0.5,-0.06,F0,F0+0.5,C('#cfc6b6'));const p=P(u,-0.28);for(let k=0;k<3;k++)st.geom(new THREE.IcosahedronGeometry(0.24+k*0.03,0),M4(p[0],F0+0.62+k*0.22,p[1],k),C(k%2?'#3d7a35':'#2f6a2a'));ry(u-0.22,u+0.22,-0.5,-0.06,1.0);}
  }else if(T.key==='bunsik'){
    awning('#ea6a1c','#fff4de');
    const bu=dc<0?W/2-0.5:-W/2+0.5;cyl(bu,-1.1,F0,F0+2.4,0.02,C('#d8d8d4'));
    {const [pu,pv]=postUV(12);vfaceOut(fr,bu-0.24,bu+0.24,-1.107,F0+1.3,F0+2.3,new THREE.Color(0.9,0.9,0.9),0.1225/0.48,0.245/1.0,pu+0.0012,pv+0.0025);}
    ob(bu-0.26,bu+0.26,-1.106,-1.094,F0+1.3,F0+2.3,C('#d8261c'));ry(bu-0.1,bu+0.1,-1.2,-1.0,2.4);
    const au=dc<0?dc+DW/2+0.8:dc-DW/2-0.8;if(Math.abs(au)<W/2-0.5&&Math.abs(au-bu)>0.9)aBoard(au,-0.75,C('#f4ead6'),13);
  }else if(T.key==='gun'){
    ob(-W/2-0.05,W/2+0.05,-0.26,0,2.86,3.04,C('#5b5f66'));                                   // 셔터 상자
    for(const [a,b] of [[-W/2,dc-DW/2],[dc+DW/2,W/2]])for(let u=a+0.1;u<b-0.05;u+=0.14)ob(u-0.012,u+0.012,-0.06,-0.035,F0+0.32,2.86,C('#2b2d31'));
    for(const [a,b] of [[-W/2,dc-DW/2],[dc+DW/2,W/2]])for(const y of [F0+0.9,F0+1.9])ob(a,b,-0.07,-0.03,y,y+0.04,C('#2b2d31'));
    const cu=dc<0?W/2-0.2:-W/2+0.2;ob(cu-0.08,cu+0.08,-0.42,-0.18,2.66,2.78,C('#e6e6e2'));ob(cu-0.03,cu+0.03,-0.44,-0.41,2.69,2.75,new THREE.Color(0.02,0.02,0.03));ob(cu-0.02,cu+0.02,-0.2,0,2.7,2.8,C('#9a9ea4'));
  }
}
function makeShop(B,cx,cz,w,d,h,side,T,force){
  const nx=side===0?1:side===1?-1:0,nz=side===2?1:side===3?-1:0;   // 바깥쪽 법선
  const tx=-nz,tz=nx;                                                 // 접선
  const L=nx?d:w,Db=nx?w:d;                                           // 정면 길이 · 건물 깊이
  const W=Math.min(L-1.4,15.5),Dp=Math.min(Db-2.2,force?9.5:10.5);
  if(W<(T.lay?5.6:8)||Dp<6.2)return false;
  T=T.key==='mart'?Object.assign({},T,MART_CHAINS[force?0:(T.chain!==undefined?T.chain:(martN++%MART_CHAINS.length))]):Object.assign({},T,{fas:FAS[T.key]});
  const ex=(L-W)/2-0.7;let off=force&&force.off!=null?clamp(force.off,-ex,ex):rand(-ex,ex);
  const fx=cx+nx*w/2+tx*off,fz=cz+nz*d/2+tz*off;                    // 정면 위 실내 중심 (u=0, v=0)
  const P=(u,v)=>[fx+tx*u-nx*v,fz+tz*u-nz*v];
  const toL=(x,z)=>{const dx=x-fx,dz=z-fz;return [dx*tx+dz*tz,-(dx*nx+dz*nz)];};
  const aabb=(u0,u1,v0,v1)=>{const a=P(u0,v0),b=P(u1,v1);return [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];};
  const F0=SIDE_H,Hc=SIDE_H+3.55,DW=SHOP_DOOR;
  let dc=force&&force.door!=null?force.door:rand(-W/2+1.6,W/2-1.6);dc=clamp(dc,-W/2+1.4,W/2-1.4);
  const S={T,name:T.name,side,nx,nz,tx,tz,fx,fz,W,Dp,Hc,dc,P,toL,statics:[],npcs:[],cd:0,door:0,mesh:null,lights:[],spots:[],clerk:null,cx:0,cz:0};
  const cc=P(0,Dp/2);S.cx=cc[0];S.cz=cc[1];
  const dp=P(dc,0.15);S.dX=dp[0];S.dZ=dp[1];
  const di=P(dc,1.4),dO=P(dc,-1.7);S.inX=di[0];S.inZ=di[1];S.outX=dO[0];S.outZ=dO[1];
  // --- 충돌체 (건물 하나를 실내를 뺀 조각들로) ---
  const sbox=(u0,u1,v0,v1,hh,kind,o={})=>{if(u1-u0<0.02||v1-v0<0.02)return null;const [x0,z0,x1,z1]=aabb(u0,u1,v0,v1);
    const b=addStatic(new Body({shape:'box',hw:(x1-x0)/2,hl:(z1-z0)/2,x:(x0+x1)/2,z:(z0+z1)/2,h:hh,kind,static:true}));Object.assign(b,o);b.shop=S;S.statics.push(b);return b;};
  const uA=-L/2-off,uB=L/2-off,HH=h+1;
  sbox(uA,uB,Dp,Db,HH,'bldg');                                        // 뒤쪽 덩어리
  sbox(uA,-W/2,0,Dp,HH,'bldg',{thin:-W/2-uA<1,shopWall:true});         // 왼쪽 벽체
  sbox(W/2,uB,0,Dp,HH,'bldg',{thin:uB-W/2<1,shopWall:true});           // 오른쪽 벽체
  sbox(-W/2,dc-DW/2,0,SHOP_FT,HH,'bldg',{thin:true,shopWall:true});    // 정면 유리벽 (문 왼쪽)
  sbox(dc+DW/2,W/2,0,SHOP_FT,HH,'bldg',{thin:true,shopWall:true});     // 정면 유리벽 (문 오른쪽)
  {const b=sbox(dc-DW/2,dc+DW/2,0,SHOP_FT,HH-2.62,'bldg',{thin:true,shopWall:true});if(b){b.y=2.62;}} // 문 위 상인방 (사람은 아래로 통과)
  sbox(-W/2,W/2,0,Dp,HH,'shopblock',{carOnly:true});                   // 차량만 막는 두꺼운 상자 (얇은 벽 관통 방지)
  // --- 바깥 모습 ---
  const st=LB('stat',fx,fz),gl=LB('glass',fx,fz),sg=LB('sign',fx,fz);
  const ob=(u0,u1,v0,v1,y0,y1,col,o)=>{const [x0,z0,x1,z1]=aabb(u0,u1,v0,v1);st.box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,col,o);};
  // 바깥을 향한 세로면: u0→u1, 높이 y0..y1, 깊이 v
  const vfaceOut=(mb,u0,u1,v,y0,y1,col,us,vs,uo,vo)=>{const a=P(u0,v),b=P(u1,v);const rx=nz,rz=-nx;
    const o=((b[0]-a[0])*rx+(b[1]-a[1])*rz)>0?a:b;mb.face(o[0],y0,o[1],rx,0,rz,0,1,0,Math.abs(u1-u0),y1-y0,col,us||0,vs||0,uo||0,vo||0);};
  const frame=C('#2a2d33'),band=C(T.band);
  ob(-W/2-0.02,dc-DW/2,0.0,SHOP_FT-0.03,F0,F0+0.32,frame);ob(dc+DW/2,W/2+0.02,0.0,SHOP_FT-0.03,F0,F0+0.32,frame);   // 하단 걸레받이
  ob(-W/2-0.02,W/2+0.02,0,SHOP_FT-0.03,3.0,4.22,C('#3a3c41'));                                                    // 상단 벽
  ob(dc-DW/2,dc+DW/2,0.02,SHOP_FT-0.05,2.6,2.68,frame);                                                     // 문틀 위
  shopFront({S,T,W,dc,DW,F0,P,aabb,ob,vfaceOut,st,nx,nz,tx,tz});
  // 창살 · 유리
  const muls=[-W/2,W/2,dc-DW/2,dc+DW/2];
  for(const [a,b] of [[-W/2,dc-DW/2],[dc+DW/2,W/2]]){const n=Math.max(1,Math.round((b-a)/2.3));for(let k=1;k<n;k++)muls.push(a+(b-a)*k/n);
    for(let k=0;k<n;k++){const g0=a+(b-a)*k/n,g1=a+(b-a)*(k+1)/n;/* 유리판은 shopPanes 가 따로 그림 */}}
  vfaceOut(gl,dc-DW/2,dc+DW/2,0.15,2.68,3.0,WHITE);
  for(const m of muls){const e=Math.abs(m)>=W/2-0.01?0.09:0.05;ob(m-e,m+e,0.04,SHOP_FT-0.04,F0+0.32,3.0,frame);}
  // 정면 양옆 (건물 모서리까지) 1층 마감
  for(const [a,b] of [[uA,-W/2],[W/2,uB]]){const len=b-a;if(len<0.05)continue;
    if(len>=4.4){let t=Math.floor(Math.random()*8);{const q=P((a+b)/2,-1);t=sgxShop(t,q[0],q[1],1);doorPut(q[0],q[1],nx,nz,t<8?t:200+t,len);const c=P(a,0),d=P(b,0),o=(d[0]-c[0])*nz-(d[1]-c[1])*nx>0?c:d;sgxTile(o[0]+nx*0.03,o[1]+nz*0.03,nz,-nx,len,t);ssFront(o[0],o[1],nz,-nx,len,[[0,len,t,ssVar(q[0],q[1])]]);}}
    else vfaceOut(st,a,b,-0.02,SIDE_H,4.2,C('#8d877d'));}
  // --- 실내 ---
  const tint=T.tint,amb=T.amb;
  const lit=(x,y,z,qx,qy,qz)=>{let Ld=0;for(const q of S.lights){const dx=q.x-x,dy=q.y-y,dz=q.z-z,d2=dx*dx+dy*dy+dz*dz,dd=Math.sqrt(d2)||1;const nd=(dx*qx+dy*qy+dz*qz)/dd;Ld+=q.k*(0.25+0.75*Math.max(0,nd))/(1+d2/6.5);}
    const [u,v]=toL(x,z);const wd=Math.min(W/2-Math.abs(u),v-SHOP_FT,Dp-v,y-F0+0.6,Hc-y+0.4);const ao=0.7+0.3*smooth01(0,1.3,wd);
    return [(amb+Ld*tint[0])*ao,(amb+Ld*tint[1])*ao,(amb+Ld*tint[2])*ao];};
  const M=new LitMB(lit);S.mb=M;
  const IB=(u0,u1,v0,v1,y0,y1,col,o)=>{const [x0,z0,x1,z1]=aabb(u0,u1,v0,v1);M.boxL(x0,y0,z0,x1,y1,z1,col,o);};
  const ES=(u0,u1,v0,v1,y0,y1,r,g,b)=>{_sc.setRGB(r,g,b);IB(u0,u1,v0,v1,y0,y1,_sc.clone(),{raw:true});};
  const solid=(u0,u1,v0,v1,hh)=>sbox(Math.min(u0,u1),Math.max(u0,u1),Math.min(v0,v1),Math.max(v0,v1),hh,'furn');
  const addLight=(u,v,k,y=Hc-0.04)=>{const p=P(u,v);S.lights.push({x:p[0],y,z:p[1],k});};
  // 방 안쪽을 향한 세로면 (u0→u1 at v) / (v0→v1 at u)
  const wallV=(u0,u1,v,y0,y1,col,face,cell)=>{const a=P(u0,v),b=P(u1,v);const mx=nx*face,mz=nz*face,rx=mz,rz=-mx;
    const o=((b[0]-a[0])*rx+(b[1]-a[1])*rz)>0?a:b;const len=Math.abs(u1-u0);M.faceL(o[0],y0,o[1],rx,0,rz,0,1,0,len,y1-y0,col,Math.max(1,Math.round(len/cell)),Math.max(1,Math.round((y1-y0)/cell)));};
  const wallU=(u,v0,v1,y0,y1,col,face,cell)=>{const a=P(u,v0),b=P(u,v1);const mx=tx*face,mz=tz*face,rx=mz,rz=-mx;
    const o=((b[0]-a[0])*rx+(b[1]-a[1])*rz)>0?a:b;const len=Math.abs(v1-v0);M.faceL(o[0],y0,o[1],rx,0,rz,0,1,0,len,y1-y0,col,Math.max(1,Math.round(len/cell)),Math.max(1,Math.round((y1-y0)/cell)));};
  // 타입별 가구 배치 (조명 위치를 먼저 정해야 굽기가 맞는다)
  const s=dc<0?1:-1;                                         // 계산대 쪽 (문 반대편)
  const dm=(dx,dz)=>dx>0.5?1:dx<-0.5?2:dz>0.5?4:8;           // 한쪽 방향 면만 그리는 마스크
  const plan=[];const P_=(f)=>plan.push(f);
  if(T.key==='mart'){
    for(const v of [Dp*0.3,Dp*0.68])for(let u=-W/2+1.6;u<=W/2-1.5;u+=2.6){addLight(u,v,0.95);P_(()=>ES(u-0.65,u+0.65,v-0.16,v+0.16,Hc-0.04,Hc-0.01,2.4,2.4,2.3));}
    const ce=Math.min(4.0,Dp-2.6),cu0=s*(W/2-2.35),cu1=s*(W/2-1.6);
    P_(()=>{IB(Math.min(cu0,cu1),Math.max(cu0,cu1),0.95,ce,F0,F0+1.02,C('#dcd8cf'),{top:C('#4e4c49')});
      IB(Math.min(cu0,cu1)+0.15,Math.max(cu0,cu1)-0.15,1.4,1.85,F0+1.02,F0+1.08,C('#26282c'));                    // 계산대 단말
      {const m0=Math.min(cu0,cu1)+0.2,m1=Math.max(cu0,cu1)-0.2;IB(m0,m1,1.55,1.6,F0+1.08,F0+1.42,C('#1a1b1e'));ES(m0+0.03,m1-0.03,1.6,1.605,F0+1.11,F0+1.39,0.5,0.95,1.5);
        IB(m0,m1,2.1,2.4,F0+1.02,F0+1.08,C('#e8e8e4'));IB(m0+0.05,m0+0.3,2.5,2.75,F0+1.02,F0+1.4,C('#2a2b2e'));ES(m0+0.07,m0+0.28,2.48,2.5,F0+1.25,F0+1.32,1.6,0.4,0.2);}
      const ru0=s*(W/2-0.45),ru1=s*(W/2-0.06);IB(Math.min(ru0,ru1),Math.max(ru0,ru1),1.0,ce-0.1,F0+0.9,F0+2.35,C('#3a3a3e'));
      for(let r=0;r<5;r++)for(let k=0;k<Math.floor((ce-1.2)/0.16);k++){const v=1.08+k*0.16,y=F0+1.0+r*0.27;_sc.setHSL(Math.random(),0.6,0.45+Math.random()*0.2);
        const fu=s*(W/2-0.47);IB(Math.min(fu,fu-s*0.02),Math.max(fu,fu-s*0.02),v,v+0.13,y,y+0.2,_sc.clone(),{sides:dm(-s*tx,-s*tz)});}});
    solid(cu0,cu1,0.95,ce,1.1);solid(s*(W/2-0.45),s*(W/2-0.05),1.0,ce-0.1,2.4);
    S.clerk={u:s*(W/2-1.0),v:(0.95+ce)/2,face:-s};
    // 뒷벽 음료 냉장고
    const fz0=Dp-0.62;P_(()=>{IB(-W/2+0.35,W/2-0.35,fz0,Dp-0.01,F0,F0+0.12,C('#2b2d31'));IB(-W/2+0.35,W/2-0.35,fz0,Dp-0.01,F0+2.2,F0+2.45,C('#e8e8e6'));
      ES(-W/2+0.4,W/2-0.4,Dp-0.06,Dp-0.03,F0+0.15,F0+2.2,2.1,2.35,2.6);
      for(let u=-W/2+0.4;u<=W/2-0.35;u+=0.78)IB(u-0.03,u+0.03,fz0,fz0+0.06,F0+0.12,F0+2.2,C('#f0f0ee'));
      for(let r=0;r<5;r++){const y=F0+0.2+r*0.4;IB(-W/2+0.4,W/2-0.4,fz0+0.08,Dp-0.08,y-0.02,y,C('#9aa0a6'),{noTop:false});
        for(let u=-W/2+0.5;u<W/2-0.5;u+=0.13){_sc.setHSL([0,0.08,0.33,0.58,0.95][Math.floor(Math.random()*5)],0.75,0.48);IB(u,u+0.09,fz0+0.15,fz0+0.24,y,y+0.26,_sc.clone(),{sides:dm(nx,nz)|16});}}});
    solid(-W/2+0.35,W/2-0.35,fz0,Dp,2.5);
    // 진열대 (깊이 방향으로 긴 곤돌라)
    const z0=s>0?-W/2+1.4:-W/2+3.7,z1=s>0?W/2-3.7:W/2-1.4,len=z1-z0;const n=Math.max(1,Math.floor((len+1.25)/2.15));const used=n*2.15-1.25,st0=z0+(len-used)/2;
    const gv0=2.7,gv1=Math.max(gv0+1.4,Dp-1.85);
    for(let i=0;i<n;i++){const u0=st0+i*2.15,u1=u0+0.9;
      P_(()=>{IB(u0,u1,gv0,gv1,F0,F0+0.12,C('#2e3035'));IB(u0+0.41,u1-0.41,gv0,gv1,F0+0.12,F0+1.68,C('#f1f0ec'));IB(u0,u1,gv0-0.05,gv0,F0,F0+1.68,C(T.cap));IB(u0,u1,gv0-0.07,gv0-0.05,F0+1.5,F0+1.66,C(T.acc));
        for(const y of [F0+0.42,F0+0.82,F0+1.22,F0+1.62])IB(u0,u1,gv0,gv1,y-0.025,y,C('#d9d8d3'));
        for(const y of [F0+0.12,F0+0.42,F0+0.82,F0+1.22])for(const sd of [0,1]){let v=gv0+0.06;while(v<gv1-0.25){const pw=0.16+Math.random()*0.16,ph=0.14+Math.random()*0.2;
          _sc.setHSL(Math.random(),0.55+Math.random()*0.3,0.38+Math.random()*0.25);const a=sd?u1-0.34:u0+0.04;IB(a,a+0.3,v,v+pw-0.03,y,y+ph,_sc.clone(),{sides:dm(sd?tx:-tx,sd?tz:-tz)|16});v+=pw;}}});
      solid(u0,u1,gv0-0.05,gv1,1.8);
      S.spots.push([u1+0.6,gv0+0.6+Math.random()*(gv1-gv0-1.2)]);}
    S.spots.push([dc+s*1.8,1.5]);
    // 창가 바 테이블 (문에서 먼 쪽 유리 앞) + 높은 의자 · 커피머신 · 온수기
    {const segs=[[-W/2+0.35,dc-DW/2-0.9],[dc+DW/2+0.9,W/2-0.35]].filter(([a,b])=>b-a>1.6).sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]));
     if(segs.length){let [a,b]=segs[0];if(b-a>4.2){if(Math.abs(a)>Math.abs(b))a=b-4.2;else b=a+4.2;}
       const blocked=(Math.max(a,b)>Math.min(cu0,cu1)-0.9&&Math.min(a,b)<Math.max(cu0,cu1)+0.9);
       if(!blocked){P_(()=>{IB(a,b,0.32,0.72,F0+1.02,F0+1.07,C('#cdbb9c'));IB(a,b,0.32,0.38,F0,F0+1.02,C('#3a3a3e'));
         for(let u=a+0.45;u<b-0.3;u+=0.75){IB(u-0.17,u+0.17,0.95,1.29,F0+0.72,F0+0.77,C('#2e3035'));IB(u-0.03,u+0.03,1.09,1.15,F0,F0+0.72,C('#9aa0a6'));IB(u-0.16,u+0.16,0.96,1.28,F0,F0+0.02,C('#9aa0a6'));}
         const ku=a+0.12;IB(ku,ku+0.42,0.35,0.7,F0+1.07,F0+1.62,C('#2b2c30'));ES(ku+0.05,ku+0.37,0.705,0.71,F0+1.38,F0+1.52,0.35,0.9,1.2);IB(ku+0.12,ku+0.3,0.62,0.71,F0+1.1,F0+1.18,C('#9aa0a6'));
         const hu=b-0.45;IB(hu,hu+0.33,0.38,0.68,F0+1.07,F0+1.5,C('#e2e2de'));ES(hu+0.05,hu+0.28,0.685,0.69,F0+1.32,F0+1.4,1.6,0.35,0.2);});
         solid(a,b,0.32,0.72,1.1);}}}
    // 구급상자 (체력 회복)
    {const p=P(dc-s*(-1.6),Dp-1.25);S.pick={x:p[0],z:p[1]};}
  }else if(T.key==='chicken'||T.key==='bunsik'){
    const kv0=Dp-1.75,kv1=Dp-1.05,ku0=-W/2+0.55,ku1=Math.min(W/2-1.5,ku0+Math.max(4,W*0.6));
    for(const v of [Dp*0.25+0.6,Dp*0.6])for(let u=-W/2+1.8;u<=W/2-1.6;u+=3.0)addLight(u,v,T.key==='chicken'?0.85:0.92,Hc-0.95);
    addLight((ku0+ku1)/2,Dp-0.6,1.0);
    P_(()=>{for(const q of S.lights){const [u,v]=toL(q.x,q.z);if(q.y<Hc-0.5){IB(u-0.015,u+0.015,v-0.015,v+0.015,q.y+0.12,Hc,C('#1a1a1a'));
        if(T.key==='chicken'){ES(u-0.2,u+0.2,v-0.2,v+0.2,q.y-0.04,q.y+0.12,2.4,1.7,0.85);}else ES(u-0.32,u+0.32,v-0.09,v+0.09,q.y,q.y+0.07,2.3,2.15,1.95);}else ES(u-0.55,u+0.55,v-0.15,v+0.15,Hc-0.04,Hc-0.01,2.2,2.2,2.1);}
      IB(ku0,ku1,kv0,kv1,F0,F0+1.05,C(T.key==='chicken'?'#4a2a17':'#f4f0e6'),{top:C(T.key==='chicken'?'#2a1a10':'#c9c2b4')});
      IB(ku0,ku1,kv0-0.02,kv0,F0+0.1,F0+0.9,C(T.band));
      // 주방 배식구 (뒷벽) · 메뉴판
      ES(ku0+0.3,ku1-0.3,Dp-0.04,Dp-0.01,F0+1.1,F0+1.9,2.4,2.0,1.4);
      const mb0=ku0+0.2,mb1=ku1-0.2;IB(mb0-0.06,mb1+0.06,Dp-0.06,Dp-0.01,F0+2.05,F0+3.05,C('#1b1b1d'));
      const n=Math.max(3,Math.floor((mb1-mb0)/0.75));for(let k=0;k<n;k++){const a=mb0+(mb1-mb0)*k/n+0.06,b=mb0+(mb1-mb0)*(k+1)/n-0.06;
        ES(a,b,Dp-0.075,Dp-0.06,F0+2.5,F0+2.95,T.key==='chicken'?2.6:2.8,T.key==='chicken'?1.9:2.4,T.key==='chicken'?0.9:1.6);
        ES(a,b,Dp-0.075,Dp-0.06,F0+2.12,F0+2.42,1.9,1.9,1.8);}
      if(T.key==='chicken'){const fu0=W/2-1.25,fu1=W/2-0.35;IB(fu0,fu1,Dp-0.75,Dp-0.02,F0,F0+2.1,C('#c21f17'));ES(fu0+0.08,fu1-0.08,Dp-0.77,Dp-0.75,F0+0.2,F0+1.95,2.2,2.5,2.7);
        for(let r=0;r<4;r++)for(let k=0;k<5;k++){const u=fu0+0.12+k*0.15,y=F0+0.25+r*0.45;IB(u,u+0.08,Dp-0.7,Dp-0.6,y,y+0.3,C(k%2?'#c9a227':'#5a8f3a'));}
        const tvu=-s*(W/2-0.04);IB(Math.min(tvu,tvu-s*0.06),Math.max(tvu,tvu-s*0.06),Dp*0.45-0.8,Dp*0.45+0.8,F0+1.9,F0+2.8,C('#111114'));
        const sc=-s*(W/2-0.105);ES(Math.min(sc,sc-s*0.01),Math.max(sc,sc-s*0.01),Dp*0.45-0.72,Dp*0.45+0.72,F0+1.97,F0+2.73,0.6,1.5,0.9);}
    });
    solid(ku0,ku1,kv0,kv1,1.1);if(T.key==='chicken')solid(W/2-1.25,W/2-0.35,Dp-0.75,Dp,2.2);
    S.clerk={u:(ku0+ku1)/2,v:Dp-0.55,face:-1,n:true};
    // 식탁 격자
    const tw=T.key==='chicken'?0.95:1.2,td=T.key==='chicken'?0.95:0.8;
    for(let v=2.3;v<=kv0-1.25;v+=2.15)for(let u=-W/2+1.25;u<=W/2-1.2;u+=2.3){if(Math.abs(u-dc)<1.6&&v<3.2)continue;
      P_(()=>{IB(u-tw/2,u+tw/2,v-td/2,v+td/2,F0+0.72,F0+0.77,C(T.key==='chicken'?'#8a5a32':'#e9e4da'));IB(u-0.05,u+0.05,v-0.05,v+0.05,F0,F0+0.72,C('#2a2a2c'));
        IB(u-0.3,u+0.3,v-0.3,v+0.3,F0,F0+0.02,C('#2a2a2c'));
        for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]]){if(T.key==='bunsik'&&b!==0)continue;const su=u+a*(tw/2+0.32),sv=v+b*(td/2+0.32);
          IB(su-0.19,su+0.19,sv-0.19,sv+0.19,F0+0.42,F0+0.47,C(T.key==='chicken'?'#c21f17':'#f0913a'));IB(su-0.03,su+0.03,sv-0.03,sv+0.03,F0,F0+0.42,C('#2a2a2c'));}});
      solid(u-tw/2,u+tw/2,v-td/2,v+td/2,0.8);S.spots.push([u+(Math.random()<0.5?-1:1)*(tw/2+0.55),v]);}
  }else if(T.key==='gun'){
    for(const v of [Dp*0.3,Dp*0.64])for(let u=-W/2+1.8;u<=W/2-1.6;u+=2.8){addLight(u,v,1.05);P_(()=>ES(u-0.6,u+0.6,v-0.12,v+0.12,Hc-0.04,Hc-0.01,2.3,2.3,2.25));}
    addLight(0,Dp-0.5,0.9);
    const kv0=Dp-2.0,kv1=Dp-1.35,ku0=-W/2+0.9,ku1=W/2-0.9;
    P_(()=>{IB(ku0,ku1,kv0,kv1,F0,F0+0.95,C('#26282c'),{top:C('#3a3d42')});
      ES(ku0+0.08,ku1-0.08,kv0+0.06,kv1-0.06,F0+0.955,F0+0.975,0.75,0.85,0.95);                     // 진열장 유리
      const gm=(k,u,v,y,f,up)=>{const p=P(u,v);const X=new THREE.Vector3().crossVectors(up,f);mbAppend(S.gmb||(S.gmb=new MB()),gunLo[k],new THREE.Matrix4().makeBasis(X,up,f).setPosition(p[0],y,p[1]),lit);};
      const T3=new THREE.Vector3(tx,0,tz),UPV=new THREE.Vector3(0,1,0),INV=new THREE.Vector3(-nx,0,-nz);
      for(let u=ku0+0.45,k=0;u<ku1-0.4;u+=0.95,k++){IB(u-0.2,u+0.2,kv0+0.16,kv0+0.44,F0+0.975,F0+0.982,C('#4a1416'));gm(k%3===2?'smg':'pistol',u-(k%3===2?0.02:0.04),kv0+0.3,F0+0.999,T3,INV);}
      IB(-W/2+0.4,W/2-0.4,Dp-0.06,Dp-0.01,F0+1.0,F0+3.2,C('#7a7f86'));                               // 뒷벽 거치대
      for(const [k,y,sp,zc] of [['sniper',F0+2.72,1.75,0.24],['shotgun',F0+2.08,1.4,0.19],['smg',F0+1.42,1.05,0.0]])for(let u=-W/2+0.75;u+sp<W/2-0.4;u+=sp){const c=u+sp/2;
        gm(k,c-zc,Dp-0.12,y,T3,UPV);for(const o of [-sp*0.28,sp*0.28])IB(c+o-0.02,c+o+0.02,Dp-0.14,Dp-0.06,y-0.07,y-0.03,C('#c8c8c4'));}
      const tu=-s*(W/2-0.02);for(const v of [2.4,4.0]){if(v>kv0-0.7)continue;                       // 옆벽 표적지
        const L=(k,c,hw)=>{const a=tu-s*0.012*(k+1);IB(Math.min(tu,a),Math.max(tu,a),v-hw,v+hw,F0+1.7-hw,F0+1.7+hw,c,{raw:true});};
        L(0,new THREE.Color(1.4,1.4,1.35),0.42);L(1,new THREE.Color(1.3,0.18,0.12),0.3);L(2,new THREE.Color(1.4,1.4,1.35),0.19);L(3,new THREE.Color(0.08,0.08,0.08),0.08);}
      const au=s*(W/2-0.3);IB(Math.min(au-s*0.3,au+s*0.3),Math.max(au-s*0.3,au+s*0.3),1.4,Math.min(kv0-0.6,4.6),F0,F0+1.9,C('#2e3034'));   // 탄약 선반
      for(let r=0;r<4;r++)for(let v=1.5;v<Math.min(kv0-0.75,4.5);v+=0.3){const y=F0+0.15+r*0.45;IB(s*(W/2-0.6),s*(W/2-0.72),v,v+0.24,y,y+0.18,C(r%2?'#6b6b3a':'#b8642a'));}
    });
    solid(ku0,ku1,kv0,kv1,1.1);solid(s*(W/2-0.0),s*(W/2-0.62),1.4,Math.min(kv0-0.6,4.6),2.0);
    S.clerk={u:0,v:Dp-0.65,face:-1,n:true};
    for(let u=-W/2+1.6;u<W/2-1.6;u+=2.2)S.spots.push([u,kv0-0.8]);
  }else if(T.lay){intLayout({T,S,W,Dp,Hc,F0,dc,DW,s,dm,P_,IB,ES,solid,addLight,M,lit,P,toL,aabb,tx,tz,nx,nz});}else{ // cafe
    const kv0=Dp-1.7,kv1=Dp-1.0,ku0=-W/2+0.6,ku1=Math.min(W/2-1.4,ku0+Math.max(3.8,W*0.55));
    for(let u=-W/2+1.6;u<=W/2-1.4;u+=2.4)for(const v of [Dp*0.3,Dp*0.62])addLight(u+(v>3?0.6:0),v,0.75,Hc-1.0);
    addLight((ku0+ku1)/2,Dp-0.6,0.9);
    P_(()=>{for(const q of S.lights){const [u,v]=toL(q.x,q.z);if(q.y<Hc-0.5){IB(u-0.012,u+0.012,v-0.012,v+0.012,q.y+0.1,Hc,C('#151515'));
        M.geom(new THREE.IcosahedronGeometry(0.13,1),M4(q.x,q.y,q.z),(ly,vv)=>new THREE.Color(2.4,1.8,1.1));}}
      IB(ku0,ku1,kv0,kv1,F0,F0+1.0,C('#2f2a26'),{top:C('#d9d2c4')});IB(ku0,ku1,kv0-0.03,kv0,F0+0.08,F0+0.95,C('#8a6a48'));
      IB(ku0+0.3,ku0+0.95,kv0+0.1,kv1-0.1,F0+1.0,F0+1.45,C('#b9bcc1'),{top:C('#3a3c40')});IB(ku0+1.05,ku0+1.5,kv0+0.15,kv1-0.15,F0+1.0,F0+1.18,C('#26282b'));
      ES(ku1-1.25,ku1-0.15,kv0+0.05,kv1-0.05,F0+1.0,F0+1.4,2.4,2.0,1.4);
      for(let k=0;k<6;k++){const u=ku1-1.15+k*0.17;IB(u,u+0.12,kv0+0.2,kv0+0.34,F0+1.05,F0+1.13,C(k%2?'#c98a4a':'#e8c88a'));}
      IB(ku0+0.2,ku1-0.2,Dp-0.05,Dp-0.01,F0+2.0,F0+2.95,C('#1d1e20'));
      for(let r=0;r<4;r++)ES(ku0+0.45,ku1-0.45,Dp-0.065,Dp-0.05,F0+2.2+r*0.2,F0+2.26+r*0.2,1.9,1.8,1.6);
      // 화분
      for(const [u,v] of [[-W/2+0.45,0.75],[W/2-0.45,0.75],[W/2-0.45,Dp-0.45]]){IB(u-0.25,u+0.25,v-0.25,v+0.25,F0,F0+0.55,C('#cfc6b6'));const p=P(u,v);
        for(let k=0;k<4;k++)M.geom(new THREE.IcosahedronGeometry(0.28+Math.random()*0.12,0),M4(p[0]+rand(-0.15,0.15),F0+0.75+k*0.22,p[1]+rand(-0.15,0.15),rand(0,6)),(ly,vv)=>{const L=lit(vv.x,vv.y,vv.z,0,1,0);return new THREE.Color(0.18*L[0],0.42*L[1],0.2*L[2]);});}
      // 벽쪽 긴 의자
      const bu=s*(W/2-0.3);IB(Math.min(bu,bu-s*0.5),Math.max(bu,bu-s*0.5),1.6,Dp-2.4,F0,F0+0.45,C('#5c3b2a'),{top:C('#7a4f37')});
      IB(Math.min(bu+s*0.25,bu+s*0.05),Math.max(bu+s*0.25,bu+s*0.05),1.6,Dp-2.4,F0+0.45,F0+1.05,C('#6b4532'));
    });
    solid(ku0,ku1,kv0,kv1,1.1);solid(s*(W/2-0.05),s*(W/2-0.8),1.6,Dp-2.4,0.5);
    S.clerk={u:(ku0+ku1)/2+0.3,v:Dp-0.55,face:-1,n:true};
    for(let v=2.2;v<=kv0-1.0;v+=1.9)for(let u=-W/2+1.3;u<=W/2-1.5;u+=2.1){if(Math.abs(u-dc)<1.5&&v<3.1)continue;if(Math.abs(u-s*(W/2-0.3))<1.2)continue;
      P_(()=>{const p=P(u,v);M.geom(new THREE.CylinderGeometry(0.4,0.4,0.04,10),M4(p[0],F0+0.75,p[1]),(ly,vv)=>{const L=lit(vv.x,vv.y,vv.z,0,1,0);return new THREE.Color(0.85*L[0],0.8*L[1],0.72*L[2]);});
        IB(u-0.035,u+0.035,v-0.035,v+0.035,F0,F0+0.74,C('#202022'));IB(u-0.22,u+0.22,v-0.22,v+0.22,F0,F0+0.02,C('#202022'));
        for(const a of [-1,1]){const su=u+a*0.68;IB(su-0.2,su+0.2,v-0.2,v+0.2,F0+0.44,F0+0.48,C('#7a4f37'));IB(su+a*0.17,su+a*0.21,v-0.2,v+0.2,F0+0.48,F0+0.92,C('#7a4f37'));
          for(const [b,c] of [[-0.17,-0.17],[0.17,-0.17],[-0.17,0.17],[0.17,0.17]])IB(su+b-0.02,su+b+0.02,v+c-0.02,v+c+0.02,F0,F0+0.44,C('#202022'));}});
      solid(u-0.4,u+0.4,v-0.4,v+0.4,0.8);S.spots.push([u,v+0.75]);}
  }
  // 바닥 · 벽 · 천장 (조명 위치가 정해진 뒤)
  {const [x0,z0,x1,z1]=aabb(-W/2,W/2,SHOP_FT,Dp);const fc0=C(T.floor[0]),fc1=C(T.floor[1]);
    if(T.plank){const along=nx!==0;const nu=along?Math.round((x1-x0)/1.2):Math.round((x1-x0)/0.3),nv=along?Math.round((z1-z0)/0.3):Math.round((z1-z0)/1.2);M.faceL(x0,F0+0.02,z1,1,0,0,0,0,-1,x1-x0,z1-z0,fc0,nu,nv,fc1);}
    else M.faceL(x0,F0+0.02,z1,1,0,0,0,0,-1,x1-x0,z1-z0,fc0,Math.round((x1-x0)/T.cell),Math.round((z1-z0)/T.cell),fc1);
    M.faceL(x0,Hc,z0,1,0,0,0,0,1,x1-x0,z1-z0,C(T.ceil),Math.round((x1-x0)/1.2),Math.round((z1-z0)/1.2));}
  const low=C(T.low),stripe=C(T.stripe),up=C(T.up),base=C('#2b2b2e');
  const bands=[[F0,F0+0.12,base],[F0+0.12,F0+1.0,low],[F0+1.0,F0+1.14,stripe],[F0+1.14,Hc,up]];
  for(const [y0,y1,col] of bands){wallU(-W/2,SHOP_FT,Dp,y0,y1,col,1,0.9);wallU(W/2,SHOP_FT,Dp,y0,y1,col,-1,0.9);wallV(-W/2,W/2,Dp,y0,y1,col,1,0.9);}
  // 정면 벽 안쪽 (창 아래 · 위)
  wallV(-W/2,dc-DW/2,SHOP_FT,F0,F0+0.32,base,-1,0.9);wallV(dc+DW/2,W/2,SHOP_FT,F0,F0+0.32,base,-1,0.9);wallV(-W/2,W/2,SHOP_FT,3.0,Hc,up,-1,0.9);
  // 문 앞 매트
  {const [x0,z0,x1,z1]=aabb(dc-0.9,dc+0.9,SHOP_FT,SHOP_FT+1.1);M.faceL(x0,F0+0.012,z1,1,0,0,0,0,-1,x1-x0,z1-z0,C('#3b3330'));}
  for(const f of plan)f();
  if(S.clerk){const p=P(S.clerk.u,S.clerk.v);const fdx=S.clerk.n?nx*1:tx*S.clerk.face,fdz=S.clerk.n?nz*1:tz*S.clerk.face;S.clerk={x:p[0],z:p[1],a:Math.atan2(fdx,fdz)};}
  S.spots=S.spots.filter(([u,v])=>Math.abs(u)<W/2-0.5&&v>1.0&&v<Dp-0.6).map(([u,v])=>{const p=P(u,v);return p;}).filter(p=>!S.statics.some(b=>b.kind==='furn'&&Math.abs(p[0]-b.x)<b.hw+0.45&&Math.abs(p[1]-b.z)<b.hl+0.45));
  if(S.pick)addPickup({kind:'health',x:S.pick.x,z:S.pick.z,t:0,mesh:null});
  mbSplit([M]);if(S.gmb)mbSplit([S.gmb]);
  return shopDone(S,M);
}
function shopFns(S){const {fx,fz,tx,tz,nx,nz}=S;S.P=(u,v)=>[fx+tx*u-nx*v,fz+tz*u-nz*v];S.toL=(x,z)=>{const dx=x-fx,dz=z-fz;return [dx*tx+dz*tz,-(dx*nx+dz*nz)];};return S;}
function addBuilding(B,cx,cz,w,d,h,st,shop){
  const made=shop&&!(CUR&&CUR.lod)?makeShop(B,cx,cz,w,d,h,shop.side,shop.T,shop.force):false;
  {const P=B&&B.type==='city'?adlPlan(cx,cz,w,d,h):null;SGX_TK=P&&P.t==='tick'?[P.nx,P.nz]:null;}storefronts(cx,cz,w,d,made?shop.side:-1);SGX_TK=null;
  {const wm=LB('wall',cx,cz);wm.ev=st;wallBox(wm,cx,cz,w,d,4.2,h,Math.floor(Math.random()*4)*0.25,Math.floor(Math.random()*8)*0.125);}lodBox(cx,cz,w,d,SIDE_H,h,st);
  const mb=LB('stat',cx,cz);
  mb.box(cx,h+0.05,cz,w,0.1,d,COL.roof2,{top:COL.roof});
  const pc=st===1?C('#7b4535'):st===3?C('#2a2f3a'):COL.parapet,ph=0.9;
  mb.box(cx,h+ph/2,cz+d/2-0.15,w,ph,0.3,pc);mb.box(cx,h+ph/2,cz-d/2+0.15,w,ph,0.3,pc);mb.box(cx+w/2-0.15,h+ph/2,cz,0.3,ph,d-0.6,pc);mb.box(cx-w/2+0.15,h+ph/2,cz,0.3,ph,d-0.6,pc);
  mb.box(cx,4.25,cz,w+0.5,0.22,d+0.5,C('#5d5853'));
  if(!made)addStatic(new Body({shape:'box',hw:w/2,hl:d/2,x:cx,z:cz,h:h+1,kind:'bldg',static:true}));
  upBld(B,cx,cz,w,d,h,st,made?shop.side:-1);
  if(made)B.nShops=(B.nShops||0)+1;adlBldg(B,cx,cz,w,d,h);
  return mb;
}
function barrierVis(x,z,hw,hl){const along=hw>hl,L=(along?hw:hl)*2,n=Math.max(1,Math.ceil(L/110));
  for(let k=0;k<n;k++){const a=-L/2+L*k/n,b=-L/2+L*(k+1)/n,m=(a+b)/2,px=along?x+m:x,pz=along?z:z+m;
    LB('stat',px,pz).box(px,0.6,pz,along?b-a:hw*2,1.2,along?hl*2:b-a,C('#b9b2a6'),{top:C('#e0a820')});}}
function runPieces(x0,x1,gaps){const g=gaps.filter(v=>v[1]>x0&&v[0]<x1).sort((p,q)=>p[0]-q[0]);const out=[];let a=x0;
  for(const v of [...g,[x1,x1]]){const b=Math.min(v[0],x1);if(b-a>0.5)out.push([a,b]);a=Math.max(a,v[1]);}return out;}
const bridgeGaps=(pad)=>BRIDGES.map(B=>[rc(B.i)-brW(B.i)-pad,rc(B.i)+brW(B.i)+pad]);
function railX(x0,x1,z,y0){if(CUR&&CUR.lod)return;const mb=LB('stat',(x0+x1)/2,z),sc=C('#3d4650'),L=x1-x0;
  mb.box((x0+x1)/2,y0+1.08,z,L,0.09,0.14,C('#9aa4ad'));mb.box((x0+x1)/2,y0+0.62,z,L,0.06,0.06,sc);
  for(let x=x0+0.06;x<=x1;x+=2.5)mb.box(x,y0+0.54,z,0.09,1.08,0.09,sc);
  addStatic(new Body({shape:'box',hw:L/2,hl:0.15,x:(x0+x1)/2,z,h:1.2,kind:'rail',static:true}));}
function railZ(z0,z1,x,y0){if(CUR&&CUR.lod)return;const mb=LB('stat',x,(z0+z1)/2),sc=C('#3d4650'),L=z1-z0;
  mb.box(x,y0+1.08,(z0+z1)/2,0.14,0.09,L,C('#9aa4ad'));mb.box(x,y0+0.62,(z0+z1)/2,0.06,0.06,L,sc);
  for(let z=z0+0.06;z<=z1;z+=2.5)mb.box(x,y0+0.54,z,0.09,1.08,0.09,sc);
  addStatic(new Body({shape:'box',hw:0.15,hl:L/2,x,z:(z0+z1)/2,h:1.2,kind:'rail',static:true}));}
function seawall(x0,z0,x1,z1,top){const L=Math.hypot(x1-x0,z1-z0),rx=(x1-x0)/L,rz=(z1-z0)/L,n=Math.max(1,Math.ceil(L/110));
  for(let k=0;k<n;k++){const a=L*k/n,b=L*(k+1)/n,ox=x0+rx*a,oz=z0+rz*a,mb=LB('stat',ox+rx*(b-a)/2,oz+rz*(b-a)/2);
    mb.face(ox,WATER_Y+0.5,oz,rx,0,rz,0,1,0,b-a,top-WATER_Y-0.5,C('#a39d92'));
    mb.face(ox,WATER_Y-2,oz,rx,0,rz,0,1,0,b-a,2.5,C('#4b524f'));
    mb.face(ox-rz*0.02,top-0.25,oz+rx*0.02,rx,0,rz,0,1,0,b-a,0.25,C('#c8c2b6'));}}
let ADL_OFF=/noadl/.test(location.hash);
const ADLC={fr:C('#23262b'),bk:C('#33373d'),st:C('#7d848c'),bd:C('#c9cdd1'),dk:C('#15171a'),wh:C('#e8e6df')};
const adlLod=()=>!!(CUR&&CUR.lod);
function adlLB(x,z){if(adlLod())return CUR.mbs.adv||(CUR.mbs.adv=new MB());return LB('adv',x,z);}
const adlSt=(x,z)=>LB(adlLod()?'lod':'stat',x,z);
function adlQuad(mb,x,y,z,rx,rz,w,h,a,b,c,d,A,B,K){const x1=x+rx*w,z1=z+rz*w,t=y+h;
  mb.p.push(x,y,z,x1,y,z1,x1,t,z1,x,y,z,x1,t,z1,x,t,z);for(let i=0;i<6;i++){mb.n.push(-rz,0,rx);mb.c.push(A,B,K);}
  mb.u.push(a[0],a[1],b[0],b[1],c[0],c[1],a[0],a[1],c[0],c[1],d[0],d[1]);}
function adlCellUV(k){const e=1.5,q=1/2048;let x,y,w,h;
  if(k<6){x=(k%3)*682+1;y=(k/3|0)*341;w=682;h=341;}else if(k<12){x=(k-6)*341+1;y=682;w=341;h=476;}
  else if(k<16){x=((k-12)&1)*1024;y=1158+((k-12)>>1)*256;w=1024;h=256;const X0=(x+e)*q,X1=(x+w-e)*q,Y0=(y+e)*q,Y1=(y+h-e)*q;return [[X1,Y1],[X1,Y0],[X0,Y0],[X0,Y1]];}
  else{x=((k-16)%3)*682+1;y=1670+((k-16)/3|0)*122;w=682;h=122;}
  const X0=(x+e)*q,X1=(x+w-e)*q,Y0=(y+e)*q,Y1=(y+h-e)*q;return [[X0,Y1],[X1,Y1],[X1,Y0],[X0,Y0]];}
function adlPrint(mb,x,y,z,rx,rz,w,h,k,night=0.6,day=0){const u=adlCellUV(k);adlQuad(mb,x,y,z,rx,rz,w,h,u[0],u[1],u[2],u[3],night,day,0);}
function adlBox(mb,ox,oz,rx,rz,s0,s1,y0,y1,d0,d1,c,ms=61){const nx=-rz,nz=rx,X=(s,d)=>ox+rx*s+nx*d,Z=(s,d)=>oz+rz*s+nz*d,W=s1-s0,H=y1-y0,D=d1-d0;
  if(ms&1)mb.face(X(s0,d1),y0,Z(s0,d1),rx,0,rz,0,1,0,W,H,c);if(ms&2)mb.face(X(s1,d0),y0,Z(s1,d0),-rx,0,-rz,0,1,0,W,H,c);
  if(ms&4)mb.face(X(s0,d0),y0,Z(s0,d0),nx,0,nz,0,1,0,D,H,c);if(ms&8)mb.face(X(s1,d1),y0,Z(s1,d1),-nx,0,-nz,0,1,0,D,H,c);
  if(ms&16)mb.face(X(s0,d1),y1,Z(s0,d1),rx,0,rz,-nx,0,-nz,W,D,c);if(ms&32)mb.face(X(s0,d0),y0,Z(s0,d0),rx,0,rz,nx,0,nz,W,D,c);}
function adlBeam(mb,p,q,t,c){let dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];const L=Math.hypot(dx,dy,dz);dx/=L;dy/=L;dz/=L;const m=Math.hypot(dx,dz)||1,ax=-dz/m,az=dx/m,bx=dy*az,by=dz*ax-dx*az,bz=-dy*ax;
  for(const [nx,ny,nz] of [[ax,0,az],[bx,by,bz],[-ax,0,-az],[-bx,-by,-bz]]){const ux=ny*dz-nz*dy,uy=nz*dx-nx*dz,uz=nx*dy-ny*dx,h=t/2;mb.face(p[0]+(nx-ux)*h,p[1]+(ny-uy)*h,p[2]+(nz-uz)*h,dx,dy,dz,ux,uy,uz,L,t,c);}}
const ADL_D=0.5;
function adlPanel(ox,oz,rx,rz,s0,s1,y0,H,o){const lod=adlLod(),st=adlSt(ox,oz),mb=adlLB(ox,oz),D=ADL_D,b=0.26,w=s1-s0,W=o.W||w,u0=o.u0||0,tk=o.tk?1.24:0,yb=y0-b-tk,yt=y0+H+b,eL=o.eL!==0?b:0,eR=o.eR!==0?b:0,fr=ADLC.fr,rL=eL||0.07,rR=eR||0.07,cL=eL||0.73,cR=eR||0.73;
  const X=(s,d)=>ox+rx*s-rz*d,Z=(s,d)=>oz+rz*s+rx*d;
  adlQuad(mb,X(s0,D+0.02),y0,Z(s0,D+0.02),rx,rz,w,H,[u0,0],[u0+w,0],[u0+w,H],[u0,H],W,H,1+Math.min(0.99,o.ph||0));
  if(tk)adlQuad(mb,X(s0,D+0.02),y0-1.1,Z(s0,D+0.02),rx,rz,w,0.96,[u0,0],[u0+w,0],[u0+w,0.96],[u0,0.96],W,0.96,2+Math.min(0.99,o.ph||0));
  // 몸통 (앞면은 화면이 덮으므로 안 만든다) · 테두리
  adlBox(st,ox,oz,rx,rz,s0-eL,s1+eR,yb,yt,0,D,ADLC.bk,(eL?4:0)|(eR?8:0)|48);
  if(lod)return;
  const F=D+0.09;adlBox(st,ox,oz,rx,rz,s0-rL,s1+rR,y0+H,yt,D-0.02,F,fr,1|16|32|(eL?4:0)|(eR?8:0));adlBox(st,ox,oz,rx,rz,s0-rL,s1+rR,y0-(tk?0.14:b),y0,D-0.02,F,fr,1|16|32|(eL?4:0)|(eR?8:0));
  if(tk)adlBox(st,ox,oz,rx,rz,s0-rL,s1+rR,yb,y0-1.1,D-0.02,F,fr,1|16|32|(eL?4:0)|(eR?8:0));
  if(eL)adlBox(st,ox,oz,rx,rz,s0-b,s0,yb,yt,D-0.02,F,fr,1|4|8);if(eR)adlBox(st,ox,oz,rx,rz,s1,s1+b,yb,yt,D-0.02,F,fr,1|4|8);
  // 점검 발판과 난간 · 받침
  const g=ADLC.st,yf=yb-0.3,D2=D+0.75;adlBox(st,ox,oz,rx,rz,s0-cL,s1+cR,yf-0.06,yf,0,D2,g,63);adlBox(st,ox,oz,rx,rz,s0-cL,s1+cR,yf+0.62,yf+0.67,D2-0.05,D2,g,63);
  const n=Math.max(2,Math.round(w/2.2));for(let i=0;i<=n;i++){const s=s0-eL+0.03+(w+eL+eR-0.06)*i/n;adlBox(st,ox,oz,rx,rz,s-0.025,s+0.025,yf,yf+0.62,D2-0.05,D2,g,15);
    if(i%2===0){const p=[X(s,0),yf-1.0,Z(s,0)],q=[X(s,D2-0.05),yf-0.06,Z(s,D2-0.05)];adlBeam(st,p,q,0.07,g);}}}
function adlWrap(x,z,rx,rz,a1,a2,y0,H,ph,tk){const D=ADL_D+0.02,W=a1+a2+D*2;   // 오른쪽 면: r2 = 왼쪽 면의 안쪽(-n)
  adlPanel(x-rx*a1,z-rz*a1,rx,rz,0,a1+D,y0,H,{W,u0:0,ph,tk,eR:0});const qx=rz,qz=-rx;adlPanel(x,z,qx,qz,-D,a2,y0,H,{W,u0:a1+D,ph,tk,eL:0});}
function adlTicker(ox,oz,rx,rz,s0,s1,y,ph){const st=adlSt(ox,oz),D=0.22,X=(s,d)=>ox+rx*s-rz*d,Z=(s,d)=>oz+rz*s+rx*d,H=0.84,w=s1-s0;
  adlQuad(adlLB(ox,oz),X(s0,D+0.03),y,Z(s0,D+0.03),rx,rz,w,H,[0,0],[w,0],[w,H],[0,H],w,H,2+ph);
  adlBox(st,ox,oz,rx,rz,s0-0.12,s1+0.12,y-0.12,y+H+0.12,0,D,ADLC.bk,61);if(adlLod())return;
  for(const [a,b] of [[y-0.12,y],[y+H,y+H+0.12]])adlBox(st,ox,oz,rx,rz,s0-0.12,s1+0.12,a,b,D,D+0.08,ADLC.fr,61);for(const s of [s0-0.12,s1])adlBox(st,ox,oz,rx,rz,s,s+0.12,y,y+H,D,D+0.08,ADLC.fr,13);}
function adlBanner(ox,oz,rx,rz,s0,w,y1,k){const h=w*4,y0=y1-h,d=0.2,st=adlSt(ox,oz);adlPrint(adlLB(ox,oz),ox+rx*s0-rz*d,y0,oz+rz*s0+rx*d,rx,rz,w,h,k,0.55);
  if(adlLod())return;for(const y of [y0-0.07,y1])adlBox(st,ox,oz,rx,rz,s0-0.12,s0+w+0.12,y,y+0.07,d-0.05,d+0.04,ADLC.st,63);
  for(const s of [s0-0.02,s0+w-0.04])for(let i=0;i<=5;i++){const y=y0-0.04+(h+0.03)*i/5;adlBox(st,ox,oz,rx,rz,s,s+0.06,y,y+0.05,0,d,ADLC.st,63);}
  for(const s of [s0-0.012,s0+w])adlBox(st,ox,oz,rx,rz,s,s+0.012,y0,y1,d-0.03,d,ADLC.wh,12);}
function adlBoard(px,pz,rx,rz,h,bw,k){const bh=bw/2,y0=h+1.7,st=adlSt(px,pz),ox=px-rx*bw/2,oz=pz-rz*bw/2;adlPrint(adlLB(px,pz),ox-rz*0.12,y0,oz+rx*0.12,rx,rz,bw,bh,k,0.75);
  adlBox(st,ox,oz,rx,rz,-0.16,bw+0.16,y0-0.16,y0+bh+0.16,-0.06,0.07,ADLC.bd,adlLod()?63:62);
  const n=Math.max(2,Math.round(bw/3)),c=ADLC.st;if(adlLod()){for(const f of [0.2,0.8])adlBox(st,ox,oz,rx,rz,bw*f-0.1,bw*f+0.1,h,y0,-0.2,-0.05,c,15);return;}
  for(const [a,b,e,f] of [[-0.16,bw+0.16,y0-0.16,y0],[-0.16,bw+0.16,y0+bh,y0+bh+0.16]])adlBox(st,ox,oz,rx,rz,a,b,e,f,0.07,0.18,ADLC.fr,63);for(const s of [-0.16,bw])adlBox(st,ox,oz,rx,rz,s,s+0.16,y0,y0+bh,0.07,0.18,ADLC.fr,13);
  for(let i=0;i<=n;i++){const s=0.3+(bw-0.6)*i/n;adlBox(st,ox,oz,rx,rz,s-0.07,s+0.07,h,y0+bh,-0.2,-0.061,c,63);
    const P=(d,y)=>[ox+rx*s-rz*d,y,oz+rz*s+rx*d];adlBeam(st,P(-0.14,y0+bh*0.5),P(-1.0,h+0.1),0.09,c);if(i<n){const s2=0.3+(bw-0.6)*(i+1)/n,a=[ox+rx*s+rz*0.13,h+0.1,oz+rz*s-rx*0.13],b=[ox+rx*s2+rz*0.13,y0-0.1,oz+rz*s2-rx*0.13];adlBeam(st,a,b,0.06,c);}}
  for(const f of [0.25,0.5,0.75])adlBox(st,ox,oz,rx,rz,0.1,bw-0.1,y0+bh*f-0.05,y0+bh*f+0.05,-0.16,-0.061,c,62);
  // 위에서 비추는 조명 넷
  const gl=LB('glow',px,pz);for(let i=0;i<4;i++){const s=bw*(i+0.5)/4;adlBox(st,ox,oz,rx,rz,s-0.03,s+0.03,y0+bh+0.2,y0+bh+0.26,0,0.8,ADLC.dk,63);adlBox(st,ox,oz,rx,rz,s-0.2,s+0.2,y0+bh+0.12,y0+bh+0.24,0.72,1.0,ADLC.dk,61);adlBox(gl,ox,oz,rx,rz,s-0.16,s+0.16,y0+bh+0.105,y0+bh+0.115,0.75,0.97,ADL_LAMP,32);}}
const ADL_LAMP=new THREE.Color(1.5,1.4,1.15);
function adlStand(px,pz,rx,rz,seed){if(adlLod())return;const st=LB('stat',px,pz),mb=adlLB(px,pz),w=4.7,bh=w*122/682,ox=px-rx*w/2,oz=pz-rz*w/2,c=C('#5f7f6a'),y0=SIDE_H,h0=Math.floor(hash2(Math.round(px),Math.round(pz),seed)*6);
  for(const s of [-0.2,w+0.06])adlBox(st,ox,oz,rx,rz,s,s+0.14,y0,y0+4.05,-0.07,0.07,c,31);adlBox(st,ox,oz,rx,rz,-0.3,w+0.3,y0+4.05,y0+4.17,-0.12,0.12,c,63);
  for(const s of [-0.13,w+0.13])adlBox(st,ox,oz,rx,rz,s-0.28,s+0.28,y0,y0+0.16,-0.28,0.28,C('#9a968c'),61);
  for(let i=0;i<3;i++){const y=y0+1.05+i*(bh+0.13),k=19+(h0+i*2)%6,k2=19+(h0+i*2+1)%6;for(const q of [y-0.05,y+bh+0.01])adlBox(st,ox,oz,rx,rz,-0.06,w+0.06,q,q+0.04,-0.02,0.02,ADLC.st,63);
    adlPrint(mb,ox-rz*0.03,y,oz+rx*0.03,rx,rz,w,bh,k,0.12);adlPrint(mb,ox+rx*w+rz*0.03,y,oz+rz*w-rx*0.03,-rx,-rz,w,bh,k2,0.12);}
  addStatic(new Body({shape:'box',hw:rx?w/2:.06,hl:rx?.06:w/2,x:px,z:pz,h:4.2,kind:'pole',static:true}));
  for(const s of [-0.13,w+0.13])addStatic(new Body({shape:'circle',r:0.12,x:ox+rx*s,z:oz+rz*s,h:4.2,kind:'pole',static:true}));}
function adlFlag(x,z,fx,fz,k,k2){if(adlLod())return;const st=LB('stat',x,z),mb=adlLB(x,z),y0=SIDE_H,w=0.56,h=2.24,yb=y0+1.72,c=ADLC.st;
  adlBox(st,x,z,fx,fz,-0.045,0.045,y0,y0+4.25,-0.045,0.045,c,31);adlBox(st,x,z,fx,fz,-0.2,0.2,y0,y0+0.12,-0.2,0.2,C('#8d8a82'),61);for(const y of [yb-0.05,yb+h+0.01])adlBox(st,x,z,fx,fz,0.045,0.1+w,y,y+0.04,-0.02,0.02,c,63);
  adlPrint(mb,x+fx*0.09-fz*0.03,yb,z+fz*0.09+fx*0.03,fx,fz,w,h,k,0.3);adlPrint(mb,x+fx*(0.09+w)+fz*0.03,yb,z+fz*(0.09+w)-fx*0.03,-fx,-fz,w,h,k2,0.3);
  addStatic(new Body({shape:'circle',r:0.09,x,z,y:0,h:4.2,kind:'pole',static:true}));}
function adlPoster(st,mb,px,pz,rx,rz,y,k,k2,w=1.25){const h=w*476/341,ox=px-rx*w/2,oz=pz-rz*w/2;adlBox(st,ox,oz,rx,rz,-0.09,w+0.09,y-0.09,y+h+0.09,-0.05,0.05,ADLC.fr,63);
  adlPrint(mb,ox-rz*0.085,y,oz+rx*0.085,rx,rz,w,h,k,0.95,0.16);if(k2!=null)adlPrint(mb,ox+rx*w+rz*0.085,y,oz+rz*w-rx*0.085,-rx,-rz,w,h,k2,0.95,0.16);}
function adlSubway(st,at,W,dc,nx,nz,fx,fz){if(ADL_OFF)return;const u=(dc>0?-1:1)*(W/2-0.7),p=at(u,-1.25),k=Math.floor(hash2(Math.round(fx),Math.round(fz),983)*6),y=SIDE_H+0.5,mb=LB('adv',p[0],p[1]);
  adlPoster(st,mb,p[0],p[1],nx,nz,y,6+k,6+(k+3)%6);for(const s of [-0.55,0.55])adlBox(st,p[0],p[1],nx,nz,s-0.05,s+0.05,SIDE_H,y-0.09,-0.05,0.05,ADLC.dk,15);adlBox(st,p[0],p[1],nx,nz,-0.72,0.72,SIDE_H,SIDE_H+0.07,-0.2,0.2,ADLC.dk,61);
  addStatic(new Body({shape:'box',hw:nx?0.72:0.1,hl:nx?0.1:0.72,x:p[0],z:p[1],h:2.6,kind:'bench',static:true}));}
const ADL_SIDES=[[1,0],[-1,0],[0,1],[0,-1]];
function adlRoadSide(cx,cz,w,d,nx,nz){const x=nx?cx+nx*w/2:cx,z=nz?cz+nz*d/2:cz,o=rc(0),i=nx?Math.round((x-o)/PITCH):Math.floor((x-o)/PITCH),j=nz?Math.round((z-o)/PITCH):Math.floor((z-o)/PITCH);
  if(i<0||j<0||i>NB||j>NB)return 0;const g=nx?(rc(i)-x)*nx:(rc(j)-z)*nz;if(g<0)return 0;const v=!!nx;if(!roadSeg(i,j,v?0:1,v?1:0))return 0;const hw=roadHW(i,j,v?0:1,v?1:0);return g<hw+7?hw:0;}
function adlNode(i,j){if(i<=0||j<=0||i>=NB||j>=NB||!nodeInter(i,j))return null;const old=i>OI0&&i<OI0+9&&j>OI0&&j<OI0+9,a=nodeHX(i,j),b=nodeHZ(i,j),big=(a>=11?1:0)+(b>=11?1:0),p=old?0.36:big===2?0.8:big?0.45:0.14;
  if(hash2(i,j,911)>=p)return null;const q=Math.floor(hash2(i,j,912)*4);return [q&1?1:-1,q&2?1:-1];}
let _adlPK='',_adlPV=null;
function adlPlan(cx,cz,w,d,h){const key=cx+','+cz+','+w+','+d;if(key===_adlPK)return _adlPV;_adlPK=key;return _adlPV=adlPlan0(cx,cz,w,d,h);}
function adlPlan0(cx,cz,w,d,h){if(ADL_OFF)return null;const o=rc(0),Y0=12.6;
  if(h>=19)for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const x=cx+sx*w/2,z=cz+sz*d/2,i=Math.round((x-o)/PITCH),j=Math.round((z-o)/PITCH);
    if(!nodeInter(i,j))continue;const gx=(rc(i)-x)*sx,gz=(rc(j)-z)*sz;if(gx<0||gz<0||gx>nodeHX(i,j)+7||gz>nodeHZ(i,j)+7)continue;
    const N=adlNode(i,j);if(!N||N[0]!==-sx||N[1]!==-sz)continue;   // 이 모퉁이가 뽑혔나 (네거리에서 본 방향)
    const kind=hash2(i,j,913),ph=hash2(i,j,914),tk=hash2(i,j,915)<0.6&&h>=22,yb=Y0+(tk?1.3:0),av=h-1.2-yb;if(av<4.6)continue;
    if(kind<0.5&&w>=8&&d>=8&&av>=5){let H=Math.min(av,8.6),a1=Math.min(10,w-2.2,d-2.2),a2=a1;const k=Math.min(1,H*2.35/(a1+a2));a1*=k;a2*=k;if(a1+a2<H*1.5)H=(a1+a2)/1.5;const y0=yb+Math.min(5,(av-H)*0.5)*hash2(i,j,916);
      return {t:'wrap',sx,sz,x,z,ax:a1,az:a2,y0,H,ph,tk,cov:[[sx,0,Math.min(z,z-sz*(a2+0.4)),Math.max(z,z-sz*(a2+0.4)),y0-2.6,y0+H+0.4],[0,sz,Math.min(x,x-sx*(a1+0.4)),Math.max(x,x-sx*(a1+0.4)),y0-2.6,y0+H+0.4]]};}
    // 평평한 전광판: 더 넓은 길 쪽 벽
    const rA=nodeHX(i,j),rB=nodeHZ(i,j),onX=rA===rB?hash2(i,j,917)<0.5:rA>rB,L=onX?d:w,port=(kind>0.82&&av>=9)||L<9.5;let H,W;
    if(port){H=Math.min(av,15);W=Math.min(L-2.2,H*0.58);H=Math.min(H,W/0.56);if(H<7||W<4.2)continue;}else{W=Math.min(L-2.2,15);H=Math.min(av,W*0.56);W=Math.min(W,H*1.95);if(W<7.5)continue;}
    const y0=yb+Math.min(5,(av-H)*0.5)*hash2(i,j,916),c=(onX?z-sz*(1.1+W/2):x-sx*(1.1+W/2));
    return {t:'flat',nx:onX?sx:0,nz:onX?0:sz,c,W,H,y0,ph,tk,cov:[[onX?sx:0,onX?0:sz,c-W/2-0.4,c+W/2+0.4,y0-2.6,y0+H+0.4]]};}
  // 세로 현수막 · 2층 글자 띠: 길가 벽에만
  const X=Math.round(cx),Z=Math.round(cz),r=hash2(X,Z,921);if(r>=0.24)return null;
  const S=ADL_SIDES.filter(([nx,nz])=>adlRoadSide(cx,cz,w,d,nx,nz)&&(nx?d:w)>=11);if(!S.length)return null;const [nx,nz]=S[Math.floor(hash2(X,Z,922)*S.length)],L=nx?d:w,m=nx?cz:cx;
  if(r<0.13){if(h<27)return null;const bw=Math.min(4.3,(h-1.6-12.2)/4),y1=h-1.6;if(bw<3.3)return null;const f=L-3-bw,c=m-L/2+1.5+bw/2+f*(hash2(X,Z,923)<0.5?0.12:0.88);
    return {t:'ban',nx,nz,c,w:bw,y1,k:12+Math.floor(hash2(X,Z,924)*4),cov:[[nx,nz,c-bw/2-0.3,c+bw/2+0.3,y1-bw*4-0.2,y1+0.2]]};}
  if(h<11)return null;const W=Math.min(L-1.2,17);return {t:'tick',nx,nz,c:m,W,y:6.2,ph:hash2(X,Z,925)*0.98,cov:[[nx,nz,m-W/2-0.2,m+W/2+0.2,6.0,7.2]]};}
const adlEdge=(cx,cz,w,d,nx,nz,c,W)=>{const rx=nz,rz=-nx;return nx?[cx+nx*w/2,c-rz*W/2,rx,rz]:[c-rx*W/2,cz+nz*d/2,rx,rz];};
function adlBldg(B,cx,cz,w,d,h){if(!B||B.type!=='city')return;const P=adlPlan(cx,cz,w,d,h);if(!P)return;
  if(P.t==='wrap'){const {sx,sz,x,z}=P,ax=P.ax,az=P.az;if(sx===-sz)adlWrap(x,z,0,-sx,az,ax,P.y0,P.H,P.ph,P.tk);else adlWrap(x,z,sz,0,ax,az,P.y0,P.H,P.ph,P.tk);return;}
  const W=P.t==='ban'?P.w:P.W,[ox,oz,rx,rz]=adlEdge(cx,cz,w,d,P.nx,P.nz,P.c,W);
  if(P.t==='flat')adlPanel(ox,oz,rx,rz,0,W,P.y0,P.H,{ph:P.ph,tk:P.tk});else if(P.t==='ban')adlBanner(ox,oz,rx,rz,0,W,P.y1,P.k);else adlTicker(ox,oz,rx,rz,0,W,P.y,P.ph);}
function adlNoBlade(cx,cz,w,d,h,nx,nz){const P=adlPlan(cx,cz,w,d,h);return !!P&&P.t==='tick'&&P.nx===nx&&P.nz===nz;}
function adlCover(cx,cz,w,d,h,nx,nz,a0,a1,y0,y1){const P=adlPlan(cx,cz,w,d,h);if(!P)return false;for(const c of P.cov)if(c[0]===nx&&c[1]===nz&&c[2]<a1&&c[3]>a0&&c[4]<y1&&c[5]>y0)return true;return false;}
function adlTower(B,cx,cz,w,d,h){if(ADL_OFF)return;const two=Math.abs(cx-B.cx)>3;
  for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){const i=B.i+a,j=B.j+b,sx=a?1:-1,sz=b?1:-1,N=adlNode(i,j);if(!N||N[0]!==-sx||N[1]!==-sz)continue;if(two&&(Math.sign(cx-B.cx)!==sx||Math.sign(cz-B.cz)!==sz))continue;
    const onX=nodeHX(i,j)===nodeHZ(i,j)?hash2(i,j,917)<0.5:nodeHX(i,j)>nodeHZ(i,j),nx=onX?sx:0,nz=onX?0:sz,L=onX?d:w,W=Math.min(L-2.6,19),H=W*0.54,y0=13.4+hash2(i,j,916)*8,ph=hash2(i,j,914);
    const [ox,oz,rx,rz]=adlEdge(cx,cz,w,d,nx,nz,onX?cz:cx,W);adlPanel(ox,oz,rx,rz,0,W,y0,H,{ph,tk:hash2(i,j,915)<0.5});return;}
  if(hash2(B.i,B.j,931)<0.34){const [nx,nz]=ADL_SIDES[Math.floor(hash2(B.i,B.j,932)*4)],W=(nx?d:w)+1.6,[ox,oz,rx,rz]=adlEdge(cx,cz,w+4,d+4,nx,nz,nx?cz:cx,W);adlTicker(ox,oz,rx,rz,0,W,7.2,hash2(B.i,B.j,933)*0.98);}}
function adlRoof(cx,cz,w,d,h){if(ADL_OFF)return false;const X=Math.round(cx),Z=Math.round(cz);if(hash2(X,Z,940)>0.7)return true;const PL=adlPlan(cx,cz,w,d,h);if(PL&&(PL.t==='wrap'||PL.t==='flat'))return true;   // 전광판이 있는 건물에는 안 올린다
  let best=null,bv=-1;
  for(let q=0;q<4;q++){const [nx,nz]=ADL_SIDES[q],L=nx?d:w;if(L<8.5)continue;const v=adlRoadSide(cx,cz,w,d,nx,nz)+hash2(X+q,Z,941)*3;if(v>bv){bv=v;best=[nx,nz,L];}}
  if(!best)return true;const [nx,nz,L]=best,bw=Math.min(12,L-2),k=Math.floor(hash2(X,Z,942)*6),px=nx?cx+nx*(w/2-0.95):cx,pz=nz?cz+nz*(d/2-0.95):cz;adlBoard(px,pz,nz,-nx,h,bw,k);return true;}
function adlBusStop(st,P,s,L,v,side,i,j,dir){const [x,z]=P(3.25,s+L/2-1.1),nx=v?-side:0,nz=v?0:-side,rx=nz,rz=-nx,mb=LB('adv',x,z),k=Math.floor(hash2(i*3+dir,j,951)*6),w=1.12,y=SIDE_H+0.64,h=w*476/341;
  for(const q of [1,-1]){const ax=rx*q,az=rz*q,ox=x-ax*w/2,oz=z-az*w/2;adlBox(st,ox,oz,ax,az,-0.07,w+0.07,y-0.07,y+h+0.07,0.06,0.13,ADLC.fr,61);adlPrint(mb,ox-az*0.165,y,oz+ax*0.165,ax,az,w,h,6+(k+(q<0?2:0))%6,1.0,0.16);}}
function adlEnd(Cq,lod){if(lod||ADL_OFF)return;const {i0,j0}=Cq;
  for(let i=i0;i<Math.min(NB,i0+CH);i++)for(let j=j0;j<Math.min(NB,j0+CH);j++){if(roadSeg(i,j,0,1)&&!inOldV(i,j))adlStreet(i,j,0,1);if(roadSeg(i,j,1,0)&&!inOldH(i,j))adlStreet(i,j,1,0);
    const B=getBlock(i,j);if(B&&B.land&&!B.old&&!B.real&&B.type==='lot')adlLot(B,B.x0+3.5,B.z0+3.5,B.x1-3.5,B.z1-3.5);}}
function adlNear(x,z,r){for(const p of CUR.props){const a=Array.isArray(p),px=a?p[1]:p.body.x,pz=a?p[2]:p.body.z;if(Math.hypot(px-x,pz-z)<r)return true;}
  for(const L of CUR.lamps){const a=Array.isArray(L);if(Math.hypot((a?L[0]:L.x)-x,(a?L[1]:L.z)-z)<r+0.5)return true;}
  for(const b of CUR.statics){if(b.shape!=='box'){if(Math.hypot(b.x-x,b.z-z)<r+b.r)return true;continue;}const dx=x-b.x,dz=z-b.z,c=Math.cos(b.a||0),s=Math.sin(b.a||0);if(Math.abs(dx*c-dz*s)<b.hw+r&&Math.abs(dx*s+dz*c)<b.hl+r)return true;}return false;}
function adlStreet(i,j,di,dj){if(ADL_OFF)return;const sp=laneSpec(i,j,di,dj);if(!sp.bus)return;const v=dj!==0,ib=i+di,jb=j+dj,c0=v?rc(i):rc(j),sA=(v?rc(j):rc(i))+(v?nodeHZ(i,j):nodeHX(i,j)),sB=(v?rc(jb):rc(ib))-(v?nodeHZ(ib,jb):nodeHX(ib,jb)),sm=(v?rc(j)+rc(jb):rc(i)+rc(ib))/2;
  for(const side of [1,-1]){if(hash2(i*2+(side>0?1:0),j*2+di,961)>0.3)continue;const B=v?getBlock(side>0?i:i-1,j):getBlock(i,side>0?j:j-1);if(!B||!B.land||B.real||!TREE_T.has(B.type))continue;
    const k0=Math.floor(hash2(i,j*2+side,962)*4),stop=hash2(i*3+(v?-side:side)+1,j*3+di,88)<=0.55?(v?-side:side)>0?sA+16:sB-16:1e9;let n=0;
    for(let s=sA+15.5;s<sB-9&&n<2;s+=15){if(Math.abs(s-sm-14)<2.5||Math.abs(s-sm+14)<2.5||Math.abs(s-stop)<5)continue;const lat=c0+side*(sp.hw+0.75);if(adlNear(v?lat:s,v?s:lat,1.3))continue;n++;const k=12+(k0+n)%4,k2=12+(k0+n+1)%4;adlFlag(v?lat:s,v?s:lat,v?side:0,v?0:side,k,k2);}}}
function adlLot(B,ix0,iz0,ix1,iz1){if(ADL_OFF||hash2(B.i,B.j,971)>0.6)return;const e=hash2(B.i,B.j,972)<0.5?1:-1,x=e>0?ix1-0.6:ix0+0.6,z=B.cz+(hash2(B.i,B.j,973)-0.5)*10;for(const o of [-2.4,-1.2,0,1.2,2.4])if(adlNear(x,z+o,0.8))return;adlStand(x,z,0,-e,974);}
const ADL_REAL=[
  [30034,'led',1448.86,2279.77,-0.17979,0.98371,[18,15,10,0,1]],
  [30034,'led',1460.76,2197.56,-0.2011,0.97957,[8.8,20,15.2,0.171875,0]],
  [30033,'led',1473.41,2010.96,-0.00924,0.99996,[16,22,9,0.34375,1]],
  [30032,'led',1478.08,1723.85,-0.00281,1,[14.5,18,8.2,0.515625,0]],
  [30039,'led',1337.61,3296.76,0.02195,-0.99976,[17,14.6,9.4,0.6875,1]],
  [30041,'led',1380.03,3598.15,-0.77116,0.63664,[8.6,11.9,7.2,0.859375,0]],
  [30040,'wrap',1329.09,3604.13,0.99578,0.09182,[9.3,9.3,9.4,6.9,0.03125,0]],
  [30036,'led',1479.97,2665.58,-0.99722,0.07448,[16,16,9,0.203125,0]],
  [30036,'led',1362.22,2742.37,0.04692,-0.9989,[21,18,11.8,0.375,1]],
  [31041,'led',1679.27,3667.03,0.95106,0.30899,[18.5,15,10.4,0.546875,1]],
  [30033,'ban',1418.86,2054.2,0.0146,-0.99989,[4.3,38,14]],
  [30039,'ban',1389.53,3298.25,-0.04411,0.99903,[3.6,26.6,15]],
  [31036,'ban',1607.71,2637.92,-0.99997,-0.00724,[4.3,34,12]],
  [30035,'ban',1437.44,2483.22,-0.02906,0.99958,[4.3,32.6,13]],
  [29041,'ban',1176.98,3642.95,-0.99937,-0.03559,[4,29.4,14]],
  [30043,'ban',1460.56,4211.21,-0.38249,-0.92396,[4.3,32.4,12]],
  [29041,'roof',1231.61,3623.51,0.99934,0.03642,[21.1,10,0]],
  [31041,'roof',1500,3661.51,0.97581,0.21862,[21.1,9.4,2]],
  [30036,'roof',1376.61,2594.82,0.05953,-0.99823,[17.8,10,3]],
  [30035,'roof',1436.16,2356.92,-0.04937,0.99878,[17.8,11,1]],
  [30032,'tick',1428.39,1830.28,0.05538,-0.99847,[17,6,0.4375]],
  [30041,'tick',1467.97,3655.89,0.97604,0.21758,[9.6,6,0.609375]],
  [30033,'tick',1475.09,1990.96,-0.03592,0.99935,[14,8.4,0.78125]],
  [43030,'led',4114.36,1394.24,-0.19665,-0.98047,[19,21.4,11.4,0.0,0]],
  [19037,'roof',-993.7,2820.35,-0.73081,0.68258,[14.6,10,2]],
  [17045,'ban',-1324.71,4521.78,-0.75285,0.65819,[3.9,36.2,13]],
  [45036,'tick',4552.35,2703.63,-0.93385,0.35766,[17,6,0.109375]],
  [40031,'led',3458.19,1515.29,-0.37671,-0.92633,[19,21.4,11.4,0.34375,0]],
  [43029,'ban',4105.61,1152.11,0.18052,0.98357,[3.9,92.3,15]],
  [9028,'led',-3044.53,970.88,-0.82687,0.56239,[19,21.4,11.4,0.515625,0]],
  [45036,'tick',4461.54,2748.93,0.41159,0.91137,[17,6,0.4375]],
  [43039,'roof',4032.19,3199.08,0.94011,-0.34086,[24.5,10,2]],
  [15035,'led',-1837.93,2467.89,-0.9943,0.10662,[19,64.2,11.4,0.859375,0]],
  [45037,'ban',4492.46,2823.87,0.40108,0.91604,[3.9,69.2,15]],
  [8028,'led',-3141.6,1035.33,-0.9364,0.35094,[19,21.4,11.4,0.03125,1]],
  [45031,'ban',4504.14,1601.51,0.93418,-0.3568,[3.9,39.5,14]],
  [40034,'led',3415.56,2145.94,-0.18636,0.98248,[19,44.4,11.4,0.203125,1]],
  [40033,'tick',3574.71,2001.83,-0.93473,0.35536,[17,6,0.875]],
  [12036,'roof',-2468.91,2545.13,-0.9966,-0.08243,[24.5,10,1]],
  [40034,'led',3401.93,2220.11,-0.05813,0.99831,[19,44.4,11.4,0.546875,1]],
  [42033,'ban',3827.32,1907.47,-0.93526,0.35395,[3.9,59.4,15]],
  [18030,'led',-1137.02,1350.52,0.5722,0.82011,[19,37.9,11.4,0.71875,1]],
  [11043,'roof',-2550.77,4212.68,0.99128,0.13175,[14.6,10,2]],
  [21040,'led',-447.6,3491.8,-0.90479,-0.42586,[19,18.0,11.4,0.890625,0]],
  [16039,'ban',-1540.79,3321.03,0.99127,0.13185,[3.9,49.5,12]],
  [42036,'tick',3929.39,2721.94,-0.35234,-0.93587,[17,6,0.3125]],
  [14037,'roof',-2026.31,2854.25,0.99227,0.12413,[17.9,10,3]],
  [40031,'roof',3485.46,1595.46,-0.41385,-0.91035,[21.9,10,2]],
  [44038,'led',4334.87,3076.08,0.93909,-0.34367,[19,21.4,11.4,0.234375,0]],
  [44031,'ban',4271.4,1689.47,0.93475,-0.3553,[3.9,62.6,12]],
  [8028,'led',-3307.76,1015.96,0.99948,0.03236,[19,14.7,11.4,0.40625,1]],
  [44036,'led',4223.35,2724.7,0.97005,-0.24292,[19,21.4,11.4,0.578125,0]],
  [21040,'ban',-535.04,3448.68,-0.88709,-0.46159,[3.9,48.4,12]],
  [9036,'led',-2952.78,2727.66,-0.99496,0.10028,[19,24.6,11.4,0.75,1]],
  [43032,'tick',4162.3,1732.77,0.4589,-0.88849,[17,6,0.859375]],
  [45037,'led',4559.39,2956.41,0.44705,0.89451,[19,87.4,11.4,0.09375,1]],
  [15038,'roof',-1801.27,2992.13,0.9941,0.10846,[21.2,10,3]],
  [15044,'roof',-1758.39,4436.82,0.74457,0.66754,[15.8,10,0]],
  [17038,'ban',-1341.85,3001.04,-0.99166,-0.12887,[3.9,23.0,15]],
  [43037,'led',4076.38,2947.63,0.34965,0.93688,[19,37.9,11.4,0.265625,1]],
  [44031,'tick',4391.94,1694.19,-0.93354,0.35848,[17,6,0.1875]],
  [15035,'ban',-1720.1,2506.02,0.03257,-0.99947,[3.9,33.0,14]],
  [42032,'led',3957.06,1860.25,-0.94683,0.32175,[19,37.9,11.4,0.609375,0]],
  [43038,'led',4043.6,3020.41,-0.33607,-0.94184,[19,18.0,11.4,0.78125,1]],
  [44036,'ban',4335.39,2705.53,0.97437,-0.22496,[3.9,49.5,15]],
  [41034,'led',3709.54,2163.31,-0.3539,-0.93528,[19,31.2,11.4,0.953125,1]],
  [8036,'ban',-3189.02,2718.6,0.99197,-0.1265,[3.9,42.9,14]],
  [15045,'tick',-1759.55,4570.81,-0.77765,-0.6287,[17,6,0.625]],
  [17038,'led',-1298.42,3102.51,-0.99144,-0.13058,[19,21.4,11.4,0.296875,0]],
  [42036,'led',3883.51,2600.24,-0.35852,-0.93352,[19,18.0,11.4,0.46875,0]],
  [42037,'ban',3989.22,2872.07,-0.33906,-0.94077,[3.9,46.1,13]],
  [17029,'led',-1258.19,1253.43,-0.55178,-0.83399,[19,37.9,11.4,0.640625,0]],
  [41035,'tick',3818.04,2426.4,-0.34252,-0.93951,[17,6,0.0625]],
  [45031,'led',4632.01,1602.22,-0.94358,0.33115,[19,37.9,11.4,0.984375,1]],
  [8038,'ban',-3188.12,3035.69,0.06342,0.99799,[3.9,67.0,15]],
  [43038,'led',4076.86,3110.28,-0.37861,-0.92556,[19,21.4,11.4,0.15625,0]],
  [17028,'ban',-1401.81,1071.27,-0.55701,-0.83051,[3.9,42.9,15]],
  [9036,'led',-3061.09,2689.76,0.99553,-0.09443,[18.8,21.5,11.3,0.328125,0]],
  [15044,'tick',-1692.66,4429.69,0.63277,-0.77434,[12.6,6,0.5]],
  [18036,'led',-1032.07,2762.92,0.53866,-0.84252,[19,31.2,11.4,0.671875,1]],
  [18038,'ban',-1106.73,3163.22,-0.8956,-0.44486,[3.9,33.0,13]],
  [42032,'led',3980.61,1801.0,0.94399,-0.32998,[19,37.9,11.4,0.84375,1]],
  [15037,'roof',-1729.49,2945.17,-0.99005,-0.14072,[14.6,10,1]],
  [41035,'roof',3787.22,2341.6,-0.34231,-0.93959,[21.2,10,0]],
  [41032,'roof',3735.79,1885.6,0.93507,-0.35446,[15.8,10,0]],
  [17040,'roof',-1276.42,3458.48,0.13625,-0.99067,[18.9,10,1]],
  [20040,'roof',-759.68,3426.52,-0.89596,-0.44414,[15.8,10,0]],
  [19031,'roof',-1015.11,1614.49,-0.28718,-0.95788,[21.2,10,1]]];
function adlRealHit(ax,az,rx,rz,L,y0,y1){const out=[];if(ADL_OFF)return out;for(const [,t,ox,oz,qx,qz,p] of ADL_REAL){if(t==='roof'||t==='stand'||t==='flag')continue;
    const F=t==='wrap'?[[ox-qx*p[0],oz-qz*p[0],qx,qz,p[0]],[ox,oz,qz,-qx,p[1]]]:[[ox,oz,qx,qz,p[0]]],[Y0,Y1]=t==='led'?[p[1]-(p[4]?2.6:1.3),p[1]+p[2]+0.3]:t==='wrap'?[p[2]-1.3,p[2]+p[3]+0.3]:t==='ban'?[p[1]-p[0]*4-0.1,p[1]+0.1]:[p[1]-0.2,p[1]+1];
    if(Y0>=y1||Y1<=y0)continue;for(const [x,z,ux,uz,w] of F){if(ux*rx+uz*rz<0.99)continue;const dx=x-ax,dz=z-az;if(Math.abs(-dx*rz+dz*rx)>0.7)continue;const s=dx*rx+dz*rz;if(s<L&&s+w>0)out.push([s-0.3,s+w+0.3]);}}return out;}
const ADL_RT=(()=>{const m=new Map();for(const r of ADL_REAL){let a=m.get(r[0]);if(!a)m.set(r[0],a=[]);a.push(r);}return m;})();
function adlReal(Cq){if(ADL_OFF)return;const L=ADL_RT.get(Cq.ci*1000+Cq.cj);if(!L)return;
  for(const [,t,ox,oz,rx,rz,p] of L){if(t==='led')adlPanel(ox,oz,rx,rz,0,p[0],p[1],p[2],{ph:p[3],tk:p[4]});else if(t==='wrap')adlWrap(ox,oz,rx,rz,p[0],p[1],p[2],p[3],p[4],p[5]);
    else if(t==='tick')adlTicker(ox,oz,rx,rz,0,p[0],p[1],p[2]);else if(t==='ban')adlBanner(ox,oz,rx,rz,0,p[0],p[1],p[2]);else if(t==='roof')adlBoard(ox,oz,rx,rz,p[0],p[1],p[2]);else if(t==='stand')adlStand(ox,oz,rx,rz,p[0]);
    else if(t==='flag')adlFlag(ox,oz,rx,rz,p[0],p[1]);}}
function aptlNo(x,z){const a=(x+5005)/70,b=(z+5005)/70,i=Math.floor(a),j=Math.floor(b),s=(a-i-.5)+(b-j-.5)>0?1:0,m=(p,q)=>((p%q)+q)%q;return [101+s+2*(m(i,4)+4*m(j,3)),m(Math.floor(i/4)*3+Math.floor(j/3)*5,4)];}
var _aplC={r:0,g:0,b:0};
function aptlFace(mb,ev,x,z,rx,rz,L,y0,y1,A,H,Ld){const c=_aplC,o=mb.ev;c.r=A;c.g=Ld===undefined?L:Ld;c.b=H;mb.ev=ev;mb.face(x,y0,z,rx,0,rz,0,1,0,L,y1-y0,c,1/12,1/24,0,y0/24);mb.ev=o;}
function aptlSign(mb,ev,x,z,rx,rz,L,y0,h,A){const c=_aplC,o=mb.ev;c.r=A;c.g=L;c.b=h;mb.ev=ev;mb.face(x,y0,z,rx,0,rz,0,1,0,L,h,c,1/12,1/24,0,0);mb.ev=o;}
function aptlPlate(wm,st,px,pz,nx,nz,A){const rx=nz,rz=-nx;st.box(px+nx*1.86,3.65,pz+nz*1.86,Math.abs(rx)*2.76+Math.abs(nx)*.1,.74,Math.abs(rz)*2.76+Math.abs(nz)*.1,APL_G.acd);aptlSign(wm,11,px+nx*1.95-rx*1.3,pz+nz*1.95-rz*1.3,rx,rz,2.6,3.34,.62,A);}
const APL_G=(()=>{const c=h=>new THREE.Color(h);return {cop:c('#dfe1df'),in:c('#b9bbb8'),roof:c('#7f8a80'),roof2:c('#6d7378'),tank:c('#d9d3b4'),tank2:c('#c2bc9c'),blue:c('#3f78a8'),rail:c('#e6e8e8'),fr:c('#f0f1ef'),hedge:c('#466f35'),hedge2:c('#547f3e'),hedge3:c('#3c6330'),pot:c('#a99f8e'),ac:c('#e4e6e4'),acd:c('#63686b'),rod:c('#8b9094')};})();
function aptlSlab(wm,st,q){
  const {x,z,hl,hd,H,A}=q,bx=q.bx,bz=q.bz,y0=SIDE_H,CW=1.7,CD=.42,AC=8192;
  // 바깥 방향 n 인 벽: 밖에서 볼 때 왼쪽 끝에서 s 만큼 · 가운데에서 바깥으로 d
  const wall=(ev,nx,nz,half,d,s0,s1,ya,yb,a,Ld)=>{const rx=nz,rz=-nx;aptlFace(wm,ev,x+nx*d-rx*(half-s0),z+nz*d-rz*(half-s0),rx,rz,s1-s0,ya,yb,a,H,Ld);};
  const fx=-bx,fz=-bz,gx=fz,gz=-fx;   // 앞 방향 · 옆 방향
  // 지역 상자 (s: 옆 방향, n: 뒤 방향)
  const box=(mb,s,n,ss,sn,ya,yb,col,o)=>{mb.box(x+gx*s+bx*n,(ya+yb)/2,z+gz*s+bz*n,Math.abs(gx)*ss+Math.abs(bx)*sn,yb-ya,Math.abs(gz)*ss+Math.abs(bz)*sn,col,o);};
  const pbox=(s,n,ss,sn,ya,yb,a)=>{   // 칠한 상자 (옆 네 면)
    for(const [nx,nz,w,d] of [[bx,bz,ss,sn],[-bx,-bz,ss,sn],[gx,gz,sn,ss],[-gx,-gz,sn,ss]]){const rx=nz,rz=-nx,cx=x+gx*s+bx*n+nx*d/2,cz=z+gz*s+bz*n+nz*d/2;aptlFace(wm,8,cx-rx*w/2,cz-rz*w/2,rx,rz,w,ya,yb,A+a*AC,H);}};
  // 앞면 · 옆면 둘
  wall(6,fx,fz,hl,hd,0,hl*2,y0,H,A);
  wall(10,gx,gz,hd,hl,0,hd*2,y0,H,A);wall(10,-gx,-gz,hd,hl,0,hd*2,y0,H,A);
  // 뒷면: 가운데 계단실을 비우고 두 쪽
  wall(7,bx,bz,hl,hd,0,hl-CW,y0,H,A);wall(7,bx,bz,hl,hd,hl+CW,hl*2,y0,H,A);
  wall(8,bx,bz,hl,hd,hl-CW,hl+CW,y0,3.3,A);if(q.front2)for(const s of [0,1])wall(8,fx,fz,hl,hd+.05,hl+(s?1.45:-3.5),hl+(s?3.5:-1.45),y0,3.0,A);   // 앞 현관 옆 돌벽
  // 계단실 · 승강기 탑: 조금 튀어나와 지붕 위까지
  const T=H+3.5;wall(9,bx,bz,CW,hd+CD,0,CW*2,3.3,T,A);
  for(const s of [-1,1]){const nx=gx*s,nz=gz*s,rx=nz,rz=-nx,t=rx*bx+rz*bz;   // 옆 얇은 면 + 지붕 위 옆면
    const p=(d0,d1,ya,yb)=>{const a=t>0?d0:d1;aptlFace(wm,8,x+nx*CW+bx*a,z+nz*CW+bz*a,rx,rz,d1-d0,ya,yb,A+AC,H);};p(hd,hd+CD,3.3,T);p(hd-5.2,hd,H,T);}
  wall(8,fx,fz,CW,-(hd-5.2),0,CW*2,H,T,A+AC);
  box(st,0,hd+CD-2.81,CW*2+.3,5.92,T,T+.16,APL_G.cop,{top:APL_G.roof2});box(st,0,hd+CD/2,CW*2,CD,3.18,3.3,APL_G.cop);
  // 옥상: 난간벽 (바깥은 칠, 안쪽 · 윗면은 단색) · 초록 방수 바닥
  st.face(x-Math.abs(gx)*hl-Math.abs(bx)*hd,H+.02,z+Math.abs(gz)*hl+Math.abs(bz)*hd,1,0,0,0,0,-1,2*(Math.abs(gx)*hl+Math.abs(bx)*hd),2*(Math.abs(gz)*hl+Math.abs(bz)*hd),APL_G.roof);
  const P=1.15,o=.14;for(const [nx,nz,w,d] of [[fx,fz,hl,hd],[bx,bz,hl,hd],[gx,gz,hd,hl],[-gx,-gz,hd,hl]]){const rx=nz,rz=-nx,W=w+o,D=d+o;
    aptlFace(wm,8,x+nx*D-rx*W,z+nz*D-rz*W,rx,rz,W*2,H-.35,H+P,A+2*AC,H);
    st.face(x+nx*D-rx*W,H+P,z+nz*D-rz*W,rx,0,rz,-nx,0,-nz,W*2,.34,APL_G.cop);
    st.face(x+nx*(D-.34)+rx*W,H,z+nz*(D-.34)+rz*W,-rx,0,-rz,0,1,0,W*2,P,APL_G.in);
    st.face(x+nx*d-rx*W,H-.35,z+nz*d-rz*W,rx,0,rz,nx,0,nz,W*2,o,APL_G.in);}
  // 물탱크 · 환기 · 피뢰침
  const w1=hl>17?9.5:8.5;for(const s of [-1,1]){box(st,s*w1,.6,3.4,2.6,H+.5,H+2.7,APL_G.tank,{top:APL_G.tank2});box(st,s*w1,.6,3.5,.1,H+1.5,H+1.62,APL_G.tank2,{noTop:true});box(st,s*w1,.6,3.0,2.2,H,H+.5,APL_G.in,{noTop:true});}
  box(st,-hl+3.2,-1.6,1.1,1.1,H,H+1.5,APL_G.in,{top:APL_G.rod});box(st,hl-3.2,-1.6,1.1,1.1,H,H+1.5,APL_G.in,{top:APL_G.rod});box(st,0,hd-2.4,.07,.07,T,T+3.2,APL_G.rod);
  // 옥상 장식 틀 (흰 기둥 + 가로대): 앞쪽 가장자리
  for(const s of [-1,1]){const c=s*(hl-5.4);for(const k of [-1,1])pbox(c+k*3.4,-hd+.75,.42,.42,H+.9,H+3.3,0);pbox(c,-hd+.75,7.9,.5,H+3.3,H+3.75,1);box(st,c,-hd+.75,7.9,.5,H+3.74,H+3.76,APL_G.cop);}
  // 화단: 앞면 · 뒷면 아래 낮은 나무 (현관 앞은 비운다)
  for(const f of [-1,1])for(const s of [-1,1]){const a=f<0&&!q.front2?.4:3.4,n=3,w=(hl-.6-a)/n;for(let k=0;k<n;k++){const c=a+w*(k+.5);box(st,s*c,f*(hd+.62),w-.25,.72,y0,y0+.55+.16*((k*7+(s>0?3:0)+(f>0?1:0))%3),[APL_G.hedge,APL_G.hedge2,APL_G.hedge3][(k+(s>0?1:0)+(f>0?2:0))%3],{top:APL_G.hedge2});}}
}
const APL_FC=['#e8e9e7','#ebe3d3','#e4e4d6','#eae0d8','#eecbd4'].map(h=>new THREE.Color(h));
function aptlFar(mb,cx,cz,w,d,y0,y1,no,e){const lx=w>d,k=no%3,c=APL_FC[e],g=(ox,oz,rx,rz,L,side)=>mb.face(ox,y0,oz,rx,0,rz,0,1,0,L,y1-y0,c,1,1,1000*(1+e*6+k*2+(side?1:0))+9,y0);
  g(cx+w/2,cz+d/2,0,-1,d,lx);g(cx-w/2,cz-d/2,0,1,d,lx);g(cx-w/2,cz+d/2,1,0,w,!lx);g(cx+w/2,cz-d/2,-1,0,w,!lx);
  mb.face(cx-w/2,y1,cz+d/2,1,0,0,0,0,-1,w,d,APL_G.roof);
  if(y1>30){const a=lx?3.4:5,b=lx?5:3.4;mb.box(cx,y1+1.8,cz,a,3.6,b,c,{top:APL_G.roof2});}}
function aptlLod(x,z,w,d,H,no,e){aptlFar(LB('lod',x,z),x,z,w,d,SIDE_H,H+1,no,e);}
function aptlDong(d,g){const e=aptlNo(g.cx,g.cz)[1],no=101+d.n;if(CUR&&CUR.lod){aptlLod(d.x,d.z,d.hw*2,d.hl*2,d.H,no,e);return;}
  const lx=Math.abs(d.nz)>.5;aptlSlab(LB('wall',d.x,d.z),LB('stat',d.x,d.z),{x:d.x,z:d.z,hl:lx?d.hw:d.hl,hd:lx?d.hl:d.hw,H:d.H,A:no+1024*e,bx:Math.round(d.nx),bz:Math.round(d.nz)});
  // 공동현관(바둑판 아파트와 같은 유리문 · 돌 문틀 · 차양)과 차양 앞 동 번호판
  const nx=Math.round(d.nx),nz=Math.round(d.nz),rx=nz,rz=-nx,tn=m=>({box(x,y,z,a,b,c,col,o){m.box(d.x+rx*x+nx*z,y,d.z+rz*x+nz*z,Math.abs(rx)*a+Math.abs(nx)*c,b,Math.abs(rz)*a+Math.abs(nz)*c,col,o);}});
  aptbDoor(tn(LB('stat',d.x,d.z)),tn(LB('glow',d.x,d.z)),1,d.n%2);aptlPlate(LB('wall',d.x,d.z),LB('stat',d.x,d.z),d.face[0],d.face[1],nx,nz,no+1024*e);}
function aptlGate(g,L){const e=aptlNo(g.cx,g.cz)[1],w=L.Ha;for(const s of [1,-1]){const c=L.W(0,w-(s>0?3.56:5.44)),n0=L.W(0,1),n1=L.W(0,0),nx=(n0[0]-n1[0])*s,nz=(n0[1]-n1[1])*s,rx=nz,rz=-nx;aptlSign(LB('wall',g.cx,g.cz),12,c[0]-rx*4.4,c[1]-rz*4.4,rx,rz,8.8,4.55,.95,101+1024*e);}}
function aptlReal(n,X,Z,h,hv,lm){const W=[];let mx=0;for(let i=0;i<n;i++){const dx=X(i)-X(i+1),dz=Z(i)-Z(i+1),L=Math.hypot(dx,dz);W.push([L,L>.05?-dz/L:0,L>.05?dx/L:0]);if(L>mx)mx=L;}
  const slab=mx>17,R=[];let num=0;for(let i=0;i<n;i++){const [L,nx,nz]=W[i];let k;if(L<3.2)k=8;else if(slab&&L>=6.5&&L<15.5&&L<mx*.62&&num<2&&h>15){k=10;num++;}else if(L<7.6)k=L<5?8:7;else k=nz+nx*.35>-.25?6:7;R.push(k);}
  R.A=101+Math.floor(hv*4096)%28+1024*(lm===1?4:Math.floor(hv*977)%4);return R;}
function aptlRealWall(R,i,L,h,wm,xa,za,rx,rz){wm.ev=R[i];const o=.07;aptlFace(wm,8,xa-rz*o-rx*o,za+rx*o-rz*o,rx,rz,L+o*2,h-.3,h+.95,R.A+2*8192,h);_rTint.r=R.A;_rTint.g=L;_rTint.b=h;return 0;}
function aptlRealLod(mb,R,i,xa,za,rx,rz,L,h){const e=Math.floor(R.A/1024),k=(R.A%1024)%3;mb.face(xa,0,za,rx,0,rz,0,1,0,L,h+.9,APL_FC[e],1,1,1000*(1+e*6+k*2+(R[i]>7?1:0))+9,0);}
function aptlYards(T,ox,oz,K,lod){const bi=T.bi,bv=T.bv,bs=T.bs,cb=T.cb,G=lod?LB('lod'):LB('grass'),st=lod?null:LB('stat');
  for(let k=0;k+14<=bi.length;k+=14){if(bi[k+11]!==0)continue;const v0=bi[k],n=bi[k+1],X=i=>bv[(v0+i%n)*2]*K,Z=i=>bv[(v0+i%n)*2+1]*K;   // 조각 가운데에서 잰 자리
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){x0=Math.min(x0,X(i));x1=Math.max(x1,X(i));z0=Math.min(z0,Z(i));z1=Math.max(z1,Z(i));}x0-=5;x1+=5;z0-=5;z1+=5;
    const tr=[],bx=[];for(const A of [T.pt,T.gt])for(let i=0;i+5<A.length;i+=6){const a=A[i]*K,b=A[i+1]*K,c=A[i+2]*K,d=A[i+3]*K,e=A[i+4]*K,f=A[i+5]*K;if(Math.max(a,c,e)<x0||Math.min(a,c,e)>x1||Math.max(b,d,f)<z0||Math.min(b,d,f)>z1)continue;tr.push(a,b,c,d,e,f);}
    for(let i=0;i+5<cb.length;i+=6){const r=Math.hypot(cb[i+2],cb[i+3])*K,a=cb[i]*K,b=cb[i+1]*K;if(a+r>x0&&a-r<x1&&b+r>z0&&b-r<z1)bx.push(a,b,cb[i+2]*K,cb[i+3]*K,Math.cos(cb[i+4]/10000),Math.sin(cb[i+4]/10000));}
    const on=(x,z)=>{for(let i=0;i<tr.length;i+=6){const a=(tr[i+2]-tr[i])*(z-tr[i+1])-(tr[i+3]-tr[i+1])*(x-tr[i]),b=(tr[i+4]-tr[i+2])*(z-tr[i+3])-(tr[i+5]-tr[i+3])*(x-tr[i+2]),c=(tr[i]-tr[i+4])*(z-tr[i+5])-(tr[i+1]-tr[i+5])*(x-tr[i+4]);if((a>=0&&b>=0&&c>=0)||(a<=0&&b<=0&&c<=0))return true;}return false;};
    const free=(x,z)=>{for(let i=0;i<bx.length;i+=6){const dx=x-bx[i],dz=z-bx[i+1];if(Math.abs(dx*bx[i+4]-dz*bx[i+5])<bx[i+2]&&Math.abs(dx*bx[i+5]+dz*bx[i+4])<bx[i+3])return false;}return true;};
    for(let i=0;i<n;i++){const xa=X(i+1),za=Z(i+1),L=Math.hypot(X(i)-xa,Z(i)-za);if(L<4||bs[v0+i])continue;const rx=(X(i)-xa)/L,rz=(Z(i)-za)/L,nx=-rz,nz=rx,m=Math.max(1,Math.round(L/5)),w=L/m,D=[];
      const at=(s,d)=>[xa+rx*s+nx*d,za+rz*s+nz*d],ok=(q,d)=>[.1,.5,.9].every(f=>[d*.6,d+.8,d+1.6].every(e=>{const p=at(w*(q+f),e);return on(p[0],p[1])&&free(p[0],p[1]);}));
      for(let q=0;q<m;q++)D.push(ok(q,3)?3:ok(q,1.4)?1.4:0);
      for(let q=0;q<m;){let e=q+1;while(e<m&&D[e]===D[q])e++;const d=D[q],a=w*q,b=w*e;q=e;if(!d)continue;
        const p=at(a,0),r=at(b,0),t=at(b,d),u=at(a,d),y=SIDE_H+(lod?.01:.012),c=lod?LOD_FLAT.grass:WHITE,us=lod?0:1/8;
        realTri(G,ox+p[0],y,oz+p[1],ox+r[0],y,oz+r[1],ox+t[0],y,oz+t[1],c,us);realTri(G,ox+p[0],y,oz+p[1],ox+t[0],y,oz+t[1],ox+u[0],y,oz+u[1],c,us);
        if(!lod){st.face(ox+u[0],SIDE_H,oz+u[1],rx,0,rz,0,1,0,b-a,.12,APL_G.in);st.face(ox+u[0],SIDE_H+.12,oz+u[1],rx,0,rz,-nx,0,-nz,b-a,.16,APL_G.cop);}}
      if(!lod)for(let q=0;q<m;q++){if(!D[q])continue;const h=hash2(k+q*3,i*5+v0,83),c=[APL_G.hedge,APL_G.hedge2,APL_G.hedge3][Math.floor(h*2.99)],H=.55+.3*((h*7)%1),a=w*q+.14,b=w*(q+1)-.14,f=.86,g=at(a,f),e=at(b,f),j=at(a,.08);
        st.face(ox+g[0],SIDE_H,oz+g[1],rx,0,rz,0,1,0,b-a,H,c);st.face(ox+g[0],SIDE_H+H,oz+g[1],rx,0,rz,-nx,0,-nz,b-a,f-.08,APL_G.hedge2);
        st.face(ox+j[0],SIDE_H,oz+j[1],nx,0,nz,0,1,0,f-.08,H,c);st.face(ox+e[0],SIDE_H,oz+e[1],-nx,0,-nz,0,1,0,f-.08,H,c);}}}}
const APL_VL=['#c9c0ae','#bfc1c0','#cbc8c1','#c9baa8','#b5a896','#bcc3bd'].map(h=>new THREE.Color(h));
function aptlVi(kind,sty,lm,hv){return (kind===1||kind===2)&&(sty===2||sty===4)&&!lm?[sty===2?13:14,Math.floor(hv*24.99)]:null;}
function aptlViWall(v,u,L,h,wm){const c=Math.ceil(u*4-.02);wm.ev=v[0]+v[1]/64;_rTint.r=-1-c;_rTint.g=L;_rTint.b=h;return c/4;}
function aptlVilla(cx,cz,w,d,h,sty,uo,vo){const wm=LB('wall',cx,cz);if(sty===1){wm.ev=1;wallBox(wm,cx,cz,w,d,SIDE_H,h,uo,vo);lodBox(cx,cz,w,d,SIDE_H,h,1);return;}
  const k=Math.floor(hash2(Math.round(cx*2),Math.round(cz*2),77)*24.99),c=_aplC;wm.ev=(sty===2?13:14)+k/64;
  [[cx+w/2,cz+d/2,0,-1,d],[cx-w/2,cz-d/2,0,1,d],[cx-w/2,cz+d/2,1,0,w],[cx+w/2,cz-d/2,-1,0,w]].forEach(([x,z,rx,rz,L],i)=>{const u=uo+i*1.25;c.r=-1-Math.round(u*4);c.g=L;c.b=h;wm.face(x,SIDE_H,z,rx,0,rz,0,1,0,L,h-SIDE_H,c,1/12,1/24,u,vo+SIDE_H/24);});
  if(CUR&&CUR.lod)farBox(LB('lod',cx,cz),cx,cz,w,d,SIDE_H,h,APL_VL[k%6]);}
const LODC=FAC.map(f=>C(f.wall).lerp(C(f.glass),0.3));
function farBox(mb,cx,cz,w,d,y0,y1,col,win=true){const u0=win?0.02:0,us=win?1:0;
  mb.face(cx+w/2,y0,cz+d/2,0,0,-1,0,1,0,d,y1-y0,col,us,us,u0,y0*us);mb.face(cx-w/2,y0,cz-d/2,0,0,1,0,1,0,d,y1-y0,col,us,us,u0+0.3,y0*us);
  mb.face(cx-w/2,y0,cz+d/2,1,0,0,0,1,0,w,y1-y0,col,us,us,u0+0.6,y0*us);mb.face(cx+w/2,y0,cz-d/2,-1,0,0,0,1,0,w,y1-y0,col,us,us,u0+0.9,y0*us);
  mb.face(cx-w/2,y1,cz+d/2,1,0,0,0,0,-1,w,d,col.clone().multiplyScalar(0.7));}
function lodBox(cx,cz,w,d,y0,y1,sty){if(!CUR||!CUR.lod)return;farBox(LB('lod',cx,cz),cx,cz,w,d,y0,y1,LODC[sty]||LODC[2]);}
function sbeam(mb,a,b,t,col){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);if(L<0.01)return;
  const m=new THREE.Matrix4().lookAt(new THREE.Vector3(a[0],a[1],a[2]),new THREE.Vector3(b[0],b[1],b[2]),Math.abs(dy)>L*0.99?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0));
  m.setPosition((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);mb.geom(new THREE.BoxGeometry(t,t,L),m,col);}
const CORES=[[71,71,7,1.0],[80,82,6.5,1.0],[59,80,4.2,0.92],[86,80,5,0.85]];
function worldDensity(i,j){let v=0;
  for(const [ci,cj,r,a] of CORES){const d2=((i-ci)*(i-ci)+(j-cj)*(j-cj))/(r*r);v=Math.max(v,a*Math.exp(-d2));}
  const gi=Math.floor(i/20),gj=Math.floor(j/20);
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const A=gi+a,Bq=gj+b;const ci=A*20+4+hash2(A,Bq,1)*12,cj=Bq*20+4+hash2(A,Bq,2)*12,r=3+hash2(A,Bq,3)*4,am=0.42+hash2(A,Bq,4)*0.48;
    const d2=((i-ci)*(i-ci)+(j-cj)*(j-cj))/(r*r);v=Math.max(v,am*Math.exp(-d2));}
  v+=(vnoise(i*0.18,j*0.18)-0.5)*0.22;
  const edge=Math.min(i,j,NB-1-i,NB-1-j);if(edge<6)v*=0.4+edge*0.1;
  return clamp(v,0,1);}
function planWorld(i,j,dn){
  for(const [li,lj,t] of LANDMARKS)if(li===i&&lj===j)return t;
  const r=hash2(i,j,11);
  if(hash2(i,j,12)<0.006)return 'stunt';
  if(j===RJ0-1||j===RJ1+1)return r<0.55?'apt':r<0.8?'park':'city';
  if(dn>0.66)return r<0.48?'tower':r<0.9?'city':'park';
  if(dn>0.36)return r<0.46?'city':r<0.7?'apt':r<0.83?'villa':r<0.92?'park':'lot';
  return r<0.36?'villa':r<0.64?'apt':r<0.78?'city':r<0.92?'park':'lot';
}
const BLK=new Array(NB*NB);
function getBlock0(i,j){if(i<0||j<0||i>=NB||j>=NB)return null;const k=i*NB+j;let B=BLK[k];if(B)return B;
  const x0=rc(i)+ROAD/2,z0=rc(j)+ROAD/2;B={i,j,x0,z0,x1:x0+BLOCK,z1:z0+BLOCK,cx:x0+BLOCK/2,cz:z0+BLOCK/2,type:'city',d:3,dn:0.5,land:true,walk:true};
  if(j>=RJ0&&j<=RJ1){B.type='water';B.land=B.walk=false;}
  else if(i>=OI0&&i<OI0+9&&j>=OI0&&j<OI0+9)B.old=true;
  else if(realIJ(i,j)){B.type='real';B.walk=false;B.real=true;}
  else if(rvAtB(i,j)){B.type='rvp';B.walk=false;B.rv=rvAtB(i,j);}
  else if(prkAtB(i,j)){B.type='prk';B.walk=false;B.prk=prkAtB(i,j);}
  else if(schAtB(i,j)){B.type='sch';B.walk=false;B.dn=0.4;B.d=3.6;}
  else if(mallSiteAtB(i,j)){B.type='mall';B.walk=false;B.dn=0.6;B.d=2.4;}
  else{B.dn=worldDensity(i,j);B.d=(1-B.dn)*6;const h=hillAtB(i,j);if(h){B.type='hill';B.walk=false;B.hill=h;}else{const ax=aptxAtB(i,j);if(ax){B.type='aptx';B.walk=false;B.ax=ax;}else B.type=planWorld(i,j,B.dn);}}
  BLK[k]=B;return B;}
function getBlock(i,j){const B=getBlock0(i,j);if(B&&!B.rb){B.rb=1;
  B.x0=rc(i)+roadHW(i,j,0,1);B.x1=rc(i+1)-roadHW(i+1,j,0,1);B.z0=rc(j)+roadHW(i,j,1,0);B.z1=rc(j+1)-roadHW(i,j+1,1,0);B.cx=(B.x0+B.x1)/2;B.cz=(B.z0+B.z1)/2;}
  return B;}
function parkBenches(B,st){
  for(const [bx,bz,ba] of [[B.cx+4,B.cz+12,0],[B.cx-4,B.cz-12,0]]){
    st.box(bx,SIDE_H+0.45,bz,2.2,0.1,0.6,COL.bench);st.box(bx,SIDE_H+0.78,bz+0.27,2.2,0.42,0.08,COL.bench);
    st.box(bx-0.95,SIDE_H+0.22,bz,0.08,0.45,0.55,COL.steel);st.box(bx+0.95,SIDE_H+0.22,bz,0.08,0.45,0.55,COL.steel);
    addStatic(new Body({shape:'box',hw:1.1,hl:0.35,x:bx,z:bz,a:ba,h:0.9,kind:'bench',static:true}));}
}
function genCityBlock(B,st,ix0,iz0,ix1,iz1){
  const hBase=lerp(14,62,B.dn);const lots=[];
  if(srand()<0.22){const ins=srange(2,6);lots.push([ix0+ins,iz0+ins,ix1-ins,iz1-ins]);}
  else{const sx=lerp(ix0,ix1,srange(0.38,0.62)),sz=lerp(iz0,iz1,srange(0.38,0.62)),g=2.2;
    const q=[[ix0,iz0,sx-g,sz-g],[sx+g,iz0,ix1,sz-g],[ix0,sz+g,sx-g,iz1],[sx+g,sz+g,ix1,iz1]];
    if(srand()<0.35){lots.push([ix0,iz0,ix1,sz-g]);lots.push(q[2],q[3]);}else if(srand()<0.3){lots.push([ix0,iz0,sx-g,iz1]);lots.push(q[1],q[3]);}else lots.push(...q);}
  let li=0;
  for(const Lt of lots){li++;
    const ins=srange(0.4,1.6);const lx0=Lt[0]+ins,lz0=Lt[1]+ins,lx1=Lt[2]-ins,lz1=Lt[3]-ins;
    const w=lx1-lx0,d=lz1-lz0;if(w<5||d<5)continue;
    const h=Math.max(9,hBase*srange(0.45,1.35));const stl=srand()<0.15?5:Math.floor(srand()*5);
    const cx=(lx0+lx1)/2,cz=(lz0+lz1)/2;let shop=null;
    {const th=3.2,cand=[];if(ix1-(cx+w/2)<th)cand.push(0);if((cx-w/2)-ix0<th)cand.push(1);if(iz1-(cz+d/2)<th)cand.push(2);if((cz-d/2)-iz0<th)cand.push(3);
      const ok=cand.filter(sd=>(sd<2?d:w)>=9.6&&(sd<2?w:d)>=8.6);
      // 가게 자리는 좌표로 정해진다 (다시 와도 같은 자리에 같은 가게)
      if(ok.length&&!(CUR&&CUR.lod)&&!B.nShops&&hash2(B.i*8+li,B.j,51)<(B.dn>0.5?0.34:B.dn>0.2?0.22:0.12)){const sd=ok[Math.floor(hash2(B.i,B.j*8+li,52)*ok.length)];
        const T=intPickT(B,li,sd<2?d:w,sd<2?w:d,cx,cz)||(hash2(B.i,B.j,53)<0.15?SHOP_T[4]:SHOP_T[Math.floor(hash2(B.i,B.j,54)*4)]);shop={side:sd,T:T.key==='mart'?Object.assign({},T,{chain:Math.floor(hash2(B.i,B.j,55)*3)}):T};}}
    if(location.hash.endsWith('noshop'))shop=null;
    const mb=addBuilding(B,cx,cz,w,d,h,stl,shop);let top=h;
    if(h>30&&srand()<0.6&&w>12&&d>12){const h2=h*srange(0.25,0.55),w2=w*srange(0.5,0.75),d2=d*srange(0.5,0.75);
      {const wm=LB('wall',cx,cz);wm.ev=stl;wallBox(wm,cx,cz,w2,d2,h,h+h2,Math.floor(srand()*4)*0.25,0);}mb.box(cx,h+h2+0.15,cz,w2+0.3,0.3,d2+0.3,COL.roof2,{top:COL.roof});top=h+h2;
      mb.box(cx,top+0.45,cz+d2/2-0.12,w2,0.6,0.24,COL.parapet);mb.box(cx,top+0.45,cz-d2/2+0.12,w2,0.6,0.24,COL.parapet);lodBox(cx,cz,w2,d2,h,top,stl);}
    roofDetails(mb,cx,cz,w,d,h,top>75);
    if(B.dn>0.3&&srand()<0.4)bladeSign(cx,cz,w,d,h);
    if(h>24&&srand()<0.14)billboard(cx,cz,w,d,top,h);
  }
  if(srand()<0.4)addProp(pick(['crate','barrel']),lerp(ix0,ix1,0.5)+rand(-2,2),iz0+2);
}
const VILLA_ROOF=['#4f7a5a','#7a5c4a','#5a6a7a','#8a8478','#6b4f4f'].map(C);
function genVilla(B,st,ix0,iz0,ix1,iz1){
  st.flat(ix0,iz0,ix1,iz1,SIDE_H+0.006,C('#5b5a57'));
  const n=srand()<0.5?3:2,m=3,cw=(ix1-ix0)/n,cd=(iz1-iz0)/m;
  for(let a=0;a<n;a++)for(let b=0;b<m;b++){
    if(srand()<0.1){addTree(ix0+cw*(a+0.5),iz0+cd*(b+0.5),0.8);continue;}
    const w=cw-srange(2.2,3.6),d=cd-srange(2.2,3.6),cx=ix0+cw*(a+0.5)+srange(-0.6,0.6),cz=iz0+cd*(b+0.5)+srange(-0.6,0.6);
    const fl=3+Math.floor(srand()*3),h=SIDE_H+fl*3.05,sty=[1,2,4,1][Math.floor(srand()*4)];
    aptlVilla(cx,cz,w,d,h,sty,Math.floor(srand()*4)*0.25,Math.floor(srand()*8)*0.125);   // src/aptlook.js
    st.box(cx,h+0.06,cz,w+0.3,0.12,d+0.3,COL.roof2,{top:pick(VILLA_ROOF)});
    st.box(cx,h+0.45,cz+d/2-0.1,w,0.7,0.2,COL.parapet);st.box(cx,h+0.45,cz-d/2+0.1,w,0.7,0.2,COL.parapet);
    if(srand()<0.6)st.box(cx+srange(-w/4,w/4),h+0.9,cz+srange(-d/4,d/4),1.6,1.5,1.6,C(srand()<0.5?'#3c6fb0':'#d8d3c6'));
    addStatic(new Body({shape:'box',hw:w/2,hl:d/2,x:cx,z:cz,h:h+1,kind:'bldg',static:true}));
  }
  if(srand()<0.4)addProp(pick(['barrel','crate']),rand(ix0+2,ix1-2),iz0+1.2);
}
const apts=[];
function genApt(B,st,ix0,iz0,ix1,iz1){
  LB('grass',B.cx,B.cz).face(ix0,SIDE_H+0.006,iz1,1,0,0,0,0,-1,ix1-ix0,iz1-iz0,WHITE,1/8,1/8,ix0/8,-iz1/8);
  const alongX=srand()<0.5,tall=srand()<0.55?1:0;const H=tall?48:36;
  for(const o of [-12.5,12.5]){const x=alongX?B.cx:B.cx+o,z=alongX?B.cz+o:B.cz;
    if(CUR&&CUR.lod){const N=aptlNo(x,z);aptlLod(x,z,alongX?38:11,alongX?11:38,H,N[0],N[1]);continue;}
    (CUR?CUR.apts:apts).push({x,z,a:alongX?0:Math.PI/2,t:tall});
    aptbTag(addStatic(new Body({shape:'box',hw:alongX?19:5.6,hl:alongX?5.6:19,x,z,h:H+4,kind:'bldg',static:true})),x,z);
    // 현관 앞 길: 안쪽은 가운데 길까지, 바깥쪽은 보도까지
    for(const s of [1,-1]){const c=alongX?z:x,m=alongX?B.cz:B.cx,a=c+s*5.55,e=s===(o>0?-1:1)?m+(o>0?2.5:-2.5):alongX?(o>0?iz1:iz0):(o>0?ix1:ix0),lo=Math.min(a,e),hi=Math.max(a,e);if(hi-lo>0.3)st.flat(alongX?x-1.5:lo,alongX?lo:z-1.5,alongX?x+1.5:hi,alongX?hi:z+1.5,SIDE_H+0.012,COL.path);}}
  st.flat(alongX?ix0:B.cx-2.5,alongX?B.cz-2.5:iz0,alongX?ix1:B.cx+2.5,alongX?B.cz+2.5:iz1,SIDE_H+0.012,COL.path);
  for(let k=0;k<6;k++){const t=(k+0.5)/6;const x=alongX?lerp(ix0+3,ix1-3,t):B.cx+(k%2?7.5:-7.5),z=alongX?B.cz+(k%2?7.5:-7.5):lerp(iz0+3,iz1-3,t);
    if(alongX?Math.abs(z-B.cz-12.5)<6.2||Math.abs(z-B.cz+12.5)<6.2:Math.abs(x-B.cx-12.5)<6.2||Math.abs(x-B.cx+12.5)<6.2)continue;addTree(x,z,0.75);}
  if(!CUR)parkBlocks.push(B);
}
function aptbTag(b,x,z){if(b)b.dong='b'+Math.round(x)+'_'+Math.round(z);return b;}
function aptbDoor(sm,gm,s,t){const y=SIDE_H,F=5.5*s,bx=(m,x,y0,y1,z0,z1,w,c,o)=>m.box(x,(y0+y1)/2,F+s*(z0+z1)/2,w,y1-y0,Math.abs(z1-z0),c,o),st=C('#8f877b'),fr=C('#2c3138'),me=C('#aeb4ba');
  bx(sm,-1.72,y,y+2.95,0,0.42,0.56,st);bx(sm,1.72,y,y+2.95,0,0.42,0.56,st);bx(sm,0,y+2.62,y+2.95,0,0.42,2.88,st);          // 돌 문틀
  bx(sm,0,y+2.95,y+3.15,0,1.9,4.6,C('#4a4f56'),{top:C('#3a3e44')});bx(sm,0,y+3.02,y+3.1,1.9,1.94,4.5,t?C('#d08a2a'):C('#2f6fb3'));  // 차양 · 색 띠
  bx(sm,0,y-0.02,y+0.05,0,1.7,3.4,C('#b9b4a8'));                                                                          // 현관 앞 바닥
  for(const x of [-1.4,-0.03,1.4])bx(sm,x,y+0.05,y+2.62,0.2,0.28,x===-0.03?0.09:0.08,fr);bx(sm,0,y+2.5,y+2.62,0.2,0.28,2.8,fr);bx(sm,0,y+0.05,y+0.17,0.2,0.28,2.8,fr);
  for(const x of [-0.2,0.14])bx(sm,x,y+0.85,y+1.55,0.28,0.33,0.04,me);                                                     // 손잡이
  bx(sm,2.35,y+1.1,y+1.5,0,0.1,0.34,fr);bx(gm,2.35,y+1.33,y+1.44,0.1,0.11,0.22,new THREE.Color(0.3,0.9,1.3));               // 인터폰
  const G=(x,y0,y1,z,w,r,g,b)=>bx(gm,x,y0,y1,z,z+0.012,w,new THREE.Color(r,g,b),{noTop:true});
  G(0,y+0.05,y+2.5,0.04,2.8,0.86,0.8,0.68);G(0,y+0.05,y+0.62,0.06,2.8,0.42,0.4,0.36);G(0,y+2.2,y+2.32,0.06,1.9,1.5,1.46,1.3);
  G(-0.72,y+0.5,y+2.02,0.08,0.82,0.46,0.49,0.53);G(-0.72,y+0.5,y+2.02,0.1,0.02,0.16,0.17,0.2);G(-0.72,y+2.08,y+2.16,0.08,0.3,0.25,1.5,0.5);   // 승강기
  for(let r=0;r<3;r++)for(let c=0;c<4;c++)G(0.5+c*0.24,y+1.0+r*0.27,y+1.22+r*0.27,0.08,0.21,0.5,0.52,0.55);                  // 우편함
  G(1.18,y+0.42,y+0.78,0.09,0.3,0.36,0.25,0.18);G(1.18,y+0.78,y+0.98,0.09,0.34,0.2,0.42,0.22);}
function genTower(B,st,ix0,iz0,ix1,iz1){
  st.flat(ix0,iz0,ix1,iz1,SIDE_H+0.006,C('#8f8c86'));
  if(B.type!=='tower'){landmarkTower(B);return;}
  const two=srand()<0.45&&Math.min(ix1-ix0,iz1-iz0)>=49,list=two?[[ix0+12.5,iz0+12.5],[ix1-12.5,iz1-12.5]]:[[B.cx,B.cz]];
  for(const [cx,cz] of list){const w=two?srange(16,20):srange(22,30),d=two?srange(16,20):srange(20,28);
    const h=(two?srange(52,88):srange(78,140))*(0.65+0.35*B.dn),sty=srand()<0.62?5:srand()<0.5?0:3;
    SGX_TK=!ADL_OFF&&hash2(B.i,B.j,931)<0.34?ADL_SIDES[Math.floor(hash2(B.i,B.j,932)*4)]:null;storefronts(cx,cz,w+4,d+4);SGX_TK=null;{const wm=LB('wall',cx,cz);wm.ev=2;wallBox(wm,cx,cz,w+4,d+4,4.2,9,0,0);}
    st.box(cx,9.05,cz,w+4.3,0.1,d+4.3,COL.roof2,{top:COL.roof});
    {const wm=LB('wall',cx,cz);wm.ev=sty;wallBox(wm,cx,cz,w,d,9,h,Math.floor(srand()*4)*0.25,0);}
    lodBox(cx,cz,w+4,d+4,SIDE_H,9,2);lodBox(cx,cz,w,d,9,h,sty);upTower(B,cx,cz,w,d,h);
    st.box(cx,h+0.1,cz,w+0.3,0.2,d+0.3,COL.roof2,{top:COL.roof});
    const gl=LB('glow',cx,cz),gc=srand()<0.5?new THREE.Color(0.7,1.5,2.4):new THREE.Color(2.4,1.7,0.8);
    for(const s of [-1,1]){gl.face(cx-w/2,h-1.3,cz+s*(d/2+0.05),1,0,0,0,1,0,w,0.4,gc);gl.face(cx+s*(w/2+0.05),h-1.3,cz-d/2,0,0,1,0,1,0,d,0.4,gc);}
    if(srand()<0.5)st.box(cx,h+2.5,cz,w*0.4,5,d*0.4,C('#3a3d42'),{top:C('#25272b')});
    roofDetails(st,cx,cz,w*0.6,d*0.6,h,true);adlTower(B,cx,cz,w,d,h);
    addStatic(new Body({shape:'box',hw:w/2+2,hl:d/2+2,x:cx,z:cz,h:h+1,kind:'bldg',static:true}));
  }
}
function landmarkTower(B){
  const cx=B.cx,cz=B.cz;
  storefronts(cx,cz,40,34);{const wm=LB('wall',cx,cz);wm.ev=2;wallBox(wm,cx,cz,40,34,4.2,12,0,0);}lodBox(cx,cz,40,34,SIDE_H,12,2);upPodium(cx,cz,40,34,12);
  LB('stat',cx,cz).box(cx,12.1,cz,40.4,0.2,34.4,COL.roof2,{top:COL.roof});
  if(B.type==='tower63')addStatic(new Body({shape:'box',hw:20,hl:17,x:cx,z:cz,h:250,kind:'bldg',static:true}));
  else addStatic(new Body({shape:'box',hw:20,hl:17,x:cx,z:cz,h:480,kind:'bldg',static:true}));
}
function genPark(B,st,ix0,iz0,ix1,iz1,IW){
  if(B.type==='stunt'){
    st.flat(ix0,iz0,ix1,iz1,SIDE_H+0.006,COL.dirt);
    addRamp(B.cx-14,B.cz,Math.PI/2,12,6,3.2);addRamp(B.cx+14,B.cz,-Math.PI/2,12,6,3.2);addRamp(B.cx,B.cz-12,0,18,7,4.6);addRamp(B.cx,B.cz+16,Math.PI,9,5,2);
    for(let k=0;k<12;k++){const t=k/12*Math.PI*2;addProp(k%2?'barrel':'cone',B.cx+Math.cos(t)*22,B.cz+Math.sin(t)*22);}
    addPickup({kind:'health',x:B.cx+18,z:B.cz+18,t:0,mesh:null});return;}
  LB('grass',B.cx,B.cz).face(ix0,SIDE_H+0.006,iz1,1,0,0,0,0,-1,ix1-ix0,iz1-iz0,WHITE,1/8,1/8,ix0/8,-iz1/8);
  if(!CUR)parkBlocks.push(B);
  if(B.type==='lake'){const R=18;
    addLake(B.cx,SIDE_H+0.03,B.cz,R);
    st.geom(new THREE.CylinderGeometry(R+0.6,R+0.6,0.5,40,1,true),M4(B.cx,SIDE_H+0.25,B.cz),C('#b9b2a6'));
    for(let k=0;k<24;k++){const a=(k+0.5)/24*Math.PI*2;addStatic(new Body({shape:'box',hw:(R+0.6)*Math.PI/24+0.3,hl:0.3,x:B.cx+Math.cos(a)*(R+0.6),z:B.cz+Math.sin(a)*(R+0.6),a:Math.PI/2-a,h:1.7,kind:'bench',static:true}));}
    let placed=0;for(let k=0;k<60&&placed<12;k++){const x=rand(ix0+2,ix1-2),z=rand(iz0+2,iz1-2);if(Math.hypot(x-B.cx,z-B.cz)<R+3)continue;addTree(x,z,rand(0.9,1.3));placed++;}
    return;}
  st.flat(B.cx-1.7,iz0,B.cx+1.7,iz1,SIDE_H+0.012,COL.path);st.flat(ix0,B.cz-1.7,ix1,B.cz+1.7,SIDE_H+0.013,COL.path);
  if(srand()<0.45){const ra=srand()<0.5?0:Math.PI/2;addRamp(B.cx+(ra?-10:0),B.cz+(ra?0:-10),ra,10,5,2.3);}
  let placed=0;
  for(let k=0;k<60&&placed<12;k++){const x=rand(ix0+2,ix1-2),z=rand(iz0+2,iz1-2);if(Math.abs(x-B.cx)<4.5||Math.abs(z-B.cz)<4.5)continue;addTree(x,z,rand(0.9,1.3));placed++;}
  parkBenches(B,st);
  if(srand()<0.5)addPickup({kind:'health',x:B.cx+12,z:B.cz+12,t:0,mesh:null});
}
function genLot(B,st,ix0,iz0,ix1,iz1){
  st.flat(ix0,iz0,ix1,iz1,SIDE_H+0.006,COL.lot);
  const nL=Math.min(9,Math.floor((ix1-ix0-8)/5.6)+1);for(let k=0;k<nL;k++){const x=ix0+4+k*5.6;st.flat(x-0.08,iz0+2,x+0.08,iz0+8,SIDE_H+0.012,COL.line);st.flat(x-0.08,iz1-8,x+0.08,iz1-2,SIDE_H+0.012,COL.line);}
  B.slots=[];for(let k=0;k<nL-1;k++){B.slots.push([ix0+6.8+k*5.6,iz0+5,0]);B.slots.push([ix0+6.8+k*5.6,iz1-5,Math.PI]);}
  for(let k=0;k<5;k++)addProp(pick(['crate','barrel','cone']),rand(ix0+3,ix1-3),rand(iz0+12,iz1-12));
  st.box(B.cx,SIDE_H+1.5,B.cz,4,3,3,C('#c9b48a'),{top:C('#7b6a50')});st.box(B.cx,SIDE_H+3.1,B.cz,4.6,0.2,3.6,C('#5c4d3a'));lodBox(B.cx,B.cz,4,3,SIDE_H,3.2,2);
  addStatic(new Body({shape:'box',hw:2,hl:1.5,x:B.cx,z:B.cz,h:3.2,kind:'bldg',static:true}));
}
function genHill(H){
  if(H.tunnel&&TUN&&!(CUR&&CUR.lod))return genHillTunnel(H);
  const lod=!!(CUR&&CUR.lod);if(lod)CUR.statTo='lod';
  const N=lod?12:44,S=H.hw*2,SX=H.x1-H.x0,SZ=H.z1-H.z0;const g=new THREE.PlaneGeometry(SX,SZ,N,N);g.rotateX(-Math.PI/2);
  const p=g.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k)+H.x,z=p.getZ(k)+H.z;p.setXYZ(k,x,SIDE_H+hillH(x,z,H)+0.02,z);}
  g.computeVertexNormals();
  const base=C('#4b7a33'),top=C('#6b8a3c');
  LB('stat',H.x,H.z).geom(g,new THREE.Matrix4(),(ly,v)=>base.clone().lerp(top,clamp((v.y-SIDE_H)/H.H,0,1)).offsetHSL(0,0,Math.sin(v.x*0.3)*Math.cos(v.z*0.27)*0.025));
  const st=LB('stat',H.x,H.z);
  st.face(H.x0,0,H.z1,1,0,0,0,1,0,SX,SIDE_H,COL.curb);st.face(H.x1,0,H.z0,-1,0,0,0,1,0,SX,SIDE_H,COL.curb);st.face(H.x1,0,H.z1,0,0,-1,0,1,0,SZ,SIDE_H,COL.curb);st.face(H.x0,0,H.z0,0,0,1,0,1,0,SZ,SIDE_H,COL.curb);
  if(lod){CUR.statTo=null;return;}
  let placed=0;for(let k=0;k<200&&placed<46;k++){const x=rand(H.x0+3,H.x1-3),z=rand(H.z0+3,H.z1-3);const r=Math.hypot(x-H.x,z-H.z);if((H.tower&&r<(HIL_FLAT()?9:12))||r>H.R-2)continue;if(!HIL_FLAT()&&(r<10||hilWayAt(H,x,z,2.3))){placed++;continue;}addTree(x,z,rand(0.9,1.35),SIDE_H+hillH(x,z,H)-0.2);placed++;}
  if(H.tower){const ty=SIDE_H+hillH(H.x,H.z,H);addStatic(new Body({shape:'circle',r:6.4,x:H.x,z:H.z,y:ty-1,h:120,kind:'bldg',static:true}));}
}
function buildBridge(BR){
  const BRW=brW(BR.i),ROAD=brHW(BR.i)*2;   // 이 다리의 상판 · 차도 폭
  const lod=!!(CUR&&CUR.lod);if(lod)CUR.statTo='lod';
  const steel=BR.style==='truss'?C('#7d3a2e'):C('#4f6c7d'),conc=C('#b3ada2'),concD=C('#77726b'),x=rc(BR.i);
  for(let za=RB0;za<RB1-0.01;za+=66){const zb=Math.min(RB1,za+66),zc=(za+zb)/2,L=zb-za,st=LB('stat',x,zc);
    st.box(x,-0.8,zc,BRW*2,1.5,L,concD,{top:concD,bottom:true});
    if(BR.style==='girder')st.box(x,-2.35,zc,BRW*2-2.2,1.6,L,C('#3f6f93'),{noTop:true,bottom:true});
    for(const s of [-1,1]){const xo=x+s*(ROAD/2+1.3);
      LB('side',xo,zc).face(xo-1.3,SIDE_H,zb,1,0,0,0,0,-1,2.6,L,WHITE,1/2.6,1/2.6,0,za/2.6);
      if(s>0)st.face(x+ROAD/2,0,za,0,0,1,0,1,0,L,SIDE_H,COL.curb);else st.face(x-ROAD/2,0,zb,0,0,-1,0,1,0,L,SIDE_H,COL.curb);
      st.box(x+s*(BRW-0.15),0.6,zc,0.3,1.2,L,conc,{top:C('#d2ccc0')});if(!lod)st.box(x+s*(BRW-0.12),1.28,zc,0.14,0.08,L,steel);
      st.face(x+s*BRW,-1.55,s>0?zb:za,0,0,-s,0,1,0,L,0.35,C(BR.style==='girder'?'#e8e2d4':'#c9a64a'));
      addStatic(new Body({shape:'box',hw:0.16,hl:L/2,x:x+s*(BRW-0.15),z:zc,h:1.2,kind:'rail',static:true}));}
  }
  const W=RZ1-RZ0,piers=[];const np=BR.style==='arch'?3:BR.style==='girder'?5:4;for(let k=1;k<=np;k++)piers.push(RZ0+W*k/(np+1));
  if(BR.style==='cable'){piers.length=0;piers.push(RZ0+W*0.18,(RZ0+RZ1)/2,RZ1-W*0.18);}
  for(const pz of piers){const st=LB('stat',x,pz),big=BR.style==='cable'&&Math.abs(pz-(RZ0+RZ1)/2)<1,gd=BR.style==='girder'?0.8:0;
    for(const s of [-1,1])st.geom(new THREE.CylinderGeometry(big?2.2:1.3,big?2.6:1.5,-1.55-gd-WATER_Y+1.5,lod?6:10,1,true),M4(x+s*(big?5.5:4.2)*BRW/8.6,(-1.55-gd+WATER_Y-1.5)/2,pz),conc);
    st.box(x,-1.9-gd,pz,BRW*2-0.6,0.7,big?6:2.6,concD);
    addStatic(new Body({shape:'box',hw:BRW-0.5,hl:big?3:1.4,x,z:pz,y:BED_Y,h:-1.6-BED_Y,kind:'wall',static:true}));}
  if(BR.style==='arch'){const sp=[RZ0,...piers,RZ1];
    for(let k=0;k<sp.length-1;k++){if(k===0||k===sp.length-2)continue;const za=sp[k],zb=sp[k+1],st=LB('stat',x,(za+zb)/2),H=11;
      const P=(s,t)=>[x+s*(BRW+0.4),-0.3+H*Math.sin(Math.PI*t),lerp(za,zb,t)];
      for(const s of [-1,1]){const n=lod?7:14;for(let q=0;q<n;q++)sbeam(st,P(s,q/n),P(s,(q+1)/n),0.85,steel);
        if(!lod)for(let q=1;q<10;q++){const p=P(s,q/10);sbeam(st,[p[0],0.2,p[2]],p,0.16,steel);}}
      for(const t of [0.3,0.5,0.7]){const a=P(-1,t),b=P(1,t);sbeam(st,a,b,0.5,steel);}
    }}
  if(BR.style==='truss'){const n=16,zA=RZ0-3,zB=RZ1+3,H=7.4;   // 붉은 철골 트러스
    const P=(s,k,top)=>[x+s*(BRW+0.28),top?H:-0.45,lerp(zA,zB,k/n)];const st=LB('stat',x,(RZ0+RZ1)/2);
    for(const s of [-1,1]){
      for(let k=0;k<n;k++){
        if(k>0&&k<n-1)sbeam(st,P(s,k,1),P(s,k+1,1),0.55,steel);
        sbeam(st,P(s,k,0),P(s,k+1,0),0.5,steel);
        if(k===0)sbeam(st,P(s,0,0),P(s,1,1),0.55,steel);else if(k===n-1)sbeam(st,P(s,n-1,1),P(s,n,0),0.55,steel);
        else if(!lod)sbeam(st,k<n/2?P(s,k,1):P(s,k,0),k<n/2?P(s,k+1,0):P(s,k+1,1),0.3,steel);}
      for(let k=1;k<n;k++)if(!lod||k%2===0)sbeam(st,P(s,k,0),P(s,k,1),0.3,steel);}
    for(let k=1;k<n;k++){const a=P(-1,k,1),b=P(1,k,1);sbeam(st,a,b,0.32,steel);if(k%2&&k<n-1&&!lod)sbeam(st,a,P(1,k+1,1),0.18,steel);}
  }
  if(BR.style==='cable'){const zm=(RZ0+RZ1)/2,st=LB('stat',x,zm),wc=C('#e4e0d8'),cc=C('#cfd3d6');
    for(const sx of [-1,1])for(const sz of [-1,1])sbeam(st,[x+sx*(BRW+1.4),-1.6,zm+sz*3.6],[x+sx*1.3,66,zm+sz*1.1],1.7,wc);
    for(const y of [38,58])for(const sz of [-1,1])sbeam(st,[x-(BRW+1.4)*(1-(y+1.6)/67.6)-1.3*(y+1.6)/67.6,y,zm+sz*(3.6-2.5*(y+1.6)/67.6)],[x+(BRW+1.4)*(1-(y+1.6)/67.6)+1.3*(y+1.6)/67.6,y,zm+sz*(3.6-2.5*(y+1.6)/67.6)],1.1,wc);
    if(!lod)for(const sx of [-1,1])for(const dz of [-1,1])for(let k=1;k<=11;k++)sbeam(LB('stat',x,zm+dz*40),[x+sx*(BRW+0.1),0.3,zm+dz*(9+k*3.6)],[x+sx*1.6,44+k*1.7,zm+dz*1.2],0.14,cc);
    LB('glow',x,zm).geom(new THREE.SphereGeometry(0.7,6,4),M4(x,67.5,zm),new THREE.Color(4,0.8,0.6));}
  if(BR.style==='fountain'&&!lod)buildFountain(x);
  if(lod)CUR.statTo=null;
}
function buildFountain(x){
  const pos=[],uv=[],ph=[];const q=(a,b,c,d,p)=>{pos.push(...a,...b,...c,...a,...c,...d);uv.push(0,0,1,0,1,1,0,0,1,1,0,1);for(let i=0;i<6;i++)ph.push(p);};
  for(const s of [-1,1])for(let z=RZ0+3;z<RZ1-3;z+=2.4){const p=Math.random();
    const P=t=>[x+s*(BRW+0.35+15*t),-0.55+7.5*t-9.95*t*t,z];
    for(let k=0;k<10;k++){const t0=k/10,t1=(k+1)/10,a=P(t0),b=P(t1),w0=0.12+t0*0.45,w1=0.12+t1*0.45;
      q([a[0],a[1]-w0,a[2]],[b[0],b[1]-w1,b[2]],[b[0],b[1]+w1,b[2]],[a[0],a[1]+w0,a[2]],p);
      q([a[0],a[1],a[2]-w0],[b[0],b[1],b[2]-w1],[b[0],b[1],b[2]+w1],[a[0],a[1],a[2]+w0],p);
      const n=uv.length;for(let i=0;i<12;i++){uv[n-24+i*2]=lerp(t0,t1,uv[n-24+i*2]);}}
  }
  addFountain(pos,uv,ph);
}
const XD=10,XGD=1.8,XL=3.5,XSI=0.6,XSO=1.3,XMED=0.4,XBAR=0.5,XHW=XMED+XSI+3*XL+XSO+XBAR,XEND=XW-40,XGW=9.3;
const XRHW=3.4,XRR=12,XRF=15,XRLB=150,XRLS=40,XRLD=60,XRLE=50,XRGAP=3;
const XC={fascia:C('#cbc5b8'),under:C('#6c6862'),girder:C('#a7a196'),bar:C('#cfc9bc'),barTop:C('#e4ded1'),rail:C('#8f979e'),glare:C('#2d4a3c'),pier:C('#bcb6aa'),cap:C('#aca69a'),
  white:C('#ece9e0'),yellow:C('#f0b31a'),pole:C('#5e656c'),lamp:new THREE.Color(6,5,3.4),lodTop:C('#44454a'),gore:C('#d9d5cb'),atten:C('#f2c21a'),
  tunWall:C('#a9a59c'),tunTile:C('#dcd7c9'),tunCeil:C('#34332f'),portal:C('#c2bcaf'),portalD:C('#6b675f'),tunLamp:new THREE.Color(6.4,5.3,3.4),fan:C('#3a3d42'),exitG:new THREE.Color(0.5,3.4,1.4),
  gantry:C('#7c858c'),signBack:C('#59626a'),noise:C('#3d6b55')};
const XROADS=(()=>{const out=[];
  for(const [id,name,bank,vs,us,va,row,vrail,dst] of [[0,'강변북로',RB0,1,-1,0,RJ0,OE-RB0,['일산','구리']],[1,'올림픽대로',RB1,-1,1,RB1-RZ1,RJ1+1,RB1-RZ1-0.35,['김포','하남']]]){
    const vc=va+XRR,ve=vc+XRHW+XRGAP,vm=ve+XHW,vf=vm+XHW,vcf=vf+XRGAP+XRHW;
    out.push({id,name,bank,vs,us,va,row,vrail,vc,ve,vm,vf,vcf,zc:bank+vs*vm,near:-vs,dst,gaps:{'-1':[],'1':[]},exits:{'-1':[],'1':[]},ons:[],bankGaps:[]});}
  return out;})();
function xrTurtle(u,v,t,segs,step){const P=[[u,v,t,0]];let s=0;
  for(const g of segs){
    if(g[0]==='L'){const n=Math.max(1,Math.ceil(g[1]/(g[1]>30?step*2:step))),d=g[1]/n;for(let q=1;q<=n;q++){u+=Math.cos(t)*d;v+=Math.sin(t)*d;s+=d;P.push([u,v,t,s]);}}
    else{const R=g[1],A=g[2],sg=Math.sign(A),n=Math.max(2,Math.ceil(Math.abs(A)/0.08),Math.ceil(Math.abs(A)*R/(step*2))),cu=u-Math.sin(t)*R*sg,cv=v+Math.cos(t)*R*sg,t0=t;
      for(let q=1;q<=n;q++){const tt=t0+A*q/n;u=cu+Math.sin(tt)*R*sg;v=cv-Math.cos(tt)*R*sg;s+=Math.abs(A)*R/n;P.push([u,v,tt,s]);}t=t0+A;}}
  return P;}
const XRAMPS=(()=>{const out=[],SA=2*Math.atan(XRGAP/XRLS),SR=XRLS/(2*Math.sin(SA));
  const sites=[11,23,35,47,59,83,95,107,119,131].map(i=>[i,0]).concat([17,29,41,53,89,101,113,125].map(i=>[i,1]));
  for(const R of XROADS){
    for(const [i0,far] of sites){
      const segs=far?[['L',R.vcf-XRF],['A',XRF,Math.PI/2]]:(R.va>0?[['L',R.va]]:[]).concat([['A',XRR,-Math.PI/2]]);
      const nFlat=segs.length;segs.push(['L',XRLB],['A',SR,SA],['A',SR,-SA],['L',XRLD],['L',XRLE]);
      const cum=[0];for(const g of segs)cum.push(cum[cum.length-1]+(g[0]==='L'?g[1]:Math.abs(g[2])*g[1]));
      const sW0=cum[nFlat-1],sR0=cum[nFlat],sG=cum[nFlat+3],sA=cum[nFlat+4];
      const P=xrTurtle(3,0,Math.PI/2,segs,2),n=P.length;
      for(const mir of [1,-1]){const i=far&&mir<0?i0+R.us:i0,X=rc(i);let gx0=1e9,gx1=-1e9;   // 먼 쪽 진출로는 옆 교차점 (진입로와 엇갈리지 않게)
        const r={id:out.length,R,i,X,far:!!far,on:mir>0,n,sd:far?R.vs:R.near,sR0,sG,sA,sB0:0,
          x:new Float32Array(n),z:new Float32Array(n),tx:new Float32Array(n),tz:new Float32Array(n),nx:new Float32Array(n),nz:new Float32Array(n),
          lo:new Float32Array(n),hi:new Float32Array(n),h:new Float32Array(n),s:new Float32Array(n),x0:1e9,x1:-1e9,z0:1e9,z1:-1e9};
        let sb=-1;
        for(let q=0;q<n;q++){const [u,v,t,s]=P[q];
          r.x[q]=X+R.us*mir*u;r.z[q]=R.bank+R.vs*v;r.tx[q]=R.us*mir*Math.cos(t);r.tz[q]=R.vs*Math.sin(t);r.nx[q]=-R.us*mir*Math.sin(t);r.nz[q]=R.vs*Math.cos(t);
          const w=clamp((s-sW0)/Math.max(1e-6,sR0-sW0),0,1);let lo=lerp(-3.25,-XRHW,w);const hi=lerp(3.0,XRHW,w);if(s>sA)lo=lerp(-XRHW,XRHW,clamp((s-sA)/XRLE,0,1));
          r.lo[q]=lo;r.hi[q]=hi;r.s[q]=s;r.h[q]=s<=sR0?0:s>=sR0+XRLB?XD:XD*(1-Math.cos(Math.PI*(s-sR0)/XRLB))/2;
          if(sb<0&&v>=R.vrail)sb=s;
          for(const l of [lo,hi]){const ex=r.x[q]+r.nx[q]*l,ez=r.z[q]+r.nz[q]*l;r.x0=Math.min(r.x0,ex);r.x1=Math.max(r.x1,ex);r.z0=Math.min(r.z0,ez);r.z1=Math.max(r.z1,ez);
            if(Math.abs(v-R.vrail)<1.5){gx0=Math.min(gx0,ex);gx1=Math.max(gx1,ex);}}}
        r.sB0=sb;
        let a=1e9,b=-1e9,xg=0;for(let q=0;q<n;q++){if(r.s[q]>=sG-0.01)for(const l of [r.lo[q],r.hi[q]]){const ex=r.x[q]+r.nx[q]*l;a=Math.min(a,ex);b=Math.max(b,ex);}if(Math.abs(r.s[q]-sG)<1.01)xg=r.x[q];}
        R.gaps[r.sd].push([a-0.1,b+0.1]);
        if(r.on)R.ons.push(r.id);else R.exits[r.sd].push({id:r.id,xG:xg,xT:r.x[n-1]});
        R.bankGaps.push([gx0-0.3,gx1+0.3]);out.push(r);}}
    R.bankGaps.sort((p,q)=>p[0]-q[0]);for(let k=R.bankGaps.length-1;k>0;k--){const a=R.bankGaps[k-1],b=R.bankGaps[k];if(b[0]<=a[1]+0.5){a[1]=Math.max(a[1],b[1]);R.bankGaps.splice(k,1);}}
    for(const k in R.exits)R.exits[k].sort((p,q)=>p.xT-q.xT);}
  return out;})();
function xBankGaps(id){return XRAMPS.length?XROADS[id].bankGaps:[];}
const XRIDX=(()=>{const M=new Map();
  for(const r of XRAMPS)for(let k=0;k<r.n-1;k++){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(const q of [k,k+1])for(const l of [r.lo[q],r.hi[q]]){const x=r.x[q]+r.nx[q]*l,z=r.z[q]+r.nz[q]*l;if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}
    for(let ix=Math.floor((x0-0.7)/6);ix<=Math.floor((x1+0.7)/6);ix++)for(let iz=Math.floor((z0-0.7)/6);iz<=Math.floor((z1+0.7)/6);iz++){const key=ix*100000+iz;let a=M.get(key);if(!a){a=[];M.set(key,a);}a.push(r.id,k);}}
  return M;})();
const TUN=(()=>{const H=hillGroup(62,81);if(!H)return null;const x=rc(63),hw=6.4,ceil=6.8,need=8.4,hAt=(px,pz)=>SIDE_H+hillH(px,pz,H);
  const port=sg=>{let d=2;while(d<H.R&&Math.min(hAt(x-hw-0.6,H.z+sg*d),hAt(x,H.z+sg*d),hAt(x+hw+0.6,H.z+sg*d))>=need)d+=0.5;return H.z+sg*Math.floor(d-1);};
  return {H,x,hw,ceil,zp1:port(-1),zp2:port(1),z0:H.z0,z1:H.z1,x0:x-hw-0.7,x1:x+hw+0.7,name:'남산1호터널'};})();
function xDeck(x,z){for(const R of XROADS){const dz=z-R.zc;if(dz<-XHW||dz>XHW)continue;const ax=x<0?-x:x;if(ax<=XEND)return R;const dx=ax-XEND;if(dx*dx+dz*dz<=XHW*XHW)return R;}return null;}
const _xr={r:-1,k:0,t:0,l:0,h:0};
function xRampAt(x,z){const a=XRIDX.get(Math.floor(x/6)*100000+Math.floor(z/6));if(!a)return null;let best=null,bt=9;
  for(let q=0;q<a.length;q+=2){const r=XRAMPS[a[q]],k=a[q+1];
    const x0=r.x[k],z0=r.z[k],ex=r.x[k+1]-x0,ez=r.z[k+1]-z0,L2=ex*ex+ez*ez;if(L2<1e-8)continue;
    const t=((x-x0)*ex+(z-z0)*ez)/L2;if(t<-0.35||t>1.35)continue;const tc=t<0?0:t>1?1:t;
    const nx=r.nx[k]+(r.nx[k+1]-r.nx[k])*tc,nz=r.nz[k]+(r.nz[k+1]-r.nz[k])*tc,l=(x-x0-ex*tc)*nx+(z-z0-ez*tc)*nz;
    const lo=r.lo[k]+(r.lo[k+1]-r.lo[k])*tc,hi=r.hi[k]+(r.hi[k+1]-r.hi[k])*tc;if(l<lo-0.02||l>hi+0.02)continue;
    const dev=t<0?-t:t>1?t-1:0;if(dev<bt){bt=dev;best=_xr;_xr.r=r.id;_xr.k=k;_xr.t=tc;_xr.l=l;_xr.h=r.h[k]+(r.h[k+1]-r.h[k])*tc;if(dev===0)break;}}
  return best;}
const XZ0=RB0-8,XZ1=RB1+8;
function xwayName(x,z,y){if(y===undefined)return null;
  if(z>=XZ0&&z<=XZ1){const R=xDeck(x,z);if(R&&y>XD-2)return R.name;const M=xRampAt(x,z);if(M&&M.h>0.5&&y>M.h-1.5){const r=XRAMPS[M.r];return r.R.name+(r.on?' 진입로':' 진출로');}return null;}
  if(TUN&&Math.abs(x-TUN.x)<TUN.hw&&z>TUN.zp1&&z<TUN.zp2&&y<TUN.ceil)return TUN.name;
  return null;}
function xq(mb,a,b,c,d,col,up,uv){   // 네 점 면 a→b→c→d. up: 바라는 법선 쪽 (반대면 뒤집는다). uv: 땅 좌표 무늬
  let nx=(c[1]-a[1])*(d[2]-b[2])-(c[2]-a[2])*(d[1]-b[1]),ny=(c[2]-a[2])*(d[0]-b[0])-(c[0]-a[0])*(d[2]-b[2]),nz=(c[0]-a[0])*(d[1]-b[1])-(c[1]-a[1])*(d[0]-b[0]);
  if(up&&nx*up[0]+ny*up[1]+nz*up[2]<0){const t=b;b=d;d=t;nx=-nx;ny=-ny;nz=-nz;}
  const L=Math.hypot(nx,ny,nz)||1;nx/=L;ny/=L;nz/=L;
  mb.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2]);
  for(let i=0;i<6;i++){mb.n.push(nx,ny,nz);mb.c.push(col.r,col.g,col.b);}
  if(mb.e)for(let i=0;i<6;i++)mb.e.push(mb.ev);
  if(uv){const s=1/12;mb.u.push(a[0]*s,-a[2]*s,b[0]*s,-b[2]*s,c[0]*s,-c[2]*s,a[0]*s,-a[2]*s,c[0]*s,-c[2]*s,d[0]*s,-d[2]*s);}
  else mb.u.push(0,0,0,0,0,0,0,0,0,0,0,0);}
function xcyl(mb,x,z,y0,y1,r,n,col){for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
  xq(mb,[x+c0*r,y0,z+s0*r],[x+c1*r,y0,z+s1*r],[x+c1*r,y1,z+s1*r],[x+c0*r,y1,z+s0*r],col,[c0+c1,0,s0+s1]);}}
const xPhase=(xa,P,off)=>rc(0)+off+Math.ceil((xa-rc(0)-off)/P)*P;
function xwayRow(Cq){return XROADS.some(R=>R.zc>Cq.Z0&&R.zc<=Cq.Z1);}
function xwayGen(Cq,lod){
  for(const R of XROADS){if(!(R.zc>Cq.Z0&&R.zc<=Cq.Z1))continue;
    const xa=Math.max(Cq.X0,-XEND),xb=Math.min(Cq.X1,XEND);
    if(xb>xa){if(lod)xDeckLod(R,xa,xb);else xDeckGen(R,xa,xb);}
    for(const e of [-1,1]){const xe=e*XEND;if(xe>=Cq.X0&&xe<Cq.X1)xEndGen(R,e,lod);}
    for(const r of XRAMPS)if(r.R===R&&r.x1>=Cq.X0&&r.x0<Cq.X1)xRampGen(r,Cq.X0,Cq.X1,lod);}}
function xDeckLod(R,xa,xb){const mb=LB('lod',(xa+xb)/2,R.zc),zc=R.zc,D=XD;
  xq(mb,[xa,D,zc-XHW],[xb,D,zc-XHW],[xb,D,zc+XHW],[xa,D,zc+XHW],XC.lodTop,[0,1,0]);
  for(const sd of [-1,1]){const ze=zc+sd*XHW,zg=zc+sd*XGW;xq(mb,[xa,D-0.7,ze],[xb,D-0.7,ze],[xb,D+1,ze],[xa,D+1,ze],XC.fascia,[0,0,sd]);
    xq(mb,[xa,D-XGD,zg],[xb,D-XGD,zg],[xb,D-0.7,zg],[xa,D-0.7,zg],XC.girder,[0,0,sd]);xq(mb,[xa,D-0.7,ze],[xb,D-0.7,ze],[xb,D-0.7,zg],[xa,D-0.7,zg],XC.under,[0,-1,0]);}
  xq(mb,[xa,D-XGD,zc-XGW],[xb,D-XGD,zc-XGW],[xb,D-XGD,zc+XGW],[xa,D-XGD,zc+XGW],XC.under,[0,-1,0]);
  for(let x=xPhase(xa,70,17.5);x<xb;x+=70)if(Math.abs(x)<XEND-3)farBox(mb,x,zc,2.2,15,WATER_Y,D-XGD,XC.pier,false);}
function xDeckGen(R,xa,xb){
  const zc=R.zc,D=XD,cx=(xa+xb)/2,L=xb-xa,top=LB('xroad',cx,zc),st=LB('stat',cx,zc),gl=LB('glow',cx,zc),Y=D+0.014;
  top.face(xa,D,zc+XHW,1,0,0,0,0,-1,L,2*XHW,WHITE,1/12,1/12,xa/12,-(zc+XHW)/12);
  xq(st,[xa,D-XGD,zc-XGW],[xb,D-XGD,zc-XGW],[xb,D-XGD,zc+XGW],[xa,D-XGD,zc+XGW],XC.under,[0,-1,0]);
  const fl=(x0,x1,za,zb,col)=>{if(x1-x0>0.01)st.flat(x0,Math.min(za,zb),x1,Math.max(za,zb),Y,col);};
  const dash=(x0,x1,z,w,P,Lq,col)=>{for(let x=Math.floor(x0/P)*P;x<x1;x+=P)fl(Math.max(x,x0),Math.min(x+Lq,x1),z-w/2,z+w/2,col);};
  for(const sd of [-1,1]){const ze=zc+sd*XHW,zg=zc+sd*XGW;
    xq(st,[xa,D-0.7,ze],[xb,D-0.7,ze],[xb,D-0.7,zg],[xa,D-0.7,zg],XC.under,[0,-1,0]);
    xq(st,[xa,D-XGD,zg],[xb,D-XGD,zg],[xb,D-0.7,zg],[xa,D-0.7,zg],XC.girder,[0,0,sd]);
    const runs=runPieces(xa,xb,R.gaps[sd]);
    const noise=sd===R.near&&hash2(Math.floor(xa/210),R.id,77)<0.45;   // 방음벽 (강변 아파트 쪽, 군데군데)
    for(const [a,b] of runs){const l=b-a,c=(a+b)/2,zb=ze-sd*XBAR/2;
      xq(st,[a,D-0.7,ze],[b,D-0.7,ze],[b,D,ze],[a,D,ze],XC.fascia,[0,0,sd]);
      st.box(c,D+0.5,zb,l,1.0,XBAR,XC.bar,{top:XC.barTop});
      if(noise){const gs=LB('glass',c,zb);gs.face(a,D+1.0,zb,1,0,0,0,1,0,l,3.3,WHITE);
        for(let x=Math.ceil(a/4)*4;x<b;x+=4)st.box(x,D+2.7,zb,0.16,3.4,0.16,XC.noise);st.box(c,D+4.36,zb,l,0.14,0.22,XC.noise);st.box(c,D+1.05,zb,l,0.1,0.2,XC.noise);}
      else{st.box(c,D+1.16,zb+sd*0.08,l,0.08,0.1,XC.rail);for(let x=Math.ceil(a/8)*8;x<b;x+=8)st.box(x,D+1.06,zb+sd*0.08,0.08,0.14,0.08,XC.rail);}
      addStatic(new Body({shape:'box',hw:l/2,hl:XBAR/2+0.05,x:c,z:zb,y:D,h:noise?4.4:1.2,kind:'rail',static:true}));
      fl(a,b,zc+sd*11.53,zc+sd*11.68,XC.white);}
    // 램프가 붙는 곳: 가장자리 선 대신 굵은 점선
    for(const g of R.gaps[sd]){const a=Math.max(g[0],xa),b=Math.min(g[1],xb);if(b>a)dash(a,b,zc+sd*11.6,0.32,8,4,XC.white);}
    fl(xa,xb,zc+sd*0.72,zc+sd*0.87,XC.yellow);
    for(const k of [1,2])dash(xa,xb,zc+sd*(XMED+XSI+XL*k),0.15,15,6,XC.white);}
  // 중앙분리대 + 눈부심 방지판
  st.box(cx,D+0.45,zc,L,0.9,0.8,XC.bar,{top:XC.barTop});st.box(cx,D+1.2,zc,L,0.6,0.07,XC.glare);
  addStatic(new Body({shape:'box',hw:L/2,hl:0.42,x:cx,z:zc,y:D,h:1.5,kind:'rail',static:true}));
  // 상판 (총알 · 카메라용 두께)
  addStatic(new Body({shape:'box',hw:L/2,hl:XHW,x:cx,z:zc,y:D-1.6,h:1.55,kind:'xdeck',static:true}));
  // 가로등 (중앙분리대 위, 양쪽 팔)
  for(let x=xPhase(xa,35,0);x<xb;x+=35){if(Math.abs(x)>XEND-2)continue;xcyl(st,x,zc,D+0.9,D+10.6,0.13,6,XC.pole);
    for(const sd of [-1,1]){sbeam(st,[x,D+10.2,zc],[x,D+10.75,zc+sd*3.9],0.13,XC.pole);st.box(x,D+10.7,zc+sd*4.2,0.42,0.22,1.1,XC.pole);gl.box(x,D+10.58,zc+sd*4.2,0.32,0.04,0.9,XC.lamp);}}
  // 교각: 기둥 두 개 + 머리 보
  for(let x=xPhase(xa,35,17.5);x<xb;x+=35){if(Math.abs(x)>XEND-3)continue;
    for(const dz of [-6,6]){xcyl(st,x,zc+dz,WATER_Y-1.5,D-XGD-1.3,1.1,10,XC.pier);addStatic(new Body({shape:'circle',r:1.15,x,z:zc+dz,y:BED_Y,h:D-XGD-BED_Y-0.1,kind:'wall',static:true}));}
    st.box(x,D-XGD-0.65,zc,2.4,1.3,19.8,XC.cap,{bottom:true});}
  xSignsGen(R,xa,xb);}
function xEndGen(R,e,lod){const zc=R.zc,D=XD,cx=e*XEND,N=lod?6:16,top=lod?LB('lod',cx,zc):LB('xroad',cx,zc),st=lod?top:LB('stat',cx,zc);
  const P=(q,r)=>{const a=-Math.PI/2+Math.PI*q/N;return [cx+e*Math.cos(a)*r,zc+Math.sin(a)*r];};
  for(let q=0;q<N;q++){const a=P(q,XHW),b=P(q+1,XHW),o=[(a[0]+b[0])/2-cx,0,(a[1]+b[1])/2-zc];
    xq(top,[cx,D,zc],[a[0],D,a[1]],[b[0],D,b[1]],[cx,D,zc],lod?XC.lodTop:WHITE,[0,1,0],!lod);
    xq(st,[a[0],D-0.7,a[1]],[b[0],D-0.7,b[1]],[b[0],D+(lod?1:0),b[1]],[a[0],D+(lod?1:0),a[1]],XC.fascia,o);
    if(lod)continue;
    xq(st,[cx,D-0.7,zc],[a[0],D-0.7,a[1]],[b[0],D-0.7,b[1]],[cx,D-0.7,zc],XC.under,[0,-1,0]);
    const ia=P(q,XHW-XBAR),ib=P(q+1,XHW-XBAR);
    xq(st,[ia[0],D,ia[1]],[ib[0],D,ib[1]],[ib[0],D+1,ib[1]],[ia[0],D+1,ia[1]],XC.bar,[-o[0],0,-o[2]]);
    xq(st,[ia[0],D+1,ia[1]],[ib[0],D+1,ib[1]],[b[0],D+1,b[1]],[a[0],D+1,a[1]],XC.barTop,[0,1,0]);
    xq(st,[a[0],D,a[1]],[b[0],D,b[1]],[b[0],D+1,b[1]],[a[0],D+1,a[1]],XC.bar,o);
    const mx=(ia[0]+ib[0])/2,mz=(ia[1]+ib[1])/2;addStatic(new Body({shape:'box',hw:0.3,hl:Math.hypot(ib[0]-ia[0],ib[1]-ia[1])/2+0.2,x:mx,z:mz,a:Math.atan2(ib[0]-ia[0],ib[1]-ia[1]),y:D,h:1.2,kind:'rail',static:true}));}
  if(lod)return;
  xcyl(st,cx+e*6,zc,WATER_Y-1.5,D-0.7,1.5,12,XC.pier);addStatic(new Body({shape:'circle',r:1.55,x:cx+e*6,z:zc,y:BED_Y,h:D-0.8-BED_Y,kind:'wall',static:true}));
  st.box(cx+e*0.4,D+0.5,zc,0.8,1.0,1.0,XC.atten,{top:XC.atten});}
function xRampGen(r,X0,X1,lod){
  const R=r.R,n=r.n,top=lod?LB('lod',r.X,R.zc):LB('xroad',r.X,R.zc),st=lod?top:LB('stat',r.X,R.zc),gl=lod?null:LB('glow',r.X,R.zc);
  const E=(q,l,y)=>[r.x[q]+r.nx[q]*l,y,r.z[q]+r.nz[q]*l],step=lod?3:1;
  for(let k=0;k<n-1;k+=step){const k1=Math.min(n-1,k+step),xm=(r.x[k]+r.x[k1])/2;if(xm<X0||xm>=X1)continue;
    const h0=r.h[k],h1=r.h[k1],s0=r.s[k],lo0=r.lo[k],lo1=r.lo[k1],hi0=r.hi[k],hi1=r.hi[k1],N0=[r.nx[k],0,r.nz[k]],Nm=[-r.nx[k],0,-r.nz[k]];
    xq(top,E(k,lo0,h0),E(k1,lo1,h1),E(k1,hi1,h1),E(k,hi0,h0),lod?XC.lodTop:WHITE,[0,1,0],!lod);
    const wet=!isLand(r.x[k],r.z[k]),up=h0>0.25||h1>0.25||wet;
    if(up){const b0=h0-0.8,b1=h1-0.8;
      xq(st,E(k,lo0,b0),E(k1,lo1,b1),E(k1,lo1,h1),E(k,lo0,h0),XC.fascia,Nm);
      if(s0<r.sG)xq(st,E(k,hi0,b0),E(k1,hi1,b1),E(k1,hi1,h1),E(k,hi0,h0),XC.fascia,N0);
      if(!lod&&(h0>1.2||h1>1.2))xq(st,E(k,lo0,b0),E(k1,lo1,b1),E(k1,hi1,b1),E(k,hi0,b0),XC.under,[0,-1,0]);}
    if(lod)continue;
    // 방호벽 (바깥 · 안쪽)
    const bar=(oa,ob,ia,ib,N)=>{const H=1.0,Ni=[-N[0],0,-N[2]];
      xq(st,E(k,ia,h0),E(k1,ib,h1),E(k1,ib,h1+H),E(k,ia,h0+H),XC.bar,Ni);
      xq(st,E(k,oa,h0+H),E(k1,ob,h1+H),E(k1,ib,h1+H),E(k,ia,h0+H),XC.barTop,[0,1,0]);
      xq(st,E(k,oa,h0-(up?0:0.2)),E(k1,ob,h1-(up?0:0.2)),E(k1,ob,h1+H),E(k,oa,h0+H),XC.bar,N);};
    if(s0>=r.sB0)bar(lo0,lo1,lo0+0.4,lo1+0.4,Nm);
    if(s0>=r.sB0&&s0<r.sG)bar(hi0,hi1,hi0-0.4,hi1-0.4,N0);
    // 차선: 가장자리 흰 선, 들머리의 가운데 노란 선
    const line=(la,lb,w,col)=>xq(st,E(k,la-w,h0+0.014),E(k1,lb-w,h1+0.014),E(k1,lb+w,h1+0.014),E(k,la+w,h0+0.014),col,[0,1,0]);
    if(s0>=r.sB0-4)line(lo0+0.95,lo1+0.95,0.075,XC.white);
    if(s0<r.sG&&s0>=r.sB0-4)line(hi0-0.95,hi1-0.95,0.075,XC.white);
    if(s0<r.sB0&&r.on){line(hi0-0.12,hi1-0.12,0.06,XC.yellow);line(hi0-0.36,hi1-0.36,0.06,XC.yellow);}
    // 갈림목 앞 빗금 (본선과 램프 사이 삼각지대는 비어 있으니 램프 쪽만)
    if(k%2===0&&s0>=r.sB0){const k2=Math.min(n-1,k+2);
      for(const side of [-1,1]){if(side>0&&s0>=r.sG)continue;
        const la=side<0?r.lo[k]+0.2:r.hi[k]-0.2,lb=side<0?r.lo[k2]+0.2:r.hi[k2]-0.2;
        const ax=r.x[k]+r.nx[k]*la,az=r.z[k]+r.nz[k]*la,bx=r.x[k2]+r.nx[k2]*lb,bz=r.z[k2]+r.nz[k2]*lb,Lb=Math.hypot(bx-ax,bz-az);if(Lb<0.05)continue;
        const hmn=Math.min(r.h[k],r.h[k2]),hmx=Math.max(r.h[k],r.h[k2]),y0=(!wet&&hmx<2)?0:hmn;
        addStatic(new Body({shape:'box',hw:0.22,hl:Lb/2+0.12,x:(ax+bx)/2,z:(az+bz)/2,a:Math.atan2(bx-ax,bz-az),y:y0,h:hmx-y0+1.15,kind:'rail',static:true}));}}
    // 기둥 (18m 마다, 높은 곳 · 다리 상판 위는 빼고)
    if(Math.floor(r.s[k]/18)!==Math.floor(r.s[k1]/18)&&h0>2.2){const c=(lo0+hi0)/2,px=r.x[k]+r.nx[k]*c,pz=r.z[k]+r.nz[k]*c,bi=Math.round((px-rc(0))/PITCH);
      if(!(BRIDGE_SET.has(bi)&&Math.abs(px-rc(bi))<BRW+2.5)&&!xDeck(px,pz)){const y0=isLand(px,pz)?0:WATER_Y-1.5;xcyl(st,px,pz,y0,h0-0.8,0.75,8,XC.pier);
        addStatic(new Body({shape:'circle',r:0.8,x:px,z:pz,y:y0<0?BED_Y:0,h:h0-0.85-(y0<0?BED_Y:0),kind:'wall',static:true}));}}
    // 가로등 (바깥 방호벽 위, 36m 마다)
    if(Math.floor(r.s[k]/36)!==Math.floor(r.s[k1]/36)&&s0>=r.sB0+6){const p=E(k,lo0+0.2,h0+1.0),q=E(k,lo0+2.6,h0+8.4);
      xcyl(st,p[0],p[2],h0+1,h0+8.5,0.11,6,XC.pole);sbeam(st,[p[0],h0+8.3,p[2]],q,0.11,XC.pole);const hd=E(k,lo0+2.9,h0+8.35);st.box(hd[0],hd[1],hd[2],0.8,0.2,0.8,XC.pole);gl.box(hd[0],hd[1]-0.12,hd[2],0.6,0.04,0.6,XC.lamp);}
  }}
const XSIGNS=(()=>{const list=[],idx=new Map(),slot=(t1,t2,ar)=>{const k=t1+'|'+t2+'|'+ar;if(!idx.has(k)){idx.set(k,list.length);list.push([t1,t2,ar]);}return idx.get(k);};
  const place=[],tun=slot('남산1호터널','NAMSAN TUNNEL 1','tun');
  for(const R of XROADS)for(const sd of [-1,1]){const dst=R.dst[sd>0?1:0],main=slot(R.name,dst+' 방면','up');
    for(const ex of R.exits[sd]){const r=XRAMPS[ex.id],nm=districtAt(r.X,R.bank-R.vs*45)||'시내';place.push({R,sd,x:ex.xT-sd*260,main,exit:slot(nm,'출구 EXIT','exit')});}}
  return {list,place,tun};})();
const XSG_W=5.4,XSG_H=1.35;
function xSignUV(k){return [(k%2)*0.5,1-(Math.floor(k/2)+1)/16,0.5,1/16];}
function xSignBoard(sg,st,cx,y,cz,fx,fz,k){const [u0,v0,us,vs]=xSignUV(k),w=XSG_W,h=XSG_H,rx=-fz,rz=fx,ox=cx-fx*0.16,oz=cz-fz*0.16;
  const a=[ox-rx*w/2,y-h/2,oz-rz*w/2],b=[ox+rx*w/2,y-h/2,oz+rz*w/2],c=[ox+rx*w/2,y+h/2,oz+rz*w/2],d=[ox-rx*w/2,y+h/2,oz-rz*w/2];
  sg.p.push(...a,...b,...c,...a,...c,...d);for(let i=0;i<6;i++){sg.n.push(-fx,0,-fz);sg.c.push(1,1,1);}if(sg.e)for(let i=0;i<6;i++)sg.e.push(sg.ev);
  sg.u.push(u0,v0,u0+us,v0,u0+us,v0+vs,u0,v0,u0+us,v0+vs,u0,v0+vs);
  const ax=Math.abs(fx)>0.5;st.box(cx,y,cz,ax?0.24:w+0.12,h+0.12,ax?w+0.12:0.24,XC.signBack);}
function xSignsGen(R,xa,xb){
  const sg=LB('xsign',(xa+xb)/2,R.zc),st=LB('stat',(xa+xb)/2,R.zc),D=XD;
  for(const P of XSIGNS.place){if(P.R!==R||P.x<xa||P.x>=xb||Math.abs(P.x)>XEND-30)continue;const sd=P.sd,x=P.x;
    const zIn=R.zc+sd*0.22,zOut=R.zc+sd*(XHW-0.25),zm=(zIn+zOut)/2,wd=Math.abs(zOut-zIn);
    xcyl(st,x,zIn,D+0.9,D+7.7,0.2,8,XC.gantry);xcyl(st,x,zOut,D+1.0,D+7.7,0.24,8,XC.gantry);
    st.box(x,D+7.35,zm,0.22,0.22,wd,XC.gantry);st.box(x,D+5.55,zm,0.18,0.18,wd,XC.gantry);
    xSignBoard(sg,st,x,D+6.45,R.zc+sd*4.2,sd,0,P.main);xSignBoard(sg,st,x,D+6.45,R.zc+sd*9.9,sd,0,P.exit);}}
function genHillTunnel(H){
  const T=TUN,st=LB('stat',H.x,H.z),gl=LB('glow',H.x,H.z),N=44,S=H.hw*2,ex0=T.x-T.hw-0.6,ex1=T.x+T.hw+0.6;
  const Hh=(x,z)=>SIDE_H+hillH(x,z,H)+0.02;
  const uniq=a=>{a.sort((p,q)=>p-q);const o=[];for(const v of a)if(!o.length||v-o[o.length-1]>0.05)o.push(v);return o;};
  const xs=[],zs=[];for(let i=0;i<=N;i++){xs.push(H.x0+S*i/N);zs.push(H.z0+S*i/N);}xs.push(ex0,ex1);zs.push(T.zp1,T.zp2);
  const X=uniq(xs),Z=uniq(zs);const base=C('#4b7a33'),topc=C('#6b8a3c');
  const colAt=(x,y,z)=>base.clone().lerp(topc,clamp((y-SIDE_H)/H.H,0,1)).offsetHSL(0,0,Math.sin(x*0.3)*Math.cos(z*0.27)*0.025);
  const nrm=(x,z)=>{const dx=Hh(x+0.5,z)-Hh(x-0.5,z),dz=Hh(x,z+0.5)-Hh(x,z-0.5),l=Math.hypot(dx,1,dz);return [-dx/l,1/l,-dz/l];};
  const V=(x,z)=>{const y=Hh(x,z),c=colAt(x,y,z),n=nrm(x,z);return [x,y,z,c,n];};
  const tri=(A,B,Cc)=>{for(const P of [A,B,Cc]){st.p.push(P[0],P[1],P[2]);st.n.push(P[4][0],P[4][1],P[4][2]);st.c.push(P[3].r,P[3].g,P[3].b);st.u.push(0,0);if(st.e)st.e.push(st.ev);}};
  const cut=(xm,zm)=>xm>ex0&&xm<ex1&&(zm<T.zp1||zm>T.zp2);
  const row=Z.map(z=>X.map(x=>null));
  const get=(i,j)=>row[j][i]||(row[j][i]=V(X[i],Z[j]));
  for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){if(cut((X[i]+X[i+1])/2,(Z[j]+Z[j+1])/2))continue;
    const a=get(i,j),b=get(i,j+1),c=get(i+1,j+1),d=get(i+1,j);tri(a,b,c);tri(a,c,d);}
  // 언덕 둘레 연석 (길 자리는 비운다)
  for(const [a,b] of [[H.x0,ex0],[ex1,H.x1]]){st.face(a,0,H.z1,1,0,0,0,1,0,b-a,SIDE_H,COL.curb);st.face(b,0,H.z0,-1,0,0,0,1,0,b-a,SIDE_H,COL.curb);}
  st.face(H.x1,0,H.z1,0,0,-1,0,1,0,S,SIDE_H,COL.curb);st.face(H.x0,0,H.z0,0,0,1,0,1,0,S,SIDE_H,COL.curb);
  // 깎은 길 양옆 옹벽 (언덕 높이 + 난간)
  for(const [za,zb] of [[H.z0,T.zp1],[T.zp2,H.z1]])for(const sx of [-1,1]){const xi=T.x+sx*T.hw,xo=T.x+sx*(T.hw+0.6),zz=Z.filter(z=>z>=za-1e-6&&z<=zb+1e-6);
    for(let q=0;q<zz.length-1;q++){const z0=zz[q],z1=zz[q+1],g0=Hh(xo,z0),g1=Hh(xo,z1),t0=g0+0.9,t1=g1+0.9;
      xq(st,[xi,0,z0],[xi,0,z1],[xi,t1,z1],[xi,t0,z0],XC.tunWall,[-sx,0,0]);
      xq(st,[xi,t0,z0],[xi,t1,z1],[xo,t1,z1],[xo,t0,z0],XC.barTop,[0,1,0]);
      xq(st,[xo,g0-0.4,z0],[xo,g1-0.4,z1],[xo,t1,z1],[xo,t0,z0],XC.tunWall,[sx,0,0]);
      xq(st,[xi,0,z0],[xi,0,z1],[xi,0.9,z1],[xi,0.9,z0],XC.portalD,[-sx,0,0]);}
    for(let z=za;z<zb-0.01;z+=6){const z1=Math.min(zb,z+6),hm=Math.max(Hh(xo,z),Hh(xo,z1),Hh(xo,(z+z1)/2))+0.9;
      addStatic(new Body({shape:'box',hw:0.3,hl:(z1-z)/2,x:T.x+sx*(T.hw+0.3),z:(z+z1)/2,y:0,h:hm,kind:'wall',static:true}));}}
  // 입구 (위 벽 · 문틀 · 이름판)
  for(const [zp,sz] of [[T.zp1,-1],[T.zp2,1]]){const tp=Math.max(Hh(ex0,zp),Hh(T.x,zp),Hh(ex1,zp))+0.9,w=ex1-ex0+1.4;
    st.box(T.x,(T.ceil+tp)/2,zp-sz*0.6,w,tp-T.ceil,1.2,XC.portal,{top:XC.barTop,bottom:true});
    st.box(T.x,T.ceil+0.35,zp+sz*0.05,w-1.2,0.7,0.2,XC.portalD);
    for(const sx of [-1,1])st.box(T.x+sx*(T.hw+0.35),T.ceil/2,zp+sz*0.05,0.7,T.ceil,0.2,XC.portalD);
    xSignBoard(LB('xsign',T.x,zp),st,T.x,T.ceil+1.3,zp+sz*0.05,0,-sz,XSIGNS.tun);
    addStatic(new Body({shape:'box',hw:w/2,hl:0.6,x:T.x,z:zp-sz*0.6,y:T.ceil,h:tp-T.ceil,kind:'wall',static:true}));}
  // 터널 안: 벽 (아래 타일 · 위) · 천장 · 조명 · 환풍기 · 비상구 표시
  const L=T.zp2-T.zp1,zc=(T.zp1+T.zp2)/2;
  for(const sx of [-1,1]){const xi=T.x+sx*T.hw;
    const z0=sx<0?T.zp2:T.zp1,dz=sx<0?-1:1;   // 안쪽(길 쪽)을 보는 면
    st.face(xi,0,z0,0,0,dz,0,1,0,L,1.4,XC.tunTile);
    st.face(xi,1.4,z0,0,0,dz,0,1,0,L,T.ceil-1.4,XC.tunWall);
    st.face(xi-sx*0.01,1.4,z0,0,0,dz,0,1,0,L,0.12,XC.portalD);
    for(let z=T.zp1;z<T.zp2-0.01;z+=8){const z1=Math.min(T.zp2,z+8);addStatic(new Body({shape:'box',hw:0.3,hl:(z1-z)/2,x:T.x+sx*(T.hw+0.3),z:(z+z1)/2,y:0,h:T.ceil,kind:'wall',static:true}));}
    for(let z=T.zp1+10;z<T.zp2-6;z+=22)gl.box(xi-sx*0.03,2.2,z,0.04,0.35,0.7,XC.exitG);}
  st.face(T.x-T.hw,T.ceil,T.zp1,1,0,0,0,0,1,T.hw*2,L,XC.tunCeil);
  for(const sx of [-1,1])for(let z=T.zp1+1.5;z<T.zp2-1;z+=4.2){gl.box(T.x+sx*2.6,T.ceil-0.05,z,0.28,0.06,2.2,XC.tunLamp);st.box(T.x+sx*2.6,T.ceil-0.03,z,0.4,0.04,2.4,XC.portalD);}
  for(const dz of [-L*0.22,L*0.22])for(const sx of [-1,1]){st.geom(new THREE.CylinderGeometry(0.55,0.55,3.4,10,1,false),M4(T.x+sx*2.3,T.ceil-0.85,zc+dz,0,Math.PI/2,0),XC.fan);
    st.box(T.x+sx*2.3,T.ceil-0.15,zc+dz,0.12,0.3,1.2,XC.fan);}
  // 나무 (깎은 길 · 입구 근처는 빼고) · 남산 전망탑 충돌체
  let placed=0;for(let k=0;k<200&&placed<46;k++){const x=rand(H.x0+3,H.x1-3),z=rand(H.z0+3,H.z1-3);const r=Math.hypot(x-H.x,z-H.z);if((H.tower&&r<9)||r>H.R-2)continue;
    if(Math.abs(x-T.x)<T.hw+3&&(z<T.zp1+3||z>T.zp2-3))continue;if(!HIL_FLAT()&&(r<12||hilWayAt(H,x,z,2.3))){placed++;continue;}addTree(x,z,rand(0.9,1.35),SIDE_H+hillH(x,z,H)-0.2);placed++;}
  if(H.tower){const ty=SIDE_H+hillH(H.x,H.z,H);addStatic(new Body({shape:'circle',r:6.4,x:H.x,z:H.z,y:ty-1,h:120,kind:'bldg',static:true}));}
}
const CH=3,CW=CH*PITCH,NCH=Math.ceil((NB+1)/CH);
const chunks=new Map(),loadedChunks=new Set();
class NopMB extends MB{face(){}box(){}flat(){}geom(){}}
const SINK=Object.assign(new NopMB(),{e:[]});
const LOD_FLAT={road:C('#3c3d42'),inter:C('#3c3d42'),side:C('#9a9387'),grass:C('#4b6f39')};
const lodProxy=Object.fromEntries(Object.keys(LOD_FLAT).map(k=>[k,{ev:0,e:null,face(ox,oy,oz,rx,ry,rz,ux,uy,uz,w,h){LB('lod').face(ox,oy,oz,rx,ry,rz,ux,uy,uz,w,h,LOD_FLAT[k]);},flat(x0,z0,x1,z1,y){LB('lod').flat(x0,z0,x1,z1,y,LOD_FLAT[k]);},box(){},geom(){}}]));
function getChunk(ci,cj){const k=ci*NCH+cj;let Cq=chunks.get(k);if(!Cq){const i0=ci*CH,j0=cj*CH;
    Cq={ci,cj,k,i0,j0,X0:rc(i0)-ROAD/2,X1:rc(i0+CH)-ROAD/2,Z0:rc(j0)-ROAD/2,Z1:rc(j0+CH)-ROAD/2,level:0,content:null,job:null,want:0};
    if(ci===0)Cq.X0=-XW-4;if(cj===0)Cq.Z0=-XW-4;chunks.set(k,Cq);}return Cq;}
function newCtx(lod){return {lod,mbs:{},statics:[],lamps:[],ramps:[],props:[],pickups:[],shops:[],apts:[],extra:[],doors:[],statTo:null,trees:[]};}
const inOldV=(i,j)=>i>=OI0&&i<=OI0+9&&j>=OI0&&j<OI0+9,inOldH=(i,j)=>i>=OI0&&i<OI0+9&&j>=OI0&&j<=OI0+9,inOldN=(i,j)=>i>=OI0&&i<=OI0+9&&j>=OI0&&j<=OI0+9;
const landB=(i,j)=>{const B=getBlock(i,j);return !!B&&B.land&&B.type!=='hill';};
function seeded(sd,fn){const R=Math.random;let st=sd>>>0||1;Math.random=()=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return st/4294967296;};try{return fn();}finally{Math.random=R;}}
function appPiece(k,cc){if(k===0)return [RATL.A0,0];if(k===1)return [RATL.A1,cc>=2?0.5:0];return [RATL.A2,k===3?0.5:0];}
const fracP=(s,P)=>{const q=s/P;return q-Math.floor(q);};
function armXwalk(i,j,di,dj){
  if(!roadSeg(i,j,di,dj)||!laneSpec(i,j,di,dj).xw||!nodeInter(i,j))return false;
  const old=inOldN(i,j),a=i-OI0,b=j-OI0;
  if(dj<0)return (!old||b===0)&&landB(i-1,j-1)&&landB(i,j-1);
  if(dj>0)return (!old||b===9)&&landB(i-1,j)&&landB(i,j);
  if(di<0)return (!old||a===0)&&landB(i-1,j-1)&&landB(i-1,j);
  return (!old||a===9)&&landB(i,j-1)&&landB(i,j);}
function roadSegDraw(i,j,di,dj){
  const sp=laneSpec(i,j,di,dj),k=sp.k,hw=sp.hw,v=dj!==0,ib=i+di,jb=j+dj;
  const eA=v?nodeHZ(i,j):nodeHX(i,j),eB=v?nodeHZ(ib,jb):nodeHX(ib,jb);
  const c0=v?rc(i):rc(j),sA=(v?rc(j):rc(i))+eA,sB=(v?rc(jb):rc(ib))-eB,L=sB-sA,W=RATL.W,P=RATL.P[k];
  const sm=(sA+sB)/2,rd=LB('road',v?c0:sm,v?sm:c0);
  for(const dir of [1,-1]){
    const dx=v?0:dir,dz=v?dir:0,rx=-dz,rz=dx,e=dir>0?eB:eA;
    const cc=e>0?(dir>0?crossClass(ib,jb,dx,dz):crossClass(i,j,dx,dz)):-1;
    const La=e>0?Math.min(RATL.LA[k],L*0.6):0,Lm=L-La,s0=dir>0?sA:sB;
    if(Lm>0.01)rd.face(v?c0:s0,0,v?s0:c0,rx,0,rz,dx,0,dz,hw,Lm,WHITE,1/W,1/P,RATL.M[k]/W,fracP(dir*s0,P));
    if(La>0){const ap=appPiece(k,cc),s1=s0+dir*Lm;rd.face(v?c0:s1,0,v?s1:c0,rx,0,rz,dx,0,dz,hw,La,WHITE,1/W,0.492/La,ap[0]/W,ap[1]+0.004);}
  }
  if(k>=2&&!(CUR&&CUR.lod))roadMedian(i,j,di,dj,sp,v,c0,sA,sB,eA,eB);
}
const MEDC={curb:C('#b4ada0'),soil:C('#5a4a38'),hedge:[C('#4b7a3a'),C('#557f3c'),C('#426f34'),C('#5f8842')],azalea:[C('#9c5a70'),C('#a86a80'),C('#8e5560')],nose:C('#e0b020'),conc:C('#bdb7ab'),concD:C('#8f897e')};
const MED_EXITS={"N":[[-175,3.35],[1435,6.9],[1465.6,5.28],[1477.3,5.28],[1488.8,5],[1499.5,6.9],[1807.2,3.8],[1818,3.65],[1847.2,3.8],[2629.2,3.65],[2759.9,3.35],[3090.6,5],[3107.6,5.28],[3125.9,5.28],[3150.3,5.28]],"S":[[1820.9,6.9],[1842.4,6.9],[1960.7,3.35],[1964.6,3.35],[2011.5,2.1],[2062.7,2.1],[2106,3.35],[2107.9,3.35]],"W":[[1025.6,3.35],[1638.9,10.85],[1663.6,3.35],[2152.6,3.35],[2585.5,3.35],[2628.4,3.35],[3492.7,6.9],[3509.5,6.9],[3552.4,3.35],[3578.3,3.65],[3751.6,2.1],[4491.4,3.35],[4552.2,3.35]],"E":[[1642.7,3.35],[2123.3,14.1],[3185.3,3.35],[3380.1,3.25],[3500.7,3.35],[3676.3,3.35],[3761.4,6.9],[3779.8,6.9]]};
const MED_YEL=C('#f1b51c');
function medianRanges(i,j,v,a,b,c0){
  const side=v?((i===REALZ.I0||i===REALZ.I1)&&j>=REALZ.J0&&j<REALZ.J1?(i===REALZ.I0?'W':'E'):null):((j===REALZ.J0||j===REALZ.J1)&&i>=REALZ.I0&&i<REALZ.I1?(j===REALZ.J0?'N':'S'):null);
  if(!side)return [[a,b]];
  const gaps=[];for(const [s,hw] of MED_EXITS[side]){const g0=s-hw-1.5,g1=s+hw+1.5;if(g1<=a||g0>=b)continue;
    if(gaps.length&&g0<=gaps[gaps.length-1][1])gaps[gaps.length-1][1]=Math.max(gaps[gaps.length-1][1],g1);else gaps.push([Math.max(a,g0),Math.min(b,g1)]);}
  gaps.sort((p,q)=>p[0]-q[0]);
  const out=[];let cur=a;const st=LB('stat',v?c0:(a+b)/2,v?(a+b)/2:c0);
  for(const [g0,g1] of gaps){if(g0>cur)out.push([cur,g0]);cur=Math.max(cur,g1);
    const L=g1-g0;if(L>1)for(const o of [-0.13,0.13]){const m=(g0+g1)/2;st.box(v?c0+o:m,0.012,v?m:c0+o,v?0.12:L,0.024,v?L:0.12,MED_YEL);}}
  if(b>cur)out.push([cur,b]);
  return out;}
var _prkS=_prkS||null;
function prkSites(){if(_prkS)return _prkS;const mk=(k,i0,j0,n,m,name)=>{const x0=rc(i0)+lineHW('x',i0),x1=rc(i0+n)-lineHW('x',i0+n),z0=rc(j0)+lineHW('z',j0),z1=rc(j0+m)-lineHW('z',j0+m);
    return {k,i0,j0,n,m,name,x0,x1,z0,z1,W:x1-x0,D:z1-z0,cx:(x0+x1)/2,cz:(z0+z1)/2};};
  return _prkS=[mk('big',69,63,4,4,'구름별 랜드'),mk('old',65,70,2,2,'옛골목 놀이동산'),mk('wet',65,79,3,3,'물보라 워터파크')];}
function prkAtB(i,j){for(const S of prkSites())if(i>=S.i0&&i<S.i0+S.n&&j>=S.j0&&j<S.j0+S.m)return S;return null;}
function prkNoRoad(i,j,di,dj){for(const S of prkSites()){if(dj===1){if(i>S.i0&&i<S.i0+S.n&&j>=S.j0&&j<S.j0+S.m)return true;}else if(j>S.j0&&j<S.j0+S.m&&i>=S.i0&&i<S.i0+S.n)return true;}return false;}
function prkAt(x,z){for(const S of prkSites())if(x>S.x0&&x<S.x1&&z>S.z0&&z<S.z1)return S;return null;}
function prkPath(d){if(d.o)return d.o;const q=d.pts,n=q.length,cl=d.closed!==false,g=i=>cl?q[((i%n)+n)%n]:q[clamp(i,0,n-1)],raw=[];
  for(let i=0;i<(cl?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2);for(let k=0;k<16;k++){const t=k/16,t2=t*t,t3=t2*t,r=[0,0,0,i+t];
      for(let m=0;m<3;m++)r[m]=0.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-e[m])*t2+(3*b[m]-a[m]-3*c[m]+e[m])*t3);raw.push(r);}}
  raw.push([...g(cl?0:n-1).slice(0,3),cl?n:n-1]);
  const cum=[0];for(let i=1;i<raw.length;i++)cum.push(cum[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1],raw[i][2]-raw[i-1][2]));
  const L=cum[cum.length-1],N=Math.max(8,Math.round(L/0.8)),ds=L/N,P=[],K=[];
  for(let i=0,k=0;i<=N;i++){const s=Math.min(L,i*ds);while(k<cum.length-2&&cum[k+1]<s)k++;const f=(s-cum[k])/(cum[k+1]-cum[k]||1),a=raw[k],b=raw[k+1];P.push([lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2],b[2],f)]);K.push(lerp(a[3],b[3],f));}
  const at=i=>cl?P[((i%N)+N)%N]:P[clamp(i,0,N)],nz=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];};
  const T=P.map((_,i)=>{const a=at(i-1),b=at(i+1);return nz([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);});
  // 속도: 끌어올리는 구간은 일정, 나머지는 높이 차 − 저항, 끝에서 줄인다
  const v0=d.v0||4,V=new Array(N+1).fill(v0);let v=v0;for(let i=1;i<=N;i++){let fix=0;for(const [a,b,s] of d.lift||[])if(K[i]>=a&&K[i]<b)fix=s;
    if(fix)v+=clamp(fix-v,-0.5,0.35);else v=Math.sqrt(Math.max((d.vmin||2)**2,v*v-2*9.81*(P[i][1]-P[i-1][1])-(d.drag||0.004)*v*v*ds));
    v=Math.min(v,d.vmax||28,Math.sqrt(v0*v0+2*(d.dec||5)*Math.max(0,L-i*ds)));V[i]=v;}
  let dur=0;for(let i=0;i<N;i++)dur+=ds/((V[i]+V[i+1])/2);
  const U0=P.map((_,i)=>{const a=at(i-2),c=at(i+2),t0=T[cl?((i-2)%N+N)%N:clamp(i-2,0,N)],t1=T[cl?(i+2)%N:clamp(i+2,0,N)];void a;void c;const k=d.flat?0:V[i]*V[i]/(4*ds)*(d.bank||1);
    return [(t1[0]-t0[0])*k,9.81+(t1[1]-t0[1])*k,(t1[2]-t0[2])*k];});
  const U=P.map((_,i)=>{const s=[0,0,0];for(let k=-5;k<=5;k++){const u=U0[cl?((i+k)%N+N)%N:clamp(i+k,0,N)];s[0]+=u[0];s[1]+=u[1];s[2]+=u[2];}const t=T[i],o=s[0]*t[0]+s[1]*t[1]+s[2]*t[2];return nz([s[0]-t[0]*o,s[1]-t[1]*o,s[2]-t[2]*o]);});
  return d.o={N,L,ds,P,T,U,V,K,cl,dur};}
function prkRides(S){if(S.R)return S.R;const R=[],a=(id,ty,n,o)=>{const r=Object.assign({id,ty,n,S,p:40,dur:40},o);r.x=S.x0+r.at[0];r.z=S.z0+r.at[1];const e=r.ex||r.at;r.ex0=S.x0+e[0];r.ez0=S.z0+e[1];R.push(r);return r;};
  const W=pts=>pts.map(q=>[S.x0+q[0],q[1],S.z0+q[2]]);
  if(S.k==='big'){
    const lp=[];for(let k=1;k<8;k++){const t=k*Math.PI/4;lp.push([180-9.5*Math.sin(t),12.6-9.5*Math.cos(t),12.6+k*0.85]);}
    a('comet','coast','은하 혜성 코스터',{at:[196,97],qd:[1,0.12],ex:[214,97.5],p:60,cars:4,gap:2.9,path:{v0:4.5,vmax:27,drag:0.0032,lift:[[1.3,4.3,8],[4.3,7.9,6.2]],
      pts:W([[178,1.6,90],[196,1.6,90],[214,1.6,90],[232,1.8,89.5],[250,3.4,82],[255.5,9,70],[256,20,50],[256,31.5,28],[252,34.5,15.5],[240,34.8,11],[226,30,10.6],[210,14,11],[196,3.6,11.6],[180,3.1,12.6],...lp,[180,3.1,19.6],[167,4.6,21],[157,10,28],[155,18.5,41],[158,14.5,54],[168,6.4,61],[184,5,59],[199,12.5,51],[213,13.6,41],[227,8.4,33],[240,5,40],[242,4,54],[231,3.8,66],[212,4.4,69],[192,5,72],[173,4.4,75],[161,2.8,83]])}});
    a('wheel','wheel','하늘눈 대관람차',{at:[36,82],qd:[0.25,1],ex:[42,82],p:50,dur:130,hub:[36,36,62],r:32,n16:16});
    a('viking','swing','용오름 바이킹',{at:[76,133],qd:[1,0.15],ex:[70,133],dur:42,piv:[76,13.5,121],arm:11,k:1});
    a('merry','merry','달빛 회전목마',{at:[80,177.5],qd:[1,0.1],ex:[75,177.5],p:30,dur:46,c:[80,166],r:7.4});
    a('drop','drop','번개 낙하탑',{at:[240,137],qd:[0,1],ex:[235,137],p:50,dur:24,c:[240,126],h:56});
    a('bump','bump','꽝꽝 범퍼카',{at:[194,156],qd:[1,0.1],ex:[189,156],p:40,dur:60,box:[176,128,212,152]});
    a('flume','flume','밀림 통나무 배',{at:[106,88],qd:[1,0.1],ex:[96,88],p:50,cars:1,gap:4,path:{v0:2.6,vmin:2.6,vmax:17,drag:0.02,dec:2.4,flat:true,lift:[[11.2,13.9,3.2]],
      pts:W([[118,1.1,81],[106,1.1,81],[92,1.1,81],[80,1.1,77],[75.5,1.1,66],[76,1.1,53],[84,1.1,45],[95,1.1,40],[97,1.1,30],[88,1.1,24],[80,1.1,17],[86,1.2,11.5],[98,3.2,11.5],[122,17.8,11.5],[134,19.6,13],[140,19.8,20],[140.5,19.5,28],[140.5,17,34],[140.5,6,49],[140.5,1.1,59],[140,1.0,68],[134,1.1,78]])}});
    a('ghost','walk','한밤의 폐가',{at:[14,130],qd:[1,0.1],ex:[44,107.5],p:30});
  }else if(S.k==='old'){
    a('merry2','merry','꼬마 목마',{at:[28,41],qd:[1,0.1],ex:[23,41],p:20,dur:40,c:[28,30],r:6.4});
    a('cups','cups','빙글 찻잔',{at:[28,84.5],qd:[1,-0.1],ex:[23,84.5],p:20,dur:36,c:[28,96],r:7.2});
    a('viking2','swing','꼬마 해적선',{at:[62,92.5],qd:[1,-0.1],ex:[57,92.5],p:20,dur:32,piv:[62,9,103],arm:7,k:0.66});
    a('train','train','하늘 꼬마기차',{at:[50,17],qd:[-1,0.3],ex:[54,18],p:20,cars:4,gap:2.5,path:{v0:3.4,vmin:3.4,vmax:3.4,flat:true,pts:W([[50,3.3,11],[66,3.3,11],[80,3.3,12],[86,3.4,20],[86,3.6,40],[82,4.4,52],[74,5,58],[76,4.6,68],[84,3.8,78],[86,3.4,96],[84,3.3,112],[72,3.3,117],[48,3.3,117],[20,3.3,117],[11,3.3,110],[10,3.8,84],[12,4.4,64],[10,3.8,44],[11,3.3,20],[20,3.3,11],[34,3.3,11]])}});
    a('shoot','shoot','딱총 사격장',{at:[58,32],ex:[58,32.5],p:15,dur:30,bt:[58,27]});
    a('ring','ring','고리 던지기',{at:[69,32],ex:[69,32.5],p:10,dur:60,bt:[69,27]});
    a('claw','claw','인형 뽑기',{at:[79,31],ex:[79,31.5],p:10,dur:22,bt:[79,28.4]});
  }else{
    const sl=(id,n,at,col,pts,o)=>a(id,'slide',n,Object.assign({at,ex:[at[0],at[1]-1],p:0,col,path:Object.assign({closed:false,v0:2.2,vmin:2.2,vmax:15,drag:0.03,dec:200,bank:0.8,pts:W(pts)},o)}));
    sl('s1','구불구불 물길',[149,13.5],'#2f9fe0',[[155,13,24],[146,12.3,27],[134,11,33],[127,9.6,44],[133,8.3,54],[146,7.1,53],[151,5.8,43],[142,4.6,36],[130,3.4,39],[122,2.1,49],[121,1.0,58],[122,0.55,66]]);
    sl('s2','폭포 직하강',[160,13.5],'#f2b81c',[[160,16.4,25],[160,16.1,29],[160,13.5,34.5],[160,7,43],[160,2.2,51],[160,0.8,58],[160,0.55,67]],{vmax:17});
    sl('s3','소용돌이 미끄럼',[171,13.5],'#e8559a',[[165,12,24],[176,11.2,26],[186,9.9,34],[187.5,8.4,47],[178,7.2,55],[169,6.1,47],[174,4.9,37],[185,3.7,37],[189,2.4,48],[184,1.1,58],[179,0.55,66]]);
    a('tube','tube','유수 풀 튜브',{at:[60,128],ex:[60,127.4],p:0,dur:99,path:{v0:1.7,vmin:1.7,vmax:1.7,flat:true,pts:W(prkOval(60,102,41,19,15,24))}});
  }
  return S.R=R;}
function prkOval(cu,cv,hu,hv,r,n){const out=[],a=hu-r,b=hv-r,seg=[2*a,r*Math.PI/2,2*b,r*Math.PI/2,2*a,r*Math.PI/2,2*b,r*Math.PI/2],L=seg.reduce((x,y)=>x+y,0);
  for(let k=0;k<n;k++){let s=(k/n*L+a)%L,i=0;while(s>seg[i]){s-=seg[i];i++;}const f=s/r;let u,v;
    if(i===0){u=-a+s;v=hv;}else if(i===1){u=a+Math.sin(f)*r;v=b+Math.cos(f)*r;}else if(i===2){u=hu;v=b-s;}else if(i===3){u=a+Math.cos(f)*r;v=-b-Math.sin(f)*r;}
    else if(i===4){u=a-s;v=-hv;}else if(i===5){u=-a-Math.sin(f)*r;v=-b-Math.cos(f)*r;}else if(i===6){u=-hu;v=-b+s;}else{u=-a-Math.cos(f)*r;v=b+Math.sin(f)*r;}
    out.push([cu+u,0.2,cv+v]);}return out;}
var PRK_C=null;
function prkC(h){const m=PRK_C||(PRK_C=new Map());let c=m.get(h);if(!c){c=C(h);m.set(h,c);}return c;}
function prkBeam(mb,a,b,w,col){let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];const L=Math.hypot(dx,dy,dz);if(L<0.01)return;dx/=L;dy/=L;dz/=L;
  let xx,xy,xz;if(Math.abs(dy)>0.98){xx=1;xy=0;xz=0;}else{const l=Math.hypot(dx,dz);xx=dz/l;xy=0;xz=-dx/l;}
  let yx=dy*xz-dz*xy,yy=dz*xx-dx*xz,yz=dx*xy-dy*xx;const h=w/2;
  const f=(sx,sy,rx,ry,rz)=>mb.face(a[0]+(xx*sx+yx*sy)*h,a[1]+(xy*sx+yy*sy)*h,a[2]+(xz*sx+yz*sy)*h,rx,ry,rz,dx,dy,dz,w,L,col);
  f(-1,-1,xx,xy,xz);f(1,1,-xx,-xy,-xz);f(1,-1,yx,yy,yz);f(-1,1,-yx,-yy,-yz);}
function prkCyl(mb,x,y0,z,r0,r1,h,n,col,cap){for(let k=0;k<n;k++){const a=k/n*6.2832,b=(k+1)/n*6.2832,A=[Math.sin(a),Math.cos(a)],B=[Math.sin(b),Math.cos(b)];
    prkQuad(mb,[x+A[0]*r0,y0,z+A[1]*r0],[x+B[0]*r0,y0,z+B[1]*r0],[x+B[0]*r1,y0+h,z+B[1]*r1],[x+A[0]*r1,y0+h,z+A[1]*r1],col);
    if(cap)prkQuad(mb,[x,y0+h,z],[x+A[0]*r1,y0+h,z+A[1]*r1],[x+B[0]*r1,y0+h,z+B[1]*r1],[x,y0+h,z],cap===true?col:cap);}}
function prkQuad(mb,a,b,c,d,col){let ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nx*nx+ny*ny+nz*nz<1e-10){const wx=d[0]-a[0],wy=d[1]-a[1],wz=d[2]-a[2];nx=vy*wz-vz*wy;ny=vz*wx-vx*wz;nz=vx*wy-vy*wx;if(nx*nx+ny*ny+nz*nz<1e-10)ny=1;}const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;
  mb.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2]);for(let i=0;i<6;i++){mb.n.push(nx,ny,nz);mb.c.push(col.r,col.g,col.b);mb.u.push(0,0);}if(mb.e)for(let i=0;i<6;i++)mb.e.push(mb.ev);}
function prkBlob(mb,x,y,z,r,col,sy){const n=6,m=4;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const P=(i,j)=>{const a=i/n*6.2832+j*0.4,t=j/m*Math.PI;return [x+Math.sin(t)*Math.sin(a)*r,y+Math.cos(t)*r*(sy||1),z+Math.sin(t)*Math.cos(a)*r];};
    prkQuad(mb,P(i,j+1),P(i+1,j+1),P(i+1,j),P(i,j),col);}}
function prkPlan(S){if(S.P)return S.P;const P=S.P=[],G=S.G=[],SG=S.sg=[],X=u=>S.x0+u,Z=v=>S.z0+v,c=prkC,W=S.W,D=S.D;S.shops=[];S.loops=[];S.staff=[];S.slots=[];S.beds=[];
  const add=(u,v,f)=>P.push([X(u),Z(v),f]);
  const stat=(u0,v0,u1,v1,y,h,kind)=>addStatic(new Body({shape:'box',hw:Math.abs(u1-u0)/2,hl:Math.abs(v1-v0)/2,x:X((u0+u1)/2),z:Z((v0+v1)/2),y,h,kind:kind||'bldg',static:true}));
  const circ=(u,v,r,h,kind)=>addStatic(new Body({shape:'circle',r,x:X(u),z:Z(v),y:0,h,kind:kind||'bldg',static:true}));
  const st=()=>LB('stat'),gl=()=>LB('glow');
  const box=(mb,u0,v0,u1,v1,y0,y1,col,o)=>mb.box(X((u0+u1)/2),(y0+y1)/2,Z((v0+v1)/2),Math.abs(u1-u0),y1-y0,Math.abs(v1-v0),col,o);
  const zone=(u0,v0,u1,v1,col,ly,lv)=>G.push([u0,v0,u1,v1,c(col),ly||'side',lv||0]);
  const sign=(t,u,y,v,f,w,h,bg,fg)=>SG.push({t,x:X(u),y,z:Z(v),f,w,h,bg:bg||'#1d2c5c',fg:fg||'#ffffff'});   // f: 0 남 · 1 동 · 2 북 · 3 서 쪽을 본다
  const H=0.15;
  // 울타리: 22 m 마다 잘라 놓는다
  const fence=(u0,v0,u1,v1,col,h)=>{const L=Math.hypot(u1-u0,v1-v0),n=Math.max(1,Math.ceil(L/20));for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n,p=[lerp(u0,u1,a),lerp(v0,v1,a)],q=[lerp(u0,u1,b),lerp(v0,v1,b)],hx=u0===u1;
      add((p[0]+q[0])/2,(p[1]+q[1])/2,lod=>{const t=hx?0.12:0,r=hx?0:0.12,a0=Math.min(p[0],q[0]),a1=Math.max(p[0],q[0]),b0=Math.min(p[1],q[1]),b1=Math.max(p[1],q[1]);if(lod)return;
        box(st(),a0-t,b0-r,a1+t,b1+r,H,H+0.35,c('#d9d2c2'));box(st(),a0-t*0.5,b0-r*0.5,a1+t*0.5,b1+r*0.5,h-0.12,h,c(col));box(st(),a0-t*0.4,b0-r*0.4,a1+t*0.4,b1+r*0.4,H+0.75,H+0.83,c(col));
        const m=Math.max(1,Math.round(L/n/2));for(let i=0;i<=m;i++){const u=lerp(p[0],q[0],i/m),v=lerp(p[1],q[1],i/m);box(st(),u-0.07,v-0.07,u+0.07,v+0.07,H,h+0.1,c(col));}
        stat(a0-t,b0-r,a1+t,b1+r,0,Math.max(1.3,h),'rail');});}};
  const tree=(u,v,s)=>add(u,v,()=>addTree(X(u),Z(v),s||1));
  const palm=(u,v,s=1)=>add(u,v,lod=>{if(lod)return;const m=LB('tree'),h=5.2*s;prkCyl(m,X(u),H,Z(v),0.2*s,0.13*s,h,6,c('#8a6a45'));for(let k=0;k<8;k++){const a=k*0.785+u,q=[Math.sin(a),Math.cos(a)],w=[q[1]*0.42*s,-q[0]*0.42*s],A=[X(u),H+h,Z(v)],B=[X(u)+q[0]*1.5*s,H+h+0.45*s,Z(v)+q[1]*1.5*s],E=[X(u)+q[0]*2.7*s,H+h-0.6*s,Z(v)+q[1]*2.7*s],cl=c(k%2?'#3f8a3a':'#58a042');
      const L=(p,d)=>[p[0]+w[0]*d,p[1],p[2]+w[1]*d];prkQuad(m,A,L(B,-1),E,L(B,1),cl);prkQuad(m,A,L(B,1),E,L(B,-1),cl);}
    circ(u,v,0.25,5,'tree');});
  const lamp=(u,v,a)=>add(u,v,()=>addLamp(X(u),Z(v),a||0));
  const bench=(u,v,alongU)=>add(u,v,lod=>{if(lod)return;const a=alongU?1.1:0.3,b=alongU?0.3:1.1;box(st(),u-a,v-b,u+a,v+b,H+0.4,H+0.5,c('#8a5f38'));box(st(),u-a+0.1,v-b+0.1,u+a-0.1,v+b-0.1,H,H+0.4,c('#4a4d55'));stat(u-a,v-b,u+a,v+b,0,0.7,'bench');});
  const bulbs=(u0,v0,u1,v1,y,n,cols)=>add((u0+u1)/2,(v0+v1)/2,lod=>{if(lod)return;const g=gl();for(let i=0;i<=n;i++){const t=i/n,sag=Math.sin(t*Math.PI)*0.9;g.box(X(lerp(u0,u1,t)),y-sag,Z(lerp(v0,v1,t)),0.16,0.16,0.16,cols[i%cols.length]);}});
  const HOT=[new THREE.Color(2.4,1.7,0.7),new THREE.Color(2.2,0.6,0.9),new THREE.Color(0.6,1.6,2.4),new THREE.Color(0.8,2.2,0.9)];
  // 가게 건물 (정면 f): key 가 있으면 앞에서 살 수 있다
  const shop=(u,v,w,d,h,wall,roof,f,name,key,style)=>{const u0=u-w/2,u1=u+w/2,v0=v-d/2,v1=v+d/2,fx=[0,1,0,-1][f],fz=[1,0,-1,0][f],fu=u+fx*w/2,fv=v+fz*d/2,al=fx?d:w;
    add(u,v,lod=>{const m=st();box(m,u0,v0,u1,v1,H,h,c(wall),{top:c(roof)});if(style==='tile'){for(const [k,y] of [[0.9,0],[0.55,0.7],[0.2,1.3]])box(m,u-w/2*k-0.5,v-d/2*k-0.5,u+w/2*k+0.5,v+d/2*k+0.5,h+y,h+y+0.7,c(roof));}
      else if(style==='dome'){prkBlob(m,X(u),h,Z(v),Math.min(w,d)*0.46,c(roof),0.8);}else box(m,u0-0.2,v0-0.2,u1+0.2,v1+0.2,h,h+0.35,c(roof));
      if(lod)return;const g=gl(),q=al/2-0.6;
      const pn=(a,b,y0,y1,o,col,mm)=>{if(fx)box(mm,fu+fx*o-0.04,v+a,fu+fx*o+0.04,v+b,y0,y1,col,{noTop:true});else box(mm,u+a,fv+fz*o-0.04,u+b,fv+fz*o+0.04,y0,y1,col,{noTop:true});};
      pn(-q,q,H+0.95,H+2.5,0.03,new THREE.Color(1.35,1.1,0.72),g);pn(-q-0.1,q+0.1,H,H+0.95,0.25,c('#f0e6d2'),m);
      for(let k=0;k<6;k++){const a=-al/2+al*k/6;const o0=0.05,o1=1.5,col=c(k%2?'#ffffff':roof);const p=(t,o,y)=>fx?[X(fu+fx*o),y,Z(v+t)]:[X(u+t),y,Z(fv+fz*o)];const A=p(a,o0,3.15),B=p(a+al/6,o0,3.15),E=p(a+al/6,o1,2.65),F=p(a,o1,2.65);prkQuad(m,A,B,E,F,col);prkQuad(m,F,E,B,A,col);}
      stat(u0,v0,u1,v1,0,h+1);});
    if(name)sign(name,fu+fx*0.12,Math.min(h-0.45,4.1),fv+fz*0.12,f,Math.min(al-0.6,6.4),1.05,key?'#8d2440':'#23305e');
    if(key)S.shops.push({key,name,x:X(fu+fx*1.7),z:Z(fv+fz*1.7)});};
  // 주차장: 흰 줄 + 세워 둔 차 몇 대
  const lot=(u0,v0,u1,v1)=>{zone(u0,v0,u1,v1,'#ffffff','lot',1);const n=Math.floor((u1-u0-2)/2.9);for(const [v,a] of [[v0+3,0],[v1-3,Math.PI]])for(let k=0;k<n;k++){const u=u0+1+2.9*(k+0.5),h=hash2(Math.round(X(u)),Math.round(Z(v)),91);
      add(u,v,lod=>{if(lod)return;box(st(),u-1.5,v-2.6,u-1.4,v+2.6,H+0.03,H+0.04,COL.line);if(h<0.34){const cl=c(['#c8c9cc','#2b2e33','#a8201a','#e8e6df','#3f5f8f','#6b7b8c','#4c6b4c'][Math.floor(h*20)%7]);
          box(st(),u-0.9,v-2.15,u+0.9,v+2.15,H+0.3,H+0.95,cl);box(st(),u-0.78,v-1.15,u+0.78,v+1.25,H+0.95,H+1.45,c('#2a3038'),{top:cl});for(const q of [-1.35,1.35])box(st(),u-0.92,v+q-0.32,u+0.92,v+q+0.32,H,H+0.62,c('#17181b'));stat(u-0.9,v-2.15,u+0.9,v+2.15,0,1.5);}});
      if(h>=0.34)S.slots.push([X(u),Z(v),a]);}};
  // 정문: 기둥 · 아치 · 매표소 둘 (가운데 길은 비워 둔다)
  const gate=(u,v,vert,col,name)=>{const R=(a0,b0,a1,b1,y0,y1,cl,mm,o)=>vert?box(mm||st(),u+b0,v+a0,u+b1,v+a1,y0,y1,cl,o):box(mm||st(),u+a0,v+b0,u+a1,v+b1,y0,y1,cl,o);
    add(u,v,lod=>{for(const s of [-1,1]){R(s*7-1.1,-1.1,s*7+1.1,1.1,H,8.4,c(col),null,{top:c('#ffffff')});R(s*7-1.4,-1.4,s*7+1.4,1.4,8.4,9,c('#ffffff'));const q=vert?[u,v+s*7]:[u+s*7,v];prkCyl(st(),X(q[0]),9,Z(q[1]),1.3,0.05,3.2,8,c('#ffcf4a'));
        R(s*11.2-2.1,-1.6,s*11.2+2.1,1.6,H,3.1,c('#fff3dc'),null,{top:c(col)});R(s*11.2-2.4,-1.9,s*11.2+2.4,1.9,3.1,3.4,c(col));if(!lod){R(s*11.2-1.5,1.6,s*11.2+1.5,1.68,H+1,H+2.3,new THREE.Color(1.5,1.25,0.8),gl(),{noTop:true});
          const z=(a0,b0,a1,b1,h)=>vert?stat(u+b0,v+a0,u+b1,v+a1,0,h):stat(u+a0,v+b0,u+a1,v+b1,0,h);z(s*7-1.1,-1.1,s*7+1.1,1.1,9);z(s*11.2-2.1,-1.6,s*11.2+2.1,1.6,3.4);}}
      R(-7,-0.7,7,0.7,6.6,8.2,c(col),null,{top:c('#ffffff'),bottom:true});if(!lod)for(let k=0;k<15;k++)R(-6.8+k*0.97-0.12,0.72,-6.8+k*0.97+0.12,0.86,6.35,6.6,HOT[k%4],gl());});
    if(vert){sign(name,u+0.8,7.4,v,1,11,1.5,'#2b1d5c','#ffe28a');sign('매표소',u+1.98,3.0,v-11.2,1,3,0.75);sign('매표소',u+1.98,3.0,v+11.2,1,3,0.75);}
    else{sign(name,u,7.4,v+0.8,0,11,1.5,'#2b1d5c','#ffe28a');sign('매표소',u-11.2,3.0,v+1.98,0,3,0.75);sign('매표소',u+11.2,3.0,v+1.98,0,3,0.75);}
    S.gateP=[X(u),Z(v)];S.tix=vert?[[X(u+3.4),Z(v-11.2)],[X(u+3.4),Z(v+11.2)]]:[[X(u-11.2),Z(v+3.4)],[X(u+11.2),Z(v+3.4)]];
    for(const s of [-1,1])S.staff.push(vert?{x:X(u+2.6),z:Z(v+s*8.9),a:Math.PI/2,j:'gate'}:{x:X(u+s*8.9),z:Z(v+2.6),a:0,j:'gate'});};
  const rides=prkRides(S);
  for(const r of rides){if(r.ty!=='slide'&&r.ty!=='tube')S.staff.push({x:r.x+(r.qd?-(r.qd[1]||0)*2.2-1.6:1.6),z:r.z-0.6,a:0,j:'ride',r:r.id});}
  // 궤도 구조물: 조각 24점씩
  const track=(r,o)=>{const T=prkPath(r.path);for(let i0=0;i0<T.N;i0+=20){const i1=Math.min(T.N,i0+20),m=T.P[(i0+i1)>>1];P.push([m[0],m[2],lod=>{const mb=st();
      for(let i=i0;i<i1;i+=lod?5:1){const i2=Math.min(T.N,i+(lod?5:1)),a=T.P[i],b=T.P[i2];
        if(lod){prkBeam(mb,[a[0],a[1]-0.3,a[2]],[b[0],b[1]-0.3,b[2]],0.8,c(o.col));continue;}
        const q=(k,s,y)=>{const p=T.P[k],t=T.T[k],u=T.U[k],x=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]];return [p[0]+x[0]*s+u[0]*y,p[1]+x[1]*s+u[1]*y,p[2]+x[2]*s+u[2]*y];};
        for(let k=0;k<o.sec.length-1;k++){const A=o.sec[k],B=o.sec[k+1];if(!A||!B)continue;const col=c(B[2]||o.col);prkQuad(mb,q(i,A[0],A[1]),q(i,B[0],B[1]),q(i2,B[0],B[1]),q(i2,A[0],A[1]),col);if(o.two)prkQuad(mb,q(i2,A[0],A[1]),q(i2,B[0],B[1]),q(i,B[0],B[1]),q(i,A[0],A[1]),col);}
        if(o.tie&&i%o.tie===0){const l=q(i,-0.62,-0.1),e=q(i,0.62,-0.1),w=q(i,0,-0.55);prkBeam(mb,l,w,0.12,c(o.tieC));prkBeam(mb,e,w,0.12,c(o.tieC));}
        if(o.leg&&i%o.leg===0&&T.U[i][1]>0.35&&a[1]>1.9){const y=a[1]-0.5;let busy=false;for(let k=0;k<T.N;k+=2){const p=T.P[k];if(p[1]<y-1.2&&Math.hypot(p[0]-a[0],p[2]-a[2])<1.9){busy=true;break;}}
          if(!busy){prkCyl(mb,a[0],H,a[2],0.2,0.2,y-H,6,c(o.legC));prkCyl(mb,a[0],H,a[2],0.5,0.4,0.3,6,c('#a9a59c'));if(o.legStat)addStatic(new Body({shape:'circle',r:0.3,x:a[0],z:a[2],y:0,h:y,kind:'pole',static:true}));}}
        if(o.bulb&&i%4===0){const e=q(i,0,-0.75);gl().box(e[0],e[1],e[2],0.2,0.2,0.2,HOT[(i>>2)%4]);}}
      if(o.low&&!lod)for(let i=i0;i<i1;i+=2){const p=T.P[i];if(p[1]<2.3)addStatic(new Body({shape:'circle',r:0.95,x:p[0],z:p[2],y:0,h:p[1]+0.5,kind:'rail',static:true}));}}]);}};
  const railSec=[[-0.68,0.06],[-0.52,0.06],[-0.52,-0.08],[-0.68,-0.08],[-0.68,0.06],null,[0.52,0.06],[0.68,0.06],[0.68,-0.08],[0.52,-0.08],[0.52,0.06],null,[-0.22,-0.42],[0.22,-0.42],[0.22,-0.8],[-0.22,-0.8],[-0.22,-0.42]];
  // 타는 곳 표지 기둥
  const post=(r,col)=>{const u=r.at[0]-2.6*(r.qd?Math.sign(r.qd[0]||1):1),v=r.at[1];add(u,v,lod=>{if(lod)return;box(st(),u-0.1,v-0.1,u+0.1,v+0.1,H,3.3,c('#5a4a8a'));circ(u,v,0.18,3.3,'pole');});SG.push({t:r.n,x:X(u),y:2.75,z:Z(v+0.13),f:0,w:3.3,h:0.72,bg:col||'#3a2a72',fg:'#fff4c8'});SG.push({t:r.n,x:X(u),y:2.75,z:Z(v-0.13),f:2,w:3.3,h:0.72,bg:col||'#3a2a72',fg:'#fff4c8'});};

  if(S.k==='big'){
    S.gate=199;S.inner=(u,v)=>v<199&&u>4&&u<W-4&&v>4;
    zone(3.5,3.5,W-3.5,D-3.5,'#e8d9bd');
    zone(4,4,68,98,'#ffffff','grass',1);zone(68,4,148,88,'#cfe8b0','grass',1);zone(148,4,W-4,96,'#ffffff','grass',1);
    zone(8,90,66,98,'#e8d9bd','side',2);zone(28,72,46,92,'#e8d9bd','side',2);
    zone(100,150,168,198,'#f2c9b0','side',1);zone(4,100,102,198,'#dcb98a','side',1);zone(166,100,W-4,198,'#b8c4d8','side',1);
    zone(104,204,164,D-3.5,'#f0dcc0','side',1);
    fence(4,4,W-4,4,'#5a4a8a',2.2);fence(4,4,4,199,'#5a4a8a',2.2);fence(W-4,4,W-4,199,'#5a4a8a',2.2);fence(4,199,120,199,'#5a4a8a',2.2);fence(148,199,W-4,199,'#5a4a8a',2.2);
    gate(134,199,false,'#6a4fc0',S.name);
    lot(8,212,102,D-6);lot(166,212,W-8,D-6);
    // 가운데 상징 탑: 구름을 뚫고 별이 뜬 탑
    add(134,118,lod=>{const m=st(),x=X(134),z=Z(118),n=lod?10:20;prkCyl(m,x,H,z,9.4,9.4,0.8,n,c('#cbb9e8'),c('#efe6ff'));prkCyl(m,x,H,z,8,7,8,n,c('#f3ecff'),c('#c9b4f2'));prkCyl(m,x,8,z,5.4,4.2,12,n,c('#d9cbfb'),c('#b79df0'));prkCyl(m,x,20,z,3.4,2.2,18,n,c('#f3ecff'),c('#ffffff'));
      for(const [y,r,k,s] of [[9,7.2,9,2.1],[21,5,7,1.9],[36.5,3,6,1.5]])for(let i=0;i<k;i++){const a=i/k*6.283+y;prkBlob(m,x+Math.sin(a)*r,y+(i%2)*0.7,z+Math.cos(a)*r,s*(1+(i%3)*0.16),c('#ffffff'),0.75);}
      for(let i=0;i<5;i++){const a=i*1.2566,q=(r,b)=>[x+Math.sin(b)*r,45+Math.cos(b)*r,z];for(const s of [1,-1]){const A=q(4.4,a),B=q(1.8,a+0.628),E=q(1.8,a-0.628),O=[x,45,z+s*0.9];const gg=lod?m:gl(),cl=lod?c('#ffd44a'):new THREE.Color(2.3,1.6,0.45);if(s>0){prkQuad(gg,O,E,A,B,cl);}else prkQuad(gg,O,B,A,E,cl);}}
      prkCyl(m,x,38,z,0.35,0.3,4.4,6,c('#ffd44a'));
      if(lod)return;const g=gl();for(let i=0;i<24;i++){const a=i/24*6.283;g.box(x+Math.sin(a)*9.5,H+0.95,z+Math.cos(a)*9.5,0.22,0.22,0.22,HOT[i%4]);}for(let i=0;i<8;i++){const a=i/8*6.283;g.box(x+Math.sin(a)*7.4,4.4,z+Math.cos(a)*7.4,Math.abs(Math.cos(a))*1.3+0.3,2.6,Math.abs(Math.sin(a))*1.3+0.3,new THREE.Color(1.6,1.2,0.6));}
      circ(134,118,9.4,46);});
    // 중앙 거리: 양쪽 가게
    shop(111,158,12,13,6.2,'#f6c6b4','#b5475a',1,'달콤 간식 구름상점','park_snack');shop(111,173,12,13,7.4,'#bfe0ea','#3a7ba8',1,'별조각 기념품점','park_gift');shop(111,188,12,13,5.6,'#f7e3a4','#c9862a',1,'추억 사진관','park_photo');
    shop(157,158,12,13,7.4,'#d8c8f2','#6a4fc0',3,'노을 아이스크림','park_snack');shop(157,173,12,13,5.6,'#c9e8c0','#3f8f5a',3,'한입 식당','park_food');shop(157,188,12,13,6.2,'#f6c6b4','#b5475a',3,'분실물 · 안내소','park_info');
    for(let k=0;k<6;k++)bulbs(118,155+k*7.5,150,155+k*7.5,6.2,14,HOT);
    // 옛 장터
    shop(20,146,12,8,3.6,'#e2cda0','#4a3b34',1,'장터 국밥','park_food','tile');shop(20,160,12,8,3.6,'#e2cda0','#4a3b34',1,'엿 · 약과','park_snack','tile');shop(20,174,12,8,3.6,'#e2cda0','#4a3b34',1,'탈 · 부채','park_gift','tile');
    add(28,188,lod=>{const m=st();for(const [a,b] of [[-4,-3],[4,-3],[-4,3],[4,3]])box(m,28+a-0.2,188+b-0.2,28+a+0.2,188+b+0.2,H,4,c('#9c3b2e'));for(const [k,y] of [[1,4],[0.62,4.7],[0.24,5.4]])box(m,28-5.4*k,188-4.2*k,28+5.4*k,188+4.2*k,y,y+0.75,c('#3f4a45'));box(m,23.4,184.6,32.6,191.4,H,H+0.35,c('#b79a6a'));if(!lod)for(const [a,b] of [[-4,-3],[4,-3],[-4,3],[4,3]])circ(28+a,188+b,0.25,4,'pole');});
    bulbs(26,142,26,182,4.6,20,HOT);
    // 미래 도시
    shop(194,176,26,12,5.4,'#dfe8f4','#38a0d8',2,'은하 푸드코트','park_food','dome');shop(243,170,14,14,5,'#e6ecf8','#7a5ae0',3,'우주 정거장 상점','park_gift','dome');
    for(const [u,v] of [[172,106],[218,106],[218,164],[254,150],[254,106]])add(u,v,lod=>{const m=st();prkCyl(m,X(u),H,Z(v),0.7,0.25,9,6,c('#cfd8e8'));if(lod)return;for(let k=0;k<4;k++)gl().box(X(u),2+k*2,Z(v),1.15-k*0.2,0.18,1.15-k*0.2,HOT[(k+2)%4].clone().multiplyScalar(0.6));gl().box(X(u),9.4,Z(v),0.6,0.6,0.6,HOT[2].clone().multiplyScalar(0.6));circ(u,v,0.7,9,'pole');});
    // 낙하탑
    {const r=rides.find(q=>q.id==='drop'),[u,v]=r.c;add(u,v,lod=>{const m=st();for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])prkBeam(m,[X(u+a*1.1),H,Z(v+b*1.1)],[X(u+a*1.1),r.h+4,Z(v+b*1.1)],0.42,c('#3a5fc8'));for(let y=2;y<r.h+4;y+=lod?8:3.6)for(const [a,b,d,e] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])prkBeam(m,[X(u+a*1.1),y,Z(v+b*1.1)],[X(u+d*1.1),y+(lod?0:3.4),Z(v+e*1.1)],0.18,c('#dfe6f6'));
        prkCyl(m,X(u),r.h+4,Z(v),2.6,0.2,3.2,8,c('#ffcf4a'));prkCyl(m,X(u),H,Z(v),6.6,6.6,0.3,lod?8:18,c('#5a6684'),c('#7d8aa8'));if(!lod){for(let k=0;k<26;k++)gl().box(X(u+1.4*(k%2?1:-1)),3+k*2.1,Z(v+1.4),0.26,0.5,0.26,HOT[k%4]);circ(u,v,6.4,r.h);}});post(r,'#1d3f8a');}
    // 범퍼카 경기장
    {const r=rides.find(q=>q.id==='bump'),[a,b,d,e]=r.box;add((a+d)/2,(b+e)/2,lod=>{const m=st();box(m,a,b,d,e,H,H+0.06,c('#3a3f4c'),{top:c('#5a6070')});if(!lod){for(let k=1;k<6;k++)box(m,a+k*6-0.06,b,a+k*6+0.06,e,H+0.06,H+0.07,c('#7d8698'));}
        for(const [p,q,s,t] of [[a-0.5,b-0.5,d+0.5,b],[a-0.5,e,d+0.5,e+0.5],[a-0.5,b,a,e],[d,b,d+0.5,e]]){box(m,p,q,s,t,H,H+0.85,c('#e8453a'),{top:c('#ffffff')});if(!lod)stat(p,q,s,t,0,1.3,'rail');}
        for(const [p,q] of [[a,b],[d,b],[a,e],[d,e],[(a+d)/2,b],[(a+d)/2,e]])box(m,p-0.25,q-0.25,p+0.25,q+0.25,H,5.2,c('#ffcf4a'));
        for(const [p,q,s,t] of [[a-1,b-1,d+1,b+0.6],[a-1,e-0.6,d+1,e+1],[a-1,b,a+0.6,e],[d-0.6,b,d+1,e]])box(m,p,q,s,t,5.2,6,c('#7a3fd0'),{bottom:true,top:c('#e8453a')});
        for(let k=0;k<5;k++)box(m,a,b+1+k*(e-b-2)/4-0.12,d,b+1+k*(e-b-2)/4+0.12,5.45,5.7,c('#c9d0dc'),{bottom:true});
        if(!lod)for(let k=0;k<18;k++)gl().box(X(a+1+k*2),5.1,Z(e+1.02),0.26,0.26,0.12,HOT[k%4]);});sign(r.n,194,5.62,153.1,0,9,0.75,'#d0342a','#fff4a8');}
    // 바이킹 · 목마 자리
    const swing=r=>{const [u,y,v]=r.piv,k=r.k;add(u,v,lod=>{const m=st();for(const s of [-1,1])for(const q of [-1,1])prkBeam(m,[X(u+q*7.5*k),H,Z(v+s*4.4*k)],[X(u),y,Z(v+s*2.6*k)],0.6*k,c('#c8452e'));prkBeam(m,[X(u),y,Z(v-2.9*k)],[X(u),y,Z(v+2.9*k)],0.8*k,c('#ffcf4a'));box(m,u-13*k,v-4.8*k,u+13*k,v+4.8*k,H,H+0.12,c('#9a7a52'));
        if(!lod){stat(u-13*k,v-4.8*k,u+13*k,v+4.8*k,0,2.4,'rail');for(let i=0;i<14;i++){const t=i/13;gl().box(X(u+lerp(-7.5,0,t)*k),lerp(H,y,t)+0.4,Z(v+lerp(4.4,2.6,t)*k+0.35),0.2,0.2,0.2,HOT[i%4]);gl().box(X(u+lerp(7.5,0,t)*k),lerp(H,y,t)+0.4,Z(v+lerp(4.4,2.6,t)*k+0.35),0.2,0.2,0.2,HOT[(i+1)%4]);}}});post(r,'#7a2a1c');};
    const merry=r=>{const [u,v]=r.c;add(u,v,lod=>{if(lod){prkCyl(st(),X(u),H,Z(v),r.r,r.r,4,10,c('#d98aa8'));prkCyl(st(),X(u),4,Z(v),r.r+0.6,0.4,3,10,c('#f3d06a'));}else circ(u,v,r.r+0.2,6,'rail');});post(r,'#8a2f5a');};S.fSwing=swing;S.fMerry=merry;
    swing(rides.find(q=>q.id==='viking'));merry(rides.find(q=>q.id==='merry'));
    // 롤러코스터: 궤도 · 승강장 · 울타리
    {const r=rides.find(q=>q.id==='comet');track(r,{col:'#e8455a',sec:railSec.map(q=>q&&[q[0],q[1],q[1]<-0.3?'#7a2a8a':'#e8455a']),tie:3,tieC:'#f2eef8',leg:11,legC:'#e6e2f0',bulb:true});
      add(196,90,lod=>{const m=st();for(const [a,b] of [[91.4,94.6],[85.6,88.6]]){box(m,180,a,212,b,H,1.1,c('#b8aed8'),{top:c('#e8e2f6')});if(!lod)stat(180,a,212,b,0,1.1,'rail');}for(const u of [181,196,211])for(const v of [86,94.2])box(m,u-0.25,v-0.25,u+0.25,v+0.25,H,5,c('#ffffff'));box(m,178,85,214,95.2,5,5.5,c('#7a2a8a'),{bottom:true,top:c('#b04ac0')});box(m,178,94.9,214,95.3,4.6,6.2,c('#ffcf4a'));});sign(r.n,196,5.4,95.45,0,14,1.3,'#3a1050','#ffd86a');
      fence(152,95.6,262,95.6,'#7a2a8a',1.6);fence(150,8,150,95.6,'#7a2a8a',1.6);fence(150,95.6,152,95.6,'#7a2a8a',1.6);post(r,'#5a1a72');}
    // 통나무 배: 물길 · 산 · 나무
    {const r=rides.find(q=>q.id==='flume');track(r,{col:'#8a6238',two:true,sec:[[-1.25,0.45],[-1.25,-0.5],[-1.0,-0.42],[1.0,-0.42],[1.25,-0.5],[1.25,0.45]],leg:9,legC:'#7a5a3a'});
      add(112,26,lod=>{const m=st();for(const [u,v,r0,h,cl] of [[118,27,12,13,'#8d7a5c'],[108,22,8,8,'#7d8a52'],[128,30,8,10,'#97835f'],[116,36,9,6,'#6f8a48'],[124,21,7,17,'#a08c68']])prkCyl(m,X(u),H,Z(v),r0,r0*0.28,h,lod?6:9,c(cl),c('#6f9a4a'));});
      add(106,84.5,lod=>{const m=st();box(m,94,82.6,122,85.4,H,0.75,c('#9a7447'),{top:c('#c49a62')});for(const u of [95,108,121])box(m,u-0.2,84.9,u+0.2,85.3,H,3.8,c('#6b4a2a'));box(m,93,79,123,86,3.8,4.2,c('#6f8a3a'),{bottom:true});});sign(r.n,108,4.6,86.1,0,10,1.0,'#3d2a14','#d8f08a');
      fence(68,86.4,150,86.4,'#6b4a2a',1.6);fence(68,8,68,86.4,'#6b4a2a',1.6);for(const [u,v] of [[72,30],[73,84],[88,60],[104,52],[92,70],[112,62],[126,54],[120,70],[104,66],[146,80],[145,12],[104,36],[86,34],[132,48]])palm(u,v,0.9+((u*7+v)%5)*0.09);post(r,'#3d5a1e');}
    // 대관람차 받침
    {const r=rides.find(q=>q.id==='wheel'),[u,y,v]=r.hub;add(u,v,lod=>{const m=st();for(const s of [-1,1]){for(const q of [-1,1])prkBeam(m,[X(u+q*15),H,Z(v+s*8.5)],[X(u),y,Z(v+s*3.4)],1.1,c('#f2f4fa'));if(!lod)for(const t of [0.3,0.6])prkBeam(m,[X(u-15*(1-t)),lerp(H,y,t),Z(v+s*lerp(8.5,3.4,t))],[X(u+15*(1-t)),lerp(H,y,t),Z(v+s*lerp(8.5,3.4,t))],0.5,c('#d9deea'));}
        prkBeam(m,[X(u),y,Z(v-3.8)],[X(u),y,Z(v+3.8)],1.6,c('#ffcf4a'));box(m,u-7,v-3,u+7,v+13,H,0.75,c('#8f97b0'),{top:c('#c5cce0')});if(!lod){for(const s of [-1,1])for(const q of [-1,1])circ(u+q*15,v+s*8.5,1,8);stat(u-7,v-3,u+7,v+13,0,2.2,'rail');}});post(r,'#1d4f7a');
      fence(4,98.6,8,98.6,'#5a4a8a',1.6);}
    // 귀신의 집: 겉은 낡은 집, 안은 어두운 미로 (u 10–40 · v 104–126)
    {const r=rides.find(q=>q.id==='ghost');add(25,115,lod=>{const m=st(),w=c('#4a4452'),h=3.4;const wall=(a,b,d,e,ext)=>{box(m,a,b,d,e,H,h,w);if(!lod)stat(a,b,d,e,0,h+0.4);void ext;};
        box(m,9.6,103.6,40.4,126.4,h,h+0.5,c('#332e3a'));for(const [k,y] of [[0.96,3.9],[0.66,5.1],[0.34,6.3]])box(m,25-15.4*k,115-11.4*k,25+15.4*k,115+11.4*k,y,y+1.2,c('#2b2833'));
        wall(9.6,125.7,12,126.4);wall(15.4,125.7,40.4,126.4);wall(9.6,103.6,40.4,104.3);wall(9.6,104.3,10.3,125.7);wall(39.7,104.3,40.4,105.8);wall(39.7,109.2,40.4,125.7);wall(10.3,118.5,35.4,118.9);wall(14.6,111.3,39.7,111.7);
        for(const [u,v] of [[20,122.4],[27.5,121.2],[23,115],[31,116.6],[20,108.6],[29,107.4]])wall(u-0.35,v-0.9,u+0.35,v+0.9);
        if(lod)return;const g=gl();const dk=(f)=>new THREE.Color(0.05*f,0.045*f,0.075*f);
        // 안쪽 면 (불빛 계산 없이 어둡게)
        g.flat(X(10.3),Z(104.3),X(39.7),Z(125.7),H+0.05,dk(0.9));g.face(X(10.3),h-0.02,Z(104.3),1,0,0,0,0,1,29.4,21.4,dk(0.5));
        const inn=(a,b,d,e,k)=>{box(g,a,b,d,e,H,h-0.03,dk(k),{noTop:true});};
        inn(10.3,125.62,12,125.7,1.3);inn(15.4,125.62,39.7,125.7,1.3);inn(10.3,104.3,39.7,104.38,1.3);inn(10.3,104.3,10.38,125.7,1.5);inn(39.62,109.2,39.7,125.7,1.5);inn(39.62,104.3,39.7,105.8,1.5);inn(10.3,118.42,35.48,118.98,1.4);inn(14.52,111.22,39.7,111.78,1.4);
        for(const [u,v] of [[20,122.4],[27.5,121.2],[23,115],[31,116.6],[20,108.6],[29,107.4]])inn(u-0.42,v-0.97,u+0.42,v+0.97,1.1);
        for(const [u,v,k] of [[17,118.35,0],[30,118.35,0],[37,111.85,1],[24,111.85,1],[18,111.15,0],[33,111.15,0]])g.box(X(u),2.1,Z(v+(k?0.05:-0.02)),0.16,0.3,0.1,new THREE.Color(1.6,0.7,0.15));
        for(const [u,v] of [[13,121],[34,123],[37.5,114.5],[13,113.5],[26,109]]){g.box(X(u),0.55,Z(v),0.9,0.8,0.5,dk(3));g.box(X(u),1.3,Z(v),0.5,0.7,0.2,dk(4));}
        g.box(X(13.7),3.0,Z(126.45),3.2,0.18,0.1,new THREE.Color(0.4,1.8,0.5));});sign(r.n,25,4.7,126.95,0,9,1.2,'#1a1420','#9dff8a');sign('나가는 곳',40.5,3.05,107.5,1,2.6,0.6,'#1a1420','#9dff8a');post(r,'#241a30');}
    // 무대 (거리 공연)
    add(106,100,lod=>{const m=st();box(m,101,97,111,103,H,0.55,c('#8a4a7a'),{top:c('#c98ab8')});for(const u of [101.4,110.6])box(m,u-0.2,97.2,u+0.2,97.6,H,5,c('#ffcf4a'));box(m,101,97.1,111,97.7,4.4,5.4,c('#e8559a'));if(!lod){for(let k=0;k<10;k++)gl().box(X(101.5+k),4.3,Z(97.8),0.22,0.22,0.22,HOT[k%4]);stat(101,97,111,103,0,0.9,'rail');}});sign('구름별 거리 공연',106,4.95,97.75,0,8.6,0.85,'#7a1f5a','#ffe9a8');S.stage=[X(106),Z(100)];
    for(const [u,v] of [[118,146],[150,146],[98,110],[170,122],[98,142],[170,150],[60,100],[92,184],[46,184],[236,150],[228,106],[62,136],[118,170],[150,170],[118,192],[150,192],[122,109],[146,109],[110,206],[158,206],[210,162],[40,150],[84,148],[30,96],[190,104],[60,166]])lamp(u,v,(u*3)%6);
    for(const [u,v] of [[106,144],[162,144],[118,96],[150,96],[54,112],[56,132],[92,112],[228,156],[250,186],[180,188],[66,180],[94,194],[10,136],[258,120],[14,194],[60,194],[172,192],[210,190],[8,92],[62,94],[10,20],[60,14],[12,42],[60,30],[156,72],[176,30],[200,28],[222,56],[202,40],[256,90]])tree(u,v,0.9+((u*3+v)%4)*0.1);
    for(const [u,v,q] of [[122,142,1],[146,142,1],[96,122,0],[172,116,0],[60,150,1],[90,150,1],[224,146,0],[214,162,1]])bench(u,v,q);
    S.loops=[[[126,194],[127,152],[114,138],[110,120],[116,107],[134,100],[152,104],[159,118],[155,138],[141,152],[142,194]],
      [[102,106],[94,106],[60,103],[47,104],[47,130],[50,138],[66,139],[94,139],[100,128]],[[98,152],[66,153],[36,146],[34,180],[40,194],[66,186],[98,184]],
      [[166,110],[200,112],[226,110],[227,140],[222,158],[200,160],[170,160],[168,130]],[[54,99],[36,92],[12,95],[30,97]]];
    S.parade=S.loops[0];
  }else if(S.k==='old'){
    S.gate=90;S.vert=true;S.inner=(u,v)=>u<90&&u>4&&v>4&&v<D-4;
    zone(3.5,3.5,W-3.5,D-3.5,'#dcc8a0');zone(4,4,40,D-4,'#ffffff','grass',1);zone(16,18,44,46,'#e6cfa8','side',2);zone(16,82,44,108,'#e6cfa8','side',2);
    for(const [a,b,d,e] of [[4,4,90,4],[4,D-4,90,D-4],[4,4,4,D-4],[90,4,90,50],[90,D-50,90,D-4]])fence(a,b,d,e,'#b5475a',2);
    gate(90,D/2,true,'#d8583a',S.name);lot(96,8,W-8,50);lot(96,D-50,W-8,D-8);
    for(const r of rides){if(r.ty==='merry')add(r.c[0],r.c[1],lod=>{if(lod){prkCyl(st(),X(r.c[0]),H,Z(r.c[1]),r.r,r.r,4,10,c('#d98a6a'));prkCyl(st(),X(r.c[0]),4,Z(r.c[1]),r.r+0.6,0.4,2.6,10,c('#e8b84a'));}else circ(r.c[0],r.c[1],r.r+0.2,6,'rail');});
      if(r.ty==='cups')add(r.c[0],r.c[1],lod=>{prkCyl(st(),X(r.c[0]),H,Z(r.c[1]),r.r+0.5,r.r+0.5,0.25,lod?8:20,c('#b86a5a'),c('#e0a890'));if(!lod)circ(r.c[0],r.c[1],r.r+0.5,1.6,'rail');});
      if(r.ty==='swing'){const [u,y,v]=r.piv,k=r.k;add(u,v,lod=>{const m=st();for(const s of [-1,1])for(const q of [-1,1])prkBeam(m,[X(u+q*7.5*k),H,Z(v+s*4.4*k)],[X(u),y,Z(v+s*2.6*k)],0.5*k,c('#3f7ba8'));prkBeam(m,[X(u),y,Z(v-2.9*k)],[X(u),y,Z(v+2.9*k)],0.7*k,c('#ffcf4a'));box(m,u-13*k,v-4.8*k,u+13*k,v+4.8*k,H,H+0.12,c('#9a7a52'));if(!lod)stat(u-13*k,v-4.8*k,u+13*k,v+4.8*k,0,2.4,'rail');});}
      if(r.ty==='train'){track(r,{col:'#c8a24a',sec:[[-0.5,0],[0.5,0],[0.5,-0.3,'#8a6a2a'],[-0.5,-0.3,'#8a6a2a'],[-0.5,0,'#8a6a2a']],leg:8,legC:'#d8d0bc',legStat:true});add(50,14,lod=>{const m=st();box(m,42,12.4,58,15.4,2.4,2.7,c('#b5475a'),{bottom:true,top:c('#e6cfa8')});for(const u of [42.4,57.6])for(const v of [12.7,15.1])box(m,u-0.15,v-0.15,u+0.15,v+0.15,H,2.4,c('#d8d0bc'));for(let k=0;k<8;k++)box(m,46+k*0.6,15.4+0,46.6+k*0.6,16.6,H,0.4+k*0.28,c('#cbb68c'));if(!lod)stat(45.8,15.3,51,16.7,0,2.4,'rail');});}
      if(/swing|merry|cups|train/.test(r.ty))post(r,'#8a3a22');}
    // 오락 부스 셋
    for(const [r,w,cl,n] of [[rides.find(q=>q.id==='shoot'),8,'#c8453a'],[rides.find(q=>q.id==='ring'),8,'#3a7bc8'],[rides.find(q=>q.id==='claw'),6,'#8a4ac8']]){const u=r.bt[0],v=r.ty==='claw'?27:27;void n;add(u,v-2,lod=>{const m=st(),a=u-w/2,b=u+w/2;box(m,a,v-5,b,v-4.7,H,3.6,c('#f2e2c0'));box(m,a,v-5,a+0.3,v+0.6,H,3.6,c(cl));box(m,b-0.3,v-5,b,v+0.6,H,3.6,c(cl));box(m,a-0.3,v-5.2,b+0.3,v+1.3,3.6,4,c(cl),{bottom:true});
        if(r.ty!=='claw')box(m,a+0.3,v+0.2,b-0.3,v+0.7,H,1.05,c('#a8743a'),{top:c('#e0b070')});if(lod)return;stat(a,v-5,b,v+0.8,0,3.8);const g=gl();for(let k=0;k<w*2;k++)g.box(X(a+0.25+k*0.5),3.5,Z(v+1.35),0.18,0.18,0.12,HOT[k%4]);g.box(X(u),3.45,Z(v-2),w-1.2,0.08,0.3,new THREE.Color(1.8,1.6,1.2));
        for(let k=0;k<w*8;k++){}});sign(r.n,u,3.95,v+1.36,0,w-1,0.75,cl,'#fff4c8');}
    shop(20,64,9,11,3.8,'#f2d8b0','#d8583a',1,'번데기 · 솜사탕','park_snack');shop(62,72,10,6,3.8,'#e8c8a8','#3f7ba8',2,'추억의 문방구','park_gift');
    for(const [a,b,d,e] of [[84,64,28,40],[84,64,28,84],[84,64,60,34],[84,64,60,92]])bulbs(a,b,d,e,5.4,22,HOT);add(84,60,lod=>{if(!lod){box(st(),83.8,59.8,84.2,60.2,H,5.6,c('#8a6a4a'));circ(84,60,0.25,5.6,'pole');}});
    for(const [u,v] of [[46,56],[78,48],[78,82],[44,112],[88,56],[88,72],[46,34],[60,64],[40,90]])lamp(u,v,(u*3)%6);for(const [u,v] of [[8,8],[8,56],[8,74],[8,120],[44,24],[42,120],[88,12],[86,120],[66,60],[52,72],[40,60],[118,64],[102,64]])tree(u,v,0.95);for(const [u,v,q] of [[56,44,1],[70,44,1],[52,82,1],[72,82,1],[34,60,0]])bench(u,v,q);
    S.loops=[[[80,57],[74,39],[54,38],[42,48],[38,52],[36,76],[44,82],[54,87],[74,87],[80,72]]];
  }else{
    S.gate=160;S.inner=(u,v)=>v<160&&u>4&&u<W-4&&v>4;
    zone(3.5,3.5,W-3.5,D-3.5,'#e6e2d4');zone(4,4,W-4,160,'#f0dfb8','side',1);zone(4,136,W-4,160,'#d9e4e6','side',2);zone(26,88,94,116,'#ffffff','grass',2);zone(160,86,W-4,142,'#b8b0a4','side',2);
    for(const [a,b,d,e] of [[4,4,W-4,4],[4,4,4,160],[W-4,4,W-4,160],[4,160,85,160],[113,160,W-4,160]])fence(a,b,d,e,'#2f9fb8',2.2);
    gate(99,160,false,'#2aa8c8',S.name);lot(8,168,84,D-6);lot(114,168,W-8,D-6);
    // 풀 바닥색 (물낯은 화면 쪽에서 움직이는 물로 덮는다) + 테두리
    const rim='#ffffff',wc=c('#3fc4d8');
    add(47,40,lod=>{box(st(),10,14,84,66,H,H+0.02,wc);if(!lod){box(st(),9,12.6,85,14,H,H+0.9,c('#d8ecef'));for(const u of [9,84])box(st(),u,14,u+1,60,H,H+0.22,c(rim));stat(9,12.6,85,14,0,1.4,'rail');for(let k=0;k<7;k++)box(st(),14+k*10.5,12.5,20+k*10.5,14.05,H+0.2,H+0.75,c('#2a7f94'));}});sign('파도 풀',47,2.2,13,0,10,1.5,'#1c7f9c','#ffffff');
    add(47,12.9,lod=>{for(const u of [41,53])box(st(),u-0.15,12.7,u+0.15,13,H,3,c('#ffffff'));if(!lod)box(st(),40.8,12.72,53.2,12.98,1.4,3,c('#ffffff'));});
    {const n=48,oi=prkOval(60,102,38,16,12,n),oo=prkOval(60,102,44,22,18,n);for(let q=0;q<4;q++){const m0=oo[Math.min(n-1,q*12+6)];add(m0[0],m0[2],lod=>{for(let k=q*12;k<q*12+12;k++){const a=oo[k],b=oo[(k+1)%n],d=oi[(k+1)%n],e=oi[k],p=(w,y)=>[X(w[0]),y,Z(w[2])];prkQuad(st(),p(a,H+0.02),p(b,H+0.02),p(d,H+0.02),p(e,H+0.02),wc);if(!lod){prkBeam(st(),p(a,H+0.1),p(b,H+0.1),0.5,c(rim));prkBeam(st(),p(e,H+0.1),p(d,H+0.1),0.5,c(rim));}}});}}
    add(150,70.5,lod=>{box(st(),113,62,187,79,H,H+0.02,wc);if(!lod){box(st(),112.4,79,187.6,79.5,H,H+0.2,c(rim));box(st(),112.4,61.5,113,79,H,H+0.2,c(rim));box(st(),187,61.5,187.6,79,H,H+0.2,c(rim));}});
    // 어린이 물놀이장: 버섯 분수 · 물통 · 꼬마 미끄럼틀
    add(140,104,lod=>{const m=st(),x=X(140),z=Z(104);prkCyl(m,x,H,z,12.4,12.4,0.03,lod?10:28,c('#6fd8e2'),c('#6fd8e2'));if(lod)return;for(let k=0;k<28;k++){const a=k/28*6.283,b=(k+1)/28*6.283;prkBeam(m,[x+Math.sin(a)*12.2,H+0.08,z+Math.cos(a)*12.2],[x+Math.sin(b)*12.2,H+0.08,z+Math.cos(b)*12.2],0.4,c(k%2?'#ffd24a':'#ff7a6a'));}
      prkCyl(m,x,H,z,0.35,0.35,3,8,c('#ffffff'));prkCyl(m,x,3,z,2.6,0.4,1.1,12,c('#ff5a6a'));for(let k=0;k<6;k++)prkBlob(m,x+Math.sin(k)*1.5,3.6,z+Math.cos(k)*1.5,0.3,c('#ffffff'));circ(140,104,0.4,3,'pole');
      for(const [u,v] of [[133,99],[147,109]]){box(m,u-0.12,v-0.12,u+0.12,v+0.12,H,4.4,c('#2f7fe0'));prkCyl(m,X(u),4,Z(v),0.5,0.9,1.1,10,c('#ffd24a'));circ(u,v,0.2,4,'pole');}
      box(m,144,96.6,145.6,98.2,H,1.7,c('#58b858'));for(let k=0;k<6;k++)box(m,144.2,98.2+k*0.5,145.4,98.7+k*0.5,1.3-k*0.22,1.45-k*0.22,c('#ffb03a'));stat(144,96.6,145.6,101,0,1.7,'rail');});sign('어린이 물놀이장',140,2.4,117.3,0,7,1.0,'#e8655a','#ffffff');add(140,117.1,lod=>{if(!lod)for(const u of [137,143]){box(st(),u-0.1,117,u+0.1,117.2,H,2.8,c('#ffffff'));}});
    // 온천: 바위 둘레 + 정자
    for(const [a,b,r] of [[174,98,6],[184,115,5],[174,132,6]])add(a,b,lod=>{const m=st();prkCyl(m,X(a),H,Z(b),r,r,0.03,lod?8:20,c('#7fb8a8'),c('#7fb8a8'));if(lod)return;const n=Math.round(r*3);for(let k=0;k<n;k++){const t=k/n*6.283;if(Math.abs(Math.sin(t/2))<0.16)continue;prkBlob(m,X(a)+Math.sin(t-1.57)*(r+0.3),H+0.1,Z(b)+Math.cos(t-1.57)*(r+0.3),0.62+(k%3)*0.14,c(['#7d7770','#918a80','#6a655f'][k%3]),0.7);}});
    add(166,115,lod=>{const m=st();for(const [p,q] of [[-3,-3],[3,-3],[-3,3],[3,3]])box(m,166+p-0.18,115+q-0.18,166+p+0.18,115+q+0.18,H,3,c('#7a4a30'));for(const [k,y] of [[1,3],[0.6,3.6],[0.22,4.2]])box(m,166-4*k,115-4*k,166+4*k,115+4*k,y,y+0.65,c('#3a4448'),{bottom:true});if(!lod)for(const [p,q] of [[-3,-3],[3,-3],[-3,3],[3,3]])circ(166+p,115+q,0.22,3,'pole');});sign('노천 온천',166,2.75,119.05,0,4.4,0.8,'#3a2a20','#ffd8a0');
    // 미끄럼틀 탑 + 물길
    add(160,22,lod=>{const m=st();for(const a of [153,160,167])for(const b of [18,27])box(m,a-0.3,b-0.3,a+0.3,b+0.3,H,16.4,c('#e8eef2'));for(const y of [4,8,12,16])box(m,152.4,17.4,167.6,27.6,y,y+0.3,c(y===16?'#f2b81c':'#c8d4da'),{bottom:true});
      for(let f=0;f<4;f++){const s=f%2?-1:1;for(let k=0;k<(lod?1:8);k++){const t=(k+0.5)/8;box(m,160+s*(-6+12*t)-0.75,16.2,160+s*(-6+12*t)+0.75,17.4,H+f*4+t*3.8,H+f*4+t*3.8+0.3,c('#2f9fe0'));}}
      prkCyl(m,X(160),19.4,Z(22),8.6,0.3,4,8,c('#ff7a4a'));for(const a of [153,167])for(const b of [18,27])box(m,a-0.2,b-0.2,a+0.2,b+0.2,16.3,19.4,c('#e8eef2'));if(!lod)stat(152.4,16,167.6,27.6,0,20);});sign('물보라 미끄럼 탑',160,14.6,27.75,0,11,1.4,'#e85a2a','#ffffff');
    for(const r of rides)if(r.ty==='slide'){track(r,{col:r.col,two:true,sec:[[-0.95,0.7],[-0.85,0.15],[-0.45,-0.25],[0.45,-0.25],[0.85,0.15],[0.95,0.7]],leg:10,legC:'#e8eef2',low:true});SG.push({t:r.n,x:r.x,y:2.5,z:r.z+2.35,f:2,w:4.6,h:0.8,bg:'#1c5f8c',fg:'#ffffff'});}
    // 건물: 탈의실 · 매점 · 튜브 대여 · 온천 매점
    shop(68,148,22,10,4.4,'#dff0f2','#2aa8c8',2,'탈의실 · 샤워장',null);S.locker=[X(68),Z(141.2)];shop(130,148,22,10,4.4,'#fff0d8','#ff7a4a',2,'물보라 매점','park_wet');shop(178,150,14,8,3.8,'#e8d8c0','#7a4a30',2,'온천 찻집','park_food','tile');
    // 선베드 · 파라솔
    const PC=['#ff6a5a','#ffd24a','#4ab8e8','#7ad07a','#ff9ad0'];const bed=(u,v,k)=>{add(u,v,lod=>{if(lod)return;const m=st();for(const s of [-1.1,1.1]){box(m,u+s-0.35,v-1,u+s+0.35,v+0.5,H+0.28,H+0.38,c('#ffffff'));const A=[X(u+s-0.35),H+0.38,Z(v+0.5)],B=[X(u+s+0.35),H+0.38,Z(v+0.5)],E=[X(u+s+0.35),H+0.95,Z(v+1.1)],F=[X(u+s-0.35),H+0.95,Z(v+1.1)];prkQuad(m,A,B,E,F,c('#ffffff'));prkQuad(m,F,E,B,A,c(PC[k%5]));box(m,u+s-0.3,v-0.9,u+s+0.3,v-0.8,H,H+0.3,c('#b8c4c8'));}
        box(m,u-0.05,v-0.05,u+0.05,v+0.05,H,2.5,c('#f0f0f0'));for(let q=0;q<8;q++){const a=q/8*6.283,b=(q+1)/8*6.283,O=[X(u),2.75,Z(v)],P0=[X(u)+Math.sin(a)*1.7,2.2,Z(v)+Math.cos(a)*1.7],P1=[X(u)+Math.sin(b)*1.7,2.2,Z(v)+Math.cos(b)*1.7],cl=q%2?c('#ffffff'):c(PC[k%5]);prkQuad(m,O,P0,P1,O,cl);prkQuad(m,O,P1,P0,O,cl);}
        stat(u-1.5,v-1,u+1.5,v+1,0,0.7,'bench');});S.beds.push([X(u-1.1),Z(v-0.2)],[X(u+1.1),Z(v-0.2)]);};
    let kb=0;for(let u=14;u<84;u+=7.6)bed(u,70.6,kb++);for(let u=118;u<156;u+=7.4)bed(u,122,kb++);for(let u=40;u<86;u+=9)bed(u,102,kb++);
    for(const [u,v] of [[8,68],[86,62],[88,20],[7,20],[108,76],[110,56],[108,40],[32,96],[52,95],[74,95],[88,108],[34,110],[62,110],[156,92],[156,134],[10,132],[36,133],[86,133],[112,133],[160,146],[190,86],[190,128],[8,152],[48,152],[152,154]])palm(u,v,1+((u*5+v)%4)*0.1);
    for(const [u,v] of [[108,100],[88,72],[8,100],[108,136],[60,134],[150,118],[162,100],[44,8],[91,152],[107,152],[20,72],[70,72],[110,64],[128,132],[178,142]])lamp(u,v,(u*3)%6);
    S.loops=[[[99,150],[109,132],[110,100],[109,82],[96,73.5],[88,75],[50,75.5],[10,76],[9,100],[9,128],[40,130],[90,131]],[[112,86],[126,84],[156,84],[158,106],[156,126],[126,128],[110,126]]];
  }
  return P;}
function genPrk(B){const S=B.prk,lod=!!(CUR&&CUR.lod);prkPlan(S);if(lod)CUR.statTo='lod';
  const cx0=B.i===S.i0?S.x0:rc(B.i),cx1=B.i===S.i0+S.n-1?S.x1:rc(B.i+1),cz0=B.j===S.j0?S.z0:rc(B.j),cz1=B.j===S.j0+S.m-1?S.z1:rc(B.j+1),st=LB('stat',B.cx,B.cz),s4=1/2.6;
  if(cz1===S.z1)st.face(cx0,0,S.z1,1,0,0,0,1,0,cx1-cx0,SIDE_H,COL.curb);if(cz0===S.z0)st.face(cx1,0,S.z0,-1,0,0,0,1,0,cx1-cx0,SIDE_H,COL.curb);
  if(cx1===S.x1)st.face(S.x1,0,cz1,0,0,-1,0,1,0,cz1-cz0,SIDE_H,COL.curb);if(cx0===S.x0)st.face(S.x0,0,cz0,0,0,1,0,1,0,cz1-cz0,SIDE_H,COL.curb);
  const fl=(u0,v0,u1,v1,col,ly,y)=>{const a=Math.max(cx0,S.x0+u0),b=Math.min(cx1,S.x0+u1),d=Math.max(cz0,S.z0+v0),e=Math.min(cz1,S.z0+v1);if(b-a<0.01||e-d<0.01)return;
    if(ly==='grass')LB('grass',B.cx,B.cz).face(a,y,e,1,0,0,0,0,-1,b-a,e-d,col,1/8,1/8,a/8,-e/8);else if(ly==='lot')st.flat(a,d,b,e,y,COL.lot);else LB('side',B.cx,B.cz).face(a,y,e,1,0,0,0,0,-1,b-a,e-d,col,s4,s4,a*s4,-e*s4);};
  fl(0,0,S.W,S.D,WHITE,'side',SIDE_H);for(const g of S.G)fl(g[0],g[1],g[2],g[3],g[4],g[5],SIDE_H+0.008+0.008*g[6]);
  for(const [x,z,f] of S.P)if(x>=cx0&&x<cx1&&z>=cz0&&z<cz1)f(lod);
  if(lod)CUR.statTo=null;}
function roadMedian(i,j,di,dj,sp,v,c0,sA,sB,eA,eB){if(v&&busGridHas(i,dj>0?j:j-1))return;
  const ib=i+di,jb=j+dj,bridge=v&&j>=RJ0&&j<=RJ1;
  const nA=eA>0?(armXwalk(i,j,di,dj)?5.2:1.5):0,nB=eB>0?(armXwalk(ib,jb,-di,-dj)?5.2:1.5):0;
  for(const [a,b] of medianRanges(i,j,v,sA+nA,sB-nB,c0))medianPiece(i,j,di,dj,sp,v,c0,a,b,bridge);
}
function medianPiece(i,j,di,dj,sp,v,c0,a,b,bridge){
  const L=b-a;if(L<2)return;
  const m=(a+b)/2,cx=v?c0:m,cz=v?m:c0,st=LB('stat',cx,cz);
  const box=(s,len,w,y0,h,col,o)=>st.box(v?c0:s,y0+h/2,v?s:c0,v?w:len,h,v?len:w,col,o);
  let body;
  if(bridge){box(m,L,0.62,0,0.32,MEDC.concD,{top:MEDC.conc});box(m,L,0.3,0.32,0.53,MEDC.conc);
    body=new Body({shape:'box',hw:v?0.32:L/2,hl:v?L/2:0.32,x:cx,z:cz,h:0.85,kind:'median',static:true});}
  else{const hwm=sp.med-0.25,step=(L-1.2)/Math.max(1,Math.round((L-1.2)/8));   // 모습은 src/bed.js 가 충돌 몸을 보고 그린다
    body=new Body({shape:'box',hw:v?hwm:L/2,hl:v?L/2:hwm,x:cx,z:cz,h:0.8,kind:'median',static:true});body.carOnly=true;body.hedge=[v?1:0,a+0.6,step];if(!CUR)BED0.push(body);}
  addStatic(body);
}
function streetTree(x,z,s,rd){const sp=trStreetSp(rd),H=trPut(x,SIDE_H,z,8.6*s/0.8*TR_H[sp],sp);if(CUR&&CUR.lod)return;
  addStatic(new Body({shape:'circle',r:0.3*s,x,z,y:0,h:8,kind:'tree',static:true})).tH=H;}
const TREE_T=new Set(['city','tower','apt','villa','lot','tower63','supertall']);
function streetTrees(i,j,di,dj){
  const sp=laneSpec(i,j,di,dj);if(sp.k<2)return;
  const v=dj!==0,ib=i+di,jb=j+dj,c0=v?rc(i):rc(j),sA=(v?rc(j):rc(i))+(v?nodeHZ(i,j):nodeHX(i,j)),sB=(v?rc(jb):rc(ib))-(v?nodeHZ(ib,jb):nodeHX(ib,jb)),sm=(v?rc(j)+rc(jb):rc(i)+rc(ib))/2;
  for(const side of [1,-1]){const B=v?getBlock(side>0?i:i-1,j):getBlock(i,side>0?j:j-1);if(!B||!B.land||!TREE_T.has(B.type))continue;
    const lat=c0+side*(sp.hw+1.0);
    for(let s=sA+8;s<sB-7;s+=15){if(Math.abs(s-sm-14)<3||Math.abs(s-sm+14)<3)continue;streetTree(v?lat:s,v?s:lat,0.8,v?i:j+1000);}}
}
const BUSC={frame:C('#4a5560'),roof:C('#3d6fae'),glass:C('#8fa7b5'),bench:C('#9a7a52'),pole:C('#2e5fb0'),sign:C('#e9eef2')};
function busStops(i,j,di,dj){
  const sp=laneSpec(i,j,di,dj);if(!sp.bus)return;
  const v=dj!==0,ib=i+di,jb=j+dj,c0=v?rc(i):rc(j),sA=(v?rc(j):rc(i))+(v?nodeHZ(i,j):nodeHX(i,j)),sB=(v?rc(jb):rc(ib))-(v?nodeHZ(ib,jb):nodeHX(ib,jb));
  if(sB-sA<40)return;
  for(const dir of [1,-1]){if(hash2(i*3+dir+1,j*3+di,88)>0.55)continue;
    const dx=v?0:dir,dz=v?dir:0,rx=-dz,rz=dx,side=v?rx:rz,s=dir>0?sA+16:sB-16;
    const B=v?getBlock(side>0?i:i-1,j):getBlock(i,side>0?j:j-1);if(!B||!B.land||B.real||B.type==='hill'||B.type==='water')continue;
    const P=(lat,al)=>{const l=c0+side*(sp.hw+lat);return v?[l,al]:[al,l];};
    const st=LB('stat',...P(2.4,s)),L=5.2;
    const bx=(lat,al0,al1,y0,y1,w,col,o)=>{const [x,z]=P(lat,(al0+al1)/2);st.box(x,(y0+y1)/2,z,v?w:al1-al0,y1-y0,v?al1-al0:w,col,o);};
    bx(3.25,s-L/2,s+L/2,SIDE_H,SIDE_H+2.5,0.12,BUSC.glass,{top:BUSC.frame});                 // 뒷판
    for(const e of [-1,1])bx(3.25,s+e*L/2-0.08,s+e*L/2+0.08,SIDE_H,SIDE_H+2.7,0.16,BUSC.frame); // 기둥
    bx(2.5,s-L/2-0.2,s+L/2+0.2,SIDE_H+2.65,SIDE_H+2.82,1.9,BUSC.frame,{top:BUSC.roof});       // 지붕
    bx(2.9,s-1.8,s+1.8,SIDE_H+0.42,SIDE_H+0.5,0.45,BUSC.bench);                                // 의자
    bx(0.45,s+L/2+0.6,s+L/2+0.72,SIDE_H,SIDE_H+3.0,0.12,BUSC.pole);bx(0.45,s+L/2+0.45,s+L/2+0.87,SIDE_H+2.4,SIDE_H+3.1,0.5,BUSC.sign,{top:BUSC.pole}); // 표지판
    for(let q=0;q<5;q++){const a=hash2(i*7+q,j*5+dir,221),b=hash2(i*7+q,j*5+dir,222);if(b>.72)continue;const al=s-L/2+0.4+a*(L-2.8),[qx,qz]=P(3.186-q*0.0058,al),sk=a>.7;grmPaper(st,qx,SIDE_H+1.05+b*1.25,qz,v?0:-side,v?side:0,sk?.17:.21,sk?.085:.3,sk?16+Math.floor(b*10.9):[0,1,4,6,7,8,12,15][Math.floor(b*10.9)],(a*7%1-.5)*(b<.15?.9:.22));}
    if(!ADL_OFF)adlBusStop(st,P,s,L,v,side,i,j,dir);else{const [x,z]=P(3.17,s+L/2-1.1);const gl=LB('glow',x,z),gc=new THREE.Color(1.6,1.5,1.25);   // 광고판 불빛 (안쪽 면)
      if(v)gl.face(x-side*0.0,SIDE_H+0.5,z-side*0.8,0,0,side,0,1,0,1.6,1.7,gc);else gl.face(x+side*0.8,SIDE_H+0.5,z,-side,0,0,0,1,0,1.6,1.7,gc);}
    const [wx,wz]=P(3.25,s);addStatic(new Body({shape:'box',hw:v?0.1:L/2,hl:v?L/2:0.1,x:wx,z:wz,h:2.6,kind:'bench',static:true}));{const [sx,sz]=P(2.96,s);addStatic(new Body({shape:'box',hw:v?0.28:1.8,hl:v?1.8:0.28,x:sx,z:sz,h:0.62,kind:'bench',static:true}));}   // 의자도
    const [px,pz]=P(0.45,s+L/2+0.66);addStatic(new Body({shape:'circle',r:0.1,x:px,z:pz,h:3,kind:'pole',static:true}));}
}
function gLamp(x,z,a){if(!inRealZ(x,z))addLamp(x,z,a);}
function genRoads2(Cq,lod){
  const {i0,j0}=Cq,iN=Math.min(NB,i0+CH-1),jN=Math.min(NB,j0+CH-1);
  // 도로 · 교차로 · 횡단보도 · 가로등 · 가로수
  for(let i=i0;i<=iN;i++)for(let j=j0;j<=jN;j++){
    const alt=(i+j)%2?14:-14;
    if(j<NB&&roadSeg(i,j,0,1)){const x=rc(i),zm=(rc(j)+rc(j+1))/2,sp=laneSpec(i,j,0,1),hw=sp.hw;
      if(!inOldV(i,j)){roadSegDraw(i,j,0,1);
        if(!lod){if(isLand(x+hw+0.7,zm+alt)||onDeck(x,zm+alt))gLamp(x+hw+0.7,zm+alt,-Math.PI/2);
          if(isLand(x-hw-0.7,zm-alt)||onDeck(x,zm-alt))gLamp(x-hw-0.7,zm-alt,Math.PI/2);
          if(sp.k<2&&i<NB&&hash2(i,j,21)<0.5){const bl=getBlock(i,j);if(bl&&(bl.type==='city'||bl.type==='tower'))addTree(x+hw+3.0,zm-alt*0.2,0.7);}
          streetTrees(i,j,0,1);busStops(i,j,0,1);}}
      else if(!lod){const a=i-OI0;   // 구도심 가장자리 도로의 바깥쪽 가로등
        if(a===9)gLamp(x+hw+0.7,zm+alt,-Math.PI/2);if(a===0)gLamp(x-hw-0.7,zm-alt,Math.PI/2);}}
    if(i<NB&&roadSeg(i,j,1,0)){const z=rc(j),old=inOldH(i,j),b=j-OI0,hw=roadHW(i,j,1,0);
      if(!old)roadSegDraw(i,j,1,0);
      if(!lod){const xm=(rc(i)+rc(i+1))/2;
        if(!old&&j!==RJ0&&isLand(xm-alt,z+hw+0.7))gLamp(xm-alt,z+hw+0.7,Math.PI);
        if((!old||b===0)&&isLand(xm+alt,z-hw-0.7))gLamp(xm+alt,z-hw-0.7,0);
        if(!old){streetTrees(i,j,1,0);busStops(i,j,1,0);}}}
    if(!nodeOK(i,j))continue;
    const old=inOldN(i,j),a=i-OI0,b=j-OI0;if(old&&a>0&&a<9&&b>0&&b<9)continue;
    const x=rc(i),z=rc(j),hx=nodeHX(i,j),hz=nodeHZ(i,j);
    // 교차로: 만나는 두 도로 폭만큼 (다리 중간처럼 한 방향만 지나가는 노드는 구간이 이어서 덮는다)
    if(!old&&hx>0&&hz>0)LB('inter',x,z).face(x-hx,0,z+hz,1,0,0,0,0,-1,hx*2,hz*2,WHITE,1/12,1/12,(i*0.31)%1,(j*0.47)%1);
    if(lod)continue;
    const xm=LB('stat',x,z);
    for(const [di,dj] of DIRS4){if(!armXwalk(i,j,di,dj))continue;
      const sp=laneSpec(i,j,di,dj),c0=sp.xw[0],c1=sp.xw[1],e=di?hx:hz,n=Math.floor((sp.hw-0.4)/1.05);
      for(let q=-n;q<=n;q++){const o=q*1.05;
        if(dj)xm.flat(x+o-0.35,dj<0?z-e-c1:z+e+c0,x+o+0.35,dj<0?z-e-c0:z+e+c1,0.02,COL.xwalk);
        else xm.flat(di<0?x-e-c1:x+e+c0,z+o-0.35,di<0?x-e-c0:x+e+c1,z+o+0.35,0.02,COL.xwalk);}}
  }
}
function genRoads(Cq,lod){return genRoads2(Cq,lod);}
const THR_OFF=/nothru/.test(location.hash),THR_L=[['stat',.07],['ssign',.07],['store',.07],['rstore',.07],['front',.07],['sch',.1],['wall',.17]],THR_C=.12,THR_H=[.5,.68,.9,1.14,1.4],THR_N={n:0,ms:0};
let thrA=null,thrB=null;
function thruFrom(PS,X0,Z0,W,H,st,no){
  const N=W*H;if(!thrA||thrA.length<N){thrA=new Uint8Array(N);thrB=new Uint8Array(N);}const hi=thrA,an=thrB,cells=[],wall=[];
  for(const [P,m] of PS){const i0=cells.length;
    const mark=(x,z,y,a)=>{const i=Math.floor((x-X0)/THR_C),j=Math.floor((z-Z0)/THR_C);if(i<0||j<0||i>=W||j>=H)return;const k=j*W+i,q=Math.min(254,Math.ceil(y*100));if(!hi[k]){hi[k]=q;an[k]=a;cells.push(k);}else{if(q>hi[k])hi[k]=q;if(!an[k])an[k]=a;}};
    for(let t=0;t+8<P.length;t+=9){const ay=P[t+1],by=P[t+4],cy=P[t+7],y0=Math.min(ay,by,cy),y1=Math.max(ay,by,cy);if(y1<.47||y0>1.45)continue;
      const ax=P[t],az=P[t+2],bx=P[t+3],bz=P[t+5],cx=P[t+6],cz=P[t+8];if(HIL&&hilHi(ax,az)>.04)continue;
      if(y1-y0>.1){const top=Math.min(y1,2.2);
        for(const h of THR_H){if(h<=y0||h>=y1)continue;let n=0,x0=0,z0=0,x1=0,z1=0;const cut=(px,py,pz,qx,qy,qz)=>{if((py<h)===(qy<h))return;const f=(h-py)/(qy-py),x=px+(qx-px)*f,z=pz+(qz-pz)*f;if(n++){x1=x;z1=z;}else{x0=x;z0=z;}};
          cut(ax,ay,az,bx,by,bz);cut(bx,by,bz,cx,cy,cz);cut(cx,cy,cz,ax,ay,az);if(n<2)continue;const L=Math.hypot(x1-x0,z1-z0),k=Math.max(1,Math.ceil(L/.08));let a=Math.round(Math.atan2(z1-z0,x1-x0)*180/Math.PI);a=((a%90)+90)%90+1;for(let i=0;i<=k;i++)mark(x0+(x1-x0)*i/k,z0+(z1-z0)*i/k,top,a);}}
      else{const L=Math.max(Math.hypot(bx-ax,bz-az),Math.hypot(cx-bx,cz-bz),Math.hypot(ax-cx,az-cz));if(y1<.5)continue;if(L>4){for(const [px,pz,qx,qz] of [[ax,az,bx,bz],[bx,bz,cx,cz],[cx,cz,ax,az]]){const l=Math.hypot(qx-px,qz-pz),k=Math.ceil(l/.08),a=((Math.round(Math.atan2(qz-pz,qx-px)*180/Math.PI)%90)+90)%90+1;for(let i=0;i<=k;i++)mark(px+(qx-px)*i/k,pz+(qz-pz)*i/k,y1,a);}continue;}const k=Math.max(1,Math.ceil(L/.1));for(let i=0;i<=k;i++)for(let j=0;j<=k-i;j++){const u=i/k,v=j/k;mark(ax+(bx-ax)*u+(cx-ax)*v,az+(bz-az)*u+(cz-az)*v,y1,0);}}}
    wall.push([i0,cells.length,m]);}
  // 이미 막힌 칸 빼기
  const G=new Map(),gk=(a,b)=>a*4096+b,S4=4;for(const s of st){if(s.carOnly||s.pOnly||s.y+s.h<.45||s.y>1.45)continue;const c=Math.abs(Math.cos(s.a||0)),n=Math.abs(Math.sin(s.a||0)),ex=(s.shape==='box'?c*s.hw+n*s.hl:s.r)+.2,ez=(s.shape==='box'?n*s.hw+c*s.hl:s.r)+.2;
    for(let i=Math.floor((s.x-ex-X0)/S4);i<=Math.floor((s.x+ex-X0)/S4);i++)for(let j=Math.floor((s.z-ez-Z0)/S4);j<=Math.floor((s.z+ez-Z0)/S4);j++){const k=gk(i+64,j+64);let l=G.get(k);if(!l)G.set(k,l=[]);l.push(s);}}
  const open=[];for(const [i0,i1,m] of wall)for(let q=i0;q<i1;q++){const k=cells[q],i=k%W,j=(k-i)/W,x=X0+(i+.5)*THR_C,z=Z0+(j+.5)*THR_C,l=G.get(gk(Math.floor((x-X0)/S4)+64,Math.floor((z-Z0)/S4)+64));let c=0;
    if(l)for(const s of l){const dx=x-s.x,dz=z-s.z;if(s.shape==='circle'){if(dx*dx+dz*dz<(s.r+m)**2){c=1;break;}continue;}const cs=Math.cos(s.a||0),n=Math.sin(s.a||0);if(Math.abs(dx*cs-dz*n)<s.hw+m&&Math.abs(dx*n+dz*cs)<s.hl+m){c=1;break;}}
    if(!c&&!no(x,z))open.push(k);}
  const on=new Set(open),out=[];
  for(const k0 of open){if(!on.has(k0))continue;on.delete(k0);const Q=[k0],L=[];while(Q.length){const k=Q.pop();L.push(k);for(let d=-2;d<=2;d++)for(let e=-2;e<=2;e++){const p=k+d+e*W;if(on.has(p)){on.delete(p);Q.push(p);}}}
    if(L.length<2)continue;let top=0;const hs=new Uint16Array(91);let na=0;for(const k of L){if(hi[k]>top)top=hi[k];if(an[k]){hs[an[k]]++;na++;}}if(top<47)continue;
    // 가장 많은 벽 방향 (90도로 접은 각)
    let bi=1,bn=-1;for(let a=1;a<=90;a++){const q=hs[a]+hs[a%90+1]+hs[(a+88)%90+1];if(q>bn){bn=q;bi=a;}}const A=(bi-1)*Math.PI/180,c=Math.cos(A),n=Math.sin(A);
    let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;const U=L.map(k=>{const i=k%W,x=(i+.5)*THR_C,z=((k-i)/W+.5)*THR_C,u=x*c+z*n,v=-x*n+z*c;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v;return [u,v,hi[k]];});
    const put=(a0,a1,b0,b1,h)=>{const u=(a0+a1)/2,v=(b0+b1)/2;out.push({shape:'box',x:X0+u*c-v*n,z:Z0+u*n+v*c,hw:Math.max(.04,(a1-a0)/2),hl:Math.max(.04,(b1-b0)/2),a:-A,h:h/100});};
    const du=u1-u0,dv=v1-v0,mx=Math.max(du,dv);
    if(mx<1.5&&na&&bn<na*.42){const u=(u0+u1)/2,v=(v0+v1)/2;out.push({shape:'circle',x:X0+u*c-v*n,z:Z0+u*n+v*c,r:Math.max(.07,(du+dv)/4+.03),h:top/100});continue;}   // 둥근 것 (봉투 · 화분 · 기둥)
    if(mx<1.5){put(u0-.04,u1+.04,v0-.04,v1+.04,top);continue;}
    // 긴 것: 벽 방향으로 돌린 칸에서 큰 네모부터 묶는다
    const nu=Math.floor(du/THR_C)+2,g=new Map();for(const q of U){const k=Math.floor((q[1]-v0)/THR_C+.001)*nu+Math.floor((q[0]-u0)/THR_C+.001);if(!(g.get(k)>=q[2]))g.set(k,q[2]);}
    const ks=[...g.keys()].sort((a,b)=>a-b),used=new Set(),has=k=>g.has(k)&&!used.has(k);
    const run=(k,s,max)=>{let e=0,gap=0;for(let i=1;i<max;i++){if(has(k+s*i)){e=i;gap=0;}else if(++gap>2)break;}return e;};
    for(const k of ks){if(used.has(k))continue;const i=k%nu,j=(k-i)/nu,ru=run(k,1,nu-i),rv=run(k,nu,4000);let a1=i,b1=j,h=0;
      if(ru>=rv){a1=i+ru;for(let e=1;e<=2;e++){let m=0;for(let q=i;q<=a1;q++)if(has(k-i+q+nu*e))m++;if(m>(ru+1)*.5)b1=j+e;else break;}}else{b1=j+rv;for(let e=1;e<=2&&i+e<nu;e++){let m=0;for(let q=j;q<=b1;q++)if(has(q*nu+i+e))m++;if(m>(rv+1)*.5)a1=i+e;else break;}}
      for(let q=i;q<=a1;q++)for(let w=j;w<=b1;w++){const p=w*nu+q;if(g.has(p)){h=Math.max(h,g.get(p));used.add(p);}}
      if((a1-i)+(b1-j)<1&&ks.length>6)continue;put(u0+i*THR_C-.03,u0+(a1+1)*THR_C-THR_C+.03,v0+j*THR_C-.03,v0+(b1+1)*THR_C-THR_C+.03,h);}}
  for(const k of cells)hi[k]=an[k]=0;return out;}
function thruGen(Cq){const C=CUR;if(!C||C.lod||THR_OFF)return;const X0=Cq.X0-6,Z0=Cq.Z0-6,W=Math.ceil((Cq.X1-Cq.X0+12)/THR_C),H=Math.ceil((Cq.Z1-Cq.Z0+12)/THR_C),PS=[];for(const [n,m] of THR_L){const b=C.mbs[n];if(b&&b.p&&b.p.length)PS.push([b.p,m]);}if(!PS.length)return;
  // 문 앞은 비운다: 문 목록(벽 바깥 1m 점 · 법선) · 가게 문 · 비탈(지하 주차장)
  const D=[],d=C.doors||[];for(let i=0;i+5<d.length;i+=6)D.push([d[i],d[i+1],d[i+2],d[i+3],Math.min(1.1,Math.max(.62,(d[i+5]||1.6)/2-.1))]);for(const s of C.shopsOut?C.shopsOut.map(q=>q[0]):C.shops)if(s.dX!==undefined)D.push([s.dX,s.dZ,s.nx,s.nz,1.1]);
  const R=C.ramps||[],no=(x,z)=>{for(const q of D){const dx=x-q[0],dz=z-q[1];if(dx>3||dx<-3||dz>3||dz<-3)continue;const v=dx*q[2]+dz*q[3],u=dx*q[3]-dz*q[2];if(Math.abs(u)<q[4]&&v>-1.9&&v<1.4)return true;}for(const r of R){const dx=x-r.x,dz=z-r.z;if(Math.hypot(dx,dz)<r.bd+.5&&Math.abs(dx*r.c-dz*r.s)<r.w/2+.4&&Math.abs(dx*r.s+dz*r.c)<r.l/2+.6)return true;}return false;};
  for(const o of thruFrom(PS,X0,Z0,W,H,C.statics,no)){const b=new Body(Object.assign(o,{y:0,kind:'thru',static:true}));b.pOnly=1;addStatic(b);THR_N.n++;}}
function* chunkGen(Cq,lod){
  const {i0,j0}=Cq,iN=Math.min(NB,i0+CH-1),jN=Math.min(NB,j0+CH-1);
  seeded(hash2(Cq.ci,Cq.cj,35)*4294967296,()=>genRoads(Cq,lod));
  yield;
  // 블록
  for(let i=i0;i<=Math.min(iN,NB-1);i++)for(let j=j0;j<=Math.min(jN,NB-1);j++){const B=getBlock(i,j);if(!B||!B.land||B.old||B.real)continue;
    if(B.type==='hill'){if(B.hill.i0===i&&B.hill.j0===j){seeded(hash2(i,j,31)*4294967296,()=>genHill(B.hill));yield;}continue;}
    if(B.type==='mall'){const s=mallSiteAtB(i,j);if(s.i0===i&&s.j0===j){seeded(hash2(i,j,37)*4294967296,()=>genMall(s));yield;}continue;}
    if(B.type==='rvp'){seeded(hash2(i,j,38)*4294967296,()=>rvGenBlock(B));yield;continue;}
    if(B.type==='prk'){seeded(hash2(i,j,36)*4294967296,()=>genPrk(B));yield;continue;}
    if(B.type==='aptx'){if(B.ax.i0===i&&B.ax.j0===j){seeded(hash2(i,j,33)*4294967296,()=>genAptx(B.ax));yield;}continue;}
    seed=(hash2(i,j,30)*4294967296)>>>0;seeded(hash2(i,j,32)*4294967296,()=>genLandBlock(B));yield;}
  if(realChunk(Cq)){seeded(hash2(Cq.ci,Cq.cj,77)*4294967296,()=>realTileGen(Cq,lod));schGen(Cq,lod);adlReal(Cq);yield;}
  if(realChunk(Cq)&&!lod){seeded(hash2(Cq.ci,Cq.cj,78)*4294967296,()=>intRealShops(Cq));}
  // 한강: 북쪽 둑 방벽 · 남쪽 한강공원 · 다리
  const xa=Math.max(Cq.X0,-XW),xb=Math.min(Cq.X1,XW);
  if(lod)CUR.statTo='lod';
  if(RZ0>Cq.Z0&&RZ0<=Cq.Z1&&xb>xa){
    for(const [a,b] of runPieces(xa,xb,[...bridgeGaps(0.2),...xBankGaps(0)])){const cx=(a+b)/2,hw=(b-a)/2;addStatic(new Body({shape:'box',hw,hl:0.6,x:cx,z:OE,h:1.2,kind:'rail',static:true}));barrierVis(cx,OE,hw,0.6);}
    seawall(xa,RZ0,xb,RZ0,0);addStatic(new Body({shape:'box',hw:(xb-xa)/2,hl:0.5,x:(xa+xb)/2,z:RZ0-0.5,y:BED_Y,h:-BED_Y,kind:'wall',static:true}));}
  if(RB1>Cq.Z0&&RB1<=Cq.Z1&&xb>xa){seeded(hash2(Cq.ci,7,33)*4294967296,()=>rvProm(xa,xb));if(lod)CUR.statTo='lod';rvWall(xa,xb);}
  // 해안 (지도 끝: 옹벽 + 난간)
  const coastX=(x)=>{for(const [a,b] of [[Math.max(Cq.Z0,-XW),Math.min(Cq.Z1,RZ0)],[Math.max(Cq.Z0,RZ1),Math.min(Cq.Z1,XW)]])if(b-a>0.5){
      if(x<0)seawall(x,a,x,b,0);else seawall(x,b,x,a,0);railZ(a,b,x-Math.sign(x)*0.35,0);
      addStatic(new Body({shape:'box',hw:0.5,hl:(b-a)/2,x:x-Math.sign(x)*0.5,z:(a+b)/2,y:BED_Y,h:-BED_Y,kind:'wall',static:true}));}};
  const coastZ=(z)=>{if(xb-xa>0.5){if(z<0)seawall(xb,z,xa,z,0);else seawall(xa,z,xb,z,0);railX(xa,xb,z-Math.sign(z)*0.35,0);
      addStatic(new Body({shape:'box',hw:(xb-xa)/2,hl:0.5,x:(xa+xb)/2,z:z-Math.sign(z)*0.5,y:BED_Y,h:-BED_Y,kind:'wall',static:true}));}};
  if(Cq.ci===0)coastX(-XW);if(Cq.ci===NCH-1)coastX(XW);if(Cq.cj===0)coastZ(-XW);if(Cq.cj===NCH-1)coastZ(XW);
  if(lod)CUR.statTo=null;
  yield;
  const zm=(RZ0+RZ1)/2;if(zm>Cq.Z0&&zm<=Cq.Z1)for(let i=i0;i<=iN;i++){const BR=BRIDGE_SET.get(i);if(BR){seeded(hash2(i,9,34)*4294967296,()=>buildBridge(BR));yield;}}
  if(xwayRow(Cq)){xwayGen(Cq,lod);yield;}   // 도시고속도로 (고가 · 램프)
  if(lod)trFar(Cq);hilGen(Cq,lod);adlEnd(Cq,lod);   // 길가 배너 · 게시대 (src/adled.js)
  // 공사장 고깔 (가끔)
  if(!lod&&hash2(Cq.ci,Cq.cj,40)<0.35){const i=i0+Math.floor(hash2(Cq.ci,Cq.cj,41)*CH),j=j0+Math.floor(hash2(Cq.ci,Cq.cj,42)*CH),side=hash2(Cq.ci,Cq.cj,43)<0.5?1:-1;
    if(j<NB&&roadSeg(i,j,0,1)&&!inOldV(i,j)&&!(j>=RJ0&&j<=RJ1))for(let n=0;n<6;n++)addProp(n%3===2?'barrel':'cone',rc(i)+side*laneOff(laneSpec(i,j,0,1),laneSpec(i,j,0,1).n-1),lerp(rc(j),rc(j+1),0.35+n*0.05));}
  if(!lod){yield;thruGen(Cq);}   // 보이면 막힌다 (src/thru.js)
}
function genLandBlock(B){
  B.nShops=0;
  const {x0,z0,x1,z1}=B,st=LB('stat',B.cx,B.cz);
  const ix0=x0+3.5,iz0=z0+3.5,ix1=x1-3.5,iz1=z1-3.5,IW=ix1-ix0;
  st.face(x0,0,z1,1,0,0,0,1,0,x1-x0,SIDE_H,COL.curb);st.face(x1,0,z0,-1,0,0,0,1,0,x1-x0,SIDE_H,COL.curb);
  st.face(x1,0,z1,0,0,-1,0,1,0,z1-z0,SIDE_H,COL.curb);st.face(x0,0,z0,0,0,1,0,1,0,z1-z0,SIDE_H,COL.curb);
  st.flat(x0,z0,x1,z0+0.28,SIDE_H+0.004,COL.curbTop);st.flat(x0,z1-0.28,x1,z1,SIDE_H+0.004,COL.curbTop);st.flat(x0,z0+0.28,x0+0.28,z1-0.28,SIDE_H+0.004,COL.curbTop);st.flat(x1-0.28,z0+0.28,x1,z1-0.28,SIDE_H+0.004,COL.curbTop);
  const sd=LB('side',B.cx,B.cz),s4=1/2.6;const sideFlat=(a0,b0,a1,b1)=>sd.face(a0,SIDE_H,b1,1,0,0,0,0,-1,a1-a0,b1-b0,WHITE,s4,s4,a0*s4,-b1*s4);
  if(B.type==='city'||B.type==='tower'||B.type==='tower63'||B.type==='supertall')sideFlat(x0+0.28,z0+0.28,x1-0.28,z1-0.28);
  else{sideFlat(x0+0.28,z0+0.28,x1-0.28,iz0);sideFlat(x0+0.28,iz1,x1-0.28,z1-0.28);sideFlat(x0+0.28,iz0,ix0,iz1);sideFlat(ix1,iz0,x1-0.28,iz1);}
  if(B.type==='city')genCityBlock(B,st,ix0,iz0,ix1,iz1);
  else if(B.type==='villa')genVilla(B,st,ix0,iz0,ix1,iz1);
  else if(B.type==='apt')genApt(B,st,ix0,iz0,ix1,iz1);
  else if(B.type==='tower'||B.type==='tower63'||B.type==='supertall')genTower(B,st,ix0,iz0,ix1,iz1);
  else if(B.type==='lot')genLot(B,st,ix0,iz0,ix1,iz1);
  else if(B.type==='sch')schGenBlock(B);
  else genPark(B,st,ix0,iz0,ix1,iz1,IW);
}
const _rmS=new Set();
function removeStatics(list){if(!list.length)return;for(const b of list){b.gone=true;_rmS.add(b);
    const ex=b.shape==='box'?Math.abs(Math.cos(b.a))*b.hw+Math.abs(Math.sin(b.a))*b.hl:b.r,ez=b.shape==='box'?Math.abs(Math.sin(b.a))*b.hw+Math.abs(Math.cos(b.a))*b.hl:b.r;
    for(let ix=Math.floor((b.x-ex)/CELL);ix<=Math.floor((b.x+ex)/CELL);ix++)for(let iz=Math.floor((b.z-ez)/CELL);iz<=Math.floor((b.z+ez)/CELL);iz++){const k=ckey(ix,iz),a=sgrid.get(k);if(!a)continue;const q=a.indexOf(b);if(q>=0)a.splice(q,1);if(!a.length)sgrid.delete(k);}}
  dropFrom(statics,_rmS);_rmS.clear();}
const dropFrom=(arr,set)=>{let w=0;for(let r=0;r<arr.length;r++)if(!set.has(arr[r]))arr[w++]=arr[r];arr.length=w;};
const REAL={on:!/noreal/.test(location.hash),ready:false,T:new Map(),raw:new Map(),gb:null,gw:0,gh:0,gres:0.5,rowB:0,meta:null};
function realChunk(Cq){return REAL.on&&Cq.X1>REAL_IN[0]&&Cq.X0<REAL_IN[2]&&Cq.Z1>REAL_IN[1]&&Cq.Z0<REAL_IN[3];}
const REAL_TA=[Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Uint8Array,Int8Array];
function realParse(buf){const u8=new Uint8Array(buf),dv=new DataView(buf);
  if(u8[0]!==82||u8[1]!==84)throw new Error('real: 형식이 다릅니다');
  const n=dv.getUint32(4,true),hl=dv.getUint32(8,true),out={};let p=12;const hd=[],td=new TextDecoder();
  for(let k=0;k<n;k++){const nl=u8[p++];const name=td.decode(u8.subarray(p,p+nl));p+=nl;const dt=u8[p++];const len=dv.getUint32(p,true);p+=4;hd.push([name,dt,len]);}
  let off=12+hl;off=(off+3)&~3;
  for(const [name,dt,len] of hd){const T=REAL_TA[dt];out[name]=new T(buf,off,len/T.BYTES_PER_ELEMENT);off=(off+len+3)&~3;}
  return out;}
function realTileSet(ci,cj,buf,hil){if(hil)hilSet(hil);const T=realParse(buf);realClampTile(ci,cj,T);schTile(ci,cj,T);REAL.T.set(ci*1000+cj,T);}
const ROOFC=['#4f7a5a','#7a5c4a','#5a6a7a','#8a8478','#6b4f4f','#8b8f93','#6b6660','#3a3d42'].map(C);
const REAL_MC=[C('#e6e2d6'),C('#f1b51c'),C('#e9e5da'),C('#2f6fb3')];
const _rTint=new THREE.Color(),_rCol=new THREE.Color();
const RC_AWN=C('#4a4744'),RC_TANK=[C('#3c6fb0'),C('#d8d3c6')],RC_LIFT=C('#d8d4ca'),RC_LIFTT=C('#6b6f74'),RC_UNIT=C('#9a9c9f'),RC_GOLD=new THREE.Color(2.6,1.8,0.6),RC_PINK=new THREE.Color(2.4,0.9,1.5);
function realTri(mb,ax,ay,az,bx,by,bz,cx,cy,cz,col,us){
  if((bz-az)*(cx-ax)-(bx-ax)*(cz-az)<0){let t=bx;bx=cx;cx=t;t=by;by=cy;cy=t;t=bz;bz=cz;cz=t;}
  mb.p.push(ax,ay,az,bx,by,bz,cx,cy,cz);for(let i=0;i<3;i++){mb.n.push(0,1,0);mb.c.push(col.r,col.g,col.b);}
  if(mb.e)mb.e.push(mb.ev,mb.ev,mb.ev);mb.u.push(ax*us,-az*us,bx*us,-bz*us,cx*us,-cz*us);}
function rclIn(x,z,q=.3){for(const p of [[615.9,2967.2],[471.4,2965.1],[1577.2,3385.9],[2120.9,4596.6],[2765.4,1391.4],[2973.1,1590.1],[-3156.3,2552.6],[-2920.2,4441.1],[-2113.5,3813.7],[-1875.3,3180.1],[-1362.8,2754.5],[-1124.2,1282.9],[3738,3398],[3943.8,1080.5]])if(Math.abs(p[0]-x)<.4&&Math.abs(p[1]-z)<.4)return true;   // 옆 조각 건물 속 (test/lampall.cjs 로 찾은 자리)
  for(const s of CUR.statics){if(s.carOnly||s.h+s.y<.5)continue;if(s.shape==='box'){const dx=x-s.x,dz=z-s.z,c=Math.cos(s.a),n=Math.sin(s.a);if(Math.abs(dx*c-dz*n)<s.hw+q&&Math.abs(dx*n+dz*c)<s.hl+q)return true;}else if((x-s.x)**2+(z-s.z)**2<(s.r+q)**2)return true;}return false;}
function realCurbLamps(T,ox,oz,K,hx,hz){
  const A=T.rt;if(!A||A.length<6)return;const E=new Map(),key=(a,b,c,d)=>a<c||a===c&&b<d?a+','+b+','+c+','+d:c+','+d+','+a+','+b;
  for(let i=0;i+5<A.length;i+=6)for(let e=0;e<3;e++){const a=i+e*2,b=i+((e+1)%3)*2,c=i+((e+2)%3)*2,k=key(A[a],A[a+1],A[b],A[b+1]);
    const v=E.get(k);if(v)v.n++;else E.set(k,{n:1,a,b,c});}
  const pts=[];const lp=T.lp||[];for(let i=0;i+2<lp.length;i+=3)pts.push([ox+lp[i]*K,oz+lp[i+1]*K]);
  const HX=hx/K-60,HZ=hz/K-60,SP=26,MIN2=15*15;let added=0;
  for(const v of E.values()){if(v.n!==1)continue;
    const x1=A[v.a],z1=A[v.a+1],x2=A[v.b],z2=A[v.b+1];
    if(Math.abs(x1)>HX&&Math.abs(x2)>HX&&Math.sign(x1)===Math.sign(x2)||Math.abs(z1)>HZ&&Math.abs(z2)>HZ&&Math.sign(z1)===Math.sign(z2))continue;   // 타일 경계
    const ax=ox+x1*K,az=oz+z1*K,bx=ox+x2*K,bz=oz+z2*K,dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz);if(L<3)continue;
    let nx=dz/L,nz=-dx/L;const cx=ox+A[v.c]*K-ax,cz=oz+A[v.c+1]*K-az;if(nx*cx+nz*cz>0){nx=-nx;nz=-nz;}   // 바깥(인도) 쪽
    const m=Math.floor(L/SP),st=m>0?(L-(m-1)*SP)/2:L/2,cnt=m>0?m:(hash2(x1,z1,77)<L/SP?1:0);
    for(let q=0;q<cnt;q++){const t=(st+q*SP)/L,x=ax+dx*t+nx*0.75,z=az+dz*t+nz*0.75;
      if(pts.some(P=>(P[0]-x)**2+(P[1]-z)**2<MIN2))continue;
      if(hilInT(x,z)||rclIn(x,z)||CUR.awn&&CUR.awn.some(w=>sgxInAw(w,x,z)))continue;   // 가게 차양을 뚫지 않게
      pts.push([x,z]);addLamp(x,z,Math.atan2(-nx,-nz));if(++added>70)return;}}
}
function realTileGen(Cq,lod){
  const T=REAL.T.get(Cq.ci*1000+Cq.cj);if(!T)return;
  const ox=(Cq.X0+Cq.X1)/2,oz=(Cq.Z0+Cq.Z1)/2,K=0.01;
  const tris=(A,mb,y,col,us)=>{for(let i=0;i+5<A.length;i+=6)realTri(mb,ox+A[i]*K,y,oz+A[i+1]*K,ox+A[i+2]*K,y,oz+A[i+3]*K,ox+A[i+4]*K,y,oz+A[i+5]*K,col,us);};
  // 도로면 · 보도 판 · 잔디
  if(lod){const L=LB('lod');tris(T.rt,L,0,LOD_FLAT.road,0);tris(T.pt,L,SIDE_H,LOD_FLAT.side,0);tris(T.gt,L,SIDE_H+0.01,LOD_FLAT.grass,0);}
  else{tris(T.rt,LB('inter'),0,WHITE,1/12);tris(T.pt,LB('side'),SIDE_H,WHITE,1/2.6);tris(T.gt,LB('grass'),SIDE_H+0.012,WHITE,1/8);}
  const st=LB('stat');
  if(!lod){
    // 연석 (왼쪽 = 도로) + 윗면 띠
    const cs=T.cs;for(let i=0;i+3<cs.length;i+=4){const x0=ox+cs[i]*K,z0=oz+cs[i+1]*K,x1=ox+cs[i+2]*K,z1=oz+cs[i+3]*K,dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);if(L<0.02)continue;
      const ux=dx/L,uz=dz/L;st.face(x0,0,z0,ux,0,uz,0,1,0,L,SIDE_H,COL.curb);st.face(x0,SIDE_H+0.004,z0,ux,0,uz,uz,0,-ux,L,0.28,COL.curbTop);}
    // 노면 표시 (사각형 → 삼각형 둘)
    const mq=T.mq,mc=T.mc;for(let k=0;k<mc.length;k++){const q=k*8,col=REAL_MC[mc[k]]||REAL_MC[0],y=mc[k]===2?0.021:0.02;
      const ax=ox+mq[q]*K,az=oz+mq[q+1]*K,bx=ox+mq[q+2]*K,bz=oz+mq[q+3]*K,cx=ox+mq[q+4]*K,cz=oz+mq[q+5]*K,dx=ox+mq[q+6]*K,dz=oz+mq[q+7]*K;
      realTri(st,ax,y,az,bx,y,bz,cx,y,cz,col,0);realTri(st,ax,y,az,cx,y,cz,dx,y,dz,col,0);}
  }
  aptlYards(T,ox,oz,K,lod);   // 아파트 둘레 화단 (src/aptlook.js)
  // 건물: 바닥 모양 그대로 세운 벽 (외벽 아틀라스) · 지붕 · 난간 · 1층 상가 (화단 뒤)
  const bi=T.bi,bv=T.bv,bt=T.bt,bs=T.bs,BI=14;
  for(let k=0;k+BI<=bi.length;k+=BI){
    const v0=bi[k],n=bi[k+1],t0=bi[k+2],tn=bi[k+3],h=bi[k+4]/10,roof=bi[k+6],lm=bi[k+10],kind=bi[k+11],fl=bi[k+12],hv=bi[k+13]/65535;
    _rTint.setRGB(bi[k+7]/255,bi[k+8]/255,bi[k+9]/255,THREE.SRGBColorSpace);
    let sty=bi[k+5];if(lm===2){sty=2;_rTint.setRGB(1,0.78,0.38,THREE.SRGBColorSpace);}else if(lm===1){sty=4;_rTint.setRGB(1,0.74,0.86,THREE.SRGBColorSpace);}   // 랜드마크: 금빛 · 분홍
    const X=i=>ox+bv[(v0+(i%n))*2]*K,Z=i=>oz+bv[(v0+(i%n))*2+1]*K;
    let cx=0,cz=0;for(let i=0;i<n;i++){cx+=X(i);cz+=Z(i);}cx/=n;cz/=n;if(hilIn(cx,cz))continue;const ap=kind===0&&lm!==2?aptlReal(n,X,Z,h,hv,lm):null,vi=aptlVi(kind,sty,lm,hv);   // 아파트 · 빌라 (src/aptlook.js)
    if(lod){const mb=LB('lod');_rCol.copy(LODC[sty]||LODC[2]).multiply(_rTint);let u=hv*7;
      for(let i=0;i<n;i++){const xa=X(i+1),za=Z(i+1),dx=X(i)-xa,dz=Z(i)-za,L=Math.hypot(dx,dz);if(L<0.05)continue;if(ap)aptlRealLod(mb,ap,i,xa,za,dx/L,dz/L,L,h);else mb.face(xa,0,za,dx/L,0,dz/L,0,1,0,L,h,vi?APL_VL[vi[1]%6]:_rCol,1,1,u+0.02,0);u+=L;}
      const rc_=ROOFC[roof]||ROOFC[6];for(let t=0;t+2<tn;t+=3){const a=bt[t0+t],b=bt[t0+t+1],c=bt[t0+t+2];realTri(mb,X(a),h,Z(a),X(b),h,Z(b),X(c),h,Z(c),rc_,0);}
      upReal(Cq,k/BI,n,X,Z,i=>bs[v0+i],h,kind,sty,hv,0,T,ox,oz,K);continue;}
    const wm=LB('wall');wm.ev=sty+Math.floor(hv*24.99)/64;const us=1/12,vs=1/24,vo=Math.floor(hv*8)*0.125;let u=Math.floor(hv*4)*0.25;
    for(let i=0;i<n;i++){const xa=X(i+1),za=Z(i+1),dx=X(i)-xa,dz=Z(i)-za,L=Math.hypot(dx,dz);if(L<0.05)continue;const rx=dx/L,rz=dz/L;if(ap)u=aptlRealWall(ap,i,L,h,wm,xa,za,rx,rz);else if(vi)u=aptlViWall(vi,u,L,h,wm);
      if(schWall(T,k/BI,i,xa,za,rx,rz,L,h)||sgnWall(Cq,k/BI,i,xa,za,rx,rz,L,h,u,vo,bs[v0+i]&&L>=3.5&&h>6)){}else if(bs[v0+i]&&L>=3.5&&h>6){   // 실제 가게 1층 외관 (src/signs.js)
        wm.face(xa,4.2,za,rx,0,rz,0,1,0,L,h-4.2,_rTint,us,vs,u,vo+4.2*vs);
        const H=4.2-SIDE_H,m=Math.max(1,Math.round(L/6)),uw=L/m,sm=LB('store');
        for(let q=0;q<m;q++){const qx=xa+rx*uw*(q+0.5),qz=za+rz*uw*(q+0.5),t=sgxShop(Math.floor(hash2(k,i*7+q,71)*8),qx-rz,qz+rx,!q);
          if(realFrontShut(T,ox,oz,K,qx,qz,-rz,rx)){wm.face(xa+rx*uw*q,0,za+rz*uw*q,rx,0,rz,0,1,0,uw,4.2,_rTint,us,vs,u+uw*q*us,vo);continue;}CUR.doors.push(qx-rz,qz+rx,-rz,rx,t<8?t:200+t,uw);ssFront(xa+rx*uw*q,za+rz*uw*q,rx,rz,uw,[[0,uw,t,ssVar(qx-rz,qz+rx)]],0,[T,ox,oz,q<m-1,Cq.ci*1000+Cq.cj]);sgxTile(xa+rx*uw*q-rz*0.03,za+rz*uw*q+rx*0.03,rx,rz,uw,t);}
        st.face(xa-rz*0.6,3.17,za+rx*0.6,rx,0,rz,rz,0,-rx,L,0.6,RC_AWN);   // 차양
      }else wm.face(xa,0,za,rx,0,rz,0,1,0,L,h,_rTint,us,vs,u,vo);
      st.face(xa,h,za,rx,0,rz,0,1,0,L,0.7,COL.parapet);   // 난간
      u+=L*us;}
    upReal(Cq,k/BI,n,X,Z,i=>bs[v0+i],h,kind,sty,hv,vo,T,ox,oz,K);
    const rcol=ROOFC[roof]||ROOFC[6];for(let t=0;t+2<tn;t+=3){const a=bt[t0+t],b=bt[t0+t+1],c=bt[t0+t+2];realTri(st,X(a),h+0.02,Z(a),X(b),h+0.02,Z(b),X(c),h+0.02,Z(c),rcol,0);}
    // 옥상: 빌라 물탱크 · 아파트 승강기탑 · 큰 건물 설비
    if(kind<=2&&fl>=3&&hv<0.6)st.box(cx,h+0.8,cz,1.5,1.5,1.5,RC_TANK[hv<0.3?0:1]);
    else if(kind===0&&fl>=8)st.box(cx,h+1.8,cz,4.5,3.6,4.5,RC_LIFT,{top:RC_LIFTT});
    else if(kind>=3&&fl>=5&&hv<0.7)st.box(cx,h+1.1,cz,2.6,2.2,2.2,RC_UNIT);
    if(lm===2){const gl=LB('glow');for(let i=0;i<n;i++){const xa=X(i+1),za=Z(i+1),dx=X(i)-xa,dz=Z(i)-za,L=Math.hypot(dx,dz);if(L<1)continue;gl.face(xa-dz/L*0.06,h-1.6,za+dx/L*0.06,dx/L,0,dz/L,0,1,0,L,0.5,RC_GOLD);}}
    if(lm===1){const gl=LB('glow');for(let i=0;i<n;i++){const xa=X(i+1),za=Z(i+1),dx=X(i)-xa,dz=Z(i)-za,L=Math.hypot(dx,dz);if(L<1)continue;gl.face(xa-dz/L*0.06,h-1.2,za+dx/L*0.06,dx/L,0,dz/L,0,1,0,L,0.35,RC_PINK);}}
  }
  if(lod)return;
  // 충돌 상자 (건물마다 바닥 모양을 덮는 몇 개)
  const cb=T.cb;for(let i=0;i+5<cb.length;i+=6){if(hilIn(ox+cb[i]*K,oz+cb[i+1]*K))continue;const b=addStatic(new Body({shape:'box',x:ox+cb[i]*K,z:oz+cb[i+1]*K,hw:cb[i+2]*K,hl:cb[i+3]*K,a:cb[i+4]/10000,h:cb[i+5]/10,kind:'bldg',static:true}));if(b)b.real=1;}
  sgnTileShops(Cq);sgxRealHair(Cq,T,ox,oz);   // 들어갈 수 있는 실제 가게 (src/signs.js)
  const lp=T.lp;for(let i=0;i+2<lp.length;i+=3)if(!hilInT(ox+lp[i]*K,oz+lp[i+1]*K)&&!rclIn(ox+lp[i]*K,oz+lp[i+1]*K,0))addLamp(ox+lp[i]*K,oz+lp[i+1]*K,lp[i+2]/1000);
  try{realCurbLamps(T,ox,oz,K,(Cq.X1-Cq.X0)/2,(Cq.Z1-Cq.Z0)/2);}catch(e){console.warn('curbLamp',e);}
  grmStreet(T,ox,oz,K);
  trReal(T,ox,oz,K);   // 가로수 · 숲 (src/tree.js)
}
function schRaw(){return /*SCH_RAW{*/[{"n":"당곡초등학교","t":"e","c":[-32133,21069],"p":"8/6X/XD+Kv7e/X7+v/1x/8b9qv/9/UgACgCeAokAgQLVAecB5gHUAQUCFQE/AqIA4QDO/csAvP0DALL96/8F/p7/1/0=","b":[-31825,20846,2],"d":[-32351,20820,0.3918,0.9201,633,109,4],"g":[-31617,21352,0.9624,0.2716,64],"y":[-32135,21130,-26877,298,310,0],"f":["8/6X/XD+Kv7e/X7+v/1x/8b9qv/9/UgACgCeAokAgQLVAecB5gHUAf4BPQE=","EgL7AD8CogDhAM79ywC8/QMAsv3r/wX+nv/X/fP+l/0="],"w":"8gEWASz/E/8=","q":"/v89ACz/E/8=","o":["DAIdAUECtABBApkACwIvAA==","DAIdAfEBzgHgAecBqwEBAg=="],"i":"TSPhAUMBKDGU//7+KEHD/+j+KFWV/hcAKFU+/3EBKF2/AAn/KF1nAWMAKGlP/tf/KHn3/kf/KImv/nf/KJln/o//KIn//8/+KLln/gcAKMlv/xf/KMnf/l//KMkvALf+KAmv/k8ABhFM/nf/BhH2/i//BhHJ/9T+AADm/sr9AAC7/vr9AACQ/iv+AABc/lH+AAAk/nL+AADz/Zf+AADr/dj+AADc/Zn/AADv/df/AAAF/hQAAAAi/k0AAABN/n4AAAB3/q8AAACi/uAAAADN/hEBAAD4/kEBAAAj/3IBAABO/6MBAACk/wUCAADP/zYCAAD6/2YCAAAtAH4CAABsAG8CAACoAFgCAADjAD0CAAAeASECAABZAQYCAACUAesBAADNAcwBAADZAY0BAADLANv9AACNANH9AABMAM79AAASANT9AAD//xL+AADG/wr+AACN/+r9AABQ/9P9AAAU/739"},{"n":"당곡중학교","t":"m","c":[-29320,18943],"p":"G/0RAbz9lwF6/4wBlQD+AlkCcwL5AVz9af9m/SH/i/24/R3/ofw2AA==","b":[-29785,19103,2],"d":[-29292,18766,0.0175,0.9998,888,240,4],"g":[-28788,18627,0.9973,-0.0734,64],"y":[-29207,19058,15883,250,408,0],"f":["G/0RAbz9lwF6/4wBlQD+AlkCcwIWAub+","EQKh/vkBXP1p/2b9If+L/bj9Hf+h/DYAG/0RAQ=="],"w":"AgLF/pMBUP8dAFz/","q":"cQBzAB0AXP8=","o":["HALD/gkCtv0=","HALD/jEC0P8="],"i":"MCTtAZb+CzBtAIv/C0ChAIr/C1Bw/3P/C1hzAXMBC1BiAX7/C1iA/2gBC4TJ/pz/C6TJ/kQAC4TJ/uT/C7TJ/owAC8Tp/2z/C8TR/2z/C8TJ/hQACwS5/2z/AABF/RQBAAB3/T4BAACp/WcBAACk/nkBAACc/5EBAADD/8QBAADr//gBAAASACsCAAA6AF8CAABhAJMCAACJAMYCAAC7ANkCAAD5AMYCAAA3AbMCAAB1AaACAAC0AY0CAADyAXoCAAAwAmcCAAA8AjICAAA3AvEBAAAzArABAAAuAm8BAAApAi4BAAAkAu0AAAAfAq0AAAAbAmwAAAAWAisAAAARAur/AAAIAmn/AAADAij/AAD1AWX+AADwAST+AADrAeT9AADmAaP9AADRAXT9AACQAXX9AABPAXb9AAAOAXf9AAAKAHv9AADJ/3z9AACI/339AABL/5D9AABA/qr+AAAU/tr+AADp/Qr/AAC9/Tr/"},{"n":"은혜유치원","t":"k","c":[-29175,12534],"p":"JABb/yX/iP8s/8b/nP+8ACABLQA=","b":[],"d":[-29159,12549,0.3672,0.9302,227,185,2],"g":[-29354,12549,-0.9111,0.4122,30],"y":0,"f":["JABb/yX/iP8s/8T/","Lf/H/0b///8=","VP8eAJz/vAAgAS0AJABb/w=="],"w":"Xv8HAKP/QgAUABsA","q":"","o":["Rf8SAGH/JACf/60Atv+vAO7/mgA="],"i":"9WB1ABsA9XDl/2MA9ZC1/3sA9bC9ADMA9cAtAGMA9cAVAHsA9cB1AEsA9QBFAGMAAACG/1EAAADT/44AAACLAEsAAADgABgAAACuAO7/"},{"n":"신관중학교","t":"m","c":[-28669,32316],"p":"Y//s/HH9aQDd/aUAq/5yAr/+cALD/qYCv/5wApEATgIKA/L/","b":[-28419,32513,2],"d":[-28589,32020,-0.6213,0.7836,990,184,4],"g":[-28447,31842,0.6374,-0.7705,64],"y":[-28861,32295,24712,273,298,0],"f":["Y//s/HH9aQDd/aUAq/5yAr/+cALD/qYCv/5wApEATgJsAogA","hQJwAAoD8v/5ADz+","xAAQ/mP/7Pw="],"w":"0wA0/pT/Tv2F/079K/+3/Wf/L/5IAOL+","q":"QP/r/0gA4v4=","o":["5AAf/hQAc/0=","5AAf/rQBy/4="],"i":"PSbtAGD+Sz7n/9b+S06+/7b+S1LV/qr+S1Lw/cz/S1qRAAoAS1qr/ysBS4ahAHT/S6ZxAET/S4ZR/2z+S7bpAKT/S8aZ/5z+S8aB/4T+S8ahAFz/SwZZACz/Sx4e//v9Sx6GABn/Sx6qADb/Sx7OAFL/Sx7yAG//Sx4WAYv/Sx47Aaj/Sx5fAcT/Sx6DAeH/Sx6nAf7/AADb/lYCAAAc/1ECAABc/0wCAACd/0gCAADe/0MCAAAfAD4CAABgADkCAACaACUCAADJAPgBAAD4AMsBAAAnAZ4BAABWAXEBAACFAUQBAAC0ARcBAADjAeoAAAASAr0AAABBApAAAADOAgoAAADNAt//AACbArX/AABpAoz/AAA3AmL/AAAFAjn/AADTAQ//AAA8AZP+AAAKAWr+AAB6/x79AABU/zj9AAA0/3D9AAD1/uL9AADV/hv+AAC2/lT+AACW/oz+AAB3/sX+AABX/v7+AAA3/jf/AAAY/m//AAD4/aj/AADY/eH/AACZ/VMAAAC+/XgAAADz/ZsAAAAO/tcAAAAo/hIBAABD/k0BAABd/okB"},{"n":"당곡고등학교","t":"h","c":[-28025,18984],"p":"6gDs/cwAkf1W/xr9kf4a/Wb9Kv0K/p0C8AJPAqAClP8BAqr+","b":[-27681,18814,2],"d":[-28066,19122,-0.0737,-0.9973,711,240,5],"g":[-28207,18242,0.0817,-0.9967,64],"y":[-28221,18619,-14970,220,386,1],"f":["6gDs/cwAkf1s/yH9","KP8a/ZH+Gv1m/Sr9Cv6dAvACTwKgApT/AQKq/uoA7P0="],"w":"Sf8s/ab/WADW/30A","q":"PP+T/rX/ZwDW/30A","o":["S/8R/Zb+EP08/hX9","S/8R/Wf/Fv1NAF/9"],"i":"yycX/zn9MDgV/4n/MEjh/o3/MFhf/ov/MFg8AGf/MFA9/r/9MFAaAJz9MIy+/4r/MKxG/4r/MLyG/qL/MMzu/3L/MMwGAHL/MMweAHL/MAzW/3L/AADOAOb9AAC6AKn9AAB/AJL9AABBAH79AAADAGr9AADF/1f9AACH/0P9AADH/jL9AACG/jP9AABF/jb9AAAE/jr9AADD/T39AACC/UH9AACI/YD9AACQ/cD9AACY/QH+AACf/UL+AACn/YL+AACu/cP+AAC2/QP/AAC9/UT/AADN/cX/AADU/QYAAADc/UYAAADj/YcAAADr/ccAAADy/QgBAAD6/UgBAAAB/okBAAAJ/skBAAAR/goCAAAY/ksCAAAm/oQCAABn/oACAACo/nsCAADp/ncCAAAq/3MCAABq/28CAACr/2sCAADs/2cCAAAtAGMCAABuAF8CAACvAFsCAADwAFcCAAAwAVMCAABxAU8C"},{"n":"신성초등학교","t":"e","c":[-25961,41610],"p":"twLv/u394f3d/e39zf1N/r/9S/7N/U3+pf1K/5j9SP9Q/SIBWP0jAVH9UwG3AOoB0wBJAQ4CegELAqUBrgK8AbwCfwDIAn8ArwJ+AMMC+P4=","b":[-25660,41759,2],"d":[-25846,41391,-0.1607,0.987,501,240,4],"g":[-26047,41165,0.2148,-0.9767,64],"y":[-26201,41700,-17343,288,378,0],"f":["twLv/sv/S/4=","iP88/u394f3d/e39zf1N/r/9S/7N/U3+pf1K/5j9SP9Q/SIBWP0jAVH9UwG3AOoB0wBJAQ4CegELAqUBrgK8AbwCfwDIAn8ArwJ+AMMC+P63Au/+"],"w":"pv9V/vv9Mv7s/UH+3f2q/uz9uf69/0D/cQAy/w==","q":"EP9aAHEAMv8=","o":["rP87/qT+AP4=","rP87/rMAdP4="],"i":"lT88/1D/lU9v/1j/lVf4/VoBlVfH/6YBlV9Z/g7/lVcD/kcBlWvgAHn/lXvIAMH/lYuwAAkAlZuwAGH/lYuYAIEAlbuAACkBlcuAAPkAlcuYALEAlcvgANn/lQu4/hn/AACd/nQBAADd/oABAAAd/4sBAABd/5YBAACd/6EBAADd/6wBAAAdALcBAABdAMIBAACdAM4BAACtAJQBAAC5AFQBAADjADMBAAAjAT0BAABjAUcBAACkAVEBAAA/ApQBAACAAp0BAACZAncBAACcAjYBAACeAvUAAAChArQAAACXAncAAAChArX/AAClAnT/AACoAjP/AACYAgH/AABaAbv+AAAbAa3+AADbAJ/+AACcAJH+AACg/iH+AABh/hP+AAAh/gb+AADw/Q3+AADR/c3+AACn/Yf/AACd/cj/AACT/QgAAACJ/UgAAACA/YgA"},{"n":"승혜유치원","t":"k","c":[-25776,11456],"p":"nwCbAKMAQQA4ACj/KgAg/xwAJP9a/8v/af/6/2r/igA=","b":[],"d":[-25784,11441,0.0614,-0.9981,140,144,2],"g":[-25681,11344,0.9342,-0.3566,30],"y":0,"f":["nwCbAKMAQQBmAKD/","WQB//zgAKP8qACD/HAAk/1r/y/9p//r/af92AA==","af96AGr/igCfAJsA"],"w":"TwCW//n/5P8=","q":"","o":["aACN/1kAfP9DAET/NAAs/xkAMv+9/4H/","aACN/24AtP+jAEEAowCaAA=="],"i":"7iQ0AH//2He6/8j/2JdiABAA2McCAJj/2MdiAOD/2MeK/+D/2AcCAID/AAAPAE//AADd/3n/AACs/6T/AAB7/87/AABqAO//"},{"n":"상도초등학교","t":"e","c":[-25560,10233],"p":"cf2V/Tf//gEcAAYEpP81BMT/iQRFAFYEWABxBNoANgSMAYYD/AG0AwICCgPfAZEC/QGHAgoCKwLeAeIASQDd+0j+ePw4/of8Of6q/Fv+OP0=","b":[-25662,10096,2],"d":[-25727,10193,0.9507,-0.3101,630,240,4],"g":[-25451,11360,0.3685,0.9296,64],"y":[-25579,10334,-28262,48,183,0],"f":["cf2V/Tf//gEcAAYEpP81BMT/iQRFAFYETABfBA==","jQBZBNoANgSMAYYD/AG0AwICCgPfAZEC/QGHAgoCKwLeAeIASQDd+0j+ePw4/of8Of6q/Fv+OP1x/ZX9"],"w":"ZwBWBLL/VQKy/2YAZv/U/w==","q":"7f9lAGb/1P8=","o":["cQBvBN0APgRIAdUD"],"i":"9iCNADUEzjTh/6IAzkTR/3EAzlTZ/+MAzlwBAOf/zmhxANUAznj5/53/zogRALX/zpgpABUAzoj5/zUBzrgpAM3/zsgRAP3/zsgpAB0Bzsjh/x0BzggpAF0AAACc/b79AAC0/fr9AADM/Tf+AADk/XP+AAD8/a/+AAAV/uz+AAAt/ij/AABF/mT/AABd/qH/AAB2/t3/AACO/hkAAACm/lYAAAC+/pIAAADX/s4AAADv/gsBAAAH/0cBAAAf/4MBAAA3/8ABAABQ//wBAABq/zcCAACE/3MCAACf/64CAAC5/+oCAADT/yUDAADt/2EDAAAwABQEAAD2/y8EAADH/00EAADx/10EAAAtAEUEAADSAYkDAADpASMDAADeAeQCAADMAaUCAADlAXYCAADwATcCAADqAfYBAADiAbYBAADZAXUBAADQATUBAADIAfUAAAC3AbYAAACjAXgAAACPAToAAADzAEr+AADgAAz+"},{"n":"봉림중학교","t":"m","c":[-24749,32164],"p":"Ev8xBJwA9gTXAAkFEwEQBX8BAAVBA3oE5QCcAeUAcwEZAsj+ZwD8/eYA6/zD/2T8cv+H+0j/dPtc/0n7zP4G+4D/hPmh/h75Kf0k+4D+vPzE/nj9xv5t/pT/ngBp/gsB","b":[-24676,32313,1],"d":[-25125,31225,0.341,0.9401,87,240,4],"g":[-24520,32548,0.9945,0.1044,64],"y":[-24567,32986,6629,266,348,0],"f":["Ev8xBJwA9gTXAAkFEwEQBX8BAAVBA3oE6gCjAQ==","7gBfARkCyP5nAPz95gDr/MP/ZPxy/4f7SP90+1z/SfvM/gb7gP+E+Wn/evk=","9v5F+aH+Hvkp/ST7gP68/MT+eP3G/m3+lP+eAGn+CwES/zEE"],"w":"0wB/AS0AlAHx/xwBef+0/x//H/4B/wH+jf5h/A==","q":"tgA2A3n/tP8f/x/+Af8B/o3+Yfw=","o":["7gCBAfUAaAFXAY0A","7gCBAe8AmgGGAVEC"],"i":"sDHS/xICsEH7//IBsF0UAjYDsFVhAIkEsFVY/zUDsF0AAj0DsIE5/5YCsKFp/2YCsIGZ/zYCsLH5/9YBsMGZ/04CsMEJ/64CsMEh//YCsAEJ/94CAABB/y4EAAB8/0sEAAC2/2gEAADw/4UEAAAqAKIEAABkAL8EAACeANwEAADcAPEEAAAcAfYEAABdAe0EAACcAd4EAADaAcwEAAAYArkEAABXAqcEAACVApQEAADTAoIEAAARA28EAADyAkAEAADJAg4EAACfAtsDAAB2AqkDAABNAncDAAD6ARMDAAD/AP8AAAAaAcMAAAA1AYgAAABPAU0AAABqAREAAACFAdb/AACfAZv/AAC6AWD/AADVAST/AADwAen+AADUAcL+AACZAaf+AABeAYv+AAAjAW/+AADoAFT+AACtADj+AABzABz+AABSAPD9AABuALX9AACJAHr9AAClAD/9AADAAAT9AACZAOL8"},{"n":"구립장군봉어린이집","t":"k","c":[-23959,33530],"p":"LwAp/xP/fv+S/4EANQAXAXcAjwCkAEYA4gD9/w==","b":[],"d":[-23948,33695,-0.4957,0.8685,203,197,2],"g":[-23883,33762,0.9005,0.4348,30],"y":0,"f":["LwAp/xP/fv+S/4EANQAXAUQA9wA=","hQB4AKQARgDiAP3/LwAp/w=="],"w":"PADgAAUAsAA=","q":"","o":["VADsAEgABgE4ABYByv+wAA=="],"i":"rm6j/xkArn4DAAEArp7T/+n/rr4bAOn/rs6j/0kArs4bANH/rs7r/9H/rg4bABkAAAAKAE3/AADM/2D/AACN/3L/AABP/4X/AABF/67/AABi/+n/AACb/10AAACyAOr/AACIALj/AABeAIb/AAA0AFX/"},{"n":"삼성초등학교","t":"e","c":[-22486,45224],"p":"Lf+6/g3+9v54/pUB8QESAZABdv4=","b":[],"d":[-22307,45272,-0.9904,0.1379,361,240,4],"g":[-22697,44898,-0.1577,-0.9875,64],"y":[-22629,45249,1384,273,318,1],"f":["DP/B/g3+9v5P/pEA","Wv7WAHj+lQHxARIBkAF2/lD/tv4="],"w":"MP/L/qYAMgA=","q":"cf8ZAKYAMgA=","o":["LP+x/iP+6P4=","LP+x/pz/qP7B/6D+OQCS/g=="],"i":"WjxhAJf/WkxZAGT/WlylALUAWlxuAC7/WlR0/gMBWlQ+/nz/WmCVAO7+WnDFABYBWoDV/77+WpCVAE7/WoB9AL7+WrCtAB7/WsCtAM4AWsB9AH7/WsD1ABYBWgCtAOYAWhyMAJr/WhyTAMf/WhysAH0AWhyzAKsAAAAs/hz/AAA2/lz/AABA/p3/AABK/t3/AABV/h0AAAA0ARYBAAB0AQwBAAC0AQMBAADRAd8AAACQAR3/AACGAd3+AAB9AZz+AABHAZb+AAAGAZ3+AADGAKT+AACFAKz+AAAEALr+AACD/8j+"},{"n":"삼성초등학교 병설유치원","t":"k","c":[-22403,45897],"p":"O/4S/37+TwHEAe8AgQGx/g==","b":[],"d":[-22393,46057,0.1458,0.9893,673,240,2],"g":[-21986,45838,0.9933,-0.116,30],"y":0,"f":["O/4S/37+TwHEAe8AowHX/w==","nwG0/4EBsf47/hL/"],"w":"jwHI/3oBLQBcAWkATQF4AAsArQA=","q":"","o":["qgHE/4sBuf4=","qgHE/8gBywA="],"i":"TCR7Aav/X2BjANkAX3DT/9kAX5Cj/9kAX7ADAAkBX8AzAAkBX8DT/wkBX8ADABkAXwC7/wkBXxAH/9gAXxCP/8QAAABp/sb/AABw/gYAAAB4/kcAAAB//ogAAACH/sgAAACO/gkBAACo/jMBAADo/isBAAAp/yQBAABp/xwBAACq/xUBAACsAPcAAADtAO8AAAAtAegAAABuAeAAAACpAdQAAAChAZQAAACaAVMAAACDAZL/AAB7AVH/"},{"n":"은천초등학교","t":"e","c":[-20694,24692],"p":"0vzWAJr+rQDP/vMB6QKdAKcC6P8yA7f/0AKd/gL9//4=","b":[-20902,24937,2],"d":[-20838,24578,-0.9982,0.0606,283,240,4],"g":[-20304,24964,0.3097,0.9508,64],"y":[-21257,24736,16308,116,190,0],"f":["0vzWAJr+rQDP/vMBZQEbAQ==","pwEGAekCnQCnAuj/MgO3/9ACnf4C/f/+0vzWAA=="],"w":"gQH/AJUCoQCkAgz/lQLQ/oYCwf5r/+7+XP/9/mP/j/8=","q":"zf0sAGP/j/8=","o":["iQEZAYoCxgA=","iQEZAYkAbQE="],"i":"zSBOAf4AJzyi/h8AJ1A8/qf/J1BQ/bX/J2Sy/o3/J3SS/aX/J4SC/nX/J5TK/gUAJ4Rq/nX/J7QC/U0AJ8Sa/k0AJ8QK/qX/J8Ty/aX/JwQi/qX/KBxj/9T/KBxl/wIAAAAK/bkAAABL/bMAAACM/a0AAAAL/8YBAADE/4oBAAB9AE0BAAC7ADkBAAD5ACUBAAA3AREBAAC/AnAAAADwArX/AAALA4//AAD2AlL/AADgAhT/AADLAtf+AAAV//T+AADU/vj+AACT/vz+AABS/gH/AAAR/gX/AADQ/Qn/AACQ/Q3/AABP/RL/AAAW/R//AAAQ/V//AAAJ/aD/AAD8/CEAAADv/KMA"},{"n":"삼성중학교","t":"m","c":[-20671,45722],"p":"TQHOAlYCfv3M/wr9uP8Y/Z//HP3K/vT8q/3OAg==","b":[-20458,45787,2],"d":[-20776,46078,0.1492,-0.9888,776,119,4],"g":[-21223,46207,-0.9822,-0.1879,64],"y":[-20821,45516,29884,228,468,1],"f":["TQHOAlYCfv3M/wr9uP8Y/Z//HP3K/vT83v3EAQ==","0f0HAqv9zgJp/s4C","8wDOAk0BzgI="],"w":"6v3pAVb+IwGZ/1cB","q":"av8y/5n/VwE=","o":["z/3kAan9rQKp/ccCxv3IAg==","z/3kAQL+4AA="],"i":"hSvx/RsCnDcf/xYBnEfs/g4BnFNS/iwAnFuBADf+nFspAHUAnFO9/vv9nIfr/ywBnKfr/0QBnIez/vwAnLdr/vwAnMdb/xQBnMcbACwBnMdb/ywBnAcbAOQAnhd3AHQBAAA/AZkCAABMAVkCAABkAdkBAABxAZkBAAB9AVoBAACKARoBAACWAdoAAACiAZoAAACvAVoAAAC7ARoAAADIAdv/AADUAZv/AADgAVv/AADtARv/AAD5Adv+AAAGApz+AAASAlz+AAAeAhz+AAArAtz9AAA3Apz9AAAEAoj9AADEAX39AACEAXH9AABEAWb9AAAEAVr9AADEAE/9AACEAEP9AABEADj9AAAEACz9AADH/yv9AACH/zD9AABH/yT9AAAI/xj9AADZ/iX9AACQ/qT+AACD/uT+AAB3/iT/AABr/mT/AABf/qT/AABT/uT/AAA6/mMAAAAu/qMAAAAi/uMAAAAW/iMBAAAJ/mMBAADY/WIC"},{"n":"관악초등학교","t":"e","c":[-20431,31575],"p":"gv3a/an90P/r/Y0By/7ZAQECRwKSAn/+OwAo/g==","b":[-20052,31987,1,-20723,31841,2],"d":[-20837,31420,0.9921,0.1252,570,120,4],"g":[-21036,31444,-0.997,0.0769,64],"y":[-20239,31478,-1182,160,258,0],"f":["gv3a/aD9W/8=","pf2f/6n90P/G/ZYA","yP2gANv9IQE=","2/0lAev9jQHL/tkBAQJHAgICQgI=","OQLNAJICf/47ACj+gv3a/Q=="],"w":"tf18/w/+WP7+/8H+HADu/g0ASP/+/1f/d/5n/w==","q":"wACf/3f+Z/8=","o":["mv1+/6H92P+7/YoA","mv1+/4T9cf4="],"i":"MizJ/ar/szMyAI//s0M4AFv/s1tWAVIAs1t8ARX/s1MEACoAs1tDAUsAs2+aAMIAs38iAJr+s4/y/9L/s586AKoAs4/y/7r/s7/y/6oAs886AIL+s8/y/3oAs8/y/5IAsw/y/2IAAACf/RP+AACk/VT+AACp/ZX+AACu/db+AACz/Rb/AADD/dn/AAD8/VsBAAAf/oYBAABc/poBAACa/q8BAADY/sIBAAAY/8sBAABZ/9QBAACZ/9wBAADa/+UBAAAaAO0BAABaAPYBAACbAP8BAAAuAnkAAAA3AjkAAABBAvn/AABLArn/AABUAnj/AABeAjj/AADaAXz+AACaAXP+AAAZAWD+AADZAFf+AACYAE7+AAAYADz+AACU/hH+AABT/gr+AAAT/gP+AADS/fv9"},{"n":"삼성고등학교","t":"h","c":[-20266,43802],"p":"mQLN/+8Aa/1m/1H8of4A/LL99ft0/hEDsQHLAw==","b":[-20679,43122,2],"d":[-20266,44149,0.0233,-0.9997,630,240,5],"g":[-20716,44080,-0.9944,0.1061,64],"y":[-20338,43666,15474,250,363,0],"f":["mQLN/+8Aa/1m/1H8of4A/LL99fs6/vQA","Qv44AXT+EQOxAcsDmQLN/w=="],"w":"UP4UAQEATgE=","q":"uP94/wEATgE=","o":["Nf4XAVH+JAI=","Nf4XARj+CwA="],"i":"RSxP/uQA8TceAIsA8UdSAIwA8V+fAHj+8V/d/m7+8VeTAIEA8VfR/ncA8YMqAUUA8aOCAKUA8bOyAKUA8cPKAI0A8cPiAI0A8cMqAXUA8QP6AI0AAABuArn/AABJAoT/AAAkAk//AAD/ARn/AADZAeT+AAC0Aa/+AACPAXr+AABpAUT+AABEAQ/+AAAfAdr9AAD6AKX9AADRAHP9AACcAE39AABnACf9AAAyAAH9AAD9/9v8AADJ/7b8AACU/5D8AABf/2r8AAAk/1D8AADo/jf8AACs/h78AABs/hX8AAAr/hL8AADq/RD8AADR/TL8AAAP/nj+AAAW/rj+AAAd/vn+AAAj/jr/AAAq/nr/AAAx/rv/AAA4/vz/AAA//jwAAABG/n0AAABN/r0AAAB2/kECAAB9/oICAACE/sICAACQ/v8CAADP/g0DAAAO/xsDAABO/ykDAACN/zgDAADN/0YDAAAMAFQD"},{"n":"서울관광고등학교","t":"h","c":[-20175,23107],"p":"VAB1AvoBLgLYAbAA5QEsANcBz//+ARz+BgLG/OgBXPyxAEf8GQCT/NP/ZP15//j+GP9i/779bABH/foAx/xRAZX8EwLl/DwC6fyQAk4AVQI=","b":[-19953,22901,2],"d":[-20378,23552,-0.1424,-0.9898,359,212,5],"g":[-21017,23655,-0.4576,0.8891,64],"y":[-20558,23373,17137,160,168,0],"f":["VAB1ArUBOgI=","4gEyAvoBLgLYAbAA5QEsANcBz//+ARz+BgLG/OgBXPyxAEf8GQCT/BMApfw=","CQDC/NP/ZP15//j+GP9i/779bABH/foAx/xRAZX8EwKX/BQC","1Pw0AuX8PALp/JACTgBVAlQAdQI="],"w":"vvwUAjP/sAE=","q":"gf4KATP/sAE=","o":["svwsAtP8OwLn/EwC6vyIAvj8mAJw/ZAC","svwsAp78HwKd/AYCzPxZAeT8SAE="],"i":"XTiV/pcBXUhi/p4BXVDQ/lIAXVAB/nAAXYQ1//cAXaRl/4cBXbQ1/68AXcRN/1cBXcQd/2cAXcTl/bcBXQRN/z8BAADRAXMBAADLATIBAADFAfIAAADAAbEAAADGAXAAAADMATAAAADEAe//AADCAa//AADHAW7/AADNAS3/AADTAez+AADZAaz+AADeAWv+AADkASr+AADnAen9AADqAWf9AADsASb9AADtAeX8AADJAXL8AACIAW78AABIAWr8AAAHAWX8AADGAGH8AAD7/zj9AADM//X9AAC9/zT+AACv/3T+AACh/7P+AACT//P+AABu/yf/AABD/1f/AAAU/4P/AADg/qv/AACs/tP/AAB5/vr/AABF/iIAAAAS/kkAAADe/XEAAACy/aAAAACI/dIAAABe/QQBAAAr/SoBAAD1/E8BAADT/IIBAADD/MABAADi/WcC"},{"n":"신상도초등학교","t":"e","c":[-19661,9787],"p":"nP7Z/sf8XwGJ/eUB2v2LAVwAEQO+AegAoAIh/8YCNP+gAiH/AQNf/tcCJf7EARH+BgHb/YH/1fz0/vz9IP8w/g==","b":[-19566,9700,2],"d":[-19475,9498,-0.5818,0.8134,948,229,4],"g":[-19566,9126,0.5591,-0.8291,64],"y":[-19917,9957,-21917,298,333,0],"f":["nP7Z/sf8XwGJ/eUB2v2LAVwAEQO+AegANwL0/w==","eQJv/6ACIf/GAjT/oAIh/wEDX/7XAiX+xAER/gYB2/18AH79","QgBX/YH/1fz0/vz9IP8w/pz+2f4="],"w":"VQB5/Y//Rv0m/839sgDp/g==","q":"AP+qAMz+6v7M/tv+F/9y/ib/Y/6yAOn+","o":["ZABj/Yb/0Pw=","ZABj/fcAxv0RAdT9SwHl/Q=="],"i":"az6j/8b/a07N/+T/a1al/SwBa1b1/hwCa14L/zf/a15bACcAa2rnAK0Aa3r3/7UBa4q3AJUAa5onAG0Ba4qHAN0Aa7pXACUBa8qv/6X/a8oPAIUBa8o/AFUBawoPAO3/ax5PAV//AAAg/Q0BAAD6/EIBAAAH/W4BAAA8/ZMBAABy/bgBAACh/acBAADN/XcBAAAH/ooBAAA+/qwBAAB2/s0BAACt/u8BAACM/3YCAAB6ASUBAAD2AUEAAAATAgcAAACHAh7/AACkAuT+AADBAqr+AADeAnD+AADHAjz+AABFAjP+AADDASn+AABGAQb+AAD4/0L9AADD/x79AACN//r8AABw/zH9AAAq/xb+AAAn/07+"},{"n":"국사봉중학교","t":"m","c":[-19263,16985],"p":"df2k/lH9sAIP/q4CbACBAIYDIQAWBO3+sgIO/jACxP4=","b":[-18467,16698,2],"d":[-19460,16944,0.9996,0.0275,551,240,4],"g":[-19928,17017,-0.9994,-0.0345,64],"y":[-19078,16858,15336,176,340,0],"f":["df2k/mn9/v8=","Zv1CAFH9sAIP/q4CbACBAIYDIQAWBO3+sgIO/jACxP51/aT+"],"w":"ef0hAKH95v6w/df+Rf/m/lT/BP9I/9f/","q":"uQCB/0j/1/8=","o":["Xv0gAFX9LgE=","Xv0gAGf9Ev8="],"i":"6DN3/3X/6EN5/0H/6FeFAUIA6Ffg/zIA6F+MAeP+6Ffn/x8A6INh/04A6KN5/04A6IOR/04A6LOp/04A6MPB/zYA6MNh/87+6MPZ/04A6AMJADYAAAB9/WEAAAB7/aIAAAB5/eIAAAB2/SMBAAB0/WQBAABy/aUBAABw/eYBAAB7/ZcCAAC8/ZcCAAD9/ZcCAACP/hgCAAC//uwBAADu/sABAAAe/5QBAABO/2gBAAB+/zwBAACu/xABAADd/+QAAAANALgAAAA9AIwAAABxAGgAAACyAGAAAADyAFgAAAAzAVAAAAA1AjEAAAB1AioAAAC2AiIAAAD2AhoAAAA3AxIAAAB2AwkAAACSA87/AAAqAtz+AAAf/8f+AADe/sb+AACd/sT+AABc/sL+AACZ/b3+"},{"n":"영락의료과학고등학교","t":"h","c":[-19140,36473],"p":"qfu8AagD7QJWBDb+VwLr/VYC+P1K/Bz9","b":[-18332,36138,1],"d":[-19060,36136,-0.1918,0.9814,810,240,4],"g":[-19020,35885,0.1404,-0.9901,64],"y":[-19175,36595,13777,298,333,1],"f":["qfu8AagD7QJWBDb+VwLr/VYC+P2aALn9","VgCv/Ur8HP2p+7wB"],"w":"dQDG/fQBXf4DAmz+5QEC/9YBAv9NALv+","q":"3f96AE0Au/4=","o":["eQCr/W7/hf0=","eQCr/YUB0f0="],"i":"pCczAMH9gj/p/zb/gk+2/yz/gl/jAHP/gl9N/yT/gldsANABglfX/oEBgoNhAbz/gqNZAET/grOJAET/gsMRAET/gsOZ/yz/gsOhAFz/ggOB/yz/gh+N/5r+gh/n/6z+gh8UALX+AADi+6wBAAAi/LYBAABi/L8BAACj/MkBAADj/NMBAAAj/dwBAABk/eYBAACk/e8BAADk/fkBAAAl/gMCAABl/gwCAACl/hYCAADl/h8CAAAm/ykCAABm/zMCAACm/zwCAADn/0YCAAAnAE8CAABnAFkCAACnAGMCAADoAGwCAAAoAXYCAABoAX8CAACpAYkCAADpAZICAAApApwCAABpAqYCAACqAq8CAADqArkCAAAqA8ICAABrA8wCAACXA7sCAACgA3sCAACqAzoCAACzA/oBAAC8A7oBAADFA3kBAADPAzkBAADYA/kAAADhA7gAAADqA3gAAAD0AzgAAAD9A/f/AAAGBLf/AAAQBHf/AAAZBDb/"},{"n":"신림중학교","t":"m","c":[-19019,42923],"p":"iAOIABwAef25+5f+JP6GAO0APAM=","b":[-19570,42638,2],"d":[-18635,42830,-0.7003,0.7139,984,240,4],"g":[-19141,43402,-0.6972,0.7169,64],"y":[-18896,43122,7922,298,430,0],"f":["iAOIABwAef25+5f+JP6GAG3/xwE=","n//3Ae0APAOIA4gA"],"w":"k//SAXcBrf8=","q":"ewDHAHcBrf8=","o":["gP/lAUEAogI=","gP/lAb7+KQE="],"i":"CS64//ABBD6KARAABE6vATUABF4SAqcABF6WADD/BFZhAF0CBFbl/uYABIJ5AjkBBKIpAaH/BIJJAmkBBLJpAOH+BML5AIn/BMLhAHH/BMLRAWEABALJAFn/AABPA3YAAAAeA0oAAADuAh8AAAC9AvT/AACNAsj/AABdAp3/AAAsAnL/AAD8AUb/AADLARv/AACbAfD+AABqAcT+AAA6AZn+AAAXAJX9AADZ/6P9AACa/7P9AABb/8P9AAAc/9P9AADd/uP9AACe/vP9AABf/gP+AADl/GP+AACm/HP+AABn/IP+AAAo/JP+AADy+6X+AAAl/M7+AABX/Pf+AACK/B//AAC9/Ej/AADw/HH/AAAi/Zn/AABV/cL/AACI/er/AAC7/RMAAADt/TwAAAAg/mQAAABQ/pAAAAB//r0AAACt/uoAAADc/hgBAAAL/0UBAAA5/3IBAABo/6ABAAD0/ygCAAAiAFUCAABRAIIC"},{"n":"삼성학교","t":"e","c":[-17872,11045],"p":"3P5r/uP9WgBuAJUBIAFBANcCQwDiAp3/HQGQ/w==","b":[-17346,11023,2],"d":[-17923,10944,-0.4488,0.8936,638,159,4],"g":[-18263,10837,-0.8934,-0.4492,64],"y":[-17976,11145,26753,130,160,0],"f":["3P5r/oj+Ef8=","af5P/+P9WgBuAJUBIAFBANcCQwDiAp3/HQGQ/9z+a/4="],"w":"if44/8f/p/8=","q":"mP9kAMf/p/8=","o":["cf4s/2T+Uf/4/SYA","cf4s/3/+G//R/nv+5/57/g=="],"i":"0D77//b/0E4pAA4A0FJH/8z/0FLt/n4A0Gav//kA0HYz/6P/0IYb/+v/0Ja7/pMA0IYb/9P/0LYD/4v/0Mbz/9P/0MYjAOv/0MZTAAMA0AZTADMA0R6//ij/0R4xAOL/"},{"n":"구암초등학교","t":"e","c":[-17151,21870],"p":"wv32AFz+GwOXAfEBqQJnACcCSf+AAi7+pf4d/TX+Tf0C/qL/Gf6YAA==","b":[-16661,21877,2],"d":[-17273,21869,0.4496,0.8932,1033,240,4],"g":[-17543,22655,0.3385,0.941,64],"y":[-17175,22158,-11044,266,453,1],"f":["wv32AFf+CAM=","mf4FA5cB8QGCAp8A","hgKaAKkCZwAnAkn/gAIu/qX+Hf01/k39Av6i/xn+mADC/fYA"],"w":"cv4AA4z/CwA=","q":"6P8gAYz/CwA=","o":["e/4ZA3n/vgI=","e/4ZA1/+JANX/gcDQ/7kAhL+NgI="],"i":"4SCm/ukCMDH//oAAMEEu/2gAMFlp/5QCMFleAZcBMFFx/qgAMFFnAKv/MG32AJ7/MH06/q0AMI0iAXX/MI1SAdX/ML2CATUAMM0i/sUAMM06AaX/MM0K/m0BMA1qAQUAMBEB/tcAAAD2/VgBAAAI/pYBAAAZ/tUBAAAr/hMCAAA9/lICAABO/pECAAC7/t8CAAA2/7MCAACw/4cCAADt/3ECAAAqAFsCAABoAEUCAAClAC8CAADiABkCAAAfAQMCAABcAe0BAACSAc4BAAC4AZkBAADdAWMBAAACAi4BAAAnAvkAAACHAlcAAABsAhwAAABRAuH/AAA2Aqb/AAAbAmr/AAAWAi3/AAAqAu/+AAA9ArH+AABRAnP+AABYAjz+AAAaAiv+AADbARn+AACcAQj+AABeAff9AAAfAeb9AADgANT9AACiAMP9AABjALL9AAAkAKD9AADm/4/9AACn/379AADr/kr9AACt/jj9AABx/k79AABK/nf9"},{"n":"구암중학교","t":"m","c":[-16032,18171],"p":"WvzS/lf8lAC7/MIAHv3ZAFX+5wAY/+QAigAlAaUCxQG0A3X/3wHl/jH/sP4I/+7+","b":[-15570,18450,2],"d":[-15727,18183,-0.1638,0.9865,807,238,4],"g":[-15744,18508,-0.2856,0.9583,64],"y":[-16536,18163,15294,176,370,1],"f":["WvzS/lr83/4=","WvwD/1f8lAC7/MIAHv3ZAFX+5wAY/+QAigAlAf8ARwE=","QQFbAaUCxQG0A3X/3wHl/jH/sP4I/+7+WvzS/g=="],"w":"JQFAAYb/0QCk/1kAs/9KAC8BGQA=","q":"CP74/y8BGQA=","o":["HQFaASACqAE=","HQFaAY4AMAEYABsB"],"i":"5Ttp/+3/5Utn/yEA5V/1/kj/5V8q/TX/5Vfm/rsA5Vcb/agA5YOH/yj/5aNv/yj/5YNX/yj/5bM//yj/5cOH/7j/5cOH/+j/5cOH/zAA5QOH/0gAlR+6/+D/lR/n/+f/lR8UAO//lR9CAPb/lR9vAP7/lR9/ASsAlR+tATIAlR/aAToAlR8IAkEAlR81AkkAAABx/Er/AABx/Iv/AABw/Mz/AABw/A0AAABw/E4AAAB4/IkAAACz/KQAAADy/LYAAAAx/cIAAABy/cUAAACz/cgAAAD0/csAAAA1/s4AAAB2/s8AAAC3/s4AAAD4/s0AAAA5/9IAAABzAVEBAACxAWQBAADvAXYBAAAtAokBAABsApsBAACfApcBAAC7AlwBAADWAiABAADxAuUAAAAMA6oAAAAnA28AAABCAzQAAABdA/n/AAB4A77/AACRA4T/AABTA3D/AAAVA13/AADXAkr/AACYAjf/AABaAiT/AAAcAhH/AADeAf7+AACdAfj+AABdAfP+AAAcAe7+AADbAOn+AACaAOT+AABZAN/+AAAZANr+"},{"n":"소슬유치원","t":"k","c":[-15895,21449],"p":"ov+qACkBGgDzAGX/7/+i/yb/e//u/kwA","b":[-16044,21413,2],"d":[-15920,21459,-0.3224,-0.9466,175,175,2],"g":[-15920,21353,0.0459,-0.9989,30],"y":0,"f":["ov+qACkBGgDzAGX/+f+g/w==","1v+d/yb/e//u/kwAov+qAA=="],"w":"5/+y/+P//f8=","q":"","o":["6P+X/8H/mP8t/3z/Gf+F/wr/v/8=","6P+X//z/mv/lAGP/"],"i":"4icFALj/1sgmAK3/1sh+/20A1swOAN3/1gg+AK3/AABNAKX/"},{"n":"신봉초등학교","t":"e","c":[-15299,26453],"p":"z/8aAtYArQAjAv7+GwNJ/ccBsfyhAX792QA1/VgAEv45/7X+P/+p/4L+OgC6/W0ARP3iAhH/9gI=","b":[-15751,27018,2],"d":[-15193,26368,-0.6759,0.737,419,240,4],"g":[-15043,26570,0.7905,0.6124,64],"y":[-15393,26627,24505,213,280,1],"f":["z/8aAusAkQA=","FQFaACMC/v5SAqz+","9AKO/RsDSf3HAbH8oQF+/dkANf1YABL+Of+1/j//qf+C/joAuv1tAET94gIR//YCz/8aAg=="],"w":"8gBqAGIAtf8=","q":"ov+uAGIAtf8=","o":["BwF7AK0Bpv8=","BwF7AGkAVQE="],"i":"PVJl/5r/PVKH/qYAPVrf/8IBPVJx/6v/PWaE/zn/PXZs/2n/PYbk/2n/PZbc/ikAPYYk/8EBPbbE/nkBPcYsAJn/PcYUAIH/Pcbk/1H/PQY8/8n/AADO//MBAAAZAIkBAAA/AFUBAAD2Alv9AADFAj39AACKAiL9AADZAdX8AADNARX9AADBAVX9AACuAZH9AABxAYb9AAA0AXD9AAD3AFn9AADNAHr9AACsALL9AACLAOr9AABqACL+AAAyAEP+AAD6/2P+AADB/4P+AACJ/6P+AABS/8T+AABT/wX/AABW/4f/AAAT/+n/AACs/jgAAAB0/lYAAAA1/mYAAAD2/XcAAADK/ZkAAAC//dkAAACz/RkBAACn/VkBAACb/ZkBAACP/dkBAACD/RkCAAB3/VgCAABr/ZgCAABv/csCAAD0/twCAAAl/7oCAABQ/4kCAAB6/1gCAACl/yYC"},{"n":"구암고등학교","t":"h","c":[-14146,18684],"p":"/PvY/8oBlAEtA2cCPgSNAPP8rv0=","b":[],"d":[-14429,18669,-0.0153,0.9999,869,240,5],"g":[-14484,18850,-0.2861,0.9582,64],"y":[-13690,18881,-19581,160,468,0],"f":["/PvY/43+nAA=","z/6wAMoBlAEtA2cCPgSNAJ0BhP8=","DADm/vP8rv38+9j/"],"w":"s/6VAOX+/v8=","q":"yAHFAOX+/v8=","o":["q/6uAK7//AA=","q/6uAKj9YgA="],"i":"Qy/m/pIABDMDAAwABEMWANz/BFd7APUABFeVAtABBF8WA5UABFeMAOYABIvU/5YABKs0AKb/BLu8/5YABMvs/2YABMtMAHb/BMvs/8YABAsEAMYAAAA6/NH/AAD0/AkAAAAz/RwAAABx/S4AAACv/UEAAADu/VMAAAAs/mYAAABq/nkAAAAl/7AAAABj/8MAAACi/9YAAADg/+gAAAAeAPsAAABcAA0BAACbACABAADZADMBAAAXAUUBAABWAVgBAACUAWoBAAAKAp4BAABCAr8BAAB6AuABAACyAgICAADqAiMCAAAhA0QCAABjA9kBAACEA6EBAACkA2gBAADEAzABAADlA/cAAAAFBL8AAAAHBJEAAADLA3kAAACOA2IAAABSA0oAAAAVAzIAAADZAhoAAACcAgIAAABgAuv/AAAjAtP/AADnAbv/AACqAaP/AADH/+X+AACK/83+AABO/7X+AAAR/53+"},{"n":"청룡초등학교","t":"e","c":[-13495,36808],"p":"igEZ/WYBHf1QAVP81f+L/CP+BACP/SEBjP2EAiECdAIFArQBOgKsAQUCswFaASH9","b":[-13318,37316,2],"d":[-13469,36957,-0.0075,-1.0,815,127,4],"g":[-13030,36891,0.9895,-0.1446,64],"y":[-13390,36535,-31342,236,298,1],"f":["igEZ/WYBHf1QAVT8","1P+M/CP+BACP/SEBjP2EAiECdAIFArQBOgKsAQUCswHWAXUA","zAExAFoBIf2KARn9"],"w":"vwFWABoAiAA=","q":"aQDv/hoAiAA=","o":["2gFSALQBR/8=","2gFSAAICXQE="],"i":"XySoASkABThrAC8ABUifAC4ABVRy/zj+BVR1/6n/BVxdATT+BVxgAab/BWjM/0MABXiE/0MABYjUACsABZhU/xMABYgcASsABbi8AEMABchs/+P/Bchs/8v/Bchs/4P/BQj8/ysABRhw/4UABRhC/4UAAABJAe/8AABCAa/8AAA6AW78AAD6AHj8AAC6AIH8AAB6AIv8AAA5AJT8AAD5/578AADR/8n8AAC1/wP9AACY/z79AAB8/3j9AABf/7L9AABD/+39AAAm/yf+AAAK/2L+AADt/pz+AADR/tb+AAC0/hH/AACY/kv/AAB7/ob/AABe/sD/AABC/vr/AAAl/jQAAAAH/m4AAADp/agAAADL/eEAAACt/RsBAACm/VsBAACm/ZwBAACl/d0BAACl/R4CAACk/V8CAADY/WsCAAAZ/moCAACf/2UCAADg/2QCAAAhAGMCAABiAGICAACjAGECAADkAGACAAAlAWACAABmAV8CAACnAV4CAADoAV0CAAAAAjoC"},{"n":"문영여자고등학교","t":"h","c":[-13175,40076],"p":"1//2+v398/zT/af+kP2g/nT9rv8E/Ir/xvvvAWf75QFZ+2MCAvx1Aur7cwM//MwDYQAsBH4AGwOwAPoC3gDGAoQC9QLEArcA8ATuAAMFLgANBWb/BQUx/mcCff5EAnX+LAJP/q8BDvs=","b":[-12454,39915,2],"d":[-14004,40444,0.9947,0.1024,480,240,5],"g":[-12613,39653,0.8969,-0.4423,64],"y":[-13211,40516,-16747,213,298,1],"f":["1//2+v398/zT/af+kP2g/nT9rv8E/Ir/xvvvAWf75QFZ+2MCAvx1Aur7cwM//MwDYQAsBH4AGwOwAPoC3gDGAoQC9QLEArcA8ATuAAMFLgANBWb/BQUx/mcCff5FAnX+","KAI4/q8BDvvX//b6"],"w":"IgJh/tD8cQE=","q":"3P+4AdD8cQE=","o":["OgJV/jICO/4PAk79","OgJV/kgCav5fAnH+LQNd/g=="],"i":"KyUJAjf+vDOX/tYBvEOS/goCvFcN/4ICvFd9AKkCvF87/8cAvF+rAO0AvIu5/vYAvKuh/m4BvLuJ/l4CvMu5/sYAvMuh/j4BvMuJ/i4CvAuh/iYBvRPD/BkCvRPb/DQBvRPk/NgAAADM/yT7AACg/1T7AAB0/4T7AABH/7P7AAAb/+P7AAA+/tH8AAAU/gL9AADY/b7+AACk/cj+AACd/Qn/AACW/Un/AACQ/Yr/AAB9/cX/AAA6/Kf/AAAW/MX/AAAQ/AYAAAAJ/EYAAAAJ/CUDAAAD/GYDAAAt/JYDAABdAHADAABkADADAACCAPwCAACzANICAAAmAbYCAABmAb0CAACnAcQCAADnAcsCAAAoAtICAABpAtoCAAB1AqACAAB9Al8CAACEAh8CAACLAt4BAACSAp4BAACZAl0BAACgAhwBAACoAtwAAAC6AqEAAAD7AqQAAAA7A6oAAAB8A7EAAAC9A7cAAAD9A74AAAA+BMQAAAB/BMsA"},{"n":"상현초등학교","t":"e","c":[-12027,15788],"p":"7f/1/X7+Vf9d/oL/TP6s/0j+3P9f/g4A//+/ASoA4QFcAOUBwAGdAMIBdQBIAfT/HQFz/7MAD/+bAKT+","b":[],"d":[-11977,15646,-0.7133,-0.7008,240,240,4],"g":[-12276,15486,-0.6924,-0.7215,64],"y":[-12047,15469,-23651,108,123,0],"f":["7f/1/R//uv4=","7v7q/n7+Vf9d/oL/TP6s/0j+3P9f/g4A//+/ASoA4QFcAOUBwAGdAMIBdQBIAfT/HQFz/7MAD/+bAKT+7f/1/Q=="],"w":"E//f/ikAaf8=","q":"7P/B/ikAaf8=","o":["AP/M/on+R/9l/nb/WP6R/w==","AP/M/sP/Ef4="],"i":"8yk4/8H++jk1AAz/+klaAOj++lVi/93++l0KADj++mnoAAUA+nlwABX/+ong/43/+pnI/3X/+omIADUA+rlYAGUA+slAAC3/+smIAOX++slYAC3/+glwAJ3+AADt/gz/AACP/mb/AABs/pz/AABi/tv/AABjATMAAAA3AQQAAAAgAcf/AACVAPb+AABcAIb+AAAuAFj+"},{"n":"봉현초등학교","t":"e","c":[-9815,20208],"p":"ifwtAHH8RAB0/HoAxPzTAer8BQIV/fsBhP3FATX/XQFTAcMAxgIQAP0CF//3Ahb+6QBN/jMAWf7L/7D+A//x/8X+FAA=","b":[-9537,20275,2],"d":[-9877,20072,-0.9911,0.1328,239,240,4],"g":[-10074,20570,0.2354,0.9719,64],"y":[-10308,20416,-14379,146,348,0],"f":["ifwtAHH8RAB0/HoAxPzTAer8BQIV/fsBhP3FAdz+cgE=","H/9iAVMBwwDGAhAA/QIX//cCFv40Air+","egE+/ukATf4zAFn+y/+w/gP/8f/F/hQAifwtAA=="],"w":"+f5ZAbX/ef8=","q":"E/7QALX/ef8=","o":["AP9zAQMALAE=","AP9zAfv9sgE="],"i":"VzAC/lIAV0A1/ksAV1hR/YcBV1Ao/VMAV1hW/XIBV1DQ/i4AV2wB/b4BV3yh/xYBV4yh/J4AV5w5/nYBV4y5/yYAV7zR/yYAV8xx/4YAV8xZ//b/V8yx/l4BVwyZ/l4BAACL/F4AAACk/N0AAACz/B0BAADQ/JsBAABW/cEBAACS/aoBAADR/ZoBAAAQ/osBAADO/l0BAADJ/xoBAAAHAAgBAABGAPYAAACEAOQAAABAAa8AAAB7AZUAAAC2AXkAAADwAVwAAAArAkAAAABmAiQAAACgAggAAAC7AtP/AADJApP/AADXAlT/AADlAhT/AADjAtP+AADiApL+AADgAlH+AAC/AjT+AAC6AGj+AAB5AG3+AAA5AHP+AAAHAJ3+AADY/8n+AACT/zf/AABP/6b/AAAH/jQAAADG/TcAAACF/ToAAABE/TwAAAAD/T8AAADC/EIA"},{"n":"원당초등학교","t":"e","c":[-8992,31171],"p":"v/5fAeX+JwK7/3oCvQLsAKQAW/3x/Gr/Dv5eAIf+1QA=","b":[],"d":[-8743,31097,-0.8652,0.5014,788,240,4],"g":[-9294,31621,-0.9825,0.1864,64],"y":[-9031,31294,-26139,298,370,0],"f":["v/5fAcv+oAE=","2P7jAeX+JwK7/3oCvQLsAKQAW/3x/Gr/Dv5eAIf+1QC//l8B"],"w":"4/6+Ae0Avf8=","q":"2f97AO0Avf8=","o":["yf7DAdn+GwLr/i4Cd/9kAg==","yf7DAa/+UQGC/uMAcP7MAA=="],"i":"eiz9/uoBWD3nAB4AWE0BAUsAWFVc/k8AWFVD/9wBWF1wABn/WF1XAaYAWGlxAWMBWHmxAMMBWImp/9v+WJkpAXsBWInx/6v+WLn5AJMBWMn5APv/WMnJAJv/WMmZAFP/WAmxAIP/Vh1IAKj+Vh1fAND+Vh12APj+Vh27AG//Vh1dAYYAVh10Aa4AVh2LAdYAAADb/nQBAAAX/yACAABT/zgCAADM/1YCAAAFADgCAAA/ABsCAAB5AP0BAADsAMEBAAAmAaMBAADTAUoBAAANAiwBAABHAg4BAACAAvAAAACKAsQAAABpAowAAABIAlQAAAAnAhwAAAAGAuT/AADlAaz/AADEAXT/AACjATz/AACCAQT/AABhAcz+AABAAZT+AAAfAVz+AAD+ACT+AADdAOz9AAC8ALT9AACbAHz9AABjAJv9AAAqALr9AADx/9r9AAC4//r9AAB//xn+AABH/zn+AAAO/1n+AADV/nj+AACc/pj+AABj/rf+AAAr/tf+AADy/ff+AAC5/Rb/AACA/Tb/AABI/Vb/AAAm/Xf/AABX/aL/"},{"n":"숭실대학교","t":"u","c":[-7986,14195],"p":"Zvm/+T/5rfzc9rT8qvbC/Y70zf1+84j+L/ZnAjQLfwZVDHYGUg1KBSUMagREDLYD1AvjAqIIeAFkB2r/YAbJ/rEFGf6UBYD9kAWf/P4FN/xgBbT7wwOP+yMC2fqP/3f53/1M+Qf9XPn6+k35bPoi+cb5Pfk=","b":[-8102,13381,2],"d":[-8376,13308,-0.9976,-0.0699,883,240,6],"g":[-8000,12575,0.4728,-0.8812,90],"y":[-9908,14165,16859,298,438,1],"f":["Y/n6+T/5rfyZ97L8","2va//Kr2wv2O9M39fvOI/i/2ZwLN+OkC","XwxqBgcNowU=","Qg09BYQMsQQ=","PQx8BCUMagREDLYD7gsUAw==","3AvyAtQL4wKZC8kC","qwpgAlEKOAI=","mghrAawH4f8=","Vwdh/2AGyf5HBrD+","xwUu/rEFGf6sBf/9","kQXO/JAFn/z+BTf8cwXE+w==","0AOQ+8MDj/ukA4H7","EQNB+1MC7vo=","BALI+uMBtvo=","Nfor+f/5NPk=","rPlh+Yz5jPk="],"w":"6v+8+RD/U/qn/lP6mP5i+m3+iPw=","q":"fvji/376Qf1t/oj8","o":["9/+k+Yz/bvnz/l75","9/+k+eQAI/o="],"i":"vyas/675SzxH+q3/S0xN+uH/S1BN98/+S1iv+fUAS1iU9zMBS1Bi+ab+S6Qm+sL+S7Qm+nr+S8Qm+vL+S8T2+Xr+S8Te+Xr+SwQO+nr+AAB8+eX5AAB3+VP6AABx+cH6AABr+S/7AABl+Zz7AABf+Qr8AABZ+Xj8AAAs+cb8AAC++Mf8AABQ+Mj8AADi98n8AAB098v8AAAG98z8AACW9tv9AAAo9t39AAC69d/9AABM9eH9AADe9OP9AAB29Pr9AAAc9Dn+AADB83f+AADI88f+AAAG9CH/AABF9Hz/AACE9Nb/AADD9DAAAAAB9YsAAABA9eUAAAB/9T8BAAC+9ZoBAAD89fQBAAA79k4CAACm9mYCAAAS93sCAAB+95ACAAAF+g4DAABx+iMDAADd+jgDAABJ+00DAAC1+2IDAAAh/HcDAACN/IwDAAD5/KEDAABl/bYDAADR/csDAAA9/uAD"},{"n":"봉천초등학교","t":"e","c":[-7573,28931],"p":"D/8G/JP8PP28/bL/mAAzBeMA4gTjATMD2AJ5ASwDLQFEADT8","b":[-7293,28985,2],"d":[-7313,28589,-0.8603,0.5098,1449,123,4],"g":[-6879,29369,0.8749,0.4843,64],"y":[-7824,28782,-26067,250,468,0],"f":["D/8G/JP8PP28/bL/H/9eAg==","OP+OAkz/tQI=","ZP/kApgAMwXjAOIE4wEzA6YC1AE=","xwKYAdgCeQEJA00B","HQM7ASwDLQFEADT8D/8G/A=="],"w":"pwKtAfkAsP4=","q":"Bf9r//kAsP4=","o":["vgK6AdwChgEwAzYBJwMaAQkD5gA=","vgK6ATwCpwI="],"i":"tiKAAs8BXT3v/+D+XU3V/7P+XVWR/fb+XVW5/ukAXV1R/+z9XV15AOD/XWmr/0b+XXkjADb/XYmzAJ4AXZnD/47+XYl7//79XblrAM4AXcmr/3b+Xcl7/xb+XclL/879XQlrAMb/XR2R/1n8XR2o/4H8XR3A/6n8AAD4/iz8AAC+/kn8AACD/mX8AABJ/oL8AAAO/p78AADU/br8AACZ/df8AABf/fP8AAAl/RD9AADq/Cz9AAC1/Er9AADQ/IX9AADs/MD9AAAI/fv9AAAj/Tb+AAA//XD+AABb/av+AAB2/eb+AACS/SH/AACu/Vz/AADJ/Zb/AADn/dD/AAAF/goAAAAi/kQAAABA/n4AAABe/rcAAAB8/vEAAACa/isBAAC4/mQBAADW/p4BAAD0/tgBAAAS/xECAAAw/0sCAACK//gCAACo/zIDAADG/2sDAADk/6UDAAACAN8DAAAgABgEAAA+AFIEAABcAIwEAAB6AMYEAACYAP8EAADBAOMEAADmAK4EAAAHAXYE"},{"n":"봉원중학교","t":"m","c":[-7197,27760],"p":"4PtX/0X9/v+V/ZQA0f7DAGAAbgMGBOsAYgPm/44CnP+gAX/+a/+N/bT8pf0=","b":[-6770,27606,2],"d":[-6641,27997,-0.5026,-0.8645,627,240,4],"g":[-6273,28068,0.567,0.8237,64],"y":[-7525,27588,-19562,236,298,0],"f":["4PtX/0X9/v+V/ZQA0f7DAGAAbgN5AFwD","lwBIA38DRwE=","uAMgAQYE6wBoA+7/","KAPR//UCwP8=","qwKm/44CnP+gAX/+a/+N/bT8pf3g+1f/"],"w":"kgMlAaMDngCjA48AZwMmACUC4gA=","q":"uP5U/7UAQwElAuIA","o":["oQM7AQIE+QD9A+IAvgN8AA==","oQM7AcYC0AE="],"i":"iSG+A/EABTvh/8z/BUvN//3/BVex/fL/BVcH/30ABV9p/iv+BV/A/7b+BYuI/40ABasAAG3/BYswAPX+Bbug/40ABcvo/53/BcsYACX/BctY/6UABQu4/xUAVxmOATUBVxlmAUwBAAAc/Fj/AABX/HT/AACR/I//AADM/Kv/AAAH/cb/AABC/eL/AABr/REAAACJ/UsAAACr/X8AAADr/YkAAAAs/pIAAABs/psAAACs/qUAAADn/rkAAAAI//EAAAAp/ykBAABQACIDAACsABwDAADhAPcCAAAXAdICAABMAa4CAACCAYkCAAC3AWQCAADtAT8CAAAjAhoCAABYAvUBAACOAtABAADDAqwBAAD5AocBAAAuA2IBAABkAz0BAADRA8QAAAABA93/AABaAoP/AAAxAlH/AAAHAh//AADdAe3+AACzAbz+AABKAXX+AAAPAVv+AADTAEH+AACXACj+AABcAA7+AAAgAPT9AADk/9v9AACo/8H9"},{"n":"인헌초등학교","t":"e","c":[-5530,36380],"p":"WgLLAAQCAP+kATD+bgFJ/TkB+/yHAJH8qf98/Iz+n/wW/Tv9V/3rAD8AowObAMMDywBfA1oBmgOLAScDVAJuA/QCKgLaAyQC5AMBAjMEFwIwBCICRAQiAhIE0gHoA98BlwPLAQ==","b":[-5821,35805,2],"d":[-5673,36158,0.3914,0.9202,849,140,4],"g":[-6194,36631,-0.7077,0.7065,64],"y":[-5517,36487,19767,298,453,1],"f":["WgLLAAQCAP+kATD+bgFJ/TkB+/yHAJH8qf98/Iz+n/wW/Tv9Vv3dAA==","gf0SAT8AowObAMMDywBfA1oBmgOLAScDVAJuA/QCKgLaAyQC5AMBAjMEFwIwBCICRAQiAhIE0gHoA98BlwPLAVoCywA="],"w":"df3uAHb/Lv8=","q":"DQBrAHb/Lv8=","o":["Yv0BASX+uAE=","Yv0BAVD96wBC/f7/"],"i":"/y2j/QQBCTHN/yr/CUH9/xX/CVGVAOH+CVGR/r//CVmIARcBCVmE//UBCWX0/vkBCXVeAOz+CYVOAbz+CZVm/sT/CYXu/SQACbnWALz+CcUuAAT/CcWu/qz/CcUWAAT/CQXG/pT/AABAAsMAAAA0AoMAAAAoAkMAAAAcAgMAAAAQAsP/AAAEAoP/AAD4AUP/AADrAQT/AADQAcn+AAC1AY7+AACaAVP+AACFARX+AAB3Adb9AABoAZf9AABZAVf9AAA2ASH9AAAFAfj8AADNANf8AACVALX8AABYAKX8AAAXAJ/8AADX/5n8AACW/5f8AABW/578AAAV/6b8AADV/q78AACU/rb8AABY/s/8AAAc/uj8AADg/QH9AACk/Rr9AABo/TP9AAAv/U79AAAz/Y79AAA4/c/9AABF/ZL+AABK/dP+AABO/RP/AABT/VT/AABX/ZX/AABc/db/AABg/RcAAABl/VgAAABp/ZkAAADJ/TQBAAD4/WEB"},{"n":"구립흑석어린이집","t":"k","c":[-5369,10640],"p":"XP9v/2n/2gCk//MA6f/wAGkAZwDWAKT/5gBK/3v/Wf8=","b":[],"d":[-5377,10639,0.0257,0.9997,244,154,2],"g":[-5526,10675,-0.9994,0.0359,30],"y":0,"f":["XP9v/2L/EgA=","Y/81AGn/2gCk//MA6f/wAGkAZwDWAKT/5gBK/3v/Wf9c/2//"],"w":"df8jAPj/DAA=","q":"","o":["Wv8kAGD/1wCU//AAwv/5AA==","Wv8kAFP/b/9r/13/pf9W/w=="],"i":"FyyH/0EAEWDs/4IAEXA0ACIAEZA0AFIAEbCk/2oAEcC8/zoAEcC8/1IAEcBkACIAEQCk/1IAAAB9/1wAAAB//50AAACT/9IAAADS/9kAAAADALEAAAAvAIIAAABaAFEAAAB6ABkAAACZAOD/AAC5AKf/AADIAGn/"},{"n":"상현중학교","t":"m","c":[-4530,16881],"p":"Av8d/RD99P8P/ZoAMgCfAt0A1AJaAQgDJwI3AaYCuf8mAqb+egEB/jkB3f3LALb9EwCA/XD/ZP0m/0b9Fv83/Q7/IP0=","b":[-4073,17138,2],"d":[-4414,16576,-0.2835,0.959,779,115,4],"g":[-4307,16303,0.3277,-0.9448,64],"y":[-4504,16978,28542,298,363,0],"f":["Av8d/UX+MP4=","of0g/xD99P8P/ZoAMgCfAt0A1AJaAQgDmAF9Ag==","nAFyAicCNwGmArn/JgKm/noBAf45Ad39AAHJ/Q==","vwCz/RMAgP1w/2T9Jv9G/Rb/N/0O/yD9Av8d/Q=="],"w":"2QDP/Q8Cxv4PAtX+8QE+/+IBTf9wANz+","q":"GgBhAHAA3P4=","o":["4gC1/RkAeP3d/239","4gC1/TcB0v1uAe/9hgEA/skBP/4="],"i":"JienAM/9RT+nACP/RU/ZADL/RVMz/zL/RVOz/uIARVuBAeH/RVsCAZABRYf3/83+Raev/7X+RYdn/53+Rbc3/7X+Rcc3/xX/RcenAXX/Rcc3//3+RQePAb3/AADy/l79AADN/pT9AACp/sn9AACD/Xb/AABe/az/AAA5/eL/AAAn/R0AAAAn/V4AAAA2/ZcAAABt/boAAACk/d0AAADa/QABAAAR/iMBAABI/kcBAAB+/moBAAC1/o0BAADs/rABAAAi/9MBAABZ//cBAACP/xoCAADG/z0CAAD9/2ACAAAzAIMCAABwAJkCAACuAKwCAADsAMACAAAoAdkCAABXAdMCAAByAZcCAAAkAvUAAAA5ArcAAABNAnoAAABiAjwAAAB2Av7/AACLAsH/AAB0AoX/AABYAkr/AAA9AhD/AACgAUb+AABxARn+AACAALn9AABCAKf9AAADAJb9AADD/4v9AACD/4D9AABF/239"},{"n":"상도중학교","t":"m","c":[-4252,20881],"p":"GP6Q/Qr+wP9E/VAADP8lA2UBOwLHArsB1AFv/nYBMf5TASj9Z/4a/Q==","b":[],"d":[-4252,20275,0.0615,0.9981,724,117,4],"g":[-3778,20501,0.9416,-0.3366,64],"y":[-4256,20898,-30800,250,298,0],"f":["GP6Q/Qr+wP9E/VAADP8lA2UBOwLHArsB4wGl/g==","xwFn/nYBMf5hAZD9","VgAj/Wf+Gv0Y/pD9"],"w":"yQGK/gEAr/0=","q":"/P8RAAEAr/0=","o":["4gGB/tYBbP6KATz+fQEl/msBsf0=","4gGB/i0ChP8="],"i":"4CTJAb3+KDDC/9T+KECP/9f+KFTs/mj/KFQD/9kAKFz0AEj/KFwLAbkAKIhU/+L+KKi8AMr+KIh0AMr+KLgM/+L+KMhEAMr+KMjsAMr+KMjc/vr+KAgsAMr+KBCX/7r9KBDF/7f9KBDZAKb9KBAHAaP9AAAv/rb9AAAt/vf9AAAs/jj+AAAq/nn+AAAp/rr+AAAn/vv+AAAl/jz/AAAk/n3/AAAi/r7/AAD4/ev/AADD/REAAACO/TcAAABr/WEAAACN/ZgAAACw/c8AAADT/QYBAAD1/T0BAAAY/nQBAAA7/qsBAABd/uIBAACA/hkCAACi/lACAADF/ocCAADo/r4CAAAK//UCAAA+//gCAAB7/+ACAAC3/8kCAAD0/7ECAAAwAJkCAABtAIICAACpAGoCAADmAFICAAAjATsCAABfASMCAACcAQ0CAADZAfcBAAAXAuEBAABUAssBAACRArUBAACfAocBAACNAkkBAAB7AgoBAABpAswAAABXAo0AAABFAk8A"},{"n":"관악중학교","t":"m","c":[-4062,31817],"p":"6v9LBBEDwv7gA4z+ZwEI/NgAD/w6AEv80f/D/Ef8QQFk/SYC1P0NAw==","b":[-4069,32592,2],"d":[-3987,31674,-0.6186,0.7857,814,122,4],"g":[-4504,31491,-0.7854,-0.619,64],"y":[-4285,31946,-6765,298,348,0],"f":["6v9LBBEDwv7gA4z+ZwEI/NgAD/w6AEv80f/D/Fv+n/4=","MP7V/kf8QQFk/SYC1P0NA+r/SwQ="],"w":"VP7F/kMAfP8=","q":"If+BAEMAfP8=","o":["Pv60/i7+2f6Z/Zb/","Pv60/lP+qv7n/u79"],"i":"TSo5/u3+R1qK/+oBR1qYAJoAR1Kq/WkAR1K4/hj/R45/AMj/R66P/wj/R47HAPj/R773ACgAR84v/8D+R86vAIgAR87HAHAARw53//D+TR45/7D+TR5d/83+TR7J/yL/AADw/xAEAAAQANcDAAAwAJ8DAADxAEwCAAASARQCAAAyAdsBAABSAaMBAAByAWoBAACSATIBAACyAfkAAADTAcEAAADzAYgAAAATAlAAAAAzAhcAAABTAt//AADUAv3+AAD0AsT+AAAoA6P+AABmA5P+AAClA4P+AACOA1v+AABgAyz+AAAzA/79AAAFA8/9AADYAqH9AACqAnP9AAB9AkT9AABPAhb9AAAhAuj8AAD0Abn8AADGAYv8AACZAV38AABrAS78AAAwASP8AADvACb8AACxADf8AAB0AE78AAA9AG38AAASAJ78AADn/8/8AAC//wL9AACX/zX9AABv/2j9AABG/5v9AAAe/879AAD2/gH+"},{"n":"행림초등학교","t":"e","c":[-1715,29131],"p":"QgLT/2T/d/3p/Xj/IgDbAg==","b":[-2039,28919,2],"d":[-1580,29037,-0.6474,0.7622,889,107,4],"g":[-1430,28845,0.6359,-0.7717,64],"y":[-1718,29237,8666,198,340,0],"f":["QgLT/zcB9/4=","AgHM/mT/d/3p/Xj/IgDbAkIC0/8="],"w":"EQHv/kj/9v3u/lD+fgCs/w==","q":"/f9qAH4ArP8=","o":["IgHb/gAB1v5HAD3+","IgHb/i4B/P7nAZX/"],"i":"PyY0ARH/NT6YAAIANU7AACQANV4kAVUANVYXAJIBNVbV/oAANV4SAV8ANWKZ/08BNXLx/qcANYJR/w//NZIBAWcBNYLx/of/NbLB/rf/NcIBAS8ANcIxAR8BNcJJAQcBNQLpABcANR6+AOj/NR5KAV8ANR5tAX0ANR6RAZsAAAAKAsT/AADYAZv/AACmAXL/AAB0AUj/AAB5AHr+AABHAFD+AAAVACf+AADi//79AACw/9T9AAB+/6v9AABT/7f9AAC4/oj+AACR/r3+AABr/vH+AABE/iX/AAAe/ln/AAAU/o7/AAA4/sX/AABb/vv/AACj/mgAAADG/p4AAADq/tQAAAAO/wsBAAAy/0EBAABV/3cBAAB5/64BAACd/+QBAADA/xoCAADk/1ECAAAIAIcCAAAsAKQCAABRAG4CAAB2ADkCAACcAAQCAADBAM8BAADmAJkBAADrASUAAAARAu//"},{"n":"동작고등학교","t":"h","c":[-936,30036],"p":"8/+RAhMBMQSkAmoCNgHbAAMDIf6CAiv++AEh/osB/P08/078G/1X/8X9UAFy/ykC","b":[-1272,30151,2],"d":[-846,29974,-0.5032,0.8642,816,240,5],"g":[-638,31083,0.7505,0.6608,64],"y":[-698,30571,7399,243,340,0],"f":["8/+RAgkBIgQ=","QQH9A6QCagI2AdsAAwMh/oICK/74ASH+iwH8/Tz/Tvwb/Vf/xf1QAXL/KQLz/5EC"],"w":"HAELBFQAzf8=","q":"7gAXAlQAzf8=","o":["MQEdBJQBrQM=","MQEdBB0BNQQLASIE2ADYAw=="],"i":"KSI+Ad8D4jH5/wsB4kEgAOgA4l0aAdEA4lXBAF4D4lWl/yYC4l0kAhEC4oHDAFYA4qHbAG4A4rG7/0YB4sFLAM4A4sHzAJ4A4sELAbYA4gFLALYAqB4v/yj/qB5//1b/qB6m/23/qB72/5v/qB4eALP/qB6VAPj/qB7lACYAqB4MAT0AqB40AVUAAAA5AMwCAABeAAEDAACDADcDAACoAGwDAADNAKIDAADyANcDAABtAaYDAACYAXUDAADDAUUDAADuARQDAAAZAuMCAABIAZUAAABsAV4AAACPASgAAAAfAk//AABCAhn/AABmAuP+AACKAqz+AACuAnb+AADSAkD+AACXAkL+AABWAkD+AAAVAjv+AADWAS7+AACYARr+AABgAfr9AAArAdT9AAD3AK79AADCAIf9AACOAGH9AABZADv9AAAlABX9AADw/+78AAC7/8j8AACH/6L8AABS/3z8AAAo/5P8AAAD/8n8AADe/v78AAC4/jP9AACT/mj9AABu/p79AABI/tP9AAAj/gj+AAD+/T3+AADY/XP+"},{"n":"신남성초등학교","t":"e","c":[-927,22885],"p":"p/+E/ej+ov2l/uz9dP0o/tD9i//j/bH//P0SAPD9XQD7/SACvv4KAp3/tgFhAMYB8AKUAm8BMv5mALT9","b":[],"d":[-1263,22990,1.0,0.0053,735,240,4],"g":[-1447,22929,-0.9889,-0.1484,64],"y":[-841,22931,1379,298,340,0],"f":["p/+E/ej+ov2l/uz9dP0o/tD9i//j/bH/+v0KAA==","8/1PAPD9XQD7/SACvv4KAmr/yQE=","cP/HAZ3/tgFhAMYB8AKUAm8BMv5mALT9p/+E/Q=="],"w":"Cv4vAAH+dgE9/t8Bpv7fAbX+0AG9/mkA","q":"VgAuAL3+aQA=","o":["7/0rAOf9ZgDs/TsB","7/0rAPL9EQDc/br/xf2F/679Lv8="],"i":"nysV/gAAWjQg/4wAWkQn/8AAWlykAdQAWlxqATL/WlRC/ykBWlQI/4f/WmD0/tz/WnAM/yQAWoAk/xQBWpA8/1wBWoBU/+z+WrAM/+z+WsAk/+QAWsD0/hz/WsAk//wAWgD0/jT//RPC/vP//RPD/sX/AACJ/6H9AABI/6v9AAAI/7X9AADW/tr9AACn/gT+AAC9/eL+AADN/SH/AADe/WD/AAD0/Z3/AAAG/tv/AAAR/uABAAAu/gICAABu/vsBAADs/t8BAAAp/8gBAABm/7EBAADk/6QBAAAlAKkBAABmAK8BAACkAMIBAADiANYBAAAgAekBAABeAf0BAACcARACAADaASQCAAAYAjcCAABWAksCAACUAl4CAADHAmcCAACyAikCAACdAuwBAACHAq4BAAByAnEBAABdAjMBAABIAvYAAAAzArgAAAAeAnsAAAAJAj0AAAD0AQAAAADfAcL/AADKAYX/AAC1AUf/AACgAQr/AACLAcz+AAB2AY/+AABhAVL+"},{"n":"총신대학교","t":"u","c":[987,22324],"p":"egbGADgE4v1SAF/9VP3R+mL8uPqG+mb8Z/pT/ZT6V/6j/AUEtv22BUz+HwU8/mQENv9FAmn/TQEFABcBzgPSBOsEnAPjBhoC","b":[2066,22235,2],"d":[433,21374,0.9894,0.145,209,240,6],"g":[-374,21974,-0.9402,0.3407,90],"y":[1265,22105,-14176,298,378,1],"f":["egbGADgE4v1SAF/9VP3R+mL8uPqG+mb8Z/pT/Yb6CP4=","df1QBYf9bAU=","wv2pBUz+HwU8/mQENv9FAmn/TQEFABcBzgPSBOsEnAPjBhoCegbGAA=="],"w":"wPqc/qT+fv3R/kL90f4V/cL+9/xK/n/84/1M/A==","q":"FgEl/0r+f/zj/Uz8","o":["p/qm/gL7pP8=","p/qm/ov6U/5s+qH9"],"i":"4yzc+tz+ZDDlAOn9ZEAZAeH9ZFhdAHkAZFgtAjEAZFDPAdH9ZFhiAGQAZKxf/zD+ZLx3/8D+ZMx3/5D+ZMy//xj+ZMyn/xj+ZAyP/xj+AABRBroAAAAOBmMAAADKBQwAAACGBbb/AABDBV//AAD/BAj/AAC7BLH+AAB4BFv+AAA0BAT+AADNA+z9AABfA979AADyAs/9AACFAsH9AAAYArP9AACrAaT9AAA+AZb9AADRAIf9AABkAHn9AAAKAED9AAC2//n8AABi/7H8AAAP/2r8AAC7/iL8AABn/tv7AAAU/pT7AADA/Uz7AABs/QX7AAAJ/eH6AACc/Nb6AAA+/Pn6AADs+0P7AACa+437AABJ+9f7AAD3+iD8AACm+mr8AACQ+tT8AACC+kH9AACP+q39AACi+hr+AAAJ+1L/AAAu+7r/AABU+yEAAAB5+4kAAACf+/AAAADE+1cBAADq+78B"},{"n":"사당중학교","t":"m","c":[2349,24077],"p":"RP1WAMP/qwI7AcYCmgGIAk8CPP8rAg//MQIK/04ABv2i//38RP3s/w==","b":[],"d":[2566,23704,-0.7407,0.6719,640,132,4],"g":[2825,24417,0.9777,0.2101,64],"y":[2204,24178,-23075,298,438,0],"f":["RP1WAMP/qwI7AcYCmgGIAtUBdgE=","4wEyAU8CPP8rAg//MQIK/04ABv2i//38RP3s/0T9VgA="],"w":"ygFQAdAAlP4=","q":"b/9lANAAlP4=","o":["5QFWAQgCkAAcAkYA","5QFWAaoBYgI="],"i":"diO7AYYBID53AKT/IE6dAMf/IFbX/ZMAIFZp/wACIF51/8r+IF4HATcAIIq0/93+IKoUAD3/IIpcAG3/ILrc/mX+IMrk/yX/IMrM/w3/IMq0//X+IAq8AOX/4B2hAGj+AABy/WAAAACh/YwAAADR/bgAAAAA/uUAAAAw/hEBAABf/j0BAACP/moBAAC+/pYBAADu/sMBAAAd/+8BAABN/xsCAAB8/0gCAACs/3QCAADg/5UCAAAhAJkCAABiAJ4CAACjAKMCAADkAKcCAAAkAawCAABdAZMCAACIAWcCAACWASgCAACjAegBAACxAakBAADaAeoAAADoAaoAAAD1AWsAAAADAisAAAARAuz/AAAeAqz/AAAsAm3/AAAoAjH/AABHACL9AAAJABv9AADI/xf9AACV/zT9AABs/2b9AABD/5n9AAAb/8v9AADy/v79AADJ/jH+AACg/mP+AAB3/pb+AABP/sj+AAAm/vv+AAD9/S7/","v":[2615,23660,-8341,320,66]},{"n":"인헌중학교","t":"m","c":[2655,40389],"p":"BwIfAj4Cm/+mAa/9sQDy/c79n/2c/VcAsv/HAg==","b":[2863,40808,2],"d":[2605,40013,-0.0853,0.9964,897,141,4],"g":[2943,39832,-0.2666,-0.9638,64],"y":[2577,40345,-16562,288,370,0],"f":["BwIfAj4Cm/+mAa/9QgHK/Q==","/wDd/bEA8v3O/Z/9nP1XALL/xwIHAh8C"],"w":"JQHl/Y4BK/6dATr+nQGy/hYBwf7N/5X+","q":"sv/U/83/lf4=","o":["HgHL/foA3v2kAPT9DgDk/Q==","HgHL/TQBzv2LAbb9oAG8/cQBL/4="],"i":"sChpAeT9yD9a/77+yE+O/8L+yFez/uoAyFd9ABEByF/m/pj+yFe8/tYAyItEAQf/yKtE/tf+yItEAU//yLss/t//yMu8/o/+yMtE/h//yMtE/qf+yAsE/4/+yB8n/nX+yB9V/nn+yB+D/n3+yB/f/oX+yB86/43+yB9o/5H+AADzAe4BAAD5Aa4BAAD+AW0BAAAEAiwBAAAJAusAAAAPAqoAAAAUAmoAAAAlAqf/AAAVAmn/AADcAa7+AADJAXD+AACiAfT9AACAAdL9AACEAAX+AABDAP79AAADAPf9AADC/+/9AACB/+j9AABB/+H9AAAA/9n9AADA/tL9AAB//sv9AAA+/sT9AAD+/bz9AADh/eD9AADd/SH+AADY/WL+AADT/aP+AADP/eT+AADK/ST/AADF/WX/AADB/ab/AAC8/ef/AAC3/SgAAADG/WIAAADw/ZQAAAAa/sUAAABE/vcAAABv/igBAACZ/lkBAADD/osBAADt/rwBAAAY/+4BAABC/x8CAABs/1ACAACW/4IC"},{"n":"인헌고등학교","t":"h","c":[3157,41686],"p":"Kv/5ASkA0QJeAlYCIwLx/vQARP20/TT+Bv1x/q39sgBU/jgB","b":[2664,41440,2],"d":[3153,41786,-0.3526,-0.9358,758,240,5],"g":[2941,42190,-0.6595,0.7517,64],"y":[3095,41436,-27813,250,298,0],"f":["Qv8OAikA0QJeAlYCIwLx/vQARP20/TT+Bv1x/q39sgBU/jgBDv/hAQ=="],"w":"NP/qAb/+cwGS/uwAof7dAPj/VwA=","q":"wv8G//j/VwA=","o":["Iv//Ae3/owI=","Iv//AWT+SwE="],"i":"Ky5j//0B6zgkAAwA60hVAPn/61SN/rX+61QP/w4A61x0AP3961z2AFf/64g2ACwA66h+ABQA67j2AOT/68he/3QA68iuAPz/68gu/3QA6wgW/ywA6xg+ADgAAACC/yUCAADl/3kCAAAXAKMCAABPALACAACPAKMCAAAOAYcCAABNAXkCAACNAWsCAADMAV0CAAAMAk8CAABEAjwCAAA3AnkBAAAqArcAAAAmAnYAAAAUAnP/AAAHAvL+AACWAVP+AABxAR7+AABLAen9AAAmAbT9AAAAAX/9AADQAGj9AACSAHr9AABTAIz9AADW/7D9AACY/8L9AABZ/9T9AAAb/+b9AADc/vj9AACe/gr+AABg/hz+AADj/T/+AACl/VP+AABn/Wj+AAAq/X7+AAAz/bj+AABF/ff+AABX/TX/AABp/XP/AAB8/bL/AACO/fD/AACg/S8AAACy/W0AAADH/akAAAD6/dIAAAAt/voA"},{"n":"남성중학교","t":"m","c":[5337,33770],"p":"nP7qAIj/uwFEAHQCpAI5AAX/ev35/R////3L/w==","b":[],"d":[5185,33918,0.6814,-0.7319,560,132,4],"g":[5056,34070,-0.6651,0.7467,64],"y":[5359,33707,-23204,228,468,0],"f":["nP7qAM3+FQE=","Af9DAYj/uwFEAHQCpAI5AAX/ev35/R////3L/5z+6gA="],"w":"8/4fAYX+fgDu/hUAcf+KAA==","q":"FgDB/3H/igA=","o":["4f4zAaj/6QE=","4f4zAZ3+9wBF/l0A"],"i":"Ji4Z/zwBFzZT/ysAF0Yt/wgAF1af/qr/F1ZIADUBF17k/07+F16MAdn/F4rR/gIAF6q5/ur/F4qh/tL/F7rhALIBF8qp/6oAF8qJ/qL/F8px/or/FwrB/8IAAABX/3ABAACI/5sBAAC3/8gBAADl//YBAAAUACMCAABCAFECAABxACgCAAChAPwBAAAvAXcBAABeAUoBAACOAR4BAAC9AfEAAADtAcUAAAAcApgAAABLAmwAAAB7Aj8AAABQAhcAAAAcAvD/AADpAcn/AAC1AaL/AACBAXr/AABNAVP/AAAaASz/AADmAAT/AACyAN3+AAB+ALb+AABKAI/+AAAXAGf+AACv/xn+AABH/8r9AAAU/6P9AADu/sv9AADL/gL+AACo/jj+AACF/m/+AABi/qb+AAA//t3+AAAc/hT/AAAT/lH/AAAV/pL/AAAe/tH/AAA9/goAAABd/kMA","v":[5222,34042,23920,280,66]},{"n":"사당초등학교","t":"e","c":[7029,38940],"p":"VANE/6QCgfwHAPr8Xfw1AZX9xAK8/voD+P/QAqsBBQG0AQ4BqwEFAQ==","b":[7421,39060,2],"d":[6499,39441,0.7739,-0.6333,255,240,4],"g":[6345,39564,-0.7873,0.6166,64],"y":[7088,38692,22565,280,298,1],"f":["VANE/6QCgfwHAPr8Xfw1AT/9VQI=","af2LApX9xAK8/voD+P/QAqsBBQG0AQ4BqwEFAVQDRP8="],"w":"Yv1lAq/8NwG+/BkBzP0pAOr9KQCe/oMA6f7dAPj97QE=","q":"OwAI/+n+3QD4/e0B","o":["Tf11Apj91AL//UED","Tf11Aqb8oQE="],"i":"sS2I/Y4CvzVE/9P/v0Uj/6v/v1ESALL9v1H0/pz+v1mCAXT/v1lkAF4Av2Xt/7kAv3W9/3EAv4Wl/0EAv5X9/oH/v4XN/jn/v7Wd/gn/v8UdAKEAv8XV/4kAv8Vd//n/vwU1AIkAAACNAvP/AAC6AsP/AADmApT/AAATA2X/AAA3AzP/AAAnA/T+AAAYA7X+AAAIA3b+AAD4Ajf+AADpAvj9AADZArn9AADJAnr9AAC6Ajv9AACqAvz8AACaArz8AAByAqP8AAAyAq78AADzAbr8AACzAcX8AABzAdH8AAAzAdz8AADzAOj8AACzAPT8AABzAP/8AAAzAAv9AAD+/yr9AADT/1v9AACp/4z9AAB+/739AABU/+79AAAp/x/+AAD//lD+AADU/oL+AACp/rP+AAB//uT+AABU/hX/AAAq/kb/AAD//Xf/AADV/aj/AACq/dn/AAB//QsAAABV/TwAAAAq/W0AAAAA/Z4AAADV/M8AAACr/AAB"},{"n":"삼일초등학교","t":"e","c":[7717,23307],"p":"yP0DANL9GAC0/zcCFwBBAkgC8f8EAKn9qv+F/aj/s/2G/yv+RP90/iP/gf4Z/6r+","b":[],"d":[7672,23388,-0.6981,0.716,649,240,4],"g":[7522,22913,-0.5177,-0.8556,64],"y":[7545,23497,-23435,123,386,0],"f":["yP0DANL9GAC0/zcCFwBBAkgC8f8EAKn9qv+F/aj/s/2G/yv+V/9f/g==","If+K/hn/qv7I/QMA"],"w":"R/+G/gn/iv8J/5n/yv9aAA==","q":"VP++AMr/WgA=","o":["Of9v/iL/ef4c/5b+DP+u/pD+L/8=","Of9v/nX/MP6B/xr+mv/E/aD/i/0="],"i":"Yyly/3D+CD50/0oACE5P/yYACFZM/nYACFai/8QBCF5cAAUBCFZg/m0ACGrQ/k3/CHpI/40BCIpg/x3/CJp4/70BCIpg/+3+CLpYAbUACMro/hUBCMrQ/v0ACMoA/y0BCAq4/uUACB75/44ACB4aAK4ACB46AM4ACB5bAO4ACB6dAC8BAAB5/rEAAACk/uEAAADQ/hIBAAD7/kMBAAAm/3MBAACn/wUCAADc/yMCAAB+AaMAAAAcAuf/AADuAbn/AADAAYv/AACSAVz/AABlAS7/AAA3AQD/AAAJAdL+AADbAKT+AACtAHb+AAB/AEj+AABSABr+AAAkAOz9AAD2/779AADB/7D9AACw/+/9AACe/y3+AAD5/uz+"},{"n":"남성초등학교","t":"e","c":[8563,27661],"p":"KgL1AR8ESAEdAoj+KwGO/db/Bf1B/DP/Gv6NAg==","b":[],"d":[8504,27527,0.5077,0.8616,1152,240,4],"g":[9105,27286,0.7673,-0.6413,64],"y":[8658,27762,-10383,236,468,1],"f":["KgL1AR8ESAEyAqX+","BgJw/isBjv3W/wX9Qfwz/xr+jQIqAvUB"],"w":"EAKV/sv/hf8=","q":"XwBlAMv/hf8=","o":["JQKD/mkBwf0=","JQKD/sQCXf8="],"i":"xiXkAXv+WzF4//H/W0Gl/9f/W1ni/8wBW1nWAaUAW1Hp/iUAW1ng/7YBW20zAjEAW31R/q0AW42x/j0BW51p/t0AW43JARX/W70RAo3/W80R/wUAW82Z/k0AW80hAc3+Ww2J/73/WxGDAYj+AABBAtQBAAB+Ar8BAAC7AqoBAAD5ApQBAAA2A38BAAB0A2oBAACxA1UBAADvA0ABAADXAxABAACxA9sAAACLA6cAAABlA3IAAAA+Az4AAAAYAwkAAADyAtX/AADLAqD/AAClAmz/AAB/Ajf/AABYAgP/AAAyAs7+AACyATz+AACEAQ3+AABXAd/9AAAqAbD9AADyAJH9AAC2AHn9AAB5AGH9AAA9AEj9AAABADD9AADG/yr9AACP/0z9AABX/279AAAg/5D9AADo/rH9AACx/tP9AAB5/vX9AABC/hf+AAAK/jn+AADT/Vv+AACb/Xz+AABk/Z7+AAAs/cD+AAD1/OL+AAC9/AT/AACG/CX/AABs/E//"},{"n":"동작초등학교","t":"e","c":[9460,16870],"p":"5/4a/sP+c/6d/TUAL/21Ae79OAKJ/tcBN/+IAdz/VwF4ADgBMwFBAcsBXgFAApUBOgJzAVYC/ABjAuYAaQKyAAoDuv/ZAP79/v/t/Q==","b":[9068,16770,2],"d":[9677,16722,-0.2114,0.9774,822,170,4],"g":[10059,17120,0.9294,0.3691,64],"y":[9642,16949,13578,183,423,0],"f":["5/4a/sP+c/6d/TUAL/21Ae79OAKJ/tcBN/+IAdz/VwF4ADgBMwFBAcsBXgFAApUBOgJzAU4CGwE=","ZALaAGkCsgAKA7r/hwJS/w==","fwJM/9kA/v3+/+395/4a/g=="],"w":"RgLzANYAef8=","q":"tgBPANYAef8=","o":["YAL9AGwC5QBvAscAeAKrANoCFAA=","YAL9AEQCcQFIAokBNgKJAeUBZwE="],"i":"dT9dAJL/dU+QAJ3/dV/gAcn/dV/f/1v/dVeN/9QAdV/TAdv/dWP3/uX/dXMvAAUBdYMn/23/dZOHAi0AdYP3/l0AdbPf/qUAdcM3AZ3/dcOXAbX/dcMPAs3/dQNHAG3/dR9rAGb/dR+YAHD/dR95AaD/AADt/kz+AADT/of+AACv/r3+AACM/vT+AACj/XgAAACR/bcAAAB//fUAAABt/TQBAABb/XIBAABP/a4BAACF/dMBAAC6/fgBAADw/RoCAAAn/vgBAABe/tUBAACX/rYBAADS/psBAAAO/4ABAABK/2kBAACJ/1cBAADH/0UBAAAGADYBAABGACoBAACGACEBAADHACQBAAAIAScBAAAEAl4BAACCAl8AAACmAigAAADJAvH/AADmArz/AACzApT/AAAaAhv/AADnAfL+AAC0Acr+AACBAaL+AABOAXn+AAAcAVH+AADpACj+AACuABP+AABuAA7+AAAtAAn+AADs/wj+AACs/xP+AABs/x3+AAAs/yf+"},{"n":"동작중학교","t":"m","c":[9754,15821],"p":"uAJkAtMC+wHWAYEBjgFAASsBCQHFAJMAzABeAJEBiv7mAer9GgJx/Sv/WvyL/X8Awf0tAtj+AAK2/xEC5wHOAw==","b":[9526,15250,2],"d":[9887,16356,-0.8244,-0.5661,241,240,4],"g":[9956,15925,0.9769,0.2135,64],"y":[9586,15873,11214,298,318,0],"f":["uAJkAtMC+wHWAYEBjgFAASsBCQHFAJMAxgCKAA==","1QBHAJEBiv7mAer9GgJx/Sv/WvyL/X8Awf0tAtj+AAK2/xEC5wHOA7gCZAI="],"w":"uQBkAI0AiAF7ABAC","q":"WP80AHsAEAI=","o":["0wBpADkBcv8=","0wBpAM8AggDWAJkAJQHzADsBBwFvASQB"],"i":"2zpjABgB20pMAEcB216PAHT/214s/8n+21aD/58B21Yg/vQA24L7/+IB26Kz/8oB24ITAOIB27LL/+IB28ITALIB28JzANoA28Kb/7IB2wJDAGoBAACpAj4CAACvAgQCAADPAMMAAAAEAZv/AAAdAV//AAA2ASP/AABPAef+AABpAav+AACDAXD+AACiATf+AADBAf39AADdAcP9AAD2AYf9AADFAWv9AACIAVT9AABLAT79AAAOASf9AADSABD9AAAbAMz8AAAy/4r8AAAa/8f8AAAD/wP9AADr/kD9AADT/nz9AAC7/rn9AACM/jL+AAB0/m7+AABc/qv+AABF/uf+AAAt/iT/AAAV/mD/AAD9/Z3/AADm/dn/AADO/RYAAAC2/VIAAACl/ZAAAACt/dAAAAC1/REBAAC9/VEBAADF/ZIBAADO/dIBAADX/RECAAAX/gcCAABX/v0BAACX/vIBAADX/ugB"},{"n":"남사초등학교","t":"e","c":[11049,29853],"p":"SwIbADcCGgBgAh7+UQIN/gL+1/3L/QAAwv3//6f9+AENAiMCKgIaAA==","b":[11466,29884,2],"d":[11056,29563,-0.0407,0.9992,1082,188,4],"g":[11055,29325,0.0486,-0.9988,64],"y":[11020,29978,-408,298,318,0],"f":["SwIbADcCGgBgAh7+UQIN/igA8v0=","4//v/QL+1/39/Qn+","6f3L/sv9AADC/f//p/34AQ0CIwIqAhoASwIbAA=="],"w":"BQAC/iECgf4wApD+MAL5/kEACP8GAOv+","q":"4/99AAYA6/4=","o":["BgDn/fn+2v0=","BgDn/RQB9P0="],"i":"4CfU/xH+5T+X/yX/5U/L/yf/5VsOAU4B5VsfAcT/5VOn/jUB5VO3/qv/5W8//w//5X+v/j//5Y+PACf/5Z/3/g//5Y8fAT//5b8HASf/5c9HACf/5c/vAD//5c/P/w//5Q9fACf/AADX/TEAAADU/XIAAADQ/bMAAADN/fQAAADK/TUBAADG/XYBAADD/bcBAADY/eIBAAAZ/uQBAABZ/ucBAACa/ukBAADb/uwBAAAc/+4BAABd//EBAACe//MBAADf//YBAAAgAPgBAABhAPsBAACiAP0BAADjAAACAAAkAQICAABlAQUCAACmAQcCAADnAQoCAAD5AdkBAAD9AZgBAAAAAlcBAAAEAhYBAAAIAtYAAAALApUAAAAPAlQAAAATAhMAAAAkAtj/AAApApf/AAAvAlb/AAA0AhX/AABEAlP+AAA0AiT+AADzASD+AACyAR3+AABxARr+AAAxARf+AADwABT+AACr/wT+AABq/wH+AAAp//79"},{"n":"경문고등학교","t":"h","c":[13621,18922],"p":"bf0iAK78OwCa/OsBdP3pAn79jgMq/lkD8f5zA0X/tQNA/+8DIwAhBPgAaARyAXQEywFCBGcCugOrArD7FAHI+xj/hvv5/qD7oP7z/G/9fv0=","b":[14181,18214,2],"d":[13321,18866,-0.0129,0.9999,299,240,5],"g":[13457,19935,-0.2153,0.9766,64],"y":[13408,19368,14472,298,370,1],"f":["bf0iAK78OwCa/OsBdP3pAn79jgMq/lkD8f5zA0X/tQNC/98D","ff/9AyMAIQT4AGgEcgF0BMsBQgRnAroDnAJ4/Q==","pAKK/KsCsPsUAcj7GP+G+/n+oPug/vP8b/1+/W39IgA="],"w":"YP/kA9T+1f8=","q":"K/++AdT+1f8=","o":["Wv/+AyYALARfAD8E","Wv/+Az7/9gNA/7wD+/6EA+D+egOk/nID"],"i":"cy+P/+oDrz9T/4EAr0+G/4cAr181AKkAr19t/nAAr1fp/wwDr1ch/tQCr4PS/X4Ar6Oq/mYAr7My/k4Ar8NK/mYAr8Mi/34Ar8OS/mYArwOy/5YA+B9Y/tj/+B+G/tj/+B8Q/9r/+B8+/9v/AAB1/TkAAAA0/UIAAAD0/EoAAADE/GIAAADB/KMAAAC+/OQAAAC7/CQBAAC4/GUBAAC1/KYBAAC1/OYBAADf/BcCAAAK/UkCAAA0/XoCAABf/asCAACJ/dwCAACP/R0DAACT/V4DAADD/WADAAAB/kwDAABA/kMDAACA/kwDAADB/lQDAAAA/2ADAAAz/4gDAAC0//ADAAD0//4DAAAzAA0EAABxACIEAACuADYEAADsAEsEAAAsAVUEAABtAVsEAAClATsEAADaARUEAAALAuoDAAA8AsADAABQAogDAABTAkcDAABVAgYDAABXAsUCAABZAoQCAABbAkMCAABdAgICAABfAsEBAABiAoABAABkAj8B"},{"n":"이수초등학교","t":"e","c":[16141,34539],"p":"n/3sAMD9SwErAekCsgEYA8IBEgP0Abv/BAKH/ez/ev3m/wL+uf38/Q==","b":[],"d":[16153,34233,-0.0427,0.9991,928,240,4],"g":[16266,33896,0.0254,-0.9997,64],"y":[16172,34608,-16185,298,333,0],"f":["n/3sAMD9SwErAekCsgEYA8IBEgP0Abv/BAKH/aAAfv0=","WwB8/ez/ev3m/wL+uf38/Z/97AA="],"w":"fQCP/b4BM/7rAW/+6wHn/t0A9v4LANv+","q":"HwBFAAsA2/4=","o":["fQB0/QYAcf3t/3X95//t/Q==","fQB0/YsBe/0="],"i":"7ydMAJ/94T9eADD/4U+SADL/4VdC/28B4VfeAIMB4V9f/wj/4V/8ABv/4WunASr/4XvH//r+4Yu//lr/4ZuX//r+4Yu//qL/4bu//hL/4cuHABL/4cufABL/4cs3//r+4QtXABL/5B+D/s/+5B+x/tH+5B/f/tP+5B8N/9T+5B87/9b+5B9p/9j+5B+X/9r+5B/F/9z+AADB/QQBAADb/T0BAAAW/lkBAABR/nUBAACM/pEBAADH/q0BAAAB/8gBAAA8/+QBAAB3/wACAACy/xwCAADs/zgCAAAnAFMCAABiAG8CAACdAIsCAADXAKcCAAASAcMCAABOAdwCAACLAfECAACtAd0CAACxAZwCAAC0AVsCAAC4ARoCAAC8AdkBAADAAZgBAADEAVcBAADHARcBAADLAdYAAADPAZUAAADTAVQAAADXARMAAADaAdL/AADdAZH/AADfAVD/AADhAQ//AADoAQv+AADqAcr9AADWAZ79AACVAZz9AABUAZv9AAATAZn9AADSAJf9AAAPAJP9AAABAMf9AAD9/wj+AADF/xr+AACE/xn+"},{"n":"서문여자고등학교","t":"h","c":[16621,22618],"p":"WAF8+yP/jvvK/gj8O/4h/Rz+Nf3s/Tf90P1d/Rv94/61/qME0/9iBe4CogBmA9//fgOs/xUDc/8lA0n/RwLP/jACef4YAm3+CQJU/g==","b":[16074,22565,2],"d":[17084,22568,-0.9609,0.277,534,240,5],"g":[17497,22574,0.8931,0.4498,64],"y":[16701,22713,-28638,288,468,0],"f":["WAF8+yP/jvvK/gj8O/4h/Rz+Nf3s/Tf90P1d/Rv94/61/qME0/9iBYYAUAQ=","yQDpA+4CogBbA/L/","egO0/34DrP8VA3P/JQNJ/0cCz/4wAnn+JAJz/g==","+QET/lgBfPs="],"w":"XAPM/8AC1gD9ARIB7gEDAd8BxwDDAdH/","q":"UABfAMMB0f8=","o":["dAPY/4EDvf94A6n/KQN+/yQDaP8sA0z/EgM+//QCI/8=","dAPY/+cCvgA="],"i":"tTyNAU4AtUycAYAAtVTi/pr/tVSB/8gBtVwfAff+tVy+ASUBtYhrAZz/tahrAbT/tbhrAYT/tchrAcz/tciDARQAtcg7ATz/tQg7AVT/txyiAXD/AAAkAJ77AADj/6D7AACi/6L7AABh/6T7AAAm/7L7AAAA/+f7AADb/hz8AAC9/lb8AACg/pD8AACC/sr8AABl/gT9AABC/jn9AAAG/k79AADd/Xr9AADC/bX9AACn/fD9AACL/Sr+AABw/WX+AABU/aD+AAA5/dv+AABD/Rn/AABU/Vj/AACa/VIAAACr/ZEAAAC9/c8AAADO/Q4BAADg/U0BAADx/YsBAAAD/soBAAAU/gkCAAAm/kcCAAA3/oYCAABJ/sQCAABa/gMDAABs/kIDAAB9/oADAACP/r8DAACg/v0DAACx/jwEAADD/nsEAADq/qkEAAAg/80EAABW//IEAACM/xYFAADD/zoFAADiAJcD"},{"n":"방배초등학교","t":"e","c":[18693,24528],"p":"hQBG/WD96/4I/zkCvQKyAQ==","b":[18350,24625,2],"d":[18989,24458,-0.8937,0.4487,975,240,4],"g":[19064,25009,0.1404,0.9901,64],"y":[18750,24591,4653,220,386,0],"f":["hQBG/WD96/4I/zkCUAHmAQ==","lQHcAb0CsgGFAEb9"],"w":"cAHPARwBwP8=","q":"OQA/ABwBwP8=","o":["dAHqAX8CxQE=","dAHqAWkAEQI="],"i":"XCCfAcUBLz26AHz/L03RAKv/L11yAa0AL12bAAL/L1XW/3wBL1X//tD/L2EIAa4BL3GwAU4BL4GoAMYBL5GI/wYBL4GoAN4BL7Gg/04BL8HwAJ7/L8HYAG7/L8HAAD7/LwHwAIb/AABgAHX9AAAmAJP9AADt/7H9AACz/8/9AAB5/+39AABA/wv+AAAG/yn+AADN/kf+AAAg/qH+AADm/cD+AACs/d7+AACG/QL/AADe/bD/AADH/oEBAADk/rsBAAAB//UBAAAo/xwCAABp/xMCAACp/woCAADp/wECAABqAO8BAAArAdMBAADsAbgBAACDAHf9"},{"n":"웹툰애니메이션고등학교","t":"h","c":[19555,44062],"p":"pQAM/mf/yv1G/lz+h/2W/u/8Bf8GADcC6wDCAhwCxAHRAbX+","b":[],"d":[19363,43839,0.6917,0.7222,429,240,5],"g":[19426,43501,0.1837,-0.983,64],"y":[19658,44141,7680,176,298,0],"f":["pQAM/qH/1v0=","Xf/P/Ub+XP6H/Zb+7/wF/wYANwLrAMICHALEAdEBtf6lAAz+"],"w":"fP/h/dQAdP6mAVX/TAGg/0n/K/8=","q":"ZwBPAEn/K/8=","o":["gf/G/WL/w/2K/i/+","gf/G/YcA/P0="],"i":"9TFj/43/9UE9/7H/9V1sAVMA9V1sAEn/9VViAFQB9VVh/0sA9YEX/9r/9aHv/wL/9bEv/5L/9cG//xr/9cEX/8L/9cH//tr/9QHX/xr/8hHl/pD/AAB/AB3+AAA/AA/+AABE//b9AAAK/xT+AADQ/jH+AACW/k7+AABc/mz+AAAf/oH+AADh/ZT+AACj/ab+AABs/cj+AAA3/e7+AAAh/Rf/AABO/Ub/AAB8/XX/AACp/aP/AADW/dL/AAAD/gEAAAAx/i8AAABe/l4AAACL/o0AAAC4/rsAAADl/uoAAAAT/xkBAABA/0cBAABt/3YBAACa/6UBAADH/9QBAAD1/wICAAAlAC0CAABcAE8CAACUAHECAADLAJMCAAAAAZICAAAyAWgCAABkAT4CAACWARUCAADIAesBAAD6AcIBAAD+AYUBAAD4AUQBAADyAQQBAADrAcMAAADlAYIAAADfAUIAAADZAQEA"},{"n":"서래초등학교","t":"e","c":[20447,14656],"p":"Wfxz/u78uv9f/c7/5v7aASX/wAGmAsIBnwKW/g==","b":[20759,14799,2],"d":[20410,14506,-0.0048,1.0,1187,240,4],"g":[19645,14550,-0.9096,0.4155,64],"y":[20407,14808,15664,258,258,1],"f":["Wfxz/s/8d/8=","7Py1/+78uv9f/c7/5v7aASX/wAGmAsIBowKGAA==","ogLr/58Clv5Z/HP+"],"w":"7vyO/9v/d/8=","q":"2P+YANv/d/8=","o":["1vya/+L8tv/6/ML/Uv3S/5z9LwA=","1vya/2X8pf4="],"i":"Fy3e/GH//T8nAKj//U9bAKj//V95AIz//Vd3AKQB/Vc3/6MB/Vc8/48B/WOx/sP//XPxAJP//YPJ/gsA/ZOx/lMA/YPxANv//bOx/gsA/cPJ/oMA/cPxAAsA/cPxADsA/QPJ/psAAACL/Kf+AACm/OL+AADB/B3/AAAs/a3/AABs/br/AACU/e3/AAC7/SEAAADi/VUAAAAI/okAAAAv/r0AAABW/vEAAAB9/iUBAACk/lkBAADL/o0BAAD0/roBAABy/6gBAACz/6kBAAD0/6kBAAA1AKkBAAC3AKkBAAD4AKkBAAA5AakBAAB6AaoBAAC7AaoBAAD8AaoBAAA9AqoBAAB+AqoBAACOAnkBAACNAjgBAACNAvcAAACMArYAAACJArL/AACJAnH/AACIAjD/AACIAu/+AACHAq7+AABHAqz+AAAGAqv+AADFAan+AACEAaj+AABDAaf+AAACAaX+AADBAKT+AACAAKL+AAA/AKH+AAD+/5/+"},{"n":"방현초등학교","t":"e","c":[21130,36652],"p":"Hf+h/GT/dP32/uj+pP2gAaoBPgMiAWH9QQBN/A==","b":[21160,36615,2],"d":[21213,37037,-0.9352,-0.354,412,240,4],"g":[21524,37469,-0.3728,0.9279,64],"y":[20930,36919,-19327,250,258,0],"f":["Hf+h/GT/dP32/uj+pP2gAWoBJAM=","pwEeAyIBYf1BAE38Hf+h/A=="],"w":"kQEgAxIATAIDAD0CRgB8AQ==","q":"OP8LAUYAfAE=","o":["hwE5A6sBRAOoAQ8D","hwE5A3UBLAMHAf4C4AD3AowA1QI="],"i":"FDszABoBFEtFAOkAFFdG/sYBFFdx/zcCFF///t//FF8pAFAAFGscAZ0AFHvk/2UCFItcABUBFJukAIUAFIt0AM0AFLvs/XUBFMtEAEUBFMuc/00CFMtEAFUAFAuMAJ0AAABF/838AABa/wv9AABv/0n9AAB4/4f9AABl/8X9AABT/wT+AABA/0L+AAAu/4D+AAAb/7/+AAAH//z+AADr/jf/AADO/nH/AACy/qz/AABA/pUAAAAk/tAAAAAH/goBAADr/UUBAADP/X8BAAAp/rwBAABl/tQBAACh/uwBAADe/gQCAAAa/x0CAABW/zUCAAALAH4CAABIAJYCAACEAK4CAACFAbICAAB/AXICAAB5ATECAABzAfABAABtAa8BAABoAW8BAABiAS4BAABcAe0AAABWAawAAABQAWwAAABKASsAAABEAer/AAA/Aan/AAA5AWn/AAAzASj/AAAtAef+AAAnAab+AAAhAWb+AAAbASX+"},{"n":"이수중학교","t":"m","c":[21261,31604],"p":"+wAd/bH8Nf/m/pQCQgNJASoCSP8CAlz/3QET/wMCAP8=","b":[],"d":[21147,31218,0.4387,0.8986,640,132,4],"g":[21314,30961,-0.4387,-0.8986,64],"y":[21444,31604,-11166,298,340,0],"f":["+wAd/VQAbv0=","FgCM/bH8Nf/m/pQCQgNJASoCSP8CAlz/3QET/wMCAP/7AB39"],"w":"PQCN/UsAIv48ADH+lP+K/g==","q":"twAAAJT/iv4=","o":["MQB1/Un/7P0=","MQB1/ekAH/37ACz9CgFG/Q=="],"i":"KClwAIf9KDErAOD+KEFZAMn+KFmAAHEBKFn8AbgAKFFy/0j/KFHuAI7+KI3x/o3/KK2x/xX/KI0h/+3/KL05/0X/KM3J/xX/KM2Z/y3/KM2B/y3/KA0J/3X/KBHh/uf+KBEz/77+KBF+AB3+AADWAEn9AACcAGb9AACk/dn+AABq/fX+AAAv/RL/AAD1/C7/AADj/Fb/AAAH/Yz/AAAr/cP/AABO/fn/AABy/S8AAACV/WYAAAC5/ZwAAADd/dMAAAAA/gkBAAAk/j8BAABH/nYBAABr/qwBAACO/uMBAACy/hkCAADW/k8CAAAA/3MCAAA+/2ACAAB9/04CAAC7/zwCAAD5/ykCAAA4ABcCAAB2AAQCAAC0APIBAADzAN8BAAAxAc0BAABvAboBAACuAagBAADsAZUBAAAqAoMBAABpAnEBAACnAl4BAADlAkwBAAAcAzYBAAD9Av0AAADdAsQAAAC+AosAAACfAlIAAACAAhkAAABhAt//AABCAqb/","v":[21003,31215,4542,320,66]},{"n":"동덕여자고등학교","t":"h","c":[22979,36985],"p":"1ft/AIf7RwIqApIE7ALFARgD0QHyAscBBwN8AUwCeADSAzj8FQQu+3ADKftnAlD7nAEQ/DQAivwn//f8M/5Q/Yr9df0=","b":[23283,36816,2],"d":[22984,37122,-0.4059,0.9139,650,240,5],"g":[23747,37389,0.9667,0.2561,64],"y":[22685,37452,11495,298,460,0],"f":["1ft/AIf7RwIqApIE7ALFARgD0QHyAscB9wK2AQ==","AANyAUwCeADSAzj8FQQu+3ADKftnAlD7nAEQ/DQAivwn//f8M/5Q/Yr9df3V+38A"],"w":"7wKQAQ4CrwEQAKEAAACVAA==","q":"2v7TAQAAlQA=","o":["CQOXAQ0DewGBArgA","CQOXAQEDtAEDA8sBIAPTAQYDzAHyAtQB0gJHAg=="],"i":"VyPSAroB7T5d/68A7U6M/8QA7V5cAC4B7V5T/kUA7VZg/2ED7VZX/XcC7YL3AKEB7aIfAPkA7bKXACkB7cLv//kA7cIHAPkA7cI3ABEB7QIX/5kA8B5r/1gA8B6V/2sA8B6//30AAADm+6UAAADc++UAAADR+yUBAADG+2UBAAC7+6UBAACw++UBAACG/IYCAADE/JsCAAAB/bECAAA//cYCAAB8/dsCAAC5/fACAAD3/QUDAAA0/hsDAABy/jADAACv/kUDAADt/loDAAAq/28DAABo/4UDAACl/5oDAADi/68DAAAgAMQDAABdANkDAACbAO8DAADYAAQEAAAWARkEAABTAS4EAACRAUMEAADOAVkEAAALAm4EAAAmAkIEAAA3AgMEAABIAsQDAABZAoYDAABqAkcDAAB7AggDAACMAskCAACdAosCAACuAkwCAAC/Ag0CAADSAlsBAACsAicBAACGAvIAAABgAr0AAAA6AokAAABCAksA"},{"n":"방일초등학교","t":"e","c":[28065,26665],"p":"JAHGAc4BdgGuA8AA3AFH//kA2v30/5L99PzZ/tb+gAI=","b":[28145,26970,2],"d":[28264,26513,-0.9021,0.4315,829,240,4],"g":[28073,26049,0.2084,-0.978,64],"y":[27880,26649,-11246,243,298,1],"f":["JAHGAc4BdgGuA8AA3AFH//kA2v0pAKH9","5v+Y/fT82f7W/oACJAHGAQ=="],"w":"BACq/TQAW/68AG7/","q":"R//w/7wAbv8=","o":["CgCP/e3/jP0L/+v9","CgCP/fEAzv0FAeL9"],"i":"dyfP/7/9Iz1YAEX/I01BABb/I1kN/yQBI1lbAIUAI1Ez/lz/I1GA/7z+I220ANL/I33MADIAI40kAOL+I50MAJr+I408AOL+I73kABoAI820ABoAI820AGIAI82EAHoAIw3E/5r+AAA3AaMBAABxAYcBAACsAWsBAADoAVIBAAAlAjsBAABiAiQBAACeAg0BAADbAvYAAAAYA98AAABVA8gAAABvA6sAAAA8A4IAAAAKA1oAAADXAjEAAACkAggAAAByAt//AAA/Arb/AAANAo3/AADaAWX/AACyATL/AACQAfv+AABuAcT+AABLAYz+AAApAVX+AAAHAR7+AADgAOz9AACiANv9AABjAMr9AACq/8z9AAC7/jH+AAB//kv+AABD/mT+AAAI/n3+AADM/Zf+AACQ/bD+AABU/cr+AAAY/eP+AAAx/Rv/AABP/VX/AABs/Y7/AACK/cj/AACo/QIAAADG/TwAAADk/XYAAAAB/q8AAAAf/ukA"},{"n":"방배중학교","t":"m","c":[28472,16457],"p":"GQLRAA0CWQAcAmX+1v0S/t39jAE+AvEBRwLdAA==","b":[28219,16283,2],"d":[28410,16683,0.0787,-0.9969,355,189,4],"g":[27955,15966,0.0754,-0.9972,64],"y":[28692,16334,14923,280,280,0],"f":["GQLRAA0CWQAcAmX+Hv4Y/g==","2f0T/tb9Ev7d/YwBPgLxAUcC3QAZAtEA"],"w":"+v0n/kP/cv5S/4H+rP+9/sP/1QA=","q":"3ACF/8P/1QA=","o":["/P0M/t39Cf7W/R/+1/3x/g==","/P0M/gn/IP4="],"i":"zTfEALMAzUeQAK8AzV+gAXH+zV9FAFb+zVdyAbUAzVcYAJkAzYOG/4IAzaOG/zoAzYPuAMoAzbMGAcoAzcOe/2oAzcOe/zoAzcMWALIAzQOe/4IAzRd1/8oAAAABAtIAAAD6AZEAAAD1AVAAAAD3AQ8AAAD5Ac//AADK/1D+AACK/0v+AABJ/0b+AAAI/0H+AADv/Zf+AADv/dj+AADw/Rn/AADw/Vr/AADx/Zv/AADx/dz/AADy/R0AAADy/V4AAADz/Z8AAADz/eAAAAD0/SEBAAD0/WIBAAAi/noBAABj/oABAACj/oYBAADk/osBAAAl/5EBAABm/5cBAACm/50BAADn/6MBAAAoAKkBAABpAK4BAACpALQBAADqALoBAAArAcABAABsAcYBAACsAcwBAADtAdEBAAAnAs8BAAApAo4BAAArAk0BAAAtAgwB"},{"n":"상문고등학교","t":"h","c":[33791,32174],"p":"owLGAXsA8vux/kn+Mv1D/2v/VAMtAsgBTwLMAa0CFALMAl8C","b":[34302,33587,2],"d":[34259,32962,-0.4931,-0.87,465,199,5],"g":[34140,32746,0.49,0.8717,64],"y":[33936,32154,4450,258,298,1],"f":["owLGAXsA8vux/kn+Mv1D/2v/VAM/AU0C","ewErAi0CyAFPAswBrQIUAswCXwKjAsYB"],"w":"VQEtAmEBMwLOAQkD","q":"kQDs/2EBMwLOAQkD","o":["YgFEAjEC0QFIAtQB","YgFEAncAyQI="],"i":"TiF2AQYCIjk9Af0AIklsAeYAIl3SASAAIl0zAdL+IlXu/wYBIlVP/7n/IoHCADIBIqFiAGIBIrHKAboAIsGSAEoBIsEyAHoBIsGaAdIAIgECADIBAACBArEBAABrAnQBAABUAjcBAAA+AvoAAAAnAr0AAAARAoAAAAD6AUMAAADkAQYAAADNAcn/AAC2AYz/AACgAU//AACJARL/AABzAdX+AABcAZj+AABGAVv+AAAvAR7+AAAZAeH9AAACAaT9AADsAGf9AADVACr9AAC/AO38AACoALD8AACRAHT8AAB7ADf8AABZAEf8AAAxAHv8AAAKAK78AADi/+L8AAC7/xX9AACT/0n9AABs/339AABE/7D9AAAd/+T9AAD1/hf+AADN/kv+AACc/nP+AABl/pf+AAAv/rv+AAD4/d7+AADC/QL/AACL/SX/AABV/Un/AABu/YD/AACO/bn/AACt/fL/AADM/SsA"},{"n":"서울고등학교","t":"h","c":[35099,27977],"p":"e/rvBKj6cQVjB38CuQam/9cHQP15BMH7+gOS+/gDifvxA5f7LwMv+00BWfpxAFv8UAB6/MX/cvx8/2b8Zf5u/In8k/yG/H38hvyW/GP6nfwN+a/8vvgT/w==","b":[35065,27326,2],"d":[34658,28538,0.2202,0.9755,1016,206,5],"g":[34524,27076,-0.0781,-0.9969,64],"y":[34658,28858,17763,258,468,1],"f":["e/rvBKj6cQVjB38CuQam/9cHQP15BMH7+gOS+/gDifvxA5f7LwMv+00BWfpxAFv8YwBo/A==","KwB3/MX/cvx8/2b8Zf5u/OT9ePw=","n/1+/In8k/yG/H38hvyW/GP6nfwN+a/8vvgT/3v67wQ="],"w":"w/2N/IH+Ev3b/i/+6v4+/p7/tv7a/7b+6f/F/lIAWgCOALMB+f46Akr+PgI=","q":"R/5xA0r+PgI=","o":["wf1y/LP8h/w=","wf1y/Fb+ZvzO/mL8"],"i":"MyiT/ZX8hjAX/oYChkDk/ZAChlD1/KYChlhi/bIEhlhn/Z0EhoT2/1EChqQOALEChrjm/WkChsSG/YEChsRu/YEChsQO/ZkChgSe/YECkRB1/KwCkRCi/KICkRDP/JgCkRD7/I4CkRAo/YQCkRCv/WUCkRAJ/lECkRDp/h4CkRAW/xQCAACc+gQFAACx+kEFAADj+ksFAAAi+zwFAABh+y0FAACh+x8FAADg+xAFAAAf/AEFAABf/PMEAACe/OQEAADd/NUEAAAd/ccEAACb/aoEAADb/ZsEAAAa/owEAABUAAgEAACTAPoDAADTAOsDAAASAdwDAABRAc4DAACRAb8DAADQAbADAAAPAqIDAABPApMDAACOAoQDAADNAnYDAAANA2cDAABMA1gDAACLA0oDAADKAzsDAAAKBCwDAABJBB4DAACIBA8DAADIBAADAAAHBfICAABGBeMCAACGBdQCAADFBcYCAAAEBrcCAABEBqgCAACDBpoCAADCBosCAAACB3wCAABBB24CAAA4BzICAAAqB/MB"},{"n":"서초고등학교","t":"h","c":[35150,22270],"p":"GQLZ/Zr/1P3J/X/+hP3T/mf92AGP/RICHgLzAWoCmwFzAib+","b":[35076,22515,2],"d":[34755,22384,1.0,0.0057,547,240,5],"g":[34498,22385,-0.9993,-0.0386,64],"y":[35471,22244,-31273,228,468,1],"f":["GQLZ/Zr/1P3J/X/+hP3T/nb9UQA=","c/2VAGf92AGP/RICHgLzAWoCmwFzAib+GQLZ/Q=="],"w":"hv10AKj9UP/z/ef+IP7J/pf/Ff7i/43+gv5yAA==","q":"QQHm/z3/EwCC/nIA","o":["a/1zAGD9gAE=","a/1zAHX9Zf8="],"i":"5yuJ/aQACTRGAKT/CURGAHD/CVRPAMj+CVRYAAwBCVwrAsH+CVw0AgUBCYg3AOT/Cag3ADz/CbhnANwBCchPABQACchPAMz/Ccg3AFT/CQhPAEQA/BOG/uAA/BOG/rIA/BOH/vr//BOH/sz//BOH/p7/AADyAfD9AACxAfD9AABwAe/9AAAvAe/9AADuAO79AACtAO79AABsAO39AAArAO39AADq/+z9AACp/+z9AABs//79AAAv/xT+AADy/iv+AAC1/kH+AAB4/lj+AAA7/m7+AAD+/YX+AADI/ab+AACf/dj+AACa/Rj/AACJ/d8BAABC/+4BAACD/+wBAADE/+sBAAAFAOkBAADIAOQBAAAJAeIBAABKAeABAACLAd8BAADMAd0BAAANAtsBAAA6Aq4BAABSAnYBAABTAjUBAABUAvQAAABUArMAAABVAnIAAABWAjEAAABWAvD/AABXAq//AABYAm7/AABYAi3/AABZAuz+AABaAqv+AABaAmr+AABVAiz+"},{"n":"서초중학교","t":"m","c":[37413,26677],"p":"GP80/e39s//k/a7/6/2x/zz9HQEv//0BKv8IAi///QH3AMkCuQLb/g==","b":[],"d":[37601,26388,-0.4075,0.9132,852,240,4],"g":[37691,26193,0.4139,-0.9103,64],"y":[37475,26728,-19937,298,326,0],"f":["GP80/e39s//k/a7/6/2x/zz9HQEv//0BKv8IAi///QH3AMkCuQLb/jUBK/4=","9wAO/hj/NP0="],"w":"DwEt/nkCG/95Ajn/TAKE/z0Ck/+3AOv+","q":"PgAzALcA6/4=","o":["GgEU/iQApP0=","GgEU/hACg/4="],"i":"7D5pAOf+7E45ANL+7FYI//kA7FZ4AJ8B7F4FAMj+7F51AW3/7Ipk/+T+7Kp8/5z+7IrUAez/7Lo0/0T/7MosAUT/7MpcAVz/7Mr0/7T+7Ar8ACz/7h4aAKr+AAAC/lwBAAA9/nYBAAB4/pEBAAC0/qsBAADv/sYBAAAq/+ABAABm//sBAACh/xUCAADc/zACAAAYAEsCAABTAGUCAACOAIACAADKAJoCAAD2AI8CAAARAVMCAAArARgCAABGAd0BAABhAaEBAAB7AWYBAACWASsBAACwAe8AAADLAbQAAADlAXkAAAAAAj0AAAAaAgIAAAA1Asf/AACMAuH+AABRAsb+AAAWAqv+AAA8ANT9AAABALn9AADG/579AACL/4P9AABQ/2j9AAAd/2P9"},{"n":"신중초등학교","t":"e","c":[38425,32469],"p":"cP3G/on9xf6u/doBSQEnAnIClgFTAv/9gP0S/on9xf4=","b":[38562,32145,2],"d":[38690,32681,-1.0,-0.0052,492,240,4],"g":[39045,32687,0.9994,-0.0336,64],"y":[38387,32595,-52,266,348,0],"f":["cP3G/on9xf6u/doBSQEnAnIClgFtAvwA","agK3AFMC//2A/RL+if3F/nD9xv4="],"w":"WgLaACcCAgDrAdX/CgHV//sA5P/8ANQA","q":"2v9+APwA1AA=","o":["dQLaAGwCzP8=","dQLaAHsCjQFoAp8BMgK6AQ=="],"i":"FiRXAgsB/TvSAH8A/UvSAEsA/VvtAFcB/VvvAKj//VPG/lQB/VPI/qX//W8YAWf//X8AAe8B/Y+4AO8B/Z9wAO8B/Y8oAO8B/b/g/wf//c/4/+8B/c/I/+8B/c8AATf//Q/g/+8BAACi/eL+AACl/SP/AACo/WT/AACr/aX/AACv/eX/AACy/SYAAAC1/WcAAAC4/agAAAC7/ekAAAC+/SoBAADB/WsBAADE/awBAADu/ccBAAAv/s0BAABw/tIBAACw/tgBAAAy/+MBAABz/+gBAACz/+0BAAC3AAMCAAD3AAkCAAA4AQ4CAAB0AfgBAAAjAqIBAABZAoMBAABXAkIBAABMAv3/AABKArz/AABIAnv/AABGAjv/AABDAvr+AABBArn+AAA/Anj+AAA9Ajf+AAAaAhj+AADZARn+AACYARr+AABXARv+AAAWARz+AADVAB3+AACUAB7+AABTAB/+AAASACD+AADR/yH+AACQ/yL+AABP/yP+"},{"n":"한국예술종합학교","t":"u","c":[38994,34697],"p":"Fv3H/Rr/TAJnADgCtAJNAcIBG/7q/iP/K/7u/A==","b":[],"d":[39172,34634,-0.3222,-0.9467,148,240,6],"g":[38492,33937,-0.6182,-0.7861,90],"y":[39075,34493,-12408,116,400,1],"f":["Fv3H/Rr/TAJnADgCtAJNAcIBG/7q/iP/OP4U/Q==","5P0l/Rb9x/0="],"w":"Ff4W/d7+If/t/jD/rgC1/w==","q":"UQA0/64Atf8=","o":["BP4B/Y/9XP0=","BP4B/Rz+7fwr/vf8SP5M/Q=="],"i":"sinZ/Ur91zj//7f/10jO/8j/11iP//v/11hlAVv/11iQ/+b/11ASAYP+16wuANb/17weAY7/18zuAI7/18wWANb/18w2AXb/1wzWAI7/AABA/er9AABt/U7+AACa/bP+AADG/Rf/AADz/Xz/AAAg/uD/AABN/kUAAAB6/qkAAACn/g4BAADT/nIBAAAA/9YBAAAy/zICAACg/ywCAAAOACUCAAB6ABcCAADgAO4BAACsAZwBAAASAnMBAAB5AkoBAABCAiEAAAAjArf/AAAEAk7/AADFAXv+AAC//WH9AABo/aX9"},{"n":"서울교육대학교","t":"u","c":[44167,21337],"p":"dPlh/ND5zv98+hUF5/oMB0j+xAXZAXgEfAaqApwI4QEAB+79hwbj/D0GWfzmBS/8BgXz+9ED4vtKA5/7ngIE+x8CO/pN+Uf7","b":[43570,20546,2],"d":[43281,22006,0.9339,-0.3576,530,240,6],"g":[42711,22297,-0.992,0.1263,90],"y":[44257,21346,-27589,228,298,1],"f":["dPlh/ND5zv9K+pED","VvrvA3z6FQXn+gwHSP7EBdkBeAR8BqoCkgjkAQ==","mAL6+o8C7fo=","eALI+h8CO/qD+wT7","T/lU+3T5Yfw="],"w":"Yvq+A+j6VAT3+mMEffzcA+b8oAP1/JEDlvyYAg==","q":"WgAJAJb8mAI=","o":["R/rBA2n6zgQ=","R/rBAyX6tgI="],"i":"Uyxw+gwE+TRy/2YA+URf/zYA+VQ4/7b/+VTC/w0B+VzyAAT/+Vx8AVsA+aglAHMB+bjF/1sB+cjF/ysB+ciV/7MA+cjd/3MB+Qit/+MA7hR9/EkC7hRs/B4C7hRc/PMB7hRL/MgBAACP+Xz8AACb+en8AACm+Vf9AACy+cT9AAC9+TH+AADI+Z/+AADU+Qz/AADf+Xr/AADr+ef/AAAV+i4BAAAj+psBAAAx+gkCAAA++nYCAABa+lADAAB2+ioEAACE+pcEAACS+gQFAACo+nAFAAC/+twFAADW+kcGAADt+rMGAAAq+9kGAACX/zEFAADNAMAEAAA0AZoEAACcAXUEAAADAk4EAABpAiYEAADQAv4DAAA2A9cDAACdA68DAAADBIcDAABqBF8DAABqBpcCAADRBnECAAA5B0sCAACgByUCAAAHCP4BAABuCNgBAABZCHsBAAAvCBUBAAAGCLAAAACzB+T/AACJB37/AABfBxj/AAA2B7L+"},{"n":"원명초등학교","t":"e","c":[44736,9840],"p":"Iv3v/8f+xwGv/yEDBADsAg0A+gKOAtj/EwMV/3T/X/0=","b":[45202,9851,2],"d":[44851,9659,-0.4034,0.915,684,240,4],"g":[45144,10107,0.7816,0.6238,64],"y":[44658,10069,7324,296,298,0],"f":["Iv3v/zT9AwA=","wf2hAMf+xwGv/yEDBADsAg0A+gKDASYB","rgHwALYB5QA=","uQHiAI4C2P8TAxX/dP9f/SL97/8="],"w":"igEAAcsAMABtAFf/","q":"sv/lAG0AV/8=","o":["nwERAUkCPQA=","nwERAfgA5AE="],"i":"SSJfARsB3T2BACsA3U2jAFIA3V0aAI//3VVL/zsC3VVU/igB3V3+AKsA3WGS/z//3XFqAM//3YEKAFf/3ZFi/2//3YEy/7f/3bHq/uf/3cEKAG//3cHy/1f/3cHa/z//3QGCAP//8R6f/wH/8R7J/xP/8R7FAIP/8R5EAbr/AAAE/scAAAAA//ABAAAk/yYCAABI/1wCAABs/5ICAACQ/8kCAAC0//8CAADr/+ACAAAeAL8CAABGAIwCAABvAFkCAACXACYCAADAAPQBAADpAMEBAAARAY4BAAA6AVsBAAAtAioAAABVAvj/AAB+AsX/AACiAo//AADHAln/AADsAiT/AAC6Agb/AAB/Aur+AABEAs7+AAAKArL+AADPAZf+AACUAXv+AABZAV/+AAAfAUP+AADkACf+AACpAAz+AABuAPD9AAA0ANT9AAD5/7j9AAC+/5z9AACD/4H9AABV/6T9AAAq/9T9AAD+/gX+AADS/jX+AACn/mX+AAB7/pX+AABQ/sX+AAAk/vb+AAD4/Sb/"}]/*}SCH_RAW*/;}
function schGrid(){return schGrid.L||(schGrid.L=/*SCH_GRID{*/[[64,73,"e","달빛나루초등학교",0],[79,65,"e","은하수초등학교",3],[78,72,"m","강바람중학교",2],[64,66,"h","하늘마루고등학교",2],[72,60,"e","꽃가람초등학교",1],[79,60,"h","미리내고등학교",0],[59,72,"k","해님별님유치원",0],[84,71,"k","꼬마구름유치원",3],[55,64,"e","솔바람초등학교",2],[88,64,"m","푸른별중학교",2],[63,80,"m","나루터중학교",1],[85,83,"e","물빛초등학교",0],[54,80,"h","노을고등학교",0],[93,80,"h","별마루고등학교",3],[49,72,"e","도토리초등학교",2],[98,70,"e","무지개숲초등학교",2],[60,52,"m","초롱중학교",1],[82,50,"e","새벽별초등학교",0],[100,54,"h","온새미고등학교",0],[44,56,"e","시냇물초등학교",3],[72,42,"e","구름마을초등학교",2],[109,64,"m","해오름중학교",2],[37,69,"h","참나무숲고등학교",1],[117,72,"e","종달새초등학교",0],[28,59,"e","민들레초등학교",0],[97,38,"e","햇살누리초등학교",3],[54,34,"m","산들바람중학교",2],[117,50,"e","조약돌초등학교",2],[20,72,"m","갈매나루중학교",1],[80,26,"e","옹달샘초등학교",0],[14,98,"e","반딧불초등학교",0],[138,94,"m","파도소리중학교",3]]/*}SCH_GRID*/);}
var SCH_S=null,SCH_BX=null;
var SCH_KD=['tree','bed','guard','stand','flag','hoop','slide','jungle','bars','seesaw','para','bike','bench'];
function schB64(s){const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',o=[];let b=0,n=0;for(let i=0;i<s.length;i++){const v=A.indexOf(s[i]);if(v<0)break;b=(b<<6|v)&0xffffff;n+=6;if(n>=8){n-=8;o.push(b>>n&255);}}
  const r=[];for(let i=0;i+1<o.length;i+=2){const v=o[i]|o[i+1]<<8;r.push(v>32767?v-65536:v);}return r;}
function schPts(s,c){const v=schB64(s),r=[];for(let i=0;i+1<v.length;i+=2)r.push([(v[i]+c[0])/10,(v[i+1]+c[1])/10]);return r;}
function schSites(){if(SCH_S)return SCH_S;const L=[];let n=0;
  for(const r of schRaw()){const c=r.c,s={i:n++,n:r.n,t:r.t,real:1,c:[c[0]/10,c[1]/10],p:schPts(r.p,c),door:{x:r.d[0]/10,z:r.d[1]/10,nx:r.d[2],nz:r.d[3],L:r.d[4]/10,dep:r.d[5]/10},fl:r.d[6],gate:{x:r.g[0]/10,z:r.g[1]/10,nx:r.g[2],nz:r.g[3],w:r.g[4]/10},
      yard:r.y?{cx:r.y[0]/10,cz:r.y[1]/10,a:r.y[2]/1e4,hw:r.y[3]/10,hl:r.y[4]/10,k:r.y[5]}:null,fence:r.f.map(q=>schPts(q,c)),walk:schPts(r.w,c),yw:r.q?schPts(r.q,c):null,out:r.o.map(q=>schPts(q,c)),items:[],v:r.v?{cx:r.v[0]/10,cz:r.v[1]/10,a:r.v[2]/1e4,hw:r.v[3]/10,hl:r.v[4]/10}:null,gym:null,caf:null};
    for(let i=0;i+2<r.b.length;i+=3)s[r.b[i+2]===1?'gym':'caf']=[r.b[i]/10,r.b[i+1]/10];
    const v=schB64(r.i);for(let i=0;i+2<v.length;i+=3){const k=v[i]&65535;s.items.push([SCH_KD[k>>12],(v[i+1]+c[0])/10,(v[i+2]+c[1])/10,(k&4095)/4096*Math.PI*2]);}
    // 켜진 실제 구역 안에 다 들어가는 학교만
    s.on=s.p.every(q=>q[0]>REAL_IN[0]&&q[0]<REAL_IN[2]&&q[1]>REAL_IN[1]&&q[1]<REAL_IN[3]);L.push(s);}
  for(const g of schGrid()){const s=schGridSite(g);s.i=n++;s.on=!realIJ(g[0],g[1]);L.push(s);}
  for(const s of L){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const [x,z] of s.p){x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z);}s.bb=[x0,z0,x1,z1];}
  return SCH_S=L;}
function schIn(s,x,z){const b=s.bb;if(x<b[0]||x>b[2]||z<b[1]||z>b[3])return false;let c=false;const p=s.p;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],q=p[j];if((a[1]>z)!==(q[1]>z)&&x<(q[0]-a[0])*(z-a[1])/(q[1]-a[1])+a[0])c=!c;}return c;}
function schAt(x,z){if(!SCH_BX){SCH_BX=new Map();for(const s of schSites())if(s.on)for(let a=Math.floor(s.bb[0]/256);a<=Math.floor(s.bb[2]/256);a++)for(let b=Math.floor(s.bb[1]/256);b<=Math.floor(s.bb[3]/256);b++){const k=a+','+b;let l=SCH_BX.get(k);if(!l)SCH_BX.set(k,l=[]);l.push(s);}}
  const l=SCH_BX.get(Math.floor(x/256)+','+Math.floor(z/256));if(l)for(const s of l)if(schIn(s,x,z))return s;return null;}
function schAtB(i,j){for(const g of schGrid())if(g[0]===i&&g[1]===j)return g;return null;}
function schClear(s,x,z,m){const y=s.yard;if(y){const dx=x-y.cx,dz=z-y.cz,c=Math.cos(y.a),n=Math.sin(y.a);if(Math.abs(dx*c-dz*n)<y.hw+m&&Math.abs(dx*n+dz*c)<y.hl+m)return true;}
  if(Math.hypot(x-s.gate.x,z-s.gate.z)<s.gate.w/2+m+1.5||Math.hypot(x-s.door.x-s.door.nx*3,z-s.door.z-s.door.nz*3)<4+m)return true;
  for(let i=1;i<s.walk.length;i++){const a=s.walk[i-1],b=s.walk[i],ux=b[0]-a[0],uz=b[1]-a[1],t=clamp(((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz||1),0,1);if(Math.hypot(x-a[0]-ux*t,z-a[1]-uz*t)<1.5+m)return true;}return false;}
function schGridSite(g){const [bi,bj,t,n,rot]=g,B=getBlock(bi,bj),cx=B.cx,cz=B.cz,W=Math.min(B.x1-B.x0,B.z1-B.z0)/2-3.7;
  const a=rot*Math.PI/2,f=[Math.round(Math.sin(a)),Math.round(Math.cos(a))],r=[f[1],-f[0]];   // f = 본관이 보는 쪽, r = 그 오른쪽
  const P=(u,v)=>[cx+r[0]*u+f[0]*v,cz+r[1]*u+f[1]*v],h1=hash2(bi,bj,611),gw=t==='k'?3.2:6.4,D=t==='k'?10:12.4,bw=t==='k'?26:Math.min(2*W-4,45),vF=-W+1.6+D;   // vF = 본관 앞면
  const gu=t==='k'?0:h1<.5?-W+gw/2+2.4:W-gw/2-2.4,s={n,t,real:0,B:[bi,bj],c:[cx,cz],p:[P(-W,-W),P(W,-W),P(W,W),P(-W,W)],fl:{e:4,m:4,h:5,k:2,u:5}[t],items:[],gym:null,caf:null};
  const d=P(0,vF);s.door={x:d[0],z:d[1],nx:f[0],nz:f[1],L:bw,dep:D};const c=P(0,vF-D/2);s.v={cx:c[0],cz:c[1],a,hw:bw/2,hl:D/2};
  const gp=P(gu,W);s.gate={x:gp[0],z:gp[1],nx:f[0],nz:f[1],w:gw};
  // 운동장: 본관 앞 오른쪽(교문 반대쪽)
  const sg=gu<0?1:-1,vy0=vF+7.2,vy1=W-2.6,yw=t==='k'?0:Math.min(2*W-gw-6.4,34);if(yw){const q=P(sg*(W-1.8-yw/2),(vy0+vy1)/2),wide=yw>vy1-vy0;s.yard={cx:q[0],cz:q[1],a:a+(wide?Math.PI/2:0),hw:(wide?vy1-vy0:yw)/2,hl:(wide?yw:vy1-vy0)/2,k:h1*7%1<.45?1:0};}else s.yard=null;
  s.walk=[P(gu,W-1.8),P(gu,vF+3.4),P(0,vF+3.4),P(0,vF+1.3)];s.yw=s.yard?[P(sg*(W-1.8-yw/2),(vy0+vy1)/2),P(sg*2,vF+3.4),P(0,vF+1.3)]:null;s.out=[1,-1].map(q=>[P(gu,W+1.2),P(gu+q*4,W+2.2),P(clamp(gu+q*14,-W,W),W+2.2)]);
  s.fence=[[P(gu+gw/2+.25,W),P(W,W),P(W,-W),P(-W,-W),P(-W,W),P(gu-gw/2-.25,W)]];
  const put=(k,u,v,da)=>{const q=P(u,v);s.items.push([k,q[0],q[1],a+(da||0)]);};
  put('guard',gu-sg*0+(sg*(gw/2+1.6)),W-2.6);
  if(t!=='k'){const yu=sg*(W-1.8-yw/2);put('stand',yu,vy0-1.9);put('flag',yu+sg*6.8,vy0-1.9);
    const ue=sg*(W-1.8-yw),um=ue+(gu-ue)*.42;   // 교문길과 운동장 사이
    if(t==='e'){put('slide',um,vF+10.5);put('jungle',um,vF+17);}else put('para',um,vF+10.5);
    put('bars',um,vF+22.5);put('hoop',yu+sg*(yw/2-.2),(vy0+vy1)/2,-sg*Math.PI/2);if(t!=='e')put('hoop',yu-sg*(yw/2+.7),(vy0+vy1)/2,sg*Math.PI/2);put('bike',-sg*(bw/2-4),vF+2.2);
    for(const u of [-bw*.36,-bw*.22,bw*.22,bw*.36])if(Math.abs(u+sg*(bw/2-4))>5)put('bed',u,vF+1.2);
  }else{put('slide',-W+6.5,vF+8);put('jungle',W-5,vF+8);put('seesaw',W-5,vF+15);put('bench',-W+5,W-4,Math.PI);for(const u of [-8.5,8.5])put('bed',u,vF+1.2);}
  for(let k=0;k<3;k++)put('bench',-sg*(W-1.6),vF+24+k*3,sg*Math.PI/2);
  for(let q=-W+1.4;q<W-1;q+=5.6){if(Math.abs(q-gu)>gw/2+2.4&&Math.abs(q-gu-sg*(gw/2+1.6))>2.4)put('tree',q,W-1.2);}
  for(let q=vF+8;q<W-4;q+=5.6)put('tree',sg*(W-.9),q);
  return s;}
var SCH_ROOF={e:0,k:0,m:5,h:5,u:6},SCH_TINT={e:[244,232,205],m:[168,92,70],h:[222,214,200],u:[176,150,128],k:[250,226,160]};
function schTile(ci,cj,T){const Q=getChunk(ci,cj);if(!Q)return;T.sch=null;const L=schSites().filter(s=>s.on&&s.real&&s.bb[0]<Q.X1+4&&s.bb[2]>Q.X0-4&&s.bb[1]<Q.Z1+4&&s.bb[3]>Q.Z0-4);if(!L.length)return;
  const ox=(Q.X0+Q.X1)/2,oz=(Q.Z0+Q.Z1)/2,K=.01,bi=T.bi,bv=T.bv,bs=T.bs;
  if(bi)for(let k=0;k+14<=bi.length;k+=14){const v0=bi[k],n=bi[k+1];if(!n)continue;let cx=0,cz=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){const x=ox+bv[(v0+i)*2]*K,z=oz+bv[(v0+i)*2+1]*K;cx+=x;cz+=z;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}cx/=n;cz/=n;
    for(const s of L){const b=s.bb;if(cx<b[0]-6||cx>b[2]+6||cz<b[1]-6||cz>b[3]+6)continue;const d=s.door;let main=-1;
      if(!s.v&&d.x>x0-2&&d.x<x1+2&&d.z>z0-2&&d.z<z1+2)for(let i=0;i<n;i++){const a=(v0+(i+1)%n)*2,c=(v0+i)*2,xa=ox+bv[a]*K,za=oz+bv[a+1]*K,ex=ox+bv[c]*K-xa,ez=oz+bv[c+1]*K-za,E=Math.hypot(ex,ez);if(E<2)continue;const rx=ex/E,rz=ez/E,t=(d.x-xa)*rx+(d.z-za)*rz;if(t<-.5||t>E+.5||-rz*d.nx+rx*d.nz<.8)continue;if(Math.abs((d.x-xa)*-rz+(d.z-za)*rx)<1.3){main=i;break;}}
      if(main<0&&!schIn(s,cx,cz))continue;
      const g=s.gym&&s.gym[0]>x0&&s.gym[0]<x1&&s.gym[1]>z0&&s.gym[1]<z1,c=s.caf&&s.caf[0]>x0&&s.caf[0]<x1&&s.caf[1]>z0&&s.caf[1]<z1,A=(x1-x0)*(z1-z0),fl=main>=0?s.fl:g?Math.max(2,Math.round(bi[k+4]/36)):Math.max(1,A<90?1:Math.min(s.t==='u'?9:5,Math.round(bi[k+4]/36)));
      (T.sch||(T.sch=new Map())).set(k/14,[s.i,main,g?1:c?2:0,fl]);
      bi[k+4]=Math.round(fl*36+4);bi[k+5]=4;bi[k+6]=SCH_ROOF[s.t];const q=SCH_TINT[s.t];bi[k+7]=q[0];bi[k+8]=q[1];bi[k+9]=q[2];bi[k+10]=0;bi[k+11]=6;for(let i=0;i<n;i++)bs[v0+i]=0;
      if(T.cb)for(let i=0;i+5<T.cb.length;i+=6){const x=ox+T.cb[i]*K,z=oz+T.cb[i+1]*K;if(x>x0-.5&&x<x1+.5&&z>z0-.5&&z<z1+.5&&T.cb[i+5]>fl*36+30)T.cb[i+5]=fl*36+14;}break;}}
  const cut=(A,m,w)=>{if(!A||!A.length)return A;const o=[];for(let i=0;i+m<=A.length;i+=m){const x=ox+A[i]*K,z=oz+A[i+1]*K;let bad=false;for(const s of L)if(x>s.bb[0]-3&&x<s.bb[2]+3&&z>s.bb[1]-3&&z<s.bb[3]+3&&(schClear(s,x,z,w)||s.t!=='u'&&schIn(s,x,z))){bad=true;break;}if(!bad)for(let q=0;q<m;q++)o.push(A[i+q]);}return o.length===A.length?A:new A.constructor(o);};
  T.tr=cut(T.tr,3,1.2);T.lp=cut(T.lp,3,.4);}
var SCC={gnd:C('#a39a8b'),gnd2:C('#98928a'),dirt:C('#b0997a'),turf:C('#4b8a4c'),turf2:C('#569856'),line:C('#f2efe6'),conc:C('#c9c3b6'),conc2:C('#a9a396'),brick:C('#9c5140'),cap:C('#e9e2d2'),pole:C('#d9dde2'),steel:C('#9aa3ad'),org:C('#e8622a'),red:C('#d8433a'),blue:C('#2f72c4'),yel:C('#f2b632'),grn:C('#3c9a5b'),wood:C('#a9794b'),dark:C('#3a3f46'),soil:C('#5d4431'),white:C('#ffffff'),gold:C('#f6d77a'),ink:C('#2c3340'),deep:C('#1f5a44'),navy:C('#24406e'),flw:[C('#e8577a'),C('#f4c23c'),C('#f3f0f5'),C('#9a62c9'),C('#ef7f45')],bush:C('#4a7d3a')};
var SCH_ROW={e:0,m:1,h:2,u:3,k:0};
function schUV(c,r,w,h){const e=.004,f=.003;return [(.25-2*e)/w,(.125-2*f)/h,c/4+e,1-(r+1)/8+f];}
function schQ(mb,x,y,z,rx,rz,w,h,c,r,col){const [us,vs,u0,v0]=schUV(c,r,w,h);mb.face(x,y,z,rx,0,rz,0,1,0,w,h,col||WHITE,us,vs,u0,v0);}
function schBox(mb,x,y,z,a,w,h,d,col,top,o){const f=[Math.sin(a),Math.cos(a)],s=[Math.cos(a),-Math.sin(a)];o=o||{};
  for(const [n0,n1,W,D] of [[f[0],f[1],w,d],[-f[0],-f[1],w,d],[s[0],s[1],d,w],[-s[0],-s[1],d,w]]){const rx=n1,rz=-n0;mb.face(x+n0*D/2-rx*W/2,y,z+n1*D/2-rz*W/2,rx,0,rz,0,1,0,W,h,col);}
  if(!o.noTop)mb.face(x-s[0]*w/2+f[0]*d/2,y+h,z-s[1]*w/2+f[1]*d/2,s[0],0,s[1],-f[0],0,-f[1],w,d,top||col);
  if(o.bot)mb.face(x-s[0]*w/2-f[0]*d/2,y,z-s[1]*w/2-f[1]*d/2,s[0],0,s[1],f[0],0,f[1],w,d,col);}
function schName(x,y,z,rx,rz,w,h,i,col){const c=i%5,r=Math.floor(i/5);LB('schn').face(x,y,z,rx,0,rz,0,1,0,w,h,col||WHITE,.196/w,(1/23-.004)/h,c/5+.002,1-(r+1)/23+.002);}
var SCH_LB0=105;
function schStat(o){const b=addStatic(new Body(Object.assign({shape:'box',static:true,kind:'wall'},o)));return b;}
function schClip(P,x0,z0,x1,z1){for(const [ax,v,sg] of [[0,x0,1],[0,x1,-1],[1,z0,1],[1,z1,-1]]){const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=(a[ax]-v)*sg,db=(b[ax]-v)*sg;if(da>=0)o.push(a);if(da>=0!==db>=0){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}P=o;if(P.length<3)return [];}return P;}
function schTris(p){const n=p.length,I=[];for(let i=0;i<n;i++)I.push(i);let A=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1];}if(A<0)I.reverse();const o=[],cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;
  while(I.length>3&&g++<600){let ok=false;for(let k=0;k<I.length;k++){const a=p[I[(k+I.length-1)%I.length]],b=p[I[k]],c=p[I[(k+1)%I.length]];if(cr(a,b,c)<=1e-6)continue;let hit=false;for(const q of I){const t=p[q];if(t===a||t===b||t===c)continue;if(cr(a,b,t)>=0&&cr(b,c,t)>=0&&cr(c,a,t)>=0){hit=true;break;}}if(hit)continue;o.push([a,b,c]);I.splice(k,1);ok=true;break;}if(!ok)break;}
  if(I.length===3)o.push(I.map(i=>p[i]));return o;}
function schFill(mb,P,y,col,Q){const q=schClip(P,Q.X0,Q.Z0,Q.X1,Q.Z1);for(let i=1;i+1<q.length;i++)realTri(mb,q[0][0],y,q[0][1],q[i][0],y,q[i][1],q[i+1][0],y,q[i+1][1],col,0);}
function schFace(s,xa,za,rx,rz,L,h,fl,du,ro,sd){const mb=LB('sch'),st=LB('stat'),H=(h-.4)/fl,row=SCH_ROW[s.t],wt=schWT(s),kd=s.t==='k';
  const quad=(a,b,y,hh,c,r)=>schQ(mb,xa+rx*a,y,za+rz*a,rx,rz,b-a,hh,c,r,wt);
  st.face(xa,h-.4,za,rx,0,rz,0,1,0,L,1.3,kd?SCC.cap:SCC.conc);   // 옥상 난간 벽
  if(ro===1){const n=Math.max(1,Math.round(L/4.8));for(let q=0;q<n;q++)for(let f=0;f<fl;f++)quad(L*q/n,L*(q+1)/n,f*H,H,2,4);return;}
  if(L<2.2){for(let f=0;f<fl;f++)quad(0,L,f*H,H,2,row);return;}
  const seg=(a,b,mid)=>{const w=b-a;if(w<.15)return;if(w<2){for(let f=0;f<fl;f++)quad(a,b,f*H,H,2,row);return;}const n=Math.max(1,Math.round(w/4.7));
    for(let q=0;q<n;q++)for(let f=0;f<fl;f++){const v=hash2(Math.round(xa*3)+q*7,Math.round(za*3)+f*13,612);quad(a+w*q/n,a+w*(q+1)/n,f*H,H,kd?3:L<11&&du<0?(q===(n>>1)?3:2):v<.55?0:1,kd?4:row);}};
  if(du>=0){const a=clamp(du-2.4,0,L-4.8),b=a+4.8;seg(0,a);seg(b,L);quad(a,b,0,H,s.t==='h'||s.t==='u'?1:0,4);for(let f=1;f<fl;f++)quad(a,b,f*H,H,3,row);}else seg(0,L);}
function schWT(s){const v=.95+.09*hash2(Math.round(s.c[0]),Math.round(s.c[1]),613);if(!s._w){const m={e:[[1,1,1],[1,.96,.9],[.93,1,.97],[1,.93,.93]],m:[[1,1,1],[.92,.86,.84],[1.02,.95,.86]],h:[[1,1,1],[.94,.97,1],[1,.95,.88]],u:[[1,1,1],[.94,.92,.9]],k:[[1,1,1],[1,.92,.88],[.9,1,.93]]}[s.t],q=m[Math.floor(hash2(Math.round(s.c[0]),Math.round(s.c[1]),614)*m.length)];s._w=new THREE.Color(q[0]*v,q[1]*v,q[2]*v);}return s._w;}
function schWall(T,bk,i,xa,za,rx,rz,L,h){const m=T.sch&&T.sch.get(bk);if(!m)return false;const s=schSites()[m[0]],d=s.door;schFace(s,xa,za,rx,rz,L,h,m[3],m[1]===i?clamp((d.x-xa)*rx+(d.z-za)*rz,0,L):-1,m[2]);
  if(m[1]===i)schFront(s,h);else if(m[2]===1&&L>9&&!s._g){s._g=1;}   // 체육관 이름은 schGen 이 붙인다
  return true;}
function schFront(s,h){const d=s.door,a=Math.atan2(d.nx,d.nz),rx=d.nz,rz=-d.nx,st=LB('stat'),mb=LB('sch'),P=(u,o)=>[d.x+rx*u+d.nx*o,d.z+rz*u+d.nz*o],sc=s.t==='k'?.72:1;let q=P(0,1.5);
  schBox(st,q[0],3.02*sc+.1,q[1],a,5.6*sc,.28,3,s.t==='m'?SCC.brick:s.t==='k'?SCC.yel:SCC.cap,SCC.conc2,{bot:1});for(const u of [-2.5,2.5]){q=P(u*sc,2.7);schBox(st,q[0],0,q[1],a,.3,3.05*sc+.1,.3,SCC.conc);schStat({x:q[0],z:q[1],hw:.17,hl:.17,a,h:3});}
  q=P(0,1.5);schBox(st,q[0],SIDE_H,q[1],a,5.2*sc,.05,2.9,SCC.conc2);
  // 옥상 이름판 + 큰 시계
  const w=clamp(s.n.length*1.02,5.4,11),hh=1.34;q=P(0,.02);schBox(st,q[0],h+.62,q[1],a,w+.7,hh+.36,.22,s.t==='u'?SCC.dark:SCC.white);q=P(-w/2,.15);schName(q[0],h+.78,q[1],rx,rz,w,hh,s.i,s.t==='u'?SCC.gold:s.t==='e'||s.t==='k'?SCC.navy:SCC.deep);
  if(s.t!=='k'&&h>8){const y=h-3.35;q=P(0,.08);schBox(st,q[0],y-.12,q[1],a,1.84,1.84,.16,SCC.dark);q=P(-.8,.18);schQ(mb,q[0],y,q[1],rx,rz,1.6,1.6,3,5);}
  // 교훈 판
  if(d.L>14&&s.t!=='k'){const k=SCH_LB0+2+(s.i%4);q=P(-6.6,.05);schBox(st,q[0],1.5,q[1],a,4.6,.9,.1,SCC.deep);q=P(-8.75,.12);schName(q[0],1.6,q[1],rx,rz,4.3,.7,k,SCC.white);}}
function schMain(s,lod){const v=s.v,h=s.fl*3.6+.4,f=[Math.sin(v.a),Math.cos(v.a)],r=[f[1],-f[0]],c=(u,w)=>[v.cx+r[0]*u*v.hw+f[0]*w*v.hl,v.cz+r[1]*u*v.hw+f[1]*w*v.hl],W=[[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]];
  if(lod){const t=SCH_TINT[s.t],col=new THREE.Color().setRGB(t[0]/290,t[1]/290,t[2]/290,THREE.SRGBColorSpace);schBox(LB('lod'),v.cx,0,v.cz,v.a,v.hw*2,h+.6,v.hl*2,col,ROOFC[SCH_ROOF[s.t]]);return;}
  W.forEach((q,k)=>{const a=c(q[0],q[1]),b=c(q[2],q[3]),L=Math.hypot(b[0]-a[0],b[1]-a[1]),rx=(b[0]-a[0])/L,rz=(b[1]-a[1])/L;schFace(s,a[0],a[1],rx,rz,L,h,s.fl,k===0?(s.door.x-a[0])*rx+(s.door.z-a[1])*rz:-1,0);});
  const st=LB('stat'),p=[c(-1,1),c(1,1),c(1,-1),c(-1,-1)],col=ROOFC[SCH_ROOF[s.t]];realTri(st,p[0][0],h,p[0][1],p[1][0],h,p[1][1],p[2][0],h,p[2][1],col,0);realTri(st,p[0][0],h,p[0][1],p[2][0],h,p[2][1],p[3][0],h,p[3][1],col,0);
  {const q=c(.45,-.3);schBox(st,q[0],h,q[1],v.a,4.4,2.5,4.4,SCC.conc,SCC.conc2);}
  schFront(s,h);const b=schStat({x:v.cx,z:v.cz,hw:v.hw,hl:v.hl,a:v.a,h:h+.8,kind:'bldg'});if(b&&s.real)b.real=1;}
function schGen(Cq,lod){const X0=Cq.X0-6,X1=Cq.X1+6,Z0=Cq.Z0-6,Z1=Cq.Z1+6;for(const s of schSites())if(s.on&&s.real&&s.bb[0]<X1&&s.bb[2]>X0&&s.bb[1]<Z1&&s.bb[3]>Z0)schSiteGen(s,Cq,lod);}
function schSiteGen(s,Q,lod){const inQ=(x,z)=>x>=Q.X0&&x<Q.X1&&z>=Q.Z0&&z<Q.Z1,y=s.yard,yr=y&&(()=>{const f=[Math.sin(y.a),Math.cos(y.a)],r=[f[1],-f[0]];return (u,v)=>[y.cx+r[0]*u+f[0]*v,y.cz+r[1]*u+f[1]*v];})(),rect=(a,b,c,d)=>[yr(a,b),yr(c,b),yr(c,d),yr(a,d)];
  if(!s._t)s._t=s.t==='u'?[]:schTris(s.p);
  if(lod){const L=LB('lod');for(const t of s._t)schFill(L,t,SIDE_H+.05,SCC.gnd2,Q);if(y)schFill(L,rect(-y.hw,-y.hl,y.hw,y.hl),SIDE_H+.1,y.k?SCC.turf:SCC.dirt,Q);if(s.v&&inQ(s.v.cx,s.v.cz))schMain(s,1);for(const [k,x,z] of s.items)if(k==='tree'&&inQ(x,z))schTree(s,x,z,1);return;}
  const st=LB('stat'),mb=LB('sch');
  for(const t of s._t)schFill(st,t,SIDE_H+.018,s.t==='u'?SCC.gnd2:SCC.gnd,Q);
  if(y){const yy=SIDE_H+.032,W=y.hw,H=y.hl;
    if(y.k){const n=Math.max(2,Math.round(H*2/5)),q=H*2/n;for(let i=0;i<n;i++)schFill(st,rect(-W,-H+q*i,W,-H+q*(i+1)),yy,i%2?SCC.turf:SCC.turf2,Q);}else schFill(st,rect(-W,-H,W,H),yy,SCC.dirt,Q);
    schLines(s,st,rect,yr,Q);}
  if(s.v&&inQ(s.v.cx,s.v.cz))schMain(s,0);
  if(s.gym&&inQ(s.gym[0],s.gym[1]))schRoleSign(s,s.gym,SCH_LB0);
  // 담장
  const low=s.t==='m'?SCC.brick:s.t==='h'||s.t==='u'?SCC.conc2:SCC.conc,ft=s.t==='e'||s.t==='k'?SCC.grn:SCC.white;
  for(const F of s.fence)for(let i=1;i<F.length;i++){const a=F[i-1],b=F[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.25)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,n=Math.max(1,Math.ceil(L/9.6)),w=L/n,an=Math.atan2(ux,uz);
    for(let q=0;q<n;q++){const x0=a[0]+ux*w*q,z0=a[1]+uz*w*q,mx=x0+ux*w/2,mz=z0+uz*w/2;if(!inQ(mx,mz))continue;schBox(st,mx,0,mz,an+Math.PI/2,w,.62,.2,low,SCC.cap);
      const c=Math.max(1,Math.round(w/4.8)),cw=w/c;for(let k=0;k<c;k++){schQ(mb,x0+ux*cw*k,.62,z0+uz*cw*k,ux,uz,cw,1.42,0,5,ft);schQ(mb,x0+ux*cw*(k+1),.62,z0+uz*cw*(k+1),-ux,-uz,cw,1.42,0,5,ft);}
      schStat({x:mx,z:mz,hw:.1,hl:w/2,a:an,h:2.05,kind:'fence'});}}
  if(inQ(s.gate.x,s.gate.z))schGate(s,st,mb);
  for(const [k,x,z,a] of s.items)if(inQ(x,z)){if(k==='tree')schTree(s,x,z,0);else schItem(s,k,x,z,a,st,mb);}
  if(y&&s.t!=='k')for(const sg of [1,-1]){const q=yr(0,sg*(y.hl-.9));if(inQ(q[0],q[1]))schGoal(q[0],q[1],y.a+(sg>0?Math.PI:0),Math.min(5.2,y.hw*.62),st,mb);}}
function schTree(s,x,z,lod){const v=hash2(Math.round(x*4),Math.round(z*4),615),sp=s.t==='u'?(v<.4?2:v<.7?1:0):v<.72?2:v<.86?1:5,k=.62+.24*hash2(Math.round(x*4),Math.round(z*4),616),H=trPut(x,SIDE_H,z,8.7*k*TR_H[sp],sp);if(!lod)addStatic(new Body({shape:'circle',r:.24,x,z,y:0,h:8,kind:'tree',static:true})).tH=H;}
function schRoleSign(s,g,k){const d=s.door,a=Math.atan2(d.nx,d.nz);}
function schLines(s,st,rect,yr,Q){const y=s.yard,yy=SIDE_H+.043,W=y.hw-.8,H=y.hl-.8,t=.12,ln=(a,b,c,d)=>schFill(st,rect(a,b,c,d),yy,SCC.line,Q);if(W<5||H<7)return;
  ln(-W,-H,W,-H+t);ln(-W,H-t,W,H);ln(-W,-H+t,-W+t,H-t);ln(W-t,-H+t,W,H-t);ln(-W+t,-t/2,W-t,t/2);
  const R=Math.min(W*.34,6),n=22;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;schFill(st,[yr(Math.cos(a)*R,Math.sin(a)*R),yr(Math.cos(b)*R,Math.sin(b)*R),yr(Math.cos(b)*(R-t),Math.sin(b)*(R-t)),yr(Math.cos(a)*(R-t),Math.sin(a)*(R-t))],yy,SCC.line,Q);}
  const pw=Math.min(W*.62,9),pd=Math.min(H*.24,7.5);for(const g of [1,-1]){const e=g*H,i=g*(H-pd),lo=Math.min(e,i),hi=Math.max(e,i);ln(-pw,lo,-pw+t,hi);ln(pw-t,lo,pw,hi);ln(-pw,Math.min(i,i+g*t),pw,Math.max(i,i+g*t));}
  // 달리기 길 (긴 변을 따라 네 줄)
  if(W>9)for(let k=1;k<4;k++)ln(W-k*1.05-t*.4,-H+.4,W-k*1.05,H-.4);}
function schGoal(x,z,a,w,st,mb){const f=[Math.sin(a),Math.cos(a)],s=[Math.cos(a),-Math.sin(a)],P=(u,v)=>[x+s[0]*u+f[0]*v,z+s[1]*u+f[1]*v],h=2;for(const u of [-w/2,w/2]){let q=P(u,0);schBox(st,q[0],SIDE_H,q[1],a,.1,h,.1,SCC.white);schStat({shape:'circle',r:.09,x:q[0],z:q[1],h,kind:'pole'});q=P(u,-1.1);schBox(st,q[0],SIDE_H,q[1],a,.07,.07,2.2,SCC.white);}
  let q=P(0,0);schBox(st,q[0],SIDE_H+h-.1,q[1],a,w,.1,.1,SCC.white);q=P(0,-2.2);schBox(st,q[0],SIDE_H,q[1],a,w,.07,.07,SCC.white);
  // 그물: 뒤로 비스듬한 면 · 옆 두 면
  const [us,vs,u0,v0]=schUV(1,5,w,2.9),b=P(-w/2,-2.2),L=Math.hypot(2.2,h);mb.face(b[0],SIDE_H,b[1],s[0],0,s[1],f[0]*2.2/L,h/L,f[1]*2.2/L,w,L,WHITE,us*.9,vs,u0,v0);const c=P(w/2,-2.2);mb.face(c[0],SIDE_H,c[1],-s[0],0,-s[1],f[0]*2.2/L,h/L,f[1]*2.2/L,w,L,WHITE,us*.9,vs,u0,v0);}
function schGate(s,st,mb){const g=s.gate,a=Math.atan2(g.nx,g.nz),rx=g.nz,rz=-g.nx,P=(u,o)=>[g.x+rx*u+g.nx*o,g.z+rz*u+g.nz*o],w=g.w,kd=s.t==='k',H=kd?3:4.35,pc=s.t==='m'||s.t==='u'?SCC.brick:s.t==='h'?SCC.conc:kd?SCC.yel:SCC.cap;let q;
  for(const u of [-1,1]){q=P(u*(w/2+.1),0);schBox(st,q[0],0,q[1],a,.72,H+.95,.72,pc,SCC.conc2);schStat({x:q[0],z:q[1],hw:.36,hl:.36,a,h:H});}
  q=P(0,0);const bc=s.t==='u'?SCC.dark:s.t==='h'?SCC.navy:kd?SCC.org:SCC.deep;schBox(st,q[0],H,q[1],a,w+1.3,.98,.5,bc,SCC.conc2,{bot:1});
  const nw=clamp(s.n.length*.72,2.6,w+.4),nh=.74;q=P(-nw/2,.27);schName(q[0],H+.12,q[1],rx,rz,nw,nh,s.i,SCC.white);q=P(nw/2,-.27);schName(q[0],H+.12,q[1],-rx,-rz,nw,nh,s.i,SCC.white);
  // 밀어 놓은 문짝 (한쪽 담장 안) · 차 막이 기둥
  if(!kd){const sg=s.i%2?1:-1;q=P(sg*(w/2-1.1)-1.1,-.5);schQ(mb,q[0],.08,q[1],rx,rz,2.2,1.5,2,6);q=P(sg*(w/2-1.1)+1.1,-.5);schQ(mb,q[0],.08,q[1],-rx,-rz,2.2,1.5,2,6);q=P(sg*(w/2-1.1),-.5);schStat({x:q[0],z:q[1],hw:1.1,hl:.06,a,h:1.5,kind:'fence'});}
  const n=Math.max(1,Math.round(w/3.3))*2;for(let i=0;i<n;i++){const u=(i+1)*w/(n+1)-w/2;q=P(u,1.05);schBox(st,q[0],0,q[1],a,.17,.85,.17,SCC.yel,SCC.dark);schBox(st,q[0],.5,q[1],a,.18,.14,.18,SCC.dark);schStat({shape:'circle',r:.1,x:q[0],z:q[1],h:.9,kind:'pole'});}
  q=P(0,1.05);const b=schStat({x:q[0],z:q[1],hw:w/2,hl:.35,a,h:1.4,kind:'pole'});if(b)b.carOnly=true;}
function schItem(s,k,x,z,a,st,mb){const f=[Math.sin(a),Math.cos(a)],r=[f[1],-f[0]],P=(u,v)=>[x+r[0]*u+f[0]*v,z+r[1]*u+f[1]*v],Y=SIDE_H,bx=(u,v,y,w,h,d,col,top)=>{const q=P(u,v);schBox(st,q[0],Y+y,q[1],a,w,h,d,col,top);},cir=(u,v,rr,h)=>{const q=P(u,v);schStat({shape:'circle',r:rr,x:q[0],z:q[1],h,kind:'pole'});},rec=(u,v,w,d,h,kd)=>{const q=P(u,v);schStat({x:q[0],z:q[1],hw:w/2,hl:d/2,a,h,kind:kd||'wall'});};
  const bar=(p,q,t,col)=>{const A=[...P(p[0],p[1]),Y+p[2]],B=[...P(q[0],q[1]),Y+q[2]],d=[B[0]-A[0],B[2]-A[2],B[1]-A[1]],L=Math.hypot(...d);if(L<.01)return;const D=d.map(v=>v/L),S1=Math.abs(D[1])>.9?[1,0,0]:[0,1,0];let n=[D[1]*S1[2]-D[2]*S1[1],D[2]*S1[0]-D[0]*S1[2],D[0]*S1[1]-D[1]*S1[0]];const nl=Math.hypot(...n);n=n.map(v=>v/nl);const m=[D[1]*n[2]-D[2]*n[1],D[2]*n[0]-D[0]*n[2],D[0]*n[1]-D[1]*n[0]];
    for(const [e,g] of [[n,m],[m,n.map(v=>-v)],[n.map(v=>-v),m.map(v=>-v)],[m.map(v=>-v),n]])st.face(A[0]+e[0]*t/2-g[0]*t/2,A[2]+e[1]*t/2-g[1]*t/2,A[1]+e[2]*t/2-g[2]*t/2,g[0],g[1],g[2],D[0],D[1],D[2],t,L,col);};
  if(k==='guard'){bx(0,0,0,2,.16,2.4,SCC.conc2);for(const [n0,n1,W,D] of [[f[0],f[1],2,2.4],[-f[0],-f[1],2,2.4],[r[0],r[1],2.4,2],[-r[0],-r[1],2.4,2]]){const rx=n1,rz=-n0;schQ(mb,x+n0*D/2-rx*W/2,Y+.1,z+n1*D/2-rz*W/2,rx,rz,W,2.4,0,6,WHITE);}bx(0,0,2.5,2.5,.16,2.9,s.t==='h'?SCC.navy:SCC.grn);rec(0,0,2,2.4,2.6);}
  else if(k==='stand'){bx(0,0,0,5.6,.95,3.2,SCC.conc2,SCC.conc);bx(0,-2.05,0,1.8,.32,.9,SCC.conc2,SCC.conc);bx(0,-1.85,.32,1.8,.32,.5,SCC.conc2,SCC.conc);for(const u of [-2.6,2.6])for(const v of [-1.4,1.4])bx(u,v,.95,.14,2.5,.14,SCC.pole);bx(0,0,3.4,6,.16,3.6,s.t==='e'?SCC.blue:SCC.conc,s.t==='e'?SCC.blue:SCC.conc2);bx(0,1.35,.95,.7,1.05,.45,SCC.wood);rec(0,0,5.6,3.2,.95);}
  else if(k==='flag'){for(const [u,h,c] of [[-1.3,7.2,1],[0,8,0],[1.3,7.2,2]]){bx(u,0,0,.34,.3,.34,SCC.conc2);bx(u,0,.3,.08,h,.08,SCC.pole);bx(u,0,h+.3,.14,.14,.14,SCC.gold);cir(u,0,.12,3);const q=P(u+.05,0),w=1.5,H=1,y0=Y+h-.9;if(c===0){schQ(mb,q[0],y0,q[1],r[0],r[1],w,H,2,5);const e=P(u+.05+w,0);schQ(mb,e[0],y0,e[1],-r[0],-r[1],w,H,2,5);}else{const cc=c===1?SCC.grn:SCC.blue;st.face(q[0],y0,q[1],r[0],0,r[1],0,1,0,w,H,cc);const e=P(u+.05+w,0);st.face(e[0],y0,e[1],-r[0],0,-r[1],0,1,0,w,H,cc);}}}
  else if(k==='hoop'){bx(0,-.5,0,.16,3.1,.16,SCC.navy);bar([0,-.5,3],[0,.32,3.15],.1,SCC.navy);bx(0,.36,2.75,1.7,1.05,.05,SCC.white);bx(0,.4,2.9,.6,.05,.03,SCC.red);bx(0,.4,3.35,.6,.05,.03,SCC.red);bx(-.28,.4,2.9,.05,.5,.03,SCC.red);bx(.28,.4,2.9,.05,.5,.03,SCC.red);
    for(let i=0;i<10;i++){const p=i/10*6.2832,q=(i+1)/10*6.2832;bar([Math.cos(p)*.23,.68+Math.sin(p)*.23,2.9],[Math.cos(q)*.23,.68+Math.sin(q)*.23,2.9],.035,SCC.org);}cir(0,-.5,.14,3);}
  else if(k==='slide'){const C1=[SCC.red,SCC.yel,SCC.blue,SCC.grn],c=C1[s.i%4],c2=C1[(s.i+1)%4],c3=C1[(s.i+2)%4];for(const u of [-1.9,-.5])for(const v of [-.7,.7])bx(u,v,0,.12,3.1,.12,c);bx(-1.2,0,1.35,1.6,.12,1.6,SCC.steel);
    {const q=P(-1.2,0);for(const g of [0,1,2,3]){const b=a+g*Math.PI/2,F=[Math.sin(b),Math.cos(b)],R=[F[1],-F[0]],l=Math.hypot(1,.75);st.p.push(q[0]+F[0]-R[0],Y+3.1,q[1]+F[1]-R[1],q[0]+F[0]+R[0],Y+3.1,q[1]+F[1]+R[1],q[0],Y+3.85,q[1]);for(let i=0;i<3;i++){st.n.push(F[0]*.6,.8,F[1]*.6);st.c.push(c2.r,c2.g,c2.b);st.u.push(0,0);}}}
    // 미끄럼판 · 옆 날개 · 사다리
    {const L=Math.hypot(2.9,1.25),A=P(-.4,.35),d=[r[0]*2.9/L,-1.25/L,r[1]*2.9/L];st.face(A[0],Y+1.45,A[1],d[0],d[1],d[2],-f[0],0,-f[1],L,.7,c3);st.face(A[0]-f[0]*.7,Y+1.44,A[1]-f[1]*.7,d[0],d[1],d[2],f[0],0,f[1],L,.7,c3);for(const v of [.35,-.35])bar([-.4,v,1.6],[2.5,v,.35],.1,c);}
    for(let i=0;i<5;i++)bar([-2.05-.12*(4-i),-.35,.25+i*.27],[-2.05-.12*(4-i),.35,.25+i*.27],.06,SCC.steel);bar([-2.6,-.38,0],[-1.95,-.38,1.5],.07,c);bar([-2.6,.38,0],[-1.95,.38,1.5],.07,c);bx(-1.2,.74,1.5,1.4,.6,.06,c2);bx(-1.2,-.74,1.5,1.4,.6,.06,c2);rec(-1.2,0,1.7,1.7,2.4);rec(1.05,0,2.9,.8,.7);}
  else if(k==='jungle'){const n=3,q=.72,c=[SCC.red,SCC.yel,SCC.blue,SCC.grn];for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const u=(i-n/2)*q,v=(j-n/2)*q;bar([u,v,0],[u,v,n*q],.05,c[(i+j)%4]);for(let h=1;h<=n;h++){if(i<n)bar([u,v,h*q],[u+q,v,h*q],.045,c[h%4]);if(j<n)bar([u,v,h*q],[u,v+q,h*q],.045,c[(h+1)%4]);}}rec(0,0,n*q,n*q,2.2);}
  else if(k==='bars'){for(const [u,h] of [[-2.7,1.5],[-.9,1.5],[-.9,1.9],[.9,1.9],[.9,2.3],[2.7,2.3]]){bx(u,0,0,.1,h,.1,SCC.blue);cir(u,0,.08,1.6);}for(const [u,h] of [[-1.8,1.5],[0,1.9],[1.8,2.3]])bx(u,0,h-.04,1.8,.05,.05,SCC.pole);bx(0,0,0,6,.02,1.6,SCC.yel);}
  else if(k==='seesaw'){for(const v of [-.8,.8]){bx(0,v,0,.2,.55,.2,SCC.dark);bar([-1.6,v,.3],[1.6,v,.85],.2,v>0?SCC.red:SCC.blue);bx(-1.3,v,.45,.05,.3,.4,SCC.steel);bx(1.3,v,.95,.05,.3,.4,SCC.steel);rec(0,v,3.2,.3,.6);}}
  else if(k==='para'){for(const v of [-.32,.32]){bar([-1.6,v,1.35],[1.6,v,1.35],.06,SCC.wood);for(const u of [-1.3,1.3]){bx(u,v,0,.09,1.35,.09,SCC.blue);cir(u,v,.07,1.4);}}}
  else if(k==='bike'){for(const u of [-2.9,0,2.9])for(const v of [-.9,.9])bx(u,v,0,.08,2.1,.08,SCC.steel);bx(0,0,2.1,6.3,.08,2.3,SCC.blue);for(let i=0;i<9;i++){const u=-2.4+i*.6;bar([u,-.5,.0],[u,-.5,.62],.04,SCC.pole);bar([u,-.5,.62],[u,.2,.62],.04,SCC.pole);if(hash2(i,Math.round(x),617)<.55){const c=[SCC.red,SCC.blue,SCC.dark,SCC.yel,SCC.white][i%5];for(const v of [-.35,.7])for(let q=0;q<8;q++){const p=q/8*6.2832,e=(q+1)/8*6.2832;bar([u+.14,v+Math.cos(p)*.3,.32+Math.sin(p)*.3],[u+.14,v+Math.cos(e)*.3,.32+Math.sin(e)*.3],.035,SCC.dark);}bar([u+.14,-.35,.32],[u+.14,.12,.7],.045,c);bar([u+.14,.12,.7],[u+.14,.7,.32],.045,c);bar([u+.14,-.2,.75],[u+.14,.12,.7],.045,c);bx(u+.14,-.22,.76,.12,.06,.24,SCC.dark);bx(u+.14,.55,.86,.44,.04,.04,SCC.steel);bar([u+.14,.7,.32],[u+.14,.55,.88],.04,c);}}rec(0,.1,5.8,1.5,1);}
  else if(k==='bench'){bx(0,0,.4,1.7,.07,.42,SCC.wood);bx(0,-.22,.62,1.7,.3,.05,SCC.wood);for(const u of [-.7,.7])bx(u,0,0,.08,.4,.4,SCC.dark);rec(0,0,1.7,.5,.5);}
  else if(k==='bed'){bx(0,0,0,4.2,.28,.95,SCC.brick,SCC.soil);for(let i=0;i<15;i++){const u=-1.95+i*.28,v=(hash2(i,Math.round(x*2),618)-.5)*.55,h=.16+.16*hash2(i,Math.round(z*2),619),c=i%3===0?SCC.bush:SCC.flw[Math.floor(hash2(i,Math.round(x+z),620)*5)];bx(u,v,.28,.24,h,.24,c);}rec(0,0,4.2,.95,.4);}}
function schGenBlock(B){const s=schSites().find(q=>q.B&&q.B[0]===B.i&&q.B[1]===B.j);if(!s)return;const Q={X0:B.x0-2,X1:B.x1+2,Z0:B.z0-2,Z1:B.z1+2};schSiteGen(s,Q,!!(CUR&&CUR.lod));}
function realArea(x,z){if(!REAL.ready||!REAL.dg)return '실제 지도 · 관악·동작·서초';const M=REAL.meta;
  for(const L of M.landmarks){if(Math.hypot(x-L.x,z-L.z)<45)return L.name;}
  for(const [nm,sx,sz] of REAL.st)if(Math.hypot(x-sx,z-sz)<120)return nm;
  const gx=Math.floor((x-REAL_IN[0])/20),gz=Math.floor((z-REAL_IN[1])/20);if(gx>=0&&gx<REAL.dgw&&gz>=0){const k=REAL.dg[gz*REAL.dgw+gx];if(k)return REAL.dongs[k];}
  return M.title;}
const SGN_FAC={"45031":[[7,2,[[1,76,1]]],[21,1,[[1,76,4]]],[8,2,[[10,85,10],[223,298,4]]],[18,1,[[78,153,19],[153,228,4]]],[16,2,[[6,135,-4]]],[2,3,[[32,107,1]]],[6,2,[[1,76,19]]],[8,0,[[177,252,8],[252,327,4],[327,402,1]]],[11,2,[[55,130,4]]],[5,2,[[295,370,10],[370,445,3]]],[6,0,[[55,130,10]]],[19,24,[[1,76,6]]],[12,0,[[11,86,1]]]],"37029":[[2,2,[[60,130,4]]],[59,1,[[14,63,5]]],[56,0,[[1,76,4],[108,183,1]]],[20,1,[[28,103,4]]],[54,2,[[29,104,1]]],[34,0,[[61,123,4]]],[31,1,[[49,124,4]]],[8,0,[[17,81,5],[81,145,1],[145,209,4]]],[73,0,[[1,54,5]]],[22,4,[[20,95,4]]],[10,0,[[35,110,4]]],[39,3,[[31,63,1],[63,96,4],[96,128,4],[128,161,4]]],[68,1,[[23,98,4]]],[36,2,[[88,163,5]]],[59,3,[[2,40,4]]],[71,0,[[8,68,5]]],[74,2,[[103,178,4]]],[49,1,[[49,124,4],[124,199,1]]],[72,1,[[47,95,1]]],[5,3,[[1,42,16],[79,119,0],[119,159,1],[159,199,5]]],[6,0,[[1,76,1],[77,152,5]]],[7,2,[[1,33,5],[59,91,5]]],[1,0,[[69,139,4]]],[67,1,[[12,87,4]]],[30,2,[[1,76,5],[76,152,5]]],[19,2,[[16,91,16]]],[76,4,[[1,76,1],[76,152,4]]],[37,1,[[21,78,4]]],[76,3,[[159,234,9]]],[46,1,[[65,131,17]]],[29,2,[[1,73,4]]],[37,3,[[1,76,4],[76,152,5]]],[64,0,[[7,82,4]]],[66,2,[[9,84,5]]],[48,1,[[82,157,10]]],[53,0,[[29,104,16]]],[57,3,[[44,107,4]]],[58,3,[[57,132,4]]],[66,4,[[56,131,17]]],[35,3,[[1,76,5]]],[17,3,[[1,76,4]]],[24,1,[[19,94,5]]],[43,2,[[1,76,5]]],[44,2,[[1,34,2]]],[51,0,[[38,113,4]]],[52,0,[[4,127,-4]]],[18,3,[[34,163,-2]]],[63,0,[[13,88,11]]],[38,3,[[50,125,4]]],[32,2,[[15,90,4],[90,165,4]]],[62,1,[[1,76,1]]]],"41033":[[2,2,[[4,67,4],[67,131,4],[148,211,4]]],[9,9,[[1291,1366,16]]],[4,2,[[7,82,4]]],[23,0,[[1,76,4]]],[0,1,[[1,76,4],[76,152,4],[152,226,4]]],[13,0,[[33,108,4]]],[6,0,[[1,76,4],[174,303,-2],[493,568,4]]],[3,3,[[2,131,-2],[133,208,1],[233,308,3]]],[21,0,[[45,120,4]]],[9,0,[[134,209,4]]]],"35032":[[20,4,[[93,168,4]]],[10,0,[[2,77,4]]],[52,2,[[53,128,10]]]],"36029":[[29,3,[[1,55,4]]],[12,1,[[19,94,1]]],[26,2,[[2,131,-2]]],[8,2,[[1,32,4],[32,62,4],[62,92,4],[92,122,4]]],[1,3,[[46,121,4]]],[56,3,[[1,33,4],[62,93,4]]],[58,3,[[38,113,10]]],[0,3,[[1,76,4]]],[24,3,[[32,107,4]]],[23,0,[[21,96,4]]],[11,0,[[4,79,4]]],[4,2,[[7,37,4]]],[36,6,[[45,120,4]]],[28,2,[[1,76,16]]],[20,1,[[56,131,10]]],[27,2,[[11,86,0]]],[25,3,[[1,76,1]]],[12,2,[[1,76,10]]]],"44036":[[22,2,[[1,32,4]]],[17,2,[[54,129,9]]],[5,0,[[1,76,1],[110,185,4]]],[13,1,[[40,115,9],[115,190,1]]],[33,0,[[40,82,4],[82,124,4]]],[5,2,[[1,76,4],[82,211,-3]]],[18,0,[[57,132,16]]],[0,3,[[11,86,4],[86,161,4],[161,236,5]]],[17,0,[[77,152,4]]],[29,2,[[48,123,1]]],[7,0,[[1,76,4]]],[21,2,[[30,105,4],[115,244,-3]]],[12,1,[[116,191,16]]],[18,4,[[1,76,6]]],[20,2,[[30,105,4]]],[19,4,[[169,244,4]]],[22,1,[[13,88,4]]],[25,2,[[1,76,5]]],[31,1,[[1,76,4]]],[25,1,[[74,149,4]]],[23,1,[[24,99,4]]],[26,7,[[106,181,2]]]],"18039":[[52,2,[[1,39,5],[74,111,4]]],[1,2,[[1,76,1],[143,218,4],[220,295,4]]],[20,2,[[11,41,4],[41,71,4]]],[19,2,[[12,87,4]]],[13,0,[[34,70,4]]],[79,1,[[29,60,4],[60,91,5],[91,122,4]]],[56,1,[[139,214,4],[214,289,4]]],[56,3,[[2,131,-2],[133,208,4]]],[80,2,[[31,99,10]]],[45,2,[[4,34,4]]],[58,4,[[1,67,4]]],[73,3,[[65,131,4]]],[66,2,[[1,76,4],[156,231,4],[231,306,4]]],[38,3,[[1,69,4],[113,180,5]]],[81,3,[[2,129,-4]]],[0,2,[[1,69,4],[110,178,1],[202,270,10]]],[8,2,[[1,76,4]]],[82,3,[[17,92,4]]],[69,3,[[1,65,4]]],[57,1,[[140,215,4],[215,290,16],[290,365,4]]],[46,1,[[1,76,5]]],[84,3,[[1,76,4]]],[51,2,[[1,76,4]]],[54,3,[[106,181,4],[181,256,4],[256,331,19]]],[1,1,[[16,91,4]]],[57,3,[[1,76,4],[207,282,4]]],[71,3,[[42,117,4]]],[65,2,[[30,105,5]]],[44,2,[[12,87,4]]],[21,2,[[22,97,4]]],[61,1,[[34,70,4]]],[60,2,[[49,124,4]]]],"35033":[[21,3,[[2,32,1]]],[13,3,[[7,82,4]]],[23,2,[[8,83,1]]],[90,3,[[6,81,16]]],[10,2,[[24,99,5]]],[17,3,[[1,76,4]]],[22,2,[[1,43,4],[57,99,4]]],[25,0,[[29,72,16]]],[6,3,[[8,83,4]]]],"44030":[[32,1,[[15,79,4]]],[18,0,[[6,81,4]]],[12,6,[[1,76,4]]],[13,2,[[29,104,1]]],[20,3,[[49,99,16]]],[6,5,[[1,76,5]]]],"37030":[[44,1,[[34,109,4]]],[8,3,[[1,40,10],[44,83,4],[115,154,4]]],[36,2,[[15,90,4],[90,165,4]]],[4,0,[[36,111,16]]],[10,2,[[1,76,4]]],[13,5,[[24,99,5]]],[3,2,[[31,63,16],[63,95,4]]],[54,2,[[25,100,18]]],[25,3,[[63,128,4]]],[51,2,[[1,76,10]]],[35,2,[[1,76,1]]],[9,3,[[1,54,9],[54,106,9]]],[59,8,[[57,132,2]]],[52,3,[[69,144,1],[144,219,9]]],[1,4,[[54,109,4],[109,164,0]]],[31,0,[[67,142,9],[155,230,10],[230,305,9]]],[26,0,[[12,87,4]]],[54,1,[[56,185,-1]]],[13,2,[[96,171,5]]],[16,1,[[24,99,16]]],[0,2,[[4,79,9]]],[56,1,[[3,78,4],[78,153,5]]],[53,3,[[4,79,17]]],[52,2,[[16,91,5]]],[28,3,[[1,76,10]]],[31,5,[[60,135,1],[135,210,16]]],[26,1,[[1,76,16]]],[1,5,[[1,37,4]]],[2,2,[[1,58,5]]],[6,0,[[1,56,17]]],[7,0,[[4,112,-4]]],[37,4,[[1,76,10]]]],"30040":[[49,3,[[1,58,4]]],[9,6,[[46,94,1],[94,142,4],[142,190,7],[190,237,4],[237,285,4],[285,333,4],[333,381,10],[381,428,16],[428,476,4],[476,524,4],[524,572,16],[572,619,4],[619,667,4],[667,715,4],[715,763,4],[763,810,4]]],[43,0,[[1,76,1]]],[49,2,[[34,109,4]]],[48,1,[[1,32,5]]],[20,3,[[4,121,-2]]],[18,2,[[1,57,4]]],[11,3,[[58,118,4]]],[41,0,[[14,74,1]]],[9,5,[[1,32,4]]],[12,2,[[1,76,4]]],[24,2,[[1,62,4]]],[46,2,[[1,63,4]]],[19,3,[[1,76,16]]],[37,3,[[31,106,4]]],[35,3,[[15,90,1]]],[42,2,[[45,120,4]]],[50,3,[[4,107,-3]]],[51,3,[[37,112,2]]],[31,0,[[1,76,0]]],[66,0,[[1,76,5]]],[16,3,[[35,110,4]]]],"41034":[[18,2,[[72,147,4]]],[0,3,[[67,136,4]]],[20,3,[[1,76,4],[76,152,16]]],[74,3,[[38,113,4]]],[23,0,[[113,242,-2]]],[1,2,[[117,192,4],[192,267,4],[267,342,4]]],[62,2,[[50,110,1]]],[3,2,[[1,32,5],[53,182,-1]]],[27,2,[[34,109,4]]],[57,1,[[1,76,1]]],[52,3,[[5,80,16]]],[20,1,[[57,116,2],[116,175,5],[175,234,5],[234,293,4]]],[39,1,[[41,116,1]]],[42,1,[[43,118,4]]],[62,3,[[11,86,1]]],[22,3,[[16,91,16]]],[16,0,[[1,55,4]]],[24,1,[[1,76,4]]],[36,1,[[1,76,4]]],[61,1,[[39,114,1]]],[46,2,[[16,91,1]]],[63,2,[[54,110,4]]],[54,1,[[35,110,10]]],[31,3,[[40,115,4]]]],"44038":[[8,1,[[55,130,4]]],[0,2,[[1,76,1]]],[9,2,[[1,76,2],[96,171,1]]],[6,2,[[130,205,10]]],[6,3,[[199,328,-2]]],[2,4,[[4,106,-2]]]],"43039":[[1,5,[[2,119,-2]]],[0,2,[[19,94,4]]]],"29036":[[17,1,[[48,98,4],[98,147,4],[147,197,4],[197,246,4]]],[18,2,[[34,70,4],[70,106,9],[106,142,4],[142,178,4],[178,213,9],[213,249,4]]],[19,1,[[137,212,4]]],[55,1,[[1,32,4],[32,62,4],[86,116,4]]],[56,4,[[21,96,4]]],[34,2,[[1,32,4],[40,70,5]]],[42,0,[[1,76,1]]],[72,3,[[10,85,5]]],[68,1,[[4,115,-2]]],[43,1,[[54,129,1]]],[20,2,[[40,82,4]]],[66,3,[[29,71,5],[82,124,4]]],[63,0,[[9,62,2]]],[21,3,[[1,76,4],[76,152,4]]],[104,3,[[1,76,4]]],[88,1,[[32,107,9]]]],"20040":[[104,3,[[70,145,5]]],[95,2,[[28,58,4]]],[100,3,[[1,43,4],[67,109,4],[109,151,4]]],[71,2,[[9,84,4]]],[87,4,[[41,116,1]]],[57,1,[[6,40,4],[54,88,4]]],[108,4,[[1,76,5],[76,152,5]]],[49,3,[[27,57,4]]],[101,1,[[2,122,-2]]],[24,2,[[48,97,1]]],[86,3,[[1,70,4]]],[52,3,[[23,62,5]]],[102,3,[[1,76,5]]],[92,6,[[1,76,4]]],[75,2,[[7,82,4],[103,178,4]]],[50,3,[[27,102,4]]],[98,1,[[36,111,4]]],[11,1,[[1,76,1]]],[35,3,[[1,76,4]]],[23,3,[[27,82,1]]],[89,1,[[1,76,3]]],[88,1,[[1,76,4]]],[94,1,[[47,100,4]]],[81,4,[[1,76,1]]],[117,3,[[1,76,5],[76,152,1]]],[105,1,[[1,76,4],[88,163,4]]],[73,2,[[15,90,4]]],[66,3,[[17,92,4]]],[67,2,[[4,114,-2]]],[62,2,[[83,158,4]]],[30,3,[[1,76,4]]],[90,0,[[29,104,4]]],[46,1,[[20,95,5]]]],"43031":[[18,5,[[16,91,9],[91,166,4]]],[13,3,[[1,55,4]]],[35,2,[[29,104,4]]],[22,0,[[18,48,4]]],[41,3,[[1,76,4]]],[10,1,[[1,76,16],[76,152,4]]],[44,0,[[1,76,4]]],[42,0,[[34,109,4]]],[36,3,[[38,77,4],[77,116,4]]],[27,2,[[1,76,4]]],[18,10,[[1,76,1]]],[21,2,[[140,215,7]]],[20,1,[[2,131,-2]]],[23,0,[[2,77,4],[77,152,4]]],[12,0,[[34,109,4]]],[25,3,[[78,153,4]]]],"31036":[[43,2,[[47,122,4]]],[41,0,[[1,76,1]]],[14,1,[[82,157,18],[183,258,4],[258,333,9],[341,416,10],[416,491,10]]],[21,0,[[183,312,-3],[314,389,4],[389,464,5]]],[33,1,[[24,99,1]]],[17,0,[[1,62,1]]],[15,2,[[54,110,9],[110,166,4]]],[19,7,[[1,76,4]]],[19,6,[[178,253,4]]],[50,4,[[1,76,1]]],[52,0,[[2,120,-1]]],[39,3,[[24,99,1]]],[20,3,[[1,76,1]]],[27,0,[[32,107,1]]],[38,0,[[1,76,1]]],[21,9,[[13,88,4]]]],"10036":[[62,3,[[44,119,4]]],[59,3,[[50,125,4]]],[11,0,[[1,76,1]]],[77,0,[[4,101,-1]]],[19,3,[[41,116,3]]]],"42033":[[42,1,[[1,51,4]]],[6,2,[[11,41,4]]],[28,0,[[2,100,-2]]],[60,0,[[1,46,5],[79,124,4]]],[24,2,[[75,150,4]]],[69,0,[[1,76,4]]],[49,1,[[56,113,4]]],[77,1,[[49,124,5]]],[2,1,[[117,192,4],[292,367,1]]],[76,0,[[4,125,-2]]],[2,3,[[122,197,1]]],[88,1,[[1,68,4]]],[45,1,[[1,54,5]]],[76,3,[[51,126,7]]],[18,2,[[43,111,4]]],[1,1,[[2,32,4]]],[79,1,[[19,94,5]]],[2,0,[[44,119,4],[136,211,10],[211,286,18]]],[3,2,[[33,108,4]]],[43,3,[[33,108,9]]],[68,0,[[1,76,1]]],[69,1,[[1,76,1]]],[68,3,[[1,76,1]]],[67,3,[[50,125,4]]],[43,2,[[51,104,9]]],[90,0,[[44,119,4]]],[95,2,[[13,67,4]]],[85,0,[[1,76,4]]],[61,1,[[36,111,4]]],[48,1,[[41,96,4]]],[55,0,[[19,78,5]]],[27,1,[[8,83,4]]],[70,3,[[1,76,4]]],[22,3,[[1,76,4]]],[91,3,[[1,76,4]]],[42,2,[[23,98,4]]],[0,1,[[38,113,1]]]],"44032":[[52,1,[[1,76,4]]],[32,2,[[14,89,4]]],[19,1,[[18,147,-2]]],[51,2,[[1,63,4]]],[63,0,[[1,76,4]]],[60,2,[[1,76,4]]],[4,0,[[11,86,4]]],[14,0,[[34,109,10]]],[56,2,[[64,130,4]]],[65,0,[[40,115,4]]],[2,3,[[145,220,4],[220,295,1],[295,370,16],[370,445,4]]],[12,3,[[109,184,16]]],[20,3,[[5,80,1]]],[57,0,[[46,121,4]]],[24,3,[[1,35,4],[35,69,3]]],[66,0,[[53,107,4]]],[3,2,[[33,108,4]]],[2,1,[[24,99,2],[115,244,-4],[258,329,4],[329,401,5],[401,472,4],[472,543,4],[543,614,4]]],[58,1,[[12,53,4],[82,124,1]]],[38,3,[[1,76,4]]],[55,2,[[1,68,4]]],[42,0,[[1,76,0]]],[17,0,[[78,153,1]]],[0,2,[[25,100,1]]],[44,3,[[1,76,4]]],[60,0,[[50,125,4]]],[51,3,[[38,113,1]]],[56,1,[[48,123,4]]],[2,0,[[164,239,4]]],[4,3,[[24,99,0]]],[7,2,[[1,76,1]]],[26,3,[[13,64,4]]],[25,2,[[49,100,4]]],[13,1,[[112,187,4],[187,262,4],[267,342,4]]],[21,3,[[3,78,1]]],[12,0,[[24,99,1]]],[15,2,[[16,91,10]]],[15,4,[[20,95,10]]],[17,3,[[40,115,4]]],[25,1,[[32,66,4]]]],"17039":[[46,2,[[25,55,1],[55,85,9]]],[46,4,[[2,131,-1],[133,196,5],[257,320,4]]],[42,0,[[1,76,4],[85,214,-2]]],[44,2,[[189,264,9]]],[13,1,[[1,76,4]]],[26,1,[[227,302,4]]],[34,2,[[1,76,4]]],[13,0,[[1,76,4],[194,269,4]]],[24,3,[[348,423,1]]],[0,0,[[14,89,4]]],[45,1,[[1,76,1]]],[36,3,[[128,203,4]]],[21,2,[[134,209,1]]],[10,1,[[1,76,6]]],[22,1,[[92,167,16],[167,242,10]]]],"43038":[[16,2,[[67,135,4]]],[20,3,[[8,83,4]]],[27,2,[[1,76,7],[78,153,4]]],[35,3,[[40,115,1],[115,190,1]]],[12,0,[[11,86,4]]],[30,2,[[33,162,-2],[176,251,5]]],[31,3,[[77,152,4]]],[4,0,[[1,76,1]]],[12,2,[[44,91,1]]],[18,0,[[1,76,4]]],[3,3,[[77,152,1],[152,227,4]]],[10,6,[[1,63,4]]],[8,0,[[1,76,4]]],[2,12,[[75,150,10]]],[2,11,[[63,138,1]]],[15,2,[[50,125,10]]]],"45032":[[71,3,[[9,63,19]]],[20,1,[[5,80,16]]],[23,3,[[41,116,4]]],[40,2,[[84,159,4]]],[1,1,[[6,39,4],[66,99,4]]],[28,1,[[1,68,1],[68,135,4]]],[31,1,[[24,99,1]]],[33,3,[[1,76,4]]],[69,0,[[1,55,5]]],[0,1,[[73,148,1]]],[33,2,[[10,85,4]]],[29,0,[[4,116,-3]]],[0,2,[[53,128,1]]],[50,2,[[1,76,0]]],[25,0,[[2,129,-2]]],[11,1,[[1,76,4]]],[6,1,[[21,96,10]]],[25,7,[[179,254,1]]],[42,3,[[108,183,4]]],[38,0,[[22,97,1]]]],"30036":[[36,2,[[1,76,1]]],[9,2,[[1,76,10]]],[1,0,[[2,131,-2],[133,194,1]]],[22,1,[[1,76,9]]],[6,3,[[31,106,4],[106,181,6],[183,312,-2]]],[3,6,[[57,115,4],[115,173,9],[173,232,4],[232,290,17]]],[27,3,[[41,95,4]]],[14,3,[[24,99,4]]],[6,2,[[82,157,6]]],[14,0,[[2,39,4],[72,109,4]]],[23,0,[[1,54,4]]],[10,3,[[9,84,1]]],[29,1,[[1,76,4]]],[30,3,[[23,98,4]]],[34,4,[[16,91,4]]],[38,1,[[17,92,5]]],[37,3,[[1,60,4]]],[37,1,[[1,76,5]]],[3,7,[[61,136,4],[136,211,16]]],[32,2,[[1,76,4]]]],"42038":[[48,1,[[28,103,1]]],[54,1,[[4,113,-2]]],[56,1,[[1,57,1]]],[0,0,[[1,76,16]]],[31,2,[[24,99,1]]],[44,1,[[1,76,10]]],[6,1,[[1,76,10]]],[7,0,[[28,103,10]]],[11,0,[[26,101,10]]],[8,0,[[30,105,10]]],[30,3,[[4,108,-1]]],[12,1,[[26,97,1]]],[49,2,[[1,76,4]]],[23,4,[[69,144,5]]],[5,3,[[6,81,2]]],[47,0,[[1,76,1]]],[29,3,[[1,76,4]]],[24,3,[[27,102,10]]],[23,2,[[4,79,10]]]],"35031":[[1,1,[[48,123,4]]],[0,2,[[22,97,9],[97,172,4],[172,247,4]]]],"44031":[[19,2,[[1,76,5],[84,159,16]]],[9,0,[[7,82,4]]],[44,1,[[1,60,4]]],[8,2,[[58,133,1]]],[4,3,[[55,130,4]]],[33,7,[[1,45,4],[45,88,17],[89,132,4],[132,175,4]]],[26,3,[[6,81,1],[81,156,10]]],[43,4,[[2,104,-4]]],[15,0,[[7,82,4]]],[30,1,[[4,67,1]]],[34,2,[[4,110,-3]]],[21,1,[[9,84,4],[84,159,4]]],[18,2,[[1,32,4],[34,64,9]]],[3,0,[[67,142,1]]],[29,2,[[78,153,4],[153,228,10]]],[27,2,[[145,220,4]]],[0,1,[[1,76,4]]],[30,3,[[1,76,5]]],[29,1,[[15,90,7],[90,165,7]]],[31,1,[[57,132,4]]],[32,2,[[97,172,16]]],[24,0,[[26,101,2],[101,176,4]]],[25,2,[[36,111,4],[111,186,4]]],[1,2,[[74,149,4]]],[8,1,[[1,73,4]]],[4,0,[[55,130,4]]],[51,1,[[48,123,1]]],[21,2,[[50,125,1]]],[14,0,[[18,68,1]]],[10,2,[[1,76,4]]],[17,1,[[18,78,4]]],[50,0,[[11,86,4]]],[27,1,[[268,343,1]]]],"43034":[[86,1,[[1,76,4]]],[11,2,[[2,131,-2]]],[86,2,[[24,99,4]]],[39,3,[[1,69,4]]],[42,1,[[76,151,4]]],[117,0,[[1,76,4]]],[24,1,[[12,79,4]]],[85,2,[[29,104,4]]],[78,3,[[54,110,4]]],[44,3,[[41,116,4]]],[13,2,[[1,76,1]]],[70,0,[[37,112,4]]],[17,1,[[44,95,1]]],[50,3,[[6,81,4]]],[63,1,[[42,117,4]]],[49,3,[[58,133,4]]],[15,0,[[17,71,5]]],[93,2,[[22,97,5]]],[21,0,[[1,76,9]]],[23,3,[[17,92,4]]],[42,0,[[18,48,2],[48,78,4]]],[40,1,[[75,150,4]]],[37,3,[[1,49,4]]],[43,3,[[1,76,5]]],[82,1,[[4,115,-2]]],[16,0,[[3,37,4]]],[49,0,[[1,76,1]]],[55,4,[[1,76,4]]],[80,3,[[1,76,4]]],[50,1,[[9,84,4]]]],"39036":[[12,7,[[1,76,4]]],[7,3,[[1,76,4]]],[12,1,[[45,120,10]]],[16,0,[[1,60,10]]],[11,2,[[40,83,4]]]],"44037":[[2,3,[[10,139,-2]]],[4,1,[[77,152,1],[152,227,4]]],[5,3,[[29,104,0]]],[3,2,[[58,133,4]]]],"35034":[[57,3,[[43,118,4]]],[97,0,[[1,38,4],[71,107,4]]],[52,3,[[2,112,-2]]],[98,0,[[2,122,-2]]],[83,1,[[46,121,16]]],[11,3,[[5,55,1]]],[59,2,[[16,91,4]]],[77,0,[[1,42,16],[44,84,16]]],[103,0,[[22,97,1]]],[72,0,[[1,76,1]]],[75,0,[[1,76,4]]],[97,3,[[44,119,16]]],[111,0,[[43,118,4]]],[8,1,[[1,76,1]]],[8,2,[[35,110,10]]],[71,1,[[59,119,4]]],[55,2,[[38,113,1]]],[56,0,[[11,86,9]]],[51,4,[[1,76,4]]],[100,3,[[43,118,6]]],[89,1,[[57,132,17]]],[35,3,[[1,76,4]]],[24,3,[[8,83,4]]],[69,0,[[37,112,4]]]],"43033":[[39,1,[[1,32,4]]],[76,3,[[1,76,2]]],[46,0,[[19,49,4]]],[83,1,[[51,126,4]]],[53,1,[[109,184,1]]],[38,2,[[52,106,2]]],[25,1,[[58,133,4]]],[49,3,[[1,66,4]]],[53,2,[[1,52,4]]],[71,1,[[1,76,4]]],[34,2,[[58,133,5]]],[16,0,[[1,52,4]]],[67,1,[[1,76,5]]],[79,2,[[1,76,4]]],[7,0,[[9,84,8]]],[74,1,[[1,47,4],[47,92,5]]],[4,1,[[29,104,4]]],[19,3,[[8,83,4]]],[7,1,[[53,128,4]]],[37,0,[[49,99,4]]],[55,2,[[34,109,4]]],[69,2,[[2,130,-3]]],[18,0,[[11,44,4]]],[43,0,[[25,76,4]]],[20,0,[[41,83,4]]],[79,1,[[2,106,-3]]],[70,1,[[29,95,5]]],[12,0,[[92,167,4]]],[59,3,[[60,121,4]]],[50,5,[[65,140,1]]],[73,0,[[1,76,2]]],[44,2,[[25,100,4]]],[75,2,[[50,125,5]]],[41,3,[[1,76,4]]],[45,2,[[1,76,4]]],[4,3,[[1,76,4]]],[62,1,[[1,76,4]]],[56,3,[[1,76,1]]],[52,1,[[50,125,5]]],[51,2,[[1,76,4]]],[77,0,[[51,126,4]]],[82,3,[[1,76,4]]]],"36036":[[12,1,[[8,83,1]]],[74,2,[[2,121,-2]]],[88,3,[[1,76,4]]],[23,3,[[8,83,1]]],[105,0,[[4,116,-2]]],[102,0,[[35,110,9]]],[101,0,[[40,115,17]]],[27,2,[[1,76,5]]],[115,1,[[42,117,4]]],[103,1,[[1,38,10],[71,107,10]]],[110,3,[[1,76,1]]],[95,1,[[1,76,10]]],[46,3,[[1,76,5]]],[91,1,[[31,106,4]]]],"31039":[[42,0,[[23,98,1]]],[40,2,[[34,70,1]]],[8,2,[[57,116,1]]],[59,0,[[1,76,4]]],[27,1,[[1,32,18],[32,62,16]]],[129,2,[[10,85,4]]],[17,0,[[33,108,4]]],[42,3,[[7,82,10]]],[114,2,[[16,91,4]]],[127,0,[[23,98,1]]],[53,3,[[3,78,10]]],[134,3,[[2,99,-1]]],[31,1,[[27,57,5]]],[129,1,[[39,114,1]]],[71,3,[[1,76,4]]],[26,3,[[7,82,1]]],[35,0,[[35,110,4]]],[43,0,[[48,123,4]]]],"37028":[[8,0,[[49,116,4]]],[1,3,[[58,133,4],[133,208,4]]],[10,3,[[1,32,4]]],[0,2,[[136,211,4]]],[7,2,[[38,92,4]]],[2,6,[[1,76,7]]],[10,7,[[34,100,4]]]],"18029":[[23,2,[[32,82,4]]],[5,1,[[1,76,5]]],[24,2,[[1,76,4]]],[6,3,[[35,110,4]]],[27,1,[[5,80,16]]],[4,4,[[22,97,16]]]],"40039":[[17,0,[[388,463,10]]],[21,3,[[16,91,4]]],[8,3,[[75,150,10]]],[12,3,[[2,117,-1]]]],"42037":[[11,1,[[7,82,10],[82,157,10]]],[31,1,[[27,102,10]]],[7,3,[[38,104,10]]],[26,2,[[1,76,5]]],[14,1,[[90,165,10]]],[3,8,[[63,138,6]]],[25,3,[[24,99,0]]],[4,3,[[38,113,4]]],[24,6,[[129,204,17],[204,279,18]]]],"34033":[[52,3,[[10,76,10]]],[35,2,[[2,128,-2]]],[45,1,[[2,77,4]]],[79,3,[[1,57,4]]],[31,2,[[1,76,5]]],[71,3,[[41,116,4]]],[30,2,[[42,117,4]]],[63,3,[[2,111,-2]]],[30,3,[[1,76,4]]],[5,3,[[41,116,4]]],[54,2,[[1,76,1]]]],"8037":[[12,4,[[237,312,4]]],[0,6,[[23,98,1],[98,173,4],[173,248,4]]],[34,3,[[11,71,4]]],[12,3,[[68,137,10],[137,206,4],[206,275,1],[275,344,9]]],[17,0,[[1,76,4],[83,158,10]]],[46,1,[[39,79,5],[79,120,1]]],[0,1,[[15,45,10]]],[45,1,[[2,126,-2]]],[0,9,[[154,229,4],[231,360,-4]]],[49,0,[[9,39,5],[39,69,3],[69,99,4]]],[17,2,[[42,117,4],[124,199,4]]],[16,3,[[1,32,3],[32,63,5]]],[49,2,[[1,43,4],[81,122,1]]],[30,1,[[57,115,4]]],[2,3,[[80,155,4]]],[39,1,[[44,119,4]]],[48,3,[[1,76,1]]],[30,2,[[41,116,5]]],[36,1,[[2,39,4],[74,111,5]]],[42,1,[[45,120,4]]],[37,3,[[45,120,1]]]],"19040":[[104,0,[[4,112,-2]]],[141,3,[[11,41,4],[41,71,4],[71,101,4]]],[71,3,[[17,69,4]]],[100,0,[[35,98,4]]],[140,3,[[28,58,1],[58,88,4]]],[132,2,[[29,60,4]]],[88,1,[[1,76,1],[76,152,5]]],[157,1,[[20,95,1]]],[88,0,[[4,110,-3]]],[131,1,[[3,33,4],[33,63,1],[63,93,4]]],[77,1,[[11,55,16],[55,98,4]]],[73,1,[[22,97,1]]],[138,3,[[1,45,5]]],[124,3,[[35,72,4]]],[132,3,[[1,76,1]]],[112,4,[[4,79,1]]],[1,3,[[6,36,4]]],[15,2,[[56,131,2]]],[11,0,[[1,76,1]]],[147,4,[[26,78,4]]],[81,0,[[23,53,4]]],[113,3,[[1,76,5]]],[151,3,[[20,95,4]]],[79,1,[[1,75,4]]],[163,2,[[52,105,5]]],[75,3,[[52,127,4]]]],"19031":[[56,3,[[33,108,4]]],[33,3,[[45,120,4]]],[57,3,[[1,76,5]]],[38,2,[[6,55,5]]],[51,1,[[1,76,1]]],[50,3,[[23,98,4]]],[58,2,[[4,105,-4]]],[37,0,[[43,118,4]]],[6,3,[[20,95,16]]],[7,5,[[28,157,-2]]]],"21041":[[67,2,[[14,89,5]]],[70,0,[[98,173,4]]],[71,1,[[129,204,0]]],[58,0,[[36,111,5]]]],"34032":[[10,5,[[46,93,4]]],[0,2,[[85,160,4],[160,235,4]]],[10,3,[[1,76,1]]],[0,1,[[60,135,9],[135,210,18]]],[22,0,[[41,116,4],[126,201,4]]],[4,0,[[2,131,-2]]],[52,1,[[1,76,4]]],[25,4,[[1,48,4]]],[51,1,[[24,99,16]]],[47,3,[[1,76,1]]],[23,1,[[1,76,1]]]],"35036":[[41,0,[[61,124,4]]],[40,0,[[32,107,4]]],[32,1,[[1,76,4]]],[72,0,[[1,76,4]]],[73,0,[[2,127,-1]]],[55,0,[[1,76,4]]],[38,0,[[1,76,5]]],[17,1,[[7,82,4]]],[56,3,[[12,87,1]]]],"19039":[[33,5,[[60,122,4]]],[69,1,[[1,32,1]]],[64,2,[[18,59,1]]],[107,2,[[14,74,4]]],[100,3,[[4,34,4],[34,64,1]]],[32,0,[[1,53,4],[53,105,4]]],[29,4,[[3,78,4]]],[76,3,[[26,101,17]]],[109,3,[[29,104,4]]],[71,2,[[61,190,-3]]],[39,1,[[1,76,4]]],[15,4,[[30,159,-2]]],[38,0,[[1,33,2]]],[1,5,[[18,93,4]]],[111,11,[[30,105,5]]],[115,1,[[1,76,4]]],[99,3,[[1,76,16]]],[108,1,[[25,100,4]]],[115,2,[[1,76,4]]]],"40038":[[54,4,[[46,121,1]]],[2,6,[[1,63,4],[122,183,1]]],[28,3,[[1,76,4]]],[5,3,[[2,131,-3]]],[17,2,[[56,131,4]]],[26,0,[[4,117,-2]]]],"42035":[[53,3,[[1,76,4]]],[57,1,[[1,76,10]]],[62,0,[[6,81,10]]],[60,3,[[29,104,7]]],[18,1,[[31,106,10]]],[33,3,[[1,76,10]]],[7,0,[[318,393,17],[395,524,-2]]],[4,9,[[1,76,5]]]],"28037":[[31,1,[[1,76,4]]],[29,1,[[21,96,16]]],[32,3,[[2,102,-2]]],[73,0,[[35,110,4]]],[58,0,[[4,117,-2]]]],"44035":[[1,0,[[1,76,4],[105,180,1]]],[13,2,[[63,138,1]]],[25,3,[[1,76,1]]],[4,4,[[337,466,-1]]],[33,3,[[1,76,16]]],[5,0,[[15,90,10],[168,243,4],[262,337,4]]],[6,2,[[2,111,-1]]],[12,5,[[1,76,1],[101,176,0]]],[12,2,[[20,95,1]]],[8,3,[[8,83,5]]],[49,3,[[38,113,1]]]],"41032":[[21,3,[[72,147,4]]],[1,3,[[221,296,1],[380,455,16],[455,530,4]]],[31,3,[[28,103,4]]],[26,3,[[2,122,-2]]],[20,4,[[91,166,5]]],[58,0,[[2,109,-2]]],[60,0,[[32,107,9]]],[22,2,[[77,152,18]]],[24,3,[[56,131,4]]],[24,2,[[50,125,1]]],[18,0,[[122,197,4]]],[19,3,[[48,123,4]]],[37,1,[[23,80,1]]],[11,5,[[70,145,4]]],[16,3,[[162,237,5]]]],"43035":[[16,1,[[9,43,4]]],[14,1,[[1,76,4]]],[11,5,[[223,298,19],[396,471,19]]],[19,1,[[47,122,4]]],[6,2,[[3,78,9],[235,364,-1]]],[46,3,[[27,102,4]]],[39,2,[[4,113,-1]]],[28,3,[[2,58,4]]],[21,1,[[94,169,1]]],[36,0,[[1,76,4]]],[2,1,[[19,49,5]]],[38,0,[[1,76,4]]]],"35029":[[12,1,[[4,110,-2]]],[7,4,[[2,77,4]]],[7,5,[[56,131,10]]]],"34035":[[54,3,[[39,104,4]]],[51,2,[[2,127,-4]]],[52,2,[[1,76,3]]],[23,0,[[36,111,17]]],[28,1,[[40,115,4]]],[24,0,[[63,127,4]]],[40,3,[[52,127,5]]],[62,2,[[34,109,4]]],[67,3,[[1,76,4]]],[58,3,[[1,76,4]]]],"17038":[[22,4,[[157,232,2],[232,307,4],[307,382,1],[382,457,4]]],[19,0,[[124,199,7]]],[27,2,[[203,278,1]]],[1,2,[[43,118,4]]],[14,5,[[1,55,4],[55,108,4],[108,161,1]]],[26,0,[[303,378,4]]],[22,3,[[125,200,4]]],[17,3,[[2,131,-3]]],[7,3,[[38,113,9]]],[25,3,[[145,220,16]]],[24,0,[[40,115,4]]],[24,2,[[86,161,4]]],[14,1,[[1,42,10]]],[8,5,[[5,80,4]]],[23,0,[[46,121,1]]],[9,4,[[14,143,-1]]]],"18031":[[54,2,[[16,91,10]]],[87,0,[[8,48,4]]],[54,3,[[1,76,4],[76,152,9]]],[100,0,[[1,76,10]]],[9,2,[[5,80,0]]],[94,2,[[26,101,4]]]],"30039":[[55,1,[[2,125,-2]]],[5,0,[[16,46,4]]],[63,1,[[4,114,-3]]],[64,2,[[34,109,16]]],[1,3,[[1,32,4]]],[8,1,[[16,46,4]]],[56,3,[[53,128,2]]],[3,1,[[99,174,10],[174,249,4]]],[50,1,[[43,118,4]]],[1,4,[[1,76,4],[76,152,0]]],[22,1,[[19,94,4]]],[8,2,[[1,32,4]]],[57,2,[[3,78,5]]],[52,1,[[15,90,10]]],[12,2,[[1,32,4]]],[13,1,[[1,76,5]]],[49,0,[[1,76,4]]]],"41037":[[40,0,[[1,76,1]]],[30,3,[[21,96,4]]],[17,5,[[75,150,4]]],[20,4,[[35,71,17],[71,108,1]]],[42,2,[[1,61,16]]],[29,1,[[9,84,5]]],[18,3,[[91,166,16]]],[44,0,[[2,77,5]]],[18,2,[[320,395,17]]],[17,6,[[138,213,9]]],[41,3,[[30,105,4]]]],"37038":[[36,3,[[1,76,4]]],[9,2,[[13,88,4]]],[23,3,[[1,33,10],[33,64,4],[64,95,5]]],[2,3,[[1,76,4]]],[17,2,[[5,80,1]]],[50,1,[[1,76,16]]],[43,3,[[4,79,4]]],[29,0,[[1,76,4]]],[18,3,[[50,125,4]]]],"9028":[[64,2,[[1,49,16],[49,97,4],[97,145,17]]],[64,10,[[2,131,-2],[322,397,4]]],[24,5,[[120,195,10]]],[84,3,[[31,106,4]]],[72,5,[[2,131,-4]]],[113,0,[[1,76,10]]],[49,1,[[108,183,4]]],[15,2,[[34,109,6]]],[11,0,[[7,82,4]]],[50,9,[[50,125,7]]],[116,0,[[27,102,4]]],[91,4,[[3,78,10]]],[64,0,[[1,76,6]]],[64,12,[[307,382,1]]],[55,3,[[23,98,1]]],[25,0,[[1,76,6]]],[27,0,[[10,85,5]]],[18,3,[[31,106,4]]]],"42039":[[10,3,[[42,108,4]]]],"28041":[[70,6,[[69,140,4],[140,211,16],[211,282,4]]],[34,1,[[47,122,4]]],[76,1,[[30,105,4]]],[73,0,[[73,148,6],[148,223,4],[223,298,4]]],[77,3,[[1,32,4],[48,78,4]]],[64,0,[[14,89,1]]],[64,1,[[1,76,1]]],[81,2,[[159,234,1]]],[71,2,[[32,107,3]]],[74,4,[[4,107,-1]]],[70,3,[[1,76,3]]],[24,3,[[37,112,4]]],[83,0,[[6,81,6]]],[12,3,[[38,113,4]]],[105,1,[[15,90,4]]],[38,2,[[44,92,1]]],[111,3,[[46,121,10]]]],"38029":[[26,2,[[1,76,4]]],[32,2,[[2,119,-2]]],[0,1,[[4,119,-1]]]],"30037":[[16,5,[[1,76,4]]],[23,1,[[53,128,4]]],[27,1,[[2,110,-2]]],[17,2,[[135,210,4]]],[22,2,[[1,76,4]]],[24,3,[[4,116,-2]]],[4,2,[[55,130,4]]]],"23041":[[101,3,[[1,76,1],[78,207,-2]]],[97,4,[[33,108,3]]],[45,0,[[64,134,5],[134,203,1]]],[42,3,[[30,86,4]]],[94,5,[[23,98,3]]],[107,4,[[78,153,1]]],[89,2,[[40,115,10]]],[92,2,[[27,102,4]]],[113,1,[[48,123,16]]]],"16038":[[5,4,[[7,136,-1]]],[17,2,[[115,190,4]]],[32,2,[[150,225,5]]],[31,3,[[72,147,4]]],[20,3,[[110,185,7]]],[1,3,[[36,111,4]]]],"41035":[[64,1,[[1,76,4]]],[57,3,[[1,76,4]]],[56,3,[[1,42,1],[42,83,1]]],[16,2,[[46,93,16]]],[29,5,[[50,125,10],[125,200,1]]],[47,3,[[25,100,4]]],[28,3,[[36,73,4],[73,110,4],[110,148,1]]],[57,1,[[2,123,-4]]],[66,1,[[1,76,4]]],[48,0,[[1,76,9]]]],"43032":[[16,1,[[79,154,1]]],[18,1,[[7,82,1],[82,157,1]]],[43,1,[[40,115,4]]],[33,0,[[43,118,4]]],[35,1,[[1,33,4],[33,64,3],[93,124,4]]],[37,0,[[58,133,4]]],[2,2,[[1,76,1],[96,171,10]]],[25,1,[[69,144,1]]],[15,0,[[35,164,-1]]],[40,2,[[1,76,4]]],[22,1,[[84,159,10]]],[5,0,[[3,78,4]]],[7,1,[[24,99,4]]],[29,2,[[96,171,10]]],[24,2,[[25,100,5]]],[22,0,[[133,208,5],[208,283,2]]],[16,0,[[172,247,4]]],[13,4,[[1,76,4],[76,152,1]]],[4,0,[[45,120,4]]],[3,2,[[124,199,4]]],[20,0,[[2,131,-4]]],[19,6,[[1,76,17]]],[27,0,[[1,76,4]]],[41,2,[[34,109,4]]]],"22041":[[141,1,[[52,127,4],[127,202,4]]],[133,0,[[2,98,-3]]],[134,1,[[25,62,4],[63,101,4]]],[145,2,[[81,156,10]]],[140,0,[[21,61,1]]],[135,0,[[45,120,4]]],[30,1,[[2,116,-2]]],[132,1,[[24,99,4]]],[115,0,[[7,82,3]]],[119,3,[[1,42,4]]],[139,5,[[44,119,4]]],[137,3,[[1,76,4]]],[138,1,[[24,99,4]]]],"30035":[[14,3,[[9,39,1]]],[8,3,[[1,32,4],[32,62,2],[62,92,2],[92,122,16],[135,165,1],[165,195,1],[195,225,16]]],[20,0,[[53,128,9],[128,203,4]]],[21,1,[[1,76,11]]],[69,1,[[3,78,4]]],[51,3,[[59,119,4]]],[13,2,[[19,49,4]]],[47,1,[[51,113,4]]],[12,2,[[8,38,4],[52,82,4]]],[1,4,[[1,76,1]]],[45,0,[[1,76,3]]],[42,3,[[29,87,5]]],[10,1,[[10,40,1]]],[4,1,[[66,133,1]]],[46,0,[[56,113,4]]],[67,0,[[2,112,-2]]],[41,1,[[7,82,4]]],[39,0,[[6,81,4]]],[38,1,[[1,61,6]]],[36,3,[[28,90,10]]],[50,1,[[37,112,5]]],[31,0,[[17,92,10]]],[30,3,[[4,119,-4]]]],"32033":[[35,1,[[1,76,5]]],[46,3,[[2,99,-4]]],[34,2,[[1,76,10]]],[32,5,[[1,76,4],[76,152,4],[211,286,4],[286,361,16]]],[27,3,[[1,76,10]]],[51,3,[[1,76,17]]],[33,2,[[1,76,4]]],[75,0,[[52,105,1]]],[27,2,[[1,76,10]]]],"31040":[[7,3,[[1,76,4]]],[71,3,[[53,113,4]]],[2,1,[[1,76,1]]],[53,0,[[63,127,4]]],[20,3,[[6,81,4]]],[65,2,[[65,131,4]]],[16,1,[[28,58,4]]],[46,3,[[4,120,-2]]],[74,3,[[42,117,5]]],[11,2,[[28,58,4]]],[54,0,[[64,130,4]]],[67,3,[[1,76,4]]],[32,3,[[1,76,4]]],[49,1,[[1,76,4]]],[15,1,[[1,35,4]]],[6,1,[[4,110,-2]]],[6,0,[[26,101,10]]],[74,0,[[49,124,4]]],[73,3,[[1,62,4]]],[69,3,[[1,42,5],[79,119,4]]],[30,2,[[1,76,4]]],[9,3,[[7,82,1]]],[56,1,[[1,76,4]]]],"15038":[[24,1,[[5,80,4]]],[17,3,[[101,176,4]]],[11,1,[[1,76,1]]],[22,1,[[1,76,4]]],[75,1,[[1,76,10]]],[2,2,[[101,176,7]]],[42,3,[[69,144,4]]],[3,3,[[14,77,3]]],[22,0,[[7,82,4]]],[82,1,[[30,105,4]]],[14,3,[[26,101,4]]],[4,0,[[1,76,4],[76,152,4]]],[5,0,[[1,76,4],[84,159,4]]],[12,1,[[29,104,5]]],[41,2,[[1,76,4]]],[72,1,[[47,122,4]]],[21,0,[[1,76,4]]],[70,1,[[1,76,4]]]],"21031":[[10,1,[[82,157,16]]],[13,3,[[7,82,17]]]],"16035":[[32,4,[[22,151,-2],[153,196,1]]],[77,2,[[10,85,1]]]],"30033":[[42,3,[[1,76,4]]],[24,5,[[8,54,1]]],[38,0,[[19,94,4]]],[56,3,[[134,209,10]]],[39,3,[[1,76,10]]]],"22040":[[32,4,[[4,34,1],[34,64,4],[66,195,-2]]],[4,1,[[10,85,16]]],[8,5,[[2,131,-2],[133,162,4]]],[16,2,[[59,122,1]]],[30,2,[[80,155,4],[155,230,6]]],[7,2,[[28,58,1]]],[17,2,[[4,34,4]]],[31,2,[[36,90,4],[90,144,4]]],[15,1,[[35,110,4]]],[38,5,[[82,157,4]]],[36,3,[[1,76,4]]]],"25036":[[66,0,[[46,121,4]]],[55,3,[[32,107,1]]],[71,1,[[1,76,4]]],[8,2,[[14,61,9],[61,109,4]]],[67,1,[[10,85,4]]],[26,3,[[1,76,4]]],[65,3,[[2,126,-1]]]],"10044":[[26,2,[[312,387,4]]],[74,3,[[66,141,4]]],[15,1,[[35,110,4]]],[75,1,[[47,122,4],[304,379,1]]],[26,0,[[124,199,4],[439,514,1]]],[101,1,[[1,76,4]]],[34,1,[[76,151,4]]],[76,0,[[4,129,-2]]],[23,2,[[43,118,10]]],[98,3,[[1,76,4]]],[88,1,[[1,55,16]]],[90,3,[[1,76,0]]],[18,3,[[2,114,-2]]],[14,1,[[7,82,4]]],[5,3,[[1,76,4]]],[32,1,[[18,93,4]]],[26,1,[[302,377,17]]],[45,2,[[17,92,4]]]],"37039":[[33,0,[[1,76,4]]],[3,4,[[14,44,16],[44,74,4]]],[3,2,[[1,76,1]]],[47,2,[[1,76,4]]],[23,3,[[2,110,-2]]],[35,1,[[1,76,9]]],[17,2,[[14,89,7]]],[41,0,[[54,129,10]]]],"32032":[[57,2,[[35,110,4]]],[74,3,[[25,100,4]]],[49,3,[[40,115,4]]],[66,3,[[10,85,4]]],[33,1,[[1,76,4]]],[12,0,[[172,247,1],[323,398,4]]],[73,0,[[2,100,-3]]],[76,0,[[33,108,3]]],[7,0,[[26,59,0]]]],"36038":[[52,1,[[64,130,4]]],[75,1,[[48,101,1]]],[53,3,[[7,69,10]]],[100,0,[[12,87,4]]],[0,1,[[25,100,9]]],[99,0,[[9,84,4]]],[79,1,[[1,76,16]]],[98,3,[[38,113,4]]],[50,3,[[9,74,4]]],[69,1,[[42,101,4]]],[12,3,[[1,76,4]]],[73,0,[[23,82,4]]],[14,3,[[60,121,4]]],[78,2,[[22,97,4]]],[53,2,[[1,76,10]]],[58,1,[[1,69,4]]],[109,0,[[1,76,4]]],[106,3,[[2,121,-2]]],[67,0,[[41,83,4]]],[50,1,[[1,67,4]]],[63,0,[[4,131,-1]]],[62,0,[[49,124,4]]],[66,1,[[1,76,3]]],[63,1,[[52,127,16]]],[55,1,[[50,125,5]]],[65,1,[[1,76,4]]],[10,0,[[6,81,1]]],[48,3,[[28,103,1]]]],"27037":[[51,3,[[2,102,-2]]],[8,3,[[92,167,17]]],[27,3,[[27,87,4]]],[12,0,[[22,97,4]]],[48,3,[[11,67,4]]],[30,2,[[16,91,10]]],[17,0,[[37,112,4]]]],"12036":[[146,0,[[1,76,4]]],[53,3,[[15,90,4]]],[91,3,[[17,92,9]]],[147,1,[[347,422,4]]],[83,3,[[23,98,4]]],[74,3,[[2,100,-2]]],[43,0,[[14,89,1]]],[33,0,[[31,106,9]]]],"38031":[[47,0,[[15,90,4]]],[0,0,[[6,81,4]]],[35,0,[[1,76,9]]],[54,1,[[2,131,-1]]],[27,8,[[48,123,9]]],[29,0,[[4,116,-2]]]],"28040":[[50,4,[[29,68,4],[75,113,4]]],[75,1,[[1,76,4]]],[84,3,[[34,109,4]]],[57,0,[[1,76,4]]],[110,1,[[1,76,9]]],[50,1,[[57,116,5]]],[64,0,[[45,120,1]]],[57,3,[[2,123,-1]]],[49,3,[[46,121,4]]],[48,3,[[54,129,1]]],[73,4,[[2,124,-4]]],[68,0,[[41,103,1]]],[106,1,[[1,76,1]]],[48,0,[[35,84,5]]]],"42034":[[38,0,[[530,605,4]]],[69,0,[[31,106,4]]],[71,3,[[4,115,-4]]],[63,0,[[1,66,4]]],[67,1,[[2,125,-2]]],[72,3,[[1,76,7]]],[70,2,[[40,115,1]]],[43,1,[[49,124,4]]]],"42032":[[12,1,[[67,135,4]]],[5,1,[[53,111,4]]],[21,5,[[1,76,4]]],[8,4,[[158,233,18]]],[7,3,[[40,115,5]]],[25,3,[[6,64,4]]],[3,2,[[58,133,4]]],[2,7,[[167,242,4]]],[23,2,[[36,111,4]]],[11,0,[[146,221,4]]],[12,2,[[91,166,4]]],[13,0,[[1,76,4]]],[19,6,[[67,196,-2]]],[22,3,[[26,101,4]]]],"33031":[[41,1,[[17,92,1]]],[43,2,[[2,77,16]]],[44,4,[[33,108,16]]],[32,3,[[26,101,4]]],[25,3,[[1,76,4]]],[37,1,[[4,122,-4]]],[20,2,[[1,76,4]]],[18,1,[[19,94,4]]]],"14037":[[103,3,[[1,76,4]]],[121,3,[[46,121,4]]],[63,3,[[202,277,2]]],[5,3,[[31,106,4]]],[105,2,[[1,76,4]]],[70,2,[[15,90,1]]],[120,3,[[1,76,10]]],[96,1,[[1,76,4]]],[102,1,[[1,76,2]]],[10,1,[[23,98,16]]],[87,1,[[16,91,3]]],[67,2,[[7,82,4]]],[104,2,[[4,123,-3]]],[68,1,[[51,126,18]]]],"29040":[[9,0,[[18,60,4],[60,102,19]]],[16,3,[[1,43,4]]],[48,2,[[16,46,4]]],[101,3,[[1,63,4]]],[11,3,[[1,32,4],[32,62,4]]],[54,1,[[3,65,4]]],[92,1,[[44,119,1]]],[55,2,[[1,76,4]]],[49,1,[[34,70,4],[70,106,4]]],[56,2,[[27,102,4]]],[94,1,[[29,69,4],[69,110,4]]],[74,0,[[39,114,4]]],[72,1,[[46,121,4]]],[58,1,[[39,114,4]]],[75,0,[[24,81,4]]],[35,1,[[47,122,3],[122,197,5],[197,272,4]]],[86,1,[[20,95,9]]],[6,2,[[31,64,4],[65,194,-1]]],[7,1,[[1,76,5]]],[84,1,[[51,126,4]]],[97,2,[[1,76,3]]],[38,0,[[1,76,4],[90,165,5]]],[53,1,[[55,130,1]]],[10,1,[[24,99,4]]],[66,1,[[12,51,4],[51,89,2]]],[58,2,[[4,117,-1]]],[61,3,[[9,84,4]]],[77,0,[[1,76,5]]],[37,3,[[42,117,5]]],[7,6,[[103,178,4]]],[75,1,[[1,76,4]]]],"11045":[[53,0,[[7,82,1]]],[56,0,[[96,171,4]]],[57,5,[[26,93,4]]],[62,0,[[7,82,1]]],[80,3,[[2,131,-3]]],[50,2,[[4,79,1]]],[47,1,[[58,133,9]]],[59,2,[[1,76,4]]],[127,0,[[1,76,4]]],[47,3,[[167,242,4]]],[72,0,[[7,82,5]]]],"31031":[[15,3,[[2,77,16]]],[35,0,[[2,77,4]]],[82,3,[[1,76,4],[76,152,4]]],[23,0,[[1,32,4]]],[95,0,[[1,76,4]]],[60,2,[[94,169,9]]],[62,3,[[7,82,4]]],[22,2,[[2,131,-2]]],[12,7,[[1,37,9]]],[60,3,[[1,76,9]]],[34,1,[[8,83,4]]]],"29037":[[118,3,[[1,35,4],[35,68,4],[98,131,4]]],[117,3,[[64,130,4]]],[112,2,[[1,32,5]]],[121,1,[[52,106,0]]],[129,0,[[1,76,4]]],[35,3,[[25,100,16]]],[123,3,[[1,76,4]]],[87,1,[[1,76,16]]],[114,1,[[2,131,-2]]],[111,1,[[66,141,1]]]],"32040":[[34,0,[[4,122,-3]]],[9,6,[[49,124,16]]],[38,0,[[1,76,4]]],[35,0,[[47,122,5]]]],"42028":[[9,0,[[117,192,16]]],[28,2,[[15,67,10]]],[11,1,[[23,152,-3]]],[21,3,[[1,46,17]]],[23,1,[[40,115,1]]],[11,3,[[11,86,2]]],[17,0,[[101,176,4],[181,256,1]]],[17,3,[[72,147,4],[332,407,9]]],[12,9,[[40,115,4]]],[27,2,[[53,182,-2]]],[5,0,[[9,84,1]]]],"45036":[[18,2,[[26,101,10],[101,176,10],[176,251,10],[251,326,4],[335,410,9],[421,496,17]]],[0,2,[[294,423,-2],[424,499,1]]],[17,1,[[100,175,4]]]],"9035":[[36,2,[[12,141,-2]]],[61,3,[[47,122,4]]]],"45037":[[8,2,[[145,220,4],[284,413,-2]]],[3,0,[[149,224,10]]]],"29035":[[61,2,[[4,125,-2]]],[28,1,[[1,32,4],[52,82,4]]],[64,3,[[49,124,4]]],[54,0,[[1,32,1],[32,62,1],[76,106,1]]],[68,2,[[1,76,4]]],[65,3,[[43,88,4],[88,132,4]]],[39,3,[[73,148,1]]],[48,1,[[17,92,4]]],[62,3,[[51,126,4]]],[60,1,[[32,107,4]]],[31,3,[[1,76,4]]]],"30038":[[26,2,[[1,76,4]]],[22,2,[[220,295,7]]],[74,3,[[37,112,17]]],[62,0,[[4,130,-2]]],[72,0,[[4,120,-1]]],[20,2,[[45,91,0]]],[24,0,[[1,76,1]]],[81,3,[[1,76,4]]],[59,1,[[1,76,5]]],[88,1,[[63,128,4]]],[70,1,[[1,76,1]]]],"15029":[[58,3,[[1,76,4]]]],"34034":[[45,1,[[1,69,4]]],[73,2,[[23,98,2]]],[1,3,[[19,94,7],[172,247,7]]],[26,2,[[38,113,4]]],[76,3,[[31,106,4]]],[52,0,[[15,90,4]]],[6,0,[[1,76,4]]],[16,2,[[58,133,1]]],[16,1,[[15,90,10]]],[58,2,[[4,107,-1]]],[51,3,[[1,76,7]]],[38,3,[[4,128,-2]]],[10,12,[[1,76,4]]],[56,1,[[1,76,4]]],[46,3,[[1,76,4]]]],"8038":[[6,2,[[41,116,4]]],[26,0,[[26,56,5],[57,87,5],[87,117,5]]],[28,1,[[62,126,1]]],[27,0,[[2,32,4],[32,62,4]]],[8,4,[[11,86,3]]],[8,0,[[50,125,4]]],[9,4,[[45,120,4],[120,195,4]]],[28,2,[[25,100,1]]],[28,3,[[4,126,-4]]],[24,1,[[15,90,5]]]],"31035":[[36,0,[[1,76,1]]],[7,1,[[7,82,4]]],[5,5,[[1,76,4]]],[9,2,[[61,124,16]]]],"29041":[[33,3,[[21,96,4]]],[34,2,[[32,107,4]]],[28,3,[[55,130,4]]],[22,1,[[4,121,-2]]],[29,1,[[1,76,4]]],[17,3,[[63,138,1]]],[21,3,[[86,161,4],[161,236,5],[236,311,5],[311,386,4]]],[2,2,[[4,103,-2]]],[4,4,[[35,110,4]]],[1,3,[[7,82,4]]],[25,0,[[135,210,5]]],[36,1,[[9,84,4]]],[51,2,[[40,115,4]]],[33,1,[[21,96,4]]],[12,1,[[13,88,4]]],[30,1,[[10,85,4]]]],"38039":[[13,0,[[4,79,1]]],[1,4,[[1466,1541,4],[1706,1781,19]]],[1,6,[[126,201,18]]]],"34037":[[31,1,[[4,120,-2]]],[26,2,[[47,122,17]]],[48,1,[[1,76,16]]],[40,1,[[32,107,16]]],[43,1,[[2,103,-2]]],[47,1,[[44,119,1]]]],"12040":[[48,3,[[2,115,-2]]],[71,3,[[37,112,4]]]],"33033":[[39,3,[[1,76,16]]],[29,3,[[6,81,4]]],[15,0,[[1,76,4]]],[3,5,[[104,233,-2]]],[3,4,[[170,245,17]]]],"43036":[[4,1,[[62,137,4]]],[10,4,[[1,46,4]]],[3,4,[[130,205,4]]],[31,2,[[41,116,19]]],[7,3,[[1,73,5]]],[7,0,[[21,96,4]]],[3,6,[[202,277,4]]],[32,0,[[1,76,16],[76,152,19]]],[30,0,[[123,198,4]]],[18,1,[[1,76,16]]],[21,4,[[2,131,-2]]],[25,1,[[57,132,16],[132,207,4]]],[24,3,[[59,134,1]]],[11,0,[[9,84,4]]]],"42029":[[5,1,[[2,131,-2]]]],"32031":[[49,1,[[1,61,5]]],[7,1,[[1,39,16]]],[21,1,[[1,76,4]]],[57,0,[[1,65,4]]],[52,3,[[38,113,9]]],[54,1,[[2,116,-2]]],[43,0,[[6,81,10]]],[6,1,[[7,82,1]]],[25,0,[[39,80,4],[80,121,3]]],[29,0,[[40,115,4]]],[47,3,[[26,101,1]]],[22,2,[[4,117,-1]]],[8,0,[[1,76,1]]]],"36037":[[29,0,[[9,64,9]]],[41,2,[[1,76,1]]],[93,3,[[1,33,16],[33,64,6],[82,113,8]]],[43,3,[[59,134,9]]],[52,3,[[59,134,17]]],[88,1,[[1,66,1]]],[7,3,[[1,76,4]]],[15,3,[[33,93,4]]],[68,1,[[64,130,4]]],[91,1,[[1,67,3]]],[81,3,[[39,114,5]]],[37,3,[[37,112,9]]],[84,1,[[6,51,4],[88,133,4]]],[5,0,[[208,283,2]]],[49,3,[[44,119,6]]],[60,0,[[1,76,1]]],[90,0,[[2,129,-1]]],[58,0,[[1,76,1]]],[64,2,[[1,65,4]]],[64,1,[[1,68,4]]],[6,0,[[1,76,4],[76,152,2],[204,279,4],[281,356,4]]],[6,1,[[205,280,3]]],[76,1,[[1,76,4]]],[87,1,[[40,115,2]]],[10,0,[[20,95,4]]],[32,1,[[1,76,7]]],[24,1,[[2,113,-1]]],[19,3,[[49,124,4]]],[42,2,[[1,65,17]]],[19,0,[[21,96,1]]],[42,1,[[58,133,4]]],[54,1,[[1,76,10]]],[33,0,[[4,79,9]]]],"8036":[[6,0,[[62,137,10],[137,212,9]]],[8,1,[[60,189,-2]]],[9,2,[[3,39,1],[39,75,1],[89,125,1]]],[5,2,[[22,52,4],[54,183,-2],[184,259,10]]],[16,0,[[4,79,4]]],[4,3,[[1,76,4],[168,243,7],[243,318,4],[318,393,5]]],[6,1,[[99,174,4]]],[0,3,[[15,90,4]]],[13,2,[[26,101,4]]],[4,2,[[155,230,4]]],[10,5,[[1,76,19]]],[0,0,[[36,111,4]]]],"36034":[[34,2,[[2,102,-2]]],[48,3,[[1,65,10]]],[32,3,[[15,90,1]]],[3,2,[[59,134,4]]],[1,1,[[32,66,1]]]],"43029":[[0,2,[[84,159,4]]],[6,4,[[29,104,4],[451,526,4],[546,621,5],[621,696,16]]],[0,1,[[118,193,4],[193,268,4]]],[6,5,[[326,455,-2],[456,531,17],[531,606,9],[606,681,17]]]],"41039":[[1,1,[[1,76,17]]],[11,0,[[16,46,4]]]],"13038":[[31,0,[[49,124,9]]],[50,3,[[1,76,4]]],[72,1,[[52,127,7]]],[30,7,[[55,130,4]]],[82,0,[[4,112,-2]]],[32,3,[[207,282,1]]],[98,0,[[22,97,1]]]],"11044":[[22,1,[[51,126,4]]],[42,3,[[4,117,-2]]],[8,2,[[1,76,4]]],[6,2,[[1,76,3]]],[52,3,[[7,82,4]]],[67,3,[[30,105,4]]],[37,3,[[2,115,-1]]],[12,1,[[43,118,4]]],[90,2,[[1,76,5]]],[31,1,[[1,76,4]]],[39,1,[[16,91,5]]],[30,3,[[1,76,4]]],[33,0,[[19,94,9]]]],"35035":[[9,2,[[1,76,4]]],[67,2,[[31,106,1]]],[66,3,[[12,87,1]]],[21,3,[[45,120,4]]],[50,2,[[53,128,4]]],[29,2,[[1,76,16]]],[26,0,[[1,62,7]]],[27,1,[[1,76,4]]],[16,1,[[1,64,7]]],[8,2,[[4,129,-3]]]],"26037":[[44,3,[[1,76,4]]],[49,2,[[4,121,-2]]],[90,0,[[27,71,7]]],[83,3,[[14,89,4]]],[119,3,[[2,110,-2]]],[58,2,[[46,121,1]]],[39,0,[[15,90,4]]],[118,2,[[9,84,10]]],[121,1,[[1,76,4]]],[7,4,[[2,39,4]]],[51,2,[[1,76,1]]],[122,1,[[12,87,2]]]],"31033":[[7,1,[[2,103,-2]]]],"37031":[[9,2,[[12,141,-2]]],[8,2,[[1,76,10]]],[23,4,[[164,239,4]]],[7,0,[[176,251,4]]],[16,1,[[294,369,10]]],[33,1,[[1,76,9]]]],"35038":[[98,2,[[2,106,-2]]],[62,2,[[22,97,4]]]],"33034":[[7,2,[[25,100,1]]],[37,0,[[1,76,16]]]],"42036":[[5,3,[[251,326,5]]],[2,1,[[1,76,10]]],[9,2,[[16,46,1]]],[19,0,[[88,163,4]]],[19,1,[[167,242,4]]],[39,3,[[1,76,5]]]],"20039":[[63,2,[[284,359,4]]],[4,1,[[1,49,1],[93,140,4]]],[3,3,[[88,163,4]]],[13,0,[[1,76,4],[102,177,4]]],[5,5,[[1,76,4]]],[48,1,[[7,82,11]]]],"31038":[[99,3,[[7,82,1]]],[149,4,[[16,91,1]]],[116,2,[[1,49,13]]],[148,7,[[1,76,5]]],[145,2,[[1,76,4]]],[117,3,[[116,191,4]]],[87,0,[[1,76,1]]],[117,2,[[201,330,-2]]]],"8028":[[52,3,[[1,76,4]]],[18,6,[[58,133,10],[133,208,16]]],[57,3,[[1,62,6]]],[60,2,[[46,121,13]]]],"9036":[[67,0,[[28,103,16]]],[49,3,[[53,128,4]]],[63,0,[[17,92,10]]],[17,7,[[105,180,16],[311,386,4]]],[25,0,[[19,94,4]]],[57,2,[[1,58,4]]],[55,1,[[52,106,4]]],[60,3,[[7,82,4]]],[53,1,[[1,76,4]]],[0,5,[[18,93,4]]]],"10043":[[98,2,[[38,113,4]]],[99,3,[[2,111,-2]]],[49,2,[[34,109,4]]],[29,3,[[47,122,4]]],[72,0,[[54,129,4]]]],"11042":[[111,2,[[2,108,-2]]],[79,3,[[2,129,-2]]],[77,0,[[1,76,4]]]],"12035":[[137,1,[[50,179,-2]]],[140,1,[[1,76,1]]],[22,1,[[81,156,1]]],[31,1,[[17,92,9]]],[33,1,[[117,192,4]]],[116,5,[[66,141,4]]],[171,1,[[2,103,-3]]]],"14029":[[67,1,[[7,82,1]]],[51,3,[[71,146,4]]],[75,0,[[8,83,4]]]],"14038":[[16,1,[[40,115,1],[115,190,1]]],[71,2,[[1,76,10]]],[53,5,[[5,134,-2]]],[86,1,[[15,90,1]]],[88,0,[[48,97,4]]],[78,3,[[9,84,4]]],[82,0,[[23,98,4]]]],"16039":[[12,1,[[6,36,4],[36,66,1]]],[45,2,[[48,123,6]]],[16,4,[[170,245,16]]],[46,3,[[42,117,17]]],[44,1,[[34,70,19]]],[26,6,[[53,128,1]]]],"18030":[[52,1,[[35,110,10]]],[35,1,[[15,90,4]]],[55,0,[[121,196,1]]],[38,1,[[1,76,16]]],[30,1,[[22,97,16]]],[36,1,[[33,68,0]]],[60,3,[[54,129,1]]],[59,1,[[2,131,-1]]],[54,0,[[52,127,4]]],[51,4,[[10,85,4]]]],"30032":[[2,1,[[2,131,-2]]],[16,3,[[1,76,1],[83,158,0]]]],"43037":[[1,2,[[1,32,1],[32,62,4]]],[34,3,[[38,113,4]]],[41,8,[[1,76,5]]],[49,1,[[22,97,4]]],[38,3,[[1,76,10]]],[54,0,[[52,127,4]]],[46,1,[[40,81,5]]],[55,3,[[7,44,4],[73,111,4]]],[39,1,[[1,76,16]]],[31,2,[[25,100,4]]],[3,1,[[61,135,1]]],[48,0,[[9,84,4]]],[51,2,[[2,103,-1]]],[56,1,[[33,108,4]]],[7,1,[[72,147,4]]],[33,2,[[1,76,1]]],[42,0,[[1,76,1]]],[54,1,[[56,131,4]]],[26,3,[[24,99,5]]],[10,2,[[7,82,4]]],[44,3,[[45,120,10]]],[30,3,[[7,82,5]]]],"28039":[[22,6,[[16,91,1]]]],"12044":[[5,0,[[1,76,4]]],[29,0,[[1,76,5]]],[14,5,[[94,169,10],[169,244,1]]],[51,1,[[53,108,4]]],[74,0,[[1,76,16]]],[14,4,[[63,138,4]]],[12,0,[[46,93,4],[94,223,-4]]],[18,3,[[1,76,4]]],[22,3,[[1,32,1]]]],"18040":[[67,3,[[43,118,4]]],[27,2,[[1,32,4],[52,82,4]]],[1,3,[[32,66,3],[66,100,4]]],[113,2,[[4,107,-3]]],[111,4,[[34,69,4]]],[119,1,[[44,119,4]]],[72,2,[[1,76,4]]],[135,1,[[1,76,17]]],[99,1,[[39,114,16]]],[114,3,[[36,111,9]]]],"33035":[[74,1,[[4,126,-2]]],[19,1,[[8,83,1]]]],"44034":[[3,0,[[4,79,4]]],[24,0,[[49,99,4]]],[23,0,[[1,76,4]]],[21,0,[[3,78,4]]],[15,3,[[55,184,-3]]],[30,1,[[1,61,10]]],[4,3,[[1,76,4]]]],"43030":[[0,3,[[1,76,9]]],[12,3,[[1,76,16]]],[7,2,[[15,90,1],[90,165,1]]],[4,4,[[44,119,4]]],[3,2,[[83,158,4]]],[1,1,[[2,131,-4]]],[0,1,[[35,110,16]]]],"40034":[[24,3,[[58,133,4]]],[36,1,[[200,275,8],[377,452,4]]],[25,1,[[1,76,4]]],[27,0,[[61,136,4]]],[2,2,[[1,76,0]]],[30,7,[[57,132,17]]],[26,2,[[29,104,1]]]],"12037":[[22,2,[[6,81,1]]],[119,1,[[56,131,10]]],[68,1,[[4,115,-1]]],[43,3,[[38,113,5]]]],"15039":[[95,6,[[1,76,4],[76,152,4]]],[95,1,[[1,76,4],[190,265,9],[267,396,-2]]],[106,0,[[1,76,16]]],[84,1,[[124,199,1]]],[105,0,[[47,122,4]]],[81,1,[[37,112,4]]]],"17037":[[47,1,[[40,82,4]]],[125,0,[[20,95,4]]],[90,1,[[1,76,0]]],[132,0,[[39,114,9]]],[133,3,[[30,105,4]]]],"29039":[[41,3,[[78,153,1]]],[133,1,[[28,58,4]]],[34,2,[[26,73,5]]],[148,2,[[23,98,4]]],[123,3,[[1,32,5]]],[147,1,[[1,76,4]]],[147,0,[[44,119,4]]],[135,0,[[1,76,4]]],[51,0,[[12,42,4]]],[82,2,[[7,82,1]]],[122,3,[[1,76,4]]]],"8035":[[1,3,[[1,76,6]]],[11,4,[[1,76,3]]],[24,3,[[55,130,4]]],[6,2,[[57,120,4],[126,189,4]]],[19,7,[[21,69,1]]],[21,2,[[1,76,4]]]],"25041":[[8,7,[[120,195,13]]]],"38030":[[37,2,[[66,133,5]]],[10,15,[[1,76,1]]],[33,0,[[49,99,4]]],[6,0,[[47,122,4]]],[22,1,[[114,189,10]]],[4,1,[[1,76,4]]],[21,3,[[19,148,-1]]]],"39038":[[7,3,[[1,76,4]]],[13,1,[[10,85,1]]],[1,5,[[6,81,1]]],[11,2,[[2,77,4]]],[2,1,[[35,110,4]]]],"21040":[[40,2,[[47,122,4],[122,197,9],[197,272,9]]],[53,0,[[120,195,9],[235,310,10]]],[47,3,[[58,118,10],[118,177,4],[177,237,4],[238,367,-2]]],[7,2,[[1,76,5]]],[12,3,[[27,57,4]]],[50,5,[[149,224,4],[224,299,4],[299,374,4]]],[33,3,[[9,84,5]]],[23,3,[[58,133,4]]],[49,3,[[1,32,4],[32,62,1]]],[43,3,[[1,65,4],[126,190,4]]],[45,3,[[1,76,1]]],[48,1,[[23,98,1]]],[62,3,[[50,125,9]]],[61,3,[[1,76,1]]]],"8029":[[97,1,[[31,106,4]]],[34,1,[[27,102,2]]],[91,1,[[46,121,4]]],[29,4,[[46,121,12]]],[38,0,[[72,147,4],[147,222,16]]],[38,7,[[130,205,4]]],[35,3,[[20,95,4]]],[40,1,[[50,179,-4]]],[98,1,[[4,79,4]]],[112,1,[[31,106,16]]],[33,4,[[19,94,4]]],[34,0,[[21,96,3]]],[88,9,[[4,115,-2]]],[90,1,[[60,135,17]]],[99,5,[[1,76,1]]],[111,4,[[10,85,5]]]],"40037":[[7,3,[[25,100,4]]],[27,0,[[1,76,4]]],[12,2,[[1,76,5]]],[5,0,[[2,114,-2]]]],"11037":[[76,2,[[1,76,4]]],[74,1,[[1,76,1]]],[80,2,[[17,92,10]]],[61,0,[[4,109,-1]]],[77,0,[[4,115,-1]]],[53,4,[[189,264,3]]]],"10028":[[75,1,[[18,93,5]]],[76,2,[[47,122,4]]]],"45029":[[13,2,[[21,150,-1],[194,269,10]]]],"20031":[[6,1,[[27,102,4]]],[1,3,[[51,126,4]]],[23,7,[[6,135,-2]]],[21,2,[[39,114,4]]],[10,1,[[7,37,4]]],[30,1,[[1,76,1]]]],"33032":[[47,3,[[29,104,4]]],[83,0,[[1,76,4]]],[17,2,[[4,111,-3]]],[43,1,[[41,116,6]]],[12,3,[[1,76,4]]],[26,2,[[37,112,4]]],[58,0,[[11,86,3]]],[59,2,[[1,76,3]]],[44,3,[[1,76,16]]],[40,3,[[1,76,5]]],[81,1,[[2,114,-1]]],[67,0,[[47,122,4]]]],"44033":[[9,4,[[2,131,-2]]],[9,7,[[53,128,4]]],[18,0,[[1,76,5]]],[31,0,[[1,76,9]]],[28,0,[[1,76,1]]],[7,2,[[53,128,5]]]],"34031":[[56,0,[[1,76,16]]]],"13037":[[52,0,[[1,76,4]]],[95,0,[[38,113,1]]],[73,1,[[4,79,10]]],[88,1,[[1,76,1]]],[93,3,[[4,106,-1]]],[58,1,[[1,76,4]]],[19,3,[[1,76,0],[105,180,1]]],[10,1,[[24,99,16]]],[78,3,[[34,109,4]]],[74,3,[[1,76,7]]],[61,1,[[35,110,4]]],[57,1,[[1,76,4]]],[51,3,[[1,76,9]]],[53,0,[[4,108,-3]]],[3,2,[[38,113,4]]],[18,3,[[1,76,19]]]],"45035":[[29,2,[[2,131,-2]]],[17,1,[[8,83,1]]],[26,1,[[16,91,10]]]],"9037":[[30,0,[[28,58,9]]],[87,1,[[1,76,1]]]],"26038":[[124,0,[[41,116,17]]],[134,2,[[4,130,-2]]],[68,1,[[70,145,9]]]],"31037":[[30,3,[[2,121,-2]]],[0,1,[[15,90,16],[90,165,0]]],[32,2,[[1,76,1]]],[17,0,[[2,32,9]]]],"13035":[[106,9,[[106,181,4],[181,256,4]]],[17,6,[[350,425,1],[695,770,17]]],[12,2,[[1,76,4]]]],"27038":[[138,2,[[2,118,-2]]]],"12043":[[71,1,[[35,110,4]]],[98,1,[[4,123,-1]]],[127,3,[[4,115,-1]]],[54,4,[[1,76,4]]],[76,0,[[1,76,0]]]],"32035":[[16,3,[[1,76,1]]],[54,3,[[16,91,0]]],[74,3,[[2,111,-1]]],[78,4,[[28,103,4]]],[67,3,[[35,110,4]]]],"17030":[[37,6,[[1,76,4]]]],"9029":[[24,3,[[90,165,10]]],[170,1,[[31,106,4]]],[35,3,[[4,116,-1]]],[163,2,[[43,118,4]]]],"32030":[[7,1,[[75,150,10]]],[8,3,[[1,32,1],[46,76,10],[76,106,1],[106,136,4],[137,266,-2]]],[2,2,[[1,76,18]]],[9,4,[[72,147,17]]]],"17028":[[15,1,[[82,157,1]]],[106,0,[[35,72,2]]],[118,1,[[4,106,-4]]]],"11035":[[49,3,[[2,131,-3]]]],"17035":[[3,3,[[23,98,3]]],[18,1,[[92,221,-1]]],[29,2,[[1,76,10]]]],"20034":[[8,3,[[1,76,3]]],[9,0,[[1,76,4]]]],"36030":[[34,3,[[17,92,4]]],[25,0,[[1,76,17]]]],"30034":[[64,0,[[1,76,1]]],[61,4,[[24,99,10]]],[14,1,[[1,76,9]]],[89,1,[[1,76,17]]],[0,2,[[1,76,4]]],[79,1,[[1,76,4]]],[71,1,[[1,76,5]]],[60,3,[[4,118,-4]]],[61,1,[[1,32,7]]],[51,2,[[1,76,4]]],[76,1,[[42,117,16]]]],"10035":[[52,3,[[24,99,5]]],[13,1,[[106,181,16]]]],"18038":[[5,5,[[68,143,4]]],[17,3,[[4,110,-2]]],[7,9,[[1,43,4],[82,123,6]]],[4,0,[[2,77,7]]],[6,3,[[1,73,4]]],[3,2,[[51,126,4]]]],"42031":[[1,1,[[148,223,4]]]],"31032":[[5,2,[[1,76,5]]],[148,0,[[1,76,5]]],[144,3,[[4,104,-2]]],[138,3,[[51,126,9]]]],"15036":[[44,1,[[120,195,4]]],[107,3,[[1,76,9]]],[34,0,[[1,76,1]]],[50,0,[[1,76,4]]],[87,3,[[11,86,5]]]],"24036":[[73,1,[[2,113,-4]]],[108,3,[[33,108,4]]],[46,1,[[2,52,1]]]],"25034":[[17,7,[[237,366,-3]]]],"43028":[[1,5,[[2,131,-2]]],[0,6,[[3,78,4]]],[7,7,[[1,76,19]]]],"31041":[[31,3,[[1,76,5]]],[9,0,[[1,76,4]]],[37,3,[[52,127,4]]],[26,1,[[53,128,4]]]],"13036":[[92,3,[[40,115,9]]]],"29032":[[50,3,[[4,125,-2]]]],"40040":[[8,7,[[2,131,-2]]]],"17040":[[14,1,[[1,76,4]]],[11,8,[[38,77,4],[77,117,10]]],[43,0,[[40,115,4]]],[9,5,[[250,325,1]]]],"35037":[[85,0,[[48,123,1]]],[35,2,[[24,99,1]]],[105,3,[[2,100,-1]]],[91,0,[[34,109,1]]],[72,1,[[30,105,4]]]],"28042":[[8,3,[[1,76,4]]],[10,1,[[24,99,16]]],[86,0,[[22,97,4]]],[102,1,[[1,76,17]]]],"30041":[[7,2,[[1,76,5],[76,152,1]]],[2,3,[[15,49,4],[60,94,1]]],[16,1,[[1,76,1]]],[20,0,[[33,108,1]]],[6,2,[[26,101,4]]]],"15035":[[1,1,[[295,370,16],[471,546,17]]],[66,1,[[19,94,16]]],[8,1,[[111,186,4],[330,405,3]]],[4,2,[[2,131,-3],[133,208,4]]]],"45028":[[4,1,[[133,208,10],[230,305,17]]]],"14039":[[50,3,[[1,76,4]]],[28,1,[[4,107,-2]]],[29,2,[[34,109,4]]],[69,1,[[29,104,1]]],[20,1,[[1,76,4]]]],"10045":[[129,1,[[1,76,19]]],[120,0,[[5,80,4]]]],"19035":[[0,2,[[4,79,10]]]],"25032":[[8,4,[[73,148,10]]]],"27041":[[111,1,[[2,110,-2]]],[82,1,[[54,129,4]]],[74,2,[[10,85,4]]],[114,0,[[50,125,4]]]],"13030":[[24,1,[[24,99,4]]],[10,0,[[2,100,-2]]]],"29038":[[28,2,[[11,46,1]]],[96,1,[[19,94,1]]],[35,2,[[25,100,5]]],[41,2,[[1,76,1]]]],"17041":[[9,1,[[42,117,4]]]],"33030":[[2,2,[[41,116,7],[116,191,16]]]],"20035":[[61,3,[[18,93,4]]],[29,3,[[1,76,9]]]],"41031":[[1,1,[[89,164,18]]],[0,2,[[42,117,4]]]],"34030":[[57,2,[[2,123,-2]]]],"9040":[[34,3,[[1,76,1]]]],"8034":[[12,2,[[10,85,4]]],[7,3,[[7,82,4]]],[33,1,[[1,76,4]]]],"45030":[[1,2,[[2,131,-2]]]],"8040":[[57,0,[[2,115,-1]]]],"10042":[[65,2,[[1,76,0]]],[39,0,[[4,118,-1]]],[97,4,[[4,116,-2]]],[17,9,[[171,246,9]]]],"9044":[[99,3,[[1,76,4]]]],"11041":[[98,1,[[37,112,16]]],[62,2,[[4,118,-3]]],[9,4,[[77,152,4]]],[60,0,[[1,76,7]]],[64,3,[[4,79,1]]],[41,3,[[4,100,-3]]],[34,0,[[6,81,17]]]],"11036":[[36,5,[[53,128,2]]],[101,2,[[1,76,4]]],[116,2,[[1,76,16]]],[111,3,[[4,79,4]]],[112,0,[[1,76,4]]],[114,1,[[29,104,4]]],[134,3,[[55,112,1]]]],"14030":[[21,2,[[27,102,16]]],[39,0,[[1,76,3]]],[49,1,[[40,115,4]]],[3,3,[[8,83,17]]]],"14035":[[32,0,[[19,94,1]]]],"24035":[[21,0,[[52,127,7]]]],"23042":[[118,0,[[21,96,2]]],[0,1,[[17,92,19]]]],"32036":[[41,2,[[4,106,-2]]],[47,1,[[49,124,1]]]],"18037":[[5,1,[[40,82,9]]]],"12045":[[8,1,[[1,76,10]]],[23,2,[[1,76,1]]]],"45033":[[1,0,[[5,47,10]]],[31,2,[[4,125,-1]]]],"18042":[[1,2,[[1,76,4]]]],"29030":[[6,0,[[1,76,19]]]],"10029":[[82,2,[[32,161,-2]]],[14,0,[[38,113,1]]],[93,0,[[1,76,0]]],[98,2,[[1,76,6]]],[126,4,[[65,140,1]]]],"10034":[[38,1,[[1,76,0]]]],"9045":[[98,0,[[2,115,-1]]]],"9039":[[50,3,[[32,107,4]]],[46,3,[[16,46,9]]]],"11043":[[47,6,[[98,173,4]]]],"11031":[[107,3,[[70,145,10]]],[111,3,[[56,131,0]]]],"13028":[[1,1,[[1,76,10]]]],"13039":[[39,0,[[1,59,4]]],[28,1,[[27,102,1]]],[63,1,[[43,118,17]]],[29,0,[[60,135,18]]]],"13044":[[1,1,[[2,131,-1]]]],"17036":[[134,3,[[2,117,-2]]]],"18035":[[3,2,[[30,105,0]]]],"16037":[[148,1,[[44,119,4]]]],"16028":[[33,3,[[70,145,4]]]],"21034":[[0,10,[[173,302,-1],[407,482,19]]]],"20041":[[3,0,[[2,131,-1]]]],"22042":[[69,1,[[74,149,4]]]],"22034":[[51,2,[[1,76,10]]]],"26036":[[44,2,[[21,96,4]]]],"24041":[[5,0,[[155,230,3]]]],"24043":[[190,0,[[5,80,0]]],[151,2,[[10,85,1]]]],"27042":[[8,3,[[1,76,0]]],[53,0,[[2,131,-4]]],[57,0,[[2,106,-2]]]],"26039":[[44,0,[[30,105,4]]]],"28036":[[92,3,[[28,103,4]]]],"28038":[[116,2,[[1,76,0]]]],"29034":[[83,3,[[2,118,-2]]],[97,3,[[1,76,4]]],[14,2,[[7,82,4]]],[100,0,[[26,101,4]]],[96,2,[[39,114,10]]]],"31030":[[38,2,[[41,116,5]]],[42,2,[[2,106,-1]]],[22,2,[[34,69,4],[69,104,4]]],[28,3,[[35,87,4]]],[31,3,[[53,108,5]]],[25,3,[[4,102,-2]]],[34,3,[[2,77,1]]],[24,2,[[1,76,10]]],[22,3,[[27,102,4]]]],"33040":[[56,2,[[25,100,4]]]],"32041":[[1,1,[[7,82,1]]],[61,1,[[1,76,6]]],[13,1,[[6,81,1]]]],"32038":[[41,2,[[21,96,1]]]],"32034":[[65,3,[[42,117,1]]],[51,2,[[2,120,-1]]]],"34029":[[22,2,[[47,122,10]]],[23,1,[[1,76,10]]],[7,0,[[4,79,10]]],[24,0,[[4,126,-2]]]],"34038":[[89,3,[[2,125,-2]]],[48,2,[[43,118,1]]]],"35039":[[20,0,[[17,92,17]]],[31,3,[[4,116,-2]]]],"36033":[[40,1,[[2,123,-2]]]],"36035":[[118,1,[[1,76,4]]],[115,1,[[4,115,-1]]]],"36039":[[5,2,[[2,100,-2]]]],"38040":[[39,2,[[24,99,4]]],[40,3,[[1,76,4]]],[7,3,[[1,76,9]]],[55,0,[[1,76,4]]]],"38038":[[0,2,[[2,39,17]]]],"38032":[[24,0,[[1,76,4]]]],"39035":[[2,0,[[91,220,-2]]],[3,1,[[66,141,4]]]],"39037":[[35,0,[[4,130,-2]]]],"39039":[[8,2,[[806,881,10]]],[2,0,[[24,99,19]]]],"41038":[[17,2,[[1,32,1]]],[47,2,[[2,131,-3]]],[18,1,[[1,76,4]]]],"40035":[[71,1,[[1,76,10]]]],"45034":[[4,0,[[41,116,0]]],[5,1,[[66,133,4],[133,201,12]]]],"32028":[[0,2,[[168,243,4]]]],"16033":[[13,3,[[2,131,-2]]]],"16034":[[76,0,[[2,103,-2]]],[71,1,[[1,76,1]]]],"8039":[[5,0,[[138,267,-2]]]],"15037":[[1,0,[[1,76,1]]]],"34042":[[1,7,[[132,207,9]]]],"37035":[[41,3,[[46,121,5]]]],"11028":[[38,3,[[15,90,4]]]],"40033":[[0,2,[[496,571,4]]]],"41036":[[2,2,[[185,260,10]]]],"14031":[[14,4,[[8,83,1]]]],"39028":[[3,4,[[129,204,10]]]],"25037":[[0,5,[[30,105,10]]]],"18041":[[64,3,[[56,131,4]]]]};
const SGN_SHOPS=[[43039,"cafe",4075.08,3193.72,0.5227,0.85252,11.74,12.0,37.6,3.57,"스타벅스","스타벅스","c7719dac-ad58-4ea6-9dea-ab10383c18aa","스타벅스"],[36029,"cafe",2734.0,1174.44,-0.03694,0.99932,12.9,9.6,9.5,0.41,"Sweet Bean","Sweet Bean","94e06a13-f442-4b5f-a5da-2f355c4f0d2c",""],[44037,"cafe",4221.94,2777.61,-0.97972,0.20035,12.9,12.0,47.6,-0.5,"스타벅스","스타벅스","91665c09-e637-4c2b-9fa9-4fff322634a9","스타벅스"],[19040,"cafe",-890.46,3518.17,0.36075,-0.93266,10.77,12.0,9.5,-3.08,"슬리핑피쉬","슬리핑피쉬","935ff348-8b94-4e20-b636-18b8a6655d99",""],[42038,"cafe",3956.48,2999.92,0.3243,0.94595,10.9,9.6,9.5,-1.43,"Lull Coffee","Lull Coffee","8e0e95af-aeaf-425b-a17f-74cf3195522a",""],[35029,"cafe",2502.9,1277.61,-0.0722,-0.99739,10.62,12.0,12.6,-3.01,"빈스메이드","빈스메이드","0bfb9900-f057-42b0-b92b-87c433b8ad7e",""],[30039,"cafe",1405.06,3200.95,0.99881,0.0487,12.34,12.0,15.6,2.02,"배스킨라빈스","배스킨라빈스","d50301fa-9746-4e53-b0f6-9634d2f33d86","배스킨라빈스"],[42033,"cafe",3989.45,1921.58,0.92458,-0.38099,9.79,12.0,17.8,2.19,"이디야커피","이디야커피","893ba539-8f32-43b4-b438-8856496a691b","이디야커피"],[23041,"cafe",-113.35,3655.2,0.45279,-0.89162,12.9,9.6,24.4,-0.0,"스타벅스","스타벅스","050548a4-e0b3-4c31-9754-53f34b9abb9f","스타벅스"],[35034,"cafe",2521.66,2338.69,0.45409,0.89095,11.01,11.2,9.5,0.9,"Atelier","Atelier Fazenda","979770d2-d52d-43f5-90d9-da452137f0d0",""],[16038,"mart",-1549.79,3125.2,0.13525,-0.99081,12.9,10.4,9.5,-0.0,"CU","CU","2d5fe546-fbbf-40f0-bdfa-a44510f6a1fb","CU"],[44032,"cafe",4239.08,1898.25,0.13567,0.99075,12.9,12.0,44.2,-0.0,"스타벅스","스타벅스","5f938515-034f-455c-a634-3d4f4738763a","스타벅스"],[35034,"cafe",2436.51,2216.99,0.45416,0.89092,12.04,12.0,12.6,3.72,"Fave","Fave","15a9f229-4b7f-486f-a94d-090de0b70938",""],[16035,"cafe",-1626.23,2462.14,-0.12601,0.99203,12.9,8.8,37.6,-0.0,"배스킨라빈스","배스킨라빈스","61788c87-87cc-4909-93e0-3ddd89ec1148","배스킨라빈스"],[22040,"cafe",-326.21,3554.31,0.45303,-0.89149,12.9,12.0,31.0,-0.0,"할리스","할리스","f550b3d9-1d28-4773-b254-44c9386dd302","할리스"],[32033,"bunsik",1803.19,1938.04,0.97626,-0.21662,9.69,11.2,15.6,2.55,"서호김밥 본점","서호김밥 본점","1ca02713-a61b-42a6-aa47-3e02896e9cd4",""],[31036,"chicken",1498.5,2731.0,-0.76661,-0.64211,12.9,12.0,27.2,-0.0,"이수통닭","이수통닭","b8813d41-e3de-42b1-ae08-6cc177937b26",""],[27037,"cafe",682.47,2829.5,0.16531,-0.98624,10.05,11.2,12.6,2.72,"뚱볼롱","뚱볼롱","9c7ee956-68b9-49dc-8dbe-8a0619b6dc0d",""],[43034,"cafe",4079.33,2305.58,-0.95271,0.30389,12.9,9.6,44.2,4.15,"공미학","공미학","6b0f3e68-66ef-4936-bf11-ceac0499373d",""],[17039,"mart",-1296.63,3362.21,-0.12767,0.99182,12.9,10.4,40.9,4.15,"GS25","GS25","2ba2ff1b-01bd-4021-adaa-f9133d9db70c","GS25"],[32040,"chicken",1845.83,3483.65,-0.83366,0.55228,11.8,11.2,15.6,-3.6,"bhc","bhc 방배점","38b5f9b0-ae0c-405b-9f19-1d5caad315da","bhc"],[45031,"bunsik",4638.82,1686.2,0.38022,0.9249,12.9,9.6,40.9,-0.0,"홀스김밥본점","홀스김밥본점","49d60190-1380-4fc9-a662-163f9c39eef4",""],[30039,"chicken",1303.76,3189.66,0.03018,-0.99954,11.0,11.2,15.6,-2.33,"BBQ","BBQ","5090e66c-6dd7-4ade-826a-184c0f6cf262","BBQ"],[9035,"cafe",-3074.85,2483.65,-0.86477,-0.50217,12.9,9.6,40.9,-4.15,"달다어요","달다어요","9a6e40a5-e7c5-42c9-9b50-d68214ade827",""],[45037,"cafe",4497.38,2835.1,-0.91604,0.40109,12.9,12.0,70.6,-0.0,"매머드커피","매머드커피","4872d5b6-49e9-46b9-a1a4-03c7361dfd07",""],[29035,"cafe",1231.62,2420.95,0.29841,-0.95444,12.07,12.0,12.6,-1.75,"디피스트","디피스트","f8a6abf1-fc3d-493b-92fe-e4eb9a360a96",""],[44031,"bunsik",4245.39,1616.39,-0.93342,0.35879,10.24,12.0,9.5,2.82,"백암왕순대","백암왕순대","29e7bb46-f7eb-42af-9db0-3b74653bea44",""],[30036,"cafe",1468.21,2611.01,0.20521,0.97872,12.9,8.8,75.2,2.68,"Cafe_noah","Cafe_noah","d11c7804-2394-4a9f-9141-5e3ab4a82fbc",""],[44036,"chicken",4401.3,2608.48,-0.44477,-0.89565,12.9,12.0,40.9,-4.15,"깐부치킨 남부터미널점","깐부치킨 남부터미널점","8174b141-44e0-4a71-a9b9-e1549d23d3c4",""],[34037,"cafe",2292.8,2968.73,-0.89195,0.45214,11.56,11.2,12.6,-3.48,"스윗두","스윗두","91c86dae-3a5b-48f0-bb1c-1ff5f7776479",""],[12040,"cafe",-2317.54,3455.27,0.59406,0.80442,11.28,12.0,15.6,3.34,"피노씨엘","피노씨엘","36f977cb-1b51-429e-9a5b-0e93a7877d2a",""],[20040,"cafe",-693.22,3525.9,0.26608,0.96395,11.95,12.0,15.6,3.68,"에르디","에르디","7ca1ffb6-be1b-42c2-907e-6292ad4256ed",""],[42029,"cafe",3932.93,1164.34,0.19356,0.98109,12.9,9.6,12.6,4.15,"The Coffee","The Coffee Company","0acd6b8b-ea03-472a-a6dc-7e83c7c2931b",""],[41034,"cafe",3644.76,2120.69,0.93395,-0.3574,12.9,12.0,31.0,-0.0,"아티제 서초역점","아티제 서초역점","f6b04aa3-c700-4862-9426-900e53d26e4b",""],[34033,"cafe",2282.46,2102.76,-0.89668,0.44268,12.64,12.0,14.6,3.31,"브란덴부르크","브란덴부르크","45e03f94-03a7-41f7-bd97-2d2444d6a4dd",""],[36034,"cafe",2705.26,2323.27,0.93687,-0.34968,10.01,11.2,9.5,2.7,"Montauk","Montauk","6fbe9fdf-1507-49aa-9e26-e8163198bdd2",""],[44031,"chicken",4355.08,1629.02,-0.93948,0.3426,10.61,10.4,15.6,-1.18,"삼풍치킨","삼풍치킨","52cdfc7b-34f0-46ea-bdb1-4b2905af75bb",""],[36036,"cafe",2670.04,2754.81,-0.8907,0.45459,11.85,12.0,12.6,3.63,"Republic of","Republic of Blue","4a9dffce-aba7-4ac9-b819-0c8c98a15d79",""],[31033,"cafe",1585.38,2030.73,-0.00563,0.99998,10.05,12.0,15.6,2.73,"엔터하츠","엔터하츠","66cf8e5b-2792-473d-a8e9-391e34632c3f",""],[37031,"cafe",2820.49,1523.93,-0.99718,-0.07503,12.9,12.0,15.6,-4.09,"fin.","fin.","a2e965b3-c05d-48fe-b69b-a79d3ca4e575",""],[22041,"chicken",-227.96,3670.77,0.45346,-0.89128,9.63,12.0,15.6,2.21,"경원치킨","경원치킨","f3731ffb-1c30-4fd2-b120-4d67544a1e43",""],[35038,"cafe",2383.21,3139.21,0.45047,0.89279,10.43,10.4,12.6,2.92,"Upset 업셋","Upset 업셋","7184b412-8559-46c0-bf1f-3c91d7df8c97",""],[41032,"cafe",3814.98,1850.1,0.93525,-0.35399,12.03,12.0,15.6,3.71,"Cafemorrow","Cafemorrow","101f3a89-800c-40af-9df1-e259a9615f45",""],[8037,"cafe",-3259.63,2896.49,0.17335,-0.98486,12.44,12.0,15.6,3.92,"메가커피","메가커피","83e8bf16-6329-405a-9d36-b05645ac12de","메가커피"],[8037,"bunsik",-3217.88,2814.36,-0.9955,0.0948,12.9,12.0,50.8,-3.3,"김밥천국","김밥천국","303bd282-f3a8-49e1-9ea0-0bd6086a6232",""],[8036,"cafe",-3186.85,2718.32,0.12675,0.99193,12.9,8.8,44.2,-0.0,"메가커피","메가커피","afbf6ebe-cfe3-493b-b40f-10deeb3a5ec6","메가커피"],[11042,"cafe",-2693.2,3897.42,-0.99904,0.0439,10.56,10.4,12.6,2.98,"메가커피","메가커피","4b995ca6-69bc-4f07-aa16-dec0929b4b7b","메가커피"],[11044,"cafe",-2648.16,4250.25,0.14846,-0.98892,11.32,9.6,17.8,-0.42,"배스킨라빈스","배스킨라빈스","33320951-2d95-4c51-90a3-2f686a6192b7","배스킨라빈스"],[12035,"cafe",-2365.42,2527.33,-0.06671,0.99777,12.9,12.0,37.6,-0.0,"메가커피","메가커피","5d3b54ac-5bea-48e3-8428-23c2e7f06546","메가커피"],[18039,"cafe",-1174.15,3261.67,0.99315,0.11684,12.9,12.0,54.2,1.39,"공차","공차","ce4a2ad3-6518-47b0-86cc-cc367f71e74e","공차"],[17039,"cafe",-1261.06,3213.43,0.11924,-0.99287,12.9,12.0,30.2,-4.15,"이디야커피","이디야커피 서울대입구역점","59598a3b-6241-40e1-8317-dbd0b876cbab","이디야커피"],[22040,"cafe",-377.63,3475.72,-0.47616,0.87936,12.9,9.6,40.9,4.15,"메가커피","메가커피","bada80e8-9f0a-4b7e-9dfc-74719ff9d40f","메가커피"],[26037,"cafe",656.16,2900.79,0.89684,0.44235,11.74,12.0,14.6,-3.57,"배스킨라빈스","배스킨라빈스","7e25f0d0-7240-412b-af47-39c28cbca4b7","배스킨라빈스"],[30036,"cafe",1346.75,2734.05,-0.9989,-0.04694,12.9,12.0,45.2,-0.0,"메가커피","메가커피","3820d4e0-5bfc-46d1-89ee-46d0c75b26ea","메가커피"],[30032,"cafe",1477.68,1749.54,-0.99998,-0.00573,12.9,12.0,50.8,3.03,"메가커피","메가커피","659bbeaa-cb8d-4586-b408-7ac08a577697","메가커피"],[42033,"cafe",3910.32,2068.53,0.87859,-0.47758,12.07,12.0,15.6,-3.73,"메가커피","메가커피","eae20392-689e-4352-b0ac-fc0f6de3fe65","메가커피"],[30040,"cafe",1477.14,3566.3,-0.14575,0.98932,11.68,12.0,15.6,-3.54,"투썸플레이스","투썸플레이스 사당역로데오점","36f3159e-a7a0-49e0-bb85-b11e8c6f4739","투썸플레이스"],[33035,"cafe",2030.81,2520.42,0.3054,0.95222,12.17,12.0,15.6,-3.79,"어보브 더 힐","어보브 더 힐","a65be470-0b4b-4ef6-99b3-d5bd1e389d99",""],[43038,"cafe",4090.43,3013.55,-0.93338,0.35888,12.9,12.0,37.6,-0.0,"아티제","아티제","938b2fcf-d7ee-461c-9591-a3e4e51863e9",""],[10043,"cafe",-2898.55,4179.06,0.92374,0.38302,10.94,10.4,14.6,3.17,"할리스","할리스","3bcec17c-2d3d-4e3f-a73e-146fee968635","할리스"],[28037,"cafe",1028.6,2785.74,0.66995,0.7424,10.03,11.2,21.1,2.71,"Scenery isu","Scenery isu 시너리","ccd3d827-4e2e-40ea-9cad-60f4c9823333",""],[45029,"mart",4554.14,1073.05,-0.78991,-0.61322,12.9,12.0,54.2,-0.0,"emart24","emart24","b2e61306-033f-466a-9102-4c43b0c2c3e9","emart24"],[41034,"mart",3696.55,2221.69,-0.93575,0.35267,12.9,12.0,44.2,-0.02,"세븐일레븐","세븐일레븐 서초역점","b669450e-b202-4cb6-ac48-f5ff428e1d38","세븐일레븐"],[18039,"bunsik",-1055.53,3191.28,0.4108,-0.91172,12.72,12.0,17.8,2.48,"불난떡볶이","불난떡볶이","714a3e2c-c8dc-46b2-9f7e-375f3f93c9e2",""],[29041,"cafe",1238.48,3754.72,0.42525,0.90508,11.68,12.0,28.0,-3.54,"크레이저커피","크레이저커피","f22bce74-6a47-46c9-86eb-30515d648196",""],[34035,"bunsik",2323.1,2399.95,0.89806,-0.43988,12.52,12.0,15.6,3.96,"큰집순대국","큰집순대국","fb608f0e-8756-4899-8600-e2700ee00bd8",""],[44033,"cafe",4272.63,1997.65,0.1331,0.9911,12.9,12.0,48.2,4.15,"오페라빈","오페라빈","43734d05-24cc-463d-9198-03613fbcea6a",""],[38029,"cafe",3165.27,1242.03,0.99992,-0.01302,11.69,9.6,9.5,0.72,"스와니예","스와니예","eda9de73-fac9-4f6e-90f7-3e20507de5f4",""],[19040,"chicken",-896.96,3424.31,-0.94948,-0.31381,10.59,12.0,15.6,-2.99,"닭장맥주 서울대입구점","닭장맥주 서울대입구점","67972c4d-c8e7-4b3c-9c59-19289310b506",""],[41032,"cafe",3664.18,1810.64,0.35035,0.93662,10.67,12.0,9.5,2.62,"101커피컨테이너","101커피컨테이너","a2e6164a-53fd-41a2-8755-60806e6e6632",""],[42034,"bunsik",3816.66,2242.82,0.93255,-0.36104,11.09,12.0,9.5,-3.24,"싸다김밥","싸다김밥","0b912637-66e6-4312-8ed2-3838dd5c61c8",""],[17038,"chicken",-1267.61,3017.17,-0.99137,-0.13112,12.9,12.0,45.2,3.65,"교촌치킨","교촌치킨","abe15805-1ec5-4847-806a-b5b39d998884","교촌치킨"],[20031,"cafe",-685.82,1576.94,0.17137,-0.98521,12.9,12.0,40.9,-3.83,"A Twosome","A Twosome Place","4dd557d4-ecba-400a-8d12-20376cf98b73",""],[45035,"cafe",4503.71,2541.44,-0.57479,-0.8183,12.9,9.6,12.6,4.15,"원디원엠 커피 1d1m","원디원엠 커피 1d1m Coffee","5be40df3-a83c-4327-865a-536316bc2fcd",""],[8036,"cafe",-3214.63,2618.53,0.20621,0.97851,12.9,12.0,69.2,-0.0,"TWOSOME","TWOSOME PLACE","b4dbb10b-6618-4541-8114-ac6589fad1e2",""],[31037,"cafe",1520.77,2952.09,0.0392,-0.99923,11.9,11.2,9.5,3.65,"리요리요커피","리요리요커피","ed543b27-5ff9-4c00-8568-770538241e06",""],[43035,"mart",4137.93,2517.49,0.9367,-0.35013,12.9,12.0,72.2,-4.15,"미니스톱","미니스톱","f55f63ee-e95c-4e22-9917-8bede8604fbf","미니스톱"],[27038,"cafe",707.27,3182.23,-0.50906,0.86073,11.6,12.0,15.6,3.5,"더쌍화커피","더쌍화커피","c9d0ced2-4ff4-4920-82b4-445722b56f82",""],[15039,"cafe",-1650.94,3342.18,0.13557,-0.99077,12.9,12.0,37.6,-4.15,"커피나무 청룡점","커피나무 청룡점","36b7f7c4-c45b-4a4a-9de1-840abb69086f",""],[29036,"cafe",1262.96,2681.13,0.43143,0.90215,11.11,12.0,12.6,-3.25,"할리스","할리스","cdefe08c-b9eb-47fd-8ea3-17e94d7b6751","할리스"],[44035,"mart",4239.74,2511.14,-0.98964,0.14359,12.9,12.0,66.2,-0.0,"CU","CU","a46368cd-309c-4d80-9f79-144ba850e5c1","CU"],[31040,"cafe",1663.16,3560.71,0.98252,0.18617,11.59,10.4,9.5,-0.49,"카페아뜰리에","카페아뜰리에","2ca48de5-56ce-4487-8067-0c5ff809499f",""],[43032,"mart",4092.41,1848.69,0.36828,0.92972,12.9,12.0,44.2,-0.0,"CU","CU","2541763f-63e4-40ea-b8d2-5669a7867215","CU"],[18040,"chicken",-1224.51,3459.7,-0.9886,0.15054,10.29,9.6,21.1,-2.85,"치킨더샵","치킨더샵","22b481bf-c616-42a5-9b71-58db5173b9c0",""],[11035,"chicken",-2551.48,2538.68,0.02977,-0.99956,12.9,8.8,37.4,4.15,"BBQ","BBQ 보라매점","00c0079f-e294-4626-89f1-9e957eb5161f","BBQ"],[21040,"cafe",-466.7,3482.81,0.42586,-0.90479,12.9,12.0,31.0,-0.0,"스타벅스","스타벅스","00d1eb48-b42e-41d8-bcf8-1bc7b7367732","스타벅스"],[44036,"chicken",4284.23,2613.47,0.85276,-0.5223,12.9,12.0,54.2,-0.0,"조가홍닭","조가홍닭","af87dab6-f781-42cd-90e4-8e217b70f26a",""],[37039,"cafe",2912.83,3347.44,-0.88839,0.45909,10.81,11.2,14.6,3.11,"스타벅스","스타벅스 방배역점","3470f5f2-01f7-4eec-81a5-cf6209d1475a","스타벅스"],[34032,"cafe",2184.74,1788.02,0.90861,-0.41765,12.9,12.0,17.8,0.97,"Bamvoo Bakery","Bamvoo Bakery and Brewing","0bdebe7e-8dcf-41b6-97a9-e9f1743ff2c0",""],[36036,"cafe",2561.11,2672.22,-0.88791,0.46002,11.23,10.4,21.1,-3.31,"Vienna Coffee","Vienna Coffee House","faef9652-dbaa-424b-9471-526e05363dd2",""],[24036,"bunsik",233.11,2566.19,-0.71853,0.69549,11.12,12.0,12.6,1.1,"이레분식","이레분식","6eb71abf-15f2-457f-85ae-0aaeb6aeb8a1",""],[25034,"chicken",415.17,2172.97,0.46291,-0.88641,12.9,12.0,60.2,-0.0,"헬로우치킨","헬로우치킨","6cc95903-2279-486b-887a-7321cc4e3a87",""],[43028,"cafe",4019.83,1012.04,-0.98118,0.19312,12.86,12.0,28.0,3.1,"The Coffee","The Coffee Bean & Tea Leaf","386f99cf-ef81-4488-a1ea-67043b400bd2",""],[32030,"cafe",1704.29,1309.93,-0.2012,-0.97955,12.9,12.0,48.2,-4.15,"A Twosome","A Twosome Place","d02e3a16-abe8-4381-96ba-35544e6e5157",""],[29032,"cafe",1124.2,1840.06,-0.61883,0.78553,12.12,12.0,9.5,-3.05,"써니하우스","써니하우스","973af1c5-c408-4009-a3c3-c91049cace22",""],[40040,"cafe",3566.1,3495.29,0.90954,-0.41562,12.9,10.4,77.2,1.04,"할리스","할리스","cd5faecc-5a3d-4f42-b32f-f11ec08d754a","할리스"],[14038,"cafe",-1957.01,3124.67,0.12392,-0.99229,12.9,12.0,12.6,-0.0,"니피커피","니피커피","a22782f1-4639-4694-99ab-1b244f7055ef",""],[12043,"mart",-2395.19,4113.66,0.92842,-0.37153,11.86,12.0,12.6,-2.2,"GS25","GS25 신림신성점","7aacb8d8-df0b-4b1d-a2d1-be38a67fdcc5","GS25"],[37030,"mart",2818.41,1451.56,0.99665,0.08181,12.9,12.0,21.8,-0.0,"CU","CU 서래중앙점","47c4e35c-f1ba-4e82-90ea-3af2c91fb12d","CU"],[42028,"chicken",3972.14,902.6,0.5186,0.85501,12.9,12.0,28.0,-2.67,"교촌치킨","교촌치킨","3e481bd3-2f56-4da3-bb92-1473716b421e","교촌치킨"],[41033,"cafe",3754.2,2029.55,0.93373,-0.35799,12.9,12.0,75.2,-0.0,"KAMONG","KAMONG","29e23ed4-ba30-43d4-95ff-c726490ef45e",""],[32031,"cafe",1732.4,1613.77,0.97752,-0.21084,11.4,11.2,15.6,2.49,"탐앤탐스커피","탐앤탐스커피 방배카페골목점","5f9fc648-8bbe-4477-a0d5-7fc11d671bfa",""],[17035,"mart",-1328.46,2505.28,-0.09018,0.99593,12.9,12.0,64.0,-0.0,"GS25","GS25 봉천동부점","ca685f34-9b11-47bd-b8ef-a3bd399ab1f1","GS25"],[35036,"mart",2395.17,2569.06,-0.45087,-0.89259,12.51,12.0,9.5,3.95,"CU","CU","2788f88d-e753-4995-860a-a3ad3af50326","CU"],[43033,"chicken",4172.52,2106.85,0.99007,-0.14059,12.84,12.0,9.5,3.72,"깐부치킨 교대점","깐부치킨 교대점","aeb67eff-4a1b-48a0-b4c3-ee1835833933",""],[44032,"bunsik",4334.99,1783.75,0.12939,0.99159,12.9,12.0,42.2,-0.0,"김밥천국","김밥천국","68f389c9-ba13-4f2c-99c0-a30f342eb0f5",""],[11045,"chicken",-2534.75,4482.76,-0.99838,-0.05684,12.9,11.2,17.8,1.8,"따로닭 신림 1호점","따로닭 신림 1호점","9927280a-c659-411e-9526-6fe399e6188a",""],[27041,"cafe",670.87,3649.0,0.26846,0.96329,10.8,12.0,17.8,3.1,"풍경달다","풍경달다","bfe7c26a-c06e-43de-9be7-893516248d93",""],[41035,"bunsik",3735.1,2397.97,-0.98522,-0.17127,12.13,12.0,15.6,3.76,"김家네 김밥","김家네 김밥","a9cdd698-dc1b-4b35-82c6-f504464b4e86",""],[9028,"cafe",-3038.2,966.58,-0.56238,-0.82688,12.9,12.0,34.4,4.15,"스타벅스","스타벅스 신대방삼거리역점","9cb878af-a9fa-4159-880d-c4264b1f3106","스타벅스"],[18038,"cafe",-1192.42,3147.28,-0.99151,-0.13006,10.63,10.4,14.6,-3.01,"Coffee The","Coffee The Dream","40bfd49d-dbe7-45b9-ac0e-aae58793b649",""],[34030,"cafe",2326.82,1331.41,-0.94734,-0.32024,12.11,12.0,12.6,3.75,"노베어커피로스터스","노베어커피로스터스 nobear coffee roasters","71c57334-a376-4cfa-8279-3d467eecdca6",""],[11042,"cafe",-2552.92,4006.01,-0.14089,0.99002,12.67,12.0,9.5,2.55,"토마화실-Toma","토마화실-Toma Atelier","d2d7279b-6026-41b7-8f33-cf8e8686cea0",""],[30038,"cafe",1415.38,3026.97,0.99872,0.05062,12.64,11.2,9.5,-0.4,"사보텐 스토어","사보텐 스토어","cdec4dc1-fab6-4bcb-8866-6b70c14670cc",""],[31031,"cafe",1629.19,1566.32,0.03304,-0.99945,12.9,12.0,36.2,4.15,"리라마카롱","리라마카롱","abdc12d8-6687-4e14-8a69-1c96581b1c98",""],[45030,"cafe",4623.71,1347.52,0.89406,-0.44795,12.9,9.6,67.4,1.09,"Stunning","Stunning Coffee Roasters","72a25019-0a17-4277-b601-fc461ccb231e",""],[8040,"mart",-3180.23,3496.2,-0.0277,0.99962,11.31,9.6,12.6,0.56,"emart24","emart24","5a0f0566-08e7-4898-a66a-df220e47a289","emart24"],[10044,"cafe",-2866.4,4262.75,0.89119,0.45363,12.47,12.0,15.6,-3.94,"메가커피","메가커피","d05224cb-bf36-4c24-a4d7-58966ce2fcc8","메가커피"],[10042,"mart",-2755.16,4011.81,-0.19259,0.98128,11.39,11.2,9.5,-1.6,"emart24","emart24","f45e441f-9962-4cb0-9895-9309b792b24e","emart24"],[12044,"bunsik",-2381.53,4295.05,-0.00468,-0.99999,12.9,11.2,21.1,-0.0,"바로김밥","바로김밥","da86b755-6a9b-4bb0-86cc-a93d5dbfa98a",""],[14039,"cafe",-1974.93,3273.16,-0.13343,0.99106,10.27,11.2,31.0,-0.08,"메가커피","메가커피","cc8f6490-1196-45d2-a166-97a94da367da","메가커피"],[19039,"chicken",-826.87,3299.26,0.44297,-0.89653,12.9,12.0,37.6,-0.0,"BBQ","BBQ","f556c9b9-5e2d-49a2-a2c6-3979728aa2a5","BBQ"],[29040,"mart",1106.14,3558.52,0.00051,-1.0,12.9,12.0,30.2,-4.15,"emart24","emart24","5d61dcde-9237-4476-84ac-dd724587a547","emart24"],[30038,"mart",1325.4,3061.37,0.04663,-0.99891,11.62,11.2,15.6,-3.51,"emart24","emart24","67a29b2f-add2-4c18-a3d4-778f94dd37db","emart24"],[32036,"cafe",1725.26,2637.92,0.9959,-0.09045,10.23,10.4,15.6,-2.82,"메가커피","메가커피","0cab7db8-ecad-45ba-b373-4403e5580a00","메가커피"],[34034,"mart",2281.13,2322.78,0.89055,-0.45489,10.33,11.2,15.6,-2.59,"emart24","emart24","7019a677-87ff-492d-aad2-901d90971a59","emart24"],[40038,"chicken",3401.98,3006.66,-0.9453,0.3262,12.9,8.8,37.6,2.03,"BBQ","BBQ","eba30fe6-6cbd-438b-a61a-a3ce28660348","BBQ"],[42038,"mart",3995.33,3077.15,0.33846,0.94098,10.42,10.4,12.6,-2.91,"emart24","emart24","289fe687-3d91-45ed-83b3-49748dfc04f6","emart24"],[45036,"cafe",4605.41,2716.22,0.89939,-0.43715,12.9,12.0,48.2,-0.0,"메가커피","메가커피","badbd2de-15ab-4f86-95fd-52acfce112a1","메가커피"],[43033,"chicken",4071.32,1963.57,-0.45733,-0.8893,10.44,12.0,15.6,2.92,"보드람치킨","보드람치킨","bd175458-2837-4ce5-aaa2-f2eadec6cdde",""],[29041,"cafe",1090.57,3710.39,-0.01244,-0.99992,9.85,12.0,28.0,-2.56,"serious","serious coffee","63f8ffd9-d078-43dc-9569-d2e3bc8ef158",""],[41033,"cafe",3797.21,1918.58,-0.37139,-0.92848,12.9,12.0,44.2,0.06,"카페 솔라뷰","카페 솔라뷰","1240a2ab-6fde-4fa1-bab0-9499de9becde",""],[8029,"bunsik",-3313.74,1115.97,-0.08839,0.99609,12.9,12.0,21.8,-4.15,"매콤달콤떡볶이","매콤달콤떡볶이","bcd4e40e-14cd-40ce-a7b5-78eebb6012c6",""],[8029,"cafe",-3175.21,1124.15,-0.05045,-0.99873,11.09,12.0,34.4,-3.25,"Twosome","Twosome Place","9e83cd16-36f6-4ba2-863c-7ac1bd94d4af",""],[9028,"bunsik",-3090.54,1072.15,0.47989,0.87733,12.9,10.4,34.4,4.15,"소문난순대국","소문난순대국","54f863fa-950c-495b-8ec3-43bfecc0d19f",""],[9029,"mart",-3065.38,1145.22,0.12665,0.99195,11.16,8.8,15.6,-2.42,"CU","CU","c5cd697f-f4ea-4bb3-a996-a573e1772af0","CU"],[10029,"cafe",-2887.57,1112.6,-0.7489,0.66268,12.9,12.0,21.8,-0.0,"백억커피","백억커피","4b029702-becb-4ec8-bc9c-981e4459d9ed",""],[10036,"mart",-2829.33,2622.68,0.01456,-0.99989,9.7,11.2,15.6,-2.55,"GS25","GS25","725236bd-6326-4a51-92ca-f7f3c8470033","GS25"],[8038,"bunsik",-3231.97,2971.44,0.99711,-0.07592,12.18,9.6,21.1,-3.79,"죠스떡볶이","죠스떡볶이","19d176f9-136b-46cb-a69d-63198be0189d",""],[9045,"mart",-3027.97,4575.02,-0.39919,0.91687,11.3,11.2,14.6,3.35,"CU","CU","dbcd3c77-90ca-4faa-84f0-b65a6d416e80","CU"],[10042,"cafe",-2892.84,3998.46,-0.33504,-0.9422,11.16,12.0,21.1,-0.89,"가빈","가빈","de42bc5f-665e-4a65-aa6e-1365e00c1cad",""],[10044,"cafe",-2713.93,4278.71,0.04064,0.99917,11.21,12.0,15.6,3.3,"A TWOSOME","A TWOSOME PLACE","a50ce48b-ca3a-4c02-ba3a-5225e57e7e8a",""],[11041,"chicken",-2538.59,3624.14,0.9959,0.09046,11.45,11.2,17.8,-3.42,"청년치킨","청년치킨","bcc1a194-28e2-4720-908d-ca12680d4aef",""],[11044,"mart",-2562.23,4265.37,0.14801,-0.98899,11.29,12.0,31.0,0.0,"CU","CU","5af89284-8964-4975-9961-66e5354b92ee","CU"],[12043,"mart",-2485.35,4156.26,0.38583,0.92257,11.06,11.2,12.6,-1.08,"CU","CU","0d312b0a-9f94-4849-84d9-a3467ab23d64","CU"],[11041,"chicken",-2520.99,3798.42,0.69381,-0.72016,9.65,10.4,15.6,-2.52,"굽네치킨","굽네치킨","68a94698-0dce-4d3a-8117-a986b7a0bab6","굽네치킨"],[11037,"mart",-2510.09,2870.5,0.50616,-0.86244,10.54,10.4,12.6,-2.97,"GS25","GS25","20f82f51-8750-445b-9963-f0a0afc5b4b3","GS25"],[12037,"mart",-2398.06,2917.81,-0.49189,0.87066,11.07,11.2,15.6,-0.9,"세븐일레븐","세븐일레븐","f7fe795e-cf62-4c23-b5d5-c5a5ae90ed57","세븐일레븐"],[13037,"mart",-2247.91,2848.99,0.86532,0.50122,10.19,11.2,9.5,-1.56,"CU","CU","f8cb4cce-84c2-4c55-81f4-28a489158a1f","CU"],[12036,"cafe",-2367.24,2669.89,0.50119,-0.86534,9.84,12.0,15.6,2.62,"Attract","Attract coffee","36c5881f-a3af-42ba-a78c-988af55764ea",""],[11037,"mart",-2579.6,2782.13,-0.45504,0.89047,11.14,11.2,21.1,-1.83,"CU","CU 남부순환로점","859d8cd2-dfd7-4c15-8584-3993bd10f0d7","CU"],[15035,"chicken",-1787.65,2441.99,-0.08764,0.99615,12.9,8.8,69.2,4.15,"바삭치킨","바삭치킨","4b114676-e641-4ec3-9fb3-bbbccc235135",""],[13038,"cafe",-2140.28,2983.28,0.15001,-0.98868,10.8,12.0,17.8,-0.45,"스타벅스","스타벅스","b0989e92-c5bf-4701-bf73-ff405fc0716c","스타벅스"],[13037,"chicken",-2127.09,2904.74,-0.98659,-0.16322,10.37,12.0,12.6,-2.88,"서울닭튀김","서울닭튀김","016ce987-7574-48cd-a4a1-9116c38113b4",""],[14037,"chicken",-2001.48,2941.71,-0.99291,-0.11883,11.94,12.0,12.6,-3.65,"보드람치킨","보드람치킨","e8d2da38-853b-4b3d-8113-464fe3c1da6c",""],[13044,"mart",-2215.74,4282.28,0.99723,-0.0744,12.9,12.0,34.4,2.3,"CU","CU","418dc793-cfde-4564-9cde-4f4254f49009","CU"],[17038,"mart",-1333.52,3137.1,-0.13329,0.99108,12.9,12.0,60.2,-1.5,"GS25","GS25 관악봉천점","2d6ad3c3-9849-4d8d-b214-89e5dec6c0b6","GS25"],[17036,"cafe",-1230.4,2744.69,0.51534,-0.85698,11.55,11.2,9.5,3.1,"카페 루바토","카페 루바토","b7e88e95-15ad-464d-bf89-a9f9906064a2",""],[17028,"bunsik",-1346.04,1048.17,-0.83148,0.55555,10.24,10.4,17.8,-2.82,"기절초풍 왕순대","기절초풍 왕순대 상도직영점","a193227b-8b0d-4df5-8360-3016b8df95c9",""],[18030,"mart",-1208.93,1346.81,-0.8191,0.57365,12.9,10.4,50.8,0.12,"Curves","Curves","94aec25f-6e3a-4ff0-9009-fa42396b25f4",""],[21034,"mart",-602.16,2306.12,-0.11663,0.99318,12.9,12.0,45.2,-0.0,"GS25","GS25","bfbf7a2f-5b6c-49bf-8772-78d91fc71832","GS25"],[19031,"bunsik",-817.21,1585.96,-0.2762,0.9611,10.12,12.0,15.6,-1.79,"신의주 찹쌀순대","신의주 찹쌀순대","baed672e-89dd-431b-845b-e18295f07b1b",""],[19031,"cafe",-1004.56,1516.77,0.21447,-0.97673,12.9,9.6,40.9,-4.15,"스타벅스","스타벅스","fc496b19-ffd9-4f2f-a8dd-124741089d53","스타벅스"],[19039,"cafe",-907.71,3334.51,0.52559,-0.85074,12.9,10.4,21.1,-4.15,"디저트39","디저트39","13cad575-4f7e-4956-8914-e10088c53534",""],[20040,"cafe",-618.35,3445.52,-0.44376,0.89615,10.98,12.0,21.1,-3.19,"Larchmont","Larchmont","6eacb41e-20fd-4627-bbb8-156dcec6fdb0",""],[20041,"mart",-604.13,3775.32,0.99988,-0.01532,12.9,12.0,48.2,1.45,"CU","CU","be38ed5c-bf82-49bd-b95d-da7946891081","CU"],[22041,"cafe",-321.64,3793.36,-0.61348,0.78971,11.43,12.0,17.8,3.41,"하이레인커피","하이레인커피","08ac15c0-988e-4afc-b2fc-d8f91d6bed91",""],[26037,"cafe",557.07,2789.2,-0.94565,0.32518,10.78,10.4,12.6,3.09,"스타벅스","스타벅스","f5526046-8feb-4b58-9bef-966e2a16eb7c","스타벅스"],[26038,"cafe",533.21,3043.02,0.87279,0.48809,12.55,9.6,9.5,-1.03,"이공커피","이공커피","6ed2acf4-06cd-4b00-add0-a041e40e8f1b",""],[28040,"mart",1056.89,3484.35,-0.0988,0.99511,12.05,12.0,9.5,3.73,"CU","CU","cb622255-4e51-44fd-b352-a0b473c98c65","CU"],[28040,"bunsik",1004.71,3563.07,-0.99961,-0.02809,12.22,12.0,15.6,2.12,"담소소사골순대","담소소사골순대","3aafa498-d005-4c76-b10f-0b891a0f196b",""],[28041,"mart",1001.44,3645.24,-0.99838,0.05695,10.29,11.2,17.8,-1.73,"GS25","GS25","cb11117f-56f3-48dd-aa4e-27309c95c0f6","GS25"],[27042,"bunsik",833.77,3933.47,0.7518,0.65939,12.9,12.0,15.6,0.99,"삼원 소문난순대국","삼원 소문난순대국","d03520e3-9607-4418-8004-18672b888f74",""],[27042,"cafe",679.97,3805.98,0.65462,-0.75596,10.35,11.2,12.6,2.88,"카페 드 뮤르뮤르","카페 드 뮤르뮤르","b5544acf-99e6-4d8c-ad01-242304744dc0",""],[28037,"cafe",1042.74,2942.92,0.99504,0.0995,11.26,12.0,15.6,-2.95,"카페 쓰루","카페 쓰루","ede3fc93-c01b-4f8b-91bb-d459b77aa39e",""],[29037,"cafe",1279.34,2785.16,0.04725,-0.99888,12.9,12.0,15.6,1.58,"매머드익스프레스","매머드익스프레스 이수자이점","945b3dd9-29ed-4bee-a4d6-87791ac73786",""],[30037,"cafe",1418.2,2911.94,0.99876,0.04981,10.84,10.4,15.6,0.67,"스타벅스","스타벅스","2e17e766-e5f2-4725-a133-620597db20c2","스타벅스"],[30035,"cafe",1348.05,2420.62,0.02245,-0.99975,10.98,12.0,12.6,0.48,"스타벅스","스타벅스","8260e1fd-a511-478f-8719-9160a24f0035","스타벅스"],[29034,"cafe",1270.82,2323.93,-0.96734,-0.25349,11.63,12.0,9.5,3.51,"정애맛담","정애맛담","00f1e0e8-c7b8-4f01-84e9-8c472700e067",""],[31030,"mart",1565.0,1429.98,0.01544,-0.99988,10.41,11.2,12.6,0.56,"CU","CU","63ee126e-cde7-46c3-a4ef-57668b3ed941","CU"],[31030,"cafe",1694.53,1443.25,0.9729,-0.23123,9.82,10.4,12.6,-2.61,"방배카페골목 공영주차장","방배카페골목 공영주차장","8f8d76f0-7006-43c9-aca9-de88b4537988",""],[31032,"cafe",1682.55,1712.07,0.03221,-0.99948,9.96,9.6,9.5,-2.68,"카페촌 포장마차","카페촌 포장마차","bc742bec-d1da-4d0f-9935-d2bb11a018b0",""],[30034,"bunsik",1448.19,2316.92,0.34295,-0.93935,11.36,10.4,21.1,-2.22,"신전떡볶이","신전떡볶이","82f9ad6f-cb3b-487e-bbba-d7f142553b7a",""],[30035,"bunsik",1474.98,2404.36,0.99901,0.04455,11.52,12.0,12.6,-3.46,"시골순대국","시골순대국","83474526-4e34-49bb-b3f8-42d2b41e04df",""],[30037,"cafe",1427.75,2781.38,0.99769,0.06793,11.18,11.2,12.6,-3.29,"비엔나커피하우스","비엔나커피하우스","db997c1e-d728-4cf3-b6b8-254194563201",""],[31039,"mart",1550.23,3203.07,0.99909,0.04272,9.7,11.2,9.5,0.94,"CU","CU","7bcbcb74-e136-4230-920f-60a6fe5a4884","CU"],[31036,"mart",1644.49,2633.62,-0.13893,-0.9903,11.78,12.0,15.6,3.59,"GS25","GS25 이수역점","c8eeff1d-7290-4288-9f5c-f7e7197b2bcf","GS25"],[31040,"cafe",1561.69,3384.59,0.04985,-0.99876,10.63,9.6,15.6,-3.02,"위베이브베이크샵","위베이브베이크샵","4506e89c-5dcb-433a-b350-28e9e2d26f56",""],[30040,"chicken",1313.67,3421.34,-0.04687,0.9989,10.28,10.4,15.6,-2.84,"명인시골통닭","명인시골통닭","98302aa4-6384-4e14-92f6-2799d8160459",""],[29040,"mart",1245.48,3542.12,-0.04041,0.99918,11.28,11.2,9.5,-3.34,"GS25","GS25","d006454f-b103-43b9-9958-bb0c162122e5","GS25"],[32034,"mart",1872.75,2208.93,-0.44495,-0.89555,11.78,12.0,9.5,3.59,"GS25","GS25","e1a5838f-e4fc-49e5-a6f7-f86c9be44769","GS25"],[32032,"chicken",1776.64,1781.48,0.97849,-0.2063,9.77,10.4,15.6,2.59,"푸라닭","푸라닭","2547cae1-5d37-49c6-b83e-6a9077abcb40",""],[32035,"mart",1752.34,2348.96,-0.89285,0.45035,10.88,10.4,9.5,0.24,"CU","CU","3faa701a-95a3-44b1-9503-9f1b15cca31d","CU"],[32031,"mart",1788.31,1552.79,-0.21267,-0.97712,11.34,10.4,9.5,-2.76,"CU","CU","3729e71d-e60f-4220-8625-1818ea32b234","CU"],[33031,"bunsik",2072.28,1675.33,-0.89297,0.45013,11.75,12.0,14.6,-3.58,"황미김밥상회","황미김밥상회","c5014515-8cda-4db7-b0f8-5e1489a9f2e3",""],[34034,"cafe",2246.88,2165.46,-0.43918,-0.8984,12.38,12.0,15.6,-3.89,"카페인중독","카페인중독","216ca1e8-edcf-4967-b32b-6e03530b35e9",""],[34033,"cafe",2185.23,1959.13,0.89391,-0.44825,10.93,10.4,17.8,2.6,"스타벅스","스타벅스","badf25ef-3ceb-4928-8601-0773880adfd7","스타벅스"],[33032,"chicken",2121.96,1857.01,-0.4532,-0.89141,10.74,11.2,9.5,-0.11,"가마치 통닭","가마치 통닭","4de018c3-1f14-4bee-a175-bcece3679ab2",""],[33032,"mart",1976.47,1887.94,0.89443,-0.44721,11.16,10.4,15.6,3.28,"세븐일레븐","세븐일레븐","88274254-8101-4869-923f-a9fed395436a","세븐일레븐"],[33033,"cafe",2026.91,1979.37,-0.44629,-0.89489,12.9,12.0,36.2,-0.0,"Nobear Coffee","Nobear Coffee Roasters","bd699ca1-3efb-484f-a65c-922bb2d5fab6",""],[34038,"cafe",2302.18,3047.62,0.8935,-0.44907,12.32,11.2,12.6,3.78,"Sweet Doux","Sweet Doux","9da49a21-1444-4753-9567-2b0d911e3bc4",""],[34037,"cafe",2302.07,2838.9,-0.89349,0.44909,10.07,8.8,9.5,1.04,"라너스커피","라너스커피","91635bac-6e68-4c0c-8634-ad7046b91948",""],[35037,"mart",2471.04,2819.02,0.89191,-0.45221,9.79,12.0,9.5,0.54,"CU","CU 방배원점","fdc2f90c-162d-4d55-a88b-a46781118625","CU"],[35035,"chicken",2467.02,2403.73,-0.4371,-0.89941,12.49,12.0,15.6,-3.49,"미미치킨","미미치킨","120964a7-cfdb-435c-a5aa-a0b5a030780b",""],[36033,"cafe",2574.66,2032.11,0.89788,-0.44024,12.05,12.0,12.6,3.73,"MUEND","MUEND","9b0a9049-ee29-4492-9418-b38ea1637a78",""],[36037,"mart",2621.62,2901.57,0.44751,0.89428,12.74,12.0,15.6,4.07,"CU","CU","022f29ec-62df-4da4-a966-248bdb7117cb","CU"],[36038,"cafe",2570.52,3077.68,0.45486,0.89056,11.93,10.4,12.6,3.67,"오브시에","오브시에","dcfd7165-97f9-4e18-92d8-f2e28cf910fe",""],[36039,"cafe",2614.98,3214.8,-0.92594,0.37766,9.83,10.4,9.5,2.62,"카페 사과나무","카페 사과나무","6b0070a7-0ce9-444b-b695-6a7abe6e2e44",""],[36038,"mart",2706.32,3105.73,0.44241,0.89681,12.74,12.0,14.6,-4.07,"세븐일레븐","세븐일레븐","84986b9f-1a80-45bb-9c4e-117e78ca1f61","세븐일레븐"],[36037,"mart",2681.37,2958.06,0.89647,-0.4431,11.07,11.2,14.6,3.23,"세븐일레븐","세븐일레븐","481d35ff-2261-4d15-8c27-c8f0ead600c9","세븐일레븐"],[37030,"bunsik",2824.56,1307.49,0.99872,0.05068,10.84,12.0,9.5,-0.41,"옛날 가마솥 순대","옛날 가마솥 순대","dca44588-f99e-48c9-93fd-5c6805852618",""],[37029,"bunsik",2834.05,1146.52,0.99912,0.04195,12.27,10.4,15.6,-3.84,"서래분식","서래분식","ab46b19f-8928-45a1-81d8-995a08237bbd",""],[38029,"mart",2982.79,1109.53,0.05364,0.99856,11.52,12.0,18.8,-2.15,"CU","CU","dec4f8e0-0bb7-4ef3-859a-3e986074fbf0","CU"],[37029,"cafe",2964.86,1203.07,0.07443,-0.99723,12.9,12.0,30.2,-1.94,"스노우망고","스노우망고","fed03a74-3ed3-4d70-95e7-1f025b291b02",""],[38031,"mart",2987.33,1605.62,-0.08801,0.99612,12.9,12.0,15.6,1.0,"CU","CU","0ff9e30b-e030-444d-803e-da44b6243f78","CU"],[38030,"mart",3040.12,1341.66,-0.44069,-0.89766,12.9,11.2,15.6,-0.0,"GS25","GS25","50ca7ac5-0e18-419c-8181-132dfc77526f","GS25"],[38031,"cafe",3080.53,1703.38,0.91276,-0.4085,11.2,12.0,15.6,-3.3,"Juliette","Juliette","0ae77875-be9f-481b-828b-529dc615a2c8",""],[39035,"cafe",3371.38,2504.95,0.1345,-0.99091,12.9,8.8,40.9,-0.0,"오페라빈","오페라빈","25e300ab-046e-4a70-93c7-477890a36065",""],[39037,"cafe",3346.89,2949.88,0.23005,0.97318,12.61,10.4,21.1,-2.64,"TOM N TOMS","TOM N TOMS COFFEE","21fd5722-d6c4-43ca-8b74-48595921d401",""],[40039,"mart",3506.63,3279.24,-0.92882,0.37054,11.54,12.0,34.4,0.79,"GS25","GS25","511a1dbf-c295-4b96-a22a-01f0c757b320","GS25"],[40037,"cafe",3560.64,2922.31,-0.23395,-0.97225,11.2,12.0,40.9,3.3,"떼르조나","떼르조나","29a67a10-1408-40d1-b398-5dd016b7c265",""],[42034,"cafe",3821.35,2336.46,-0.9249,0.3802,12.29,12.0,17.8,1.3,"호미커피","호미커피","5ef1fda7-1f8b-4736-b3f4-b2917761137f",""],[41038,"chicken",3714.36,3109.23,0.01688,0.99986,12.9,12.0,30.2,2.43,"바른 치킨","바른 치킨","7897456c-eee4-4dbb-8f29-fdef7500d68a",""],[43037,"mart",4070.92,2876.31,-0.93284,0.36029,10.14,10.4,12.6,2.77,"GS25","GS25","993ff1f0-7aa7-4183-8305-1800c30a0836","GS25"],[43036,"cafe",4086.37,2702.56,-0.97569,0.21914,12.9,12.0,45.2,4.15,"블루샥","블루샥","cc5ee8c2-73ff-4afd-91ca-0f53b4258b97",""],[43035,"mart",4087.39,2375.42,0.93778,-0.34723,10.95,11.2,12.6,-0.86,"GS25","GS25","f9536503-8217-4640-9b43-cecbdf43f8cc","GS25"],[42035,"cafe",3981.44,2457.21,-0.34643,-0.93808,12.9,12.0,103.6,-0.0,"매머드익스프레스","매머드익스프레스","3566475c-9415-4fb0-a52a-2c94a0161643",""],[42032,"cafe",3992.04,1797.01,0.32968,0.94409,12.9,12.0,50.8,-0.0,"메가커피","메가커피","e8d4763d-3945-4594-8396-891140668714","메가커피"],[43029,"cafe",4131.06,1114.03,-0.17906,-0.98384,12.9,12.0,93.8,-0.0,"A TWOSOME","A TWOSOME PLACE","2cac6eeb-f02d-4a34-af9d-498fbee3e937",""],[43032,"bunsik",4093.79,1714.26,-0.34813,-0.93745,12.9,9.6,44.2,0.21,"평안도순대국감자탕","평안도순대국감자탕","a17fcadc-5ce9-46e5-92b7-4580075e6dc0",""],[43031,"cafe",4180.46,1535.13,0.20438,0.97889,12.9,12.0,37.6,0.6,"The Coffee","The Coffee Bean & Tea Leaf","fb1c0fc0-53bc-40af-b312-c74422d4171b",""],[43030,"bunsik",4197.71,1419.1,0.96804,-0.25079,12.9,9.6,48.2,3.52,"인하순대국","인하순대국","e7d7a6f0-c5fe-4759-afe1-5921be44aec7",""],[45032,"chicken",4475.21,1750.14,0.38787,0.92172,11.18,12.0,40.9,-3.29,"교촌치킨","교촌치킨","be8864c0-40d2-41f0-8fb3-6a6318716036","교촌치킨"],[45033,"mart",4454.88,1965.08,0.13977,0.99018,12.14,9.6,9.5,-3.34,"세븐일레븐","세븐일레븐","ddf0e21e-d425-4312-b3f6-82cd3bcf2fe4","세븐일레븐"],[44034,"chicken",4418.5,2288.37,-0.34254,-0.9395,12.9,12.0,40.9,-0.0,"압구정 치퀸","압구정 치퀸","c908fcbd-6fd0-41fe-a10c-53d3be1e7a1a",""],[43034,"cafe",4233.95,2180.52,0.98868,-0.15001,11.13,10.4,21.1,-3.27,"이디야커피","이디야커피","46d551da-b4bd-4f52-a03b-205f21699b91","이디야커피"],[44035,"mart",4251.17,2426.71,0.13012,0.9915,10.93,12.0,37.6,3.16,"GS25","GS25","b40c7d83-d6e3-4fbc-84f3-64c43dd2d677","GS25"],[44038,"cafe",4267.59,3098.72,-0.9271,-0.37483,12.9,8.8,40.9,-0.0,"공차","공차","73353fda-8099-4261-84cf-f2994cc98ca5","공차"],[45032,"cafe",4559.19,1738.16,0.93049,-0.36633,12.69,12.0,21.2,4.05,"수프레모 커피공방","수프레모 커피공방","d7fbb217-f67d-4bd3-bdb1-f67e78ba129d",""],[44038,"cafe",4284.42,2977.01,0.08181,-0.99665,10.16,12.0,45.2,-2.14,"신사동","신사동","1f3f0d8c-120e-40df-9454-9108e59c683e",""],[31038,"cafe",1543.31,3035.06,-0.05147,0.99867,12.9,12.0,57.4,-0.0,"dessert__dan","dessert__danmi","ebd97652-6243-439b-bc42-dbd167668e20",""],[16033,"cafe",-1647.06,2020.55,-0.98239,-0.18683,12.9,12.0,15.2,0.58,"퍼피앤커피 신림동","퍼피앤커피 신림동 애견카페","f5ae98ec-aac6-4a97-b816-60d9db30f9bc",""],[16034,"cafe",-1631.32,2159.79,0.98573,0.16834,10.09,8.8,17.8,2.75,"쿡스나인","쿡스나인","f1bad9f1-7214-4e77-9dc2-aeaca7a75bb7",""],[8039,"cafe",-3268.66,3334.62,0.4626,-0.88656,12.9,12.0,37.4,-4.15,"플로레스타229","플로레스타229","5004762f-97a7-4e87-836c-8104015862d4",""],[35039,"cafe",2370.76,3236.29,0.45601,0.88998,11.2,12.0,17.8,-3.3,"BIG APPLE","BIG APPLE","5ea536bf-6901-4757-a8a6-d5092d2c91d8",""],[13030,"cafe",-2163.98,1299.59,0.66907,0.7432,9.79,12.0,15.6,2.59,"투썸플레이스","투썸플레이스 의정부중앙로점","95fafd9f-dea9-43b1-9f92-0f64af271888","투썸플레이스"],[36035,"mart",2608.33,2374.29,0.8901,-0.45576,11.07,11.2,12.6,-3.24,"GS25","GS25 방배내방점","c1741005-7c02-4756-af09-b89ec57a8db8","GS25"],[42028,"cafe",3862.3,968.46,1.0,-0.00291,12.9,12.0,40.9,-0.0,"필드커피 Filled","필드커피 Filled Coffee","1b150163-1f58-4d6c-a450-6a2f08526890",""],[40038,"cafe",3532.96,3052.92,-0.99897,-0.04548,11.27,9.6,15.6,-3.34,"지유명차 서초점","지유명차 서초점","23e5266e-c972-4a7d-ab64-418fa3c704a5",""],[12035,"chicken",-2288.52,2532.38,-0.03915,0.99923,10.13,12.0,21.1,2.76,"양계장집아들은천점","양계장집아들은천점","52ae78be-7d0c-4986-b780-c4fee598d1f6",""],[34029,"cafe",2225.77,1258.8,-0.99985,-0.01716,12.22,12.0,21.1,-3.81,"Oliversweet","Oliversweet","73d55ce7-d4cb-4218-b9ff-9d7cdac111e5",""],[25036,"mart",320.97,2654.45,0.72688,0.68676,12.36,12.0,14.6,1.94,"GS25","GS25","27b7a2d4-8433-4353-89b6-307726cb38f9","GS25"]];
const SGN_BRC={"스타벅스":["#00704a","#ffffff","#ffffff"],"배스킨라빈스":["#ff4f9a","#ffffff","#5a2d1a"],"이디야커피":["#1b3b6f","#ffffff","#d8b46a"],"CU":["#652d8f","#ffffff","#a9d24a"],"할리스":["#b5172c","#ffffff","#ffffff"],"GS25":["#0b72bb","#ffffff","#00c3e0"],"bhc":["#f47920","#ffffff","#ffffff"],"BBQ":["#c8102e","#ffffff","#ffffff"],"메가커피":["#ffd400","#3a2a12","#3a2a12"],"공차":["#b2002d","#ffffff","#ffffff"],"투썸플레이스":["#c8102e","#ffffff","#ffffff"],"emart24":["#ffb81c","#2b2b2b","#2b2b2b"],"세븐일레븐":["#00754a","#ffffff","#ee2737"],"교촌치킨":["#1a1a1a","#e0b252","#e0b252"],"미니스톱":["#004aad","#ffffff","#f6d400"],"굽네치킨":["#d71920","#ffffff","#ffffff"]};
const SGN_OFF=/nosgn/.test(location.hash);
const SGN_TILE=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,12,5,1,14,11,5,8];
const SGN_FI=new Map();
function sgnFacIdx(tk){let m=SGN_FI.get(tk);if(m===undefined){m=null;const a=SGN_FAC[tk];if(a){m=new Map();for(const r of a)m.set(r[0]*1024+r[1],r[2]);}SGN_FI.set(tk,m);}return m;}
function sgnWall(Cq,bk,i,xa,za,rx,rz,L,h,u,vo,store){
  if(SGN_OFF)return false;const m=sgnFacIdx(Cq.ci*1000+Cq.cj);const segs=(m&&m.get(bk*1024+i))||(typeof intWallSegs==='function'?intWallSegs(Cq,bk,i):null);if(!segs)return false;
  const wm=LB('wall'),sm=LB('rstore'),st=LB('stat'),us=1/12,vs=1/24,H=4.2-SIDE_H,ox=-rz*0.03,oz=rx*0.03;
  wm.face(xa,4.2,za,rx,0,rz,0,1,0,L,h-4.2,_rTint,us,vs,u,vo+4.2*vs);
  const tile=(a,b,t)=>{const w=b-a;if(w<0.3)return;const n=Math.max(1,Math.round(w/5.4)),uw=w/n,col=t&3,row=t>>2;
    for(let q=0;q<n;q++)sm.face(xa+rx*(a+uw*q)+ox,SIDE_H,za+rz*(a+uw*q)+oz,rx,0,rz,0,1,0,uw,H,t>14?WHITE:sgxC(xa+rx*(a+uw*(q+.5)),za+rz*(a+uw*(q+.5)),32+t),0.246/uw,0.244/H,col*0.25+0.002,1-(row+1)*0.25+0.003);};
  const awn=(a,b)=>{if(b-a>0.3)st.face(xa+rx*a-rz*0.6,4.15,za+rz*a+rx*0.6,rx,0,rz,rz,0,-rx,b-a,0.6,RC_AWN);};
  const gap=(a,b)=>{if(b-a<0.02)return;if(store){tile(a,b,15);awn(a,b);}else wm.face(xa+rx*a,0,za+rz*a,rx,0,rz,0,1,0,b-a,4.2,_rTint,us,vs,u+a*us,vo);};
  const gapc=(a,b)=>typeof intGapCut==='function'?intGapCut(Cq,bk,i,a,b,gap):gap(a,b);
  let s=0;for(const r of segs){const a=r[0]/10,b=r[1]/10;gapc(s,a);if(r[2]>=0&&!(typeof intHole==='function'&&intHole(Cq,bk,i,a,b))){tile(a,b,SGN_TILE[r[2]]);awn(a,b);sgxSeg(Cq,xa,za,rx,rz,a,b,SGN_TILE[r[2]]);if(CUR&&CUR.doors&&!CUR.lod&&SGN_TILE[r[2]]<15){const n=Math.max(1,Math.round((b-a)/5.4)),uw=(b-a)/n;for(let q=0;q<n;q++){const c=a+uw*(q+0.5);CUR.doors.push(xa+rx*c-rz,za+rz*c+rx,-rz,rx,32+SGN_TILE[r[2]],uw);}}}s=Math.max(s,b);}
  gapc(s,L);return true;}
const sgnLum=h=>{const n=parseInt(h.slice(1),16);return ((n>>16)*0.3+(n>>8&255)*0.59+(n&255)*0.11)/255;};
const SGN_SHTK=(()=>{const m=new Map();for(const s of SGN_SHOPS){let L=m.get(s[0]);if(!L)m.set(s[0],L=[]);L.push(s);}return m;})();
function sgnRectHit(b,cx,cz,hu,hv,Tx,Tz,Nx,Nz){   // 상자(Body)와 가게 자리(회전 사각형) 겹침 (분리축)
  const c=Math.cos(b.a),s=Math.sin(b.a),A=[[c,-s],[s,c]],dx=b.x-cx,dz=b.z-cz;
  for(const [ax,az] of [[Tx,Tz],[Nx,Nz],...A]){const pb=Math.abs(A[0][0]*ax+A[0][1]*az)*b.hw+Math.abs(A[1][0]*ax+A[1][1]*az)*b.hl,ps=Math.abs(Tx*ax+Tz*az)*hu+Math.abs(Nx*ax+Nz*az)*hv;
    if(Math.abs(dx*ax+dz*az)>pb+ps-0.02)return false;}return true;}
function sgnTileShops(Cq){if(SGN_OFF||!CUR||CUR.lod)return;const L=SGN_SHTK.get(Cq.ci*1000+Cq.cj);if(L)for(const s of L)if(!schAt(s[2]-s[4]*2,s[3]-s[5]*2))sgnGenShop(s);}
function sgnGenShop(s){
  const [tk,key,Fx,Fz,Nx,Nz,Lf,Db,h,door,disp,name,id,brand]=s,T0=SHOP_T.find(t=>t.key===key);if(!T0)return;
  const C=CUR,W=!!C.shopsOut;   // 일꾼: 만든 것을 기록만 한다 / 화면 쪽: 바로 붙인다
  const Tx=-Nz,Tz=Nx,As=Math.atan2(-Nx,-Nz),A0=Math.atan2(Nx,Nz),cx=Fx-Nx*Db/2,cz=Fz-Nz*Db/2;
  // 1) 실제 건물 충돌 상자에서 가게 자리를 뺀다 (가게 방향에 맞춘 조각들)
  const hit=C.statics.filter(b=>b.real&&b.shape==='box'&&sgnRectHit(b,cx,cz,Lf/2,Db/2+0.6,Tx,Tz,Nx,Nz)),pieces=[];
  for(const b of hit){const c=Math.cos(b.a),sn=Math.sin(b.a),al=Math.abs(c*Tx-sn*Tz),ar=Math.abs(sn*Tx+c*Tz);   // hw · hl 축이 가게 정면과 나란한가
    if(Math.max(al,ar)<0.9986)return;
    const hu=al>ar?b.hw:b.hl,hv=al>ar?b.hl:b.hw,du=(b.x-cx)*Tx+(b.z-cz)*Tz,dv=(b.x-cx)*Nx+(b.z-cz)*Nz;
    const u0=du-hu,u1=du+hu,v0=dv-hv,v1=dv+hv,U0=-Lf/2,U1=Lf/2,V0=-Db/2,V1=Db/2+1.2;   // 앞쪽: 벽 밖으로 삐져나온 조각도 뺀다
    const add=(a0,a1,b0,b1)=>{if(a1-a0>0.05&&b1-b0>0.05)pieces.push([(a0+a1)/2,(b0+b1)/2,(a1-a0)/2,(b1-b0)/2,b.h]);};
    add(u0,Math.min(u1,U0),v0,v1);add(Math.max(u0,U1),u1,v0,v1);const m0=Math.max(u0,U0),m1=Math.min(u1,U1);
    if(m1>m0){add(m0,m1,v0,Math.min(v1,V0));add(m0,m1,Math.max(v0,V1),v1);}}
  // 2) 원점에 (정면 = +z, 정면 가운데 = 원점) 만든다. 바깥 모습은 따로 모았다가 돌려서 이 구역 메시에 합친다
  const mc=MART_CHAINS[0],save=Object.assign({},mc),bc=SGN_BRC[brand],mbs=C.mbs,ns=C.statics.length,npk=C.pickups.length,shL=W?C.shopsOut:C.shops,nsh=shL.length;
  const T=Object.assign({},T0);if(bc&&key!=='mart')Object.assign(T,{band:bc[0],acc:bc[2],msgc:bc[2]});
  if(key==='mart'){mc.name=name;if(bc)Object.assign(mc,{band:bc[0],acc:bc[2],stripe:bc[0],cap:bc[0],para:[bc[0],'#f4f4f0'],msgc:sgnLum(bc[0])>0.5?bc[0]:bc[2],mapc:bc[0]});}
  let ok=false,tm=null;C.mbs={};
  try{ok=makeShop(null,0,-Db/2,Lf,Db,h,2,T,{off:0,door});}catch(e){console.warn('실제 가게',name,e);}
  finally{tm=C.mbs;C.mbs=mbs;Object.assign(mc,save);}
  const newS=C.statics.splice(ns);if(!W)removeStatics(newS);
  if(!ok)return;
  // 3) 실제 자리로: 월드 = F + (Nz·x + Nx·z, −Nx·x + Nz·z), 각도 + A0
  const P=(x,z)=>[Fx+Nz*x+Nx*z,Fz-Nx*x+Nz*z],V=(x,z)=>[Nz*x+Nx*z,-Nx*x+Nz*z];
  const hs=new Set(hit);if(!W)removeStatics(hit);dropFrom(C.statics,hs);
  for(const [u,v,hu,hv,bh] of pieces){const b=addStatic(new Body({shape:'box',x:cx+Tx*u+Nx*v,z:cz+Tz*u+Nz*v,hw:hu,hl:hv,a:As,h:bh,kind:'bldg',static:true}));if(b)b.real=1;}
  for(const b of newS){const [x,z]=P(b.x,b.z);b.x=b.px=x;b.z=b.pz=z;b.a=b.pa=b.a+A0;b.gone=false;addStatic(b);}
  const xf=(p,q)=>{for(let i=0;i<p.length;i+=3){const x=p[i],z=p[i+2];p[i]=Fx+Nz*x+Nx*z;p[i+2]=Fz-Nx*x+Nz*z;const a=q[i],c=q[i+2];q[i]=Nz*a+Nx*c;q[i+2]=-Nx*a+Nz*c;}};
  for(const n in tm){const mb=tm[n];if(!mb||!mb.p.length)continue;xf(mb.p,mb.n);const d=LB(n);
    for(const k of ['p','n','c','u'])for(let i=0;i<mb[k].length;i++)d[k].push(mb[k][i]);
    if(d.e){const nv=mb.p.length/3;for(let i=0;i<nv;i++)d.e.push(mb.e?mb.e[i]:0);}}
  for(const pk of C.pickups.slice(npk)){const [x,z]=P(pk.x,pk.z);pk.x=x;pk.z=z;}
  for(const it of shL.slice(nsh)){const S=W?it[0]:it,M=W?it[1]:null;
    for(const [a,b] of [['fx','fz'],['cx','cz'],['dX','dZ'],['inX','inZ'],['outX','outZ']]){const [x,z]=P(S[a],S[b]);S[a]=x;S[b]=z;}
    {const [x,z]=V(S.tx,S.tz);S.tx=x;S.tz=z;const [x2,z2]=V(S.nx,S.nz);S.nx=x2;S.nz=z2;}
    if(S.clerk){const [x,z]=P(S.clerk.x,S.clerk.z),[fx,fz]=V(Math.sin(S.clerk.a),Math.cos(S.clerk.a));S.clerk={x,z,a:Math.atan2(fx,fz)};}
    S.spots=S.spots.map(p=>P(p[0],p[1]));if(S.pick){const [x,z]=P(S.pick.x,S.pick.z);S.pick={x,z};}
    S.lights=[];S.panes=null;shopFns(S);S.name=name;S.T=Object.assign({},S.T,{name});S.real={id,name,disp,brand};
    if(M)xf(M.p,M.n);   // 일꾼: 실내 배열을 바로 옮긴다
    for(const m of [S.mesh,S.gunMesh])if(m){m.matrix.set(Nz,0,Nx,Fx,0,1,0,0,-Nx,0,Nz,Fz,0,0,0,1);m.matrixWorldNeedsUpdate=true;}}   // 화면 쪽: 이미 만든 실내 메시
}
const UPR={get off(){return /noupper/.test(location.hash);},uo:0,vo:0,last:null};
const UPW=['영어','수학','태권도','피아노','미술','치과','한의원','내과','피부과','정형외과','안과','당구장','헤어','네일','PC방','노래방','스터디카페','필라테스','요가','헬스','법무사','세무사','독서실','만화카페','검도','코딩','댄스','동물병원','임대'];
const UPW_I=(()=>{let s=0;return UPW.map(w=>{const o=s;s+=w.length;return o;});})(),UPW_F=79;
const UP_T=[
 [0,'윌로우 영어학원','초 · 중 · 고등','#12449c','#ffffff','#ffd23f','dohyeon',0,1,'academy',0,1,'#12449c','#ffffff','234','A','book'],
 [0,'톡톡 잉글리시','회화 · 파닉스','#ffd21f','#1b2a6b','#e8453c','jua',1,1,'academy',0,0,'#ffffff','#ffdd33','2345','A','abc'],
 [1,'깊은수학 학원','내신 · 심화','#7a1420','#ffffff','#ffcf5a','dohyeon',2,1,'academy',0,2,'#7a1420','#ffffff','345','A','pi'],
 [1,'바로풀이 수학','고등부 전문','#ffffff','#0c6b46','#0c6b46','gasoek',1,1,'academy',0,1,'#0c6b46','#ffffff','234','A','pi'],
 [2,'용호 태권도','유치부 · 초등부','#10142a','#ffffff','#e2231a','gasoek',2,1,'gym',0,2,'#b01818','#ffffff','2345','A','fist'],
 [2,'새별 태권도장','품새 · 겨루기','#ffffff','#c4161c','#1a3f9c','dohyeon',1,1,'gym',0,1,'#1a3f9c','#ffffff','345','A','fist'],
 [3,'도레미 피아노','바이엘부터 연주까지','#f6ead2','#5a2f18','#b8763a','song',4,1,'academy',1,0,'#ffffff','#ffffff','234','A','note'],
 [3,'소나타 음악학원','피아노 · 바이올린','#3b1f52','#ffe9b8','#d8a8ff','hahmlet',0,1,'academy',1,3,'#f4ecff','#5a2f82','345','A','note'],
 [4,'붓과물감 미술학원','아동 · 입시','#f04e23','#ffffff','#ffd23f','bagel',2,1,'academy',0,0,'#ffffff','#ff8a4a','2345','A','brush'],
 [4,'무지개 미술교습소','창의 미술','#ffffff','#e0357a','#2aa7d8','jua',1,1,'academy',0,1,'#e0357a','#ffffff','234','A','brush'],
 [5,'하얀이 치과','임플란트 · 교정','#ffffff','#0f7fc4','#0f7fc4','sunflower',1,0,'dental',0,3,'#eef8ff','#0b6cad','23','M','tooth'],
 [5,'고른미소 치과','야간 진료','#0a8f8a','#ffffff','#c8fff2','jua',0,1,'dental',0,1,'#0a8f8a','#ffffff','234','M','tooth'],
 [6,'온기 한의원','침 · 추나 · 한약','#f4ecd8','#4a2c12','#8a5a22','myeongjo',4,0,'clinic',1,3,'#f8f0dc','#5a3614','234','M','leaf'],
 [6,'다솜 한의원','통증 · 체질','#2f4a2a','#f6efd2','#cfe08a','hahmlet',0,0,'clinic',1,2,'#2f4a2a','#f6efd2','345','M','leaf'],
 [7,'든든한 내과','건강검진 · 내시경','#ffffff','#1b5fb4','#e23a3a','sunflower',1,0,'clinic',0,3,'#f2f8ff','#1b5fb4','23','M','cross'],
 [7,'마음편한 내과의원','소아 · 성인','#1f6fd0','#ffffff','#bfe0ff','dohyeon',0,0,'clinic',0,1,'#1f6fd0','#ffffff','234','M','cross'],
 [8,'맑은결 피부과','피부 · 레이저','#f7eef0','#a0476a','#d88aa8','song',4,0,'clinic',0,3,'#fdf4f6','#a0476a','2345','M','drop'],
 [9,'바로걷는 정형외과','관절 · 척추 · 도수','#0b3f7a','#ffffff','#6fd0ff','dohyeon',2,0,'clinic',0,1,'#0b3f7a','#ffffff','23','M','cross'],
 [10,'또렷한 안과','시력 · 백내장','#0c9a6a','#ffffff','#d8ffe8','sunflower',0,0,'optical',0,3,'#f0fff6','#0a7f56','234','M','eye'],
 [11,'큐앤볼 당구장','국제식 대대 · 중대','#0d3b22','#ffe14d','#ffffff','dohyeon',3,2,'billiard',3,2,'#0e4a2a','#ffe14d','2345','P','ball'],
 [11,'은하 당구클럽','시간 · 회원 환영','#1a1a2e','#7fe0ff','#ffd23f','gugi',3,2,'billiard',3,1,'#1c2a6e','#ffffff','345','P','ball'],
 [12,'결 헤어살롱','커트 · 펌 · 염색','#1c1a1a','#f6e2c8','#d8a878','stylish',0,0,'hair',1,0,'#ffffff','#ffffff','2345','S','sciss'],
 [12,'가위소리 헤어','예약 우선','#e8467a','#ffffff','#ffe0ec','jua',2,0,'hair',1,1,'#e8467a','#ffffff','234','S','sciss'],
 [13,'손끝 네일','젤 · 케어 · 패디','#f9d8e2','#b02860','#ff7fa8','gaegu',4,0,'hair',1,0,'#ffffff','#ffb8d0','234','S','drop'],
 [14,'번개 PC방','고사양 · 24시간','#120a2c','#7cf6ff','#c05cff','gugi',3,3,'pcbang',2,2,'#1b1048','#7cf6ff','2345','P','bolt'],
 [14,'퀘스트 PC방','먹거리 · 단체석','#101418','#ff5a3c','#ffd23f','gasoek',3,3,'pcbang',2,1,'#c8321c','#ffffff','234','P','bolt'],
 [15,'메아리 노래방','최신 음향','#3a0a3e','#ff9ae2','#ffe14d','yeon',3,2,'karaoke',2,2,'#5a1060','#ffb0ea','2345','P','mic'],
 [15,'앵콜 노래연습장','코인 · 룸','#ffcf1a','#7a0f4e','#e0207a','bagel',2,2,'karaoke',2,1,'#d81f7a','#ffffff','345','P','mic'],
 [16,'집중하는섬 스터디카페','24시 무인','#f2efe6','#24524a','#24524a','sunflower',4,3,'academy',1,3,'#f6f3ea','#24524a','2345','A','book'],
 [16,'새벽등불 스터디카페','1인실 · 그룹실','#23303a','#ffe7a8','#ffb84d','jua',0,3,'academy',1,0,'#ffffff','#ffe7a8','345','A','book'],
 [17,'코어밸런스 필라테스','1:1 · 기구','#e9e2f4','#5b3d8c','#9a7ad0','sunflower',4,1,'gym',1,3,'#f4effc','#5b3d8c','2345','S','leaf'],
 [17,'숨결 필라테스','체형 · 재활','#6d8f7a','#ffffff','#e4f4d8','song',0,1,'gym',1,0,'#ffffff','#ffffff','345','S','leaf'],
 [18,'달빛 요가','빈야사 · 명상','#4b3a78','#fff2d0','#ffd98a','kirang',0,1,'gym',1,1,'#4b3a78','#fff2d0','2345','S','leaf'],
 [19,'무쇠 헬스클럽','24시 · PT','#111214','#ffffff','#ff3b30','gasoek',2,3,'gym',0,2,'#18191c','#ff5a48','2345','S','dumb'],
 [19,'하루운동 피트니스','기구 · 단체수업','#ff5a1f','#ffffff','#1a1a1c','dohyeon',2,3,'gym',0,1,'#ff5a1f','#ffffff','345','S','dumb'],
 [20,'한길 법무사사무소','등기 · 상속','#ffffff','#1c2c4a','#8a6a2a','myeongjo',4,0,'office',0,0,'#ffffff','#ffffff','2345','O','scale'],
 [21,'셈바른 세무회계','기장 · 신고','#1c3a6a','#ffffff','#f2d24a','hahmlet',0,0,'office',0,1,'#1c3a6a','#ffffff','2345','O','scale'],
 [21,'더하기 세무사사무소','사업자 상담','#ffffff','#0a6a8a','#0a6a8a','sunflower',1,0,'office',0,0,'#ffffff','#bff0ff','345','O','scale'],
 [22,'등대 독서실','조용한 열람실','#16407a','#ffffff','#ffe14d','dohyeon',2,1,'academy',0,2,'#16407a','#ffffff','345','A','book'],
 [22,'백점 독서실','남 · 여 분리','#f8d51a','#1c1c1c','#1c1c1c','gasoek',0,1,'academy',0,1,'#f8d51a','#1c1c1c','345','A','book'],
 [23,'뒹굴 만화카페','굴방 · 라면','#ff8a1f','#ffffff','#5a2a0a','bagel',2,2,'books',1,1,'#ff8a1f','#ffffff','234','P','abc'],
 [24,'청룡 검도관','성인 · 청소년','#17243f','#ffffff','#58b0e8','dokdo',0,1,'gym',0,2,'#17243f','#ffffff','345','A','fist'],
 [25,'또박또박 코딩학원','블록 · 파이썬','#0b1f2c','#5effa8','#5effa8','orbit',3,1,'academy',0,0,'#ffffff','#7dffc0','345','A','abc'],
 [26,'비트 댄스학원','방송 · 스트릿','#e01e5a','#ffffff','#ffe14d','gugi',2,1,'gym',2,1,'#e01e5a','#ffffff','345','S','note'],
 [27,'멍냥 동물병원','예방접종 · 미용','#ffffff','#2a8a3c','#ff9a2a','jua',1,0,'clinic',0,1,'#2a8a3c','#ffffff','2','M','paw'],
 [28,'임대 문의','02-000-0000','#ffffff','#d0201a','#1c2c4a','dohyeon',1,0,'',0,0,'#ffffff','#ff4a3c','2345','V','key'],
 [-1,'새길 기획','광고 · 인쇄물','#2a2d33','#ffffff','#ffb84d','sunflower',0,0,'office',0,0,'#ffffff','#ffffff','345','O','box'],
 [-1,'누리 건축사사무소','설계 · 감리','#e8eaec','#23303c','#23303c','hahmlet',4,0,'office',0,0,'#ffffff','#ffffff','345','O','box'],
];
const UP_VAC=45,UP_KIND='PSOAM';
const UP_W=[[.141,.164,2.766,1,.24,2.3,.10],[.703,.422,2.391,0,.46,2.34,.34],[.328,.492,2.297,0,.53,2.25,.44],[.234,.188,2.719,0,.26,2.3,.13],[.281,.67,2.203,0,.71,2.16,.60],[.094,.094,2.883,1,.24,2.3,.06]];
const UPN_S=['빌딩','타워','센터','플라자','생명','보험'],UPN_SI=[0,2,4,6,9,11];
const UPN_C=[['#17263f','#ffffff'],['#22252b','#ffffff'],['#e9ebee','#123f8c'],['#e9ebee','#b0201c'],['#0d4d3a','#ffffff'],['#5a1218','#ffffff'],['#e6dfd0','#3a2a1a'],['#10131a','#ffd98a']].map(c=>c.map(C));
const UP_E=(()=>{const q=h=>{const n=parseInt(h.slice(1),16);return Math.round((n>>16)/17)*256+Math.round((n>>8&255)/17)*16+Math.round((n&255)/17);};
  return UP_T.map(t=>[t[0]<0?0:UPW_I[t[0]],t[0]<0?0:UPW[t[0]].length,q(t[13])+4096*q(t[12]),C(t[3]).multiplyScalar(.45)]);})();
const _upc={r:0,g:0,b:0},_upF=C('#26292f'),_upB=C('#3a3d44'),_upL=C('#ffffff');
const upCov=(...a)=>adlCover(...a),upPod=B=>!B||ADL_OFF||hash2(B.i,B.j,931)>=0.34?-1:Math.floor(hash2(B.i,B.j,932)*4),
  upAdR=tk=>ADL_OFF?[]:(ADL_RT.get(tk)||[]).flatMap(([,t,x,z,rx,rz,p])=>t==='led'?[[p[1]-1.7,p[1]+p[2]+.5,x,z,x+rx*p[0],z+rz*p[0]]]:t==='tick'?[[p[1]-.2,p[1]+1.1,x,z,x+rx*p[0],z+rz*p[0]]]:t==='ban'?[[p[1]-p[0]*4-.3,p[1]+.3,x,z,x+rx*p[0],z+rz*p[0]]]:t==='wrap'?[[p[2]-1.7,p[2]+p[3]+.5,x-rx*p[0],z-rz*p[0],x,z],[p[2]-1.7,p[2]+p[3]+.5,x,z,x+rz*p[1],z-rx*p[1]]]:[]);
function upCovF(q,F,s0,s1,y0,y1){const nx=-F.rz,nz=F.rx,a=nx?F.z+F.rz*s0:F.x+F.rx*s0,b=nx?F.z+F.rz*s1:F.x+F.rx*s1;return upCov(q[0],q[1],q[2],q[3],q[4],Math.round(nx),Math.round(nz),Math.min(a,b),Math.max(a,b),y0,y1);}
function upMB(x,z){if(CUR&&CUR.lod){let mb=CUR.mbs.upper;if(!mb){mb=CUR.mbs.upper=new MB();mb.e=[];}return mb;}return LB('upper',x,z);}
const upP=(F,s,d)=>[F.x+F.rx*s-F.rz*d,F.z+F.rz*s+F.rx*d];
function upBox(mb,F,s0,s1,d0,d1,y0,y1,c,front=true,bk=false){const rx=F.rx,rz=F.rz,nx=-rz,nz=rx,H=y1-y0,D=d1-d0,W=s1-s0;let q;mb.ev=9;
  if(front){q=upP(F,s0,d1);mb.face(q[0],y0,q[1],rx,0,rz,0,1,0,W,H,c);}
  if(bk){q=upP(F,s1,d0);mb.face(q[0],y0,q[1],-rx,0,-rz,0,1,0,W,H,c);}
  q=upP(F,s1,d1);mb.face(q[0],y0,q[1],-nx,0,-nz,0,1,0,D,H,c);q=upP(F,s0,d0);mb.face(q[0],y0,q[1],nx,0,nz,0,1,0,D,H,c);
  q=upP(F,s0,d1);mb.face(q[0],y1,q[1],rx,0,rz,-nx,0,-nz,W,D,c);q=upP(F,s0,d0);mb.face(q[0],y0,q[1],rx,0,rz,nx,0,nz,W,D,c);mb.ev=0;}
function upImg(mb,x,y,z,ax,az,w,h,X,Y,W,H,g,k){mb.ev=0;_upc.r=g;_upc.g=k;_upc.b=1;const e=1.2;mb.face(x,y,z,ax,0,az,0,1,0,w,h,_upc,(W-e*2)/2048/w,(H-e*2)/2048/h,(X+e)/2048,1-(Y+H-e)/2048);}
const upNameXY=t=>[(t&3)*512,(t>>2)*80],upTagXY=t=>[(t%12)*160,960+Math.floor(t/12)*80];
function upPanel(F,s0,s1,y0,y1,t){const [X,Y]=upNameXY(t),D=.22,mb=upMB(F.x,F.z),w=s1-s0,h=y1-y0,g=UP_T[t][8],tw=Math.min(w,h*6.4),a=(w-tw)/2;upBox(mb,F,s0,s1,0,D-.03,y0,y1,UP_E[t][3]);
  let q=upP(F,s0+a,D);upImg(mb,q[0],y0,q[1],F.rx,F.rz,tw,h,X,Y,512,80,1,g);
  if(a>.01){for(const [s,px] of [[s0,X+3],[s1-a,X+508]]){q=upP(F,s,D);_upc.r=1;_upc.g=g;_upc.b=1;mb.face(q[0],y0,q[1],F.rx,0,F.rz,0,1,0,a,h,_upc,0,77.6/2048/h,px/2048,1-(Y+78.8)/2048);}}}
function upWin(F,c0,cols,k,t,md,sty,vo,seed){const T=UP_T[t],E=UP_E[t],s=F.s0+c0*3,q=upP(F,s,.05),u0=F.u+s/12,mb=upMB(F.x,F.z);
  mb.ev=1+sty;_upc.r=E[0]+256*(md<0?0:E[1])+2048*Math.max(md,0)+8192*T[11]+32768*T[8]+131072*T[10];_upc.g=Math.floor(u0*4+.01)+1024*cols+32768*seed;_upc.b=E[2];
  mb.face(q[0],k*3,q[1],F.rx,0,F.rz,0,1,0,cols*3,3,_upc,1/12,1/24,u0,vo+k*.125);mb.ev=0;}
function upGlyph(mb,x,y,z,ax,az,S,X,Y,P,c,far){mb.ev=far?8:7;const e=.8;mb.face(x,y,z,ax,0,az,0,1,0,S,S,c,(P-e*2)/2048/S,(P-e*2)/2048/S,(X+e)/2048,1-(Y+P-e)/2048);mb.ev=0;}
function upTrim(L,n){L=L.slice();while(L.length>n){const c={};for(const [k] of L)c[k]=(c[k]||0)+1;let q=-1,b=0;L.forEach(([k],i)=>{if(c[k]>=b){b=c[k];q=i;}});L.splice(q,1);}return L;}
function upStack(F,s,y0,L){const mb=upMB(F.x,F.z),tw=1.3,th=.65,gp=.05,H=L.length*(th+gp)+gp,d0=.26,d1=d0+tw+.1,rx=F.rx,rz=F.rz,nx=-rz,nz=rx;
  upBox(mb,F,s-.05,s+.05,d0,d1,y0,y0+H,_upF,true,true);for(const y of [y0+.3,y0+H-.3])upBox(mb,F,s-.035,s+.035,0,d0,y-.035,y+.035,_upB,false);
  L.forEach(([k,t],i)=>{const [X,Y]=upTagXY(t),y=y0+gp+i*(th+gp),g=UP_T[t][8];let q=upP(F,s+.09,d0+.05+tw);upImg(mb,q[0],y,q[1],-nx,-nz,tw,th,X,Y,160,80,1,g);q=upP(F,s-.09,d0+.05);upImg(mb,q[0],y,q[1],nx,nz,tw,th,X,Y,160,80,1,g);});}
function upEntry(F,s0,s1,L,v){const mb=upMB(F.x,F.z),w=Math.min(1.95,s1-s0),a=s1-w,y0=SIDE_H,H=2.96,D=.12;upBox(mb,F,s0,s1,0,D,y0,y0+H,v?_upB:_upF);
  const q=upP(F,s1,D+.03);mb.ev=0;_upc.r=1.2;_upc.g=3;_upc.b=1;mb.face(q[0],y0,q[1],0,1,0,-F.rx,0,-F.rz,H,w,_upc,297.6/2048/H,165.6/2048/w,(v*304+1.2)/2048,1-(1880+166.8)/2048);
  // 안내판 (그림의 오른쪽 0.38 = 어두운 판)
  const bw=w*.38,bx=a+w-bw,M=upTrim(L,7),n=M.length,rh=Math.min(.3,1.72/n),tw=Math.min(bw-.21,(rh-.03)*2),fh=tw/2;
  for(let i=0;i<n;i++){const [k,t]=M[i],y=y0+2.36-(n-i)*rh,[X,Y]=upTagXY(t);let p=upP(F,bx+.19,D+.07);upImg(mb,p[0],y,p[1],F.rx,F.rz,tw,fh,X,Y,160,80,.9,3);
    p=upP(F,bx+.02,D+.07);const c=UPW_F+Math.min(k,5)-1;upGlyph(mb,p[0],y+fh/2-.08,p[1],F.rx,F.rz,.16,c%21*96,1280+Math.floor(c/21)*96,96,_upL);}
  const p=upP(F,a+w*.31,1);for(const [k,t] of L)if(UP_T[t][9])doorPut(p[0],p[1],-F.rz,F.rx,1000+t*16+k,0);}
function upPick(k,a,b,th,used,re=false){let best=-1,bs=-1;for(let q=0;q<UP_T.length;q++){const T=UP_T[q];if(q===UP_VAC||used.has(q)||!re&&T[0]>=0&&used.has(100+T[0])||T[14].indexOf(Math.min(k,5))<0)continue;
    let s=hash2(a+q*7,b+k*13,131);if(th===T[15])s+=.5;if(s>bs){bs=s;best=q;}}
  if(best<0&&!re)return upPick(k,a,b,th,used,true);   // 새 업종이 떨어지면 같은 업종의 다른 가게라도
  if(best>=0){used.add(best);if(UP_T[best][0]>=0)used.add(100+UP_T[best][0]);}return best;}
function upFloors(a,b,sty,vo,Fs,K0,K1,fill){const W=UP_W[sty]||UP_W[2],used=new Set(),dir=[],th=UP_KIND[Math.floor(hash2(a,b,133)*7)]||'',tot=Fs.reduce((q,F)=>q+F.nc,0),mx=Fs.reduce((q,F)=>Math.max(q,F.nc),0);
  for(let k=K0;k<=K1;k++){const p=hash2(a+k,b,132);if(p>fill+(k<=3?.1:0))continue;const vac=p<.05,one=tot<=7||mx<=7&&hash2(a+k,b,134)<.35;let T1=-1;const got=new Set();
    Fs.forEach((F,fi)=>{if(F.nc<1)return;if(F.fill&&hash2(a+k*5,b+fi,139)>F.fill)return;const nu=one?1:Math.max(1,Math.min(4,Math.round(F.nc/(2.5+1.8*hash2(a+k,b+fi,135)))));
      for(let q=0;q<nu;q++){const c0=Math.floor(F.nc*q/nu),n=Math.floor(F.nc*(q+1)/nu)-c0;if(n<1)continue;const s0=F.s0+c0*3,s1=s0+n*3,y0=k*3+W[6]-.78,y1=k*3+3;
        if(F.blk&&F.blk.some(r=>r[0]<s1&&r[1]>s0&&r[2]<y1&&r[3]>y0))continue;
        let t=vac?UP_VAC:one&&T1>=0?T1:upPick(k,a+fi*17+q*5,b,th,used);if(t<0)continue;if(one)T1=t;if(vac&&(q||fi))continue;
        const E=UP_E[t],h=hash2(a+k*3+q,b+fi*11,136),md=E[1]===0?-1:n>=E[1]&&(h<.62||E[1]<3||t===UP_VAC)?0:n*2>=E[1]?1:-1,nw=vac?Math.min(n,2):n;
        upWin(F,c0,nw,k,t,md,sty,vo,Math.floor(h*31));
        if(!got.has(t)){got.add(t);if(!vac)dir.push([k,t]);}
        // 가로 간판 (창 아래 벽): 창 자리와 겹치지 않는 띠
        if(vac||h>.12||md<0){const wd=Math.min(nw*3-.5,n>=4?8.6:7.2),ph=.74,m=s0+nw*1.5,yb=k*3+W[6]-ph,ww=wd<ph*4.6?wd:Math.max(wd,ph*4.6);upPanel(F,m-ww/2,m+ww/2,wd<ph*4.6?yb+(ph-wd/4.6)/2:yb,wd<ph*4.6?yb+(ph+wd/4.6)/2:yb+ph,t);}}});}
  return dir;}
function upName(a,b,Fs,h,par,ringF){const far=!!(CUR&&CUR.lod),i=Math.floor(hash2(a,b,141)*28),sf=Math.floor(hash2(a,b,142)*(hash2(a,b,143)<.25?6:4)),w2=UPN_S[sf],n=2+w2.length,[bg,fg]=UPN_C[Math.floor(hash2(a,b,144)*8)];
  const top=h+par,yb=Math.floor((top-2.35)/3)*3,H=top-yb,mb=upMB(Fs[0].x,Fs[0].z),st=far?LB('lod'):mb,D=far?.3:.2,ring=ringF&&hash2(a,b,145)<.45,SY=1664;
  if(ring){st.ev=9;for(const F of ringF){const q=upP(F,-D,D);st.face(q[0],yb,q[1],F.rx,0,F.rz,0,1,0,F.L+D*2,H,bg);if(!far){const p=upP(F,-D,0),r=upP(F,-D,D);st.face(p[0],yb,p[1],F.rx,0,F.rz,-F.rz,0,F.rx,F.L+D*2,D,bg);st.face(r[0],top+.02,r[1],F.rx,0,F.rz,F.rz,0,-F.rx,F.L+D*2,D,bg);}}st.ev=0;}
  for(const F of Fs){const S=Math.min(3.3,H*.74,(F.L-1.7)/(n+.4));if(S<1.1)continue;const tw=S*(n+.4),m=F.L/2,y=yb+(H-S)/2;
    if(!ring){const w0=m-tw/2-.7,w1=m+tw/2+.7;if(far){const q=upP(F,w0,D);st.face(q[0],yb,q[1],F.rx,0,F.rz,0,1,0,w1-w0,H,bg);}else upBox(st,F,w0,w1,0,D,yb,top+.02,bg);}
    for(let c=0;c<n;c++){const cell=c<2?i*2+c:56+(i>=14?13:0)+UPN_SI[sf]+c-2,q=upP(F,m-tw/2+S*c+(c>=2?S*.4:0),D+(far?.3:.06));upGlyph(mb,q[0],y,q[1],F.rx,F.rz,S,cell%28*72,SY+Math.floor(cell/28)*72,72,fg,far);}}}
function upBld(B,cx,cz,w,d,h,sty,made){UPR.last=null;if(UPR.off||w<6||d<6)return;const a=Math.round(cx*2),b=Math.round(cz*2),hw=w/2,hd=d/2,uo=UPR.uo,lod=!!(CUR&&CUR.lod);
  const A=[[cx+hw,cz+hd,0,-1,d,uo],[cx-hw,cz-hd,0,1,d,uo+.5],[cx-hw,cz+hd,1,0,w,uo+.25],[cx+hw,cz-hd,-1,0,w,uo+.75]].map(q=>({x:q[0],z:q[1],rx:q[2],rz:q[3],L:q[4],u:q[5],s0:0,nc:Math.floor(q[4]/3+.02)}));
  const far=B&&B.x1!==undefined?[B.x1-cx-hw,cx-hw-B.x0,B.z1-cz-hd,cz-hd-B.z0]:[0,0,0,0],on=[0,1,2,3].filter(i=>far[i]<12.6),Fs=on.map(i=>A[i]);
  const cq=[cx,cz,w,d,h];
  if(h>=24&&hash2(a,b,140)<(h>34?.9:.55)){const ok=(Fs.length?Fs:A).filter(F=>!upCovF(cq,F,0,F.L,h-3.4,h+1));if(ok.length)upName(a,b,ok,h,.9,A.some(F=>upCovF(cq,F,0,F.L,h-3.4,h+1))?null:A);}
  if(lod)return;
  const top=Math.floor((h+.05)/3)-1,K1=h<=27?Math.min(5,top):3+(hash2(a,b,137)<.55?1:0)+(hash2(a,b,138)<.3?1:0);if(top<2)return;
  for(const F of A)if(upCovF(cq,F,0,F.L,4.9,K1*3+3)){F.blk=[];for(let k=2;k<=K1;k++)for(let c=0;c<F.nc;c++)if(upCovF(cq,F,c*3,c*3+3,k*3-.8,k*3+3))F.blk.push([c*3+.1,c*3+2.9,k*3-.8,k*3+3]);if(upCovF(cq,F,F.L-1.2,F.L,4.9,K1*3))F.nost=1;}
  upGround(a,b,cx,cz,w,d,A,Fs.length?Fs:A,sty,UPR.vo,K1,made,h);}
function upGround(a,b,cx,cz,w,d,A,Fs,sty,vo,K1,made,h){const dir=upFloors(a,b,sty,vo,Fs,2,K1,h<=27?.86:.95);if(!dir.length)return;UPR.last=[cx-w/2-.2,cz-d/2-.2,cx+w/2+.2,cz+d/2+.2];
  let E=null;for(const F of [...Fs,...A]){if(A.indexOf(F)===made)continue;if(!E||Fs.includes(F)&&F.L>E.L&&Fs.includes(E))E=F;}if(!E)return;
  const n=Math.max(1,Math.round(E.L/6)),uw=E.L/n,s0=E.L-uw*.350,s1=E.L-uw*.0235;if(dir.some(([k,t])=>UP_T[t][9]))upEntry(E,s0,s1,dir,hash2(a,b,146)<.5?1:0);
  const G=[...(Fs.includes(E)?[E]:[]),...Fs].find(F=>!F.nost),m=Math.min(6,dir.length,Math.floor((h-5.6)/.7));if(G&&m>=2)upStack(G,G.L-.42,4.95,upTrim(dir,m));}
const upTaken=(x,z)=>{const L=UPR.last;return !!(L&&x>L[0]&&x<L[2]&&z>L[1]&&z<L[3]);};
function upTower(B,cx,cz,w,d,h){if(UPR.off)return;const a=Math.round(cx*2),b=Math.round(cz*2),R=(w,d,u)=>[[cx+w/2,cz+d/2,0,-1,d,u],[cx-w/2,cz-d/2,0,1,d,u+.5],[cx-w/2,cz+d/2,1,0,w,u+.25],[cx+w/2,cz-d/2,-1,0,w,u+.75]].map(q=>({x:q[0],z:q[1],rx:q[2],rz:q[3],L:q[4],u:q[5],s0:0,nc:Math.floor(q[4]/3+.02)}));
  const T=R(w,d,0);upName(a,b,T,h-.05,0,T);if(CUR&&CUR.lod)return;const A=R(w+4,d+4,0),pd=upPod(B);if(pd>=0){const [nx,nz]=[[1,0],[-1,0],[0,1],[0,-1]][pd];for(const F of A)if(Math.round(-F.rz)===nx&&Math.round(F.rx)===nz){F.blk=[[0,F.L,5,9]];F.nost=1;}}upGround(a,b,cx,cz,w+4,d+4,A,A,2,0,2,-1,9);}
function upPodium(cx,cz,w,d,h){if(UPR.off||CUR&&CUR.lod)return;const A=[[cx+w/2,cz+d/2,0,-1,d,0],[cx-w/2,cz-d/2,0,1,d,.5],[cx-w/2,cz+d/2,1,0,w,.25],[cx+w/2,cz-d/2,-1,0,w,.75]].map(q=>({x:q[0],z:q[1],rx:q[2],rz:q[3],L:q[4],u:q[5],s0:0,nc:Math.floor(q[4]/3+.02)}));upGround(Math.round(cx*2),Math.round(cz*2),cx,cz,w,d,A,A,2,0,Math.floor(h/3)-1,-1,h);}
const UP_RS=/*UP_RS{*/{8028:[-32503,10498,0,0,-86,-5,82,93,-167,-10,-167,-18,76,102,66,-294,114,-294,51,62,118,-294,165,-294,51,62,180,-293,180,-284,45,71,1209,-558,1277,-611,50,60,1210,-558,1215,-551,45,66],8029:[-32057,11129,0,0,84,-17,52,62,87,-17,89,-9,45,72,-575,179,-628,178,51,62,-632,178,-685,177,51,62,-700,175,-700,167,45,71,-23,-1,77,-22,349,371,-901,182,-1121,186,249,293,-481,33,-354,26,349,375],8034:[-33146,22560,0,0,-39,68,414,436,521,773,572,893,414,440],8035:[-32798,24420,0,0,23,82,52,62,1,3,24,86,245,255,-1,1,-9,3,45,72,-337,-908,-308,-827,52,62,-337,-907,-345,-904,45,72,254,-859,365,-854,414,436,-249,-705,-105,-755,414,445],8036:[-31989,27199,0,0,86,-11,52,62,1,1,3,9,45,72,348,-39,433,-54,52,62,348,-39,433,-54,84,94,300,-29,301,-21,45,72,300,-29,301,-21,77,104,-227,-999,-145,-1016,51,61,-142,-1017,-60,-1034,51,61,-56,-1035,26,-1052,51,61,-161,-1013,-77,-1031,139,150,-201,-1004,-117,-1022,198,208,-268,-989,-266,-981,45,69,-268,-989,-266,-981,133,158,-268,-989,-266,-981,192,217,-675,-1119,-698,-1202,150,160,-696,-1201,-688,-1203,142,170,-136,-415,-221,-404,52,62,-34,-429,-119,-417,181,192,-99,-420,-184,-409,376,387,-81,-422,-166,-411,441,451,140,-453,139,-461,45,72,140,-453,139,-461,174,202,-363,-680,-349,-595,51,61,-385,-802,-393,-801,45,69,659,314,583,320,51,61,661,313,660,305,45,69,-734,-35,-820,-31,51,62,-845,-31,-846,-39,45,71,41,-433,-177,-404,513,557,-677,-1106,-702,-1193,613,635,397,-970,307,-963,447,469,-1013,-1473,-937,-1502,349,371],8037:[-32118,29179,0,0,6,85,51,61,15,216,20,302,80,91,3,51,9,137,139,150,0,4,6,90,168,179,-7,-88,-16,-88,45,69,-7,-88,-16,-88,74,99,-7,-88,-16,-88,133,158,-7,-88,-16,-88,162,187,31,403,117,397,51,61,268,387,353,381,168,179,32,404,32,412,45,69,32,404,32,412,162,187,-796,682,-739,624,51,61,-719,604,-662,546,51,61,-796,682,-736,621,80,91,-660,546,-654,552,45,70,-660,546,-654,552,74,99,-79,-1393,-87,-1367,279,289,-418,-204,-503,-218,78,89,-419,-205,-418,-213,72,96,-80,-1243,-72,-1157,181,192,-75,-1183,-67,-1097,246,257,-66,-1089,-58,-1004,246,257,-73,-1159,-64,-1073,279,289,-64,-1069,-56,-984,279,289,-90,-1325,-98,-1324,174,202,-867,-493,-792,-492,51,62,-877,-492,-877,-484,45,71,-984,-823,-984,-737,104,115,-985,-738,-993,-738,99,121,-918,-1410,-993,-1398,216,238],8038:[-32001,30304,0,0,4,27,50,60,4,32,8,59,50,60,-1,1,-9,2,45,66,14,148,15,234,50,61,14,233,6,234,45,67,-422,-606,-414,-520,114,125,-416,-521,-424,-520,107,134,-543,-325,-546,-297,50,61,-551,-270,-559,-271,45,67,-746,72,-695,142,51,61,-765,45,-715,115,194,205,-697,142,-704,147,45,69,-697,142,-704,147,188,212,-339,-651,-421,-644,177,188,-328,-653,-329,-661,170,197,-523,-8,-517,66,50,60,-518,65,-526,66,45,66,-534,-137,-526,-52,50,61,-528,-53,-536,-52,45,67,-321,-537,-328,-639,216,238],8039:[-32868,33661,0,0,76,40,51,62,-43,-21,-47,-13,45,70],9028:[-30015,9780,0,0,50,70,51,62,48,70,41,75,45,71,553,637,608,704,50,61,471,538,465,543,45,68,-330,-496,-244,-496,51,62,-344,-495,-344,-486,45,71,-752,-82,-686,-134,51,62,-750,-82,-745,-75,45,71,-1012,394,-1086,437,52,62,-971,370,-975,362,45,72,-529,670,-347,546,349,393,-939,961,-839,907,349,372,-979,383,-1108,456,349,379],9029:[-30667,10731,0,0,-76,41,51,61,-2,-1,-6,-8,45,69,-429,230,-586,283,349,382],9035:[-30884,24322,0,0,-75,-41,51,62,-151,-84,-147,-91,45,70,172,464,114,563,414,437],9036:[-29433,27267,0,0,-86,9,52,62,-182,18,-268,27,52,62,-378,37,-378,29,45,72,-599,101,-681,124,52,62,-600,100,-602,92,45,72,-1107,120,-1192,133,216,238,-79,14,-298,36,381,425],9037:[-30387,27628,0,0,-7,-86,51,62,5,49,13,48,45,70,342,1903,314,1900,50,60],9044:[-29218,44202,0,0,-36,79,50,61,-76,163,-83,160,45,68],9045:[-29729,45376,0,0,-16,85,50,60,1,-12,-7,-14,45,66],10035:[-27460,25034,0,0,196,12,349,388],10036:[-28085,27017,0,0,-34,-11,50,60,4,0,6,-8,45,66,-235,88,-303,96,148,158,-312,96,-313,87,141,168,764,-361,864,-359,216,238],10042:[-28881,39974,0,0,-89,32,216,238,-48,-1574,114,-1722,513,557],10043:[-29058,41551,0,0,-80,-33,51,62,-78,-33,-75,-41,45,71,1463,555,1561,573,216,238],10044:[-28410,42991,0,0,79,36,51,61,442,205,438,212,45,69,268,-299,189,-334,51,61,-87,-455,-84,-463,45,69,527,-604,563,-682,51,62,564,-681,572,-677,45,71,245,675,310,707,50,61,309,708,305,715,45,68,1308,1128,1318,1062,50,61,1319,1063,1327,1064,45,67],11036:[-26231,27573,0,0,80,42,216,238],11037:[-25962,27730,0,0,83,42,216,238,506,258,587,300,216,238,255,19,171,-24,216,238],11040:[-25393,35518,0,0,-80,5,51,62,-91,4,-91,-4,45,71,524,-438,516,-519,315,337],11044:[-26451,42507,0,0,-85,-13,51,62,25,3,26,-6,45,71,1057,299,1024,220,52,62,1062,307,1070,304,45,72,406,88,321,75,52,62,295,69,296,61,45,72,1099,1780,1097,1838,50,61,1099,1773,1090,1773,45,67,1051,301,1006,194,414,437,294,82,281,172,315,337],12035:[-23739,25262,0,0,220,14,381,425,327,20,415,29,216,238,-906,-50,-719,-36,216,254,-180,-16,-162,-206,349,387,812,54,898,58,216,238],12036:[-23918,25638,0,0,20,-136,216,244,-661,-185,-880,-203,249,293],12037:[-23761,28849,0,0,-74,-42,51,62,-73,-43,-69,-50,45,71,-583,-308,-658,-350,51,62,-688,-369,-684,-376,45,71,12,13,-70,-33,216,238],12038:[-23410,31727,0,0,-79,-34,50,61,-103,-46,-99,-53,45,68],12039:[-22879,32417,0,0,34,-79,50,60,46,-102,53,-98,45,66],12041:[-23840,36998,0,0,3,67,50,60,-1,1,-9,1,45,66],12043:[-23068,41170,0,0,62,-60,50,60,65,-61,71,-55,45,66],12044:[-24485,44285,0,0,13,-55,50,60,1,0,9,2,45,66,1500,-1509,1415,-1499,51,62,1416,-1500,1415,-1508,45,71,-316,-464,-310,-422,50,60,-317,-468,-325,-467,45,66,449,-1425,229,-1446,414,458,283,-1611,386,-1594,216,238,828,-1232,823,-1323,216,238],13033:[-21997,19384,0,0,45,73,52,62,73,123,66,127,45,72,11,6,74,110,349,373],13035:[-22263,25338,0,0,220,8,349,393,-545,-13,-452,-8,282,304],13036:[-22441,25555,0,0,-86,-5,52,62,-214,-12,-214,-20,45,72,1070,27,987,50,52,62,1202,-11,1200,-19,45,73,6,6,-194,-4,282,322,1184,2,984,57,777,819],13037:[-21183,28476,0,0,71,17,50,61,0,2,-1,10,45,67,-1132,-478,-1059,-433,52,62,-1175,-503,-1179,-496,45,73,-1163,-504,-1065,-443,777,800,-1160,656,-1071,694,216,238,-568,-202,-484,-166,777,799,-821,-822,-917,-877,777,799],13038:[-20754,29931,0,0,-85,-13,51,62,-112,-18,-111,-27,45,71,-769,-136,-791,-38,349,371,-872,362,-769,381,349,371,-493,536,-641,535,349,379,-942,154,-892,-60,349,393,-1279,-246,-1365,-279,216,238],13044:[-22723,42841,0,0,-85,13,52,62,130,-20,129,-28,45,72,563,34,555,-83,349,372],14035:[-19836,25069,0,0,-81,30,52,62,-93,33,-96,26,45,73,106,383,76,302,51,62,68,277,76,274,45,70,89,-28,-74,34,777,812],14037:[-18979,29689,0,0,1,-67,414,436],14038:[-20601,29955,0,0,-85,-13,51,62,-114,-18,-113,-26,45,71,287,259,294,44,381,424],14039:[-19792,32720,0,0,86,11,315,337,-118,-113,-132,-23,249,271],15032:[-18074,17765,0,0,-81,30,51,62,-2,0,-4,-8,45,70],15035:[-16839,25067,0,0,-85,-7,51,62,-87,-8,-87,-17,45,71,-1927,-328,-2022,-318,777,799,3,7,-82,-1,216,238,-371,84,-364,-136,349,393],15036:[-16836,25581,0,0,86,7,50,60,1,1,1,9,45,66,-194,1559,-239,1549,76,86,-238,1548,-236,1540,71,92,-651,1479,-869,1452,777,821],15038:[-17410,31521,0,0,-83,-11,50,61,12,0,13,-8,45,67,-126,-518,-212,-529,113,123,-41,-509,-40,-517,106,132,-280,109,-221,171,51,61,-401,-16,-407,-11,45,69,922,-1467,933,-1552,216,238],15039:[-18265,33080,0,0,-85,-11,51,62,0,-1,1,-9,45,71,292,-454,284,-419,50,60,283,-416,274,-418,45,66,869,-579,955,-568,51,61,999,-561,998,-553,45,69,1673,273,1480,246,381,420],16034:[-14966,22441,0,0,54,3,52,62,-7,1,-7,9,45,73,-115,-55,-20,-12,745,767],16035:[-16324,24608,0,0,188,24,381,419,1155,332,1087,321,282,304],16038:[-14692,30776,0,0,-53,-7,52,62,-61,-8,-115,-15,52,62,-119,-16,-172,-23,52,62,11,0,12,-8,45,72,-1042,-616,-957,-605,52,62,-843,-589,-844,-580,45,72,-404,-688,-415,-602,52,62,-402,-717,-410,-718,45,72,-6,5,-168,-17,349,382,-397,-703,-414,-554,349,379],16039:[-14414,33707,0,0,-85,-10,51,62,-84,-11,-83,-20,45,71,19,-313,30,-398,51,61,21,-313,29,-312,45,69],17028:[-14461,8985,0,0,47,72,144,155,-12,-15,-19,-10,138,164],17029:[-12337,12933,0,0,71,-48,82,93,82,-53,86,-46,76,102,-376,81,-296,50,51,62,-273,42,-270,50,45,70,-365,-1338,-327,-1283,82,92,-371,-1345,-378,-1340,75,101,-676,-1670,-591,-1655,51,62,-694,-1672,-695,-1664,45,71],17035:[-12529,25128,0,0,12,-85,51,62,2,-1,10,0,45,70,-1729,-52,-1824,-64,613,635,-888,-93,-704,-77,645,682],17037:[-12995,29661,0,0,89,12,216,238],17038:[-12994,31209,0,0,11,-86,52,62,11,-90,23,-175,52,62,-15,108,-4,23,116,127,-6,45,5,-40,213,223,-14,108,-5,109,45,72,-14,108,-5,109,109,137,-14,108,-5,109,206,233,186,-105,175,-20,408,419,408,-187,323,-198,52,62,408,-187,323,-198,246,257,206,-215,207,-223,45,72,-587,-285,-672,-295,51,61,-735,-305,-734,-313,45,69,243,677,288,683,51,61,238,678,237,686,45,70,645,233,652,169,52,62,645,241,653,242,45,72,-269,-221,-354,-232,52,62,-250,-219,-249,-228,45,72,-966,617,-880,628,51,61,-1055,608,-1056,616,45,69,122,432,112,517,51,61,94,655,86,654,45,70,389,-183,221,-205,513,547,-520,305,-646,288,349,374],17039:[-12466,32152,0,0,-57,-7,51,61,-61,-8,-117,-14,51,61,-121,-15,-178,-22,51,61,-206,-26,-205,-34,45,69,-578,-260,-568,-346,51,61,-582,-222,-573,-221,45,69,-513,486,-524,572,51,61,-512,467,-520,466,45,69,-515,1462,-297,1490,414,458,-1089,1393,-870,1421,513,557,-1831,-234,-1907,-242,481,503],17040:[-12955,33897,0,0,-85,-11,84,94,0,0,-85,-11,276,286,24,2,25,-6,77,104],17045:[-12374,46634,0,0,80,-31,50,61,-230,90,-227,98,45,67],18029:[-11741,12790,0,0,-72,47,52,62,15,-11,10,-18,45,72,435,-51,400,-127,50,61,436,-52,444,-56,45,67,135,-98,69,-53,52,62,59,-48,54,-55,45,72],18030:[-11816,13827,0,0,51,70,52,62,-6,-7,-13,-2,45,72,425,-611,511,-610,50,61,392,-611,392,-603,45,67,635,-516,585,-520,52,62,581,-520,531,-525,52,62,532,-526,533,-534,45,72,568,915,606,970,51,62,563,909,556,914,45,71,-299,-396,-250,-325,84,95,-233,-300,-240,-295,77,105,118,168,166,239,51,62,164,239,157,243,45,71,-457,-625,-414,-563,84,95,-415,-563,-422,-558,77,105,191,524,140,455,52,62,191,523,198,518,45,72,-70,-102,-21,-32,51,62,-97,-140,-104,-135,45,71,165,-586,208,-601,51,62,160,-584,163,-576,45,71,5,-3,74,91,513,536,530,775,581,853,216,238,641,-510,540,-518,513,535,204,357,247,423,216,238,-298,-405,-233,-312,513,536,101,132,165,227,216,239,-455,-632,-412,-571,513,535,180,520,117,433,414,436],18031:[-10712,15281,0,0,-50,-70,83,94,1,-2,7,-6,76,104,527,753,455,648,216,242,-15,-11,-115,-151,282,316],18036:[-10337,26714,0,0,20,-83,50,61,30,-119,38,-117,45,68,67,-833,-17,-853,52,62,118,-822,120,-830,45,72,104,-818,-30,-850,315,343],18038:[-11947,31814,0,0,85,11,51,62,-23,-2,-24,6,45,71,290,-399,301,-485,82,93,304,-501,312,-500,76,102,626,-359,541,-367,441,452,4,-257,-7,-172,113,124,-12,-146,-20,-147,107,133,366,-1351,320,-1278,51,61,366,-1351,320,-1278,109,120,366,-1351,320,-1278,139,149,320,-1280,313,-1284,45,69,320,-1280,313,-1284,103,128,320,-1280,313,-1284,132,157,300,-506,215,-517,51,62,300,-506,215,-517,144,155,186,-522,187,-531,45,71,186,-522,187,-531,138,164,666,-349,551,-360,481,504,316,2,331,-111,481,504],18039:[-10777,31855,0,0,-35,79,83,93,-36,77,-43,74,76,103,-197,151,-157,75,214,225,-195,151,-188,155,207,235,-926,429,-916,344,51,61,-915,340,-905,254,51,61,-931,481,-923,482,45,69,531,194,453,158,83,93,572,211,575,203,76,103,434,759,353,731,50,61,458,765,461,758,45,67,-91,162,-135,236,84,94,-86,151,-93,146,77,104,-1319,1282,-1101,1308,513,557,19,-27,-25,72,216,238,-184,113,-81,-82,481,525,-83,160,-127,233,381,403,-130,1540,-50,1571,513,535,40,1600,122,1625,513,535],18040:[-12036,34411,0,0,-81,6,51,61,-1,-2,-1,-10,45,69,-210,141,-197,227,216,238],18045:[-11305,46364,0,0,80,-31,51,61,90,-33,93,-25,45,70],19031:[-8381,15801,0,0,83,23,50,61,1,1,-1,9,45,68,-1472,-204,-1546,-159,51,62,-1546,-161,-1550,-168,45,71,278,-285,221,-296,51,62,214,-298,216,-307,45,71,172,-280,70,-299,216,238,21,-305,-98,-328,381,405,-921,-490,-1001,-504,216,238,-1591,-611,-1715,-638,414,439],19035:[-9873,25431,0,0,1,64,349,371],19036:[-8555,25903,0,0,-44,74,52,62,-46,78,-90,151,52,62,19,-35,12,-39,45,72,16,-16,-75,138,315,351],19039:[-8833,32714,0,0,-77,-38,52,62,-137,-69,-134,-76,45,72,-821,122,-812,208,50,60,-813,207,-821,208,45,66,-723,-332,-722,-246,148,159,-723,-211,-731,-211,141,169,-973,342,-945,260,50,60,-945,262,-937,264,45,66,-512,305,-521,251,51,61,-509,311,-501,310,45,69,25,19,-126,-55,414,448,783,1149,720,1117,216,238,-643,-299,-716,-334,381,403,417,219,298,161,481,507,653,329,484,246,381,419,-180,677,-290,610,216,242],19040:[-9078,33997,0,0,82,25,50,60,92,29,90,37,45,66,119,213,92,295,50,61,124,196,116,193,45,68,-392,1000,-465,977,76,86,-381,1002,-379,994,71,92,891,-104,861,-44,50,60,889,-104,882,-107,45,66],20031:[-7843,15888,0,0,85,16,52,62,1,2,0,10,45,73,146,-260,59,-276,579,601,487,-206,387,-225,216,238,1040,-103,932,-122,414,436],20035:[-6588,23346,0,0,3,121,513,537],20039:[-7922,33454,0,0,-50,102,349,372,98,-221,28,-81,216,247],20040:[-8029,34486,0,0,-79,-25,50,61,-78,-26,-75,-34,45,68,-34,-125,22,-97,50,60,-41,-127,-45,-120,45,66,1666,118,1621,96,51,62,1665,116,1669,109,45,71,261,-481,186,-518,52,62,270,-478,273,-486,45,72,1568,69,1397,-15,216,254,261,-474,188,-511,315,337,1782,192,1716,159,216,238,2046,-358,1958,-401,216,238,1806,-57,1889,-16,216,238],20041:[-6740,36557,0,0,56,-10,51,62,62,-10,64,-2,45,71],21034:[-6246,22943,0,0,-9,76,51,61,-12,86,-20,85,45,69],21040:[-4032,35895,0,0,35,-77,52,62,41,-87,48,-83,45,72,-694,-1569,-617,-1530,52,62,-698,-1570,-620,-1532,84,94,-591,-1516,-594,-1509,45,72,-591,-1516,-594,-1509,77,104,-249,-1360,-171,-1324,52,62,-167,-1322,-89,-1286,52,62,-69,-1276,-73,-1268,45,72,27,-91,-66,-133,414,436,-729,-1593,-600,-1528,315,344,-305,-1392,-105,-1300,315,359,-433,-965,-632,-1059,315,359,-808,-1204,-1006,-1299,315,359,-204,-859,-328,-914,414,441,-47,-792,-153,-840,381,404],21041:[-5951,37179,0,0,64,58,51,62,-26,-22,-32,-16,45,70,1778,-748,1745,-684,349,371],22040:[-3832,34727,0,0,76,41,84,95,1,2,-3,9,77,105,1097,1082,1020,1043,52,62,904,983,908,975,45,72,-53,866,-3,754,414,439,275,124,322,36,414,436,345,-31,385,-110,414,436,1438,1158,1299,1087,349,380,53,1167,-19,1130,349,371],22041:[-1770,36237,0,0,-77,-39,52,62,-131,-68,-128,-75,45,72,-189,602,-266,563,52,62,-302,544,-298,537,45,72,23,18,-121,-54,315,347],23041:[-1449,36771,0,0,77,39,50,61,82,43,78,50,45,67,-162,-35,-85,4,78,89,-186,-46,-189,-38,72,96,97,70,174,108,50,61,92,68,88,75,45,67,-330,-127,-289,-106,50,60,-335,-128,-339,-121,45,66,916,78,839,39,52,62,916,77,919,70,45,72,420,-159,262,-240,249,285,696,-23,551,-97,282,315,1452,346,1345,291,381,405,-119,-440,-230,-496,414,439,898,76,748,0,315,349],24035:[1450,25213,0,0,-60,-62,51,62,22,20,28,15,45,71],24041:[560,37384,0,0,-196,-100,249,293],24042:[509,38215,0,0,-14,50,78,89,0,-6,-8,-8,72,96],24043:[417,41114,0,0,38,66,106,116,-6,-8,-13,-4,100,123],25032:[3134,18505,0,0,62,61,51,61,88,87,82,93,45,69],25036:[2932,26194,0,0,-59,62,82,92,-2,-1,-8,-6,75,101],26036:[5251,27224,0,0,-51,70,50,61,-60,81,-67,76,45,67,-11,309,59,360,50,61,-34,294,-39,301,45,67],26037:[6461,28240,0,0,-85,-14,50,61,-1,-2,1,-10,45,67,-41,627,-118,589,51,62,-43,626,-121,588,177,188,-11,640,-7,633,45,71,-11,640,-7,633,170,197,88,794,126,717,51,62,127,718,134,722,45,71,-1503,-352,-1435,-300,113,123,-1528,-369,-1533,-362,106,132,-904,30,-976,-7,51,62,-904,28,-900,21,45,71,-1378,-257,-1309,-205,51,62,-1310,-204,-1315,-197,45,71],26038:[5818,29752,0,0,29,-37,50,60,29,-35,35,-30,45,66],26041:[6123,37036,0,0,-80,31,51,62,-92,35,-95,27,45,71],27037:[6860,28301,0,0,-85,-14,50,61,-84,-15,-83,-24,45,67,-139,555,-187,543,51,62,-133,556,-131,548,45,71,1351,691,1354,604,216,238],27041:[7997,36600,0,0,-84,17,51,62,36,-9,35,-17,45,71,-278,65,-383,87,216,238,29,0,-74,21,216,238],28037:[9640,28394,0,0,-81,30,51,62,20,-9,17,-17,45,71,624,713,710,717,50,61,625,714,625,722,45,68,611,-513,674,-570,216,238],28038:[9503,31431,0,0,-5,75,50,61,-2,1,-10,0,45,68],28040:[9945,35535,0,0,32,-43,50,61,36,-48,43,-43,45,67,-517,311,-548,391,51,62,-512,296,-520,293,45,71],28041:[9394,37405,0,0,13,-25,50,60,-309,-975,-395,-969,51,62,-290,-977,-290,-986,45,71,968,-1053,882,-1052,117,127,920,-1052,834,-1051,149,160,946,-1052,860,-1051,181,192,808,-1052,807,-1060,109,137,808,-1052,807,-1060,142,170,808,-1052,807,-1060,174,202,625,-858,626,-813,50,61,624,-863,615,-863,45,67,171,-1008,85,-1002,51,62,170,-1009,169,-1017,45,71,295,-1361,361,-1365,82,92,370,-1364,370,-1356,75,101,349,-620,343,-706,50,60,344,-705,353,-706,45,66,590,-741,491,-545,513,557,772,-436,956,-439,513,550,-298,-969,-401,-962,216,238,1242,-436,1316,-437,349,371,1063,-1048,843,-1045,513,557,162,-1001,56,-994,216,238],29033:[12267,19391,0,0,46,72,51,62,78,124,71,128,45,70,41,1126,93,1142,50,61,91,1143,89,1150,45,67],29034:[11397,22749,0,0,3,57,50,61,-2,-4,-10,-3,45,68],29035:[12244,24231,0,0,-25,82,50,61,-26,81,-34,78,45,67,205,279,231,197,50,61,231,198,239,201,45,68,-575,-270,-784,-337,547,591],29036:[12829,27604,0,0,45,-73,51,61,47,-76,92,-150,51,61,2,0,9,4,45,69,-575,9,-501,53,51,61,-368,136,-372,143,45,69,-493,-657,-416,-694,50,60,-513,-646,-510,-639,45,66,-487,-1465,-486,-1532,50,60,-484,-1540,-476,-1540,45,66],29037:[11093,28267,0,0,4,-86,50,60,0,26,9,26,45,66,1581,1024,1667,1025,50,60,1666,1026,1666,1035,45,66],29038:[12427,30594,0,0,-86,-4,51,61,216,8,216,-1,45,69,-760,90,-759,176,50,60,-760,175,-768,175,45,66],29039:[11700,33648,0,0,62,-60,50,61,128,-122,133,-116,45,68,509,-655,472,-684,50,60,512,-654,517,-660,45,66,1127,-949,1081,-952,50,60,1127,-950,1127,-958,45,66,954,-323,953,-397,50,60,955,-315,964,-315,45,66],29040:[10860,34722,0,0,86,9,50,60,-28,-1,-29,7,45,66,1852,517,1846,583,50,60,1851,526,1846,593,76,86,1851,518,1842,517,45,66,1851,518,1842,517,71,92,1939,-614,1935,-528,76,86,1938,-628,1930,-629,71,92,1274,546,1252,630,50,61,1251,628,1243,626,45,67,976,1140,1062,1144,79,90,977,1142,977,1150,73,97],29041:[12064,36677,0,0,-4,85,51,61,-8,164,-16,164,45,69,650,313,735,320,50,60,558,307,557,315,45,66,-101,459,-187,455,51,61,-86,458,-86,450,45,69,-159,1060,-81,1023,51,61,-158,1061,-154,1068,45,69,-980,-257,-1114,-255,513,540,-1223,450,-1289,451,349,371],30031:[14825,16919,0,0,86,4,52,62,161,9,161,17,45,72,14,-6,149,1,513,540],30032:[14270,17516,0,0,-2,-86,51,61,-2,-151,6,-152,45,69,513,-71,512,54,513,538],30033:[14164,20449,0,0,-86,2,52,62,-85,0,-85,-8,45,73,586,-527,583,-441,52,62,580,-386,572,-387,45,73,15,6,-78,8,679,701,568,-1327,556,-1107,447,491],30034:[14479,22848,0,0,-15,85,52,62,-39,207,-47,205,45,72,57,341,13,325,177,188,9,323,-35,307,177,188,-48,301,-45,294,170,197,-106,439,-120,479,51,62,-123,483,-131,480,45,71,-979,-592,-968,-631,50,60,-967,-635,-956,-674,50,60,-955,-673,-947,-671,45,66,-108,545,-29,564,216,238,-17,209,140,237,349,381,47,344,-43,311,216,238],30035:[13072,24282,0,0,-2,-86,51,61,0,0,-2,-86,80,90,0,-85,8,-85,45,69,0,-85,8,-85,73,98,1303,527,1301,613,52,62,1301,617,1298,703,52,62,1302,528,1294,528,45,72,96,-177,95,-100,76,86,94,-101,86,-102,71,92,491,1062,486,1148,50,61,485,1147,476,1146,45,68,514,-857,544,-867,50,60,547,-866,549,-858,45,66,171,1000,252,972,51,61,129,1015,132,1023,45,69,717,1055,631,1050,113,124,633,1049,633,1041,107,133,-46,-89,-132,-88,80,90,-43,-89,-129,-88,166,177,-6,-91,-6,-99,73,98,-6,-91,-6,-99,160,184,462,-75,376,-76,50,61,450,-75,364,-77,104,115,354,-78,354,-86,45,67,354,-78,354,-86,99,121,731,-65,645,-67,50,60,749,-66,749,-74,45,66,853,-282,854,-327,51,62,854,-343,855,-388,51,62,856,-390,865,-390,45,71,855,-580,849,-666,83,93,856,-581,864,-581,76,103,1259,-285,1255,-200,51,62,1254,-201,1245,-201,45,71,-14,324,-9,216,349,371,848,-587,842,-675,216,238,1266,-304,1261,-208,216,238],30036:[13505,26302,0,0,-3,47,51,62,-3,51,-6,98,51,62,-1,-5,-10,-5,45,71,-37,1033,-41,1119,79,90,-36,1014,-40,1099,193,203,-41,1103,-45,1189,193,203,-27,796,-36,795,73,97,-27,796,-36,795,187,211,746,-671,743,-592,51,61,743,-588,739,-510,51,61,739,-506,736,-427,51,61,748,-711,744,-626,167,178,734,-428,726,-429,45,69,734,-428,726,-429,161,185,48,-823,43,-737,50,61,42,-738,33,-739,45,68,-368,637,-368,724,216,238,96,99,101,8,216,238,-25,900,-35,1120,457,501],30037:[14676,27954,0,0,39,2,50,60,1,1,0,10,45,66,-493,1742,-489,1656,50,61,-486,1631,-478,1632,45,68,-497,1218,-492,1132,50,61,-490,1112,-482,1112,45,68],30038:[14951,31842,0,0,12,-85,50,61,2,-1,10,0,45,68,-418,-2187,-420,-2101,76,86,-419,-2186,-427,-2187,71,92,-1024,-651,-1028,-565,51,62,-1025,-650,-1033,-650,45,71,-938,-108,-933,-194,51,62,-937,-100,-929,-99,45,71,-285,-1848,-228,-1844,50,60,-291,-1847,-292,-1839,45,66],30039:[13344,33931,0,0,4,-86,114,125,5,-95,14,-94,107,134,-78,-1600,8,-1598,51,62,43,-1595,43,-1587,45,71,670,-1105,675,-1191,113,123,677,-1216,685,-1216,106,132,-382,-1455,-296,-1453,50,61,-265,-1452,-265,-1443,45,67,-132,-249,-218,-253,50,60,-233,-255,-233,-263,45,66],30040:[14156,35089,0,0,4,-86,80,91,2,-52,5,-138,110,120,6,-145,9,-231,110,120,-1,29,2,-57,169,179,-8,272,0,272,74,99,-8,272,0,272,103,128,-8,272,0,272,162,187,442,307,429,392,50,61,443,291,435,289,45,67,-130,-574,-216,-577,80,91,-215,-578,-214,-587,74,99,-314,-1149,-315,-1101,51,62,-316,-1097,-317,-1049,51,62,-315,-1164,-323,-1164,45,71,858,342,773,329,77,88,744,324,745,315,72,94,301,312,292,227,50,61,302,311,311,310,45,67,-852,-1050,-843,-1085,50,60,-851,-1047,-843,-1045,45,66,535,-631,610,-589,50,61,627,-579,623,-572,45,67,-925,-876,-834,-872,216,238,-5,-19,3,-239,697,741],30041:[14653,36206,0,0,18,-85,144,155,24,-109,32,-107,138,164,-1635,828,-1549,835,52,62,-1624,829,-1538,836,115,125,-1587,832,-1501,839,147,157,-1502,840,-1503,849,45,72,-1502,840,-1503,849,108,135,-1502,840,-1503,849,140,167,-710,1572,-792,1585,52,62,-791,1584,-792,1576,45,72,-876,-103,-835,-99,83,93,-875,-102,-876,-94,76,103,-1635,822,-1513,832,249,274,-783,-149,-841,-219,216,238],30043:[14548,41929,0,0,-33,-79,52,62,22,50,30,47,45,72,-19,-31,-103,-234,349,393],31029:[16770,12778,0,0,18,84,51,61,35,166,26,168,45,69],31030:[16183,14434,0,0,-1,86,50,61,-1,1,-9,1,45,68,-213,-131,-299,-132,134,144,-298,-133,-298,-141,128,151],31031:[16593,16961,0,0,77,11,50,61,-10,0,-11,8,45,68,-1166,-1287,-1302,-1289,513,540],31032:[16387,18560,0,0,-86,2,50,61,-118,2,-118,-7,45,67],31035:[16545,24345,0,0,-55,67,51,61,-138,168,-145,162,45,70,-320,-266,-256,-316,50,61,-256,-315,-251,-308,45,68,-1561,572,-1565,658,110,120,-1563,573,-1571,573,103,128],31037:[15576,27725,0,0,-86,0,52,62,-142,-2,-142,-10,45,72,-8,1915,-6,1832,50,61,-4,1821,4,1821,45,67,111,566,40,537,52,62,41,536,44,528,45,72,28,7,-128,5,414,445],31038:[15325,31805,0,0,86,4,50,61,120,6,120,15,45,67,142,-1660,-77,-1672,579,623],31039:[15465,33612,0,0,7,-56,50,61,1,7,9,8,45,67,43,-1245,39,-1331,50,61,45,-1230,53,-1231,45,67,1404,-264,1380,-213,50,61,1379,-214,1372,-218,45,67],31040:[15473,35594,0,0,-4,86,50,61,0,-37,-8,-38,45,68,-228,-951,-232,-866,50,61,-234,-867,-242,-867,45,68,1131,400,1216,416,50,61,1119,399,1117,407,45,68,637,98,636,151,50,61,636,92,628,92,45,67,-49,-1150,-45,-1206,50,60,-48,-1151,-40,-1150,45,66],31041:[15678,35964,0,0,-84,-18,50,61,37,7,39,-1,45,67],32030:[17150,14009,0,0,84,-16,51,61,173,-32,175,-23,45,69,618,-945,513,-1094,349,385],32031:[17365,16318,0,0,-18,-85,50,61,-18,-90,-10,-92,45,67,102,109,80,30,50,61,103,107,111,105,45,67,-254,-1270,-259,-1337,50,60,-252,-1261,-244,-1262,45,66],32032:[17866,18657,0,0,-84,19,50,60,0,0,-84,19,76,86,-1,-1,-3,-9,45,66,-1,-1,-3,-9,71,92,-389,-1553,-473,-1535,50,61,-390,-1554,-392,-1562,45,68,317,-1286,299,-1370,50,60,324,-1257,333,-1259,45,66,114,-799,124,-714,51,61,128,-668,120,-668,45,69],32036:[18984,25533,0,0,-85,14,51,62,10,-2,8,-11,45,71],32037:[17192,27771,0,0,39,77,50,61,43,89,36,93,45,68],32038:[17693,31331,0,0,67,10,50,60,75,12,74,20,45,66],32040:[17683,34845,0,0,30,44,50,61,-4,-5,-11,0,45,67,727,470,698,551,51,62,698,550,690,547,45,71,202,-772,247,-759,50,61,203,-770,201,-762,45,67,187,517,132,425,216,238,1362,-151,1302,-230,216,238],32041:[17804,36064,0,0,-30,80,51,62,-41,105,-49,103,45,71,-405,378,-375,297,51,62,-413,402,-405,405,45,71,356,598,276,568,50,60,355,596,358,589,45,66],33031:[20777,16858,0,0,39,76,51,62,41,83,34,87,45,71,277,-376,238,-453,50,61,226,-480,233,-484,45,68,-519,-1327,-563,-1401,51,62,-518,-1329,-511,-1333,45,71,-128,-851,-166,-927,50,61,-127,-852,-119,-856,45,68,-536,-1174,-458,-1214,216,238],33032:[21061,18023,0,0,-38,-77,51,62,1,-2,8,-6,45,71,-781,2,-820,-74,50,61,-769,25,-761,22,45,67,-324,-640,-363,-716,51,62,-362,-716,-354,-720,45,71,207,523,130,562,50,60,205,522,202,515,45,66,-61,-126,-99,-203,146,156,-107,-220,-99,-224,139,166,-36,519,-110,554,50,61,-37,519,-41,511,45,67,-522,498,-543,457,50,61,-544,453,-565,412,50,61,-570,399,-562,395,45,67,-1089,724,-1072,759,76,86,-1092,722,-1099,725,71,92],33033:[20776,20099,0,0,38,76,76,86,-6,-10,-14,-6,71,92],33035:[20690,25072,0,0,36,-4,52,62,1,1,2,9,45,72],33045:[19849,45674,0,0,-47,-71,50,61,-47,-72,-40,-77,45,67],34029:[22680,12545,0,0,-99,-3,216,238,-415,-9,-417,93,216,238],34031:[21353,16834,0,0,-77,39,50,61,-1,0,-5,-8,45,67],34032:[21425,17986,0,0,31,69,52,62,30,69,22,72,45,72,1621,-693,1631,-607,84,95,1605,-807,1597,-806,77,105,1707,-370,1638,-342,52,62,1715,-375,1712,-382,45,72,486,1019,525,1095,51,62,539,1125,532,1129,45,71,254,696,293,773,51,62,253,698,246,702,45,71,1312,-479,1482,-560,481,519,1614,-791,1636,-617,481,516],34033:[22129,20128,0,0,-39,-76,51,62,9,16,16,12,45,71,933,1023,1010,985,50,61,934,1024,938,1031,45,67,-324,-638,-363,-714,51,62,-314,-620,-307,-624,45,71,551,-166,624,-211,77,88,638,-218,642,-210,72,94,530,572,568,650,51,62,527,569,519,572,45,71,59,-569,98,-493,50,61,58,-568,51,-564,45,68,-1,13,-41,-67,216,238,-128,-240,-170,-324,216,238,430,109,340,153,216,238],34034:[22890,21816,0,0,-39,-77,52,62,-53,-105,-45,-109,45,72,230,916,280,892,50,61,283,890,333,866,50,61,215,925,219,932,45,68,192,-264,231,-188,51,62,238,-170,231,-166,45,71,-39,-213,-84,-307,216,238,201,-260,242,-179,216,238],34035:[21552,24492,0,0,-77,38,50,60,15,-9,12,-17,45,66],34036:[21557,26872,0,0,-77,39,50,61,-99,48,-102,41,45,68],34037:[22623,29683,0,0,-39,-76,50,61,-37,-76,-30,-80,45,68],34042:[22012,38295,0,0,-59,156,745,778],35029:[25063,12774,0,0,-85,6,50,61,-85,5,-85,-4,45,67],35031:[25140,17050,0,0,85,-12,50,61,149,-19,150,-10,45,68],35032:[23919,17192,0,0,85,-11,50,61,84,-10,85,-1,45,68,155,212,70,229,51,62,225,196,224,188,45,70,528,117,353,151,381,417],35034:[24453,22125,0,0,76,-39,50,61,90,-44,94,-37,45,68,-449,343,-526,382,50,61,-551,394,-555,386,45,67,804,1211,765,1135,50,60,815,1231,823,1227,45,66,-983,730,-1022,654,51,62,-1024,646,-1017,642,45,71,-847,998,-886,921,51,62,-884,921,-877,917,45,71,751,1098,712,1021,50,61,705,1005,712,1001,45,68,73,-304,56,-339,50,61,55,-343,63,-347,45,67],35035:[24589,24080,0,0,-78,37,78,89,-2,-1,-6,-9,72,96,-246,118,-208,196,83,93,-195,226,-202,230,76,103,-972,-67,-886,-111,216,238,-1163,-96,-1115,-1,216,238,-236,124,-192,216,216,238],35036:[25204,26582,0,0,-76,38,50,61,-1,-1,-5,-8,45,67,5,862,30,909,76,86,31,915,24,919,71,92],35037:[24857,28173,0,0,77,-39,50,61,78,-38,81,-31,45,67,-778,386,-740,349,50,61,-777,386,-771,392,45,67,199,839,160,762,76,86,161,761,168,757,71,92],35038:[24679,30921,0,0,-39,-77,50,60,-57,-115,-49,-119,45,66,689,-1263,612,-1224,50,60,584,-1211,580,-1219,45,66],35039:[23806,32306,0,0,76,-40,51,62,76,-38,80,-31,45,71,-21,3,66,-41,216,238],35042:[24174,39093,0,0,-81,-29,50,61,-108,-39,-105,-47,45,67],36029:[27204,12770,0,0,-4,86,76,86,-1,1,-10,0,71,92,344,-1006,419,-1001,50,61,334,-1005,334,-997,45,68,181,-928,95,-932,76,86,204,-928,204,-936,71,92,418,-1664,385,-1741,52,62,383,-1744,350,-1821,52,62,429,-1639,437,-1643,45,73,38,-740,35,-681,50,60,38,-747,29,-748,45,66,416,-1651,351,-1803,943,976],36034:[26671,22802,0,0,76,-40,134,144,1,0,5,8,128,151],36035:[25900,23936,0,0,30,59,134,144,33,67,25,70,128,151],36036:[26090,27508,0,0,77,-38,51,62,89,-43,93,-36,45,71,-577,-975,-537,-898,113,123,-523,-868,-530,-864,106,132,-117,-213,-79,-137,113,123,-118,-212,-125,-208,106,132,884,149,961,110,50,61,853,166,857,174,45,67,137,-68,213,-106,50,61,213,-105,217,-97,45,67,-496,-831,-452,-747,216,238],36037:[26607,28681,0,0,41,76,82,92,-16,-27,-23,-23,75,101,-929,-939,-853,-978,50,61,-951,-927,-947,-920,45,68,-276,275,-199,236,50,61,-276,275,-199,236,77,88,-200,238,-196,245,45,67,-200,238,-196,245,72,94,-166,220,-89,181,51,62,-57,167,-53,174,45,71,-1054,-493,-1015,-416,50,61,-1072,-526,-1079,-522,45,67,-614,862,-653,786,51,61,-463,1157,-455,1153,45,69,-243,-456,-203,-380,51,62,-244,-454,-251,-450,45,71,-928,-247,-904,-198,50,61,-902,-194,-877,-146,50,61,-930,-247,-937,-244,45,67,155,809,137,772,51,62,135,769,117,732,51,62,161,820,169,816,45,71,228,274,276,346,51,62,228,276,221,280,45,71,-1203,424,-1164,500,51,61,-1078,666,-1086,670,45,69,-87,-166,-36,-70,381,403,-311,-590,-261,-494,216,238,-233,-450,-182,-355,216,238,-457,-870,-410,-781,216,238],36038:[27215,29797,0,0,47,72,82,93,46,71,39,76,76,102,172,975,199,898,50,60,204,887,212,890,45,66,258,1874,338,1841,50,61,244,1881,247,1888,45,68,62,101,109,173,51,62,124,197,117,202,45,71,-82,559,-159,597,50,60,-188,610,-192,603,45,66,103,915,65,838,51,62,118,945,80,868,177,188,119,944,126,940,45,71,119,944,126,940,170,197,-268,1178,-230,1255,51,62,-268,1179,-276,1183,45,71,-1716,1819,-1624,1784,216,238,-60,1207,30,1162,216,238],37028:[28794,10591,0,0,-29,-81,108,118,10,24,17,21,102,126,514,-540,437,-501,52,62,403,-484,399,-492,45,72,30,-278,68,-200,414,436,844,-357,862,-503,381,410],37029:[27714,11127,0,0,33,79,79,90,-18,-41,-26,-38,73,97,1809,1597,1802,1683,50,61,1799,1705,1791,1704,45,68,1224,1213,1225,1127,76,86,1227,1097,1235,1097,71,92,1745,871,1668,866,50,60,1657,864,1658,856,45,66,355,1624,401,1626,51,61,423,1627,469,1629,51,61,473,1630,518,1632,51,61,356,1625,356,1634,45,69,206,1603,292,1604,50,60,232,1604,318,1605,76,86,317,1606,317,1614,45,66,317,1606,317,1614,71,92,972,732,1058,735,50,61,1066,736,1065,745,45,68,533,51,500,-28,51,61,500,-27,467,-106,110,120,534,49,542,46,45,69,534,49,542,46,103,128,742,1048,737,1134,50,60,745,978,737,977,45,66,859,-8,780,24,77,88,757,32,754,25,72,94,625,-246,652,-174,51,61,654,-164,646,-161,45,69,1259,723,1265,637,50,61,1266,638,1274,639,45,68,814,1655,900,1658,50,61,920,1659,1006,1661,50,61,1005,1663,1005,1671,45,67,63,1133,67,1067,50,60,69,1068,77,1068,45,66,16,1568,22,1482,50,60,24,1466,32,1467,45,66,1232,1054,1238,969,50,61,1246,848,1254,849,45,67,754,598,751,684,106,116,749,702,741,701,100,123,869,839,784,835,50,61,746,831,747,823,45,67],37030:[28490,13714,0,0,86,5,51,61,-60,-4,26,1,80,90,-75,-5,11,0,137,148,-118,-6,-118,2,45,69,-118,-6,-118,2,73,98,-118,-6,-118,2,131,155,-498,907,-413,913,166,177,-524,906,-525,914,160,184,-180,622,-183,663,50,61,-184,667,-187,709,50,61,-182,623,-190,623,45,68,399,-832,313,-834,50,60,409,-833,410,-841,45,66,-283,360,-276,274,51,61,-273,257,-265,258,45,69,-304,633,-296,548,51,61,-292,513,-283,514,45,69,-272,-88,-267,-174,80,90,-266,-172,-258,-172,73,98,476,-542,471,-461,50,60,469,-450,461,-450,45,66],37038:[27535,30288,0,0,47,71,51,62,46,71,39,76,45,71,200,374,277,413,76,86,309,430,306,438,71,92,400,989,438,1066,51,62,437,1065,429,1069,45,71,682,1264,606,1304,51,62,680,1264,676,1257,45,71,216,-387,178,-464,50,60,217,-389,224,-393,45,66,596,1323,639,1404,216,238],37039:[28938,32870,0,0,-76,39,83,93,-93,47,-97,40,76,103,-70,-177,-14,-200,52,62,-14,-198,-11,-191,45,72,-408,-483,-368,-407,51,62,-416,-495,-423,-491,45,71,-4,9,-84,50,216,238],38031:[29983,16265,0,0,-81,-31,50,61,-79,-32,-76,-40,45,68,908,590,903,652,50,61,902,651,894,650,45,68,605,429,535,480,50,61,617,419,612,412,45,68],38038:[31712,29819,0,0,20,83,51,62,-1,1,-9,3,45,71],38040:[29766,34658,0,0,39,76,51,62,-1,1,-8,5,45,71,222,-728,261,-651,80,90,270,-629,263,-625,73,98],39035:[33844,25073,0,0,-189,-25,414,452],39036:[33588,25784,0,0,85,11,52,62,165,22,164,30,45,72,138,562,164,400,414,447,-402,399,-388,305,216,238,-13,-8,150,13,414,447,-68,97,-91,254,414,446],39037:[33173,28841,0,0,-84,20,52,62,-94,21,-96,13,45,72,72,-11,-78,25,349,380,242,664,345,640,216,238],39038:[32919,29807,0,0,-83,21,51,62,-100,24,-102,16,45,71,446,377,425,289,381,403,780,461,903,434,381,406,768,51,749,-12,381,403,802,595,736,620,381,403,463,2,484,89,381,403],40033:[35582,20270,0,0,81,204,513,557],40034:[34143,22035,0,0,-101,36,579,601],40035:[33828,23880,0,0,86,-1,52,62,1,2,1,10,45,72,10,-6,120,-7,282,304],40036:[35320,25650,0,0,81,-30,50,61,1,1,4,9,45,67],40037:[35653,29218,0,0,-92,22,414,436],40038:[34571,30052,0,0,83,-19,148,159,107,-24,109,-16,141,169,-563,889,-481,862,84,94,-588,898,-586,906,77,104,-640,-322,-615,-240,52,62,-592,-162,-600,-160,45,72,-311,437,-291,479,51,61,-314,433,-321,437,45,70,-26,0,95,-28,381,406,-490,844,-541,689,381,414,-562,-36,-524,75,381,405,452,401,447,515,381,404],40039:[34231,33694,0,0,76,-40,52,62,404,-213,408,-206,45,72,1189,-1120,1108,-1093,52,62,1082,-1086,1080,-1093,45,72,102,-61,296,-164,381,425,1215,-1123,1095,-1082,349,374,823,-948,859,-858,349,371],40040:[35675,34999,0,0,-63,-139,777,808],41032:[38171,18556,0,0,-31,-81,50,61,-41,-111,-33,-114,45,68,-790,-109,-869,-76,51,61,-1020,-15,-1023,-23,45,69,-1565,-436,-1484,-466,76,86,-1479,-467,-1476,-459,71,92,-907,-473,-987,-442,50,60,-1010,-435,-1013,-442,45,66,-1261,-1357,-1291,-1437,51,61,-1300,-1463,-1292,-1466,45,69,-431,-1340,-400,-1260,51,61,-369,-1177,-377,-1174,45,69,-377,-397,-297,-428,109,119,-456,-366,-453,-358,102,127,-1142,233,-1174,154,52,62,-1215,46,-1208,43,45,73,-1290,50,-1321,-30,50,61,-1289,48,-1281,45,45,67,-525,-1147,-606,-1351,349,393,-1118,310,-1199,105,679,723],41033:[36149,20038,0,0,33,79,51,62,513,1228,505,1231,45,70,1190,-484,1158,-564,51,61,1159,-564,1167,-567,45,69,490,187,478,154,51,62,476,150,463,116,51,62,461,106,469,103,45,71,1894,-91,1863,-171,50,61,1858,-186,1866,-189,45,67,1307,33,1276,-48,198,209,1478,476,1486,473,192,217,1723,-812,1643,-780,52,62,1831,-855,1751,-823,181,192,1601,-765,1598,-772,45,72,1601,-765,1598,-772,174,202],41034:[38006,22766,0,0,31,81,51,62,-6,-12,-14,-9,45,71,-927,-1175,-957,-1255,52,62,-985,-1333,-977,-1336,45,72,-998,-1326,-1101,-1288,447,469,-1521,-1445,-1600,-1650,315,359,-1070,-644,-1018,-506,447,476,-749,-963,-783,-1049,216,238,-596,-566,-630,-652,216,238],41035:[37877,23390,0,0,-30,-80,51,62,45,122,53,119,45,71,-405,147,-376,227,51,62,-425,95,-433,98,45,71,-522,565,-536,650,134,144,-537,649,-546,647,128,151,33,108,-29,-61,216,252],41037:[37019,28288,0,0,15,61,50,61,13,61,5,63,45,67,764,116,847,96,84,95,1025,54,1027,62,77,105,979,839,1065,843,50,61,1081,845,1080,853,45,67,-437,682,-522,698,52,62,-378,670,-380,661,45,72,835,423,702,446,315,342,606,-36,645,123,481,514,-417,684,-633,726,381,425],41038:[37779,31233,0,0,1,63,50,61,-1,-8,-10,-8,45,67],42028:[38969,9051,0,0,-36,78,51,61,57,-126,49,-130,45,69,681,18,754,-26,110,120,682,19,687,26,103,128,-404,1706,-402,1620,136,147,-404,1745,-396,1745,130,154,-490,-91,-522,-21,80,90,-528,-13,-535,-16,73,98,327,1369,327,1455,51,61,328,1626,319,1626,45,69,-241,1135,-244,1221,52,62,-238,1020,-240,1106,181,191,-250,1366,-258,1365,45,72,-250,1366,-258,1365,174,201,1034,1177,1024,1091,52,62,1035,1176,1044,1175,45,72,987,861,972,776,149,159,971,758,979,757,141,169,336,1106,330,1192,52,62,335,1107,327,1106,45,72,1183,-149,1111,-103,51,61,1182,-149,1177,-156,45,69,-234,1083,-241,1303,414,458,1026,1160,1005,990,414,448,993,930,966,774,414,446,341,1125,328,1301,349,384,782,85,608,220,414,458,-352,727,-352,535,414,453,239,970,243,830,349,377],42029:[38328,11191,0,0,1,86,51,62,0,157,-8,157,45,70],42031:[39292,16871,0,0,80,-31,51,61,1,1,4,8,45,69],42032:[39732,18581,0,0,29,81,51,61,-16,-39,-24,-37,45,69,-316,-1333,-285,-1253,52,62,-283,-1249,-252,-1169,52,62,-377,-1488,-385,-1485,45,72,-636,-785,-717,-756,52,62,-578,-806,-581,-814,45,73,-340,-1412,-261,-1207,349,393,-586,-796,-704,-754,481,506,-91,115,-123,22,513,535,-1159,-580,-1273,-537,447,471,-155,435,12,372,381,417,97,202,135,309,381,404,82,-580,242,-636,513,547],42033:[38767,19521,0,0,30,80,50,61,0,0,30,80,78,89,34,95,26,98,45,68,34,95,26,98,72,96,330,1414,406,1373,50,61,436,1358,440,1365,45,68,1281,816,1241,740,50,60,1288,827,1295,823,45,66,-489,-35,-409,-66,52,62,-398,-70,-317,-100,84,95,-206,-141,-203,-133,45,73,-206,-141,-203,-133,77,105,809,-41,859,-59,50,60,859,-57,862,-50,45,66,-473,-454,-553,-424,52,62,-344,-504,-347,-512,45,73,-678,1626,-638,1701,50,61,-679,1628,-686,1632,45,68,948,136,868,168,50,60,869,166,866,159,45,66,317,272,201,306,381,405,-237,-219,-316,-425,613,657,-414,79,-494,114,414,436,32,-248,118,-281,349,371],42034:[38881,22933,0,0,-43,74,50,61,5,-12,-2,-17,45,68,-709,113,-629,80,82,93,-732,124,-728,132,76,102],42035:[39867,23648,0,0,81,-30,50,61,-31,13,-29,21,45,67,-314,-34,-322,-65,106,116,-312,-32,-304,-34,100,123,-385,1067,-334,1205,1041,1071],42036:[38832,26914,0,0,30,81,50,61,28,80,20,83,45,68,-374,-1039,-345,-958,50,60,-378,-1044,-385,-1041,45,66,-111,-801,10,-847,315,341,639,721,564,528,447,488],42037:[40068,29208,0,0,-25,-82,52,62,-32,-107,-24,-110,45,72,-52,649,28,619,52,62,-51,650,-48,658,45,72,145,216,91,73,349,379,219,534,182,436,349,371,-1046,-1521,-997,-1389,447,475,-522,-1382,-548,-1461,645,667],42038:[38848,30216,0,0,86,3,50,61,100,4,99,13,45,68,292,-448,320,-367,77,88,285,-466,277,-463,72,94,408,917,301,963,349,372],43028:[40153,10375,0,0,16,84,51,61,54,289,45,291,45,69],43029:[41106,11795,0,0,16,85,52,62,15,84,6,86,45,73,-559,-330,-474,-341,182,193,-733,-305,-732,-297,175,203,-616,-1068,-688,-1057,52,62,-692,-1057,-765,-1047,52,62,-607,-1070,-609,-1078,45,73,-711,-315,-498,-344,679,722,-620,-1061,-764,-1041,679,708],43030:[42135,14493,0,0,8,27,52,62,187,-210,168,-280,50,61,190,-201,198,-203,45,67,-46,-84,-22,-1,52,62,-23,-2,-31,0,45,72,-519,-389,-604,-372,52,62,-633,-367,-635,-376,45,72,-43,-97,-18,-10,414,436,-126,-396,-103,-307,414,436],43031:[42328,16134,0,0,6,-86,52,62,8,-84,16,-84,45,72,0,-854,-16,-938,52,62,-16,-942,-7,-943,45,72,-622,-930,-605,-846,52,62,-622,-930,-605,-846,148,159,-623,-929,-631,-927,45,72,-623,-929,-631,-927,141,169,-585,-770,-501,-787,52,62,-585,-770,-501,-787,342,352,-584,-769,-582,-761,45,72,-475,-143,-459,-59,52,62,-475,-143,-459,-59,214,225,-475,-143,-459,-59,311,322,-449,1,-457,3,45,73,-449,1,-457,3,207,235,-519,-421,-508,-335,52,62,-509,-336,-517,-335,45,72,-1041,-56,-1026,77,381,408,-7,6,0,-79,447,469,-120,-823,-12,-843,414,436,-330,418,-192,366,381,411,-573,-778,-440,-806,381,408,-385,-804,-265,-828,414,439,-56,302,-48,175,447,472,24,-736,-110,-737,414,441],43032:[40858,18291,0,0,-30,-81,51,61,-41,-113,-33,-116,45,69,814,83,900,75,52,62,910,74,995,66,84,95,756,90,757,98,45,73,756,90,757,98,77,105,388,145,474,135,52,62,354,148,439,139,473,484,331,152,332,160,45,72,410,332,432,415,51,61,447,475,439,477,45,69,499,-388,419,-354,51,61,290,-301,287,-308,45,69,836,654,830,568,51,61,843,726,851,726,45,69,372,140,590,116,513,557,956,447,969,584,414,442,121,155,70,27,447,475,776,81,973,62,481,521,-19,790,10,864,414,436,748,-944,849,-1139,481,525,969,658,984,795,447,475,-264,-906,-326,-1054,381,413,129,-1160,2,-1113,447,474,476,-1271,341,-1226,481,510],43033:[40907,19263,0,0,32,79,52,62,0,0,32,79,116,127,31,79,23,82,45,72,31,79,23,82,109,137,-444,473,-522,510,51,61,-522,509,-525,501,45,69,1185,838,1121,828,52,62,1114,826,1115,818,45,72,-241,1339,-212,1400,52,62,-213,1399,-221,1403,45,72,844,1087,856,1172,52,62,871,1276,863,1277,45,73,0,-18,35,70,414,436,-201,1392,-104,1345,414,436,710,304,722,407,414,436,116,1186,192,1144,414,436,988,1896,1002,2043,414,444,10,1009,43,1067,414,436,-295,121,-262,195,349,371,363,660,293,700,414,436,1180,844,1116,834,414,436,96,384,137,461,414,436,1369,1587,1357,1492,216,238,531,561,443,610,414,436,529,425,490,355,349,371,841,1030,874,1248,547,591],43034:[41873,22110,0,0,-67,7,50,61,8,-2,7,-10,45,68,-147,563,-94,559,77,88,-95,560,-94,569,72,94,-517,801,-578,831,52,62,-577,830,-581,822,45,73,456,1206,534,1170,84,95,533,1172,537,1179,77,105,290,1175,324,1249,182,193,289,1176,282,1180,175,203,-1035,1119,-1018,1141,50,60,-1016,1144,-999,1167,50,60,-1035,1120,-1042,1125,45,66,-1090,895,-1053,1010,447,471,399,657,278,674,447,471,-300,-708,-205,-713,414,436,-510,804,-571,835,679,701,298,1178,332,1252,645,667,-659,1025,-578,993,381,403,-90,-744,-100,-838,414,436],43035:[42081,23815,0,0,-32,-79,51,61,37,90,45,87,45,69,165,1097,154,1003,414,436,-1017,16,-938,-13,216,238],43036:[40579,26178,0,0,28,81,51,61,42,122,70,203,221,231,75,218,67,221,45,68,1292,-131,1310,-47,399,409,1476,-226,1392,-208,51,61,1284,-186,1283,-194,45,69,214,426,234,509,245,255,1143,-584,1206,-416,349,385,1409,-543,1533,-596,414,441,357,378,227,408,381,408,1278,411,1243,262,414,445],43037:[41306,27922,0,0,-85,15,52,62,-1,-1,-3,-9,45,72,463,1069,543,1044,50,60,542,1045,544,1053,45,66],43038:[40808,29924,0,0,30,81,52,62,-22,-56,-30,-53,45,72,150,405,164,444,80,90,163,444,155,447,74,98,900,1430,877,1347,52,62,925,1516,933,1514,45,72,556,148,552,224,77,88,555,149,547,148,72,94,338,704,368,784,52,62,306,623,298,626,45,72,757,465,843,468,50,61,758,466,758,475,45,67,569,446,655,451,148,159,710,455,710,463,141,169,396,972,434,1075,349,371,-11,-48,32,68,315,340,-46,1178,-116,1008,349,386,800,1492,866,1529,249,271,76,143,152,339,381,423,440,574,322,618,349,374,-131,1464,-281,1469,315,345,-379,279,-440,107,315,352,1053,1356,1073,1469,381,404,-578,749,-368,681,414,458,564,440,699,447,349,376,432,1131,474,1240,381,404],43039:[40089,31999,0,0,18,74,249,271],44030:[42249,14753,0,0,32,78,52,62,-1,1,-8,4,45,73,298,-81,265,-161,50,61,299,-83,306,-86,45,67,208,-215,176,-275,52,62,173,-283,180,-287,45,73,8,4,40,81,547,569,479,223,460,150,447,469,200,-217,168,-276,547,569,340,-819,190,-797,414,444,180,-554,209,-475,547,569,631,-909,567,-894,547,569],44031:[42962,16188,0,0,79,-31,50,61,79,-30,82,-22,45,67,1141,-274,1222,-305,52,62,1225,-307,1305,-338,52,62,1305,-336,1308,-329,45,72,577,70,607,151,50,61,577,70,607,151,106,116,570,53,562,56,45,68,570,53,562,56,100,123,288,67,208,98,52,62,209,96,206,88,45,72,-352,-853,-436,-834,52,62,-305,-864,-306,-873,45,72,1170,673,1090,704,117,127,1199,660,1196,652,109,137,1254,187,1334,155,52,62,1337,154,1417,122,52,62,1417,124,1420,131,45,72,657,-192,743,-193,51,61,888,-192,888,-184,45,69,-489,-941,-405,-961,52,62,-492,-939,-490,-931,45,72,456,-153,597,-166,447,475,-337,-983,-212,-1017,414,440,-82,-783,-124,-889,447,470,1209,980,1302,943,513,535,407,191,355,60,447,475,-313,-855,-424,-830,447,470,762,850,820,999,349,381,-491,482,-412,688,645,689,-615,-1202,-592,-1122,447,469,1237,187,1398,123,414,449,-472,-392,-491,-208,414,451,-191,85,-44,30,447,479,-551,-1063,-498,-955,414,438],44032:[43489,18871,0,0,86,-7,52,62,85,-6,85,2,45,72,-1102,112,-1017,100,52,62,-1017,102,-1016,110,45,72,-1281,-855,-1196,-866,52,62,-1281,-855,-1196,-866,117,127,-1116,-875,-1115,-867,45,73,-1116,-875,-1115,-867,109,137,538,-795,524,-837,50,60,541,-791,549,-794,45,66,-709,-1411,-629,-1441,52,62,-625,-1442,-544,-1472,52,62,-718,-1407,-638,-1437,246,257,-536,-1474,-533,-1466,45,72,-268,-1321,-353,-1310,51,61,-352,-1311,-353,-1320,45,69,-937,-780,-1023,-769,51,61,-850,-792,-851,-800,45,69,-776,216,-841,226,51,61,-849,226,-850,218,45,69,190,-939,104,-928,52,62,188,-940,187,-948,45,72,-314,-1011,-229,-1022,51,61,-36,-1047,49,-1058,51,61,53,-1059,138,-1070,51,61,-313,-1010,-312,-1001,45,69,297,121,215,127,149,159,308,119,307,111,141,169,-1192,-699,-1277,-690,52,62,-1276,-691,-1277,-699,45,72,98,-1820,16,-1795,52,62,16,-1796,14,-1804,45,72,-793,-139,-804,-224,52,62,-809,-277,-801,-278,45,73,668,-947,682,-912,50,61,666,-950,658,-947,45,68,-47,-3,73,-12,414,438,-1164,114,-1031,96,447,474,-1268,-863,-1129,-880,481,509,-588,-1554,-771,-1485,513,552,183,-932,96,-921,447,469,303,127,222,133,414,436,-1142,-699,-1265,-685,447,472,185,-1751,155,-1826,447,469,-229,163,-310,173,414,436,-788,-54,-814,-256,481,522,-902,-1082,-931,-1300,481,525],44033:[42745,19974,0,0,85,-11,51,61,-81,11,4,0,138,149,85,-10,86,-2,45,69,85,-10,86,-2,132,157,-326,-281,-315,-196,51,61,-333,-322,-341,-321,45,69,956,-124,1024,-128,51,61,1032,-127,1033,-119,45,69,70,-152,58,-238,51,61,60,-237,68,-238,45,69,205,-709,205,-681,51,61,860,-648,940,-661,414,436],44034:[43349,22937,0,0,79,-32,51,62,79,-30,82,-23,45,70,-972,-939,-985,-1024,51,62,-971,-940,-962,-942,45,71,-814,254,-823,169,51,62,-826,136,-818,135,45,71,602,39,559,57,50,60,560,55,557,47,45,66,932,-82,780,-26,414,446],44035:[43875,25296,0,0,74,-42,52,62,1,1,5,8,45,72,-1474,-159,-1462,-74,51,61,-1463,-75,-1471,-74,45,69,5,-10,99,-63,447,469,-1216,-915,-1433,-880,513,557,-1409,-1029,-1317,-1041,381,403],44036:[44036,26271,0,0,77,-38,52,62,0,0,77,-38,310,320,1,1,5,8,45,72,-1153,820,-1236,841,52,62,-1240,842,-1324,863,52,62,-1323,861,-1325,853,45,72,-312,754,-229,732,52,62,-193,724,-191,732,45,72,-929,634,-1013,653,52,62,-930,633,-932,625,45,72,313,547,341,547,52,62,345,547,373,548,52,62,380,549,379,557,45,72,-1227,-573,-1186,-498,51,61,-1154,-436,-1161,-432,45,69,263,172,205,193,52,62,198,194,195,187,45,72,-1329,875,-1380,937,447,469,-397,770,-213,722,447,485,-1633,-55,-1643,-159,381,403,-1452,274,-1422,428,381,412,-1418,491,-1398,687,481,520,-1617,121,-1627,17,381,403,-1957,845,-1921,987,349,378],44037:[42801,29607,0,0,86,6,51,62,-74,-4,-74,4,45,71,-588,-1891,-565,-1781,481,504,-174,-1759,-226,-1963,513,555,-482,-1559,-350,-1590,513,540],44038:[42747,30827,0,0,-82,204,414,458],45028:[45422,10579,0,0,55,-67,52,62,56,-65,62,-60,45,72,-139,158,1,-11,513,557],45029:[45584,10675,0,0,-52,68,52,62,6,-9,0,-14,45,73,-36,57,-171,230,547,591],45031:[46020,16443,0,0,55,-22,149,160,1,1,4,9,142,170,-1009,-416,-929,-447,84,95,-967,-432,-887,-463,116,127,-1037,-405,-957,-436,149,159,-775,-504,-772,-496,77,105,-775,-504,-772,-496,109,137,-775,-504,-772,-496,141,169,269,-410,188,-382,52,62,105,-354,102,-361,45,72,-773,-510,-797,-573,52,62,-772,-511,-764,-514,45,72,-993,-512,-1073,-482,52,62,-1096,-473,-1176,-442,52,62,-806,-585,-809,-592,45,72,-1576,532,-1521,511,52,62,-1517,509,-1462,488,52,62,-1458,487,-1403,466,52,62,-1576,533,-1573,541,45,72,-332,-753,-412,-721,138,148,-5,-884,-8,-892,132,156,-142,-55,-104,31,513,535,394,-1041,277,-1001,513,538,-780,-513,-804,-575,414,436,316,434,434,386,414,440,-294,-53,-329,-152,414,436,-1311,473,-1384,283,349,390,-245,108,-281,9,381,403,-1431,-326,-1406,-264,414,436,-156,644,-70,612,349,371],45032:[44470,17786,0,0,-80,32,116,127,64,-27,61,-35,109,137,51,557,-26,586,149,159,-25,585,-28,577,141,169,79,-198,159,-231,52,62,102,-208,182,-240,84,95,80,-197,84,-190,45,72,80,-197,84,-190,77,105,32,-593,-55,-556,414,436,84,-207,172,-243,414,436,58,560,-17,590,414,436,235,-271,322,-308,414,436,591,180,676,141,414,436],45034:[45026,22590,0,0,-81,31,82,93,70,-28,67,-36,76,102],45035:[45146,24028,0,0,25,63,50,61,27,72,19,75,45,68,386,-370,352,-449,50,61,387,-371,395,-375,45,68],45036:[45198,27310,0,0,31,80,281,291,41,105,72,186,346,357,-436,496,-357,461,52,62,-434,496,-431,504,45,73,970,-697,891,-667,51,62,969,-698,966,-705,45,71,-401,-760,-374,-679,52,62,-402,-759,-410,-756,45,72,-610,-1077,-586,-1014,51,61,-588,-1014,-595,-1011,45,69,-424,484,-282,420,811,842,-391,-749,-346,-615,447,475],45037:[45656,29518,0,0,-35,-70,52,62,1,-1,8,-5,45,73,-719,-1251,-684,-1172,52,62,-628,-1040,-636,-1037,45,73,-64,42,-26,119,52,62,68,309,61,313,45,73,240,209,176,80,1009,1038]}/*}UP_RS*/;
const UP_RC=new Map();
function upRS(tk){let L=UP_RC.get(tk);if(!L){L=[];const A=UP_RS[tk];if(A)for(let i=2;i+5<A.length;i+=6)L.push([(A[0]+A[i])/10,(A[1]+A[i+1])/10,(A[0]+A[i+2])/10,(A[1]+A[i+3])/10,A[i+4]/10,A[i+5]/10]);UP_RC.set(tk,L);}return L;}
function upIn(T,ox,oz,K,x,z,pad){const cb=T.cb;for(let i=0;i+5<cb.length;i+=6){const dx=x-(ox+cb[i]*K),dz=z-(oz+cb[i+1]*K),hw=cb[i+2]*K+pad,hl=cb[i+3]*K+pad;if(dx*dx+dz*dz>hw*hw+hl*hl)continue;const a=cb[i+4]/10000,c=Math.cos(a),s=Math.sin(a);if(Math.abs(dx*c-dz*s)<hw&&Math.abs(dx*s+dz*c)<hl)return true;}return false;}
function upReal(Cq,bk,n,X,Z,shopW,h,kind,sty,hv,vo,T,ox,oz,K){if(UPR.off||(kind!==3&&kind!==4)||h<8.9)return;const tk=Cq.ci*1000+Cq.cj,R=upRS(tk),a=tk,b=bk*7+3,lod=!!(CUR&&CUR.lod),A=[];let u=Math.floor(hv*4)*.25,roof=false;
  if(lod&&(kind!==4||h<17.5))return;
  for(let i=0;i<n;i++){const xa=X(i+1),za=Z(i+1),dx=X(i)-xa,dz=Z(i)-za,L=Math.hypot(dx,dz);if(L<.05)continue;const rx=dx/L,rz=dz/L,s0=(Math.ceil(u*4-.02)-u*4)*3,F={x:xa,z:za,rx,rz,L,u:u,s0,nc:0,blk:[],i,shop:!!shopW(i)&&L>=3.5,segs:null};F.nc=Math.max(0,Math.floor((L-s0+.05)/3));u+=L/12;
    if(!lod){const m=SGN_OFF?null:sgnFacIdx(tk);F.segs=SGN_OFF?null:(m&&m.get(bk*1024+i))||intWallSegs(Cq,bk,i);}
    for(const r of R){const p=(r[0]-xa)*rx+(r[1]-za)*rz,q=(r[2]-xa)*rx+(r[3]-za)*rz,d=(r[0]-xa)*-rz+(r[1]-za)*rx,e=(r[2]-xa)*-rz+(r[3]-za)*rx;if(Math.min(d,e)<-1.5||Math.max(d,e)>2.2||Math.min(d,e)>.8||Math.max(p,q)<-.4||Math.min(p,q)>L+.4)continue;
      if(r[4]>=h-.3){roof=true;continue;}F.blk.push([Math.min(p,q)-.35,Math.max(p,q)+.35,r[4]-.15,r[5]+.15]);}
    A.push(F);}
  for(const [y0,y1,x0,z0,x1,z1] of upAdR(tk))for(const F of A){const p=(x0-F.x)*F.rx+(z0-F.z)*F.rz,q=(x1-F.x)*F.rx+(z1-F.z)*F.rz,d=(x0-F.x)*-F.rz+(z0-F.z)*F.rx,e=(x1-F.x)*-F.rz+(z1-F.z)*F.rx;if(Math.max(Math.abs(d),Math.abs(e))<1.2&&Math.max(p,q)>-.3&&Math.min(p,q)<F.L+.3)F.blk.push([Math.min(p,q)-.4,Math.max(p,q)+.4,y0,y1]);}
  const long=A.slice().sort((p,q)=>q.L-p.L);
  if(kind===4&&h>=17.5&&!roof&&hash2(a,b,140)<.72){const N=long.filter(F=>F.L>=8&&!upIn(T,ox,oz,K,...upP(F,F.L/2,1.6),0)&&!F.blk.some(r=>r[3]>h-5)).slice(0,2);if(N.length)upName(a,b,N,h,.7,null);}
  if(lod)return;
  const Fs=long.filter(F=>(F.shop||F.segs)&&F.L>=4.4&&F.nc>0).slice(0,3);if(!Fs.length)return;
  for(const F of Fs){if(F.segs)F.fill=.5;for(let c=0;c<F.nc;c++)for(const d of [.7,2]){const q=upP(F,F.s0+c*3+1.5,d);if(upIn(T,ox,oz,K,q[0],q[1],.05)){F.blk.push([F.s0+c*3+.1,F.s0+c*3+2.9,0,999]);break;}}}
  // 위층 입구 자리: 상가 외관 칸(이름 없는 가게) → 실제 가게 사이 빈 칸 → 가게 없는 벽
  let E=null;const shut=(F,s)=>{const q=upP(F,s,0);return realFrontShut(T,ox,oz,K,q[0],q[1],-F.rz,F.rx);};
  for(const F of Fs){if(E||F.segs)continue;const m=Math.max(1,Math.round(F.L/6)),uw=F.L/m;if(!shut(F,F.L-uw*.5)&&!shut(F,F.L-uw*.18))E=[F,F.L-uw*.350,F.L-uw*.0235];}
  for(const F of Fs){if(E||!F.segs)continue;let s=0;const G=[],gp=(p,q)=>{if(q-p>=2.3)G.push([p,q]);},gc=(p,q)=>intGapCut(Cq,bk,F.i,p,q,gp);for(const r of F.segs){gc(s,r[0]/10);s=Math.max(s,r[1]/10);}gc(s,F.L);for(const g of G)if(!E&&!shut(F,g[1]-1.1))E=[F,g[1]-2.05,g[1]-.1];}
  for(const F of long){if(E||F.shop||F.segs||F.L<3)continue;const s=F.L/2;if(!shut(F,s-.9)&&!shut(F,s+.9))E=[F,s-.98,s+.98];}
  const top=Math.floor((h+.05)/3)-1,K1=h<=27?Math.min(5,top):3+(hash2(a,b,137)<.55?1:0)+(hash2(a,b,138)<.3?1:0);if(top<2)return;
  const dir=upFloors(a,b,sty,vo,Fs,2,K1,.92);if(!dir.length)return;if(E&&dir.some(([k,t])=>UP_T[t][9]))upEntry(E[0],E[1],E[2],dir,hash2(a,b,146)<.5?1:0);   // 들어갈 층이 없으면 문도 없다
  const m=Math.min(6,dir.length,Math.floor((h-5.6)/.7));if(m<2)return;
  for(const F of Fs){const s=F.L-.42,y0=F.segs?4.75:4.95,y1=y0+m*.7+.1;if(F.blk.some(r=>r[0]<s+.6&&r[1]>s-.6&&r[2]<y1&&r[3]>y0))continue;const p=upP(F,s,1),q=upP(F,s,1.8);if(upIn(T,ox,oz,K,p[0],p[1],.35)||upIn(T,ox,oz,K,q[0],q[1],.35))continue;upStack(F,s,y0,upTrim(dir,m));return;}}
const BUS_GX=[80,86],BUS_GJ=[57,74],BUS_GST=[59,64,69];
function busGridHas(i,jl){return BUS_GX.includes(i)&&BUS_GST.includes(jl)&&roadSeg(i,jl,0,1)&&roadSeg(i,jl+1,0,1);}
function intTypes(){return [
  {key:'hyper',tile:8,name:'그랜드 하이퍼마트',sign:'대형마트 · 식품 · 생활용품',band:'#d4141c',acc:'#ffd400',msgc:'#ff8f8f',mapc:'#e3262e',ic:'H',cat:'대형마트',
   floor:['#e9e8e3','#d9d8d2'],cell:0.6,low:'#f3f2ee',stripe:'#d4141c',up:'#f4f3ef',ceil:'#e2e1dd',tint:[1,0.99,0.96],amb:0.44,minL:14,minD:10.6,w:1,
   L:{counter:'side',fill:'gondola',wall:'fridge',light:'panel',pal:['#d84a3a','#3a78c8','#f0c040','#4aa860','#f6f6f0','#e07a2a','#8a4ac0'],carts:1}},
  {key:'pharm',tile:9,name:'온누리 약국',sign:'약국 · 처방 조제 · 건강식품',band:'#13a65a',acc:'#ffffff',msgc:'#8ff0b8',mapc:'#18b864',ic:'+',cat:'약국',
   floor:['#f2f4f2','#e6e9e6'],cell:0.5,low:'#ffffff',stripe:'#13a65a',up:'#f7f9f7',ceil:'#eef0ee',tint:[0.97,1,0.98],amb:0.48,w:1.4,
   L:{counter:'back',fill:'gondola1',wall:'shelf',light:'panel',pal:['#ffffff','#e8f4ee','#3aa86a','#e05a5a','#5a8ad8','#f2d24a'],wh:2.1}},
  {key:'hardware',tile:10,name:'대성 철물',sign:'철물 · 공구 · 전기 · 페인트',band:'#3a3f47',acc:'#ffb400',msgc:'#ffd27a',mapc:'#ffb400',ic:'T',cat:'철물점',
   floor:['#8a8a86','#7e7e7a'],cell:0.7,low:'#5a6068',stripe:'#ffb400',up:'#d8d4ca',ceil:'#6a6a6c',tint:[1,0.95,0.86],amb:0.42,w:0.9,
   L:{counter:'side',fill:'racks2',wall:'pegboard',light:'pend',lc:[2.5,2.1,1.5],pal:['#c8361e','#ffb400','#3a6ac8','#8a8f96','#2e2f33','#4a8a3a']}},
  {key:'elec',tile:11,name:'용산 디지털',sign:'전자제품 · 노트북 · 드론 · 게임기',band:'#0d1b3a',acc:'#38d6ff',msgc:'#8fe6ff',mapc:'#2fb0ff',ic:'E',cat:'전자상가',
   floor:['#dfe3e8','#d0d5dc'],cell:0.8,low:'#1c2433',stripe:'#38d6ff',up:'#eef1f5',ceil:'#20242c',tint:[0.92,0.97,1.05],amb:0.4,w:0.8,
   L:{counter:'back',fill:'cases',wall:'tv',light:'panel',lc:[2.2,2.35,2.6],pal:['#1a1c20','#c8ccd2','#2a2c30','#e8e8ec']}},
  {key:'sports',tile:12,name:'챔피언 스포츠',sign:'운동화 · 공 · 자전거 · 캠핑',band:'#0a4bd6',acc:'#ff5a1f',msgc:'#9fc0ff',mapc:'#2a6bff',ic:'S',cat:'스포츠용품점',
   floor:['#c9a86a','#b8975a'],cell:0.4,plank:1,low:'#1e2a44',stripe:'#ff5a1f',up:'#f0f0ec',ceil:'#2a2c30',tint:[1,0.97,0.92],amb:0.42,w:0.8,
   L:{counter:'back',fill:'racks',wall:'balls',light:'panel',pal:['#ff5a1f','#0a4bd6','#f2f2ee','#1a1a1c','#2fb04a','#ffd400']}},
  {key:'fishing',tile:13,name:'한강 낚시',sign:'낚싯대 · 미끼 · 캠핑 · 한강 조황',band:'#0d5a6a',acc:'#ffe14d',msgc:'#8fe0f0',mapc:'#1aa0b8',ic:'F',cat:'낚시점',
   floor:['#8f7a5a','#7f6a4a'],cell:0.3,plank:1,low:'#2c4a50',stripe:'#ffe14d',up:'#e6e0d2',ceil:'#3a3a36',tint:[0.96,1,1],amb:0.42,w:2.4,river:1,
   L:{counter:'back',fill:'cases',wall:'rods',light:'pend',lc:[2.3,2.2,1.9],pal:['#2a6a7a','#e8c040','#c84a3a','#3a3a3a']}},
  {key:'music',tile:14,name:'뮤즈 악기',sign:'기타 · 피아노 · 하모니카 · LP',band:'#2a1630',acc:'#ffcf6a',msgc:'#f0c0ff',mapc:'#b05ad8',ic:'♪',cat:'악기점',
   floor:['#6a4a32','#5a3e2a'],cell:0.3,plank:1,low:'#3a2430',stripe:'#ffcf6a',up:'#efe6da',ceil:'#2a2024',tint:[1,0.88,0.7],amb:0.38,w:0.6,
   L:{counter:'side',fill:'instruments',wall:'guitars',light:'pend',lc:[2.5,1.9,1.2],pal:['#b8642a','#2a1a14','#d8a050','#8a2a1a','#e8e0d0']}},
  {key:'flower',tile:15,name:'봄날 꽃집',sign:'꽃다발 · 화분 · 선물 · 곰인형',band:'#f4f0e6',acc:'#e8467a',msgc:'#ffb0cc',mapc:'#ff6a9a',ic:'✿',cat:'꽃집',
   floor:['#d8d0c0','#cac2b2'],cell:0.5,low:'#6a8a5a',stripe:'#e8467a',up:'#f6f2ea',ceil:'#e8e4dc',tint:[1,0.97,0.95],amb:0.46,w:0.9,fb:0.95,
   L:{counter:'back',fill:'buckets',wall:'plants',light:'pend',lc:[2.4,2.2,1.9],pal:['#e8467a','#ff9ab8','#ffd23f','#ffffff','#c83a3a','#a86ad8','#ff8a3a']}},
  {key:'fashion',tile:16,name:'스타일 하우스',sign:'옷 · 모자 · 선글라스 · 가방',band:'#111111',acc:'#ffffff',msgc:'#e0e0e0',mapc:'#d0d0d0',ic:'옷',cat:'옷가게',
   floor:['#efece6','#e4e0d8'],cell:0.6,low:'#f6f4f0',stripe:'#111111',up:'#faf8f4',ceil:'#f0eee8',tint:[1,0.98,0.95],amb:0.46,w:1,
   L:{counter:'back',fill:'racks',wall:'mirror',light:'panel',pal:['#1a1a1c','#e8e4dc','#3a5a8a','#c83a3a','#8a7a5a','#4a6a4a','#d8b0a0']}},
  {key:'books',tile:17,name:'한빛 문고',sign:'책 · 문구 · 카드 · 퍼즐',band:'#1c3a6a',acc:'#f2d24a',msgc:'#a8c8ff',mapc:'#3a6ab8',ic:'B',cat:'서점',
   floor:['#b8a07a','#a8906a'],cell:0.35,plank:1,low:'#2a3a5a',stripe:'#f2d24a',up:'#f2eee4',ceil:'#e6e2d8',tint:[1,0.96,0.88],amb:0.44,w:0.8,
   L:{counter:'side',fill:'bookshelf',wall:'books',light:'pend',lc:[2.4,2.1,1.6],pal:['#8a2a1a','#1a3a6a','#2a5a2a','#d8b040','#e8e0d0','#5a2a5a','#c86a2a']}},
  {key:'bakery',tile:18,name:'오븐 베이커리',sign:'빵 · 케이크 · 샌드위치 · 커피',band:'#7a4a22',acc:'#ffe6b0',msgc:'#ffd9a0',mapc:'#c8843a',ic:'빵',cat:'빵집',food:1,
   floor:['#e8dcc6','#dccfb6'],cell:0.45,low:'#8a5a32',stripe:'#ffe6b0',up:'#fbf4e6',ceil:'#efe4d0',tint:[1,0.9,0.72],amb:0.42,w:1.2,
   L:{counter:'back',fill:'cases',wall:'bread',light:'pend',lc:[2.5,2.0,1.3],pal:['#c8843a','#e8b060','#a85a2a','#f0d8a0','#8a4a1a']}},
  {key:'burger',tile:19,name:'버거 스테이션',sign:'버거 · 핫도그 · 감자튀김 · 아이스크림',band:'#d8201a',acc:'#ffcc00',msgc:'#ffd23f',mapc:'#ff3a2a',ic:'버',cat:'패스트푸드',food:1,
   floor:['#e6e2dc','#d6d2cc'],cell:0.5,low:'#d8201a',stripe:'#ffcc00',up:'#fff8e6',ceil:'#f2eee6',tint:[1,0.96,0.88],amb:0.46,w:1.2,
   L:{counter:'back',fill:'tables',wall:'none',light:'panel',tc:'#ffcc00',chc:'#d8201a'}},
  {key:'pcbang',tile:20,name:'레벨업 PC방',sign:'PC방 · 고사양 · 24시 · 라면',band:'#12121a',acc:'#b04aff',msgc:'#d0a0ff',mapc:'#9a3aff',ic:'PC',cat:'PC방',
   floor:['#2a2a34','#24242e'],cell:0.6,low:'#1a1a22',stripe:'#b04aff',up:'#2e2e3a',ceil:'#141418',tint:[0.9,0.85,1.15],amb:0.3,w:1,
   L:{counter:'side',fill:'desks',wall:'none',light:'neon',lk:0.7,lc:[1.6,0.9,2.6]}},
  {key:'karaoke',tile:21,name:'스타 코인노래방',sign:'코인노래방 · 노래연습장',band:'#2a0a3a',acc:'#ff3ab8',msgc:'#ff9ae0',mapc:'#ff3ab8',ic:'♫',cat:'노래방',
   floor:['#3a2a44','#32243c'],cell:0.5,low:'#2a1a34',stripe:'#ff3ab8',up:'#3a2a48',ceil:'#1a1220',tint:[1.05,0.8,1.15],amb:0.3,w:0.9,
   L:{counter:'side',fill:'booths',wall:'none',light:'neon',lk:0.7,lc:[2.6,0.8,2.2]}},
  {key:'gym',tile:22,name:'파워 피트니스',sign:'헬스 · PT · 러닝머신 · 24시',band:'#141414',acc:'#ff3b30',msgc:'#ff9a90',mapc:'#ff3b30',ic:'G',cat:'헬스장',
   floor:['#3a3a3c','#333335'],cell:0.5,low:'#2a2a2c',stripe:'#ff3b30',up:'#e8e8e6',ceil:'#2a2a2c',tint:[0.98,0.98,1.02],amb:0.42,w:0.9,
   L:{counter:'side',fill:'gym',wall:'mirror',light:'panel'}},
  {key:'bank',tile:23,name:'한결은행',sign:'은행 · ATM 24시간 · 환전',band:'#0b4ea2',acc:'#ffd23f',msgc:'#a8c8ff',mapc:'#2a6ad8',ic:'₩',cat:'은행',
   floor:['#d8d4cc','#cbc6bc'],cell:0.9,low:'#e8e4dc',stripe:'#0b4ea2',up:'#f4f2ee',ceil:'#eceae4',tint:[1,0.99,0.96],amb:0.46,w:1,
   L:{counter:'back',fill:'chairs',wall:'atm',light:'panel',cc:'#e8e2d6',ct:'#5a4a3a'}},
  {key:'clinic',tile:24,name:'바른 연합의원',sign:'내과 · 외과 · 응급 진료',band:'#f7f9fb',acc:'#1a8ad8',msgc:'#a8d8ff',mapc:'#ff4a4a',ic:'H+',cat:'병원',fb:0.95,
   floor:['#eef2f4','#e2e8ec'],cell:0.6,low:'#dfeaf2',stripe:'#1a8ad8',up:'#f6f9fb',ceil:'#f0f4f6',tint:[0.97,1,1.03],amb:0.5,w:0.6,
   L:{counter:'back',fill:'beds',wall:'none',light:'panel',cc:'#f4f8fa',ct:'#9ab8cc'}},
  {key:'police',tile:25,name:'그랜드 지구대',sign:'경찰 · 민원 · 분실물 신고',band:'#16316a',acc:'#ffffff',msgc:'#a8c0ff',mapc:'#2a5ad8',ic:'P',cat:'경찰서',
   floor:['#c8ccd0','#bcc0c6'],cell:0.8,low:'#2a3a5a',stripe:'#d8262b',up:'#eef0f2',ceil:'#e4e6e8',tint:[0.97,0.99,1.03],amb:0.46,w:0.45,
   L:{counter:'back',fill:'chairs',wall:'board',light:'panel',cc:'#d8dce2',ct:'#3a4a6a'}},
  {key:'motel',tile:26,name:'호텔 달빛',sign:'모텔 · 대실 · 숙박',band:'#2a1a3a',acc:'#ffb0d8',msgc:'#ffc0e0',mapc:'#c85ab0',ic:'M',cat:'모텔',
   floor:['#5a3a4a','#4e3240'],cell:0.4,plank:1,low:'#3a2430',stripe:'#ffb0d8',up:'#e8d8dc',ceil:'#2a1a22',tint:[1.05,0.82,0.85],amb:0.36,w:0.7,
   L:{counter:'side',fill:'bed',wall:'none',light:'pend',lc:[2.6,1.6,1.4]}},
  {key:'jjim',tile:27,name:'황토 찜질방',sign:'찜질방 · 사우나 · 24시 · 식혜',band:'#8a3a12',acc:'#ffd08a',msgc:'#ffc890',mapc:'#e07a2a',ic:'♨',cat:'찜질방',
   floor:['#c8a070','#b89060'],cell:0.5,plank:1,low:'#9a6a3a',stripe:'#ffd08a',up:'#f0e2cc',ceil:'#6a4a2a',tint:[1.05,0.88,0.7],amb:0.42,w:0.6,
   L:{counter:'side',fill:'mats',wall:'lockers',light:'pend',lc:[2.6,1.9,1.1]}},
  {key:'garage',tile:28,name:'씽씽 카센터',sign:'정비 · 타이어 · 오일 · 배터리',band:'#1a1a1a',acc:'#ffd400',msgc:'#ffe680',mapc:'#ffd400',ic:'R',cat:'정비소',
   floor:['#7a7c80','#6e7074'],cell:1.0,low:'#3a3c40',stripe:'#ffd400',up:'#c8c8c4',ceil:'#4a4a4c',tint:[1,0.98,0.94],amb:0.44,w:0.5,
   L:{counter:'side',fill:'garage',wall:'pegboard',light:'panel',pal:['#c8361e','#ffd400','#3a6ac8','#8a8f96']}},
  {key:'subway',tile:29,name:'지하철역',sign:'지하철 · 타는 곳 · 교통카드',band:'#00a84d',acc:'#ffffff',msgc:'#9fffc0',mapc:'#00a84d',ic:'M',cat:'지하철역',noGrid:1,
   floor:['#d8d6d0','#cac8c2'],cell:0.6,low:'#9aa0a8',stripe:'#00a84d',up:'#eceae6',ceil:'#dcdad6',tint:[0.98,1,1],amb:0.48,w:0,
   L:{counter:'side',fill:'gates',wall:'tiles',light:'panel'}},
  // ---- 음식점 (food:1 · 앉아서 먹기 · 저녁 손님) ----
  {key:'kfood',tile:30,name:'엄마손 백반',sign:'백반 · 김치찌개 · 제육볶음',band:'#5a3a1a',acc:'#ffd08a',msgc:'#ffd9a0',mapc:'#c8843a',ic:'밥',cat:'한식',food:1,
   floor:['#c8b08a','#b8a07a'],cell:0.4,plank:1,low:'#7a5a3a',stripe:'#ffd08a',up:'#f2e8d6',ceil:'#e8dcc6',tint:[1,0.92,0.78],amb:0.42,w:1.6,
   L:{counter:'back',fill:'tables',wall:'none',light:'pend',lc:[2.5,2.0,1.4],tc:'#a8784a',chc:'#5a3a22'}},
  {key:'gukbap',tile:31,name:'장터 국밥',sign:'순대국밥 · 해장국 · 24시',band:'#2a2a2a',acc:'#ffcf3a',msgc:'#ffe680',mapc:'#d8a020',ic:'국',cat:'국밥',food:1,
   floor:['#9a8a72','#8a7a62'],cell:0.5,low:'#3a3a3a',stripe:'#ffcf3a',up:'#ece4d2',ceil:'#d8d0c0',tint:[1,0.94,0.82],amb:0.42,w:1.4,
   L:{counter:'back',fill:'tables',wall:'none',light:'panel',tc:'#d8ccb4',chc:'#8a2a1a'}},
  {key:'bbq',tile:32,name:'화로 고깃집',sign:'삼겹살 · 갈비 · 숯불구이',band:'#7a1a10',acc:'#ffb000',msgc:'#ffb080',mapc:'#e0401a',ic:'고',cat:'고깃집',food:1,
   floor:['#6a5a4a','#5e4e40'],cell:0.5,low:'#4a3020',stripe:'#ffb000',up:'#e0d4c0',ceil:'#3a3028',tint:[1.05,0.85,0.65],amb:0.38,w:1.5,
   L:{counter:'back',fill:'tables',tstyle:'grill',wall:'none',light:'pend',lc:[2.6,1.8,1.0],tc:'#3a3a3c',chc:'#8a5a3a'}},
  {key:'noodle',tile:33,name:'평양 면옥',sign:'물냉면 · 칼국수 · 만두',band:'#1a4a6a',acc:'#ffffff',msgc:'#a8d8ff',mapc:'#3a8ad8',ic:'면',cat:'냉면 · 칼국수',food:1,
   floor:['#e8e2d6','#dcd6ca'],cell:0.5,low:'#2a5a7a',stripe:'#ffffff',up:'#f6f2ea',ceil:'#eeeae2',tint:[0.98,1,1],amb:0.46,w:1.2,
   L:{counter:'back',fill:'tables',wall:'none',light:'panel',tc:'#e8d8b8',chc:'#3a5a7a'}},
  {key:'chinese',tile:34,name:'홍콩 반점',sign:'짜장면 · 짬뽕 · 탕수육 · 배달',band:'#c8101a',acc:'#ffd23f',msgc:'#ffd23f',mapc:'#e0201a',ic:'中',cat:'중식',food:1,
   floor:['#a83a2a','#983020'],cell:0.6,low:'#8a1a10',stripe:'#ffd23f',up:'#f2e0c8',ceil:'#6a1a10',tint:[1.05,0.85,0.7],amb:0.4,w:1.5,
   L:{counter:'back',fill:'tables',tstyle:'round',wall:'none',light:'pend',lc:[2.7,1.6,1.0],tc:'#c8a060',chc:'#6a1a10'}},
  {key:'japan',tile:35,name:'하나 식당',sign:'돈가스 · 라멘 · 초밥 · 우동',band:'#f2ece0',acc:'#1a1a1a',msgc:'#f0e0c8',mapc:'#e8d8b8',ic:'일',cat:'일식',food:1,fb:0.95,
   floor:['#b8a07a','#a8906a'],cell:0.3,plank:1,low:'#2a2a2a',stripe:'#c83a2a',up:'#f2ece0',ceil:'#3a3028',tint:[1,0.92,0.8],amb:0.42,w:1.4,
   L:{counter:'back',fill:'tables',tstyle:'bar',wall:'none',light:'pend',lc:[2.5,2.1,1.5],tc:'#c8a878',chc:'#2a2a2a'}},
  {key:'pizza',tile:36,name:'나폴리 피자',sign:'피자 · 파스타 · 배달 · 포장',band:'#1a6a3a',acc:'#e8341c',msgc:'#a8f0b8',mapc:'#2aa04a',ic:'P',cat:'피자',food:1,
   floor:['#e8e0d0','#a83a2a'],cell:0.5,low:'#1a5a3a',stripe:'#e8341c',up:'#fbf6ec',ceil:'#efe8dc',tint:[1,0.94,0.84],amb:0.44,w:1.1,
   L:{counter:'back',fill:'tables',wall:'none',light:'pend',lc:[2.5,2.0,1.3],tc:'#f4f0e6',chc:'#1a5a3a'}},
  {key:'hof',tile:37,name:'불금 치킨호프',sign:'치킨 · 생맥주 · 호프',band:'#e8a000',acc:'#1a1a1a',msgc:'#ffd23f',mapc:'#ffb000',ic:'酒',cat:'치킨 · 호프',food:1,night:1,
   floor:['#7a5a3a','#6a4a2a'],cell:0.3,plank:1,low:'#3a2a1a',stripe:'#ffd23f',up:'#e8d8b8',ceil:'#2a2018',tint:[1.05,0.88,0.6],amb:0.36,w:1.3,
   L:{counter:'back',fill:'tables',wall:'none',light:'pend',lc:[2.6,1.9,1.0],tc:'#8a5a32',chc:'#3a2a1a'}},
  {key:'dessert',tile:38,name:'달콤 디저트',sign:'빙수 · 케이크 · 마카롱',band:'#ffd8e8',acc:'#e85a9a',msgc:'#ffc0dc',mapc:'#ff8ac0',ic:'♡',cat:'디저트',food:1,fb:0.95,
   floor:['#f6eef0','#ece2e6'],cell:0.4,low:'#ffc8dc',stripe:'#e85a9a',up:'#fff8fa',ceil:'#fff2f6',tint:[1.02,0.96,1],amb:0.48,w:1.0,
   L:{counter:'back',fill:'tables',tstyle:'small',wall:'none',light:'pend',lc:[2.5,2.2,2.0],tc:'#ffffff',chc:'#e8a0c0'}},
  {key:'pocha',tile:39,name:'청춘 포차',sign:'포장마차 · 오뎅탕 · 소주',band:'#e85a10',acc:'#ffe14d',msgc:'#ffb080',mapc:'#ff6a1a',ic:'포',cat:'포차 · 이자카야',food:1,night:1,
   floor:['#5a5a5a','#4e4e4e'],cell:0.6,low:'#e85a10',stripe:'#ffe14d',up:'#3a3030',ceil:'#e85a10',tint:[1.1,0.8,0.55],amb:0.34,w:1.2,
   L:{counter:'back',fill:'tables',tstyle:'plastic',wall:'none',light:'pend',lc:[2.8,1.6,0.7],tc:'#e85a10',chc:'#2a6ad8'}},
  {key:'asian',tile:40,name:'사이공 키친',sign:'쌀국수 · 분짜 · 카레',band:'#0a6a5a',acc:'#ffd23f',msgc:'#9fffe0',mapc:'#1aa08a',ic:'아',cat:'쌀국수 · 카레',food:1,
   floor:['#d8c8a8','#c8b898'],cell:0.4,plank:1,low:'#0a5a4a',stripe:'#ffd23f',up:'#f4ecd8',ceil:'#e8dcc4',tint:[1,0.94,0.8],amb:0.44,w:1.0,
   L:{counter:'back',fill:'tables',wall:'plants',light:'pend',lc:[2.5,2.1,1.4],tc:'#a8784a',chc:'#1a4a3a'}},
  // ---- 생활 가게 (미용실 · 휴대폰 · 세탁소 · 부동산 · 영화관 로비 · 치과 · 안경점) ----
  {key:'hair',tile:41,name:'라온 헤어',sign:'커트 · 펌 · 염색 · 예약',band:'#f2ece6',acc:'#1a1a1a',msgc:'#f0e0d0',mapc:'#c87aa8',ic:'✂',cat:'미용실',fb:0.95,
   floor:['#efeae4','#e2dcd4'],cell:0.5,low:'#2a2a2a',stripe:'#c87aa8',up:'#faf7f2',ceil:'#f2eee8',tint:[1,0.97,0.94],amb:0.48,w:1.3,
   L:{counter:'back',fill:'salon',wall:'mirror',light:'pend',lc:[2.5,2.3,2.0],pal:['#c87aa8','#e8e0d8','#3a3a3a','#d8b070','#8ac0d8'],cc:'#f4f0ea',ct:'#2a2a2a'}},
  {key:'phone',tile:42,name:'스마트 모바일',sign:'휴대폰 · 개통 · 액세서리 · 수리',band:'#e4002b',acc:'#ffffff',msgc:'#ffb0b8',mapc:'#ff2a4a',ic:'폰',cat:'휴대폰 가게',
   floor:['#f2f2f4','#e6e6ea'],cell:0.6,low:'#e4002b',stripe:'#ffffff',up:'#fafafc',ceil:'#f0f0f2',tint:[0.98,0.99,1.03],amb:0.48,w:1.0,
   L:{counter:'back',fill:'cases',wall:'tv',light:'panel',pal:['#1a1a1c','#e8e8ec','#3a6ac8','#e4002b']}},
  {key:'laundry',tile:43,name:'하얀 세탁',sign:'세탁 · 드라이클리닝 · 수선',band:'#2a7ac8',acc:'#ffffff',msgc:'#a8d8ff',mapc:'#3a9ae8',ic:'洗',cat:'세탁소',
   floor:['#e6eaee','#d8dee4'],cell:0.5,low:'#2a7ac8',stripe:'#ffffff',up:'#f6f8fa',ceil:'#eef2f6',tint:[0.97,1,1.04],amb:0.48,w:0.9,
   L:{counter:'back',fill:'racks',wall:'washers',light:'panel',pal:['#f2f2ee','#3a5a8a','#1a1a1c','#c8c0b0','#8a2a2a','#5a7a5a']}},
  {key:'realty',tile:44,name:'으뜸 공인중개사',sign:'매매 · 전월세 · 상가 · 점포',band:'#1a3a2a',acc:'#ffd23f',msgc:'#c0f0a8',mapc:'#3aa86a',ic:'집',cat:'부동산',
   floor:['#cfc8bc','#c2bbae'],cell:0.6,low:'#1a3a2a',stripe:'#ffd23f',up:'#f2eee6',ceil:'#e8e4dc',tint:[1,0.98,0.94],amb:0.46,w:1.0,
   L:{counter:'none',fill:'office',wall:'posters',paper:1,light:'panel',pal:['#ffffff','#ffe48a','#c8e8ff','#ffd0d0']}},
  {key:'cinema',tile:45,name:'시네마 큐브',sign:'영화관 · 매표소 · 팝콘',band:'#14141c',acc:'#ff2a4a',msgc:'#ff9aa8',mapc:'#ff2a4a',ic:'▶',cat:'영화관',noGrid:1,
   floor:['#2a2230','#221a28'],cell:0.6,low:'#1a1a22',stripe:'#ff2a4a',up:'#2a2430',ceil:'#121218',tint:[1.05,0.9,0.95],amb:0.32,w:0,
   L:{counter:'back',fill:'chairs',wall:'posters',light:'neon',lk:0.75,lc:[2.6,0.9,1.4],cc:'#2a2a34',ct:'#ff2a4a'}},
  {key:'dental',tile:46,name:'미소 치과',sign:'치과 · 스케일링 · 교정 · 임플란트',band:'#f7fafc',acc:'#18a8c8',msgc:'#a8e8ff',mapc:'#18a8c8',ic:'齒',cat:'치과',fb:0.95,
   floor:['#eef4f6','#e2eaee'],cell:0.6,low:'#dff0f4',stripe:'#18a8c8',up:'#f6fafb',ceil:'#f0f6f8',tint:[0.97,1,1.03],amb:0.5,w:0.5,
   L:{counter:'back',fill:'beds',wall:'none',light:'panel',cc:'#f4f8fa',ct:'#9ac8d8'}},
  {key:'optical',tile:47,name:'밝은 안경',sign:'안경 · 렌즈 · 선글라스 · 시력 검사',band:'#0a2a5a',acc:'#ffffff',msgc:'#a8c8ff',mapc:'#3a6ad8',ic:'◎',cat:'안경점',
   floor:['#ece8e2','#e0dcd4'],cell:0.5,low:'#0a2a5a',stripe:'#ffffff',up:'#f8f6f2',ceil:'#f0eee8',tint:[1,0.99,0.97],amb:0.48,w:0.8,
   L:{counter:'back',fill:'cases',wall:'mirror',light:'panel',pal:['#1a1a1c','#c8a050','#8a8a90','#3a2a1a']}},
  // ---- 거리의 그 밖 (문 목록 공중 칸에서 주로): 사무실 · 학원 · 교회 · 잡화점 ----
  {key:'office',tile:48,name:'한빛 오피스',sign:'사무실 · 상담 · 방문 접수',band:'#2a3440',acc:'#8fd0ff',msgc:'#bfe3ff',mapc:'#6a8aa8',ic:'業',cat:'사무실',noGrid:1,
   floor:['#9aa0a6','#8e949a'],cell:0.6,low:'#2a3440',stripe:'#8fd0ff',up:'#eef0f2',ceil:'#e8eaec',tint:[0.98,1,1.03],amb:0.48,w:0,
   L:{counter:'none',fill:'office',wall:'posters',paper:1,light:'panel',pal:['#ffffff','#c8e8ff','#e8e8e8','#ffe48a']}},
  {key:'academy',tile:49,name:'하늘 학원',sign:'수학 · 영어 · 국어 · 상담',band:'#1a5a9a',acc:'#ffd23f',msgc:'#ffe680',mapc:'#3a8ad8',ic:'學',cat:'학원',noGrid:1,
   floor:['#d8cfbe','#ccc2b0'],cell:0.5,plank:1,low:'#1a5a9a',stripe:'#ffd23f',up:'#f4f2ee',ceil:'#eeece8',tint:[1,0.99,0.96],amb:0.48,w:0,
   L:{counter:'none',fill:'classroom',wall:'posters',paper:1,light:'panel',pal:['#ffffff','#ffe48a','#c8e8ff','#ffd0d0']}},
  {key:'church',tile:50,name:'사랑 교회',sign:'예배 · 기도 · 찬양',band:'#f2efe6',acc:'#7a4a22',msgc:'#f0e0c0',mapc:'#b08a5a',ic:'✝',cat:'교회',noGrid:1,fb:0.95,
   floor:['#8a6a4a','#7e603f'],cell:0.4,plank:1,low:'#5a3a22',stripe:'#d8b070',up:'#f2ece0',ceil:'#e8e0d0',tint:[1.04,0.95,0.84],amb:0.44,w:0,
   L:{counter:'none',fill:'pews',wall:'none',light:'pend',lc:[2.6,2.2,1.6]}},
  {key:'shop',tile:51,name:'만물 상회',sign:'생활용품 · 잡화 · 선물',band:'#3a2a5a',acc:'#ffcf3a',msgc:'#e0c8ff',mapc:'#8a6ac8',ic:'物',cat:'잡화점',noGrid:1,
   floor:['#e2ddd4','#d6d0c6'],cell:0.5,low:'#3a2a5a',stripe:'#ffcf3a',up:'#f6f2ec',ceil:'#eeeae4',tint:[1,0.98,0.95],amb:0.46,w:0,
   L:{counter:'side',fill:'gondola1',wall:'shelf',light:'panel',pal:['#c84a3a','#3a78c8','#e8c040','#4aa860','#f6f6f0','#a86ad8','#e07a2a']}},
  {key:'billiard',tile:52,name:'한큐 당구장',sign:'국제식 대대 · 중대 · 포켓볼',band:'#0d3b22',acc:'#ffe14d',msgc:'#9fe8b8',mapc:'#2a9a5a',ic:'◉',cat:'당구장',noGrid:1,
   floor:['#4a4640','#44403a'],cell:0.6,low:'#3a2a1e',stripe:'#c9a24a',up:'#d9d2c4',ceil:'#2c2a28',tint:[1.02,1,0.94],amb:0.34,w:0,
   L:{counter:'side',fill:'billiard',wall:'none',light:'panel',lk:0.75,cc:'#5a3a24',ct:'#2a2420'}},
].map(t=>Object.assign({lay:1},t));}
const INT_LIFE={police:2,hair:1.6,phone:1.5,laundry:1.5,realty:1.4,pharm:1.15,optical:1.25,dental:1.4,clinic:1.5,bank:1.2};
function intPickT(B,li,L,D,cx,cz){
  if(typeof location!=='undefined'&&location.hash&&location.hash.indexOf('noint')>=0)return null;
  if(hash2(B.i*8+li,B.j,61)<0.22)return null;
  const nearRiver=Math.abs(cz-(RZ0+RZ1)/2)<900;
  let tot=0;const ok=[];
  for(const t of SHOP_T){if(!t.lay||t.noGrid)continue;if(t.minL&&L<t.minL)continue;if(t.minD&&D<t.minD)continue;if(t.river&&!nearRiver)continue;
    const w=t.w*(INT_LIFE[t.key]||(t.food?0.85:1));if(w<=0)continue;ok.push([t,w]);tot+=w;}
  if(!ok.length)return null;let r=hash2(B.i,B.j*8+li,62)*tot;
  for(const [t,w] of ok){r-=w;if(r<=0)return t;}return ok[ok.length-1][0];}
var INT_RS;
function intSubNames(){return ['사당역 2·4호선','이수역 4·7호선','신림역 2·신림선','봉천역 2호선','서울대입구역 2호선','낙성대역 2호선','방배역 2호선','서초역 2호선','교대역 2·3호선','남부터미널역 3호선','내방역 7호선','남성역 7호선','숭실대입구역 7호선','신대방삼거리역 7호선','서원역 신림선','서울대벤처타운역 신림선'];}
function intFront(K){
  const {S,T,W,dc,DW,F0,P,ob,vfaceOut,st,nx,nz}=K,gw=LB('glow',S.fx,S.fz);
  if(!INT_RS||T.key==='subway'||INT_RS[17]){   // [17]: 실제 간판이 없는 칸 → 업종 간판 띠를 직접 단다
    ob(-W/2-0.15,W/2+0.15,-0.32,0,3.04,3.96,new THREE.Color(T.band),{top:new THREE.Color('#1d1f24')});
    const si=T.key==='subway'&&INT_RS&&INT_RS[11]?intSubNames().indexOf(INT_RS[11]):-1,k=si>=0?60+si:T.tile-8,u0=(k%4)*0.25,v0=1-(Math.floor(k/4)+1)*0.03125,y0=3.05,y1=3.95,h=y1-y0,tw=Math.min(W+0.3,h*8),gc=new THREE.Color(1,1,1).multiplyScalar(T.fb||1.3);
    vfaceOut(LB('isign',S.fx,S.fz),-tw/2,tw/2,-0.325,y0,y1,gc,0.2485/tw,0.0309/h,u0+0.00075,v0+0.0002);
    const ac=new THREE.Color(T.acc).multiplyScalar(2.2);vfaceOut(gw,-W/2-0.15,W/2+0.15,-0.33,3.0,3.04,ac);}
  const at=(u,v)=>P(u,v);
  if(T.key==='subway'){   // 지하철 출입구: 초록 기둥 + 'M' 표지 기둥
    const pu=dc+(dc<0?1:-1)*(DW/2+0.6),p=at(pu,-0.9);st.box(p[0],F0+1.3,p[1],0.18,2.6,0.18,new THREE.Color('#2a2c30'));
    gw.box(p[0],F0+2.75,p[1],0.62,0.62,0.12,new THREE.Color(0.1,1.6,0.6));adlSubway(st,at,W,dc,nx,nz,S.fx,S.fz);
    addStatic(new Body({shape:'box',hw:0.15,hl:0.15,x:p[0],z:p[1],h:2.8,kind:'bench',static:true}));}
  else if(T.L&&T.L.carts){   // 대형마트: 문 옆 쇼핑카트 줄
    const cu=dc+(dc<0?1:-1)*(DW/2+1.2);if(Math.abs(cu)<W/2-0.6)for(let k=0;k<3;k++){const p=at(cu,-0.7-k*0.32);st.box(p[0],F0+0.55,p[1],0.55,0.45,0.75,new THREE.Color('#9aa0a6'));}
    addStatic(new Body({shape:'box',hw:0.4,hl:0.6,x:at(cu,-1.0)[0],z:at(cu,-1.0)[1],h:1,kind:'bench',static:true}));}
  sgxShopX(K);}
function intLayout(K){
  const {T,S,W,Dp,Hc,F0,dc,s,P_,IB,ES,solid,addLight,M,lit,P}=K,L=T.L||{},R=Math.random,hw=W/2,Y=F0;
  const cc=h=>new THREE.Color(h),hsl=(h,a,l)=>new THREE.Color().setHSL(h,a,l);
  const pal=L.pal||['#c84a3a','#3a78c8','#e8c040','#4aa860','#f0f0ea'];
  const pc=()=>{const c=cc(pal[Math.floor(R()*pal.length)]);c.offsetHSL(0,0,(R()-0.5)*0.12);return c;};
  const box=(u0,u1,v0,v1,y0,y1,col,o)=>IB(Math.min(u0,u1),Math.max(u0,u1),Math.min(v0,v1),Math.max(v0,v1),y0,y1,col,o);
  const glow=(u0,u1,v0,v1,y0,y1,r,g,b)=>ES(Math.min(u0,u1),Math.max(u0,u1),Math.min(v0,v1),Math.max(v0,v1),y0,y1,r,g,b);
  const uses=S.uses=[];const use=(u,v,k)=>{uses.push([Math.round(u*100)/100,Math.round(v*100)/100,k]);};
  const seats=S.seats=[];const seat=(u,v,a)=>{seats.push([Math.round(u*100)/100,Math.round(v*100)/100,Math.round(a*100)/100]);};
  const DOOR=(u,v,r=0.5)=>Math.abs(u-dc)<1.25+r&&v<2.6;   // 문 앞 통로
  // --- 조명 ---
  const lk=L.lk||0.95,lc=L.lc||[2.4,2.4,2.3],nl=Math.max(2,Math.round(W/3.3)),rows=Dp>8?[Dp*0.26,Dp*0.6,Dp*0.86]:[Dp*0.3,Dp*0.7];
  for(const v of rows)for(let i=0;i<nl;i++){const u=-hw+W*(i+0.5)/nl;
    if(L.light==='pend'){addLight(u,v,lk,Hc-0.9);P_(()=>{box(u-0.012,u+0.012,v-0.012,v+0.012,Hc-0.78,Hc,cc('#151515'));glow(u-0.17,u+0.17,v-0.17,v+0.17,Hc-0.95,Hc-0.78,...lc);});}
    else{addLight(u,v,lk);P_(()=>glow(u-0.55,u+0.55,v-0.13,v+0.13,Hc-0.04,Hc-0.01,...(L.light==='neon'?[1.6,1.6,1.7]:lc)));}}
  if(L.light==='neon')P_(()=>{for(const u of [-hw+0.03,hw-0.03])glow(u-0.02,u+0.02,0.6,Dp-0.4,Hc-0.35,Hc-0.3,...lc);glow(-hw+0.4,hw-0.4,Dp-0.05,Dp-0.03,Hc-0.35,Hc-0.3,...lc);});
  // --- 계산대 ---
  const cC=cc(L.cc||'#d8d4ca'),cT=cc(L.ct||'#4e4c49');let backV=Dp-0.45,sideU=null,cv1=0;
  if(L.counter==='none'){}
  else if((L.counter||'back')==='back'){
    const len=Math.min(W*0.46,4.4),u1=s*(hw-0.35),u0=u1-s*len,v0=Dp-1.75,v1=Dp-1.08;
    P_(()=>{box(u0,u1,v0,v1,Y,Y+1.02,cC,{top:cT});box(u0,u1,v0-0.03,v0,Y+0.1,Y+0.92,cc(T.band));
      const m=(u0+u1)/2;box(m-0.25,m+0.25,v0+0.15,v0+0.45,Y+1.02,Y+1.1,cc('#26282c'));box(m-0.22,m+0.22,v0+0.42,v0+0.46,Y+1.1,Y+1.42,cc('#1a1b1e'));glow(m-0.19,m+0.19,v0+0.415,v0+0.42,Y+1.13,Y+1.39,0.5,0.95,1.5);
      // 뒷벽 진열 (점원 뒤)
      box(u0,u1,Dp-0.05,Dp-0.01,Y,Y+2.3,cc('#55565c'));for(const e of [u0,u1-s*-0.04])box(e,e-s*0.04,Dp-0.33,Dp-0.05,Y,Y+2.3,cc('#3a3a3e'));box(u0,u1,Dp-0.33,Dp-0.05,Y+2.26,Y+2.3,cc('#3a3a3e'));
      for(let r=0;r<4;r++){const y=Y+0.35+r*0.48;box(u0,u1,Dp-0.32,Dp-0.03,y-0.03,y,cc('#c8c8c4'));
        for(let u=Math.min(u0,u1)+0.08;u<Math.max(u0,u1)-0.2;u+=0.16+R()*0.1)box(u,u+0.12,Dp-0.3,Dp-0.12,y,y+0.18+R()*0.14,pc());}});
    solid(u0,u1,v0,v1,1.1);solid(u0,u1,Dp-0.33,Dp,2.4);S.clerk={u:(u0+u1)/2,v:Dp-0.66,face:-1,n:true};backV=v0-0.15;
    S._cnt=[Math.min(u0,u1),Math.max(u0,u1)];}
  else{
    const len=Math.min(Dp-3.2,3.8),v0=1.35,v1=v0+len,u0=s*(hw-1.6),u1=s*(hw-0.98);
    P_(()=>{box(u0,u1,v0,v1,Y,Y+1.02,cC,{top:cT});box(u0-s*0.03,u0,v0,v1,Y+0.1,Y+0.92,cc(T.band));
      const mv=(v0+v1)/2;box(u0+s*0.15,u0+s*0.45,mv-0.25,mv+0.25,Y+1.02,Y+1.1,cc('#26282c'));box(u0+s*0.42,u0+s*0.46,mv-0.22,mv+0.22,Y+1.1,Y+1.42,cc('#1a1b1e'));
      glow(u0+s*0.415,u0+s*0.42,mv-0.19,mv+0.19,Y+1.13,Y+1.39,0.5,0.95,1.5);
      box(s*(hw-0.05),s*(hw-0.01),v0,v1,Y,Y+2.2,cc('#55565c'));for(const e of [v0,v1-0.04])box(s*(hw-0.31),s*(hw-0.05),e,e+0.04,Y,Y+2.2,cc('#3a3a3e'));box(s*(hw-0.31),s*(hw-0.05),v0,v1,Y+2.16,Y+2.2,cc('#3a3a3e'));for(let r=0;r<4;r++)box(s*(hw-0.3),s*(hw-0.05),v0+0.04,v1-0.04,Y+0.32+r*0.45,Y+0.35+r*0.45,cc('#c8c8c4'));
      for(let r=0;r<4;r++){const y=Y+0.35+r*0.45;for(let v=v0+0.08;v<v1-0.2;v+=0.16+R()*0.1)box(s*(hw-0.28),s*(hw-0.1),v,v+0.12,y,y+0.18+R()*0.12,pc());}});
    solid(u0,u1,v0,v1,1.1);solid(s*(hw-0.32),s*hw,v0,v1,2.3);S.clerk={u:s*(hw-0.55),v:(v0+v1)/2,face:-s};sideU=s*(hw-2.2);cv1=v1+0.7;}
  // 채우기 영역 (문 앞 · 계산대 피해서)
  const fu0=-hw+0.75,fu1=hw-0.75,fv0=2.55,fv1=Math.min(backV,Dp-0.6)-0.55;
  const freeU=(u,v)=>sideU===null||v>cv1||(s>0?u<sideU:u>sideU);
  // --- 옆벽 ---
  const wallSide=[-1,1].filter(sd=>!(sideU!==null&&sd===s));   // 옆 계산대 쪽 벽은 비운다(일부)
  const shelfWall=(sd,v0,v1,h,colFn,depth=0.45)=>{const a=sd*(hw-depth),b=sd*(hw-0.01);
    P_(()=>{box(b-sd*0.05,b,v0,v1,Y,Y+h,cc('#3a3c40'));box(a,b,v0,v1,Y,Y+0.1,cc('#2e3035'));box(a,b,v0,v1,Y+h-0.04,Y+h,cc('#2e3035'));for(const v of [v0,v1])box(a,b,v-0.02,v+0.02,Y,Y+h,cc('#2e3035'));const n=Math.max(3,Math.floor(h/0.42));
      for(let r=0;r<n;r++){const y=Y+0.15+r*(h-0.25)/n;box(a,b,v0,v1,y-0.025,y,cc('#d0d0cc'));
        for(let v=v0+0.06;v<v1-0.15;){const w=0.12+R()*0.16;box(a+sd*0.04,b-sd*0.04,v,v+w-0.03,y,y+Math.min(0.32,(h-0.25)/n-0.05)*(0.55+R()*0.45),colFn());v+=w;}}});
    solid(a,b,v0,v1,h+0.1);};
  const wv0=0.9,wv1=Dp-0.45;
  switch(L.wall){
    case 'shelf':case 'books':case 'bread':for(const sd of wallSide)shelfWall(sd,wv0,sideU!==null&&sd===s?1.2:wv1-(sd===s&&L.counter!=='side'?1.9:0),L.wh||2.0,L.wall==='books'?()=>hsl(R(),0.5,0.3+R()*0.25):L.wall==='bread'?()=>cc(pal[Math.floor(R()*pal.length)]):pc);break;
    case 'fridge':for(const sd of wallSide){const a=sd*(hw-0.62),b=sd*(hw-0.01),v0=wv0+0.3,v1=wv1;
      P_(()=>{box(a,b,v0,v1,Y,Y+0.12,cc('#2b2d31'));box(a,b,v0,v1,Y+2.2,Y+2.45,cc('#e8e8e6'));glow(sd*(hw-0.06),sd*(hw-0.03),v0+0.05,v1-0.05,Y+0.15,Y+2.2,2.1,2.35,2.6);
        for(let r=0;r<5;r++){const y=Y+0.2+r*0.4;box(a,b-sd*0.08,v0+0.05,v1-0.05,y-0.02,y,cc('#9aa0a6'));for(let v=v0+0.1;v<v1-0.2;v+=0.14)box(a+sd*0.08,a+sd*0.2,v,v+0.09,y,y+0.26,hsl([0,0.08,0.33,0.58,0.95][Math.floor(R()*5)],0.75,0.48));}
        for(let v=v0;v<=v1;v+=0.78)box(a,a+sd*0.06,v-0.03,v+0.03,Y+0.12,Y+2.2,cc('#f0f0ee'));});
      solid(a,b,v0,v1,2.5);}break;
    case 'pegboard':for(const sd of wallSide){const a=sd*(hw-0.06),v0=wv0,v1=wv1;
      P_(()=>{box(a,sd*(hw-0.01),v0,v1,Y+0.9,Y+2.6,cc('#c8a878'));for(let k=0;k<Math.floor((v1-v0)/0.35);k++){const v=v0+0.15+k*0.35+R()*0.05,y=Y+1.1+R()*1.2,h=0.15+R()*0.35;
        box(a,a-sd*0.05,v,v+0.06+R()*0.1,y,y+h,pc());}
        box(sd*(hw-0.6),sd*(hw-0.01),v0,v1,Y,Y+0.85,cc('#4a4c50'),{top:cc('#6a6c70')});});
      solid(sd*(hw-0.6),sd*hw,v0,v1,0.95);}break;
    case 'tv':for(const sd of wallSide){P_(()=>{for(let v=wv0+0.4;v<wv1-1.2;v+=1.45){box(sd*(hw-0.08),sd*(hw-0.01),v,v+1.25,Y+1.4,Y+2.15,cc('#0c0c0e'));
        glow(sd*(hw-0.085),sd*(hw-0.08),v+0.05,v+1.2,Y+1.45,Y+2.1,0.3+R()*0.8,0.6+R()*0.8,1.2+R()*0.8);}
        box(sd*(hw-0.5),sd*(hw-0.01),wv0,wv1,Y,Y+0.75,cc('#20242c'),{top:cc('#3a3e46')});});solid(sd*(hw-0.5),sd*hw,wv0,wv1,0.85);}break;
    case 'rods':for(const sd of wallSide){P_(()=>{box(sd*(hw-0.08),sd*(hw-0.01),wv0,wv1,Y+0.3,Y+0.38,cc('#5a3a22'));box(sd*(hw-0.08),sd*(hw-0.01),wv0,wv1,Y+2.6,Y+2.68,cc('#5a3a22'));
        for(let v=wv0+0.1;v<wv1-0.1;v+=0.13)box(sd*(hw-0.12),sd*(hw-0.09),v,v+0.025,Y+0.35,Y+2.75+R()*0.3,R()<0.5?cc('#1a1a1a'):hsl(0.55+R()*0.1,0.5,0.35));});solid(sd*(hw-0.2),sd*hw,wv0,wv1,2.8);}break;
    case 'guitars':for(const sd of wallSide){P_(()=>{for(let v=wv0+0.3;v<wv1-0.4;v+=0.55){const c=pc(),y=Y+1.15+(Math.floor(v/0.55)%2)*0.25;
        box(sd*(hw-0.12),sd*(hw-0.04),v-0.18,v+0.18,y,y+0.45,c);box(sd*(hw-0.1),sd*(hw-0.05),v-0.13,v+0.13,y+0.45,y+0.65,c);box(sd*(hw-0.09),sd*(hw-0.06),v-0.025,v+0.025,y+0.65,y+1.25,cc('#3a2a1a'));
        box(sd*(hw-0.09),sd*(hw-0.06),v-0.05,v+0.05,y+1.25,y+1.4,cc('#1a1a1a'));}});solid(sd*(hw-0.18),sd*hw,wv0,wv1,2.6);}break;
    case 'balls':for(const sd of wallSide){P_(()=>{box(sd*(hw-0.5),sd*(hw-0.01),wv0,wv1,Y,Y+2.1,cc('#2a2c30'));for(let r=0;r<4;r++){const y=Y+0.1+r*0.5;box(sd*(hw-0.5),sd*(hw-0.01),wv0,wv1,y-0.02,y,cc('#c8c8c4'));
        for(let v=wv0+0.15;v<wv1-0.3;v+=0.32){const p=P(sd*(hw-0.26),v+0.13);M.geom(new THREE.IcosahedronGeometry(0.13,1),M4(p[0],y+0.13,p[1]),(ly,vv)=>{const Lt=lit(vv.x,vv.y,vv.z,0,1,0),c=[[1,0.5,0.15],[0.95,0.95,0.92],[0.15,0.35,0.9],[1,0.85,0.2]][(r+Math.floor(v*3))%4];return new THREE.Color(c[0]*Lt[0],c[1]*Lt[1],c[2]*Lt[2]);});}}});solid(sd*(hw-0.5),sd*hw,wv0,wv1,2.2);}break;
    case 'plants':for(const sd of wallSide){P_(()=>{for(let v=wv0+0.3;v<wv1-0.3;v+=0.7){box(sd*(hw-0.55),sd*(hw-0.05),v-0.25,v+0.25,Y,Y+0.5,cc('#d8ccb8'));const p=P(sd*(hw-0.3),v);
        for(let k=0;k<3;k++)M.geom(new THREE.IcosahedronGeometry(0.22+R()*0.1,0),M4(p[0]+(R()-0.5)*0.2,Y+0.7+k*0.25,p[1]+(R()-0.5)*0.2,R()*6),(ly,vv)=>{const Lt=lit(vv.x,vv.y,vv.z,0,1,0);return new THREE.Color(0.2*Lt[0],0.45*Lt[1],0.2*Lt[2]);});}});solid(sd*(hw-0.55),sd*hw,wv0,wv1,0.6);}break;
    case 'mirror':for(const sd of wallSide)P_(()=>{glow(sd*(hw-0.03),sd*(hw-0.01),wv0+0.2,wv1-0.3,Y+0.3,Y+2.4,0.62,0.68,0.74);box(sd*(hw-0.05),sd*(hw-0.01),wv0+0.15,wv1-0.25,Y+0.25,Y+0.3,cc('#2a2a2c'));});break;
    case 'atm':{const sd=-s,n=Math.min(3,Math.floor((Dp-2.5)/1.1));for(let k=0;k<n;k++){const v=1.0+k*1.05,a=sd*(hw-0.55),b=sd*(hw-0.01);
        P_(()=>{box(a,b,v,v+0.8,Y,Y+1.6,cc('#c8ccd2'),{top:cc('#3a3e46')});box(a,a+sd*0.06,v+0.1,v+0.7,Y+1.0,Y+1.45,cc('#0b4ea2'));glow(a-sd*0.005,a,v+0.18,v+0.62,Y+1.08,Y+1.38,0.6,1.2,1.9);
          box(a-sd*0.12,a,v+0.15,v+0.65,Y+0.85,Y+0.95,cc('#2a2c30'));box(a,b,v-0.05,v,Y,Y+1.9,cc('#e8e4dc'));});
        solid(a,b,v,v+0.8,1.7);use(sd*(hw-1.05),v+0.4,'atm');}
      if(sideU===null||s!==1)for(const x of [s])shelfWall(x,wv0+1.2,wv0+2.2,1.4,()=>cc('#e8e4dc'),0.3);break;}
    case 'board':{const sd=-s;P_(()=>{box(sd*(hw-0.04),sd*(hw-0.01),1.2,Dp-1.2,Y+1.2,Y+2.2,cc('#e8e0c8'));for(let k=0;k<6;k++){const v=1.4+k*((Dp-2.8)/6);box(sd*(hw-0.05),sd*(hw-0.04),v,v+0.35,Y+1.35+(k%2)*0.35,Y+1.75+(k%2)*0.35,cc(k%3?'#ffffff':'#ffe48a'));}
        box(sd*(hw-0.4),sd*(hw-0.2),Dp-1.0,Dp-0.6,Y,Y+2.2,cc('#8a8a8a'));box(sd*(hw-0.42),sd*(hw-0.18),Dp-0.95,Dp-0.65,Y+1.6,Y+2.1,cc('#16316a'));});solid(sd*(hw-0.42),sd*(hw-0.18),Dp-1.0,Dp-0.6,2.2);break;}
    case 'lockers':for(const sd of wallSide){P_(()=>{box(sd*(hw-0.5),sd*(hw-0.01),wv0,wv1,Y,Y+2.0,cc('#8a6a42'));for(let v=wv0;v<wv1;v+=0.4)for(let r=0;r<3;r++){box(sd*(hw-0.51),sd*(hw-0.5),v+0.02,v+0.38,Y+0.05+r*0.65,Y+0.62+r*0.65,cc('#a8845a'));box(sd*(hw-0.52),sd*(hw-0.51),v+0.28,v+0.33,Y+0.3+r*0.65,Y+0.4+r*0.65,cc('#e8d8a8'));}});solid(sd*(hw-0.5),sd*hw,wv0,wv1,2.1);}break;
    case 'washers':for(const sd of wallSide){const a=sd*(hw-0.68),b=sd*(hw-0.01);   // 세탁소: 드럼 세탁기 · 건조기 2단
      P_(()=>{for(let v=wv0+0.3;v<wv1-0.75;v+=0.72)for(let r=0;r<2;r++){const y=Y+r*0.86;box(a,b,v,v+0.68,y,y+0.84,cc('#f4f4f2'),{top:cc('#d8d8d4')});
        box(a-sd*0.005,a,v+0.12,v+0.56,y+0.18,y+0.62,cc('#3a3e46'));glow(a-sd*0.008,a-sd*0.004,v+0.18,v+0.5,y+0.24,y+0.56,0.55,0.75,0.95);glow(a-sd*0.006,a-sd*0.004,v+0.5,v+0.58,y+0.7,y+0.78,0.3,1.6,0.6);}});
      solid(a,b,wv0+0.3,wv1-0.75,1.8);}break;
    case 'posters':for(const sd of wallSide)P_(()=>{for(let v=wv0+0.5;v<wv1-1.0;v+=1.25){   // 영화 포스터 (빛) · 부동산 매물 쪽지
        if(L.paper){box(sd*(hw-0.04),sd*(hw-0.01),v,v+1.05,Y+0.9,Y+2.1,cc('#f6f2e6'));for(let r=0;r<3;r++)for(let q=0;q<2;q++)box(sd*(hw-0.05),sd*(hw-0.04),v+0.08+q*0.5,v+0.47+q*0.5,Y+1.0+r*0.36,Y+1.3+r*0.36,pc());}
        else{box(sd*(hw-0.05),sd*(hw-0.01),v-0.05,v+0.95,Y+0.85,Y+2.35,cc('#0c0c10'));const h=R();glow(sd*(hw-0.06),sd*(hw-0.05),v,v+0.9,Y+0.9,Y+2.3,0.6+h*1.6,0.4+R()*0.9,0.5+(1-h)*1.4);}}});break;
    case 'tiles':for(const sd of [-1,1])P_(()=>{for(let v=0.6;v<Dp-0.2;v+=0.3)for(let y=Y+0.1;y<Y+2.4;y+=0.3)box(sd*(hw-0.02),sd*(hw-0.01),v,v+0.28,y,y+0.28,(Math.floor(v/0.3)+Math.floor(y/0.3))%7?cc('#e8e6e0'):cc('#00a84d'));});break;
  }
  // --- 가운데 채우기 ---
  const gond=(u0,u1,v0,v1,h,colFn,cap)=>{P_(()=>{box(u0,u1,v0,v1,Y,Y+0.12,cc('#2e3035'));box(u0+0.4,u1-0.4,v0,v1,Y+0.12,Y+h,cc('#f1f0ec'));if(cap)box(u0,u1,v0-0.05,v0,Y,Y+h,cc(cap));
      const n=Math.max(2,Math.floor(h/0.42));for(let r=0;r<n;r++){const y=Y+0.12+r*(h-0.15)/n;if(r)box(u0,u1,v0,v1,y-0.025,y,cc('#d9d8d3'));
        for(const sd of [0,1]){let v=v0+0.06;while(v<v1-0.2){const pw=0.13+R()*0.16;const a=sd?u1-0.34:u0+0.04;box(a,a+0.3,v,v+pw-0.03,y,y+Math.min(0.34,(h-0.15)/n-0.06)*(0.5+R()*0.5),colFn());v+=pw;}}}});
    solid(u0,u1,v0-0.05,v1,h+0.1);};
  const chair=(u,v,col,back)=>{box(u-0.2,u+0.2,v-0.2,v+0.2,Y+0.42,Y+0.47,col);for(const [a,b] of [[-0.16,-0.16],[0.16,-0.16],[-0.16,0.16],[0.16,0.16]])box(u+a-0.02,u+a+0.02,v+b-0.02,v+b+0.02,Y,Y+0.42,cc('#2a2a2c'));
    if(back&&back[0])box(u+back[0]*0.18,u+back[0]*0.22,v-0.2,v+0.2,Y+0.47,Y+0.9,col);else if(back)box(u-0.2,u+0.2,v+back[1]*0.18,v+back[1]*0.22,Y+0.47,Y+0.9,col);};
  const spots=(n)=>{for(let k=0;k<n;k++){const u=fu0+R()*(fu1-fu0),v=fv0+R()*Math.max(0.2,fv1-fv0);if(freeU(u,v))S.spots.push([u,v]);}};
  switch(L.fill){
    case 'gondola':case 'gondola1':case 'bookshelf':{
      const along=W>Dp;const h=L.fill==='gondola1'?1.45:L.fill==='bookshelf'?1.9:1.7,colFn=L.fill==='bookshelf'?()=>hsl(R(),0.45,0.25+R()*0.3):pc;
      const ua=fu0+0.2,ub=(sideU!==null?(s>0?Math.min(fu1,sideU):fu1):fu1)-0.2,uA=(sideU!==null&&s<0)?Math.max(ua,sideU)+0.2:ua;
      const n=L.fill==='gondola1'?Math.min(2,Math.floor((ub-uA+1.2)/2.2)):Math.max(1,Math.floor((ub-uA+1.2)/2.15));
      const used=n*2.15-1.25,st0=uA+(ub-uA-used)/2,gv0=fv0+0.1,gv1=Math.max(gv0+1.4,fv1-0.3);
      for(let i=0;i<n;i++){const u0=st0+i*2.15,u1=u0+0.9;if(u1>ub+0.01)break;gond(u0,u1,gv0,gv1,h,colFn,T.acc);S.spots.push([u1+0.6,gv0+0.5+R()*Math.max(0.1,gv1-gv0-1)]);
        if(i===n-1&&!S.find)S.find={u:+(u1+0.55).toFixed(2),v:+(gv1-0.35).toFixed(2)};}
      break;}
    case 'racks2':{   // 철물점: 높은 철제 선반 (가로) + 바닥 자재
      const ua=fu0+0.3,ub=(sideU!==null&&s>0)?sideU-0.3:fu1-0.3,uA=(sideU!==null&&s<0)?sideU+0.3:ua;
      for(let v=fv0+0.2;v<fv1-0.5;v+=2.1){const v0=v,v1=v+0.6;P_(()=>{for(const u of [uA,ub])box(u-0.04,u+0.04,v0,v0+0.04,Y,Y+2.2,cc('#3a6ac8')),box(u-0.04,u+0.04,v1-0.04,v1,Y,Y+2.2,cc('#3a6ac8'));
          for(let r=0;r<4;r++){const y=Y+0.15+r*0.62;box(uA,ub,v0,v1,y-0.04,y,cc('#ff8a1f'));for(let u=uA+0.1;u<ub-0.3;u+=0.25+R()*0.25)box(u,u+0.2+R()*0.15,v0+0.08,v1-0.08,y,y+0.15+R()*0.3,pc());}});
        solid(uA,ub,v0,v1,2.3);S.spots.push([(uA+ub)/2,v1+0.6]);if(!S.find)S.find={u:+(ub-0.3).toFixed(2),v:+(v1+0.4).toFixed(2)};}
      break;}
    case 'cases':{   // 유리 진열장 (가로 두 줄)
      const ua=fu0+0.3,ub=(sideU!==null&&s>0)?sideU-0.2:fu1-0.3;
      for(let v=fv0+0.3;v<fv1-0.4;v+=2.0){const v0=v,v1=v+0.75,u0=ua+0.4,u1=ub-0.4;if(u1-u0<1.2)continue;
        P_(()=>{box(u0,u1,v0,v1,Y,Y+0.85,cc('#2a2c30'),{top:cc('#3a3d42')});glow(u0+0.06,u1-0.06,v0+0.06,v1-0.06,Y+0.855,Y+0.87,0.75,0.85,0.95);
          for(let u=u0+0.15;u<u1-0.3;u+=0.3+R()*0.2){const c=pc();if(T.key==='bakery'){const p=P(u+0.12,v0+0.35);M.geom(new THREE.SphereGeometry(0.1,6,4),M4(p[0],Y+0.92,p[1],0,0,0,1),(ly,vv)=>{const Lt=lit(vv.x,vv.y,vv.z,0,1,0);return new THREE.Color(c.r*Lt[0],c.g*Lt[1],c.b*Lt[2]);});}
            else box(u,u+0.22,v0+0.2,v0+0.5,Y+0.87,Y+0.92+R()*0.2,c);}});
        solid(u0,u1,v0,v1,0.95);S.spots.push([(u0+u1)/2,v1+0.55]);if(!S.find)S.find={u:+(u1+0.35).toFixed(2),v:+(v0+0.2).toFixed(2)};}
      break;}
    case 'racks':{   // 옷걸이 · 진열 행거
      const ua=fu0+0.2,ub=(sideU!==null&&s>0)?sideU-0.2:fu1-0.2;
      for(let v=fv0+0.3;v<fv1-0.3;v+=1.6){const u0=ua,u1=ub;if(u1-u0<1)continue;
        P_(()=>{for(const u of [u0,u1])box(u-0.03,u+0.03,v-0.03,v+0.03,Y,Y+1.45,cc('#b8bcc2'));box(u0,u1,v-0.015,v+0.015,Y+1.4,Y+1.44,cc('#b8bcc2'));
          box(u0-0.15,u0+0.15,v-0.25,v+0.25,Y,Y+0.04,cc('#9a9ea4'));box(u1-0.15,u1+0.15,v-0.25,v+0.25,Y,Y+0.04,cc('#9a9ea4'));
          for(let u=u0+0.12;u<u1-0.1;u+=0.11){const c=pc();box(u,u+0.07,v-0.22,v+0.22,Y+(T.key==='sports'?0.55:0.55)+R()*0.2,Y+1.38,c);}});
        solid(u0,u1,v-0.28,v+0.28,1.5);S.spots.push([(u0+u1)/2+R()-0.5,v+0.8]);if(!S.find)S.find={u:+(u1+0.35).toFixed(2),v:+(v+0.35).toFixed(2)};}
      break;}
    case 'buckets':{   // 꽃 계단 진열
      const ua=fu0+0.3,ub=(sideU!==null&&s>0)?sideU-0.3:fu1-0.3;
      for(let v=fv0+0.3;v<fv1-0.3;v+=1.8){const u0=ua+0.3,u1=ub-0.3;if(u1-u0<1)continue;
        P_(()=>{box(u0,u1,v,v+0.4,Y,Y+0.45,cc('#7a5a3a'));box(u0,u1,v+0.4,v+0.8,Y,Y+0.25,cc('#7a5a3a'));
          for(let u=u0+0.15;u<u1-0.2;u+=0.32)for(const [dv,y] of [[0.2,0.45],[0.6,0.25]]){box(u-0.1,u+0.1,v+dv-0.1,v+dv+0.1,Y+y,Y+y+0.28,cc('#3a5a3a'));const c=pc(),p=P(u,v+dv);
            M.geom(new THREE.IcosahedronGeometry(0.16,0),M4(p[0],Y+y+0.42,p[1],R()*6),(ly,vv)=>{const Lt=lit(vv.x,vv.y,vv.z,0,1,0);return new THREE.Color(c.r*Lt[0],c.g*Lt[1],c.b*Lt[2]);});}});
        solid(u0,u1,v,v+0.8,0.8);S.spots.push([(u0+u1)/2,v+1.3]);if(!S.find)S.find={u:+(u1+0.3).toFixed(2),v:+(v+0.4).toFixed(2)};}
      break;}
    case 'instruments':{   // 피아노 + 드럼 + 진열 받침
      const pu=(sideU!==null?-s:1)*(hw-2.0),pv=Math.min(fv1-0.4,Dp-2.2);
      P_(()=>{box(pu-0.75,pu+0.75,pv-0.3,pv+0.3,Y+0.6,Y+1.3,cc('#0e0e10'));box(pu-0.72,pu+0.72,pv-0.45,pv-0.3,Y+0.72,Y+0.8,cc('#f2f2ee'));for(let k=0;k<14;k++){const u=pu-0.68+k*0.1;if(k%7===2||k%7===6)continue;box(u+0.06,u+0.1,pv-0.42,pv-0.36,Y+0.8,Y+0.84,cc('#0e0e10'));}
        for(const u of [pu-0.7,pu+0.7])box(u-0.04,u+0.04,pv-0.25,pv+0.25,Y,Y+0.6,cc('#0e0e10'));box(pu-0.3,pu+0.3,pv-0.95,pv-0.7,Y+0.45,Y+0.5,cc('#3a2a1a'));
        const du=-pu*0.25,dv=fv0+0.6;for(const [a,b,r] of [[0,0,0.28],[0.45,0.1,0.18],[-0.4,0.1,0.18],[0.15,0.4,0.15]]){const p=P(du+a,dv+b);M.geom(new THREE.CylinderGeometry(r,r,0.3,12),M4(p[0],Y+0.45,p[1]),(ly,vv)=>new THREE.Color(0.7,0.15,0.12));}});
      solid(pu-0.78,pu+0.78,pv-0.32,pv+0.32,1.3);use(pu,pv-1.05,'piano');solid(-pu*0.25-0.5,-pu*0.25+0.6,fv0+0.3,fv0+1.1,0.7);S.spots.push([0,fv0+1.6]);S.find={u:+(pu+0.9).toFixed(2),v:+(pv+0.5).toFixed(2)};
      break;}
    case 'tables':{   // 식탁: tstyle — 기본 · grill(불판 · 환풍 덕트) · round(원탁) · bar(벽 바 + 식탁) · small(작은 둥근 탁자) · plastic(포차 플라스틱)
      const tcol=cc(L.tc||'#e9e4da'),chc=cc(L.chc||'#3a3a3c'),ts=L.tstyle||'';let ua=fu0,ub=fu1;
      if(ts==='bar'){   // 계산대 반대쪽 벽: 긴 바 · 높은 의자 (벽을 보고 앉는다)
        const sd=-s,a=sd*(hw-0.05),b=sd*(hw-0.55),v0=1.2,v1=Math.max(v0+1.5,Dp-1.0);
        P_(()=>{box(a,b,v0,v1,Y+1.0,Y+1.06,cc('#c8a878'));box(a,a-sd*0.1,v0,v1,Y,Y+1.0,cc('#5a3a22'));glow(sd*(hw-0.02),sd*(hw-0.01),v0,v1,Y+1.4,Y+1.5,2.6,2.0,1.2);
          for(let v=v0+0.35;v<v1-0.2;v+=0.7){const u=sd*(hw-0.95);box(u-0.17,u+0.17,v-0.17,v+0.17,Y+0.72,Y+0.77,chc);box(u-0.03,u+0.03,v-0.03,v+0.03,Y,Y+0.72,cc('#8a8e94'));}});
        solid(a,b,v0,v1,1.1);for(let v=v0+0.35;v<v1-0.2;v+=0.7)seat(sd*(hw-0.95),v,sd*Math.PI/2);if(sd>0)ub=hw-1.9;else ua=-hw+1.9;}
      const tw=ts==='small'?0.32:ts==='round'?0.55:0.45,stepU=ts==='small'?1.8:2.3;
      for(let v=fv0+0.1;v<=fv1-0.2;v+=2.0)for(let u=ua+0.5;u<=ub-0.4;u+=stepU){if(DOOR(u,v-0.9,tw+0.4)||!freeU(u,v))continue;   // 의자까지 문 앞 통로를 비운다
        P_(()=>{const y=ts==='plastic'?Y+0.62:Y+0.72;
          if(ts==='round'||ts==='small'){const p=P(u,v);M.geom(new THREE.CylinderGeometry(tw,tw,0.05,16),M4(p[0],y+0.025,p[1]),(ly,vv)=>{const Lt=lit(vv.x,vv.y,vv.z,0,1,0);return new THREE.Color(tcol.r*Lt[0],tcol.g*Lt[1],tcol.b*Lt[2]);});
            if(ts==='round')M.geom(new THREE.CylinderGeometry(0.3,0.3,0.03,14),M4(p[0],y+0.065,p[1]),(ly,vv)=>new THREE.Color(0.55,0.45,0.35));}
          else box(u-tw,u+tw,v-0.4,v+0.4,y,y+0.05,tcol);
          box(u-0.05,u+0.05,v-0.05,v+0.05,Y,y,cc('#2a2a2c'));
          if(ts==='grill'){const p=P(u,v);M.geom(new THREE.CylinderGeometry(0.2,0.17,0.08,14),M4(p[0],y+0.09,p[1]),(ly,vv)=>new THREE.Color(0.12,0.12,0.13));
            glow(u-0.12,u+0.12,v-0.12,v+0.12,y+0.131,y+0.135,2.2,0.7,0.15);M.geom(new THREE.CylinderGeometry(0.09,0.09,Hc-y-0.9,8),M4(p[0],(y+0.9+Hc)/2,p[1]),(ly,vv)=>new THREE.Color(0.55,0.57,0.6));
            M.geom(new THREE.CylinderGeometry(0.11,0.24,0.25,10),M4(p[0],y+0.78,p[1]),(ly,vv)=>new THREE.Color(0.6,0.62,0.66));}
          for(const a of [-1,1]){if(ts==='plastic'){const q=u+a*0.7;box(q-0.17,q+0.17,v-0.17,v+0.17,Y+0.4,Y+0.44,chc);for(const [e,f] of [[-0.13,-0.13],[0.13,-0.13],[-0.13,0.13],[0.13,0.13]])box(q+e-0.02,q+e+0.02,v+f-0.02,v+f+0.02,Y,Y+0.4,chc);}
            else chair(u+a*(tw+0.33),v,chc,[a,0]);}
          if(ts==='plastic'){box(u-0.1,u+0.1,v-0.05,v+0.05,y+0.05,y+0.25,cc('#2fa04a'));box(u+0.15,u+0.27,v-0.1,v+0.1,y+0.05,y+0.1,cc('#f2f2ee'));}});
        solid(u-tw,u+tw,v-0.4,v+0.4,0.8);seat(u-tw-0.33,v,Math.PI/2);seat(u+tw+0.33,v,-Math.PI/2);S.spots.push([u,v+0.8]);}
      if(ts==='plastic')P_(()=>{for(let u=-hw+0.3;u<hw;u+=1.2)glow(u-0.08,u+0.08,0.6,Dp-0.6,Hc-0.25,Hc-0.2,2.8,1.8,0.6);});
      S.find={u:+(ua+0.2).toFixed(2),v:+(fv1+0.3).toFixed(2)};
      break;}
    case 'desks':{   // PC방: 모니터 줄 (뒷벽을 보고 앉는다)
      let row=0;for(let v=fv0+0.4;v<=fv1-0.2;v+=2.0,row++){const ua=fu0,ub=(sideU!==null&&s>0)?sideU-0.3:fu1,uA=(sideU!==null&&s<0)?sideU+0.3:ua;if(ub-uA<1.6)continue;
        P_(()=>{box(uA,ub,v,v+0.65,Y+0.72,Y+0.76,cc('#1a1a20'));box(uA,ub,v+0.6,v+0.65,Y,Y+0.72,cc('#121216'));
          for(let u=uA+0.45;u<ub-0.3;u+=0.95){box(u-0.3,u+0.3,v+0.35,v+0.42,Y+0.85,Y+1.25,cc('#0a0a0c'));glow(u-0.27,u+0.27,v+0.345,v+0.35,Y+0.88,Y+1.22,0.4+R()*1.2,0.4+R()*0.8,0.9+R()*1.2);
            box(u-0.04,u+0.04,v+0.38,v+0.44,Y+0.76,Y+0.86,cc('#2a2a30'));box(u-0.22,u+0.22,v+0.08,v+0.22,Y+0.76,Y+0.78,cc('#2a2a30'));glow(u+0.24,u+0.3,v+0.5,v+0.56,Y+0.76,Y+0.9,1.6,0.4,2.2);
            box(u-0.25,u+0.25,v-0.55,v-0.15,Y+0.45,Y+0.52,cc('#b04aff'));box(u-0.25,u+0.25,v-0.62,v-0.55,Y+0.52,Y+1.15,cc('#1a1a20'));box(u-0.03,u+0.03,v-0.38,v-0.32,Y,Y+0.45,cc('#2a2a2c'));}});
        solid(uA,ub,v,v+0.66,0.8);let k=0;for(let u=uA+0.45;u<ub-0.3;u+=0.95,k++){seat(u,v-0.35,0);if(k<3&&row<2)use(u,v-0.4,'pc');}
        S.spots.push([(uA+ub)/2,v-1.1]);if(!S.find)S.find={u:+(ub-0.1).toFixed(2),v:+(v+1.0).toFixed(2)};}
      break;}
    case 'booths':case 'bed':{   // 칸막이 방 2~3개 (뒷벽): 노래방은 화면 · 소파, 모텔은 침대 · 스탠드
      const kar=L.fill==='booths',wc=cc(kar?'#2a1a34':'#4a2a3a');
      const ua=fu0-0.45,ub=(sideU!==null&&s>0)?sideU-0.2:fu1+0.45,uA=(sideU!==null&&s<0)?sideU+0.2:ua,n=Math.max(1,Math.min(3,Math.floor((ub-uA)/2.6))),bw=(ub-uA)/n,v0=Math.max(fv0,Dp-3.6),v1=Dp-0.02;
      for(let k=0;k<n;k++){const u0=uA+k*bw,u1=u0+bw,m=(u0+u1)/2;
        P_(()=>{box(u0,u0+0.08,v0,v1,Y,Hc-0.1,wc);if(k===n-1)box(u1-0.08,u1,v0,v1,Y,Hc-0.1,wc);
          box(u0+0.08,m-0.55,v0,v0+0.08,Y,Hc-0.1,wc);box(m+0.55,u1-(k===n-1?0.08:0),v0,v0+0.08,Y,Hc-0.1,wc);box(m-0.55,m+0.55,v0,v0+0.08,Y+2.25,Hc-0.1,wc);
          glow(m-0.5,m+0.5,v0-0.005,v0,Y+2.3,Y+2.42,...(kar?[2.6,0.6,2.0]:[2.4,1.8,1.2]));
          if(kar){box(m-0.8,m+0.8,v1-0.06,v1-0.02,Y+1.0,Y+1.95,cc('#0a0a0c'));glow(m-0.75,m+0.75,v1-0.065,v1-0.06,Y+1.05,Y+1.9,0.8+R(),0.4+R()*0.6,1.4+R()*0.6);
            box(u0+0.12,u0+0.6,v0+0.4,v1-0.5,Y,Y+0.45,cc('#c83a8a'),{top:cc('#e85aa8')});box(m-0.3,m+0.3,v0+0.9,v0+1.5,Y+0.4,Y+0.45,cc('#1a1a1c'));}
          else{const b0=u0+0.25,b1=Math.min(u1-0.3,b0+1.6);box(b0,b1,v1-2.0,v1-0.05,Y,Y+0.48,cc('#5a2a3a'));box(b0,b1,v1-2.0,v1-0.05,Y+0.48,Y+0.6,cc('#f4ecf0'));box(b0,b1,v1-2.0,v1-1.0,Y+0.6,Y+0.64,cc(['#c85a8a','#5a7ac8','#d8a040'][k%3]));
            box(b0+0.1,b1-0.1,v1-0.45,v1-0.12,Y+0.6,Y+0.75,cc('#ffffff'));box(b0,b1,v1-0.1,v1-0.02,Y,Y+1.2,cc('#2a1a22'));
            const tu=Math.min(u1-0.15,b1+0.3);box(tu-0.22,tu+0.05,v1-0.5,v1-0.05,Y,Y+0.5,cc('#3a2230'));glow(tu-0.17,tu,v1-0.4,v1-0.15,Y+0.65,Y+0.85,2.6,1.7,1.1);}});
        solid(u0,u0+0.08,v0,v1,2.6);if(k===n-1)solid(u1-0.08,u1,v0,v1,2.6);solid(u0+0.08,m-0.55,v0,v0+0.08,2.6);solid(m+0.55,u1,v0,v0+0.08,2.6);
        if(kar){solid(u0+0.12,u0+0.6,v0+0.4,v1-0.5,0.5);use(m+0.2,v1-0.9,'sing');seat(u0+0.36,(v0+v1)/2,Math.PI/2);}
        else{const b0=u0+0.25,b1=Math.min(u1-0.3,b0+1.6);solid(b0,b1,v1-2.0,v1,0.65);use((b0+b1)/2,v1-2.4,'bed');}}
      // 앞쪽 대기 공간: 소파 · 낮은 탁자 · 화분
      const lu=(sideU!==null?-s:1)*(hw-1.6),lv=Math.max(fv0,Math.min(Dp-4.6,3.0));if(lv<v0-1.4){
        P_(()=>{box(lu-1.0,lu+1.0,lv-0.35,lv+0.35,Y,Y+0.42,cc(kar?'#5a2a6a':'#6a3a4a'),{top:cc(kar?'#7a3a8a':'#8a4a5a')});box(lu-1.0,lu+1.0,lv+0.25,lv+0.4,Y+0.42,Y+0.85,cc(kar?'#5a2a6a':'#6a3a4a'));
          box(lu-0.5,lu+0.5,lv-1.1,lv-0.6,Y+0.38,Y+0.42,cc('#1a1a1c'));const p=P(lu+1.4,lv);box(lu+1.2,lu+1.6,lv-0.2,lv+0.2,Y,Y+0.45,cc('#d8ccb8'));
          for(let q=0;q<3;q++)M.geom(new THREE.IcosahedronGeometry(0.22,0),M4(p[0],Y+0.65+q*0.22,p[1],q),(ly,vv)=>{const Lt=lit(vv.x,vv.y,vv.z,0,1,0);return new THREE.Color(0.2*Lt[0],0.45*Lt[1],0.2*Lt[2]);});});
        solid(lu-1.0,lu+1.0,lv-0.35,lv+0.4,0.6);seat(lu-0.4,lv,Math.PI);seat(lu+0.4,lv,Math.PI);}
      S.spots.push([0,Math.max(fv0,Dp-3.6)-0.6]);S.find={u:+(uA+0.35).toFixed(2),v:+(Dp-0.35).toFixed(2)};
      break;}
    case 'gym':{   // 러닝머신 (유리 쪽) · 벤치 · 아령 받침
      const ua=fu0,ub=(sideU!==null&&s>0)?sideU-0.3:fu1,uA=(sideU!==null&&s<0)?sideU+0.3:ua;let k=0;
      for(let u=uA+0.4;u<ub-0.4;u+=1.1){if(DOOR(u,1.5,0.6))continue;const v0=0.75,v1=2.35;
        P_(()=>{box(u-0.35,u+0.35,v0,v1,Y,Y+0.22,cc('#1a1a1c'));box(u-0.3,u+0.3,v0+0.1,v1-0.25,Y+0.22,Y+0.24,cc('#3a3a3c'));for(const a of [-0.33,0.33])box(u+a-0.03,u+a+0.03,v0+0.02,v0+0.08,Y+0.22,Y+1.25,cc('#8a8e94'));
          box(u-0.35,u+0.35,v0,v0+0.2,Y+1.2,Y+1.35,cc('#2a2a2c'));glow(u-0.18,u+0.18,v0+0.2,v0+0.205,Y+1.22,Y+1.33,0.4,1.4,0.8);});
        solid(u-0.36,u+0.36,v0,v1-0.3,1.3);if(k<4)use(u,v1-0.55,'run');k++;}
      for(let v=Math.max(fv0+0.6,3.2);v<fv1-0.3;v+=2.0)for(let u=uA+0.8;u<ub-0.8;u+=2.4){
        P_(()=>{box(u-0.22,u+0.22,v-0.65,v+0.65,Y+0.38,Y+0.46,cc('#1a1a1c'));box(u-0.05,u+0.05,v-0.5,v+0.5,Y,Y+0.38,cc('#5a5e64'));for(const a of [-0.55,0.55])box(u+a-0.04,u+a+0.04,v+0.45,v+0.55,Y,Y+1.2,cc('#5a5e64'));
          box(u-0.85,u+0.85,v+0.47,v+0.53,Y+1.12,Y+1.16,cc('#c8ccd2'));for(const a of [-0.8,0.8])box(u+a-0.05,u+a+0.05,v+0.3,v+0.7,Y+0.95,Y+1.33,cc('#1a1a1c'));});
        solid(u-0.6,u+0.6,v-0.65,v+0.6,0.9);if(uses.length<7)use(u+0.95,v,'lift');}
      S.spots.push([(uA+ub)/2,fv0+0.3]);S.find={u:+(uA+0.1).toFixed(2),v:+(Dp-0.7).toFixed(2)};
      break;}
    case 'billiard':{   // 당구장: 큐 휘두를 자리를 두고 놓는다. 자리가 좁으면 가운데 한 대
      const Q=(u,v,al,k)=>{const L=1.62,H=.9,hu=al?H:L,hv=al?L:H,cl=cc(['#1f6aa8','#1f7a4a','#1f6aa8'][k%3]),wd=cc('#2c1a11'),wd2=cc('#452818');
        P_(()=>{for(const a of [-1,1])for(const b of [-1,1])box(u+a*(hu-.28)-.09,u+a*(hu-.28)+.09,v+b*(hv-.28)-.09,v+b*(hv-.28)+.09,Y,Y+.56,wd);
          box(u-hu+.08,u+hu-.08,v-hv+.08,v+hv-.08,Y+.54,Y+.76,wd,{top:cl});
          box(u-hu,u+hu,v-hv,v-hv+.13,Y+.62,Y+.82,wd2);box(u-hu,u+hu,v+hv-.13,v+hv,Y+.62,Y+.82,wd2);box(u-hu,u-hu+.13,v-hv+.13,v+hv-.13,Y+.62,Y+.82,wd2);box(u+hu-.13,u+hu,v-hv+.13,v+hv-.13,Y+.62,Y+.82,wd2);
          box(u-hu+.13,u+hu-.13,v-hv+.13,v-hv+.18,Y+.76,Y+.81,cl);box(u-hu+.13,u+hu-.13,v+hv-.18,v+hv-.13,Y+.76,Y+.81,cl);box(u-hu+.13,u-hu+.18,v-hv+.18,v+hv-.18,Y+.76,Y+.81,cl);box(u+hu-.18,u+hu-.13,v-hv+.18,v+hv-.18,Y+.76,Y+.81,cl);
          for(const [i,c] of [[0,[1,1,.96]],[1,[1,.82,.1]],[2,[.85,.08,.06]]]){const p=P(u+(R()-.5)*(hu-.3)*1.5,v+(R()-.5)*(hv-.3)*1.5);M.geom(new THREE.IcosahedronGeometry(.036,1),M4(p[0],Y+.797,p[1]),(ly,vv)=>{const Lt=lit(vv.x,vv.y,vv.z,0,1,0);return new THREE.Color(c[0]*Lt[0],c[1]*Lt[1],c[2]*Lt[2]);});}
          const wu=al?.24:1.15,wv=al?1.15:.24;box(u-wu,u+wu,v-wv,v+wv,Y+1.98,Y+2.06,cc('#1c1c1e'));glow(u-wu+.03,u+wu-.03,v-wv+.03,v+wv-.03,Y+1.955,Y+1.98,2.6,2.5,2.2);for(const a of [-.8,.8])box(u+(al?0:a)-.008,u+(al?0:a)+.008,v+(al?a:0)-.008,v+(al?a:0)+.008,Y+2.06,Hc,cc('#151515'));
          const r=R()*.5-.25;box(u-(al?.014:.72)+r*(al?1:0),u+(al?.014:.72)+r*(al?1:0),v-(al?.72:.014)+r*(al?0:1),v+(al?.72:.014)+r*(al?0:1),Y+.83,Y+.855,cc('#d8b070'));});
        solid(u-hu,u+hu,v-hv,v+hv,.85);addLight(u,v,.7,Y+1.9);};
      const ua=sideU!==null&&s<0?sideU+.15:-hw+.25,ub=sideU!==null&&s>0?sideU-.15:hw-.25,va=2.35,vb=Dp-.45;let best=null;
      for(const al of [0,1]){const w=al?1.8:3.24,d=al?3.24:1.8,nu=Math.floor((ub-ua-.7+.95)/(w+.95)),nv=Math.floor((vb-va-.5+1)/(d+1));if(nu>0&&nv>0&&(!best||nu*nv>best.nu*best.nv))best={al,w,d,nu:Math.min(nu,4),nv:Math.min(nv,4)};}
      if(!best)best={al:vb-va>ub-ua?1:0,w:0,d:0,nu:1,nv:1,one:1};
      const gu=(ub-ua)/best.nu,gv=(vb-va)/best.nv;let k=0;for(let j=0;j<best.nv;j++)for(let i=0;i<best.nu;i++){const u=ua+gu*(i+.5),v=va+gv*(j+.5);Q(u,v,best.al,k);const e=best.al?1.62:.9;if(uses.length<6)use(u,v-e-.38<3.4&&v+e+.38<Dp-.35?v+e+.38:v-e-.38,'cue');k++;}
      // 큐 걸이 · 전자 점수판 · 의자: 계산대 없는 벽
      for(const sd of wallSide){const v=Math.min(Dp-1.3,Math.max(3.1,Dp*.5)),x=sd*(hw-.03);P_(()=>{box(x,sd*(hw-.09),v-.6,v+.6,Y+.5,Y+.58,cc('#3a2416'));box(x,sd*(hw-.09),v-.6,v+.6,Y+1.5,Y+1.58,cc('#3a2416'));for(let q=0;q<7;q++)box(sd*(hw-.05),sd*(hw-.075),v-.5+q*.165,v-.475+q*.165,Y+.55,Y+1.95,cc(q%3?'#d8b070':'#8a4a22'));
          box(x,sd*(hw-.07),v+.85,v+1.55,Y+1.45,Y+1.95,cc('#101214'));glow(sd*(hw-.07),sd*(hw-.075),v+.9,v+1.18,Y+1.52,Y+1.88,.3,1.8,.7);glow(sd*(hw-.07),sd*(hw-.075),v+1.24,v+1.5,Y+1.52,Y+1.88,2,.5,.3);});}
      S.spots.push([(ua+ub)/2,va-.35]);S.find={u:+(-s*(hw-.4)).toFixed(2),v:+(Dp-.4).toFixed(2)};
      break;}
    case 'salon':{   // 미용실: 옆벽 거울 앞 의자 줄 (거울을 본다) · 샴푸대 · 대기 소파
      for(const sd of wallSide)for(let v=fv0-0.4;v<fv1;v+=1.3){const u=sd*(hw-0.95);if(DOOR(u,v,0.3))continue;
        P_(()=>{box(u-0.07,u+0.07,v-0.07,v+0.07,Y,Y+0.42,cc('#b8b8bc'));box(u-0.28,u+0.28,v-0.27,v+0.27,Y+0.42,Y+0.56,cc('#1a1a1c'));box(u-sd*0.22,u-sd*0.32,v-0.27,v+0.27,Y+0.56,Y+1.22,cc('#1a1a1c'));
          box(u-0.3,u+0.3,v-0.3,v-0.26,Y+0.56,Y+0.7,cc('#1a1a1c'));box(u-0.3,u+0.3,v+0.26,v+0.3,Y+0.56,Y+0.7,cc('#1a1a1c'));
          box(sd*(hw-0.32),sd*(hw-0.02),v-0.5,v+0.5,Y+0.78,Y+0.84,cc('#f2f0ec'));for(let k=0;k<3;k++)box(sd*(hw-0.2)-0.03,sd*(hw-0.2)+0.03,v-0.32+k*0.22,v-0.26+k*0.22,Y+0.84,Y+1.02,pc());});
        solid(u-0.3,u+0.3,v-0.3,v+0.3,0.7);seat(u,v,sd*Math.PI/2);use(u-sd*0.62,v,'cut');}
      {const u=-s*(hw-1.3),v=Dp-0.9;P_(()=>{box(u-0.5,u+0.5,v-0.3,v+0.3,Y,Y+0.85,cc('#e8e4de'));box(u-0.25,u+0.25,v-0.2,v+0.15,Y+0.85,Y+0.95,cc('#2a2a2c'));box(u-0.04,u+0.04,v+0.1,v+0.18,Y+0.95,Y+1.25,cc('#c8ccd2'));});solid(u-0.5,u+0.5,v-0.3,v+0.3,1);}
      {const v=fv1+0.1;for(const u of [-0.6,0,0.6]){if(DOOR(u,v,0.2)||Math.abs(u)>hw-2)continue;P_(()=>{box(u-0.28,u+0.28,v-0.25,v+0.25,Y+0.4,Y+0.5,cc('#c87aa8'));box(u-0.28,u+0.28,v+0.2,v+0.27,Y+0.5,Y+0.9,cc('#c87aa8'));});seat(u,v,Math.PI);}}
      S.spots.push([0,fv0]);S.find={u:+(s*(hw-0.4)).toFixed(2),v:+(Dp-0.5).toFixed(2)};
      break;}
    case 'office':{   // 부동산: 상담 책상 (직원이 문을 본다) + 손님 의자 · 소파
      const dv=Math.min(fv1-0.2,Dp-1.9),nd=Math.max(1,Math.min(2,Math.floor((W-2)/2.6)));
      for(let k=0;k<nd;k++){const u=(k-(nd-1)/2)*2.6;
        P_(()=>{box(u-0.75,u+0.75,dv-0.38,dv+0.38,Y+0.72,Y+0.77,cc('#8a6a4a'));box(u-0.73,u+0.73,dv+0.3,dv+0.36,Y,Y+0.72,cc('#6a4a32'));
          box(u-0.28,u+0.28,dv+0.12,dv+0.18,Y+0.85,Y+1.2,cc('#0a0a0c'));glow(u-0.25,u+0.25,dv+0.18,dv+0.185,Y+0.88,Y+1.17,0.6,0.9,1.4);box(u-0.04,u+0.04,dv+0.14,dv+0.2,Y+0.77,Y+0.86,cc('#2a2a2e'));
          box(u-0.25,u+0.25,dv+0.65,dv+1.0,Y+0.42,Y+0.5,cc('#1a1a1c'));box(u-0.25,u+0.25,dv+0.95,dv+1.02,Y+0.5,Y+1.1,cc('#1a1a1c'));
          for(const q of [-0.35,0.35]){box(u+q-0.22,u+q+0.22,dv-0.95,dv-0.55,Y+0.42,Y+0.48,cc('#3a5a4a'));box(u+q-0.22,u+q+0.22,dv-1.0,dv-0.94,Y+0.48,Y+0.88,cc('#3a5a4a'));}});
        solid(u-0.75,u+0.75,dv-0.38,dv+0.38,0.8);seat(u-0.35,dv-0.75,0);seat(u+0.35,dv-0.75,0);if(!k)S.clerk={u,v:dv+0.82,face:-1,n:true};}
      {const v=1.3,u=s*(hw-1.4);if(!DOOR(u,v,0.6)){P_(()=>{box(u-0.8,u+0.8,v-0.3,v+0.3,Y,Y+0.42,cc('#5a4a3a'));box(u-0.8,u+0.8,v-0.32,v-0.22,Y+0.42,Y+0.85,cc('#5a4a3a'));box(u-0.4,u+0.4,v+0.6,v+1.0,Y,Y+0.38,cc('#d8d0c0'));});solid(u-0.8,u+0.8,v-0.32,v+0.3,0.6);solid(u-0.4,u+0.4,v+0.6,v+1.0,0.4);seat(u,v,0);}}
      S.spots.push([0,fv0]);S.find={u:+(-s*(hw-0.4)).toFixed(2),v:+(Dp-0.4).toFixed(2)};
      break;}
    case 'classroom':{   // 학원: 뒷벽 화이트보드 · 책상 줄 (뒷벽을 본다)
      P_(()=>{box(-Math.min(2.4,hw-0.8),Math.min(2.4,hw-0.8),Dp-0.08,Dp-0.02,Y+0.9,Y+2.1,cc('#f6f6f2'));box(-Math.min(2.5,hw-0.7),Math.min(2.5,hw-0.7),Dp-0.1,Dp-0.02,Y+0.86,Y+0.9,cc('#8a8e94'));
        for(let k=0;k<5;k++)box(-1.8+k*0.7,-1.5+k*0.7,Dp-0.085,Dp-0.08,Y+1.2+(k%3)*0.25,Y+1.24+(k%3)*0.25,cc(k%2?'#2a5ad8':'#c83a3a'));
        box(-0.45,0.45,Dp-1.6,Dp-1.1,Y,Y+1.0,cc('#8a6a4a'));});solid(-0.45,0.45,Dp-1.6,Dp-1.1,1.0);
      for(let v=fv0+0.2;v<Dp-2.6;v+=1.4)for(let u=fu0+0.4;u<=fu1-0.4;u+=1.25){if(DOOR(u,v,0.3))continue;
        P_(()=>{box(u-0.5,u+0.5,v,v+0.45,Y+0.72,Y+0.76,cc('#d8c8a8'));box(u-0.48,u+0.48,v+0.4,v+0.45,Y,Y+0.72,cc('#8a8e94'));box(u-0.2,u+0.2,v-0.45,v-0.1,Y+0.42,Y+0.47,cc('#3a5a8a'));box(u-0.2,u+0.2,v-0.5,v-0.45,Y+0.47,Y+0.85,cc('#3a5a8a'));});
        solid(u-0.5,u+0.5,v,v+0.45,0.8);seat(u,v-0.28,0);}
      S.clerk={u:0,v:Dp-0.7,face:-1,n:true};S.spots.push([0,fv0]);S.find={u:+(-s*(hw-0.4)).toFixed(2),v:+(fv0+0.2).toFixed(2)};
      break;}
    case 'pews':{   // 교회: 긴 의자 줄 · 강단 · 빛나는 십자가 (뒷벽)
      P_(()=>{box(-1.4,1.4,Dp-1.8,Dp-0.3,Y,Y+0.35,cc('#6a4a2a'));box(-0.35,0.35,Dp-1.5,Dp-1.1,Y+0.35,Y+1.45,cc('#8a6a4a'));
        glow(-0.06,0.06,Dp-0.05,Dp-0.03,Y+1.6,Y+3.0,2.6,2.0,1.2);glow(-0.45,0.45,Dp-0.05,Dp-0.03,Y+2.35,Y+2.47,2.6,2.0,1.2);
        for(const sd of [-1,1])glow(sd*(hw-0.03),sd*(hw-0.01),1.5,Dp-1.5,Y+1.2,Y+2.6,1.0+0.3*sd,0.7,1.4-0.3*sd);});
      solid(-1.4,1.4,Dp-1.8,Dp-0.3,0.4);
      for(let v=fv0+0.1;v<Dp-2.8;v+=1.1)for(const sd of [-1,1]){const a=sd*0.7,b=sd*(hw-0.6);if(Math.abs(b-a)<1)continue;const m=(a+b)/2;
        P_(()=>{box(a,b,v-0.22,v+0.22,Y+0.42,Y+0.48,cc('#7a5634'));box(a,b,v-0.28,v-0.22,Y+0.48,Y+0.95,cc('#7a5634'));for(const e of [a,b])box(e-0.04,e+0.04,v-0.25,v+0.2,Y,Y+0.48,cc('#5a3a22'));});
        solid(a,b,v-0.28,v+0.22,0.6);seat(m,v,0);seat(m+sd*0.6,v,0);}
      S.clerk={u:-s*1.9,v:Dp-1.2,face:-1,n:true};S.spots.push([0,fv0]);S.find={u:+(s*(hw-0.4)).toFixed(2),v:+(Dp-0.4).toFixed(2)};
      break;}
    case 'chairs':{   // 대기 의자 (계산대를 본다)
      const ua=fu0+0.4,ub=fu1-0.4-(L.wall==='atm'&&-s>0?0.6:0),uA=ua+(L.wall==='atm'&&-s<0?0.6:0);
      for(let v=fv0+0.3;v<fv1-0.6;v+=1.5){const n=Math.min(5,Math.floor((ub-uA)/0.62));const st0=(uA+ub)/2-n*0.31;
        for(let k=0;k<n;k++){const u=st0+k*0.62+0.31;if(DOOR(u,v,0.2))continue;P_(()=>{box(u-0.25,u+0.25,v-0.22,v+0.22,Y+0.42,Y+0.48,cc(T.key==='police'?'#2a3a5a':'#5a7aa8'));box(u-0.25,u+0.25,v-0.28,v-0.22,Y+0.48,Y+0.9,cc(T.key==='police'?'#2a3a5a':'#5a7aa8'));box(u-0.03,u+0.03,v-0.03,v+0.03,Y,Y+0.42,cc('#8a8e94'));});
          seat(u,v,0);}
        solid(st0,st0+n*0.62,v-0.28,v+0.22,0.5);}
      // 번호표 기계 · 화분
      const ku=(sideU!==null?-s:s)*(hw-1.2);P_(()=>{box(ku-0.18,ku+0.18,1.0,1.3,Y,Y+1.2,cc('#e8e4dc'));glow(ku-0.12,ku+0.12,0.995,1.0,Y+0.9,Y+1.1,1.8,0.3,0.2);});
      if(T.key==='police'){P_(()=>{const u=-s*(hw-0.6),v=Dp-0.6;box(u-0.02,u+0.02,v-0.02,v+0.02,Y,Y+2.3,cc('#c8b070'));box(u,u+0.02,v-0.02,v+0.6,Y+1.6,Y+2.25,cc('#f2f2ee'));});}
      S.spots.push([0,fv0-0.4]);S.find={u:+(-s*(hw-0.4)).toFixed(2),v:+(fv1+0.2).toFixed(2)};
      break;}
    case 'beds':{   // 진료 침대 + 커튼 (계산대 반대편 벽), 대기 의자
      const sd=-s,n=Math.max(1,Math.min(3,Math.floor((Dp-3.2)/1.5)));
      for(let k=0;k<n;k++){const v=1.6+k*1.5,a=sd*(hw-0.25),b=sd*(hw-1.15);
        P_(()=>{box(a,b,v-0.45,v+0.45,Y+0.5,Y+0.68,cc('#f6f8fa'));box(a,b,v-0.45,v+0.45,Y,Y+0.5,cc('#9aa8b4'));box(a-sd*0.05,a-sd*0.35,v-0.35,v+0.35,Y+0.68,Y+0.78,cc('#ffffff'));
          box(b-sd*0.05,b-sd*0.35,v+0.7,v+0.73,Y+0.1,Y+2.2,cc('#9fd0e8'));box(sd*(hw-0.02),b-sd*0.35,v+0.72,v+0.74,Y+2.2,Y+2.24,cc('#c8ccd2'));});
        solid(a,b,v-0.45,v+0.45,0.75);use(b-sd*0.45,v,'heal');}
      {const cu0=-hw+1.2,cu1=hw-1.6;for(let v=fv0+0.4;v<fv1-0.4;v+=1.6){const m=(cu0+cu1)/2-sd*0.6;for(let k=-2;k<=1;k++){const u=m+k*0.62+0.31;if(DOOR(u,v,0.2))continue;P_(()=>{box(u-0.25,u+0.25,v-0.22,v+0.22,Y+0.42,Y+0.48,cc('#6a9ac8'));box(u-0.25,u+0.25,v-0.28,v-0.22,Y+0.48,Y+0.9,cc('#6a9ac8'));box(u-0.03,u+0.03,v-0.03,v+0.03,Y,Y+0.42,cc('#8a8e94'));});seat(u,v,0);}
        solid(m-1.24+0.31-0.25,m+0.62+0.31+0.25,v-0.28,v+0.22,0.5);}}
      const ua=-sd*(hw-0.8);for(let v=fv0;v<fv1;v+=1.2){P_(()=>{box(ua-0.22,ua+0.22,v-0.25,v+0.25,Y+0.42,Y+0.48,cc('#6a9ac8'));box(ua-sd*0.2,ua-sd*0.25,v-0.25,v+0.25,Y+0.48,Y+0.9,cc('#6a9ac8'));});seat(ua,v,sd*Math.PI/2);}
      S.spots.push([0,fv0]);S.find={u:+(sd*(hw-0.4)).toFixed(2),v:+(0.9).toFixed(2)};
      break;}
    case 'mats':{   // 찜질방: 바닥 매트 · 황토방(뒤) · 목침
      const ua=fu0,ub=(sideU!==null&&s>0)?sideU-0.3:fu1,uA=(sideU!==null&&s<0)?sideU+0.3:ua,v0=Dp-2.4;
      P_(()=>{const m=(uA+ub)/2,w=Math.min(3.2,ub-uA);box(m-w/2,m+w/2,v0,Dp-0.02,Y,Hc-0.4,cc('#a8642a'));box(m-0.5,m+0.5,v0-0.02,v0,Y,Y+2.0,cc('#3a2010'));glow(m-0.45,m+0.45,v0-0.025,v0-0.02,Y+0.1,Y+1.95,2.6,1.2,0.4);
        glow(m-w/2,m+w/2,v0-0.01,v0,Y+2.2,Y+2.4,2.4,1.4,0.6);});
      {const m=(uA+ub)/2,w=Math.min(3.2,ub-uA);solid(m-w/2,m+w/2,v0,Dp,3);use(m,v0-0.5,'sauna');}
      let k=0;for(let v=fv0;v<v0-0.9;v+=1.3)for(let u=uA+0.5;u<ub-0.5;u+=1.2){if(DOOR(u,v))continue;const c=(k++%2)?cc('#d86a2a'):cc('#e8b04a');
        P_(()=>{box(u-0.45,u+0.45,v-0.5,v+0.5,Y,Y+0.04,c);box(u-0.15,u+0.15,v+0.3,v+0.45,Y+0.04,Y+0.14,cc('#8a5a2a'));});if(k<=3)use(u,v,'mat');}
      S.spots.push([(uA+ub)/2,fv0]);S.find={u:+(uA+0.2).toFixed(2),v:+(v0-0.3).toFixed(2)};
      break;}
    case 'garage':{   // 정비소: 리프트 위 차 · 타이어 더미 · 작업대
      const ua=fu0,ub=(sideU!==null&&s>0)?sideU-0.3:fu1,uA=(sideU!==null&&s<0)?sideU+0.3:ua,m=(uA+ub)/2,v0=Math.max(fv0+0.3,Dp-5.2),v1=Math.min(Dp-0.6,v0+4.2);
      P_(()=>{for(const a of [-1,1]){box(m+a*1.1-0.12,m+a*1.1+0.12,v0+0.4,v0+0.7,Y,Y+1.4,cc('#ffd400'));box(m+a*1.1-0.12,m+a*1.1+0.12,v1-0.7,v1-0.4,Y,Y+1.4,cc('#ffd400'));}
        box(m-0.95,m+0.95,v0+0.1,v1-0.1,Y+1.15,Y+1.5,cc('#2a5ab8'));box(m-0.8,m+0.8,v0+1.0,v1-1.2,Y+1.5,Y+2.0,cc('#2a5ab8'));glow(m-0.78,m+0.78,v0+0.98,v0+1.0,Y+1.55,Y+1.95,0.5,0.7,0.9);
        for(const [a,b] of [[-0.85,v0+0.7],[0.85,v0+0.7],[-0.85,v1-0.8],[0.85,v1-0.8]]){const p=P(m+a,b);M.geom(new THREE.CylinderGeometry(0.33,0.33,0.24,12),M4(p[0],Y+1.1,p[1],0,0,Math.PI/2),(ly,vv)=>new THREE.Color(0.08,0.08,0.09));}
        const tu=uA+0.5;for(let k=0;k<4;k++){const p=P(tu,fv0+0.3+((k/2)|0)*0.75);M.geom(new THREE.CylinderGeometry(0.32,0.32,0.22,12),M4(p[0],Y+0.11+(k%2)*0.23,p[1]),(ly,vv)=>new THREE.Color(0.07,0.07,0.08));}});
      solid(m-1.0,m+1.0,v0,v1,1.6);solid(uA+0.15,uA+0.85,fv0,fv0+1.1,0.5);use(m,v0-0.5,'repair');S.spots.push([m,v0-0.6]);S.find={u:+(m+1.4).toFixed(2),v:+(v1-0.3).toFixed(2)};
      break;}
    case 'gates':{   // 지하철 대합실: 개찰구 줄 (막혀 있고, 개찰구에서 타기) · 승차권 발매기 · 내려가는 계단
      const gv=Math.min(Dp*0.55,Dp-2.2),ua=-hw+0.05,ub=(sideU!==null&&s>0)?sideU+0.4:hw-0.05,uA=(sideU!==null&&s<0)?sideU-0.4:ua;
      P_(()=>{for(let u=uA+0.4;u<ub-0.3;u+=0.9){box(u-0.12,u+0.12,gv-0.45,gv+0.45,Y,Y+1.0,cc('#c8ccd2'),{top:cc('#3a3e46')});glow(u-0.08,u+0.08,gv-0.47,gv-0.45,Y+0.85,Y+0.95,0.2,1.8,0.6);box(u+0.12,u+0.78,gv-0.02,gv+0.02,Y+0.6,Y+0.85,cc('#e8e4dc'));}
        box(uA,ub,gv+0.5,gv+0.55,Y,Y+1.1,cc('#9aa0a8'));
        // 내려가는 계단 (뒤쪽): 바닥보다 어두운 단 · 노란 줄
        const m=(uA+ub)/2;for(let k=0;k<6;k++){const v=gv+1.2+k*0.28;if(v>Dp-0.3)break;box(m-1.2,m+1.2,v,v+0.28,Y-0.02-k*0.0,Y+0.004,cc(k%2?'#5a5e64':'#4a4e54'));box(m-1.2,m+1.2,v,v+0.04,Y+0.004,Y+0.008,cc('#ffd400'));}
        box(m-1.3,m-1.2,gv+1.1,Dp-0.1,Y,Y+1.0,cc('#c8ccd2'));box(m+1.2,m+1.3,gv+1.1,Dp-0.1,Y,Y+1.0,cc('#c8ccd2'));
        box(-hw+0.4,hw-0.4,Dp-0.04,Dp-0.01,Y+2.1,Y+2.6,cc('#1a1a1c'));glow(-hw+0.6,hw-0.6,Dp-0.045,Dp-0.04,Y+2.2,Y+2.5,0.2,1.4,0.6);});
      solid(uA,ub,gv-0.45,gv+0.55,1.1);for(let u=uA+0.85;u<ub-0.5&&uses.length<3;u+=1.8)use(u,gv-0.95,'gate');
      {const ku=-s*(hw-0.4),kv=Math.max(1.2,gv-1.6);P_(()=>{box(ku-s*0.35,ku+s*0.3,kv-0.4,kv+0.4,Y,Y+1.7,cc('#00a84d'));glow(ku-s*0.355,ku-s*0.35,kv-0.3,kv+0.3,Y+1.0,Y+1.5,0.6,1.6,1.9);});solid(ku-s*0.35,ku+s*0.3,kv-0.4,kv+0.4,1.8);use(ku-s*0.85,kv,'ticket');}
      S.spots.push([0,gv-1.6],[0.8,gv-1.2]);S.find={u:+(-s*(hw-0.4)).toFixed(2),v:+(0.9).toFixed(2)};
      break;}
  }
  if(!S.find)S.find={u:+(-s*(hw-0.5)).toFixed(2),v:+(Dp-0.6).toFixed(2)};
  // 숨은 물건 종류 (결정적: 자리 해시)
  {const h=Math.abs(Math.sin(S.fx*12.9898+S.fz*78.233)*43758.5453)%1,h2=Math.abs(Math.sin(S.fx*3.17+S.fz*9.91)*12345.678)%1;
    const common=['lotto','keyring','old_stamp','lost_wallet','old_photo','lost_wallet','tissue','choco'],rare=['rare_coin','figure','vinyl','treasure_map','fossil','rare_coin','figure','gold_bar'];
    S.find.id=h2<0.3?rare[Math.floor(h*rare.length)]:common[Math.floor(h*common.length)];
    if(S._cnt&&h2>0.5){const u0=s>0?S._cnt[0]:S._cnt[1];S.find.u=+(u0+s*0.3).toFixed(2);S.find.v=+(Dp-0.72).toFixed(2);S.find.staff=1;}}
  spots(1);
}
var INT_REAL_TK;
function intRealList(){if(INT_REAL_TK)return INT_REAL_TK;const m=new Map();for(const r of INT_REAL){let L=m.get(r[0]);if(!L)m.set(r[0],L=[]);L.push(r);}return INT_REAL_TK=m;}
function intRealShops(Cq){if(typeof SGN_OFF!=='undefined'&&SGN_OFF)return;if(!CUR||CUR.lod||typeof sgnGenShop!=='function')return;const L=intRealList().get(Cq.ci*1000+Cq.cj);if(!L)return;
  for(const r of L){if(schAt(r[2]-r[4]*2,r[3]-r[5]*2))continue;INT_RS=r;try{sgnGenShop(r.slice(0,14));}finally{INT_RS=null;}}}
var INT_HOLES;
function intHole(Cq,bk,i,a,b){if(!INT_HOLES){INT_HOLES=new Set();for(const r of INT_REAL)INT_HOLES.add(r[0]+':'+r[14]+':'+r[15]+':'+r[16]);}
  return INT_HOLES.has((Cq.ci*1000+Cq.cj)+':'+bk+':'+i+':'+Math.round(a*10));}
var INT_GAPS;
function intGapList(){if(INT_GAPS)return INT_GAPS;INT_GAPS=new Map();for(const r of INT_REAL)if(r[17]){const k=r[0]+':'+r[14]+':'+r[15];let L=INT_GAPS.get(k);if(!L)INT_GAPS.set(k,L=[]);L.push([r[16]/10,r[16]/10+r[6]]);}
  for(const L of INT_GAPS.values())L.sort((a,b)=>a[0]-b[0]);return INT_GAPS;}
function intWallSegs(Cq,bk,i){return intGapList().has((Cq.ci*1000+Cq.cj)+':'+bk+':'+i)?[]:null;}
function intGapCut(Cq,bk,i,a,b,gap){const L=intGapList().get((Cq.ci*1000+Cq.cj)+':'+bk+':'+i);if(!L){gap(a,b);return;}
  let s=a;for(const [ha,hb] of L){if(hb<=s||ha>=b)continue;gap(s,Math.max(s,ha));s=Math.max(s,hb);}gap(s,b);}
var INT_REAL=[[30041,"subway",1304.08,3703.56,-0.08548,0.99634,7.5,10.4,24.4,1.55,"사당역 2·4호선","사당역 2·4호선","subway-사당역","",7,2,1],[30036,"subway",1378.73,2582.5,0.99818,0.06024,7.5,12.0,14.6,1.55,"이수역 4·7호선","이수역 4·7호선","subway-이수역 · 총신대입구역","",22,1,1],[8037,"subway",-3205.46,2767.82,-0.09414,-0.99556,7.5,12.0,50.8,1.55,"신림역 2·신림선","신림역 2·신림선","subway-신림역","",0,6,173],[13037,"subway",-2178.74,2937.75,-0.39119,0.92031,7.5,11.2,17.8,1.1,"봉천역 2호선","봉천역 2호선","subway-봉천역","",58,1,1],[18038,"subway",-1137.1,3145.02,0.0921,-0.99575,7.5,12.0,47.6,-0.53,"서울대입구역 2호선","서울대입구역 2호선","subway-서울대입구역","",5,5,68],[22040,"subway",-276.99,3579.15,0.45293,-0.89154,7.5,12.0,34.4,0.05,"낙성대역 2호선","낙성대역 2호선","subway-낙성대역","",30,2,80],[36038,"subway",2747.42,3124.69,-0.37766,-0.92594,7.5,11.2,14.6,-1.08,"방배역 2호선","방배역 2호선","subway-방배역","",48,3,28],[41033,"subway",3732.75,1952.59,0.92809,-0.37236,7.4,12.0,60.2,1.5,"서초역 2호선","서초역 2호선","subway-서초역","",0,1,152],[44032,"subway",4279.42,1745.49,0.34996,0.93676,7.5,9.6,50.8,0.01,"교대역 2·3호선","교대역 2·3호선","subway-교대역","",14,0,34],[44036,"subway",4352.16,2642.38,-0.66325,-0.7484,7.5,10.4,45.2,0.04,"남부터미널역 3호선","남부터미널역 3호선","subway-남부터미널역","",13,1,40],[35035,"subway",2413.58,2367.28,-0.89098,0.45404,7.5,12.0,17.8,1.55,"내방역 7호선","내방역 7호선","subway-내방역","",27,1,1],[26036,"subway",521.84,2726.88,-0.80878,-0.58812,7.5,11.2,12.6,-0.03,"남성역 7호선","남성역 7호선","subway-남성역","",44,2,21],[18030,"subway",-1126.91,1463.89,-0.83505,0.55018,7.5,8.8,21.1,0.04,"숭실대입구역 7호선","숭실대입구역 7호선","subway-숭실대입구역","",35,1,15],[8028,"subway",-3251.11,1019.69,-0.0,1.0,7.5,11.2,17.8,-1.55,"신대방삼거리역 7호선","신대방삼거리역 7호선","subway-신대방삼거리역","",60,2,46],[9039,"subway",-3015.24,3350.25,-0.74026,-0.67232,7.5,10.4,14.6,-0.03,"서원역 신림선","서원역 신림선","subway-서원역","",50,3,32],[10043,"subway",-2855.28,4163.87,-0.49738,0.86753,7.5,10.4,17.8,-0.02,"서울대벤처타운역 신림선","서울대벤처타운역 신림선","subway-서울대벤처타운역","",49,2,34],[11031,"laundry",-2601.44,1557.58,-0.61601,-0.78774,7.5,10.4,12.6,-1.02,"백양드라이크리닝","백양드라이크리닝","place-3457","",107,3,70],[30036,"cinema",1319.44,2692.25,0.002,-1.0,9.41,11.2,21.1,2.51,"아트나인","아트나인","place-236","",36,1,3,1],[8029,"fashion",-3169.16,1104.99,0.24284,0.97007,7.5,9.6,14.6,0.46,"베스트 아울렛 D.C","베스트 아울렛 D.C 마트","place-3228","",90,1,60],[8037,"books",-3209.94,2945.52,-0.99771,0.06759,11.0,12.0,66.2,0.21,"알라딘중고서점 신림점","알라딘중고서점 신림점","place-253","",12,4,315,1],[45031,"motel",4632.22,1628.56,0.36831,0.9297,7.5,12.0,50.8,0.07,"Provista","Provista Hotel","place-379","",18,1,78],[42035,"optical",3832.37,2362.09,-0.92476,0.38054,7.5,11.2,14.6,1.55,"Optical W","Optical W","place-554","",57,1,1],[41032,"phone",3638.97,1855.77,-0.93024,0.36695,11.0,12.0,17.8,0.45,"Sk엔크린 대신석유 서원주유소","Sk엔크린 대신석유 서원주유소","place-858","",42,1,3,1],[40039,"flower",3488.7,3206.15,0.4015,0.91586,7.82,12.0,17.8,1.71,"리무플라워","리무플라워","place-481","",8,2,3,1],[42037,"music",4018.26,2932.76,0.93472,-0.35538,7.5,12.0,34.4,1.36,"코스모스악기","코스모스악기","place-120","",11,1,82],[45031,"elec",4523.32,1589.7,0.93301,-0.35986,7.79,12.0,40.9,-1.7,"Baskin-Robbins","Baskin-Robbins","place-3","",8,1,3,1],[32032,"sports",1797.91,1785.09,-0.99309,0.11733,7.0,12.0,42.2,1.3,"케이골프클럽","케이골프클럽","place-649","",12,0,250,1],[42032,"realty",3942.55,1865.18,-0.3218,-0.94681,7.5,12.0,50.8,0.34,"서초동 지방공기업평가원","서초동 지방공기업평가원","place-2168","",8,4,158],[30039,"bank",1337.63,3295.84,0.99976,0.02195,9.3,12.0,34.4,2.45,"KB국민은행","KB국민은행","place-836","",3,1,3,1],[44036,"pharm",4304.79,2714.87,0.22003,0.97549,7.5,12.0,44.2,0.43,"올리브영","올리브영 남부터미널점","place-93","",17,2,54],[44032,"dental",4226.18,1800.92,0.12699,0.9919,11.0,9.6,47.6,3.3,"아나플치과의원","아나플치과의원","place-220","",16,2,3,1],[45031,"hyper",4459.62,1615.02,-0.92632,0.37673,7.79,12.0,40.9,-1.69,"다이소 교대역점","다이소 교대역점","place-634","",1,0,3,1],[44030,"gym",4226.76,1479.76,-0.92424,0.38181,9.8,12.0,54.2,2.7,"F45 Training Gyodae","F45 Training Gyodae","place-0","",15,2,3,1],[30035,"hair",1437.82,2530.24,-0.01955,0.99981,7.5,12.0,72.2,-1.55,"준오헤어 이수역점","준오헤어 이수역점","place-463","",20,0,53],[9036,"clinic",-2968.14,2729.2,-0.10019,-0.99497,11.0,12.0,37.6,-3.3,"에이치플러스 양지병원 비만클리닉","에이치플러스 양지병원 비만클리닉","place-13","",17,7,198,1],[17039,"laundry",-1374.69,3270.88,0.99083,0.13509,7.5,12.0,30.2,-0.68,"한울세탁","한울세탁","place-3655","",22,1,167],[8037,"cinema",-3219.87,2793.46,-0.9955,0.0948,11.0,12.0,50.8,-0.0,"롯데시네마 신림","롯데시네마 신림","place-239","",0,9,30,1],[18038,"fashion",-1196.72,3175.52,-0.9916,-0.12934,10.53,11.2,14.6,-3.07,"ABC Mart","ABC Mart","place-3686","",14,3,3,1],[30036,"books",1360.96,2635.61,0.99818,0.06031,10.84,10.4,21.1,-1.7,"알라딘 중고서점 이수역점","알라딘 중고서점 이수역점","place-599","",9,4,3,1],[43036,"motel",4173.62,2564.88,-0.93531,0.35382,7.5,12.0,34.4,0.28,"Nineth Hotel","Nineth Hotel","place-1898","",31,2,41],[21040,"optical",-413.54,3460.21,-0.41674,0.90902,7.5,12.0,31.0,0.41,"안경나라 관악낙성대점","안경나라 관악낙성대점","place-1067","",53,0,235],[39038,"phone",3287.15,2981.91,-0.23963,-0.97086,11.0,11.2,17.8,-0.0,"kt ds University","kt ds University","place-1259","",20,1,17,1],[35032,"flower",2342.54,1732.76,0.1713,0.98522,7.5,12.0,15.6,0.45,"Flower Child","Flower Child 플라워차일드","place-1170","",10,0,2],[29041,"music",1149.09,3611.01,0.02509,-0.99969,9.76,11.2,14.6,-2.68,"위드피아노 사당점","위드피아노 사당점","place-310","",44,0,3,1],[37029,"elec",2944.7,1277.89,0.99995,0.01015,7.5,12.0,12.6,0.04,"Eatalglia","Eatalglia","place-24","",20,1,28],[16038,"sports",-1606.26,3121.11,0.13147,-0.99132,11.0,12.0,11.2,3.3,"아이골프존 봉천점","아이골프존 봉천점","place-1205","",2,3,3,1],[42033,"realty",3847.61,1914.49,0.93429,-0.35651,7.5,12.0,60.8,1.55,"오퓨런스빌딩","오퓨런스빌딩","place-2579","",2,0,211],[15038,"bank",-1668.98,3050.18,0.12084,-0.99267,7.5,12.0,11.2,0.55,"신한은행","신한은행 관악지점","place-1134","",2,2,101],[18039,"pharm",-1092.18,3190.66,0.88562,0.46441,7.4,11.2,47.6,-1.5,"올리브영","올리브영","place-762","",66,2,79,1],[44032,"dental",4256.05,1754.28,0.99116,-0.13267,11.0,9.6,47.6,-3.3,"이엔이치과병원","이엔이치과병원","place-907","",15,3,277,1],[10043,"hyper",-2873.74,4195.58,-0.90678,-0.4216,10.88,10.4,17.8,1.62,"다이소 신림점","다이소 신림점","place-968","",56,2,3,1],[34032,"gym",2155.34,1844.91,-0.8892,0.45753,11.0,11.2,21.1,3.3,"자마이카휘트니스  서래마을 방배동헬스 필라테스","자마이카휘트니스  서래마을 방배동헬스 필라테스","place-145","",48,2,3,1],[9036,"hair",-3028.89,2758.37,-0.99985,0.01716,11.0,12.0,44.2,-0.0,"크리스챤쇼보뷰티미용학원","크리스챤쇼보뷰티미용학원","place-567","",15,6,153,1],[19039,"clinic",-910.5,3257.07,0.4475,-0.89428,11.0,12.0,21.1,3.3,"사랑의병원","사랑의병원","place-94","",104,2,3,1],[20040,"cinema",-735.48,3418.78,0.43432,-0.90076,7.18,12.0,24.4,1.39,"극장작당모의","극장작당모의","place-3919","",45,6,3,1],[8036,"fashion",-3164.39,2610.69,0.25175,0.96779,11.0,12.0,54.2,-0.43,"에스에스패션","에스에스패션","place-10197","",2,2,63,1],[39039,"books",3324.56,3272.78,-0.8809,0.4733,11.0,11.2,62.2,-3.3,"상문고등학교","상문고등학교","place-610","",8,2,693,1],[8036,"motel",-3189.32,2675.3,-0.13206,-0.99124,9.3,12.0,50.8,2.45,"르네상스호텔","르네상스호텔","place-2117","",6,1,3,1],[22041,"optical",-183.22,3620.55,0.45337,-0.89132,7.5,12.0,31.0,0.41,"스타안경원","스타안경원","place-1311","",145,2,81],[8036,"phone",-3217.44,2679.05,-0.13206,-0.99124,11.0,12.0,50.8,-0.0,"아이픽스진 신림역 아이폰수리센터","아이픽스진 신림역 아이폰수리센터","place-2252","",6,1,278,1],[44033,"flower",4243.72,1983.11,-0.99099,0.13397,10.86,12.0,48.2,3.23,"메디플라워","메디플라워","place-1417","",9,7,131,1],[42037,"music",3922.44,2911.88,0.33363,0.9427,7.5,9.6,12.6,-0.41,"음악플러스","음악플러스","place-1151","",31,1,27],[45036,"elec",4519.82,2730.93,-0.93269,0.36069,7.5,12.0,80.6,1.55,"국제전자센터","국제전자센터","place-436","",18,2,101],[12036,"sports",-2497.66,2574.71,-0.99683,-0.07952,11.0,12.0,34.4,-0.0,"봉일골프랜드","봉일골프랜드","place-1514","",148,7,155,1],[31039,"realty",1517.51,3314.6,-0.07274,0.99735,9.85,12.0,21.8,-2.72,"부동산가이드","부동산가이드","place-2591","",35,0,113,1],[42035,"bank",3869.36,2381.16,0.92483,-0.38037,7.5,12.0,9.5,0.12,"Standard","Standard Chartered","place-1373","",60,3,29],[26037,"pharm",583.34,2824.34,-0.16516,0.98627,10.06,9.6,14.6,-0.98,"올리브영","올리브영","place-772","",40,2,3,1],[36037,"dental",2652.66,2879.29,0.8878,-0.46023,11.0,12.0,17.8,1.8,"서울참조은치과","서울참조은치과","place-1093","",88,0,3,1],[27037,"hyper",771.79,2931.1,-0.00554,0.99998,7.5,12.0,21.8,-0.47,"사당시장","사당시장","place-987","",8,3,92],[42028,"gym",3998.82,1047.96,0.96679,-0.25558,11.0,12.0,40.9,-3.3,"어메이징휘트니스","어메이징휘트니스","place-425","",9,0,4,1],[13038,"hair",-2163.32,2984.21,0.97419,0.22574,10.36,9.6,34.4,2.98,"제오헤어 봉천점","제오헤어 봉천점","place-597","",32,3,285,1],[17038,"clinic",-1300.18,3126.33,0.99131,0.13155,11.0,12.0,34.4,3.3,"연세건우병원","연세건우병원","place-224","",19,0,3,1],[30035,"books",1434.33,2371.37,-0.99901,-0.04447,11.0,11.2,14.6,3.3,"한길서점","한길서점","place-1788","",27,0,3,1],[43035,"motel",4224.68,2486.48,0.99265,-0.12099,11.0,9.6,40.9,3.3,"Centro Hotel","Centro Hotel","place-2197","",14,0,3,1],[8029,"optical",-3268.6,1130.69,0.02469,-0.9997,11.0,12.0,17.8,3.3,"으뜸플러스안경 신대방삼거리점","으뜸플러스안경 신대방삼거리점","place-1828","",31,3,3,1],[15038,"phone",-1705.69,3045.7,0.12056,-0.99271,11.0,12.0,11.2,3.3,"KT관악지점","KT관악지점","place-2839","",6,2,3,1],[30041,"flower",1367.14,3658.29,-0.99177,-0.12803,11.0,12.0,14.6,3.3,"플로드플라워 사당역점","플로드플라워 사당역점","place-1557","",23,2,3,1],[42038,"music",3953.78,3042.63,0.33878,0.94087,7.5,11.2,12.6,0.25,"우드악기","우드악기","place-1223","",44,1,1],[36038,"elec",2571.71,3147.79,0.93372,-0.358,11.0,12.0,17.8,-1.87,"방배동 빅애플","방배동 빅애플","place-565","",113,0,3,1],[36029,"sports",2761.11,1108.18,0.91889,-0.3945,11.0,12.0,93.8,3.3,"도도필라테스&골프","도도필라테스&골프","place-1903","",53,0,3,1],[41031,"realty",3767.17,1687.7,-0.93153,0.36367,7.5,12.0,21.8,-0.08,"변호사교육문화관","변호사교육문화관","place-2652","",1,1,89],[38040,"bank",3028.1,3582.59,-0.88922,0.45748,9.5,9.6,14.6,-2.55,"하나은행 방배 남지점","하나은행 방배 남지점","place-1839","",36,0,3,1],[30035,"pharm",1437.13,2493.94,-0.99958,-0.02906,11.0,12.0,34.4,3.3,"올리브영","올리브영","place-785","",21,1,79,1],[11044,"dental",-2526.38,4274.96,-1.0,-0.00265,6.95,10.4,14.6,-1.28,"연세화인치과","연세화인치과","place-1269","",77,1,3,1],[29041,"hyper",1121.06,3621.04,-0.03682,0.99932,10.81,8.8,14.6,-3.2,"롯데마이슈퍼 남현점","롯데마이슈퍼 남현점","place-1066","",42,2,3,1],[21040,"gym",-472.8,3432.54,-0.44477,0.89564,11.0,12.0,31.0,3.3,"파워존 낙성대점","파워존 낙성대점","place-464","",52,2,3,1],[36037,"hair",2655.36,2859.12,-0.88184,0.47155,7.5,12.0,37.6,-1.55,"박승철헤어스투디오","박승철헤어스투디오","place-888","",43,3,59],[45037,"clinic",4567.17,2971.99,-0.89458,0.44692,11.0,12.0,100.4,3.3,"기쁨병원","기쁨병원","place-271","",3,0,227,1],[20040,"books",-795.34,3389.41,0.44492,-0.89557,9.87,8.8,17.8,2.74,"밝은책방","밝은책방","place-3900","",59,1,3,1],[43036,"motel",4207.94,2560.27,0.39149,0.92018,7.6,12.0,40.9,1.6,"HOTEL SOHSUL","HOTEL SOHSUL","place-5507","",32,0,76],[43032,"optical",4173.05,1836.86,0.09511,0.99547,7.5,12.0,47.6,0.54,"케이이안경원 서초점","케이이안경원 서초점","place-1953","",22,1,84],[39038,"phone",3258.73,2988.79,-0.2389,-0.97104,11.0,12.0,14.6,3.3,"KT 서초지사 앞","KT 서초지사 앞","place-2975","",22,0,3,1],[18040,"flower",-1217.42,3503.6,-0.98858,0.15069,7.5,10.4,14.6,-1.55,"메밀꽃밭언덕너머","메밀꽃밭언덕너머","place-1882","",119,1,44],[42037,"music",4004.9,2914.6,0.95486,-0.29707,7.5,11.2,24.4,0.36,"세계악기","세계악기","place-3044","",14,1,90],[13037,"elec",-2203.63,2927.1,-0.39152,0.92017,10.48,10.4,14.6,-3.04,"삼성전자서비스 관악센터","삼성전자서비스 관악센터","place-664","",66,3,3,1],[14035,"sports",-1997.64,2510.39,-0.35969,-0.93307,6.93,12.0,17.8,1.27,"필드앤스크린골프","필드앤스크린골프","place-1917","",12,3,3,1],[31036,"realty",1585.6,2595.4,0.12396,0.99229,7.5,12.0,66.2,-0.38,"강남kr 공인중개사","강남kr 공인중개사","place-4449","",14,1,82],[44031,"bank",4375.71,1714.08,-0.93243,0.36136,7.5,12.0,34.4,1.55,"신한은행","신한은행Atm 서초중앙","place-1941","",29,1,90],[44031,"pharm",4393.27,1693.68,-0.35845,-0.93355,7.2,12.0,34.4,-1.4,"올리브영","올리브영","place-820","",29,2,3,1],[17029,"dental",-1230.04,1290.82,0.55314,0.83309,11.0,12.0,17.8,-0.15,"리더스진치과의원","리더스진치과의원","place-1529","",90,1,5,1],[34037,"hyper",2279.03,2934.06,-0.45142,-0.89231,7.5,12.0,9.5,-1.55,"코끼리마트","코끼리마트","place-1069","",26,2,47],[14038,"gym",-1896.68,3026.42,-0.9887,-0.14991,10.94,11.2,14.6,-3.27,"F45 Training Sadang","F45 Training Sadang","place-653","",78,2,3,1],[36038,"hair",2723.21,2982.31,-0.83345,0.55259,11.0,11.2,17.8,-1.25,"살롱에이방배역점","살롱에이방배역점","place-914","",16,3,7,1],[32041,"clinic",1783.36,3598.21,-0.937,-0.34934,10.48,11.2,14.6,-3.04,"연세사랑병원","연세사랑병원","place-301","",26,2,3,1],[44031,"books",4255.41,1522.78,0.23072,0.97302,11.0,9.6,40.9,-3.3,"알파문구","알파문구","place-5731","",1,1,37,1],[18039,"motel",-1156.41,3250.42,-0.99265,-0.121,10.0,11.2,60.2,-2.8,"Vhotel","Vhotel","place-6322","",54,3,3,1],[30039,"optical",1403.05,3247.66,0.99878,0.04939,7.5,12.0,14.6,-0.23,"예가안경","예가안경","place-4235","",52,1,15],[11036,"phone",-2624.65,2695.12,-0.49377,0.86959,10.76,11.2,21.1,2.86,"KT&G 관악지사","KT&G 관악지사","place-3470","",122,3,3,1],[44030,"flower",4242.54,1399.13,-0.98943,0.14499,7.5,12.0,40.9,1.55,"감자꽃","감자꽃","place-2370","",12,6,1],[42028,"music",3994.81,986.6,0.98526,-0.17106,11.0,12.0,40.9,-0.0,"작은별 음악학원","작은별 음악학원","place-5666","",15,0,80,1],[34034,"elec",2288.68,2180.99,0.88988,-0.4562,7.2,12.0,31.0,-1.4,"디지털대성","디지털대성","place-864","",1,3,97,1],[25032,"sports",342.85,1911.87,-0.65222,-0.75803,7.5,9.6,12.6,-1.55,"준스포츠","준스포츠","place-2309","",8,4,73],[34032,"realty",2285.6,1726.55,0.89993,-0.43604,7.5,12.0,47.6,-1.55,"리더스 공인중개사","리더스 공인중개사 사무소","place-4928","",0,1,135],[15037,"bank",-1729.71,2908.5,-0.13067,0.99143,11.0,12.0,17.8,3.3,"관악신협 본점","관악신협 본점","place-2319","",123,1,3,1],[41032,"pharm",3685.93,1913.69,0.36667,0.93035,10.36,12.0,14.6,2.98,"위드팜서초역약국","위드팜서초역약국","place-1121","",48,2,3,1],[43032,"dental",4147.2,1851.76,-0.12613,-0.99201,10.58,12.0,34.4,3.09,"로이어즈타워","로이어즈타워","place-1738","",26,2,3,1],[36037,"hyper",2632.92,2816.74,-0.88336,0.4687,7.5,12.0,21.1,-0.2,"노브랜드","노브랜드 서초방배점","place-1141","",52,3,59],[18030,"gym",-1158.22,1319.24,0.82459,0.56572,7.32,12.0,17.8,-1.46,"다짐필라테스 숭실대역점","다짐필라테스 숭실대역점","place-890","",69,3,3,1],[28041,"hair",903.77,3643.34,-0.06816,-0.99767,11.0,12.0,21.1,-0.17,"살롱드키코","살롱드키코","place-1253","",89,3,16,1],[33031,"clinic",2087.26,1691.87,0.44929,0.89338,10.93,12.0,17.8,3.26,"아이투비 산부인과 I To B","아이투비 산부인과 I To B","place-339","",41,0,3,1],[45029,"books",4539.34,1092.1,-0.78991,-0.61322,10.99,12.0,54.2,3.29,"래미안문구팬시","래미안문구팬시","place-6000","",13,2,272,1],[29041,"motel",1271.03,3711.43,0.03901,-0.99924,8.0,11.2,25.0,1.8,"M Motel","M Motel","place-7496","",21,3,3,1],[38028,"optical",2982.91,1042.17,-0.99944,0.03342,11.0,12.0,21.1,3.29,"프렌즈스크린 반포","프렌즈스크린 반포","place-5179","",2,5,3,1],[42032,"phone",3904.91,1781.28,-0.33269,-0.94304,7.43,12.0,47.6,-1.52,"SK BROADBAND IDC","SK BROADBAND IDC","place-5307","",21,5,79,1],[11036,"flower",-2555.12,2732.93,-0.4978,0.86729,9.77,9.6,21.1,2.68,"뒤뜰플라워","뒤뜰플라워","place-6103","",107,3,3,1],[42038,"music",3911.48,3102.44,-0.95187,0.30651,7.5,9.6,15.6,0.4,"파가니니악기","파가니니악기","place-6693","",24,3,27],[45032,"elec",4445.67,1720.57,-0.3854,-0.92275,11.0,9.6,40.9,3.3,"한국전자인증","한국전자인증","place-1729","",31,2,3,1],[45037,"sports",4486.89,2811.14,-0.91604,0.40109,11.0,12.0,70.6,-3.3,"사단법인 아시아골프연맹","사단법인 아시아골프연맹","place-2401","",8,2,32,1],[14037,"realty",-2007.08,2830.03,0.98923,0.14636,7.5,12.0,71.4,-0.22,"등대공인중개사사무소","등대공인중개사사무소","place-6065","",68,1,51],[9028,"bank",-3000.92,946.29,-0.6018,-0.79865,7.5,12.0,34.4,0.48,"NH농협","NH농협은행","place-3238","",50,9,50],[21040,"pharm",-481.96,3469.39,0.43298,-0.9014,11.0,12.0,31.0,3.3,"올리브영","올리브영","place-1551","",50,5,3,1],[37038,"dental",2776.3,3154.87,0.37774,0.92591,10.78,10.4,21.1,3.19,"양지바른치과의원","양지바른치과의원","place-1758","",66,1,3,1],[26038,"hyper",589.4,3017.79,0.42798,-0.90379,7.5,11.2,9.5,-1.32,"NH농협","남서울농협 하나로마트 남성점","place-1322","",124,0,41],[45038,"gym",4530.27,2966.12,0.88502,-0.46555,11.0,12.0,74.0,3.3,"슈퍼빌 스포츠클럽","슈퍼빌 스포츠클럽","place-894","",1,5,3,1],[17039,"hair",-1316.94,3276.88,0.99442,0.10553,11.0,12.0,37.6,3.3,"서울대입구 라비살롱","서울대입구 라비살롱","place-1380","",18,3,3,1],[30041,"clinic",1466.44,3615.22,0.97852,0.20614,11.0,11.2,17.8,3.3,"에센셜의원 서초본점","에센셜의원 서초본점","place-453","",21,0,3,1],[42028,"books",3872.87,1015.62,-0.9995,-0.03161,11.0,12.0,40.9,-0.0,"책읽기와글쓰기 리딩엠","책읽기와글쓰기 리딩엠","place-7895","",32,3,34,1],[17038,"motel",-1390.33,3149.75,0.1307,-0.99142,11.0,12.0,34.4,3.3,"HOTEL CLIO","HOTEL CLIO","place-7757","",4,0,3,1],[37029,"optical",2853.71,1278.27,-0.0313,0.99951,11.0,11.2,12.6,-3.3,"서래안경","서래안경","place-6566","",76,3,46,1],[43028,"phone",4048.26,1061.79,0.18303,0.98311,10.87,11.2,21.1,3.24,"SK주니어나이츠","SK주니어나이츠","place-5663","",11,2,3,1],[37039,"flower",2948.47,3241.76,0.46375,0.88597,7.5,12.0,12.6,-1.55,"베르지니 플라워","베르지니 플라워 스튜디오","place-6433","",41,0,54],[43037,"music",4134.3,2825.33,0.24952,0.96837,7.82,11.2,50.8,1.71,"혜원악기연습실","혜원악기연습실","place-7060","",5,0,3,1],[11037,"elec",-2538.34,2790.86,0.45442,-0.89079,7.5,11.2,21.1,0.5,"LG전자 bestsho","LG전자 bestshop","place-2414","",80,2,17],[39037,"sports",3313.73,2884.95,-0.22921,-0.97338,11.0,12.0,34.4,-0.0,"일흥스포츠타운","일흥스포츠타운","place-2756","",8,0,74,1],[41032,"realty",3777.21,1729.9,-0.93198,0.36252,7.5,12.0,30.2,-0.4,"한국벤처캐피탈협회","한국벤처캐피탈협회","place-7225","",22,2,77],[11041,"bank",-2554.93,3706.22,0.90272,-0.43023,7.5,8.8,12.6,1.55,"우리은행","우리은행","place-3411","",60,0,1],[45032,"pharm",4449.92,1777.41,-0.36811,-0.92978,7.8,12.0,37.6,-1.7,"개인회생 개인파산 일반회생 법인회생 법인파산 채권추심 이혼 법무법인 벗","개인회생 개인파산 일반회생 법인회생 법인파산 채권추심 이혼 법무법인 벗","place-2399","",40,2,3,1],[35034,"dental",2345.18,2281.91,0.8911,-0.4538,11.0,9.6,17.8,-0.26,"장계봉치과의원","장계봉치과의원","place-2213","",112,0,8,1],[15035,"hyper",-1869.69,2471.29,-0.10649,-0.99431,7.5,10.4,77.2,0.55,"두산슈퍼","두산슈퍼","place-2057","",1,1,471],[42033,"gym",3844.68,1942.17,0.3538,0.93532,9.4,12.0,60.8,2.5,"영자피트니스","영자피트니스","place-966","",2,1,195,1],[37030,"hair",2941.76,1314.48,0.99722,0.07447,7.5,12.0,21.8,0.32,"엔투라지바버샵","엔투라지바버샵 서래마을점","place-1580","",31,0,67],[18038,"clinic",-1170.1,3130.06,0.12934,-0.9916,11.0,11.2,17.8,3.3,"바른삼성정형외과의원","바른삼성정형외과의원","place-585","",20,0,3,1],[13038,"books",-2095.52,2989.79,0.15039,-0.98863,11.0,12.0,17.8,3.3,"대천서점","대천서점","place-7932","",74,1,3,1],[18039,"optical",-1205.51,3243.56,-0.99319,-0.1165,11.0,12.0,54.2,-3.3,"Orange Optical Shop","Orange Optical Shop","place-7736","",56,1,26,1],[11036,"phone",-2600.02,2709.5,-0.49413,0.86939,10.67,11.2,17.8,3.14,"KT&G 관악지점","KT&G 관악지점","place-6351","",115,3,3,1],[17029,"flower",-1278.16,1243.58,-0.83393,0.55187,11.0,11.2,50.8,3.3,"매일이꽃날","매일이꽃날","place-7276","",6,2,3,1],[43038,"music",4126.03,3112.52,-0.93357,0.35838,7.5,12.0,37.6,0.11,"서울타악기","서울타악기","place-7233","",15,2,50],[13037,"elec",-2193.65,2871.85,0.39176,-0.92007,7.5,12.0,15.6,0.48,"삼성 디지털프라자","삼성 디지털프라자(Samsung DigitalPlaza)","place-2430","",73,1,4],[30034,"sports",1448.27,2251.72,-0.97637,-0.2161,7.08,8.8,11.2,-1.34,"서울자전거 따릉이 (2264. 이수역 1번출구)","서울자전거 따릉이 (2264. 이수역 1번출구)","place-4384","",42,1,3,1],[42035,"realty",3901.34,2462.0,0.35295,0.93564,11.0,10.4,17.8,3.3,"한국사료협회","한국사료협회","place-7489","",26,0,3,1],[14038,"bank",-2066.22,2994.59,0.15036,-0.98863,11.0,12.0,14.6,-3.3,"KB국민은행","KB국민은행","place-3540","",92,1,11,1],[10044,"pharm",-2751.19,4233.68,0.22155,-0.97515,7.5,12.0,21.1,-1.55,"올리브영","올리브영","place-2818","",23,2,43],[36036,"dental",2578.81,2743.11,0.88779,-0.46025,11.0,11.2,14.6,-0.0,"양지바른치과","양지바른치과","place-2595","",119,0,10,1],[29040,"hyper",1232.66,3439.83,0.03966,-0.99921,7.5,12.0,9.5,-1.44,"짱구슈퍼 사당점","짱구슈퍼 사당점","place-2082","",74,0,39],[45028,"gym",4545.51,1053.91,0.76878,0.63951,7.04,12.0,50.8,1.32,"테디짐 피티 서초 래미안","테디짐 피티 서초 래미안","place-1073","",4,1,308,1],[12036,"hair",-2394.37,2547.79,0.14157,-0.98993,7.5,12.0,21.1,-1.55,"헤어팰리스 은천점","헤어팰리스 은천점","place-1697","",91,3,17],[42033,"clinic",3818.86,1910.67,-0.3538,-0.93532,11.0,12.0,60.8,3.3,"녹십자건강증진센터","녹십자건강증진센터","place-974","",2,3,200,1],[43033,"optical",4227.38,2130.92,0.12159,0.99258,11.0,12.0,17.8,3.3,"교대안경","교대안경","place-8185","",56,0,3,1],[32040,"phone",1888.35,3481.75,0.54682,0.83725,11.0,12.0,17.8,-3.3,"Sk 엔크린 방배동 주유소","Sk 엔크린 방배동 주유소","place-6586","",36,3,8,1],[19036,"flower",-935.9,2584.61,-0.6,0.8,7.15,12.0,40.9,-1.38,"Flower Shop 뜰","Flower Shop 뜰","place-9775","",6,2,3,1],[41037,"music",3795.1,2864.75,-0.01338,-0.99991,11.0,12.0,21.1,3.3,"한국현악기제작협동조합","한국현악기제작협동조합","place-7317","",27,2,3,1],[8029,"elec",-3263.82,1212.47,0.83456,-0.55092,11.0,12.0,17.8,3.3,"애플미술교습소","애플미술교습소","place-2565","",26,3,3,1],[34034,"sports",2283.68,2155.99,0.89928,-0.43737,11.0,11.2,21.1,3.3,"서울자전거 따릉이 (2529. 우리은행 방배동지점앞)","서울자전거 따릉이 (2529. 우리은행 방배동지점앞)","place-4916","",51,0,3,1],[43032,"realty",4022.04,1832.68,-0.34156,-0.93986,11.0,12.0,42.2,3.3,"3000타워","3000타워","place-7649","",2,2,174,1],[18031,"bank",-1080.04,1515.67,0.81424,-0.58053,11.0,11.2,27.7,-1.31,"우리은행 (Woori Bank)","우리은행 (Woori Bank)","place-3790","",91,7,101,1],[14037,"pharm",-2055.04,2953.19,-0.16285,0.98665,7.5,12.0,12.6,1.55,"올리브영","올리브영","place-2848","",120,3,1],[43030,"dental",4150.59,1416.83,-0.98111,0.19345,7.7,12.0,40.9,0.21,"MCG 치과","MCG 치과","place-2708","",3,2,3,1],[9028,"hyper",-3034.1,1031.87,0.56306,0.82642,11.0,12.0,34.4,-0.0,"성대마트","성대마트","place-2176","",64,4,320,1],[38038,"gym",3179.39,2990.94,0.23901,0.97102,11.0,11.2,14.6,3.3,"바른밸런스 PT Studio","바른밸런스 PT Studio","place-1104","",5,0,3,1],[13036,"hair",-2107.56,2549.98,-0.33107,-0.9436,7.5,12.0,17.8,-1.55,"제이블리살롱","제이블리살롱","place-1848","",92,3,40],[40034,"clinic",3401.31,2230.68,-0.99831,-0.05805,7.5,12.0,57.4,0.18,"강남세란의원","강남세란의원","place-1087","",36,1,200],[43034,"phone",4146.9,2139.93,0.14083,0.99003,11.0,9.6,40.9,3.3,"MSK에듀","MSK에듀","place-7823","",45,2,3,1],[8035,"flower",-3241.39,2364.54,-0.29625,-0.95511,11.0,9.6,40.9,3.3,"불꽃","불꽃","place-10164","",12,0,3,1],[10043,"music",-2812.73,4156.14,-0.42279,0.90623,11.0,11.2,14.6,-3.3,"비츠실용음악학원","비츠실용음악학원","place-7325","",43,3,6,1],[37039,"sports",2886.68,3297.0,-0.88866,0.45857,10.63,11.2,21.1,3.12,"오늘도골프","오늘도골프","place-5120","",33,3,3,1],[43038,"realty",4011.84,3049.23,-0.948,0.31827,6.9,12.0,40.9,-1.25,"소프트센","소프트센","place-8464","",2,12,3,1],[30038,"bank",1325.61,3022.44,-0.99827,-0.05875,7.5,12.0,30.2,0.08,"하나은행","하나은행 ATM","place-4225","",22,2,220],[18030,"pharm",-1178.14,1387.45,-0.80835,0.5887,7.5,8.8,50.8,0.35,"올리브영","올리브영","place-2870","",52,1,35],[28041,"dental",1053.34,3643.7,0.99991,-0.01345,10.55,12.0,50.8,0.34,"단단플란트치과의원","단단플란트치과의원","place-4105","",73,4,3,1],[34035,"hyper",2321.93,2457.24,-0.44828,-0.89389,7.5,12.0,9.5,-1.55,"이마트","하이웨이마트 방배점","place-2260","",23,0,36],[27037,"gym",661.94,2866.22,-0.16617,0.9861,10.41,11.2,21.1,-3.01,"영수체육관","영수체육관","place-1249","",50,1,3,1],[15039,"hair",-1693.55,3325.5,0.04922,-0.99879,7.73,12.0,24.4,-1.67,"도그넷애견미용실","도그넷애견미용실","place-1895","",89,3,3,1],[43035,"clinic",4205.59,2375.37,0.92741,-0.37405,8.61,12.0,57.2,2.11,"서초서울삼성내과의원","서초서울삼성내과의원","place-1094","",19,1,125,1],[42032,"phone",3836.99,1763.81,-0.33688,-0.94155,11.0,12.0,48.2,3.3,"SK Broadband (SK Telecom)","SK Broadband (SK Telecom)","place-8449","",2,7,3,1],[40038,"flower",3595.97,3038.74,-0.05043,0.99873,9.51,11.2,37.6,-2.56,"프리송 플라워","프리송 플라워","place-10644","",36,1,3,1],[9028,"music",-2997.92,907.4,1.0,0.0,7.18,11.2,14.6,1.39,"몬스터기타교습소","몬스터기타교습소","place-8111","",80,4,3,1],[38030,"sports",2994.38,1337.03,-0.08297,0.99655,11.0,12.0,34.4,1.73,"런투스포츠스쿨","런투스포츠스쿨","place-5184","",26,4,3,1],[45034,"realty",4458.25,2286.43,0.93536,-0.35369,11.0,9.6,21.1,-1.86,"교대벤처타워","교대벤처타워","place-8962","",40,0,6,1],[33030,"bank",1943.43,1403.19,-0.89615,0.44374,7.5,12.0,40.9,-0.11,"Hana Bank","Hana Bank","place-4731","",2,2,41],[23041,"pharm",-37.49,3691.47,0.45308,-0.89147,11.0,10.4,37.6,-1.56,"올리브영","올리브영","place-2896","",115,4,78,1],[34034,"dental",2311.51,2213.2,0.89905,-0.43785,11.0,12.0,21.1,1.44,"가야치과병원","가야치과병원","place-4904","",53,0,3,1],[8028,"hyper",-3207.78,1019.77,-0.0,1.0,11.0,11.2,14.6,3.3,"E.MART everyday (이마트 에브리데이)","E.MART everyday (이마트 에브리데이)","place-3215","",46,3,3,1],[36029,"gym",2729.14,1114.0,-0.8961,0.44385,11.0,11.2,17.8,0.63,"아놀드홍짐 반포점","아놀드홍짐 반포점","place-2104","",52,2,3,1],[37039,"hair",2922.88,3280.18,0.88819,-0.45947,7.5,11.2,15.6,1.55,"네일글린트","네일글린트","place-2005","",35,1,1],[38040,"clinic",2986.47,3490.62,-0.45504,-0.89047,9.6,11.2,21.1,-0.8,"서초경희한의원","서초경희한의원","place-1193","",8,0,3,1],[39037,"phone",3321.53,2920.36,0.22921,0.97338,11.0,12.0,34.4,1.28,"acskorea_taekwondo","acskorea_taekwondo","place-9947","",8,2,3,1],[31036,"flower",1522.26,2699.32,-0.9993,-0.03731,8.95,12.0,27.2,2.28,"사람꽃여행","사람꽃여행","place-10746","",19,7,79,1],[37030,"music",2777.53,1299.03,-0.9987,-0.05097,9.65,11.2,9.5,2.63,"란음악학원","란음악학원","place-8977","",10,2,79,1],[44033,"realty",4382.0,1942.64,-0.08668,-0.99624,7.82,11.2,40.9,-1.71,"퍼스트하우스","퍼스트하우스","place-9331","",37,3,3,1],[33031,"bank",2006.48,1542.31,-0.85366,0.52083,10.52,10.4,17.8,3.06,"SC 제일은행","SC 제일은행","place-4733","",42,2,3,1],[8028,"pharm",-3162.24,1043.07,-0.35085,-0.93643,11.0,9.6,34.4,-3.3,"솔약국","솔약국","place-3225","",31,3,254,1],[37030,"dental",2906.46,1291.82,0.07041,-0.99752,11.0,12.0,21.8,3.3,"이윤희 치과의원","이윤희 치과의원","place-5138","",28,3,79,1],[10044,"hyper",-2795.46,4277.3,0.39925,-0.91684,11.0,12.0,33.2,-0.0,"중앙 식자재 마트","중앙 식자재 마트","place-3405","",26,0,11,1],[16038,"gym",-1509.88,3010.88,-0.99288,-0.11908,10.4,12.0,34.4,-2.23,"새마을휘트니스","새마을휘트니스","place-2339","",20,3,3,1],[44035,"hair",4254.92,2350.28,-0.1763,-0.98434,9.61,12.0,45.2,-2.6,"달로아 헤어","달로아 헤어","place-2058","",12,1,3,1],[32030,"clinic",1708.6,1389.36,-0.98228,0.18743,11.0,12.0,30.2,0.22,"몽마르뜨동물병원","몽마르뜨동물병원","place-1287","",9,4,150,1],[43035,"phone",4202.51,2342.55,0.93777,-0.34726,10.75,11.2,14.6,-3.17,"휴대폰 할인매장","휴대폰 할인매장","place-10456","",22,2,3,1],[20034,"music",-652.55,2305.94,0.09798,0.99519,11.0,12.0,74.0,-3.3,"음악의 열정","음악의 열정","place-10493","",20,1,55,1],[44033,"realty",4332.81,1918.98,0.98337,-0.18159,9.48,12.0,40.9,2.54,"위넌오피스 교대점","위넌오피스 교대점","place-9850","",17,0,3,1],[35035,"bank",2443.63,2439.22,-0.89924,0.43745,11.0,12.0,17.8,-3.3,"신한은행 (shinhan bank)","신한은행 (shinhan bank)","place-4870","",13,1,6,1],[10029,"pharm",-2822.65,1219.46,0.69264,-0.72128,7.5,12.0,15.6,1.55,"부산약국","부산약국","place-3259","",98,2,1],[12037,"dental",-2330.06,2911.04,0.49194,-0.87063,10.44,11.2,14.6,-3.02,"이너스치과병원","이너스치과병원","place-7387","",77,3,3,1],[14030,"hyper",-1891.07,1305.97,0.23782,-0.97131,7.5,12.0,15.6,-1.55,"Homeplus","Homeplus Express","place-3484","",3,3,8],[34032,"gym",2311.53,1738.47,0.12192,0.99254,11.0,12.0,47.6,3.3,"랜드마크짐","랜드마크짐","place-2489","",22,5,3,1],[36036,"hair",2594.65,2723.31,-0.89407,0.44793,7.5,10.4,14.6,-0.95,"헤어를 시작하는 공간","헤어를 시작하는 공간 'ᴏɴ ᴛʜᴇ ʜ'","place-2359","",102,0,35],[16038,"clinic",-1473.41,3077.03,0.133,-0.99112,10.9,12.0,34.4,-3.25,"강남초이스병원","강남초이스병원","place-1292","",17,2,3,1],[43033,"realty",4231.32,2109.42,0.99144,-0.13059,11.0,12.0,14.6,-0.64,"거북빌딩","거북빌딩","place-10484","",58,1,3,1],[37040,"bank",2942.47,3385.64,-0.45379,-0.89111,10.33,11.2,14.6,-2.97,"KB국민은행","KB국민은행","place-5110","",4,2,3,1],[8035,"pharm",-3278.87,2445.33,-0.96073,0.27748,7.5,12.0,37.6,1.55,"밝은세상안과","밝은세상안과","place-3291","",1,3,1],[37029,"dental",2845.75,1215.15,-0.99841,-0.05646,9.7,8.8,9.5,2.65,"서래치과의원","서래치과의원","place-7458","",74,2,3,1],[26041,"gym",607.7,3705.38,-0.36525,-0.93091,10.08,12.0,14.6,0.92,"천프로짐","천프로짐","place-2535","",85,0,3,1],[16034,"hair",-1613.71,2175.37,-0.54095,0.84106,11.0,12.0,74.0,3.3,"단미네일","단미네일","place-2608","",77,3,3,1],[44036,"clinic",4274.84,2712.46,-0.24562,-0.96937,7.53,10.4,44.2,1.57,"서울신내과","서울신내과","place-1478","",18,0,135,1],[37028,"bank",2965.74,1012.85,0.99195,0.12665,11.0,11.2,37.6,-3.3,"하나은행 반포서래지점","하나은행 반포서래지점","place-5144","",2,8,70,1],[16039,"pharm",-1446.41,3370.09,0.11633,-0.99321,7.5,8.8,17.8,0.09,"옵티마 새푸른약국","옵티마 새푸른약국","place-3585","",45,2,48],[41037,"dental",3771.9,2841.88,0.23278,0.97253,11.0,12.0,47.6,3.3,"이태준치과의원","이태준치과의원","place-8437","",18,2,3,1],[9043,"gym",-2928.92,4129.9,0.38303,-0.92373,10.18,12.0,17.8,2.89,"휘트니스피플 우먼 신림2호점","휘트니스피플 우먼 신림2호점","place-3110","",31,2,3,1],[25036,"hair",296.24,2666.9,0.58203,-0.81317,8.92,12.0,21.1,2.26,"캣틱네일","캣틱네일","place-2634","",7,0,3,1],[45036,"clinic",4481.18,2778.34,0.40923,0.91243,11.0,12.0,80.6,3.3,"자윤한의원 서초점","자윤한의원 서초점","place-1497","",19,2,3,1],[42034,"bank",3828.44,2272.96,0.9326,-0.36092,7.5,12.0,12.6,1.55,"우리은행","우리은행 (Woori Bank)","place-5334","",72,3,1],[17039,"pharm",-1397.1,3377.33,-0.99111,-0.13303,7.5,12.0,6.4,1.55,"태창온누리약국","태창온누리약국","place-3653","",10,1,1],[44035,"dental",4227.82,2360.64,-0.1758,-0.98443,11.0,12.0,45.2,3.3,"최동철치과의원","최동철치과의원","place-8819","",12,5,179,1],[15035,"gym",-1711.32,2424.36,-0.88695,0.46186,11.0,12.0,77.2,-3.3,"커브스","커브스","place-3485","",47,4,37,1],[12037,"hair",-2411.07,2818.04,-0.49404,0.86944,11.0,11.2,17.8,-3.3,"은 네일","은 네일","place-2685","",107,0,5,1],[41035,"clinic",3779.25,2332.57,-0.34033,-0.9403,10.8,10.4,21.1,3.2,"함소아한의원","함소아한의원","place-1537","",29,4,3,1],[43038,"bank",4079.89,2989.97,-0.93715,0.34892,7.5,12.0,31.0,1.55,"우리은행","우리은행 (Woori Bank)","place-5488","",27,2,1],[30040,"pharm",1396.62,3591.36,-0.20562,0.97863,7.08,9.6,17.8,-1.34,"사당13번약국","사당13번약국","place-4535","",32,4,3,1],[23041,"dental",-17.58,3703.88,0.45118,-0.89244,7.47,12.0,21.1,-1.53,"연세플러스치과","연세플러스치과","place-8989","",56,1,3,1],[15038,"gym",-1757.49,3099.78,0.12534,-0.99211,11.0,12.0,14.6,-0.0,"짐박스","짐박스","place-3497","",18,2,74,1],[31031,"hair",1531.26,1566.6,0.01994,-0.9998,7.5,12.0,50.8,-1.55,"수네일바이은","수네일바이은","place-2687","",60,2,94],[41035,"clinic",3792.62,2359.03,0.93948,-0.34261,11.0,12.0,34.4,-3.3,"서초성모이비인후과","서초성모이비인후과","place-1574","",0,2,17,1],[22040,"bank",-371.64,3592.32,0.45274,-0.89164,8.79,11.2,34.4,2.19,"하나은행 낙성대역지점","하나은행 낙성대역지점","place-7336","",37,2,3,1],[32041,"pharm",1774.14,3650.61,0.34954,-0.93692,7.5,9.6,21.1,1.55,"메디팜 메트로약국","메디팜 메트로약국","place-4649","",61,1,1],[26037,"dental",609.94,2842.76,-0.16474,0.98634,9.05,10.4,14.6,2.33,"시카고아이치과의원","시카고아이치과의원","place-9122","",41,4,3,1],[17038,"gym",-1393.98,3095.76,-0.99142,-0.13069,11.0,12.0,60.2,2.47,"포인티PT","포인티PT","place-3656","",25,3,3,1],[29040,"hair",1101.47,3535.18,-0.03173,0.9995,7.5,12.0,12.6,0.61,"위헤어 사당역점","위헤어 사당역점","place-2695","",86,1,20],[41034,"clinic",3802.04,2280.32,-0.93259,0.36095,11.0,12.0,17.8,0.07,"하늘마음 한의원 서초점","하늘마음 한의원 서초점","place-1608","",26,0,3,1],[33032,"pharm",2090.29,1770.87,0.89288,-0.45029,7.5,11.2,14.6,-1.39,"메디컬 제일 약국","메디컬 제일 약국","place-4794","",43,1,41],[26037,"dental",551.57,2824.88,0.45001,-0.89303,9.42,12.0,14.6,-1.96,"연세부부치과의원","연세부부치과의원","place-9141","",73,4,3,1],[37028,"gym",2822.19,1063.0,-0.93026,0.36689,11.0,12.0,28.0,3.3,"CN SPOREX","CN SPOREX","place-4945","",0,2,3,1],[35031,"hair",2510.52,1705.42,0.13016,0.99149,7.5,12.0,15.6,-1.55,"Wythe 138","Wythe 138","place-3033","",0,2,22],[43033,"clinic",4195.12,2132.07,0.095,0.99548,7.5,12.0,40.9,-0.32,"위튼한의원 서초점","위튼한의원 서초점","place-1627","",7,0,9],[35034,"pharm",2351.63,2240.71,-0.89121,0.45359,7.5,11.2,14.6,-1.55,"강남메디칼약국","강남메디칼약국","place-4894","",100,3,43],[37038,"dental",2817.0,3157.7,-0.4649,-0.88536,10.65,11.2,21.1,3.12,"송인택치과의원","송인택치과의원","place-9360","",32,3,3,1],[41033,"gym",3695.02,2105.97,0.91662,-0.39975,11.0,12.0,43.6,-3.3,"네이쳐피트니스클럽","네이쳐피트니스클럽","place-5388","",9,0,21,1],[18031,"hair",-1065.68,1598.62,0.99784,0.06569,7.6,12.0,15.6,1.6,"Askada Hair","Askada Hair  Design","place-3084","",54,3,76],[12037,"clinic",-2410.64,2871.83,-0.88093,-0.47324,9.78,11.2,14.6,-2.69,"강남효요양병원","강남효요양병원","place-1688","",62,0,3,1],[41037,"pharm",3748.27,2850.88,-0.03646,0.99934,10.1,10.4,14.6,-2.85,"다나약국","다나약국","place-8473","",43,3,3,1],[23041,"dental",-141.81,3640.09,0.453,-0.89151,11.0,9.6,21.1,-0.0,"예솔치과","예솔치과","place-9618","",99,1,117,1],[42036,"gym",3879.05,2588.64,0.93353,-0.35851,11.0,12.0,31.0,-3.3,"마크짐 서초점","마크짐 서초점","place-6378","",5,3,138,1],[11044,"hair",-2523.74,4418.93,0.0231,0.99973,11.0,10.4,24.4,3.3,"씨크헤어","씨크헤어","place-3149","",66,3,3,1],[45032,"clinic",4446.17,1741.7,-0.92662,0.376,9.48,12.0,40.9,-2.54,"여성미한의원","여성미한의원","place-2108","",32,1,3,1],[40037,"dental",3471.49,2938.27,-0.22541,-0.97426,11.0,9.6,14.6,3.3,"지오치과의원","지오치과의원","place-10582","",24,2,3,1],[30033,"gym",1413.22,2044.96,-0.01815,-0.99984,10.97,12.0,67.4,3.29,"pt_centre","pt_centre","place-6520","",42,2,3,1],[17037,"hair",-1286.9,2947.42,0.99114,0.13279,7.5,11.2,15.6,-1.55,"뷰뷰네일","뷰뷰네일","place-3667","",132,0,39],[39036,"clinic",3363.65,2579.0,-0.12505,0.99215,11.0,12.0,40.9,-0.0,"올바로병원","올바로병원","place-2199","",0,2,28,1],[41035,"dental",3759.07,2339.5,-0.34049,-0.94025,11.0,9.6,17.8,3.3,"박용순치과의원","박용순치과의원","place-10634","",28,5,3,1],[40037,"gym",3424.36,2949.19,-0.22591,-0.97415,11.0,10.4,17.8,-3.3,"밸런스핏","밸런스핏","place-6581","",26,0,19,1],[26041,"hair",643.07,3656.7,0.2674,0.96359,11.0,12.0,17.8,-3.3,"도로시네일","도로시네일","place-4145","",24,1,13,1],[28037,"clinic",961.0,2840.48,-0.35206,-0.93598,11.0,10.4,17.8,-3.3,"경희한가람한의원","경희한가람한의원","place-2287","",68,0,3,1],[35035,"gym",2414.15,2423.38,0.89356,-0.44894,11.0,12.0,21.1,3.3,"비바라짐","비바라짐","place-6615","",28,0,3,1],[31031,"hair",1545.84,1594.74,0.99999,0.00492,9.56,12.0,50.8,-2.58,"Dk Hair","Dk Hair","place-4352","",58,1,3,1],[19036,"clinic",-861.71,2600.7,-0.85863,-0.51259,11.0,12.0,31.0,-0.0,"강남고려병원","강남고려병원","place-2441","",2,9,110,1],[13035,"gym",-2210.72,2534.97,-0.03602,0.99935,11.0,12.0,34.4,3.3,"스포애니 은천점","스포애니 은천점","place-6890","",17,6,428,1],[35034,"hair",2498.51,2279.34,0.88504,-0.46551,7.5,12.0,12.6,-1.55,"살롱디핀","살롱디핀","place-4878","",56,0,11],[9036,"clinic",-2948.19,2727.2,-0.10019,-0.99497,9.9,12.0,37.6,-2.75,"Operation Room, H Plus Yangji Hospital","Operation Room, H Plus Yangji Hospital","place-3127","",17,7,3,1],[45028,"gym",4528.36,1074.52,0.76878,0.63951,11.0,12.0,50.8,-3.3,"티랩","티랩","place-7830","",4,1,20,1],[37031,"hair",2960.84,1633.46,0.98518,0.17151,7.5,12.0,15.6,1.55,"모노헤어","모노헤어","place-5130","",33,1,1],[19031,"clinic",-975.16,1521.23,0.20105,-0.97958,8.35,12.0,21.1,-1.98,"오늘시원이비인후과의원","오늘시원이비인후과의원","place-3785","",8,2,3,1],[8039,"gym",-3209.0,3206.42,0.76704,-0.6416,11.0,12.0,57.2,3.3,"더짐혼 PT","더짐혼 PT","place-7985","",16,10,3,1],[43034,"hair",4135.98,2272.67,0.07125,0.99746,7.5,9.6,15.6,1.55,"살롱드헤어나","살롱드헤어나","place-5536","",21,0,1],[28041,"clinic",951.06,3640.11,-0.06732,-0.99773,11.0,12.0,21.1,1.03,"빛의안과의원","빛의안과의원","place-4120","",98,3,3,1],[44030,"gym",4328.37,1459.56,0.89604,-0.44398,11.0,12.0,50.8,-0.19,"Soul and Body","Soul and Body","place-8001","",28,0,60,1],[31032,"hair",1684.7,1892.8,-0.2166,-0.97626,7.5,12.0,12.6,-1.55,"오묘네일스튜디오","오묘네일스튜디오","place-6171","",138,3,51],[34033,"clinic",2166.11,1920.53,0.89392,-0.44823,11.0,11.2,14.6,-3.3,"명이한의원","명이한의원","place-4758","",53,3,5,1],[44035,"gym",4357.41,2456.39,0.89075,-0.45449,11.0,12.0,45.2,-3.3,"비타민스포츠","비타민스포츠","place-8085","",1,0,221,1],[29036,"hair",1134.54,2640.56,0.95223,0.30538,7.5,12.0,12.6,-0.01,"네일은봄","네일은봄","place-6729","",88,1,32],[41034,"clinic",3674.24,2163.36,-0.93984,0.3416,11.0,12.0,30.2,-2.78,"연세W산부인과의원","연세W산부인과의원","place-5396","",1,2,4,1],[14039,"gym",-1861.12,3303.62,0.13475,-0.99088,10.31,11.2,21.1,2.95,"영락고교.영락유헬스고","영락고교.영락유헬스고","place-9730","",114,0,3,1],[12036,"hair",-2290.89,2713.35,0.48931,-0.87211,7.5,10.4,15.6,0.32,"신림속눈썹,눈썹전문","신림속눈썹,눈썹전문 예뻐지나","place-6969","",33,0,31],[43031,"clinic",4232.06,1524.1,0.98188,-0.1895,10.17,12.0,40.9,2.88,"신한방재활의학과한의원","신한방재활의학과한의원","place-5730","",24,1,3,1],[40038,"gym",3424.17,3008.97,0.23045,0.97308,11.0,12.0,37.6,0.83,"슬림앤스트롱서초점","슬림앤스트롱서초점","place-9809","",6,3,3,1],[30043,"hair",1452.99,4188.51,0.92384,-0.38277,11.0,12.0,34.4,-0.0,"포쉬네일 사당남현점","포쉬네일 사당남현점","place-7244","",0,6,52,1],[30031,"clinic",1489.24,1562.94,0.00849,-0.99996,11.0,12.0,50.8,-3.3,"두발로 정형외과","두발로 정형외과","place-6091","",11,5,75,1],[15036,"gym",-1768.39,2702.94,0.12302,-0.9924,11.0,11.2,77.2,3.3,"퍼스트KNSU","퍼스트KNSU","place-10278","",44,1,198,1],[19039,"hair",-1002.08,3378.25,0.30913,-0.95102,10.85,9.6,15.6,3.23,"마에스트로터치","마에스트로터치","place-7397","",99,3,79,1],[37038,"clinic",2821.26,3178.34,-0.88547,0.46471,10.09,11.2,17.8,2.85,"단한의원","단한의원","place-6206","",33,2,3,1],[11037,"gym",-2517.22,2813.94,-0.87059,-0.492,11.0,12.0,21.1,2.78,"핏바디짐","핏바디짐","place-10370","",75,0,3,1],[34029,"hair",2294.94,1253.74,0.02614,-0.99966,11.0,12.0,17.8,3.3,"개이쁨미용실","개이쁨미용실","place-7526","",19,1,3,1],[33032,"clinic",2059.21,1721.64,-0.45095,-0.89255,11.0,10.4,14.6,3.3,"마음드림의원 정신건강의학과","마음드림의원 정신건강의학과","place-6430","",57,0,3,1],[10028,"hair",-2916.81,919.13,0.40857,0.91273,11.0,8.8,24.4,3.3,"탑독 네일","탑독 네일","place-7767","",13,4,3,1],[30031,"clinic",1487.95,1692.13,-0.05203,0.99865,11.0,12.0,50.8,3.3,"이건목 원리한방병원","이건목 원리한방병원","place-6439","",9,0,3,1],[19031,"hair",-882.76,1539.8,0.1893,-0.98192,11.0,10.4,21.1,-0.9,"이훈all30000숭실대점","이훈all30000숭실대점","place-7892","",35,2,11,1],[45037,"clinic",4585.5,2963.14,0.89443,-0.44721,11.0,12.0,100.4,-3.3,"Dr. Raúl Rodríguez","Dr. Raúl Rodríguez","place-7019","",3,8,67,1],[17037,"hair",-1295.13,2967.33,-0.13274,0.99115,10.7,10.4,21.1,-3.15,"러빈헤어서울대입구역점","러빈헤어서울대입구역점","place-7904","",133,0,3,1],[15036,"clinic",-1704.9,2700.24,-0.17278,0.98496,10.8,11.2,21.1,3.2,"아름다운한의원","아름다운한의원","place-7183","",109,0,3,1],[15039,"hair",-1716.69,3323.86,0.05043,-0.99873,9.51,9.6,17.8,2.56,"오아쉬스네일","오아쉬스네일","place-8092","",88,0,3,1],[45036,"clinic",4481.14,2659.39,-0.94794,0.31844,9.4,12.0,44.2,1.06,"서초동물병원","서초동물병원","place-7251","",17,1,3,1],[34033,"hair",2204.51,1997.39,0.89375,-0.44857,11.0,10.4,21.1,3.3,"조은경 헤어","조은경 헤어","place-8100","",75,3,3,1],[13039,"clinic",-2162.16,3257.71,-0.78957,0.61365,11.0,12.0,17.8,-3.3,"장한의원","장한의원","place-7589","",48,0,8,1],[20031,"hair",-792.72,1556.34,0.18203,-0.98329,11.0,12.0,21.1,-3.3,"스타일리스트민현","스타일리스트민현","place-8470","",8,3,61,1],[14028,"clinic",-1979.14,1079.19,-0.65087,0.75919,11.0,8.8,24.4,-0.0,"현함한의원","현함한의원","place-8017","",13,4,16,1],[43029,"hair",4106.77,1158.39,-0.98356,0.18056,11.0,12.0,93.8,-2.07,"에이치플레이스 서초아크로비스타점","에이치플레이스 서초아크로비스타점","place-8966","",6,4,338,1],[15036,"clinic",-1692.24,2557.59,-0.08615,0.99628,10.31,11.2,14.6,-2.96,"보스턴은소아과","보스턴은소아과","place-8049","",108,3,3,1],[18031,"hair",-1028.1,1513.66,0.15956,-0.98719,7.11,11.2,17.8,0.35,"루카스헤어","루카스헤어","place-9056","",115,4,3,1],[17040,"clinic",-1303.03,3464.6,-0.13855,0.99036,11.0,12.0,18.8,3.3,"가연산부인과","가연산부인과","place-8093","",9,5,3,1],[39038,"hair",3344.04,3001.9,-0.97537,0.22057,8.42,12.0,37.6,2.01,"진헤어","진헤어","place-9209","",9,2,3,1],[22041,"clinic",-330.84,3612.8,0.45208,-0.89198,8.42,9.6,34.4,2.01,"하늘벗한의원","하늘벗한의원","place-8371","",96,2,3,1],[8038,"hair",-3249.47,3066.6,-0.99648,0.08389,7.27,12.0,17.8,1.43,"루니아헤어살롱","루니아헤어살롱","place-9229","",23,4,3,1],[30039,"clinic",1402.67,3299.28,0.99903,0.04407,11.0,12.0,27.7,-3.3,"성민동물병원","성민동물병원","place-9127","",7,3,30,1],[41033,"kfood",3801.86,1988.44,0.93067,-0.36585,7.5,10.4,12.6,-1.55,"장어명가","장어명가","3b21e463-a1bf-4f71-96fd-65a7fb723787","",13,0,33],[36029,"dessert",2712.88,1261.53,0.99999,0.00524,7.5,12.0,9.5,-1.55,"스퀘어가든","스퀘어가든","75c9f480-8c2d-457e-982e-4538f997a4ed","",12,1,19],[20040,"bbq",-768.14,3456.89,-0.44343,0.89631,7.5,9.6,9.5,1.55,"본화로","본화로","702572b4-7bcf-4c30-a426-df431d97b1fb","",35,3,1],[35031,"japan",2533.07,1681.48,0.99878,-0.04944,7.5,12.0,21.8,0.03,"스시만","스시만","e513e296-ffc2-423b-9485-a7f350775b6c","",1,1,48],[30040,"pocha",1287.38,3538.6,-0.04094,0.99916,7.5,12.0,12.6,1.03,"디퍼댄와인 사당점","디퍼댄와인 사당점","73abdc42-4bda-4da2-bec2-5975a155ed51","",66,0,1],[35033,"bakery",2478.24,1913.8,-0.44625,-0.89491,7.5,12.0,12.6,0.02,"Démonstratio","Démonstration","0b523dc0-8877-4940-9876-4d6bbfcb7e04","",90,3,6],[43031,"burger",4129.31,1618.96,-0.9937,0.11207,7.5,8.8,37.6,1.55,"버거킹","버거킹","884652fd-8443-49ae-a53a-03b59a6e80fe","버거킹",18,5,91],[44038,"chinese",4258.72,3060.28,0.28006,-0.95998,7.5,12.0,15.6,-0.79,"Buramun","Buramun","6eb7fb86-3be3-4062-b1f7-98f4227c1b16","",8,1,55],[42038,"hof",3895.36,3017.58,0.99947,0.03255,7.5,10.4,15.6,-1.55,"둘둘치킨","둘둘치킨","0f83377a-6c2d-4add-abb0-5c9c2b42b6ef","",5,3,6],[30040,"gukbap",1438.23,3470.66,0.99454,-0.10437,7.5,9.6,15.6,0.05,"원당감자탕","원당감자탕","85339649-59cc-428c-8a31-cd1161d2bdaa","",42,2,45],[22041,"noodle",-264.84,3619.0,-0.45313,0.89144,7.5,10.4,28.0,0.07,"밀향기칼국수","밀향기칼국수","acb3aa8e-87c3-45fc-93e4-dd87f9449f20","",139,5,44],[42034,"dessert",4003.84,2244.93,-0.45167,0.89219,7.5,12.0,12.6,-1.55,"레어마카롱","레어마카롱","8e13b2a3-6c44-486b-bc90-94ce5530524c","",43,1,49],[11037,"kfood",-2632.57,2765.37,0.47379,-0.88064,7.5,12.0,39.2,0.06,"김밥천국","김밥천국","a1cc9d42-c0a3-493b-b805-198d63e1693c","",53,4,189],[32033,"pizza",1876.73,1970.99,-0.40488,-0.91437,7.5,10.4,21.8,0.09,"Wisum Pizza","Wisum Pizza","d7a7cc5a-031d-4b2f-a9ea-a492a2735774","",32,5,1],[12044,"asian",-2429.69,4293.05,-0.99562,-0.09347,7.5,12.0,40.9,-0.0,"쿠버타코멕시칸펍","쿠버타코멕시칸펍","872cbc05-34ca-4f91-b414-45306ad99d30","",14,4,63],[35032,"kfood",2433.9,1732.37,-0.18806,-0.98216,7.5,9.6,37.6,0.07,"델리쎄 106","델리쎄 106","d1508ede-e957-4dcb-9ec5-a0ae68a3efd3","",20,4,93],[41034,"dessert",3800.3,2145.21,0.93045,-0.36641,7.5,11.2,15.6,-1.38,"빈트리커피","빈트리커피","2653eb90-b464-4ca7-853e-7eaa7567ceb9","",39,1,41],[43031,"bbq",4062.07,1690.97,-0.8906,0.45479,7.5,11.2,12.6,-1.55,"램하우스","램하우스","4fbbbca9-b1ab-43bb-acb4-c5837a649d8f","",42,0,34],[43034,"japan",4083.36,2234.71,0.86491,0.50193,7.5,12.0,15.6,-1.55,"스시하즈미","스시하즈미","922394c5-f85f-4493-9b94-50fbf7faabf8","",63,1,42],[29036,"pocha",1279.23,2644.4,-0.43109,-0.90231,7.5,10.4,12.6,0.02,"문어가","문어가","2f43b0a8-fdf2-4f15-b3c9-63a8b897bb11","",72,3,10],[18029,"bakery",-1176.31,1248.72,-0.1678,0.98582,7.5,11.2,9.5,0.06,"TOUS les","TOUS les JOURS","e01c1979-9804-42fd-82b9-7582e5b21841","",27,1,5],[18029,"burger",-1210.8,1245.68,-0.8042,0.59436,7.5,12.0,50.8,0.59,"롯데리아","롯데리아","5ec38cc1-3703-437a-8256-5cfc9d02a8b3","롯데리아",24,2,1],[36036,"chinese",2625.62,2684.18,-0.44795,-0.89406,7.5,11.2,15.6,0.07,"진미도삭면","진미도삭면","e2a860bd-ccff-42a9-9b95-003623e0bf42","",91,1,31],[18029,"hof",-1175.4,1279.85,-0.55285,-0.83328,7.5,12.0,50.8,1.55,"생활맥주 숭실대입구역점","생활맥주 숭실대입구역점","26439926-c17c-4af0-a7ab-a2488a15a141","",5,1,1],[34033,"gukbap",2253.27,2024.3,-0.44241,-0.89681,7.5,12.0,21.1,1.55,"콩부자 콩나물국밥","콩부자 콩나물국밥","88148ba5-a2b7-41a6-abba-9f36032c06a2","",30,3,1],[10044,"noodle",-2705.99,4242.58,0.10608,-0.99436,7.5,12.0,37.6,-0.0,"심가면옥","심가면옥","9def7907-8229-4159-bcce-7788bfe69cc9","",15,1,35],[34037,"dessert",2290.7,2775.15,-0.4498,-0.89313,7.5,10.4,12.6,-1.55,"퀸즈베리도넛하우스","퀸즈베리도넛하우스","5a75f3d7-2d42-4e5a-824e-4dd4bc6a396b","",40,1,32],[33032,"kfood",2052.33,1848.93,0.8968,-0.44244,7.5,12.0,12.6,1.55,"골드김밥","골드김밥","1e2e1af8-ad92-441a-a039-b8dddff639a6","",59,2,1],[18040,"asian",-1033.07,3463.07,-0.3227,0.9465,7.5,10.4,12.6,1.55,"안녕베트남","안녕베트남","11999054-27aa-4b7b-9a65-87accac815ad","",72,2,1],[35033,"kfood",2448.87,2038.64,0.90444,-0.4266,7.5,12.0,12.6,-1.55,"미국식","미국식","7c0ce82e-8053-491c-b42b-f4230c43d47c","",13,3,7],[44038,"dessert",4394.28,3015.66,-0.48405,-0.87504,7.5,12.0,15.6,1.55,"고종의아침","고종의아침","7888a1ac-a51a-436d-89ed-32b8c4a7ea3a","",0,2,1],[10036,"bbq",-2724.66,2666.32,-0.01825,0.99983,7.5,12.0,21.1,-1.55,"고앤고 본점","고앤고 본점","9af2f123-adb7-4471-9484-a6beb823f0e5","",59,3,50],[19040,"japan",-963.73,3396.24,0.96532,0.26107,7.5,10.4,9.5,-0.06,"시선","시선","7ad47a57-cbb2-4b52-a437-b919878df7c5","",151,3,20],[19040,"pocha",-926.91,3511.29,-0.96156,-0.27458,7.5,12.0,9.5,1.55,"르비노 와인","르비노 와인","c5d00a92-be0d-47fa-9f2e-4130d42bc252","",113,3,1],[21031,"bakery",-499.43,1644.75,-0.75818,-0.65204,7.5,12.0,45.2,0.03,"미학당","미학당","e64de9c9-34c9-4423-90da-05476dd7d097","",10,1,82],[19040,"burger",-844.94,3462.25,-0.9414,-0.33731,7.5,10.4,11.2,-0.02,"피자보이 시나 서울대점","피자보이 시나 서울대점","00a75156-5a99-4b3b-8aa4-11f4f4461189","",75,3,52],[25036,"chinese",257.85,2649.42,0.61101,-0.79162,7.5,10.4,12.6,0.57,"지우향 남성역","지우향 남성역","a7f016d1-f100-43f1-a653-d80bb84cfed7","",26,3,1],[31040,"hof",1528.37,3565.99,0.98889,0.14863,7.5,12.0,9.5,-1.42,"맥주창고 B-code","맥주창고 B-code","0d958075-3766-4951-a772-61db55fa685c","",74,3,42],[19039,"gukbap",-980.62,3224.87,0.41104,-0.91162,7.5,12.0,14.6,1.55,"샤로수감자탕해장국","샤로수감자탕해장국","176742ad-fed6-4bb2-8078-a54b02fb45cb","",115,1,1],[31031,"noodle",1687.76,1569.84,-0.2102,-0.97766,7.5,12.0,12.6,1.55,"수제비칼국수","수제비칼국수","85757419-6a0f-4a4f-95df-8a7bd02789b0","",95,0,1],[12035,"dessert",-2455.04,2522.53,-0.07422,0.99724,7.5,12.0,21.1,0.02,"배스킨라빈스","배스킨라빈스","e00d7636-fc39-4335-b699-0b1163350b55","배스킨라빈스",22,1,81],[29036,"kfood",1252.45,2564.13,-0.93862,-0.34497,7.5,12.0,27.2,1.55,"그릴진","그릴진","4bb64ba7-9fe0-483d-9ab1-a0a5c82f5868","",21,3,1],[31036,"dessert",1693.85,2709.5,-0.99593,0.09018,7.5,10.4,9.5,-1.29,"Sapper","Sapper Coffee","66127365-ef8d-436b-9ffc-8d32cca0468b","",33,1,24],[44037,"bbq",4239.68,2803.6,0.22516,0.97432,7.5,10.4,50.8,0.03,"예술상회 남부터미널점","예술상회 남부터미널점 냉동삼겹살","2a3dab15-d071-48b3-9d28-a20e1217f5b1","",3,2,58],[35036,"japan",2498.7,2712.62,-0.89428,0.44752,7.5,12.0,9.5,0.01,"단바쿠라멘","단바쿠라멘","e5e718c1-ab38-473b-8ce4-ddc2f02723e6","",40,0,32],[21041,"pocha",-446.69,3674.54,0.81709,0.57651,7.5,12.0,15.6,-1.1,"썸테이블","썸테이블","f95641c8-4304-4570-a865-d3280682ef1e","",58,0,36],[22040,"bakery",-386.65,3556.59,0.91357,0.40668,7.5,10.4,40.9,0.01,"Jean Boulang","Jean Boulangerie","a4ee918b-1b43-4092-8c33-ba1da0333cc4","",4,1,10],[19031,"burger",-826.42,1550.48,0.18228,-0.98325,7.5,12.0,21.1,-0.04,"맥도날드","맥도날드","ebc732fb-6e57-40b3-aacf-82fcc443ce99","맥도날드",56,3,33],[11045,"chinese",-2608.89,4468.69,0.98643,0.16421,7.5,12.0,15.6,-1.55,"탑짜장","탑짜장","75302a2b-a212-46b0-acbb-014832a7a494","",56,0,96],[14037,"hof",-1897.25,2965.92,0.99969,0.02505,7.5,12.0,40.9,0.4,"멕시카나치킨 봉천점","멕시카나치킨 봉천점","c8116959-a669-4e26-b44a-73becc220b23","",102,1,1],[32032,"gukbap",1843.12,1894.2,0.44246,0.89679,7.5,12.0,12.6,-0.01,"감자탕 방배점","감자탕 방배점","77483583-262c-4288-9f88-72465df053da","",33,1,1],[29037,"noodle",1160.78,2782.79,0.99938,-0.03513,7.5,11.2,9.5,1.4,"등촌샤브칼국수","등촌샤브칼국수","d5951a56-493f-436e-9a83-d2216850e1f8","",123,3,1],[30034,"dessert",1367.07,2139.03,0.99477,0.10218,7.5,11.2,15.6,-1.38,"루시케이크","루시케이크","375278da-5aa0-42e5-9243-fa8d41ad3ba3","",76,1,42],[39036,"kfood",3349.55,2616.07,-0.98675,-0.16225,7.5,12.0,40.9,0.91,"Dito","Dito","4bebab65-cc02-41c2-9681-eecc77a340cc","",12,7,1],[44037,"dessert",4261.11,2776.12,0.96933,-0.24575,7.5,12.0,50.8,0.05,"탐앤탐스커피","탐앤탐스커피 남부터미널점","9ff2caaf-6e87-4a3b-91bd-a908f4f8e2d5","",4,1,77],[37028,"bbq",2851.08,1044.79,-0.38352,-0.92353,7.5,9.6,18.8,1.55,"서래양곱창","서래양곱창","4b8fd597-69c7-4970-9fb9-c4ff360a3111","",1,3,133],[30037,"japan",1298.67,2846.04,-0.9982,-0.06002,7.5,12.0,36.2,-1.55,"연화정원","연화정원","ae0a0097-8e75-4013-8e96-8ba2e0fe5928","",17,2,135],[34035,"pocha",2312.95,2507.42,0.90039,-0.43507,7.5,12.0,9.5,-1.55,"타쯔","타쯔 (龍)","e227dc2d-c84e-43e0-8015-3b416fcd1ecc","",40,3,52],[32040,"bakery",1783.32,3542.6,0.50901,0.86076,7.5,12.0,21.1,-0.02,"뺑드비","뺑드비","940ed546-ac4e-43f9-abd9-a15cf18c3e2f","",9,6,49],[35036,"burger",2517.3,2659.73,-0.44954,-0.89326,7.5,12.0,12.6,1.55,"버거킹","버거킹","d57b6043-1783-4dbb-9c27-bad2111bddcf","버거킹",32,1,1],[29035,"chinese",1241.67,2515.09,0.95439,0.29855,7.5,12.0,12.6,1.55,"항방양육관","항방양육관","2aebe5b7-461e-44de-bfa9-75ae3f36bf01","",68,2,1],[29040,"hof",1174.57,3403.96,-0.64113,0.76743,7.5,11.2,9.5,1.55,"우리동네 호프집","우리동네 호프집","5e9c82e2-1627-4a92-bf35-386f2bb11cb9","",77,0,1],[31038,"gukbap",1521.45,2996.52,-0.04594,0.99894,7.5,8.8,9.5,1.55,"전주 남부시장","전주 남부시장 콩나물국밥","0d7cb9cd-0af2-4e86-a820-9b9a79c14c70","",145,2,1],[33033,"noodle",2115.45,2077.15,0.44406,0.896,7.5,10.4,9.5,1.55,"용치국수","용치국수","4d250545-3e69-492f-b0d6-d18a95df96f5","",15,0,1],[31039,"kfood",1646.85,3338.88,0.03533,-0.99938,7.5,10.4,9.5,-1.55,"COUCOU","COUCOU","256d8f36-ee92-42a6-8ff4-eef4273a424d","",127,0,23],[35036,"dessert",2428.2,2706.66,-0.89307,0.44992,7.5,10.4,12.6,-1.55,"하호","하호","21755034-159e-4efc-b007-f393e42ce10b","",56,3,12],[21041,"bbq",-415.63,3636.51,-0.88991,-0.45613,7.5,9.6,30.2,-0.3,"고가네","고가네","2045a760-98ca-4521-9c56-6cd7e92a7226","",70,0,98],[30037,"japan",1473.73,2779.17,-0.99949,-0.03195,7.5,12.0,33.2,-1.55,"스시갓포 쇼와","스시갓포 쇼와","81f759b5-5ada-45c1-82de-e95f98f0d7ef","",4,2,55],[32033,"pocha",1842.15,1965.76,0.425,0.90519,7.5,12.0,12.6,1.55,"미테이","미테이","39e0d8b7-025e-47e7-ad2f-32fcdb7bfdc7","",35,1,1],[34037,"bakery",2255.78,2954.29,0.89358,-0.44891,7.5,12.0,15.6,1.55,"브레드 박스","브레드 박스","c6d67065-7e8c-4cc3-9a85-62df8b9e8dbf","",48,1,1],[28040,"burger",941.0,3589.34,-0.93224,-0.36183,7.5,9.6,14.6,-0.88,"롯데리아","롯데리아","e981c55d-da88-40c7-87b1-fb82969c9ca1","롯데리아",84,3,34],[32031,"chinese",1745.58,1584.38,-0.97699,0.21329,7.5,11.2,15.6,-1.55,"양다리통통","양다리통통","a82905b0-74bb-49c2-b112-d50261e794dc","",29,0,40],[40037,"hof",3505.51,2964.1,-0.99994,-0.01054,7.5,9.6,15.6,0.33,"로얄호프가정식백반","로얄호프가정식백반","39e106d5-ded4-4536-8b36-6e6c3ac5a2f4","",12,2,1],[43037,"gukbap",4085.71,2755.4,0.97442,-0.22475,7.5,12.0,15.6,-1.55,"삼대나주곰탕","삼대나주곰탕","6701c880-9f2d-43ca-9e7a-3a5b2777ec0d","",54,0,52],[20031,"noodle",-742.95,1566.19,0.18856,-0.98206,7.5,12.0,21.1,-1.55,"손칼국수","손칼국수","e752b92e-6519-484c-8e3f-31db6bce4279","",1,3,51],[40038,"kfood",3461.21,3004.24,0.22707,0.97388,7.5,12.0,37.6,0.04,"율고떡방","율고떡방","74ebb93a-b329-4e04-9f62-f685808e03f4","",54,4,46],[31040,"dessert",1545.92,3413.33,0.99772,0.06748,7.5,10.4,12.6,1.55,"생각이나서","생각이나서","01b4b245-7160-4ab4-8164-bace884fa4a4","",2,1,1],[28037,"bbq",1068.94,2843.26,-0.04036,0.99919,7.5,12.0,12.6,1.55,"낙성곱창","낙성곱창","19bcb417-6211-4378-889d-f71159f10b7d","",31,1,1],[42034,"japan",3872.94,2132.06,-0.46663,-0.88445,7.5,12.0,30.2,-1.55,"스시사랑","스시사랑","4cf43263-fae1-461c-9cbe-4f7e0332bccd","",38,0,530],[11045,"pocha",-2663.45,4459.27,0.99455,0.1043,7.5,12.0,12.6,0.02,"빠사삭","빠사삭","930d61d2-ed3f-4924-9514-dfeeeba96786","",72,0,7],[33033,"bakery",2060.12,1975.05,-0.89251,0.45102,7.5,10.4,15.6,1.55,"구름떡집","구름떡집","ba14e83f-0faa-489f-bc09-10b511324bf9","",39,3,1],[29035,"burger",1203.87,2344.91,0.19404,-0.98099,7.5,12.0,15.6,-0.04,"부산어묵","부산어묵","18a5248d-af39-4a1f-83b4-ac8262d351f6","",60,1,32],[43029,"chinese",4052.27,1146.86,0.13231,0.99121,7.5,12.0,67.4,-1.55,"팬차이나 서초점","팬차이나 서초점","5601757b-bfb6-4366-8ff0-dbf52f1dc588","",0,1,118],[13035,"hof",-2135.79,2529.55,0.17982,0.9837,7.5,12.0,69.2,0.03,"용구비어 서울봉천점","용구비어 서울봉천점","c64dd325-5b2c-49fc-969e-76028381ee99","",106,9,106],[29039,"gukbap",1244.63,3291.8,0.99915,0.04113,7.5,12.0,9.5,-1.55,"이수골 감자탕 양념게장","이수골 감자탕 양념게장","ecf78dc4-c179-4e08-9122-38e87964e547","",148,2,23],[24036,"noodle",144.85,2632.11,0.68394,-0.72954,7.5,12.0,9.5,-0.45,"동동냉면","동동냉면","a71624f5-b45f-4784-a758-7c47e0df2e1d","",108,3,33],[28037,"kfood",1074.14,2800.44,0.04001,-0.9992,7.5,12.0,14.6,-0.89,"치키차카초코 사당이수","치키차카초코 사당이수","e9ef2d2f-04da-4a9e-b3c5-80ae7e4b81fe","",29,1,21],[31040,"dessert",1517.9,3438.42,-0.99833,-0.0578,7.5,10.4,15.6,-1.55,"엔제리너스 사당역점","엔제리너스 사당역점","4499b417-1532-4cb9-95fc-c4ba0081dd45","",9,3,7],[28040,"bbq",1049.78,3566.68,0.99962,0.02747,7.5,12.0,12.6,1.55,"본연옛날불고기","본연옛날불고기","72865679-074c-40b0-bb96-ab3db468a338","",75,1,1],[33031,"japan",2102.68,1642.86,0.89314,-0.44979,7.5,11.2,15.6,-0.08,"설복","설복","a128360e-1799-4660-8d8b-a6302292bbe3","",32,3,26],[30038,"pocha",1404.67,3079.93,-0.0515,0.99867,7.5,12.0,12.6,1.37,"난바우동 & 이자카야","난바우동 & 이자카야","8950bc5b-2eeb-4bd0-bb70-71f4a6677067","",59,1,1],[43036,"bakery",4100.42,2627.25,0.32825,0.94459,7.5,12.0,42.2,-0.0,"곤트란쉐리에","곤트란쉐리에","a0ca8421-3af0-4ce0-814c-241bfcc5fb1b","",25,1,57],[38039,"burger",3079.17,3429.09,-0.88501,0.46558,7.5,12.0,30.2,-0.0,"떡향기","떡향기","84473ed3-bfa2-45e5-a8d4-2f3d06e2a4b1","",1,4,1466],[20039,"chinese",-807.6,3258.39,-0.42012,0.90747,7.5,12.0,15.6,1.4,"황궁쟁반짜장","황궁쟁반짜장","f6d5ea02-67e2-4958-9fef-c5c4b06f4e45","",13,0,1],[31041,"noodle",1626.89,3612.79,-0.94684,-0.3217,7.5,11.2,12.6,1.55,"선비칼국수","선비칼국수","27534116-384e-4c2e-bc56-d4d48e274f5d","",9,0,1],[34035,"kfood",2299.26,2479.83,0.90032,-0.43522,7.5,8.8,12.6,0.06,"제주육백","제주육백","c26760ca-ffb8-46e7-8095-91b953b5e1cd","",28,1,40],[28040,"dessert",1040.62,3432.37,-0.9951,-0.09888,7.5,12.0,12.6,-0.01,"다코르 커피","다코르 커피","74e2e85d-b6bd-4a9e-8209-879aaec07aa8","",64,0,45],[8038,"bbq",-3271.69,3041.74,-0.81126,0.58468,7.5,10.4,33.2,-1.55,"갈비촌","갈비촌","ccb210cf-07ad-4345-8156-8dea515d0c7f","",8,0,50],[8038,"japan",-3287.67,3111.18,0.77952,-0.62637,7.5,12.0,51.2,-0.0,"우마","우마","39514565-9356-45ca-a4b1-84fd12c5ca55","",9,4,45],[11044,"pocha",-2599.61,4294.72,-0.13095,0.99139,7.5,12.0,15.6,-0.01,"보르고","보르고","cafd4ed6-9dae-42d1-8431-51a93a01c0ba","",39,1,16],[33034,"bakery",2034.41,2275.61,-0.4487,-0.89368,7.5,12.0,15.6,1.55,"컨트리 보이","컨트리 보이","d0c8e288-7137-4e95-b85a-1bc0933e40a5","",37,0,1],[37031,"burger",2896.45,1593.1,-0.08664,0.99624,7.5,11.2,21.8,-0.02,"더피자스탠드 The","더피자스탠드 The Pizza Stand","0419de07-d847-4221-9b1d-968c4cce709f","",23,4,164],[12043,"chinese",-2363.03,4152.39,0.3572,-0.93403,7.5,10.4,9.5,0.72,"타이거짬뽕","타이거짬뽕","b2996462-f281-4845-8462-5bacb50f58f2","",54,4,1],[33040,"noodle",2062.12,3400.93,-0.4088,-0.91262,7.5,12.0,17.8,-1.55,"풀향기손수제비","풀향기손수제비","36402815-f246-4287-8bc7-8cf82cc35513","",56,2,25],[30033,"kfood",1374.58,2013.72,0.07662,-0.99706,7.5,9.6,15.6,-1.55,"오다가다","오다가다","a63a5081-15b5-4bb0-860c-2724d681a0e9","",38,0,19]];
const GRC={pole:C('#a7a49b'),pole2:C('#8f8d86'),yel:C('#d9a514'),blk:C('#1d1e20'),arm:C('#6f7678'),ins:C('#5b2f22'),trf:C('#7f8a8c'),trf2:C('#646e70'),box:C('#8d9693'),wire:C('#17181a'),bw:C('#d5d4cc'),bb:C('#1b1c1f'),bl:C('#6f8799'),card:C('#a9865a'),card2:C('#8e6f48'),knot:C('#b9b8b0')};
function grmTube(mb,x,z,y0,y1,r0,r1,n,col,top){for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
    const P=[[x+ca*r0,y0,z+sa*r0,ca,sa],[x+cb*r0,y0,z+sb*r0,cb,sb],[x+cb*r1,y1,z+sb*r1,cb,sb],[x+ca*r1,y1,z+sa*r1,ca,sa]];
    for(const k of [0,2,1,0,3,2]){const q=P[k];mb.p.push(q[0],q[1],q[2]);mb.n.push(q[3],0,q[4]);mb.c.push(col.r,col.g,col.b);mb.u.push(0,0);}
    if(top)for(const q of [[x,y1,z],[x+cb*r1,y1,z+sb*r1],[x+ca*r1,y1,z+sa*r1]]){mb.p.push(q[0],q[1],q[2]);mb.n.push(0,1,0);mb.c.push(top.r,top.g,top.b);mb.u.push(0,0);}}}
function grmBag(mb,x,z,y,r,h,col,seed){const n=7,R=[[0,.80],[.22,1.06],[.55,.92],[.82,.46],[.93,.13],[1.12,.24]],rr=(i,k)=>1+.22*(hash2(seed+i%n,k,31)-.5),c=new THREE.Color();
  for(let k=0;k<5;k++)for(let i=0;i<n;i++){const V=(j,q)=>{const a=j/n*Math.PI*2+seed,w=r*R[q][1]*rr(j,q);return [x+Math.cos(a)*w,y+h*R[q][0]*(q>0&&q<4?rr(j+3,q+9):1),z+Math.sin(a)*w];};
      const A=V(i,k),B=V(i+1,k),D=V(i+1,k+1),E=V(i,k+1);let ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=E[0]-A[0],vy=E[1]-A[1],vz=E[2]-A[2],nx=vy*uz-vz*uy,ny=vz*ux-vx*uz,nz=vx*uy-vy*ux;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
      c.copy(col).multiplyScalar((k===4?1.05:.72+.1*k)*(.86+.28*hash2(seed+i,k,37)));for(const q of [A,D,B,A,E,D]){let ax=(q[0]-x)/r,ay=(q[1]-y-h*.42)/h*1.7,az=(q[2]-z)/r;const m=Math.hypot(ax,ay,az)||1;ax=ax/m*.75+nx*.35;ay=ay/m*.75+ny*.35;az=az/m*.75+nz*.35;const w=Math.hypot(ax,ay,az)||1;mb.p.push(q[0],q[1],q[2]);mb.n.push(ax/w,ay/w,az/w);mb.c.push(c.r,c.g,c.b);mb.u.push(0,0);}}}
function grmI(x,y,s){let h=Math.imul(x,0x9E3779B1)^Math.imul(y,0x85EBCA77)^Math.imul(s,0xC2B2AE3D);h^=h>>>15;h=Math.imul(h,0x2C1B3C6D);h^=h>>>12;h=Math.imul(h,0x297A2D39);h^=h>>>15;return [(h&65535)/65536,(h>>>16)/65536];}
function grmPose(o,l,a,b,cov){const hw=o.w/2,hh=o.h/2,g=(x,y)=>{const q=Math.hypot(x,y);o.gx=x/q;o.gy=y/q;return Math.abs(o.gx)*hw+Math.abs(o.gy)*hh;};o.m=0;
  if(o.k>15){if(l>.55&&!cov){const s=g(a>.5?.75:-.75,b>.6?.66:-.66);o.m=1;o.d0=s-.02-.03*b;o.a=.6+1.1*a;}return o;}
  if(cov||o.k>7&&o.k<12)return o;
  const lift=(s,len,A)=>{o.m=1;o.d0=s-len;o.a=Math.min(2.2,2.2*A/len);};
  if(l<.14)return o;
  if(l<.56)lift(g((a-.5)*.8,-1),o.h*(.17+.27*b),.014+.044*(l-.14)/.42);                        // 아래쪽이 말림
  else if(l<.76)lift(g(b>.5?1:-1,-.15-.5*a),o.w*(.26+.24*a),.014+.04*(l-.56)/.2);              // 옆이 들뜸
  else if(l<.88)lift(g(b>.5?.62:-.62,-.78),o.h*(.2+.14*a),.03+.03*b);                          // 아래 귀퉁이
  else{const s=g(b>.5?.3+.5*a:-.3-.5*a,.85);o.m=2;o.d0=s*(.12+.42*((b*7)%1));o.a=2.84+.16*a;}   // 반쯤 떨어져 늘어짐
  return o;}
const GRMS={P:[],N:[],C:[],U:[],I:[]};
function grmSheet(o){const {P,N,C:K,U,I}=GRMS;P.length=N.length=K.length=U.length=I.length=0;
  const {w,h,k,m}=o,hw=w/2,hh=h/2,ct=Math.cos(o.tilt),st=Math.sin(o.tilt),ux=o.rx*ct,uy=st,uz=o.rz*ct,vx=-o.rx*st,vy=ct,vz=-o.rz*st,nx=-o.rz,nz=o.rx,z0=o.z0||0,vo=o.vo||0,sd=o.sd|0,cyl=o.cyl||0,br=o.br||.92,fd=o.fd===undefined?1:o.fd,tr=o.tr||1;let n=0;
  const put=(x,y,z,a,b,c,kk,s,t,q)=>{if(cyl){const an=x/cyl,r=cyl+z,ca=Math.cos(an),sa=Math.sin(an);x=r*sa;z=r*ca-cyl;const a2=a*ca+c*sa;c=c*ca-a*sa;a=a2;}
    P.push(o.x+ux*x+vx*y+nx*z,o.y+uy*x+vy*y,o.z+uz*x+vz*y+nz*z);N.push(ux*a+vx*b+nx*c,uy*a+vy*b,uz*a+vz*b+nz*c);K.push(q,fd,tr);U.push(100*(kk+1)+10+s,t+vo);return n++;};
  // 들뜨는 쪽(g)으로 줄을 촘촘히 놓는다
  const gx=m?o.gx:0,gy=m?o.gy:-1,V=Math.abs(gy)>=Math.abs(gx),H=V?hh:hw,W=V?hw:hh,ga=V?gy:gx,gb=V?gx:gy,sg=Math.sign(ga),smax=Math.abs(gx)*hw+Math.abs(gy)*hh,kp=m===2?1/.013:m?o.a/Math.max(.004,smax-o.d0):0,arc=m?o.a/kp:0;
  const lv=m===2?[0,arc*.35,arc*.7,arc]:m?(k>15||cyl?[0,arc*.5]:[0,arc*.34,arc*.67]):k>15?[]:[smax],nc=cyl||m===2?3:k>15?1:2,R=lv.length+1,G=[];
  for(let j=0;j<=R;j++)for(let i=0;i<=nc;i++){const c=-W+2*W*i/nc;let r;if(!j)r=-sg*H;else if(j===R)r=sg*H;else r=m?clamp((o.d0+lv[j-1]-gb*c)/ga,-H,H):0;
      const x=V?c:r,y=V?r:c,s=m?x*gx+y*gy-o.d0:0,e=grmI(sd+i*7,j,471),f=grmI(sd+i*7,j,472);let q=[x,y,z0+e[0]*(k>15?.0008:.0028),(e[1]-.5)*.22,(f[0]-.5)*.22,1],th=0;
      if(s>1e-5){th=Math.min(s*kp,o.a);const l=th/kp,al=Math.sin(th)/kp+(s-l)*Math.cos(th),ou=(1-Math.cos(th))/kp+(s-l)*Math.sin(th);q=[x+gx*(al-s),y+gy*(al-s),z0+.001+ou,q[3]*.6-gx*Math.sin(th),q[4]*.6-gy*Math.sin(th),Math.cos(th)];}
      const L=Math.hypot(q[3],q[4],q[5]);G.push({q,x,y,th,a:q[3]/L,b:q[4]/L,c:q[5]/L,f:-1,k:-1});}
  const fr=v=>v.f>=0?v.f:v.f=put(v.q[0],v.q[1],v.q[2],v.a,v.b,v.c,k,v.x/w+.5,v.y/h+.5,br*(1-.1*Math.sin(Math.min(v.th,1.57)))),bk=v=>v.k>=0?v.k:v.k=put(v.q[0],v.q[1],v.q[2],-v.a,-v.b,-v.c,24,v.x/w+.5,v.y/h+.5,.95*(.72+.28*Math.min(1,v.th/2)));
  const cw=(V?sg:-sg)>0,ar=(a,b,c)=>Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x))>2e-6,tri=(F,a,b,c)=>{if(ar(a,b,c))cw!==(F===bk)?I.push(F(a),F(b),F(c)):I.push(F(a),F(c),F(b));};
  for(let j=0;j<R;j++)for(let i=0;i<nc;i++){const a=G[j*(nc+1)+i],b=G[j*(nc+1)+i+1],c=G[(j+1)*(nc+1)+i+1],d=G[(j+1)*(nc+1)+i],lo=Math.min(a.th,b.th,c.th,d.th),hi=Math.max(a.th,b.th,c.th,d.th);
      if(lo<2){tri(fr,a,b,c);tri(fr,a,c,d);}if(hi>.3&&k<16){tri(bk,a,b,c);tri(bk,a,c,d);}}
  const quad=(cx,cy,a,W2,H2,z,kk,q)=>{const c=Math.cos(a),s=Math.sin(a),v=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>put(cx+c*i*W2-s*j*H2,cy+s*i*W2+c*j*H2,z,0,0,1,kk,.5,.5,q));I.push(v[0],v[1],v[2],v[0],v[2],v[3]);};
  if(o.tp)for(const e of [-1,1])if(!(m===2&&Math.sign(gx)===e)&&!(m===1&&V===false&&Math.sign(gx)===e&&smax-o.d0>.12))quad(e*hw*.93,hh*.965,-e*.72,.03,.0095,z0+.0042,25,.8+.3*grmI(sd,e,473)[0]);
  if(o.sh&&!m&&tr<=1&&!(k>7&&k<12))quad(.0022,-.0032,0,hw,hh,z0-.0012,26,1);
  return GRMS;}
function grmPaper(mb,x,y,z,rx,rz,w,h,k,tilt,cyl=0){const i=Math.round(x*50),j=Math.round(z*50)+Math.round(y*50)*131,r=q=>hash2(i,j,460+q),o={x,y,z,rx,rz,w,h,k,tilt,cyl,sd:Math.floor(r(0)*1e6),br:.72+.26*r(1),fd:1-.5*r(2)*r(2)};
  grmPose(o,cyl?.14+.42*r(3):r(3),cyl?.5:r(4),r(5));if(cyl&&o.m&&k<16)o.a*=.6;if(k<16){const c=r(6);if(c>.6)o.tr=1+Math.floor(r(7)*3.99)+(c-.55)*.9;o.tp=!cyl&&r(8)>.35;}
  const S=grmSheet(o);for(const q of S.I){mb.p.push(S.P[q*3],S.P[q*3+1],S.P[q*3+2]);mb.n.push(S.N[q*3],S.N[q*3+1],S.N[q*3+2]);mb.c.push(S.C[q*3],S.C[q*3+1],S.C[q*3+2]);mb.u.push(S.U[q*2],S.U[q*2+1]);}}
function grmWire(mb,a,b,sag,r,seg=5){const c=GRC.wire;let P=a;for(let i=1;i<=seg;i++){const t=i/seg,Q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];const dx=Q[0]-P[0],dy=Q[1]-P[1],dz=Q[2]-P[2],l=Math.hypot(dx,dy,dz)||1;
    for(const [q,e] of [[P,-1],[P,1],[Q,1],[P,-1],[Q,1],[Q,-1]]){mb.p.push(q[0],q[1],q[2]);mb.n.push(dx/l,dy/l,dz/l);mb.c.push(c.r,c.g,c.b);mb.u.push(e,r);}P=Q;}}
function grmStreet(T,ox,oz,K){const cs=T.cs,cb=T.cb;if(!cs||cs.length<8)return;const S=[],G=new Map(),gk=(x,z)=>Math.floor(x/8)*4096+Math.floor(z/8);
  for(let i=0;i+3<cs.length;i+=4){const x0=ox+cs[i]*K,z0=oz+cs[i+1]*K,x1=ox+cs[i+2]*K,z1=oz+cs[i+3]*K,L=Math.hypot(x1-x0,z1-z0);if(L<.02)continue;const o={x0,z0,ux:(x1-x0)/L,uz:(z1-z0)/L,L,x1,z1};S.push(o);
    for(let q=0;q<=L;q+=4){const k=gk(x0+o.ux*q,z0+o.uz*q);let l=G.get(k);if(!l)G.set(k,l=[]);if(l[l.length-1]!==o)l.push(o);}}
  // 길 건너 연석까지의 너비 (도로는 (-uz,ux) 쪽: 연석 옆면 법선과 같다)
  const width=(x,z,ux,uz,sd=1)=>{const lx=-uz*sd,lz=ux*sd;let best=99;for(let q=2;q<=14;q+=4)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=G.get(gk(x+lx*q+a*8,z+lz*q+b*8));if(!l)continue;for(const o of l){if(o.ux*ux+o.uz*uz>-.9)continue;const t=clamp((x-o.x0)*o.ux+(z-o.z0)*o.uz,0,o.L),dx=o.x0+o.ux*t-x,dz=o.z0+o.uz*t-z,d=dx*lx+dz*lz,e=Math.abs(dx*ux+dz*uz);if(d>(sd>0?2:.5)&&e<(sd>0?1.2:2.5)&&d<best)best=d;}}return best;};
  const boxD=(x,z,i)=>{const A=cb[i+4]/10000,c=Math.cos(A),s=Math.sin(A),dx=x-ox-cb[i]*K,dz=z-oz-cb[i+1]*K,u=dx*c-dz*s,v=dx*s+dz*c,w=cb[i+2]*K,l=cb[i+3]*K,qu=clamp(u,-w,w),qv=clamp(v,-l,l);return [Math.hypot(u-qu,v-qv),ox+cb[i]*K+qu*c+qv*s,oz+cb[i+1]*K-qu*s+qv*c];};
  const lamps=CUR?CUR.lamps:[],near=(x,z,d)=>{for(const L of lamps){const lx=L.x!==undefined?L.x:L[0],lz=L.z!==undefined?L.z:L[1];if((lx-x)**2+(lz-z)**2<d*d)return true;}return false;};
  const st=LB('stat'),wr=LB('wire'),done=[];let run=20,prev=null,px=1e9,pz=1e9,np=0;
  for(const o of S){if(Math.hypot(o.x0-px,o.z0-pz)>.3){run=14+hash2(Math.round(o.x0),Math.round(o.z0),211)*12;prev=null;}px=o.x1;pz=o.z1;
    if(o.L<5){run+=o.L;continue;}
    let t=Math.max(3.2,34-run);run+=o.L;
    for(;t<o.L-3.2;){const x=o.x0+o.ux*t,z=o.z0+o.uz*t,ox_=o.uz,oz_=-o.ux;   // 바깥(보도) 쪽
      const W=width(x,z,o.ux,o.uz);if(W<3.4||W>10.5||width(x+o.ux*3,z+o.uz*3,o.ux,o.uz)>11||width(x-o.ux*3,z-o.uz*3,o.ux,o.uz)>11){t+=5;continue;}
      if(width(x,z,o.ux,o.uz,-1)<13||width(x-o.uz*(W+.02),z+o.ux*(W+.02),-o.ux,-o.uz,-1)<13){t+=8;continue;}   // 중앙분리대 · 교통섬은 뺀다
      const X=x+ox_*.24,Z=z+oz_*.24;if(near(X,Z,3)||done.some(q=>(q.X-X)**2+(q.Z-Z)**2<17*17)){t+=4;continue;}
      let hit=false;const nb=[];for(let i=0;i+5<cb.length;i+=6){const dx=ox+cb[i]*K-X,dz=oz+cb[i+1]*K-Z,R=16+Math.max(cb[i+2],cb[i+3])*K*1.5;if(dx*dx+dz*dz>R*R)continue;const d=boxD(X,Z,i);if(d[0]<.4){hit=true;break;}if(d[0]<13)nb.push([d[0],d[1],d[2],cb[i+5]/10]);}
      if(hit||!nb.some(b=>b[0]<9)){t+=4;continue;}
      const h=hash2(Math.round(X*4),Math.round(Z*4),212),h2=hash2(Math.round(X*4),Math.round(Z*4),213),y0=SIDE_H,q={X,Z,s:run-o.L+t,ux:o.ux,uz:o.uz};
      // 기둥: 콘크리트 · 노랑 검정 띠 · 가로대 · 변압기 · 통신함
      grmTube(st,X,Z,y0,y0+.35,.165,.163,8,GRC.pole2);for(let b=0;b<5;b++)grmTube(st,X,Z,y0+.35+b*.24,y0+.59+b*.24,.176,.174,8,b%2?GRC.blk:GRC.yel);
      grmTube(st,X,Z,y0+1.55,y0+9.4,.155,.10,8,GRC.pole,GRC.pole2);
      const arm=(y,l)=>{const a=ox_,b=oz_;st.face(X-a*l+o.ux*.12,y,Z-b*l+o.uz*.12,a,0,b,0,1,0,l*2,.09,GRC.arm);st.face(X+a*l+o.ux*.03,y,Z+b*l+o.uz*.03,-a,0,-b,0,1,0,l*2,.09,GRC.arm);st.face(X-a*l+o.ux*.12,y+.09,Z-b*l+o.uz*.12,a,0,b,-o.ux,0,-o.uz,l*2,.09,GRC.arm);st.face(X-a*l+o.ux*.03,y,Z-b*l+o.uz*.03,a,0,b,o.ux,0,o.uz,l*2,.09,GRC.arm);
        for(const e of [-.9,0,.9])grmTube(st,X+a*l*e+o.ux*.075,Z+b*l*e+o.uz*.075,y+.09,y+.25,.045,.03,5,GRC.ins,GRC.ins);};
      arm(y0+8.7,.85);arm(y0+7.7,.6);
      if(h<.45)for(const e of h<.2?[-1,1]:[1]){grmTube(st,X+ox_*.42*e,Z+oz_*.42*e,y0+6.35,y0+7.3,.24,.24,8,GRC.trf,GRC.trf2);grmTube(st,X+ox_*.42*e,Z+oz_*.42*e,y0+7.3,y0+7.42,.1,.05,6,GRC.ins,GRC.ins);}
      if(h2<.6)st.box(X+o.ux*.27,y0+2.75,Z+o.uz*.27,.26,.5,.26,GRC.box);
      // 감긴 전단지: 높이 · 기울기 · 겹침이 제각각
      const np_=1+Math.floor(h2*6);for(let i=0;i<np_;i++){const a=hash2(i,Math.round(X*8+Z*3),214)*6.283,r1=hash2(i,Math.round(X*8+Z*3),215),r2=hash2(i,Math.round(X*8+Z*3),216),nx=Math.cos(a),nz=Math.sin(a),sk=r2>.6,w=sk?.13:.19,hh=sk?.065:.27,rr=.162+.004*i;
        grmPaper(st,X+nx*rr,y0+1.62+r1*.75+(sk?.1:0),Z+nz*rr,nz,-nx,w,hh,sk?16+Math.floor(r1*7.99):[0,1,4,6,7,8,14,15][Math.floor(r1*7.99)],(r2-.3)*.5*(r1>.8?1.8:.6),rr);}
      addStatic(new Body({shape:'circle',r:.17,x:X,z:Z,h:9,kind:'pole',static:true}));
      // 전선: 같은 길의 앞 전봇대까지 · 가까운 건물로 내려가는 선
      if(prev&&q.s-prev.s<52&&Math.hypot(prev.X-X,prev.Z-Z)<50){const D=Math.hypot(prev.X-X,prev.Z-Z);for(const [e,y,r] of [[-.76,8.95,.011],[0,8.95,.011],[.76,8.95,.011],[.5,7.95,.012]])grmWire(wr,[prev.X+ox_*e,y0+y,prev.Z+oz_*e],[X+ox_*e,y0+y,Z+oz_*e],D*.012+.1*h,r);
        grmWire(wr,[prev.X,y0+5.9,prev.Z],[X,y0+5.9,Z],D*.022,.03);grmWire(wr,[prev.X,y0+5.7,prev.Z],[X,y0+5.8,Z],D*(.03+.012*h2),.018);}
      nb.sort((a,b)=>a[0]-b[0]);for(let i=0;i<Math.min(nb.length,h<.5?3:2);i++){const b=nb[i];if(b[3]<3.2)continue;grmWire(wr,[X,y0+6.3-.2*i,Z],[b[1],Math.min(b[3]-.25,5.6+hash2(i,Math.round(X),217)*1.6),b[2]],.18+.03*b[0],.012,4);}
      // 전봇대 밑 쓰레기: 종량제 봉투 · 검은 봉투 · 상자 (보도 가운데로는 나오지 않는다)
      if(h2>.38){const n=2+Math.floor(h*4.2),sd=h>.5?1:-1;let a=.42;for(let i=0;i<n;i++){const r1=hash2(i,Math.round(X*8-Z*5),218),r2=hash2(i,Math.round(X*8-Z*5),219),r=.17+.09*r1,bx=X+o.ux*sd*(a+r*.7)+ox_*(.14+.1*r2),bz=Z+o.uz*sd*(a+r*.7)+oz_*(.14+.1*r2);
          if(r2>.84){const an=r1*3,c=Math.cos(an)*.5,d=Math.sin(an)*.5,w=.36+.12*r1;st.box(bx,y0+.13,bz,w*.8,.26,w*.6,GRC.card,{top:GRC.card2});}
          else grmBag(st,bx,bz,y0,r,.36+.18*r2,r1<.55?GRC.bw:r1<.88?GRC.bb:GRC.bl,r1*50+i);
          if(i>0&&i%2===0&&r2<.7)grmBag(st,bx-o.ux*sd*.16,bz-o.uz*sd*.16,y0+.3,.17,.3,r2<.4?GRC.bw:GRC.bb,r2*70);a+=r*1.55;}}
      done.push(q);prev=q;if(++np>=26)return;t+=27+h*8;run=0+o.L-t;}
  }}
const TR0=[];
function trSkip(n){while(n-->0)Math.random();}
function trPut(x,y,z,H,sp){const a=Math.round(x*8),b=Math.round(z*8);H*=.9+.22*hash2(a,b,402);
  (CUR?CUR.trees:TR0).push(x,y,z,H,hash2(a,b,401)*6.2832,sp,Math.floor(hash2(a,b,403)*6),hash2(a,b,404));return H;}
function trMix(q,L){let s=0;for(let i=1;i<L.length;i+=2)s+=L[i];q*=s;for(let i=0;i<L.length;i+=2){q-=L[i+1];if(q<0)return L[i];}return L[0];}
const TR_ST=[0,34,3,26,1,22,5,18],TR_PARK=[2,24,1,22,4,20,5,16,0,11,3,7],TR_HILL=[4,46,1,30,2,12,5,12],TR_H=[1,.93,.8,1.08,.98,.82,1];
function trAuto(x,z,s,y0){
  const a=Math.round(x*8),b=Math.round(z*8),q=hash2(a,b,405);let sp,k=8.2,bush=0;
  if(inRealZ(x,z)){sp=trMix(q,TR_PARK);k=8.7;}
  else{const i=bIdx(x),j=bIdx(z),B=i>=0&&j>=0&&i<NB&&j<NB?getBlock(i,j):null,t=B?B.type:'',M=hillAtB(i,j);
    if(M&&t!=='prk'&&t!=='mall'){const g=hash2(Math.floor(x/24),Math.floor(z/24),406);sp=g<.5?trMix(q,TR_HILL):g<.75?(q<.8?4:1):(q<.75?1:5);k=8.6;bush=.5;}   // 언덕: 소나무 숲 · 활엽수 숲이 얼룩덜룩
    else if(t==='mall'){if(y0>2){sp=trMix(q,[5,50,4,28,2,22]);k=5.6;}else{sp=hash2(i>>1,j>>1,407)<.6?1:5;k=y0>SIDE_H+.2?6.8:8;}}
    else if(t==='apt'||t==='aptx'){const G=t==='aptx'&&B.ax?B.ax:B,m=hash2(G.i0??i,G.j0??j,408);sp=q<.74?(m<.55?2:1):q<.9?4:5;k=8.8;}
    else if(t==='park'||t==='lake'||t==='prk'||t==='rvp'){sp=trMix(q,TR_PARK);bush=t==='prk'?0:.45;}
    else if(t==='water'||z>RZ0&&z<RB1+1){sp=[2,1,5,3][Math.floor(hash2(Math.floor(x/210),0,409)*4)];}   // 강변 산책로: 200m 쯤마다 한 종
    else{sp=hash2(i,j>>1,410)<.6?2:1;if(t==='villa'&&q>.7)sp=5;k=7.8;}}   // 골목
  const H=trPut(x,y0,z,k*s*TR_H[sp],sp);
  if(bush&&!(CUR&&CUR.lod)){const h=hash2(a,b,412);if(h<bush){const n=h<bush*.4?2:1;for(let e=0;e<n;e++){const A=hash2(a,b,413+e)*6.2832,r=1.05+.7*hash2(a,b,415+e),bx=x+Math.cos(A)*r,bz=z+Math.sin(A)*r,M=mergeXZ(bx,bz);trPut(bx,M?SIDE_H+hillH(bx,bz,M)-.06:y0,bz,.75+.45*hash2(a,b,417+e),6);}}}
  return H;}
function trStreetSp(rd){return trMix(hash2(rd,3,411),TR_ST);}
const TR_RNS=[3,1,2,5,0,1,5,3],TR_REW=[1,2,3,5,1,0,3,2];
function trReal(T,ox,oz,K){const tr=T.tr,n=Math.floor(tr.length/3),lod=!!(CUR&&CUR.lod);
  for(let i=0;i<n;i++){const X=tr[i*3],Z=tr[i*3+1],x=ox+X*K,z=oz+Z*K,s=tr[i*3+2]/100;if(hilInT(x,z))continue;let dx=0,dz=0,bd=(24/K)**2;
    for(let k=0;k<n;k++){if(k===i)continue;const p=tr[k*3]-X,q=tr[k*3+1]-Z,d=p*p+q*q;if(d<bd&&d>4e4){bd=d;dx=p;dz=q;}}
    const sp=dx||dz?Math.abs(dz)>Math.abs(dx)?TR_RNS[((Math.floor((x-1100)/500)+4)%8+8)%8]:TR_REW[((Math.floor((z-2300)/550)+2)%8+8)%8]:trMix(hash2(X,Z,405),TR_PARK);
    if(!lod)trSkip(42);const H=trPut(x,SIDE_H,z,8.7*s*TR_H[sp],sp);
    if(!lod)addStatic(new Body({shape:'circle',r:0.3*s,x,z,y:0,h:8,kind:'tree',static:true})).tH=H;}
  // 숲 · 산: 소나무 숲과 느티 · 단풍 숲이 덩어리로
  const ft=T.ft;if(ft)for(let i=0;i+2<ft.length;i+=3){const x=ox+ft[i]*K,z=oz+ft[i+1]*K,s=ft[i+2]/100,q=hash2(ft[i],ft[i+1],5),g=hash2(Math.floor(x/34),Math.floor(z/34),419);if(hilIn(x,z))continue;
    const sp=g<.52?(q<.82?4:1):q<.7?1:q<.86?5:4,H=trPut(x,SIDE_H,z,8.4*s*TR_H[sp],sp);if(lod)continue;
    if(hash2(ft[i],ft[i+1],420)<.22){const A=q*41,r=1.1+q;trPut(x+Math.cos(A)*r,SIDE_H,z+Math.sin(A)*r,.8+.5*q,6);}
    addStatic(new Body({shape:'circle',r:0.3*s,x,z,h:8,kind:'tree',static:true})).tH=H;}}
function trFar(Cq){const iN=Math.min(NB-1,Cq.i0+CH-1),jN=Math.min(NB-1,Cq.j0+CH-1);
  for(let i=Cq.i0;i<=iN;i++)for(let j=Cq.j0;j<=jN;j++){if(roadSeg(i,j,0,1)&&!inOldV(i,j))streetTrees(i,j,0,1);if(roadSeg(i,j,1,0)&&!inOldH(i,j))streetTrees(i,j,1,0);}
  if(realChunk(Cq)){const T=REAL.T.get(Cq.ci*1000+Cq.cj);if(T)trReal(T,(Cq.X0+Cq.X1)/2,(Cq.Z0+Cq.Z1)/2,.01);}}
const BED0=[];
var _rvS=_rvS||null;
function rvSites(){if(_rvS)return _rvS;const L=[];
  [[50,'노을한강공원',0],[74,'달빛한강공원',1],[98,'버들한강공원',0]].forEach(([i0,name,flip],q)=>{
    const x0=rc(i0)+lineHW('x',i0),x1=rc(i0+3)-lineHW('x',i0+3),z0=RZ1,z1=rc(80)-lineHW('z',80),S={q,i0,name,flip,x0,x1,z0,z1,W:x1-x0,D:z1-z0,xb0:rc(i0)+brW(i0)+.1,cx:(x0+x1)/2,cz:(z0+z1)/2,lad:[],st:[]};
    for(let n=Math.floor(x0/30)-1;n<=x1/30+1;n++){const s=n*30+11+hash2(n,Math.round(RZ1),91)*8-4;if(s>S.xb0+3&&s<x1-3)S.lad.push(s);}   // 노란 사다리 자리 (src/cold.js cdSpot 과 같은 식): 계단 · 나무가 피한다
    const g=[],use=new Set();for(let k=0;k+1<S.lad.length;k++)g.push([S.lad[k]+3.2,S.lad[k+1]-3.2]);
    for(const u of [150,45,98]){const X=flip?x1-u:x0+u;let b=-1,bd=1e9;g.forEach((v,k)=>{const d=Math.abs((v[0]+v[1])/2-X);if(!use.has(k)&&d<bd){bd=d;b=k;}});if(b<0)continue;use.add(b);const t={x0:g[b][0],x1:g[b][1],cx:(g[b][0]+g[b][1])/2};if(!S.st.length)S.dk={x:t.cx};S.st.push(t);}
    L.push(S);});return _rvS=L;}
function rvAtB(i,j){if(j!==79)return null;for(const S of rvSites())if(i>=S.i0&&i<S.i0+3)return S;return null;}
function rvNoRoad(i,j,di,dj){if(j!==79)return false;for(const S of rvSites())if(dj===1?i>S.i0&&i<S.i0+3:i>=S.i0&&i<S.i0+3)return true;return false;}
function rvPlan(S){if(S.R)return S;const E=S.D,X=u=>S.flip?S.x1-u:S.x0+u,Z=v=>S.z0+v,A=a=>S.flip?-a:a,h=(k,s)=>hash2(S.i0*7+k,s,97),R=S.R=[];
  const add=(k,u0,v0,u1,v1)=>{const a=X(u0),b=X(u1),r={k,x0:Math.min(a,b),x1:Math.max(a,b),z0:Z(v0),z1:Z(v1)};r.x=(r.x0+r.x1)/2;r.z=(r.z0+r.z1)/2;R.push(r);S[k]=S[k]||r;return r;};
  add('walk',0,9.6,S.W,13);add('bike',0,13.9,S.W,17.3);add('walk2',4,60.5,S.W-4,63.5);add('w1',0,17.3,4,E-3);add('w2',S.W-4,17.3,S.W,E-3);add('c1',46,17.3,49,60.5);add('c2',111,17.3,115.4,E-3);add('c3',168,17.3,171,60.5);
  add('court',10,22,38,37);add('gym',53,21.5,66,31);add('plaza',80,43.5,111,60.5);add('store',86,49,100,57.5);add('toilet',122,49.5,132,56.5);add('tpave',115.4,46,136,60.5);add('booth',117,30,120,33);
  add('deliv',118,E-10.5,131,E-3);add('bk1',90,E-8,102,E-3);add('bk2',144,17.3,158,20.5);add('rack',22,17.3,33,20.2);add('walkE',0,E-3,S.W,E);
  S.seats=[];S.mats=[];S.tents=[];S.tables=[];const seat=(x,z,a,y,k)=>S.seats.push({x,z,a,y:y===undefined?.15:y,k:k||'chair'});
  // 돗자리 · 텐트 · 캠핑 의자: 잔디밭 두 곳에 칸마다 하나
  let n=0;for(const [u0,nu] of [[70,3],[125,3]])for(let i=0;i<nu;i++)for(let j=0;j<2;j++){n++;const u=u0+6.6+i*13.4+(h(n,1)-.5)*4,v=26+j*10.6+(h(n,2)-.5)*3,x=X(u),z=Z(v),a=A(Math.PI+(h(n,3)-.5)*1.1),c=Math.cos(a),s=Math.sin(a),W=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];
    if(u0===125&&i===0&&j===0){S.rent={x,z,a};continue;}   // 빌리는 돗자리 자리 (비워 둔다)
    const tent=h(n,4)<.45,m={x,z,a,tent,k:n,c:Math.floor(h(n,5)*5)};S.mats.push(m);
    if(tent){const [cx,cz]=W(1.5,.9);m.ch=[[cx,cz,a+.25]];}else m.ch=[[...W(-.55,.35),a-.2],[...W(.55,.35),a+.2]];for(const q of m.ch)seat(q[0],q[1],q[2]);}
  for(const u of [83,103,107.5])for(const v of [46.2]){const x=X(u),z=Z(v);const T={x,z,ch:[]};S.tables.push(T);for(let k=0;k<3;k++){const a=k*2.094+.5+u,cx=x+Math.sin(a)*1.02,cz=z+Math.cos(a)*1.02;T.ch.push([cx,cz,a+Math.PI]);seat(cx,cz,a+Math.PI);}}
  // 벤치 (강을 보고): [x,z,a]
  S.bench=[];const inSt=(x,m)=>S.st.some(t=>x>t.x0-m&&x<t.x1+m),nl=(x,m)=>S.lad.every(l=>Math.abs(l-x)>m);
  for(let u=12;u<S.W-8;u+=15){const x=X(u);if(x>S.xb0+3&&!inSt(x,1.8)&&nl(x,2))S.bench.push([x,Z(7.4),Math.PI]);}
  for(let u=16;u<S.W-8;u+=24){const x=X(u);if(R.some(r=>/plaza|tpave|c\d/.test(r.k)&&x>r.x0-1.6&&x<r.x1+1.6))continue;S.bench.push([x,Z(59.6),Math.PI]);}
  S.bench.forEach((b,k)=>{if(h(k,9)<.6)seat(b[0]+(h(k,10)<.5?-.5:.5),b[1]-.07,b[2]);});
  // 물가 계단에 걸터앉는 자리
  S.st.forEach((t,q)=>{for(let k=0;k<4;k++){const st=1+Math.floor(h(q*9+k,12)*5),x=lerp(t.x0+2,t.x1-2,(k+.2+h(q*9+k,13)*.6)/4);seat(x,RZ1+9-1.125*(st+1)+.2,Math.PI,.15-.34*(st+1)-.36,'step');if(h(q*9+k,14)<.4)seat(x+.75,RZ1+9-1.125*(st+1)+.2,Math.PI,.15-.34*(st+1)-.36,'step');}});
  // 나무: 큰길 쪽 두 줄 · 양옆 · 잔디 곳곳 (시설 · 길 · 사다리를 피한다)
  S.trees=[];const ok=(x,z,m)=>x>S.x0+1.4&&x<S.x1-1.4&&!R.some(r=>x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m)&&!S.mats.some(q=>Math.hypot(q.x-x,q.z-z)<4.4)&&Math.hypot(S.rent.x-x,S.rent.z-z)>4&&!S.bench.some(q=>Math.hypot(q[0]-x,q[1]-z)<1.8);
  const tree=(u,v,s,m=1.3)=>{const x=X(u),z=Z(v);if(ok(x,z,m)&&(v>9.5||x>S.xb0+2&&!inSt(x,2)&&nl(x,3)))S.trees.push([x,z,s]);};
  for(let u=6;u<S.W-3;u+=9.5)tree(u,E-7.4+(h(u|0,20)-.5)*1.5,.95+h(u|0,21)*.35);for(let u=10;u<S.W-3;u+=14)if(u<114||u>134)tree(u,66.6,.9+h(u|0,22)*.3);   // 배달 존 간판 앞은 비운다
 
  for(let v=24;v<58;v+=8.5){tree(5.7,v,1);tree(S.W-5.7,v,1.05);}for(let u=8;u<S.W-4;u+=13)tree(u,5+(h(u|0,23)-.5),.72+h(u|0,24)*.2,1);
  for(let k=0;k<26;k++)tree(6+h(k,25)*(S.W-12),40+h(k,26)*18,.8+h(k,27)*.5,2.2);
  S.lamps=[];for(let u=14;u<S.W-4;u+=25)S.lamps.push([X(u),Z(13.45),Math.PI]);for(let u=8;u<S.W-4;u+=30)if(!(u>108&&u<118))S.lamps.push([X(u),Z(64.1),Math.PI]);for(const v of [26,40])S.lamps.push([X(110.4),Z(v),A(Math.PI/2)]);S.lamps.push([X(9),Z(29.5),A(Math.PI/2)],[X(51.6),Z(26),A(Math.PI/2)]);
  S.board=[[X(109.6),Z(19.6),Math.PI],[X(109.6),Z(E-4.4),0]];S.tap=[[X(50.4),Z(19.6)],[X(118.2),Z(58.6)]];S.hoop=[[S.court.x0+1.1,S.court.z,Math.PI/2],[S.court.x1-1.1,S.court.z,-Math.PI/2]];
  S.ram=[S.store.x+(S.flip?-1:1)*4.4,S.store.z0-.42];S.hutP=[S.dk.x+(S.flip?-1:1)*8.1,RZ1-2.95,S.flip?Math.PI/2:-Math.PI/2];
  S.X=X;S.Z=Z;S.gate=[X(113),Z(E-1.5)];return S;}
function rvInk(mb,L,x,z,ang,sc,w,y,col){const ux=Math.sin(ang),uz=Math.cos(ang),rx=-uz,rz=ux;for(const s of L)for(let i=0;i+1<s.length;i++){let ax=x+(rx*s[i][0]+ux*s[i][1])*sc,az=z+(rz*s[i][0]+uz*s[i][1])*sc,bx=x+(rx*s[i+1][0]+ux*s[i+1][1])*sc,bz=z+(rz*s[i+1][0]+uz*s[i+1][1])*sc;const l=Math.hypot(bx-ax,bz-az)||1,dx=(bx-ax)/l,dz=(bz-az)/l,e=w*.35;
    ax-=dx*e;az-=dz*e;mb.face(ax-dz*w/2,y,az+dx*w/2,dx,0,dz,dz,0,-dx,l+e*2,w,col);}}
function rvGlyph(){const ring=(cx,cy,r)=>{const p=[];for(let k=0;k<=12;k++)p.push([cx+Math.cos(k/12*6.283)*r,cy+Math.sin(k/12*6.283)*r]);return p;},O=(L,ox,oy,s)=>L.map(l=>l.map(p=>[p[0]*s+ox,p[1]*s+oy]));
  const ja=[[[.02,.9],[.56,.9]],[[.29,.9],[.02,.2]],[[.3,.6],[.57,.2]],[[.74,1],[.74,0]],[[.74,.52],[.99,.52]]],jn=[[[.02,.96],[.5,.96]],[[.26,.96],[.02,.5]],[[.27,.76],[.5,.5]],[[.84,1],[.84,.34]],[[.58,.72],[.84,.72]],[[.2,.28],[.2,.02],[.92,.02]]],ge=[[[.02,.88],[.5,.88],[.44,.5],[.1,.1]],[[.86,1],[.86,0]],[[.58,.5],[.86,.5]]];
  return {bike:[ring(-.55,.33,.33),ring(.55,.33,.33),[[-.55,.33],[-.22,.8],[.36,.8],[-.08,.33],[-.55,.33]],[[-.08,.33],[-.26,.95]],[[-.4,.95],[-.12,.95]],[[.55,.33],[.33,.98],[.52,1.05]]],text:[...O(ja,-1.75,0,1.05),...O(jn,-.52,0,1.05),...O(ge,.72,0,1.05)],arrow:[[[0,0],[0,1.5]],[[-.38,1],[0,1.5],[.38,1]]]};}
function rvTri(mb,a,b,c,col){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;for(const p of [a,b,c]){mb.p.push(...p);mb.n.push(nx/l,ny/l,nz/l);mb.c.push(col.r,col.g,col.b);mb.u.push(0,0);if(mb.e)mb.e.push(mb.ev);}}
function rvAtXf(mb,x,z,a,y0=.15){const c=Math.cos(a),s=Math.sin(a);return {b:(lx,y,lz,w,h,d,col,rx=0,rz=0,ry=0)=>mb.geom(new THREE.BoxGeometry(w,h,d),M4(x+lx*c+lz*s,y0+y,z-lx*s+lz*c,a+ry,rx,rz),col),
  c:(lx,y,lz,r0,r1,h,col,seg=10,rx=0,rz=0)=>mb.geom(new THREE.CylinderGeometry(r0,r1,h,seg),M4(x+lx*c+lz*s,y0+y,z-lx*s+lz*c,a,rx,rz),col),p:(lx,y,lz)=>[x+lx*c+lz*s,y0+y,z-lx*s+lz*c]};}
function rvChair(q,lx,lz,ra,col,fr){const c=Math.cos(ra),s=Math.sin(ra),L=(x,y,z,w,h,d,k,rx)=>q.b(lx+x*c+z*s,y,lz-x*s+z*c,w,h,d,k,rx||0,0,ra);L(0,.4,0,.5,.045,.46,col);L(0,.67,-.27,.5,.52,.04,col,-.22);for(const x of [-.25,.25]){L(x,.2,.18,.03,.42,.03,fr);L(x,.2,-.2,.03,.42,.03,fr);L(x,.6,-.02,.045,.03,.44,fr);}}
function rvSolid(x,z,hw,hl,h,kind,y=0){addStatic(new Body({shape:'box',hw,hl,x,z,y,h,kind,static:true}));}
function rvGenBlock(B){const S=rvPlan(B.rv),lod=!!(CUR&&CUR.lod);if(lod)CUR.statTo='lod';
  const cx0=B.i===S.i0?S.x0:rc(B.i),cx1=B.i===S.i0+2?S.x1:rc(B.i+1),st=LB('stat',B.cx,B.cz),H=SIDE_H,own=x=>x>=cx0&&x<cx1,s4=1/2.6,E=S.D,Z=S.Z;
  const K={red:C('#9c4a3b'),line:C('#eceae2'),yel:C('#e3b33a'),pave:C('#c4c3bf'),paveD:C('#a9a49a'),deck:C('#8a6a48'),court:C('#2f6a86'),key:C('#a5583c'),rub:C('#6f8f4e'),rub2:C('#c97a3a'),stone:C('#c9c3b6'),wood:C('#7b5433'),steel:C('#5e666d'),dark:C('#23262b'),white:C('#e9ecee'),org:C('#e0742c')};
  const fl=(x0,z0,x1,z1,y,ly,col)=>{x0=Math.max(x0,cx0);x1=Math.min(x1,cx1);if(x1-x0<.01||z1-z0<.01)return;if(ly==='grass')LB('grass',B.cx,B.cz).face(x0,y,z1,1,0,0,0,0,-1,x1-x0,z1-z0,col||WHITE,1/8,1/8,x0/8,-z1/8);else if(ly==='side')LB('side',B.cx,B.cz).face(x0,y,z1,1,0,0,0,0,-1,x1-x0,z1-z0,col||WHITE,s4,s4,x0*s4,-z1*s4);else st.flat(x0,z0,x1,z1,y,col);};
  // 잔디 바탕 (다리 옆 · 계단 구멍을 비우고)
  const xa=Math.max(cx0,S.xb0),holes=S.st.map(t=>[t.x0,t.x1]);for(const [a,b] of runPieces(xa,cx1,holes)){fl(a,RZ1+1.1,b,RZ1+9,H,'grass');fl(a,RZ1,b,RZ1+1.1,H+.004,'stat',K.stone);}
  fl(xa,RZ1+9,cx1,RB1,H,'grass');fl(cx0,RB1,cx1,S.z1,H,'grass');
  // 연석
  if(cx0===S.x0){st.face(cx0,0,RB1,0,0,1,0,1,0,S.z1-RB1,H,COL.curb);st.face(S.xb0,0,RB1,-1,0,0,0,1,0,S.xb0-S.x0,H,COL.curb);}if(cx1===S.x1)st.face(cx1,0,S.z1,0,0,-1,0,1,0,S.z1-RB1,H,COL.curb);st.face(cx0,0,S.z1,1,0,0,0,1,0,cx1-cx0,H,COL.curb);
  // 길 · 바닥
  const y1=H+.02,y2=H+.04,Rr=(r,ly,col,y=y1)=>fl(r.x0,r.z0,r.x1,r.z1,y,ly,col),w0=S.walk,bk=S.bike;
  Rr(w0,'side',K.pave);Rr(bk,'stat',K.red);Rr(S.walk2,'side',K.pave);for(const k of ['c1','c2','c3'])Rr(S[k],'side',K.pave);Rr(S.walkE,'side');Rr(S.w1,'side');Rr(S.w2,'side');Rr(S.plaza,'side',K.paveD);Rr(S.tpave,'side',K.paveD);
  Rr(S.court,'stat',K.court);Rr(S.gym,'stat',K.rub);Rr(S.deliv,'side',K.paveD);Rr(S.bk1,'side',K.pave);Rr(S.bk2,'side',K.pave);Rr(S.rack,'side',K.pave);for(const k of ['c1','c2','c3']){fl(S[k].x0,w0.z1,S[k].x1,bk.z0,y1,'side',K.pave);fl(S[k].x0,bk.z0,S[k].x1,bk.z1,H+.03,'stat',C('#8f7a70'));}
  fl(cx0,bk.z0+.1,cx1,bk.z0+.2,y2,'stat',K.line);fl(cx0,bk.z1-.2,cx1,bk.z1-.1,y2,'stat',K.line);
  if(!lod){const zc=(bk.z0+bk.z1)/2;for(let x=Math.ceil(cx0/3)*3;x<cx1;x+=3)if(x<S.c2.x0-1.6||x>S.c2.x1+.2)fl(x,zc-.05,x+1.5,zc+.05,y2,'stat',K.yel);
    const G=rvGlyph();for(let k=0,x=S.x0+18;x<S.x1-8;x+=36,k++){if(!own(x)||x>S.c2.x0-6&&x<S.c2.x1+6)continue;const e=zc+.85,w=zc-.85;rvInk(st,k%2?G.text:G.bike,x-.5,k%2?e:e,Math.PI/2,k%2?.42:.8,k%2?.07:.09,y2+.004,K.line);rvInk(st,G.arrow,x+1.6,e,Math.PI/2,.8,.12,y2+.004,K.line);
      rvInk(st,k%2?G.bike:G.text,x+.5,w,-Math.PI/2,k%2?.8:.42,k%2?.09:.07,y2+.004,K.line);rvInk(st,G.arrow,x-1.6,w,-Math.PI/2,.8,.12,y2+.004,K.line);}
    // 농구장 선
    const c=S.court,L=(a,b,d,e)=>fl(a,b,d,e,y2,'stat',K.line);if(c.x1>cx0&&c.x0<cx1){L(c.x0+.5,c.z0+.5,c.x1-.5,c.z0+.58);L(c.x0+.5,c.z1-.58,c.x1-.5,c.z1-.5);L(c.x0+.5,c.z0+.5,c.x0+.58,c.z1-.5);L(c.x1-.58,c.z0+.5,c.x1-.5,c.z1-.5);L(c.x-.04,c.z0+.5,c.x+.04,c.z1-.5);
      const arc=(x,z,r,a0,a1)=>{const p=[];for(let k=0;k<=20;k++){const a=a0+(a1-a0)*k/20;p.push([Math.cos(a)*r,Math.sin(a)*r]);}if(own(x))rvInk(st,[p],x,z,0,1,.08,y2,K.line);};arc(c.x,c.z,1.8,0,6.284);
      for(const s of [-1,1]){const e=s<0?c.x0+.58:c.x1-.58,q=e-s*5.8,a=Math.min(e,q),b=Math.max(e,q);fl(a,c.z-2.45,b,c.z+2.45,H+.03,'stat',K.key);L(a,c.z-2.45,b,c.z-2.37);L(a,c.z+2.37,b,c.z+2.45);L(q-.04,c.z-2.45,q+.04,c.z+2.45);
        const hx=e-s*1.0;arc(hx,c.z,6.2,s<0?-Math.PI/2:Math.PI/2,s<0?-Math.PI*1.5:-Math.PI/2);}}
    // 운동기구 마당 · 배달 존 바닥 무늬
    const g=S.gym;fl(g.x0+.4,g.z0+.4,g.x1-.4,g.z0+.6,y2,'stat',K.rub2);fl(g.x0+.4,g.z1-.6,g.x1-.4,g.z1-.4,y2,'stat',K.rub2);
    const d=S.deliv;for(const [a,b,e,f] of [[d.x0+.3,d.z0+.3,d.x1-.3,d.z0+.5],[d.x0+.3,d.z1-.5,d.x1-.3,d.z1-.3],[d.x0+.3,d.z0+.3,d.x0+.5,d.z1-.3],[d.x1-.5,d.z0+.3,d.x1-.3,d.z1-.3]])fl(a,b,e,f,y2,'stat',K.org);}
  // 편의점: 상자 건물 + 넓은 처마 + 나무 마루
  if(own(S.store.x)){const b=S.store,w=b.x1-b.x0,l=b.z1-b.z0;st.box(b.x,H+1.9,b.z,w,3.8,l,K.white);st.box(b.x,H+.25,b.z,w+.06,.5,l+.06,C('#7d858c'));st.box(b.x,H+3.95,b.z-.5,w+1,.34,l+2.2,C('#2c3a44'));st.box(b.x,H+3.3,b.z0-.07,w-.2,.86,.12,C('#17687a'));
    st.box(b.x,H+.05,b.z0-1.6,w+.6,.1,3.1,K.deck);if(!lod){for(const s of [-1,1])st.box(b.x+s*(w/2+.2),H+1.95,b.z0-1.35,.14,3.8,.14,C('#2c3a44'));for(let k=0;k<3;k++)st.box(b.x+(k-1)*4.2,H+4.4,b.z+1,1.6,.6,1.1,C('#aeb4b8'));}
    rvSolid(b.x,b.z,w/2,l/2,4.2,'bldg');}
  // 작은 불빛: 편의점 처마 전구 줄 · 텐트 랜턴 · 계단 끝과 부두 끝의 낮은 등 (이미 있는 glow 층)
  if(!lod){const gl=LB('glow',B.cx,B.cz),wm=new THREE.Color(1.5,1.0,.52),so=new THREE.Color(.9,.66,.4),bulb=(x0,z0,x1,z1,y,n)=>{for(let k=0;k<n;k++){const t=(k+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t),v=y-.32*(1-Math.pow(t*2-1,2));if(!own(x))continue;st.box(x,v+.07,z,.02,.08,.02,K.dark);gl.box(x,v,z,.08,.09,.08,wm);}};
    if(own(S.store.x)){const b=S.store,w=(b.x1-b.x0)/2+.2;bulb(b.x-w,b.z0-1.45,b.x+w,b.z0-1.45,H+3.6,17);gl.box(b.x,H+3.76,b.z0-.6,w*1.7,.03,.12,new THREE.Color(1.3,1.25,1.1));}
    if(own(S.booth.x))bulb(S.booth.x,S.booth.z-1.3,S.booth.x,S.booth.z+1.3,H+2.35,6);
    for(const m of S.mats)if(m.tent&&own(m.x)){const c=Math.cos(m.a),s=Math.sin(m.a),lx=1.5,lz=-.1,x=m.x+lx*c+lz*s,z=m.z-lx*s+lz*c;st.box(x,H+.06,z,.13,.04,.13,K.dark);gl.box(x,H+.15,z,.1,.14,.1,wm);st.box(x,H+.24,z,.13,.04,.13,K.dark);}
    for(const t of S.st)for(const x of [t.x0+.05,t.x1-.05])if(own(x))for(let k=0;k<4;k++)gl.box(x,.15-.34*(k*2+1)+.16,RZ1+9-1.125*(k*2+.5),.04,.05,.3,so);
    if(own(S.dk.x))for(const o of [-9.3,-3.1,3.1,9.3])gl.box(S.dk.x+o,-2.45+2.08,RZ1-12.2,.16,.07,.16,wm);}
  // 화장실
  if(own(S.toilet.x)){const b=S.toilet,w=b.x1-b.x0,l=b.z1-b.z0;st.box(b.x,H+1.6,b.z,w,3.2,l,C('#b9805f'));st.box(b.x,H+3.3,b.z,w+1,.24,l+1.2,C('#4a4f55'));for(const s of [-1,1]){st.box(b.x+s*2.6,H+1.1,b.z0-.03,1.3,2.2,.08,C('#2a2622'));st.box(b.x+s*2.6,H+2.75,b.z0-.04,2.6,.4,.1,s<0?C('#2b62b0'):C('#c0392b'));}st.box(b.x,H+1.1,b.z0-.75,.16,2.2,1.5,C('#d8cfc2'));for(const s of [-1,1])for(let k=0;k<2;k++)st.box(b.x+s*(1.3+k*2.6),H+2.5,b.z1+.02,1,.45,.06,C('#5d7680'));
    rvSolid(b.x,b.z,w/2,l/2,3.4,'bldg');rvSolid(b.x,b.z0-.75,.1,.75,2.2,'wall');}
  if(lod){CUR.statTo=null;return;}
  // ---- 가까이서만 ----
  for(const q of S.trees)if(own(q[0]))addTree(q[0],q[1],q[2]);for(const q of S.lamps)if(own(q[0]))addLamp(q[0],q[1],q[2]);
  for(const [x,z,a] of S.bench)if(own(x)){const q=rvAtXf(st,x,z,a);q.b(0,.42,0,1.9,.07,.46,K.wood);q.b(0,.72,-.24,1.9,.36,.05,K.wood,-.15);for(const s of [-.8,.8])q.b(s,.2,0,.08,.42,.42,K.steel);rvSolid(x,z,.95,.28,.9,'bench');}
  const TC=['#d8483a','#2f6fb0','#e0a02c','#3f8f5a','#b0579a'].map(c=>C(c)),TD=TC.map(c=>c.clone().multiplyScalar(.62));
  for(const m of S.mats)if(own(m.x)){const q=rvAtXf(st,m.x,m.z,m.a);if(m.tent){const c=TC[m.c],d=TD[m.c],w=1.15,l=1.05,h=1.3,p=(x,y,z)=>q.p(x,y,z);   // 작은 천막: 앞이 트인 세모 지붕
      for(const [s,k] of [[1,c],[-1,d]]){const a=p(s*w,.03,-l),b=p(s*w,.03,l),t0=p(0,h,-l),t1=p(0,h,l);if(s>0){rvTri(st,b,a,t0,k);rvTri(st,b,t0,t1,k);rvTri(st,a,b,t1,d);rvTri(st,a,t1,t0,d);}else{rvTri(st,a,b,t1,k);rvTri(st,a,t1,t0,k);rvTri(st,b,a,t0,d);rvTri(st,b,t0,t1,d);}}
      rvTri(st,p(w,.03,-l),p(-w,.03,-l),p(0,h,-l),d);rvTri(st,p(-w,.03,-l),p(w,.03,-l),p(0,h,-l),d);q.b(0,.05,0,2.1,.05,2,C('#6d7a86'));q.b(-.3,.12,-.2,.6,.12,1.5,C('#d9d2c4'));rvSolid(m.x,m.z,.9,.9,1.2,'crate');
      const e=q.b;const [cx,cz,ca]=m.ch[0];rvChair(rvAtXf(st,cx,cz,ca),0,0,0,TC[(m.c+2)%5],K.dark);}
    else{const c=TC[m.c],i=m.c%2;q.b(0,.015,0,2.6,.03,2.2,c);for(let k=-2;k<=2;k++)q.b(k*.52,.033,0,.1,.012,2.16,i?K.line:TD[(m.c+1)%5]);q.b(0,.034,1.02,2.56,.012,.08,K.line);q.b(0,.034,-1.02,2.56,.012,.08,K.line);
      q.b(.95,.18,-.65,.5,.32,.36,C('#e8eef2'));q.b(.95,.35,-.65,.52,.05,.38,C('#2f6fb0'));q.c(0,.27,.85,.26,.26,.03,K.wood);q.c(0,.14,.85,.03,.03,.26,K.dark,6);q.c(-.08,.35,.85,.035,.035,.13,TC[0],8);q.c(.1,.33,.8,.04,.03,.09,K.white,8);
      for(const [cx,cz,ca] of m.ch)rvChair(rvAtXf(st,cx,cz,ca),0,0,0,TC[(m.c+1+i)%5],K.dark);}}
  for(const T of S.tables)if(own(T.x)){const q=rvAtXf(st,T.x,T.z,0);q.c(0,.7,0,.48,.48,.04,K.white,16);q.c(0,1.2,0,.03,.03,2.4,K.steel,6);q.c(0,.04,0,.3,.34,.08,K.dark,12);q.c(0,2.35,0,.06,1.35,.42,T.x%2>1?TC[0]:TC[1],10);q.c(0,2.13,0,1.34,1.34,.02,K.white,10);for(const [cx,cz,ca] of T.ch)rvChair(rvAtXf(st,cx,cz,ca),0,0,0,K.white,K.white);addStatic(new Body({shape:'circle',r:.42,x:T.x,z:T.z,h:.8,kind:'crate',static:true}));}
  // 라면 기계 두 대 (편의점 옆 처마 밑) · 분리수거함
  {const b=S.store,[x,z]=S.ram;if(own(b.x)){const q=rvAtXf(st,x,z,Math.PI);q.b(0,.45,0,2.6,.9,.6,C('#4a5259'));q.b(0,.92,0,2.7,.05,.7,C('#c9ced2'));for(const s of [-.65,.65]){q.b(s,1.12,-.05,.62,.36,.46,C('#d8dcdf'));q.b(s,1.16,.19,.5,.2,.02,C('#22272c'));q.c(s,.965,.12,.15,.13,.05,C('#3a3f45'),14);q.b(s+.22,1.36,-.05,.1,.12,.1,C('#d8483a'));}rvSolid(x,z,1.35,.32,1.4,'crate');
      const q2=rvAtXf(st,b.x-(S.flip?-1:1)*8.6,b.z0+.6,Math.PI);['#2f6fb0','#3f8f5a','#e0a02c'].forEach((c,k)=>{q2.b(k*.62-.62,.5,0,.56,1,.56,C(c));q2.b(k*.62-.62,1.03,0,.58,.06,.58,K.dark);});rvSolid(b.x-(S.flip?-1:1)*8.6,b.z0+.6,.95,.3,1.1,'crate');}}
  // 돗자리 대여 천막
  if(own(S.booth.x)){const b=S.booth,q=rvAtXf(st,b.x,b.z,S.flip?Math.PI/2:-Math.PI/2);q.b(0,.5,.7,2.6,1,.5,C('#d9c9a4'));q.b(0,1.02,.7,2.7,.05,.62,K.wood);for(const s of [-1.3,1.3])for(const t of [-1.1,1.1])q.b(s,1.25,t,.07,2.5,.07,K.white);for(let k=0;k<6;k++)q.b(-1.25+k*.5,2.55,0,.5,.1,2.7,k%2?K.white:C('#e0742c'));for(let k=0;k<6;k++)q.b(-1.25+k*.5,2.38,1.36,.5,.3,.05,k%2?K.white:C('#e0742c'));for(let k=0;k<7;k++)q.c(-1+k*.33,.32,-.5,.11,.11,1.0,TC[k%5],8,Math.PI/2);rvSolid(b.x,b.z,1.4,1.4,2.4,'crate');}
  // 운동기구 다섯
  {const g=S.gym,zz=g.z,P=(k,f)=>{const x=g.x0+1.6+k*(g.x1-g.x0-3.2)/4;if(own(x)){f(rvAtXf(st,x,zz,0));addStatic(new Body({shape:'circle',r:.32,x,z:zz,h:1.6,kind:'rail',static:true}));}},Y=C('#e2b52e'),G1=C('#2f7f6a'),SS=C('#b9c0c5');
    P(0,q=>{for(const s of [-1,1])q.c(s,1.15,0,.045,.045,2.3,G1,8);q.c(0,2.28,0,.03,.03,2.1,SS,8,0,Math.PI/2);q.c(0,1.7,0,.02,.02,2,SS,8,0,Math.PI/2);});
    P(1,q=>{q.c(0,.06,0,.09,.12,.12,G1);q.c(0,.65,0,.05,.05,1.3,G1,8);q.c(0,1.3,0,.03,.03,1,Y,8,0,Math.PI/2);for(const s of [-.7,.7]){q.c(s,.14,0,.24,.24,.05,Y,14);q.c(s,.07,0,.05,.05,.14,G1,8);}});
    P(2,q=>{for(const s of [-.55,.55])q.c(s,.7,0,.045,.045,1.4,G1,8);q.c(0,1.38,0,.035,.035,1.2,SS,8,0,Math.PI/2);for(const s of [-.2,.2]){q.b(s,.8,s*.6,.04,1.1,.04,Y,-s*1.1);q.b(s,.27,s*1.3,.15,.04,.36,G1);}});
    P(3,q=>{q.b(0,.42,0,.42,.07,1.6,Y,.26);for(const t of [-.65,.65])q.c(0,.2+t*-.14,t,.04,.04,.45-t*.26,G1,8);q.c(0,.72,-.72,.03,.03,.56,SS,8,0,Math.PI/2);});
    P(4,q=>{q.c(0,1.0,-.5,.06,.07,2,G1,10);q.b(0,1.9,-.15,.07,.07,1,Y);q.c(0,1.72,.3,.02,.02,.9,SS,8,0,Math.PI/2);q.b(0,.5,.15,.42,.06,.42,Y);q.c(0,.25,.15,.04,.04,.5,G1,8);});}
  // 농구 골대
  for(const [x,z,a] of S.hoop)if(own(x)){const q=rvAtXf(st,x,z,a);q.c(0,1.75,0,.09,.11,3.5,C('#3b4a5a'),10);q.b(0,.45,0,.34,.9,.34,C('#d8483a'));q.b(0,3.42,.5,.1,.1,1.1,C('#3b4a5a'));q.b(0,3.0,.4,.06,.06,1.0,C('#3b4a5a'),-.75);q.b(0,3.5,1.05,1.8,1.05,.05,K.white);q.b(0,3.32,1.085,.6,.45,.02,C('#d8483a'));q.b(0,3.32,1.092,.5,.35,.02,K.white);
    st.geom(new THREE.TorusGeometry(.23,.018,6,18),M4(...q.p(0,3.05,1.34),0,Math.PI/2),C('#e2601f'));for(let k=0;k<10;k++){const t=k/10*6.283;q.b(Math.cos(t)*.18,2.86,1.34+Math.sin(t)*.18,.012,.38,.012,K.line,Math.sin(t)*.22,-Math.cos(t)*.22);}
    addStatic(new Body({shape:'circle',r:.24,x,z,h:3.4,kind:'rail',static:true}));}
  // 안내판 · 음수대 · 자전거 거치대 · 배달 존 표지
  for(const [x,z,a] of S.board)if(own(x)){const q=rvAtXf(st,x,z,a);for(const s of [-1.25,1.25])q.b(s,1.1,0,.1,2.2,.1,K.wood);q.b(0,1.45,0,2.5,1.4,.07,C('#3c4a3c'));q.b(0,2.28,0,2.9,.08,.5,K.wood);rvSolid(x,z,1.3,.12,2.2,'rail');}
  for(const [x,z] of S.tap)if(own(x)){const q=rvAtXf(st,x,z,0);q.c(0,.42,0,.17,.22,.84,C('#9aa3a8'),12);q.c(0,.87,0,.27,.2,.08,C('#c9d0d4'),16);q.c(.1,1.0,0,.018,.018,.2,C('#dfe5e8'),8);q.c(0,.02,0,.6,.6,.03,K.paveD,16);addStatic(new Body({shape:'circle',r:.26,x,z,h:1,kind:'rail',static:true}));}
  {const r=S.rack;if(own(r.x)){for(let k=0;k<9;k++){const x=r.x0+1+k*(r.x1-r.x0-2)/8;st.geom(new THREE.TorusGeometry(.38,.028,6,12,Math.PI),M4(x,H+.42,r.z,Math.PI/2),C('#aeb6bb'));for(const s of [-.38,.38])st.box(x,H+.21,r.z+s,.05,.42,.05,C('#aeb6bb'));}rvSolid(r.x,r.z,(r.x1-r.x0)/2-.8,.4,.8,'rail');}}
  {const d=S.deliv,x=d.x,z=d.z0+.3;if(own(x)){const q=rvAtXf(st,x,z,0);for(const s of [-1.5,1.5])q.c(s,1.45,0,.05,.05,2.9,K.steel,8);q.b(0,2.45,0,3.3,1,.08,C('#c8501e'));for(const s of [-1.5,1.5])addStatic(new Body({shape:'circle',r:.12,x:x+s,z,h:3,kind:'rail',static:true}));for(const s of [-4,4]){q.b(s,.45,1,1.9,.08,.45,K.wood);q.b(s-.8,.22,1,.08,.44,.4,K.steel);q.b(s+.8,.22,1,.08,.44,.4,K.steel);rvSolid(x+s,z+1,.95,.24,.5,'bench');}}}
  // 차 막는 말뚝 (강변도로가 끊긴 양쪽 끝)
  for(const x of [S.x0+.6,S.x1-.6])if(own(x))for(let z=RB1+.7;z<RB1+13;z+=1.7){st.geom(new THREE.CylinderGeometry(.11,.13,.9,10),M4(x,H+.45,z),C('#4a5158'));st.geom(new THREE.CylinderGeometry(.115,.115,.1,10),M4(x,H+.72,z),K.yel);addStatic(new Body({shape:'circle',r:.16,x,z,h:1,kind:'rail',static:true}));}
  // 문: 큰길 쪽 이름 문 · 선착장 내려가는 문 (글씨는 화면 쪽 rvSigns 가 붙인다)
  if(own(S.gate[0])){const x=S.gate[0],z=S.z1-3.4;for(const s of [-1,1]){st.box(x+s*2.95,H+1.95,z,.24,3.9,.24,C('#3b4a42'));addStatic(new Body({shape:'circle',r:.18,x:x+s*2.95,z,h:4,kind:'rail',static:true}));}st.box(x,H+3.5,z,6.5,.8,.16,C('#2f3d36'));st.box(x,H+3.98,z,7.1,.1,.7,C('#3b4a42'));}
  if(own(S.dk.x)){const x=S.dk.x,z=RZ1+9.35;for(const s of [-1,1]){st.box(x+s*2.5,H+1.6,z,.16,3.2,.16,K.white);addStatic(new Body({shape:'circle',r:.14,x:x+s*2.5,z,h:3.2,kind:'rail',static:true}));}st.box(x,H+2.72,z,5.1,.84,.1,C('#18487f'));}
  // 선착장: 뜬 마루 + 손가락 부두 + 매표소
  if(own(S.dk.x)){const x=S.dk.x,y=-2.45,W1=C('#94714c'),W2=C('#84633f'),FL=C('#39434b');st.box(x,y-.34,RZ1-2.95,20,.5,5.9,FL);for(let k=0;k<40;k++)st.box(x-9.75+k*.5,y-.045,RZ1-2.95,.47,.09,5.9,k%2?W1:W2);
    rvSolid(x,RZ1-2.95,10,2.95,2.3,'wall',-5);for(const o of [-9.3,-3.1,3.1,9.3]){st.box(x+o,y-.34,RZ1-8.95,1.3,.5,6.1,FL);for(let k=0;k<12;k++)st.box(x+o,y-.045,RZ1-6.15-k*.505,1.3,.09,.47,k%2?W1:W2);rvSolid(x+o,RZ1-8.95,.65,3.05,2.3,'wall',-5);
      st.geom(new THREE.CylinderGeometry(.13,.13,3.4,10),M4(x+o,y+.2,RZ1-12.2),C('#3a332b'));st.geom(new THREE.CylinderGeometry(.145,.145,.2,10),M4(x+o,y+1.95,RZ1-12.2),K.yel);}
    const [hx,hz,ha]=S.hutP,q=rvAtXf(st,hx,hz,ha,y);q.b(0,.55,0,3,1.1,2.2,C('#f0c23c'));q.b(0,1.12,1.08,3.1,.06,.35,K.wood);q.b(0,1.75,-.95,3,1.3,.12,C('#f0c23c'));for(const s of [-1.45,1.45])q.b(s,1.75,.95,.1,1.3,.1,K.white);q.b(0,2.45,0,3.5,.14,2.8,C('#2f6fb0'));q.b(0,2.75,1.25,3.0,.5,.1,C('#2f6fb0'));rvSolid(hx,hz,1.1,1.5,2.6,'bldg',y);
    for(const s of [-1,1]){st.box(x+s*9.93,y+.95,RZ1-2.95,.06,.06,5.8,C('#9aa4ad'));for(let k=0;k<4;k++)st.box(x+s*9.93,y+.48,RZ1-.3-k*1.75,.06,.95,.06,C('#9aa4ad'));rvSolid(x+s*9.93,RZ1-2.95,.06,2.95,1.1,'rail',y);}}
}
function rvProm(xa,xb){const slips=[];for(let i=Math.max(0,bIdx(xa)-1);i<=Math.min(NB-1,bIdx(xb)+1);i++)if(hash2(i,3,60)<0.16&&!BRIDGE_SET.has(i)&&!BRIDGE_SET.has(i+1)&&!rvAtB(i,79)){const x=rc(i)+35;slips.push([x-4.5,x+4.5]);}
  const pk=rvSites().map(S=>[S.xb0,S.x1]),gaps=[...bridgeGaps(0.1),...slips,...xBankGaps(1)],lod=!!(CUR&&CUR.lod),red=C('#9c4a3b'),line=C('#eceae2'),yel=C('#e3b33a'),stone=C('#c9c3b6'),pave=C('#c4c3bf'),H=SIDE_H;
  for(const [a,b] of runPieces(xa,xb,[...bridgeGaps(0.1),...xBankGaps(1),...pk]))for(let x0=a;x0<b-0.01;x0+=110){const x1=Math.min(b,x0+110),xc=(x0+x1)/2,st=LB('stat',xc,RZ1+3);
    st.flat(x0,RZ1,x1,RZ1+.9,H+.004,stone);LB('grass',xc,RZ1+3).face(x0,H+.004,RZ1+2.7,1,0,0,0,0,-1,x1-x0,1.8,WHITE,1/8,1/8,x0/8,0);st.flat(x0,RZ1+2.7,x1,RZ1+5.2,H+.004,red);
    LB('side',xc,RB1-2).face(x0,H+.004,RB1-0.28,1,0,0,0,0,-1,x1-x0,4.52,pave,1/2.6,1/2.6,x0/2.6,0);st.face(x0,0,RB1,1,0,0,0,1,0,x1-x0,H,COL.curb);st.flat(x0,RB1-0.28,x1,RB1,H+0.006,COL.curbTop);
    st.flat(x0,RZ1+2.78,x1,RZ1+2.86,H+.024,line);st.flat(x0,RZ1+5.04,x1,RZ1+5.12,H+.024,line);if(lod)continue;
    for(let x=Math.ceil(x0/3)*3;x<x1-1.4;x+=3)st.flat(x,RZ1+3.91,x+1.4,RZ1+3.99,H+.024,yel);const G=rvGlyph();for(let x=Math.ceil(x0/70)*70+35;x<x1-3;x+=70){rvInk(st,G.bike,x-1,RZ1+4.55,Math.PI/2,.55,.07,H+.028,line);rvInk(st,G.arrow,x+.6,RZ1+4.55,Math.PI/2,.6,.09,H+.028,line);rvInk(st,G.bike,x+1,RZ1+3.35,-Math.PI/2,.55,.07,H+.028,line);rvInk(st,G.arrow,x-.6,RZ1+3.35,-Math.PI/2,.6,.09,H+.028,line);}}
  const stp=[];for(const S of rvSites())for(const t of S.st)stp.push([t.x0,t.x1]);
  for(const [a,b] of runPieces(xa,xb,[...gaps,...stp]))for(let x0=a;x0<b-0.01;x0+=100)railX(x0,Math.min(b,x0+100),RZ1+0.35,H);
  if(lod)return;
  for(const [a,b] of slips){if((a+b)/2<xa||(a+b)/2>=xb)continue;const st=LB('stat',(a+b)/2,RZ1);for(const x of [a,b]){st.geom(new THREE.CylinderGeometry(0.16,0.16,1.0,8),M4(x,H+0.5,RZ1+0.4),COL.yellow);st.box(x,H+0.75,RZ1+0.4,0.34,0.12,0.34,COL.dark);
    addStatic(new Body({shape:'circle',r:0.18,x,z:RZ1+0.4,h:1,kind:'rail',static:true}));}}
  const all=[...gaps,...pk],free=x=>!all.some(g=>x>g[0]-3&&x<g[1]+3),nl=(x,m)=>{const n=Math.round((x-11)/30);for(let k=n-1;k<=n+1;k++)if(Math.abs(k*30+11+hash2(k,Math.round(RZ1),91)*8-4-x)<m)return false;return true;};
  const grid=(x0,step,fn)=>{for(let x=x0+Math.ceil((xa-x0)/step)*step;x<xb;x+=step)if(x>-XW+6&&x<XW-6&&free(x))fn(x);};
  grid(-XW+8,21,x=>{if(nl(x,3))addTree(x,RZ1+1.8,rand(0.75,1));});grid(-XW+30,44,x=>addLamp(x,RB1-0.9,Math.PI));
  grid(-XW+19,63,x=>{const st=LB('stat',x,RZ1+8),z=RB1-1.5;st.box(x,H+0.42,z,2.2,0.09,0.55,COL.bench);st.box(x,H+0.75,z+.28,2.2,0.42,0.07,COL.bench);for(const s of [-.9,.9])st.box(x+s,H+.2,z,.08,.4,.45,COL.steel);
    addStatic(new Body({shape:'box',hw:1.1,hl:0.35,x,z,h:0.9,kind:'bench',static:true}));});}
function rvWall(xa,xb){const T=[];for(const S of rvSites())for(const t of S.st)if(t.x1>xa&&t.x0<xb)T.push(t);const lod=!!(CUR&&CUR.lod);
  for(const [a,b] of runPieces(xa,xb,T.map(t=>[t.x0,t.x1]))){seawall(b,RZ1,a,RZ1,SIDE_H+0.01);addStatic(new Body({shape:'box',hw:(b-a)/2,hl:0.5,x:(a+b)/2,z:RZ1+0.5,y:BED_Y,h:-BED_Y,kind:'wall',static:true}));}
  const c1=C('#bdb7aa'),c2=C('#a8a296'),wet=C('#6f7168'),ed=C('#d8d3c6'),low=C('#4b524f');
  for(const t of T){const a=Math.max(xa,t.x0),b=Math.min(xb,t.x1),st=LB('stat',(a+b)/2,RZ1+4);if(b-a<.05)continue;
    for(let k=0;k<8;k++){const y=.15-.34*(k+1),z1=RZ1+9-1.125*k,z0=z1-1.125;st.face(b,y,z1,-1,0,0,0,1,0,b-a,.34,k===7?wet:c2);st.flat(a,z0,b,z1,y,k===7?wet:c1);if(!lod)st.flat(a,z0,b,z0+.09,y+.008,k===7?c2:ed);}
    st.face(b,-5,RZ1,-1,0,0,0,1,0,b-a,2.43,low);addStatic(new Body({shape:'box',hw:(b-a)/2,hl:.5,x:(a+b)/2,z:RZ1+.5,y:BED_Y,h:-BED_Y-2.62,kind:'wall',static:true}));
    for(const x of [t.x0-.15,t.x1+.15])if(x>=xa&&x<xb){st.box(x,-2.2,RZ1+4.5,.34,5.6,9.04,c2,{top:ed});if(!lod)addStatic(new Body({shape:'box',hw:.17,hl:4.5,x,z:RZ1+4.5,y:BED_Y,h:-BED_Y+.6,kind:'wall',static:true}));}}}
var HIL={on:false,st:'wait',off:/nohill/.test(location.hash),h:null,raw:null};
function HIL_FLAT(){return typeof location!=='undefined'&&/nohill/.test(location.hash);}
const HIL_HW=1.15,HIL_SH=2.9,HIL_R=.17;
const HILK={top:0,deck:1,pav:2,spring:3,gym:4,head:5,bench:6,cairn:7,sign:8};
function hilSet(buf){const D=realParse(buf),M=JSON.parse(new TextDecoder().decode(D.meta)),NX=M.NX,NZ=M.NZ,H=new Uint16Array(NX*NZ),up=new Int32Array(NX);
  for(let j=0,k=0;j<NZ;j++)for(let i=0,l=0;i<NX;i++,k++){l+=((D.hh[k]<<8|D.hl[k])<<16)>>16;up[i]+=l;H[k]=up[i];}
  // 이 판의 실제 구역이 자료보다 좁으면 둘레에서 산을 깎아 맞춘다 (0.6 물매)
  const B=REAL_IN,cut=B[0]>M.box[0]+20||B[1]>M.box[1]+20||B[2]<M.box[2]-20||B[3]<M.box[3]-20,lim=(x,z)=>Math.max(0,(Math.min(x-B[0],B[2]-x,z-B[1],B[3]-z)-8)*.6);
  if(cut)for(let j=0,k=0;j<NZ;j++){const z=M.Z0+j*5;for(let i=0;i<NX;i++,k++)if(H[k]){const m=lim(M.X0+i*5,z)*10;if(H[k]>m)H[k]=m;}}
  // 등산로 점 (0.125m 칸 · 0.05m 높이, 앞 점과의 차이)
  const n=D.tp.length/3,x=new Float32Array(n),y=new Float32Array(n),z=new Float32Array(n),kd=new Uint8Array(n),rl=new Uint8Array(n),nx=new Float32Array(n),nz=new Float32Array(n),E=[],SG=[];
  for(let i=0,a=0,b=0,c=0;i<n;i++){a+=D.tp[i*3];b+=D.tp[i*3+1];c+=D.tp[i*3+2];x[i]=M.X0+a/8;z[i]=M.Z0+b/8;y[i]=Math.min(c/20,cut?lim(x[i],z[i]):1e9);kd[i]=D.tk[i]&15;rl[i]=D.tk[i]>>4;}
  const IN=(x,z)=>!cut||lim(x,z)>0;
  for(let e=0;e<D.te.length;e+=2){const p=D.te[e],m=D.te[e+1];E.push([p,m]);for(let i=p;i<p+m;i++){const a=Math.max(p,i-1),b=Math.min(p+m-1,i+1),dx=x[b]-x[a],dz=z[b]-z[a],L=Math.hypot(dx,dz)||1;nx[i]=-dz/L;nz[i]=dx/L;if(i<p+m-1&&IN(x[i],z[i])&&IN(x[i+1],z[i+1]))SG.push(i);}}
  // 10m 칸 색인: 칸 → 지나는 토막들 · 다진 자리들
  const CW=Math.ceil(NX/2)+1,CH_=Math.ceil(NZ/2)+1,bk=(items,ex)=>{const c=new Int32Array(CW*CH_+1),each=f=>{for(let q=0;q<items;q++){const [x0,z0,x1,z1]=ex(q);for(let j=Math.max(0,Math.floor((z0-M.Z0)/10));j<=Math.min(CH_-1,Math.floor((z1-M.Z0)/10));j++)for(let i=Math.max(0,Math.floor((x0-M.X0)/10));i<=Math.min(CW-1,Math.floor((x1-M.X0)/10));i++)f(j*CW+i,q);}};
    each(k=>c[k+1]++);for(let k=0;k<CW*CH_;k++)c[k+1]+=c[k];const l=new Int32Array(c[CW*CH_]),w=c.slice();each((k,q)=>{l[w[k]++]=q;});return [c,l];};
  const R=HIL_SH+.3,[tc,tl]=bk(SG.length,q=>{const i=SG[q];return [Math.min(x[i],x[i+1])-R,Math.min(z[i],z[i+1])-R,Math.max(x[i],x[i+1])+R,Math.max(z[i],z[i+1])+R];});for(let k=0;k<tl.length;k++)tl[k]=SG[tl[k]];
  const P=[];for(let q=0;q<D.pad.length;q+=7){const o={x:M.X0+D.pad[q]/8,z:M.Z0+D.pad[q+1]/8,y:D.pad[q+2]/20,r:D.pad[q+3]/10,k:D.pad[q+4],a:D.pad[q+5]/1000,n:D.pad[q+6]};if(!IN(o.x,o.z))continue;if(cut)o.y=Math.min(o.y,lim(o.x,o.z));P.push(o);}
  const F=P.map((o,i)=>i).filter(i=>P[i].k!==HILK.bench&&P[i].k!==HILK.cairn),[pc,pl]=bk(F.length,q=>{const o=P[F[q]],r=o.r+3.2;return [o.x-r,o.z-r,o.x+r,o.z+r];});for(let k=0;k<pl.length;k++)pl[k]=F[pl[k]];
  const pk=M.peaks.map(p=>({...p,y:Math.min(p.y,cut?lim(p.x,p.z):1e9)})).filter(p=>IN(p.x,p.z)&&p.y>14);
  Object.assign(HIL,{M,NX,NZ,X0:M.X0,Z0:M.Z0,h:H,cut,CW,CH:CH_,tc,tl,pc,pl,P,T:{n,x,y,z,kd,rl,nx,nz},E,SG,peaks:pk,heads:M.heads.filter(h=>IN(h.x,h.z)),signs:M.signs.filter(s=>IN(s[0],s[1])),
    ml:D.ml,n0:n,tun:REALZ.I0<40?hilTuns(M.tun):[],on:true});}
const HIL_TC=6.6,HIL_TE=9;
function hilTuns(L){return L.map(t=>{const p=t.p,o={n:t.n,hw:t.hw+1.7,p,s:[0],x0:1e9,z0:1e9,x1:-1e9,z1:-1e9};for(let i=0;i<p.length;i++){if(i)o.s.push(o.s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));o.x0=Math.min(o.x0,p[i][0]-16);o.x1=Math.max(o.x1,p[i][0]+16);o.z0=Math.min(o.z0,p[i][1]-16);o.z1=Math.max(o.z1,p[i][1]+16);}o.L=o.s[p.length-1];return o;});}
var hl_T={s:0,d:0,t:null};
function hilTunAt(x,z){for(const t of HIL.tun){if(x<t.x0||x>t.x1||z<t.z0||z>t.z1)continue;let bd=t.hw+.7,hit=null;for(let i=0,n=t.p.length-2;i<=n;i++){const a=t.p[i],b=t.p[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=t.s[i+1]-t.s[i]||1,s=((x-a[0])*dx+(z-a[1])*dz)/L;if(s<(i?-.2:-HIL_TE)||s>L+(i<n?.2:HIL_TE))continue;const d=Math.abs((x-a[0])*dz-(z-a[1])*dx)/L;if(d<bd){bd=d;hit=hl_T;hl_T.t=t;hl_T.s=t.s[i]+s;hl_T.d=d;}}if(hit)return hit;}return null;}
function hilRaw(x,z){const H=HIL.h,a=(x-HIL.X0)*.2,b=(z-HIL.Z0)*.2,NX=HIL.NX;if(!H||!(a>=0&&b>=0&&a<NX-1&&b<HIL.NZ-1))return 0;
  const i=a|0,j=b|0,k=j*NX+i,p=H[k],q=H[k+1],r=H[k+NX],s=H[k+NX+1];if(!(p|q|r|s))return 0;const u=a-i,v=b-j;return ((p+(q-p)*u)*(1-v)+(r+(s-r)*u)*v)*.1;}
var hl_d=0,hl_y=0,hl_i=-1,hl_t=0,hl_p=0;
function hilTrail(x,z){hl_d=99;hl_i=-1;const c=(((z-HIL.Z0)*.1)|0)*HIL.CW+(((x-HIL.X0)*.1)|0),T=HIL.T,tl=HIL.tl;let bd=1e9;
  for(let k=HIL.tc[c],e=HIL.tc[c+1];k<e;k++){const i=tl[k],ax=T.x[i],az=T.z[i],dx=T.x[i+1]-ax,dz=T.z[i+1]-az;let t=((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1);t=t<0?0:t>1?1:t;const px=x-ax-dx*t,pz=z-az-dz*t,d=px*px+pz*pz;if(d<bd){bd=d;hl_i=i;hl_t=t;hl_y=T.y[i]+(T.y[i+1]-T.y[i])*t;}}
  if(hl_i>=0)hl_d=Math.sqrt(bd);return hl_i>=0;}
function hilAt(x,z,m){let h=hilRaw(x,z);hl_d=99;hl_i=-1;hl_p=0;if(h<=0)return 0;m=m||0;
  if(hilTrail(x,z)){const a=HIL_HW+m,b=HIL_SH+m*1.2;if(hl_d<b){let w=hl_d<a?1:1-(hl_d-a)/(b-a);w=w*w*(3-2*w);h=h*(1-w)+(hl_y-(m?.13+m*.07:0))*w;}}
  const c=(((z-HIL.Z0)*.1)|0)*HIL.CW+(((x-HIL.X0)*.1)|0);
  for(let k=HIL.pc[c],e=HIL.pc[c+1];k<e;k++){const o=HIL.P[HIL.pl[k]],d=Math.hypot(x-o.x,z-o.z),r=o.r;if(d<r+2.8){let w=d<r?1:1-(d-r)/2.8;w=w*w*(3-2*w);h=h*(1-w)+(o.y-(m?.1:0))*w;hl_p=Math.max(hl_p,w);}}
  return h>0?h:0;}
function hilInT(x,z){return !!(HIL&&HIL.on)&&hilRaw(x,z)>.3;}
function hilIn(x,z){return !!(HIL&&HIL.on)&&hilRaw(x,z)>.6&&!hilTunAt(x,z);}
function hilGen(Cq,lod){if(!HIL||!HIL.on)return;const S=7.9,a0=Math.ceil(Cq.X0/S),a1=Math.ceil(Cq.X1/S),b0=Math.ceil(Cq.Z0/S),b1=Math.ceil(Cq.Z1/S);if(Cq.X1<HIL.X0||Cq.Z1<HIL.Z0||Cq.X0>HIL.X0+HIL.NX*5||Cq.Z0>HIL.Z0+HIL.NZ*5)return;
  const decks=HIL.P.filter(o=>o.k===HILK.deck&&o.x>Cq.X0-60&&o.x<Cq.X1+60&&o.z>Cq.Z0-60&&o.z<Cq.Z1+60),tops=HIL.peaks.filter(o=>o.x>Cq.X0-60&&o.x<Cq.X1+60&&o.z>Cq.Z0-60&&o.z<Cq.Z1+60);
  for(let a=a0;a<a1;a++)for(let b=b0;b<b1;b++){const x=(a+(hash2(a,b,441)-.5)*.86)*S,z=(b+(hash2(a,b,442)-.5)*.86)*S;if(x<Cq.X0||x>=Cq.X1||z<Cq.Z0||z>=Cq.Z1)continue;
    const h=hilAt(x,z),td=hl_d,ti=hl_i;if(h<.7||td<2.1||hl_p>.02)continue;if(HIL.tun.length&&h<11&&hilTunAt(x,z))continue;
    const q=hash2(a,b,443),g=vnoise(x/46+7,z/46+3),sl=Math.hypot(hilRaw(x+3,z)-hilRaw(x-3,z),hilRaw(x,z+3)-hilRaw(x,z-3))/6;if(sl>.95&&q<.5)continue;
    let k=1,skip=false;for(const t of tops){const d=Math.hypot(x-t.x,z-t.z);if(d<8)skip=true;else if(d<34)k=Math.min(k,.55+.45*(d-8)/26);}
    for(const o of decks){const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz);if(d<56&&(dx*Math.sin(o.a)+dz*Math.cos(o.a))/(d||1)>.55){if(o.y-h<d*.12+11)skip=true;else k=Math.min(k,clamp((o.y-h-1)/11,.3,1));}}
    if(skip)continue;
    // 능선 · 바위 쪽은 소나무, 골짜기 · 산기슭은 참나무류(느티 · 벚 · 단풍 모양을 섞어)
    const pine=g+clamp(sl-.45,0,.4)*.8>.58,sp=pine?(q<.86?4:1):q<.5?1:q<.66?5:q<.8?0:q<.92?2:4,H=(9+5.2*hash2(a,b,444))*k*(pine?.95:1)*TR_H[sp],y=SIDE_H+h-.12-sl*.25;
    const T=trPut(x,y,z,H,sp);if(lod)continue;
    if(hash2(a,b,445)<.36){const A=q*41,r=1.4+q*1.6,bx=x+Math.cos(A)*r,bz=z+Math.sin(A)*r,bh=hilAt(bx,bz);if(bh>.3&&hl_d>1.7&&hl_p<.02)trPut(bx,SIDE_H+bh-.08,bz,.7+.7*q,6);}
    addStatic(new Body({shape:'circle',r:.26,x,z,y,h:8,kind:'tree',static:true})).tH=T;}}
function hilArea(x,z){if(!HIL.on||hilRaw(x,z)<6){const H=HIL.on&&mergeXZ(x,z);if(H&&hillH(x,z,H)>4){const q=HIL.peaks.find(p=>p.g&&Math.abs(p.x-H.x)<14&&Math.abs(p.z-H.z)<14);return q?Math.hypot(q.x-x,q.z-z)<10?q.n+' 정상':q.n:null;}return null;}let b=null,bd=900;for(const p of HIL.peaks){if(p.g)continue;const d=Math.hypot(p.x-x,p.z-z)*(p.y>100?.8:1);if(d<bd){bd=d;b=p;}}if(!b)return null;return bd<16?b.n+' 정상':b.n;}
function hilDome(r){const a=.15,b=.26,c=.88,k=1/((b-a)/2+(c-b)+(1-c)/2);if(r<=a)return 1;if(r<b)return 1-k*(r-a)*(r-a)/(2*(b-a));if(r<c)return 1-k*((b-a)/2+r-b);return k*(1-r)*(1-r)/(2*(1-c));}
function hilWay(H){if(H.way)return H.way;const v=H.tower||hash2(H.i0,H.j0,470)<.5,t=(hash2(H.i0,H.j0,471)-.5)*(H.tower?.3:.5),W=[];for(const s of [1,-1]){const a=(v?Math.PI/2:0)+(s<0?Math.PI:0)+t*s,ux=Math.sin(a),uz=Math.cos(a),e=Math.min((H.x1-H.x0)/2/Math.max(.01,Math.abs(ux)),(H.z1-H.z0)/2/Math.max(.01,Math.abs(uz)))-.2;W.push({ux,uz,a,r0:H.tower?8.2:4.2,r1:Math.min(e,H.R+3)});}return H.way=W;}
function hilWayAt(H,x,z,w){const dx=x-H.x,dz=z-H.z;for(const q of hilWay(H)){const t=dx*q.ux+dz*q.uz;if(t>q.r0-1&&t<q.r1&&Math.abs(dx*q.uz-dz*q.ux)<w)return q;}return null;}
function hilHi(x,z){const h=hilRaw(x,z);if(h>0)return h;const H=mergeXZ(x,z);return H?hillH(x,z,H):0;}
const gunLo={};GQ=0.45;for(const k in GUNS){const mb=new MB();GUNS[k](mb);gunLo[k]=mb;}GQ=1;
// ---- 결과 묶기 ----
function packMB(mb,tr){const o={p:new Float32Array(mb.p),n:new Float32Array(mb.n),c:new Float32Array(mb.c),u:new Float32Array(mb.u)};if(mb.e)o.e=new Float32Array(mb.e);
  let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;const P=o.p;for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}
  const cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;let r2=0;for(let i=0;i<P.length;i+=3){const dx=P[i]-cx,dy=P[i+1]-cy,dz=P[i+2]-cz,d=dx*dx+dy*dy+dz*dz;if(d>r2)r2=d;}
  o.bs=[cx,cy,cz,Math.sqrt(r2)];tr.push(o.p.buffer,o.n.buffer,o.c.buffer,o.u.buffer);if(o.e)tr.push(o.e.buffer);return o;}
self.onmessage=e=>{const m=e.data;
  if(m.t==='init'){for(const [n,ex] of m.layers)LAYERS[n]={extra:ex};location.hash=m.hash||'';ADL_OFF=/noadl/.test(location.hash);self.postMessage({t:'ready'});return;}
  if(m.t!=='gen')return;
  if(m.tile)realTileSet(m.ci,m.cj,m.tile,m.hil);
  const t0=performance.now();const Cq=getChunk(m.ci,m.cj);const ctx=newCtx(m.lod);ctx.shopsOut=[];CUR=ctx;ramps.length=0;
  try{const g=chunkGen(Cq,m.lod);while(!g.next().done);const ts=performance.now();if(!m.lod)ctx.nSplit=mbSplitCtx(ctx);ctx.tSplit=performance.now()-ts;}
  catch(err){CUR=null;self.postMessage({t:'err',id:m.id,msg:String(err&&err.stack||err)});return;}
  CUR=null;
  const tr=[],layers={};for(const n in ctx.mbs){const mb=ctx.mbs[n];if(mb&&mb.p.length)layers[n]=packMB(mb,tr);}
  const shops=ctx.shopsOut.map(([S,M])=>{const G=S.gmb;S.P=S.toL=null;S.mb=S.gmb=null;const o={S,M:packMB(M,tr)};if(G)o.G=packMB(G,tr);return o;});
  const slots=[];for(let i=Cq.i0;i<Math.min(NB,Cq.i0+CH);i++)for(let j=Cq.j0;j<Math.min(NB,Cq.j0+CH);j++){const B=getBlock(i,j);if(B&&B.slots)slots.push([i,j,B.slots]);}
  for(const x of ctx.extra)if(x.t==='fountain')tr.push(x.pos.buffer,x.uv.buffer,x.ph.buffer);
  const trees=new Float32Array(ctx.trees);tr.push(trees.buffer);   // 나무 자리 (src/tree.js)
  self.postMessage({t:'done',trees,id:m.id,ci:m.ci,cj:m.cj,lod:m.lod,layers,statics:ctx.statics,lamps:ctx.lamps,ramps:ctx.ramps,props:ctx.props,pickups:ctx.pickups,apts:ctx.apts,extra:ctx.extra,shops,slots,doors:ctx.doors,split:[ctx.nSplit||0,ctx.tSplit||0],ms:performance.now()-t0},tr);
};
