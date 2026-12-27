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
  {k:3,cls:2,hw:13.2,n:4,w:3.0,med:0.9,bus:true,xw:[0.6,4.6],stop:[5.4,5.9]},
  {k:2,kk:4,cls:2,hw:11,n:2,w:3.2,med:4.2,n0:3,m0:1.0,mid:1,bus:false,xw:[0.6,4.6],stop:[5.4,5.9]},
  {k:3,kk:5,cls:2,hw:13.2,n:3,w:3.0,med:3.9,n0:4,m0:0.9,mid:1,bus:false,xw:[0.6,4.6],stop:[5.4,5.9]}];
const LK=(()=>{const X=new Uint8Array(NB+1).fill(1),Z=new Uint8Array(NB+1).fill(1);
  for(let i=1;i<NB;i++){if(i>=OI0&&i<=OI0+9)continue;
    if(BRIDGE_SET.has(i))X[i]=(i===80||i===86)?5:4;
    if(i%7===0&&!(i>=RJ0&&i<=NJ0))Z[i]=i===84?3:i>84||i===7||i===35||i===63?2:4;}
  return {X,Z};})();
function lineKind(ax,idx){if(idx<0||idx>NB)return 1;return (ax==='x'?LK.X:LK.Z)[idx];}
function lineHW(ax,idx){return RCLS[lineKind(ax,idx)].hw;}
const MIDK=new Map();
function midCell(v,k,q){const sp=RCLS[(v?LK.X:LK.Z)[k]];if(!sp||!sp.mid||q<1||q>NB-2)return false;const key=(k*200+q)*2+(v?1:0);let r=MIDK.get(key);if(r===undefined)MIDK.set(key,r=midCell0(v,k,q,sp));return r;}
function midCell0(v,k,q,sp){const m=v?((q%7)+7)%7:(((q-2)%6)+6)%6;if(v?(sp.k===3?m!==3:m!==2&&m!==4):m!==2)return false;
  if(v?(q>RJ0-4&&q<NJ0+1||q>=REALZ.J0-2):(q>=OI0-3&&q<=OI0+11&&k>=OI0-1&&k<=OI0+10))return false;
  if(!(v?roadSeg(k,q,0,1)&&roadSeg(k,q-1,0,1)&&roadSeg(k,q+1,0,1)&&!inOldV(k,q):roadSeg(q,k,1,0)&&roadSeg(q-1,k,1,0)&&roadSeg(q+1,k,1,0)&&!inOldH(q,k)))return false;
  if(PITCH-(v?nodeHZ(k,q)+nodeHZ(k,q+1):nodeHX(q,k)+nodeHX(q+1,k))<44)return false;
  for(const s of [0,1]){const B=v?getBlock(k-s,q):getBlock(q,k-s);if(!B||!B.land||B.real||B.type==='hill'||B.type==='water')return false;}return true;}
const WZ_D=/*WZ_D{*/[-17,8,105,64,"000000001222221100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001222222110000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001222222210000000000000000000000000000000000000000000000001111100000000000000000000000000000000000000000001222222220000000000000000000000000000000000000000000000011222111100000000000000000000000000000000000000011222222220000000000000000000000000000000000000000000000012222222111000000000000000000000000000000000001112222222220000000000000000000000000000000000000000000000012222222221111000000000000000000000000000000001222222222220000000000000000000000000000000000000000000000012222222222221100000000000000000001122222000011222222222220000000000000000000000000000000000000000000000012222222222222110000000000000000011222222000012222222222220000000000000000000000000000000000000000000000012222222222222211100000000000000112222222000012222222222220000000000000000000000000000000000000000000000012222222222222222110000000000011122222222000012222222222220000000000000000000000000000000000000000000000012222222222222222211111100011112222222222000012222222222220000000000000000000000000000000000000000000000012222222222222222222222111112222222222222000012222222222220000000000000000000000000000000000000000000000012222222222222222222222222222222222222222000112222222222220000000000000000000000000000000000000000000000012222222222222222222222222222222222222222001122222222222220000000000000000000000000000000000000000000000012222222222222222222222222222222222222222001222222222222220000000000000000000000000000000000000000000000012222222222222222222222222222222222222222011222222222222220000000000000000000000000000000000000000000000012222222222222222222222222222222222222222012222222222222220000000000000000000000000000000000000000000000012222222222222222222222222222222222222222012222222222222220000000000000000000000000000000000000000000000012222222222222222222222222222222222222222112222222222222220000000000000000000000000000000000000000000000012222222222222222222222222222222222222222122222222222222221111111111111111111111111111111111111111111111112222222222222222222222222222222222222222122222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222122222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222122222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222122222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222112222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222112222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222012222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222012222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222012222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222011222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222001222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222001122222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222000122222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222000112222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222000012222222222222222222222222222222222222222222222222222222222222222222222222222000000002222222222222222000011222222222222222222222222222222222222222222222222222222222222222222222222222000000000000000000000000000001122222222222222222222222222222222222222222222222222222222222222222222222222000000000000000000000000000000122222222222222222222222222222222222222222222222222222222222222222222222222000000000000000000000000000000112222222222222222222222222222222222222222222222222222222222222222222220000000000000000000000000000000000011222222222222222222222222222222222222222222222222222222222222222222220000000000000000000000000000000000001222222222222222222222222222222222222222222222222222222222222222222220000000000000000000000000000000000001122222222222222222222222222222222222222222222222222222222222222222220000000000000000000000000000000000000122222222200000000000022222222222222222222222222222222222222222222220000000000000000000000000000000000000112222222200000000000022222222222222222222222222222222222000000000000000000000000000000000000000000000000012222222200000000000022222222222222222222222222222222222000000000000000000000000000000000000000000000000012222222222000000000022222222222222222222222222222222222000000000000000000000000000000000000000000000000011222222222000000000022222222222222222222222222222222222000000000000000000000000000000000000000000000000001222222222000000000022222222222222222222222222222222222000000000000000000000000000000000000000000000000001122222222000000000022222222222222222222222222222222222000000000000000000000000000000000000000000000000000122222222000000000022222222222222222222222222222222222000000000000000000000000000000000000000000000000000122222222000000000022222222222222222222222222222222222000000000000000000000000000000000000000000000000000122222222000000000022222222222222222222222222222222222000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002222222222222222000000000000000000000000000000000000000000000000000000000000000000000000000000000000000022222222222222222200000000000000000000000000000000000000000000000000000000000000000000000000000000000000022222222222222222200000000000000000000000000000000000000000000000000000000000000000000000000000000000000022222222222222222200000000000000000000000000000000000000000000000000000000000000000000000000000000000000022222222222222222200000000000000000000000000000000000000000000000000000000000000000000000000000000000000022222222222222222200000000000000000000000000000000000000000000000000000000000000000000000000000000000000022222222222222222200000000000000000000000000000000000000000000000000000000000000000000000000000000000000022222222222200000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000022222222222200000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000022222222222200000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000022222222222200000000000000000000000000000000000000000000",[[-2834.5,99999.0]],[[-2503.0,99999.0]]]/*}WZ_D*/;
const WZ={A:WZ_D[0],C:WZ_D[1],W:WZ_D[2],H:WZ_D[3],m:WZ_D[4],w:WZ_D[5],e:WZ_D[6],B:WZ_D[0]+WZ_D[2]-1,D:WZ_D[1]+WZ_D[3]-1};
const wzAt=(ci,cj)=>ci<WZ.A||cj<WZ.C||ci>WZ.B||cj>WZ.D?0:WZ.m.charCodeAt((cj-WZ.C)*WZ.W+ci-WZ.A)-48;
const REALZ={I0:-900,I1:1200,J0:84,J1:1200};
const REAL_GX=HALF,REAL_GZ=rc(REALZ.J0)+lineHW('z',REALZ.J0);
const REAL_IN=[-HALF+WZ.A*210,-HALF+WZ.C*210,-HALF+(WZ.B+1)*210,-HALF+(WZ.D+1)*210];
const realIJ=(i,j)=>j>=REALZ.J0&&i>=REALZ.I0&&i<REALZ.I1&&j<REALZ.J1;
const inRealZ=(x,z)=>wzAt(Math.floor((x+HALF)/210),Math.floor((z+HALF)/210))>0&&!(z<=REAL_GZ&&x>=-REAL_GX&&x<=REAL_GX);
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
  const M=[col(3.5),col(6),col(11),col(13.2)],A0=col(3.5),A1=col(6),A2=col(13.2);M.push(col(11),col(13.2));const A3=col(13.2);x+=PAD;
  return {W:x,PAD,M,MW:[3.5,6,11,13.2,11,13.2],P:[20,20,40,40,40,40],A0,A1,A2,A3,AW:[3.5,6,13.2],LA:[10,20,26,26,26,26]};})();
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
function mlBench(st,x,z,ax){grnBench(st,x,z,ax?0:Math.PI/2,2.4,0);addStatic(new Body({shape:'box',hw:ax?1.2:0.33,hl:ax?0.33:1.2,x,z,h:0.6,kind:'bench',static:true}));}
function mlPlaza(L,st){const [fx,fz]=L.fount||[L.cx,L.cz];
  if(L.fount){for(const [dx,dz,ax] of [[-10.5,0,0],[10.5,0,0],[0,-10.5,1],[0,10.5,1],[-10.5,14,0],[10.5,14,0]]){if(fz+dz<L.z1-6)mlBench(st,fx+dx,fz+dz,ax);}}
  // 화단 + 나무
  const pot=(x,z,s)=>{st.box(x,SIDE_H+0.3,z,2.2,0.6,2.2,C('#a89c8c'),{top:C('#4a3626')});for(const [u,v] of [[-.68,-.68],[.68,-.68],[.68,.68],[-.68,.68]])grnShrub(x+u,SIDE_H+.58,z+v,.40,.42,2);addStatic(new Body({shape:'box',hw:1.1,hl:1.1,x,z,h:0.75,kind:'bench',static:true}));addTree(x,z,s,SIDE_H+0.4);};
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
function isLand(x,z){if(inRealZ(x,z))return !realOut(x,z);return x>-XW&&x<XW&&z>-XW&&z<XW&&!(z>RZ0&&z<RZ1);}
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
var TL={on:false,off:/noter/.test(location.hash),raw:null,M:null,H:null,h0:0};
const TL_X=-HALF,TL_C=30;
function tlSet(buf){const D=realParse(buf),M=JSON.parse(new TextDecoder().decode(D.meta)),n=M.NX*M.NZ,H=new Float32Array(n),up=new Int32Array(M.NX);for(let j=0,k=0;j<M.NZ;j++)for(let i=0,l=0;i<M.NX;i++,k++){l+=((D.hh[k]<<8|D.hl[k])<<16)>>16;up[i]+=l;H[k]=up[i]*M.q;}TL.M=M;TL.H=H;TL.on=true;}
function tlH(x,z){if(!TL.on)return 0;const M=TL.M,a=(x-M.X0)/TL_C,b=(z-M.Z0)/TL_C,i=Math.floor(a),j=Math.floor(b);if(i<0||j<0||i>=M.NX-1||j>=M.NZ-1)return 0;const u=a-i,v=b-j,k=j*M.NX+i,H=TL.H,p=H[k+1],q=H[k+M.NX];if(u+v<1){const c=H[k];return c+(p-c)*u+(q-c)*v;}const c=H[k+M.NX+1];return c+(q-c)*(1-u)+(p-c)*(1-v);}
function tlCut(P,ax,c){const A=[],B=[];for(let i=0,n=P.length;i<n;i++){const p=P[i],q=P[(i+1)%n],dp=ax===2?p[0]+p[2]-c:p[ax?2:0]-c,dq=ax===2?q[0]+q[2]-c:q[ax?2:0]-c;if(dp<=1e-4)A.push(p);if(dp>=-1e-4)B.push(p);if(dp<-1e-4&&dq>1e-4||dp>1e-4&&dq<-1e-4){const t=dp/(dp-dq),m=new Array(p.length);for(let k=0;k<p.length;k++)m[k]=p[k]+(q[k]-p[k])*t;A.push(m);B.push(m);}}return [A,B];}
function tlBent(x0,z0,x1,z1,x2,z2,tol){const a=tlH(x0,z0),b=tlH(x1,z1),c=tlH(x2,z2),D=(p,q,r,n)=>{for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v;if(Math.abs(tlH(x0*w+x1*u+x2*v,z0*w+z1*u+z2*v)-(p*w+q*u+r*v))>tol)return true;}return false;};const L=Math.max(Math.abs(x1-x0),Math.abs(x2-x0),Math.abs(x2-x1),Math.abs(z1-z0),Math.abs(z2-z0),Math.abs(z2-z1));return D(a,b,c,Math.min(12,Math.max(3,Math.ceil(L/7))));}
function tlSplit(mb,small,lod){const p=mb.p,n=p.length/9|0;if(!n)return 0;const N=mb.n,C_=mb.c,U=mb.u,E=mb.e,q=TL_C;let any=0;const oP=[],oN=[],oC=[],oU=[],oE=[];let from=0;
  const flush=to=>{for(let k=from*9;k<to*9;k++){oP.push(p[k]);oN.push(N[k]);oC.push(C_[k]);}for(let k=from*6;k<to*6;k++)oU.push(U[k]);if(E)for(let k=from*3;k<to*3;k++)oE.push(E[k]);};
  for(let t=0;t<n;t++){const o=t*9,x0=p[o],x1=p[o+3],x2=p[o+6],z0=p[o+2],z1=p[o+5],z2=p[o+8],mx=Math.min(x0,x1,x2),Mx=Math.max(x0,x1,x2),mz=Math.min(z0,z1,z2),Mz=Math.max(z0,z1,z2),flat=Math.abs(N[o+1])>.9;
    if(!flat&&Mx-mx+Mz-mz<small)continue;
    const a0=Math.floor((mx-TL_X+1e-3)/q),a1=Math.floor((Mx-TL_X-1e-3)/q),b0=Math.floor((mz-TL_X+1e-3)/q),b1=Math.floor((Mz-TL_X-1e-3)/q),s0=x0+z0,s1=x1+z1,s2=x2+z2,d0=Math.floor((Math.min(s0,s1,s2)-2*TL_X+1e-3)/q),d1=Math.floor((Math.max(s0,s1,s2)-2*TL_X-1e-3)/q);
    if(a0>=a1&&b0>=b1&&d0>=d1)continue;if(Mx-mx+Mz-mz<.05||!tlBent(x0,z0,x1,z1,x2,z2,lod?.13:flat?.009:.035))continue;
    any++;flush(t);from=t+1;const V=k=>{const i=o+k*3,w=t*6+k*2;return [p[i],p[i+1],p[i+2],N[i],N[i+1],N[i+2],C_[i],C_[i+1],C_[i+2],U[w],U[w+1],E?E[t*3+k]:0];};let L=[[V(0),V(1),V(2)]];
    for(let ax=0;ax<3;ax++){const lo=ax===0?a0:ax===1?b0:d0,hi=ax===0?a1:ax===1?b1:d1,b=ax===2?2*TL_X:TL_X;for(let g=lo+1;g<=hi;g++){const c=b+g*q,R=[];for(const Q of L){const [A,B]=tlCut(Q,ax,c);if(A.length>2)R.push(A);if(B.length>2)R.push(B);}L=R;}}
    for(const Q of L)for(let k=1;k+1<Q.length;k++){const A=Q[0],B=Q[k],D=Q[k+1],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=D[0]-A[0],vy=D[1]-A[1],vz=D[2]-A[2],cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx;if(cx*cx+cy*cy+cz*cz<1e-8)continue;for(const v of [A,B,D]){oP.push(v[0],v[1],v[2]);oN.push(v[3],v[4],v[5]);oC.push(v[6],v[7],v[8]);oU.push(v[9],v[10]);if(E)oE.push(v[11]);}}}
  if(!any)return 0;flush(n);mb.p=oP;mb.n=oN;mb.c=oC;mb.u=oU;if(E)mb.e=oE;return any;}
function tlSplitCtx(Cq){if(!CUR||!TL.on||!wzAt(Cq.ci,Cq.cj))return;let mx=0;for(let i=0;i<=7;i++)for(let j=0;j<=7;j++)mx=Math.max(mx,tlH(Cq.X0+i*30,Cq.Z0+j*30));if(mx<.01)return;if(CUR.tlB)for(const b of CUR.tlB)tlBldDo(b);CUR.tlB=null;for(const n in CUR.mbs){const mb=CUR.mbs[n];if(mb&&mb.p&&mb.p.length&&mb.n.length===mb.p.length)tlSplit(mb,n==='wall'||n==='lod'?5:7,n==='lod');}}
function tlMark(){if(!TL.on)return null;const m={};for(const n in CUR.mbs)m[n]=CUR.mbs[n]&&CUR.mbs[n].p?CUR.mbs[n].p.length:0;return m;}
function tlBld(m,cx,cz,h){if(m)(CUR.tlB||(CUR.tlB=[])).push([m,tlMark(),cx,cz,h]);}
function tlBldDo([m,e,cx,cz,h]){const c=tlH(cx,cz),y0=h>6?4.2:.3;for(const n in e){const mb=CUR.mbs[n];if(!mb||!mb.p)continue;const p=mb.p,E=e[n];for(let i=m[n]||0;i<E;i+=3){const y=p[i+1];if(y<=y0)continue;const w=Math.min(1,(y-y0)/Math.max(.5,h-y0));p[i+1]=y+(c-tlH(p[i],p[i+2]))*w;}}}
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
    {grnPot(st,x,Y,z,sz*.42,ph,pc,k,hh);return;}sgxBox(st,x,Y,z,rx,rz,sz*.8,ph,sz*.8,pc);const w=Math.min(W,1.0),d=.7071;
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
const SGX_DR=[];
var SGX_DG;
function sgxDoorNear(x,z){const a=x*10,b=z*10;if(!SGX_DG){SGX_DG=new Map();for(let i=0;i<SGX_DR.length;i+=2){const k=Math.floor(SGX_DR[i]/40)*100000+Math.floor(SGX_DR[i+1]/40);let l=SGX_DG.get(k);if(!l)SGX_DG.set(k,l=[]);l.push(i);}}
  const u=Math.floor(a/40),v=Math.floor(b/40);for(let e=u-1;e<=u+1;e++)for(let f=v-1;f<=v+1;f++){const l=SGX_DG.get(e*100000+f);if(l)for(const i of l){const p=SGX_DR[i]-a,q=SGX_DR[i+1]-b;if(p<14&&p>-14&&q<14&&q>-14&&p*p+q*q<196)return true;}}return false;}
function sgxFree(R,x,z){if(Math.abs(x-R[1])>CHW/2-1.5||Math.abs(z-R[2])>CHW/2-1.5||sgxIn(R,x,z,.3)||sgxDoorNear(x,z))return false;const rt=R[0].rt,ox=R[1],oz=R[2],K=0.01,px=(x-ox)/K,pz=(z-oz)/K,g=55;
  for(let i=0;i+5<rt.length;i+=6){const ax=rt[i],az=rt[i+1],bx=rt[i+2],bz=rt[i+3],cx=rt[i+4],cz=rt[i+5];if(px<Math.min(ax,bx,cx)-g||px>Math.max(ax,bx,cx)+g||pz<Math.min(az,bz,cz)-g||pz>Math.max(az,bz,cz)+g)continue;
    const s=(bx-ax)*(cz-az)-(bz-az)*(cx-ax)>0?1:-1,e=(x0,z0,x1,z1)=>((x1-x0)*(pz-z0)-(z1-z0)*(px-x0))*s>-g*Math.hypot(x1-x0,z1-z0);if(e(ax,az,bx,bz)&&e(bx,bz,cx,cz)&&e(cx,cz,ax,az))return false;}
  return true;}
function sgxSeg(Cq,xa,za,rx,rz,a,b,k){if(k>14||CUR&&CUR.lod||b-a<2.4)return;const T=REAL.T.get(Cq.ci*1000+Cq.cj);if(!T)return;const R=[T,(Cq.X0+Cq.X1)/2,(Cq.Z0+Cq.Z1)/2],nx=-rz,nz=rx,st=LB('stat'),sg=LB('ssign'),P=(s,d)=>[xa+rx*s+nx*d,za+rz*s+nz*d],n=Math.max(1,Math.round((b-a)/5.4)),w=(b-a)/n;
  const q=P((a+b)/2,1.7);if(sgxIn(R,q[0],q[1],.1))return;let t=SGX_KT[k];if(k===9){const c=P((a+b)/2,0);t=SGX_HAIR.some(h=>Math.hypot(h[0]-c[0],h[1]-c[1])<(b-a)/2+1)?8:t;}for(let i=0;i<n;i++)sgxDeco(st,sg,P,rx,rz,a+w*i,w,t,3.12,sgxFr(R),SGX_UP&&k===15);}
const SGX_HAIR=[];
function sgxRealHair(Cq,T,ox,oz){const R=[T,ox,oz],hw=(Cq.X1-Cq.X0)/2;for(const [x,z,nx,nz] of SGX_HAIR){if(Math.abs(x-ox)>hw||Math.abs(z-oz)>hw)continue;const rx=nz,rz=-nx;
    for(const u of [1.05,-1.05,.85,-.85]){const wx=x-nx+rx*u,wz=z-nz+rz*u;if(!sgxIn(R,wx-nx*.3,wz-nz*.3,.02)||sgxIn(R,wx+nx*.55,wz+nz*.55,.05))continue;sgxPole(LB('stat'),LB('ssign'),wx+nx*.34,wz+nz*.34,rx,rz,1.4,1.3,.15,.34);break;}}}
function sgxShopX(K){const {S,T,W,dc,P:P0,nx,nz}=K;if(CUR&&CUR.lod||T.key==='subway'||T.L&&T.L.carts)return;const st=LB('stat',S.fx,S.fz),sg=LB('ssign',S.fx,S.fz),rx=nz,rz=-nx,A=P0(-W/2,0),B=P0(W/2,0),fl=(B[0]-A[0])*rx+(B[1]-A[1])*rz<0,O=fl?B:A,P=(s,d)=>[O[0]+rx*s+nx*d,O[1]+rz*s+nz*d];
  const hair=T.key==='hair'&&(!INT_RS||/헤어|hair|미용|바버|barber|이발|살롱|salon|컷/i.test(INT_RS[10]||''));
  if(hair){for(const s of [-.02,W+.02]){const q=P(s,.4);sgxPole(st,sg,q[0],q[1],rx,rz,1.45,1.25,.15,.4);}if(!INT_RS)sgxBlade(st,sg,P,rx,rz,.5,.1,4.36,.86,.86*368/96,.13,0,(64%21)*96,1984+Math.floor(64/21)*368,96,368);}
  const q=P(W/2,0),h=sgxH(q[0],q[1],91),t=T.food?9:T.key==='pharm'?4:T.key==='hair'?8:9;
  if(!INT_RS&&h<.45&&W>4){const w=Math.min(3.2,W-.5),D=W/2+(fl?-dc:dc),s=Math.max(.2,Math.min(W-w-.2,D-w/2));sgxAwn(sg,P,rx,rz,s,w,2.97,.03,.95,Math.floor(h*35.4)&15);}   // 문 위 차양
  if(INT_RS)return;const D=W/2+(fl?-dc:dc);for(const s of [.75,W-.75]){if(Math.abs(s-D)<2.0)continue;const g=P(s,.62),r=sgxH(g[0],g[1],96);if(r<.25)sgxProp(st,sg,g[0],g[1],rx,rz,0,t,0);else if(r<.62)sgxProp(st,sg,g[0],g[1],rx,rz,2,t,sgxH(g[0],g[1],97));}}
let SGX_SB=null;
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
function realClampTile(ci,cj,T){const Q=getChunk(ci,cj);if(!Q||!T.bv)return;const ox=(Q.X0+Q.X1)/2,oz=(Q.Z0+Q.Z1)/2,m=3,gx=ci>=0&&ci<=47,x0=!gx&&ci>47||ci===47&&cj<28?REAL_GX+m:-1e6,x1=ci<0&&cj<28?-REAL_GX-m:1e6,z0=gx&&cj>=28?REAL_GZ+m:-1e6,z1=1e6;
  if(!(cj<=28&&(ci===-1||ci===47||ci===48)||cj===28&&gx))return;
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
var SHPSL=null,SHPV0=null;
function makeShop(B,cx,cz,w,d,h,side,T,force){
  const nx=side===0?1:side===1?-1:0,nz=side===2?1:side===3?-1:0;   // 바깥쪽 법선
  const tx=-nz,tz=nx;                                                 // 접선
  const L=nx?d:w,Db=nx?w:d;                                           // 정면 길이 · 건물 깊이
  const W=Math.min(L-1.4,15.5),Dp=Math.min(Db-2.2,T.dm||(force?9.5:10.5));
  if(W<(T.lay?5.6:8)||Dp<6.2)return false;
  T=T.key==='mart'?Object.assign({},T,MART_CHAINS[force?0:(T.chain!==undefined?T.chain:(martN++%MART_CHAINS.length))]):Object.assign({},T,{fas:FAS[T.key]});
  const ex=(L-W)/2-0.7;let off=force&&force.off!=null?clamp(force.off,-ex,ex):rand(-ex,ex);
  const fx=cx+nx*w/2+tx*off,fz=cz+nz*d/2+tz*off;                    // 정면 위 실내 중심 (u=0, v=0)
  const P=(u,v)=>[fx+tx*u-nx*v,fz+tz*u-nz*v];
  const toL=(x,z)=>{const dx=x-fx,dz=z-fz;return [dx*tx+dz*tz,-(dx*nx+dz*nz)];};
  const aabb=(u0,u1,v0,v1)=>{const a=P(u0,v0),b=P(u1,v1);return [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];};
  const F0=SIDE_H,Hc=SIDE_H+(T.hc||3.55),DW=SHOP_DOOR;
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
  if(T.key==='mart'&&!T.rx){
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
  }else if((T.key==='chicken'||T.key==='bunsik')&&!T.rx){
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
  if(SHPSL&&!SHPSL.p){SHPSL.p=plan;SHPSL.M=M;SHPSL.R=Math.random;SHPSL.L=S.lights;}else for(const f of plan)f();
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
function adlStreet(i,j,di,dj){if(ADL_OFF)return;const sp=laneSpec(i,j,di,dj);if(!sp.bus&&!sp.mid)return;const v=dj!==0,ib=i+di,jb=j+dj,c0=v?rc(i):rc(j),sA=(v?rc(j):rc(i))+(v?nodeHZ(i,j):nodeHX(i,j)),sB=(v?rc(jb):rc(ib))-(v?nodeHZ(ib,jb):nodeHX(ib,jb)),sm=(v?rc(j)+rc(jb):rc(i)+rc(ib))/2;
  for(const side of [1,-1]){if(hash2(i*2+(side>0?1:0),j*2+di,961)>0.3)continue;const B=v?getBlock(side>0?i:i-1,j):getBlock(i,side>0?j:j-1);if(!B||!B.land||B.real||!TREE_T.has(B.type))continue;
    const k0=Math.floor(hash2(i,j*2+side,962)*4),stop=hash2(i*3+(v?-side:side)+1,j*3+di,88)<=0.55?(v?-side:side)>0?sA+16:sB-16:1e9;let n=0;
    for(let s=sA+15.5;s<sB-9&&n<2;s+=15){if(Math.abs(s-sm-14)<2.5||Math.abs(s-sm+14)<2.5||Math.abs(s-stop)<5)continue;const lat=c0+side*(sp.hw+0.75);if(adlNear(v?lat:s,v?s:lat,1.3))continue;n++;const k=12+(k0+n)%4,k2=12+(k0+n+1)%4;adlFlag(v?lat:s,v?s:lat,v?side:0,v?0:side,k,k2);}}}
function adlLot(B,ix0,iz0,ix1,iz1){if(ADL_OFF||hash2(B.i,B.j,971)>0.6)return;const e=hash2(B.i,B.j,972)<0.5?1:-1,x=e>0?ix1-0.6:ix0+0.6,z=B.cz+(hash2(B.i,B.j,973)-0.5)*10;for(const o of [-2.4,-1.2,0,1.2,2.4])if(adlNear(x,z+o,0.8))return;adlStand(x,z,0,-e,974);}
const ADL_REAL=[];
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
  if(x||z)grnSlab(q);   // 본(0,0)은 여러 동이 같이 쓰므로 genApt 가 동마다 심는다 (src/grn.js)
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
function aptlYards(T,ox,oz,K,lod,late){if(!lod&&!late)return;const bi=T.bi,bv=T.bv,bs=T.bs,cb=T.cb,G=lod?LB('lod'):LB('grass'),st=lod?null:LB('stat');
  for(let k=0;k+14<=bi.length;k+=14){if(bi[k+11]!==0)continue;const v0=bi[k],n=bi[k+1],X=i=>bv[(v0+i%n)*2]*K,Z=i=>bv[(v0+i%n)*2+1]*K;   // 조각 가운데에서 잰 자리
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){x0=Math.min(x0,X(i));x1=Math.max(x1,X(i));z0=Math.min(z0,Z(i));z1=Math.max(z1,Z(i));}x0-=5;x1+=5;z0-=5;z1+=5;
    const tr=[],bx=[];for(const A of [T.pt,T.gt])for(let i=0;i+5<A.length;i+=6){const a=A[i]*K,b=A[i+1]*K,c=A[i+2]*K,d=A[i+3]*K,e=A[i+4]*K,f=A[i+5]*K;if(Math.max(a,c,e)<x0||Math.min(a,c,e)>x1||Math.max(b,d,f)<z0||Math.min(b,d,f)>z1)continue;tr.push(a,b,c,d,e,f);}
    for(let i=0;i+5<cb.length;i+=6){const r=Math.hypot(cb[i+2],cb[i+3])*K,a=cb[i]*K,b=cb[i+1]*K;if(a+r>x0&&a-r<x1&&b+r>z0&&b-r<z1)bx.push(a,b,cb[i+2]*K,cb[i+3]*K,Math.cos(cb[i+4]/10000),Math.sin(cb[i+4]/10000));}
    const on=(x,z)=>{for(let i=0;i<tr.length;i+=6){const a=(tr[i+2]-tr[i])*(z-tr[i+1])-(tr[i+3]-tr[i+1])*(x-tr[i]),b=(tr[i+4]-tr[i+2])*(z-tr[i+3])-(tr[i+5]-tr[i+3])*(x-tr[i+2]),c=(tr[i]-tr[i+4])*(z-tr[i+5])-(tr[i+1]-tr[i+5])*(x-tr[i+4]);if((a>=0&&b>=0&&c>=0)||(a<=0&&b<=0&&c<=0))return true;}return false;};
    const free=(x,z)=>{for(let i=0;i<bx.length;i+=6){const dx=x-bx[i],dz=z-bx[i+1];if(Math.abs(dx*bx[i+4]-dz*bx[i+5])<bx[i+2]&&Math.abs(dx*bx[i+5]+dz*bx[i+4])<bx[i+3])return false;}return true;};
    for(let i=0;i<n;i++){const xa=X(i+1),za=Z(i+1),L=Math.hypot(X(i)-xa,Z(i)-za);if(L<4||bs[v0+i])continue;const rx=(X(i)-xa)/L,rz=(Z(i)-za)/L,nx=-rz,nz=rx,m=Math.max(1,Math.round(L/5)),w=L/m,D=[];
      const at=(s,d)=>[xa+rx*s+nx*d,za+rz*s+nz*d],ok=(q,d)=>!w27Door(ox+at(w*(q+.5),.6)[0],oz+at(w*(q+.5),.6)[1])&&[.1,.5,.9].every(f=>[d*.6,d+.8,d+1.6].every(e=>{const p=at(w*(q+f),e);return on(p[0],p[1])&&free(p[0],p[1]);}));
      for(let q=0;q<m;q++)D.push(ok(q,3)?3:ok(q,1.4)?1.4:0);
      for(let q=0;q<m;){let e=q+1;while(e<m&&D[e]===D[q])e++;const d=D[q],a=w*q,b=w*e;q=e;if(!d)continue;
        const p=at(a,0),r=at(b,0),t=at(b,d),u=at(a,d),y=SIDE_H+(lod?.01:.012),c=lod?LOD_FLAT.grass:WHITE,us=lod?0:1/8;
        realTri(G,ox+p[0],y,oz+p[1],ox+r[0],y,oz+r[1],ox+t[0],y,oz+t[1],c,us);realTri(G,ox+p[0],y,oz+p[1],ox+t[0],y,oz+t[1],ox+u[0],y,oz+u[1],c,us);
        if(!lod){st.face(ox+u[0],SIDE_H,oz+u[1],rx,0,rz,0,1,0,b-a,.12,APL_G.in);st.face(ox+u[0],SIDE_H+.12,oz+u[1],rx,0,rz,-nx,0,-nz,b-a,.16,APL_G.cop);}}
      if(!lod)for(let q=0;q<m;q++){if(!D[q])continue;grnYard(ox,oz,at,w,q,m,D,k,i,v0);}}}}
const APL_VL=['#c9c0ae','#bfc1c0','#cbc8c1','#c9baa8','#b5a896','#bcc3bd'].map(h=>new THREE.Color(h));
function aptlVi(kind,sty,lm,hv){return (kind===1||kind===2)&&(sty===2||sty===4)&&!lm?[sty===2?13:14,Math.floor(hv*24.99)]:null;}
function aptlViWall(v,u,L,h,wm){const c=Math.ceil(u*4-.02);wm.ev=v[0]+v[1]/64;_rTint.r=-1-c;_rTint.g=L;_rTint.b=h;return c/4;}
function aptlVilla(cx,cz,w,d,h,sty,uo,vo){const wm=LB('wall',cx,cz);if(sty===1){wm.ev=1;wallBox(wm,cx,cz,w,d,SIDE_H,h,uo,vo);lodBox(cx,cz,w,d,SIDE_H,h,1);return;}
  const k=Math.floor(hash2(Math.round(cx*2),Math.round(cz*2),77)*24.99),c=_aplC;wm.ev=(sty===2?13:14)+k/64;
  [[cx+w/2,cz+d/2,0,-1,d],[cx-w/2,cz-d/2,0,1,d],[cx-w/2,cz+d/2,1,0,w],[cx+w/2,cz-d/2,-1,0,w]].forEach(([x,z,rx,rz,L],i)=>{const u=uo+i*1.25;c.r=-1-Math.round(u*4);c.g=L;c.b=h;wm.face(x,SIDE_H,z,rx,0,rz,0,1,0,L,h-SIDE_H,c,1/12,1/24,u,vo+SIDE_H/24);});
  if(CUR&&CUR.lod)farBox(LB('lod',cx,cz),cx,cz,w,d,SIDE_H,h,APL_VL[k%6]);}
const GRN0=[],GRN_M=840;
function grnOut(){if(!CUR)return GRN0;const d=CUR.doors||(CUR.doors=[]);return d.grn||(d.grn=[]);}
function grnNz(s,k,n){const i=Math.floor(s),f=s-i,u=f*f*(3-2*f);return hash2(i,k,n)*(1-u)+hash2(i+1,k,n)*u;}
const GRN_KD=[[.74,1,.0],[.5,.93,.0],[.58,.95,.3],[.82,.9,.12]];
function grnHedge(x0,z0,x1,z1,w,k,kd,e0,e1){if(CUR&&CUR.lod)return;const L=Math.hypot(x1-x0,z1-z0);if(L<.4)return;const ux=(x1-x0)/L,uz=(z1-z0)/L,nx=uz,nz=-ux,y=SIDE_H-.02,K=GRN_KD[kd],sd=Math.round(x0*nx*4+z0*nz*4)+kd*7,s0=x0*ux+z0*uz;
  const at=(s,o)=>{const a=s0+s,m=grnNz(a/1.25,sd,440),q=grnNz(a/.42,sd,441);let h=K[0]*k*(kd<2?.93+.12*m+.06*q:.62+.34*m+.2*q),b=kd<2?1:.82+.3*q;const c=Math.min(e0?s:9,e1?L-s:9);if(c<.35){const f=.55+.45*Math.sqrt(Math.max(0,c/.35));b*=f;h*=.35+.65*f;}
    o.h=h;o.w=w*b;o.o=(grnNz(a/2.1,sd,442)-.5)*(kd<2?.05:.14);o.g=grnNz(a/3.3,sd,443);return o;};
  // 몸통: 단면 다섯 점을 1 m 마다
  const mb=LB('hedge',x0,z0),N=Math.max(2,Math.round(L/1.05)),P=[[-1,0,.34],[-.97,.84,.8],[0,1,1],[.97,.84,.8],[1,0,.34]],Q={};let A=null;
  const tri=(a,b,c)=>{for(const v of [a,b,c]){mb.p.push(v[0],v[1],v[2]);mb.n.push(v[3],v[4],v[5]);mb.c.push(v[6],v[7],kd/8);mb.u.push(v[8],v[9]);}};
  for(let i=0;i<=N;i++){const s=L*i/N,m=at(s,Q),X=x0+ux*s+nx*m.o,Z=z0+uz*s+nz*m.o,B=P.map(([a,b,c],j)=>{const l=j===2?0:Math.sign(a)*(j%4?.62:.95),t=j===2?1:j%4?.78:.3;return [X+nx*a*m.w,y+m.h*b,Z+nz*a*m.w,nx*l,t,nz*l,c,m.g,(s0+s)*.8,(j<2?-1:j>2?1:0)*(m.w+(j%4?0:m.h*.84))*.8+3];});
    if(A)for(let j=0;j<4;j++){tri(A[j],A[j+1],B[j+1]);tri(A[j],B[j+1],B[j]);}
    if(i===0&&e0||i===N&&e1){const g=i?1:-1,C=B.map(v=>{const q=v.slice();q[3]=ux*g;q[5]=uz*g;q[4]=.2;return q;});for(let j=1;j<4;j++)if(i)tri(C[0],C[j+1],C[j]);else tri(C[0],C[j],C[j+1]);}A=B;}
  grnRow(x0-ux*(e0?.18:0),z0-uz*(e0?.18:0),x1+ux*(e1?.18:0),z1+uz*(e1?.18:0),w+.22);
  // 잎가지 더미
  const O=grnOut(),st=kd===1?.33:.38,M=Math.max(1,Math.round(L/st)),R=w>.27?2:1;for(let i=0;i<M;i++)for(let r=0;r<R;r++){const h=hash2(Math.round((x0+i*st*ux)*16)+r*3,Math.round((z0+i*st*uz)*16)+r*5,444),h2=h*7.31%1,h3=h*31.7%1,s=(i+.5+(h-.5)*.4+(r?.24:-.24)*(R>1?1:0))*L/M,m=at(Math.min(L-.05,Math.max(.05,s)),Q);
    if(kd===3&&h2<.12)continue;const la=(R>1?(r-.5)*.92*m.w:0)+m.o+(h2-.5)*.06,sx=(R>1?m.w*.66:m.w*.95)+.12;
    O.push(x0+ux*s+nx*la,y,z0+uz*s+nz*la,sx/.42,m.h*(kd<2?.985+.05*h3:.9+.24*h3)/.5,h*31.4,.88+.2*h3,m.g*.75+.25*h2,kd);}}
function grnYard(ox,oz,at,w,q,m,D,k,i,v0){const h=hash2(k,v0,445),kd=h<.44?0:h<.72?1:h<.9?2:3,l=q>0&&D[q-1],r=q<m-1&&D[q+1],a=at(w*q+(l?-.03:.2),.5),b=at(w*(q+1)-(r?-.03:.2),.5);
  grnHedge(ox+a[0],oz+a[1],ox+b[0],oz+b[1],.33,.92+.2*hash2(i,v0,446),kd,!l,!r);}
function grnSlab(q){if(CUR&&CUR.lod)return;const {x,z,hl,hd,bx,bz}=q,gx=-bz,gz=bx,P=(s,n)=>[x+gx*s+bx*n,z+gz*s+bz*n],h=hash2(Math.round(x),Math.round(z),447),kd=h<.5?0:h<.8?1:2;
  for(const f of [-1,1])for(const s of [-1,1]){const a=f<0&&!q.front2?.4:3.4,p=P(s*a,f*(hd+.6)),e=P(s*(hl-.6),f*(hd+.6));grnHedge(p[0],p[1],e[0],e[1],.33,.95+.15*h,kd,1,1);}}
let grnA=null;
function grnMask(Cq){const C=CUR;if(!C||C.lod)return;grnSoilC();if(!C.mbs.grass||!C.mbs.grass.p.length)return;const N=GRN_M,X0=Cq.X0,Z0=Cq.Z0,q=(Cq.X1-Cq.X0)/N;if(!grnA||grnA.length<N*N)grnA=new Float32Array(N*N);const A=grnA.fill(-9);let any=0;
  const tri=(P,t,f)=>{const ax=(P[t]-X0)/q-.5,az=(P[t+2]-Z0)/q-.5,bx=(P[t+3]-X0)/q-.5,bz=(P[t+5]-Z0)/q-.5,cx=(P[t+6]-X0)/q-.5,cz=(P[t+8]-Z0)/q-.5,j0=Math.max(0,Math.ceil(Math.min(az,bz,cz))),j1=Math.min(N-1,Math.floor(Math.max(az,bz,cz)));
    for(let j=j0;j<=j1;j++){let a=1e9,b=-1e9;for(const [x0,z0,x1,z1] of [[ax,az,bx,bz],[bx,bz,cx,cz],[cx,cz,ax,az]]){if((z0<=j)===(z1<=j)&&z0!==j)continue;const x=z0===z1?x0:x0+(x1-x0)*(j-z0)/(z1-z0);if(x<a)a=x;if(x>b)b=x;}f(j,Math.max(0,Math.ceil(a-1e-6)),Math.min(N-1,Math.floor(b+1e-6)));}};
  {const P=C.mbs.grass.p,n=C.mbs.grass.n;for(let t=0;t+8<P.length;t+=9){if(n[t+1]<.6)continue;const y=Math.max(P[t+1],P[t+4],P[t+7]);tri(P,t,(j,a,b)=>{for(let i=a,k=j*N+a;i<=b;i++,k++)if(y>A[k]){A[k]=y;any=1;}});}}if(!any)return;
  // 잔디 위에 덮인 것: 길 · 광장 · 경계석 · 발판
  for(const l of ['side','stat','store','inter','road','sch','front','rstore','rwat']){const m=C.mbs[l];if(!m||!m.p)continue;const P=m.p,n=m.n;for(let t=0;t+8<P.length;t+=9){if(n[t+1]<.7)continue;const y=Math.max(P[t+1],P[t+4],P[t+7]);if(y>3)continue;tri(P,t,(j,a,b)=>{for(let i=a,k=j*N+a;i<=b;i++,k++)if(A[k]>-5&&y>A[k]-.004&&y<A[k]+1.2)A[k]=-9;});}}
  {const m=C.mbs.soil;if(m){const P=m.p,c=m.c;for(let t=0;t+8<P.length;t+=9){if(c[t+1]+c[t+4]+c[t+7]<2.3)continue;tri(P,t,(j,a,b)=>{for(let i=a,k=j*N+a;i<=b;i++,k++)A[k]=-9;});}}}
  for(const s of C.statics){if(s.kind==='tree'||s.kind==='median'||s.y>1||s.pOnly)continue;const c=Math.cos(s.a||0),n=Math.sin(s.a||0),bx=s.shape==='box',hw=(bx?s.hw:s.r)+.06,hl=(bx?s.hl:s.r)+.06,R=Math.hypot(hw,hl);const i0=Math.max(0,Math.floor((s.x-R-X0)/q)),i1=Math.min(N-1,Math.ceil((s.x+R-X0)/q)),j0=Math.max(0,Math.floor((s.z-R-Z0)/q)),j1=Math.min(N-1,Math.ceil((s.z+R-Z0)/q));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*N+i;if(A[k]<-5)continue;const dx=X0+(i+.5)*q-s.x,dz=Z0+(j+.5)*q-s.z;if(bx?Math.abs(dx*c-dz*n)<hw&&Math.abs(dx*n+dz*c)<hl:dx*dx+dz*dz<hw*hw)A[k]=-9;}}
  const M=new Uint8Array(N*N/8);let c=0;for(let k=0;k<N*N;k++)if(A[k]>-5){M[k>>3]|=1<<(k&7);c++;}if(c){(C.doors||(C.doors=[])).grM=M;grnRoots(X0,Z0,Cq.X1-Cq.X0);}}
const GRN_DR=24,GRN_GW=.5,_grnC=new THREE.Color();
function grnCurbs(src,dst,out){const P=src.p,N=src.n,C=src.c,n=P.length/18|0;if(!n)return;const ca=COL.curb,cb=COL.curbTop,za=REAL_MC[2],zb=COL.xwalk,is=(q,c)=>C[q]===c.r&&C[q+1]===c.g&&C[q+2]===c.b,Z=[],E=[];let w=0,cut=null;
  const NT=P.length/9|0;for(let t=0;t<NT;t++){const o=t*9;if(N[o+1]>.9&&P[o+1]>.015&&P[o+1]<.026&&(is(o,za)||is(o,zb)))Z.push((P[o]+P[o+3]+P[o+6])/3,(P[o+2]+P[o+5]+P[o+8])/3);}
  for(let t=0;t<NT;t++){const o=t*9;let k=-1;if(P[o+1]<SIDE_H+.01&&P[o+1]>-.01&&P[o+4]<SIDE_H+.01){if(is(o,ca)&&Math.abs(N[o+1])<.1&&P[o+1]===0&&P[o+4]===0&&P[o+7]>.1&&P[o+7]<SIDE_H+.01)k=0;else if(is(o,cb)&&N[o+1]>.9)k=1;}
    // 네모 하나(세모 둘)씩: 꼭짓점 0→1 은 아래 변, 1→2 는 위로
    if(k>=0&&t+1<NT&&P[o+9]===P[o]&&P[o+11]===P[o+2]&&P[o+12]===P[o+6]&&P[o+14]===P[o+8]){E.push(o,k);cut=cut||new Uint8Array(NT);cut[t]=cut[t+1]=1;t++;}}
  if(!cut)return;const put=(a,b,c,d,nx,ny,nz,k,wd,U,an=0)=>{const v=[a,b,c,a,c,d],u=[U[0],U[1],U[2],U[0],U[2],U[3]];for(let i=0;i<6;i++){dst.p.push(v[i][0],v[i][1],v[i][2]);dst.n.push(nx,ny,nz);dst.c.push(k/8,wd,an);dst.u.push(u[i][0],u[i][1]);}};
  for(let e=0;e<E.length;e+=2){const o=E[e],k=E[e+1],A=[P[o],P[o+1],P[o+2]],B=[P[o+3],P[o+4],P[o+5]],D=[P[o+6],P[o+7],P[o+8]],F=[P[o+15],P[o+16],P[o+17]];
    if(k===1){const l1=Math.hypot(B[0]-A[0],B[2]-A[2]),l2=Math.hypot(D[0]-B[0],D[2]-B[2]),al=l1>=l2,q=al?[A,B,D,F]:[B,D,F,A],L=al?l1:l2,W=al?l2:l1,ux=(q[1][0]-q[0][0])/(L||1),uz=(q[1][2]-q[0][2])/(L||1),s=q[0][0]*ux+q[0][2]*uz;put(q[0],q[1],q[2],q[3],0,1,0,1,W,[[s,0],[s+L,0],[s+L,W],[s,W]]);continue;}
    const L=Math.hypot(B[0]-A[0],B[2]-A[2]);if(L<.02)continue;const ux=(B[0]-A[0])/L,uz=(B[2]-A[2])/L,nx=-uz,nz=ux,H=D[1],s=A[0]*ux+A[2]*uz;put(A,B,D,F,nx,0,nz,0,H,[[s,0],[s+L,0],[s+L,H],[s,H]]);
    // 옆이 차도인 연석만 (N = 바깥 = 차도 쪽)
    const ox=N[o],oz=N[o+2],g=GRN_GW;out.push(A[0],A[2],B[0],B[2]);
    const j=L<3?.1:0,p=(a,l)=>[A[0]+ux*a+ox*l,0,A[2]+uz*a+oz*l],y=(q,h)=>(q[1]=h,q),s0=s-j,s1=s+L+j;put(y(p(-j,g),.006),y(p(L+j,g),.006),y(p(L+j,0),.011),y(p(-j,0),.011),0,1,0,2,g,[[s0,g],[s1,g],[s1,0],[s0,0]]);
    if(L>6){const m=L>30?9.5:2;for(let c=Math.ceil((s+m)/GRN_DR)*GRN_DR;c<s+L-m;c+=GRN_DR){const a=c-s,x=A[0]+ux*a+ox*.5,z=A[2]+uz*a+oz*.5;let bad=false;for(let i=0;i<Z.length;i+=2)if((Z[i]-x)**2+(Z[i+1]-z)**2<9){bad=true;break;}if(bad)continue;
      put(y(p(a-.5,.47),.013),y(p(a+.5,.47),.013),y(p(a+.5,.05),.014),y(p(a-.5,.05),.014),0,1,0,3,.42,[[-.5,.42],[.5,.42],[.5,0],[-.5,0]],Math.atan2(uz,ux)/6.2832+.5);}}}
  // 옮긴 면을 stat 에서 뺀다
  grnCut(src,cut,NT);}
function grnCurbC(){const C=CUR;if(!C||C.lod||!C.mbs.stat)return;const o=[];grnCurbs(C.mbs.stat,LB('gut'),o);if(o.length)(C.doors||(C.doors=[])).grC=Float32Array.from(o);grnPits();}
const GRNP={wood:['#6f5640','#64503c','#785f47','#6a5038'].map(h=>new THREE.Color(h)),iron:new THREE.Color('#2f3338'),soil:new THREE.Color('#3d2d20'),bark:new THREE.Color('#5a4632')};
function grnSlab3(mb,c,r,u,f,w,h,d,col){const F=(n,a,b,A,B,D)=>mb.face(c[0]+n[0]*D/2-a[0]*A/2-b[0]*B/2,c[1]+n[1]*D/2-a[1]*A/2-b[1]*B/2,c[2]+n[2]*D/2-a[2]*A/2-b[2]*B/2,a[0],a[1],a[2],b[0],b[1],b[2],A,B,col),N=v=>[-v[0],-v[1],-v[2]];
  F(f,r,u,w,h,d);F(N(f),N(r),u,w,h,d);F(u,r,N(f),w,d,h);F(N(u),r,f,w,d,h);F(r,N(f),u,d,h,w);F(N(r),f,u,d,h,w);}
function grnBench(mb,x,z,a,L,back=1,Y=SIDE_H){const f=[Math.sin(a),0,Math.cos(a)],r=[f[2],0,-f[0]],up=[0,1,0],P=(u,y,v)=>[x+r[0]*u+f[0]*v,Y+y,z+r[2]*u+f[2]*v],h0=Math.floor(hash2(Math.round(x*4),Math.round(z*4),455)*4);
  const sl=(y,v,t,w,k)=>{const c=Math.cos(t),s=Math.sin(t);grnSlab3(mb,P(0,y,v),r,[f[0]*s,c,f[2]*s],[f[0]*c,-s,f[2]*c],L,.032,w,GRNP.wood[(h0+k)&3]);};
  for(let k=0;k<4;k++)sl(.445-.012*Math.sin(k*1.05),-.19+k*.125,k===3?.22:k===0?-.1:0,.102,k);
  if(back)for(let k=0;k<3;k++)sl(.56+k*.125,-.275-k*.035,Math.PI/2-.27,.10,k+1);
  for(const u of [-L/2+.22,L/2-.22]){const pc=(y0,v0,y1,v1,t)=>{const dy=y1-y0,dv=v1-v0,l=Math.hypot(dy,dv),U=[f[0]*dv/l,dy/l,f[2]*dv/l],G=[f[0]*dy/l,-dv/l,f[2]*dy/l];grnSlab3(mb,P(u,(y0+y1)/2,(v0+v1)/2),r,U,G,.05,l,t,GRNP.iron);};
    pc(0,.24,.25,.19,.045);pc(.25,.19,.42,.235,.045);pc(0,-.30,.25,-.20,.045);pc(.25,-.20,.42,-.22,.045);pc(.41,-.25,.41,.24,.04);if(back){pc(.42,-.24,.90,-.375,.04);pc(.62,-.28,.655,.12,.035);pc(.655,.12,.42,.21,.035);}}}
function grnShrub(x,y,z,r,h,kd,tp){if(CUR&&CUR.lod)return;const O=grnOut(),mb=LB('hedge',x,z),q=hash2(Math.round(x*16),Math.round(z*16),456),n=tp?Math.max(2,Math.round(h/(r*1.15))):1;
  for(let k=0;k<n;k++){const t=k/n,w=r*(tp?1.08-.8*t:1),H=tp?h/n*1.5:h;O.push(x+(q-.5)*.03*k,y+h*t*(tp?.96:1),z,w*.86/.42,Math.min(H,h*(1-t)+.06)*.97/.5,q*31+k*2.1,.92+.16*(q*7%1),q*53%1,kd);}
  const S=6,ring=tp?[[1,.02,.4],[.62,.5,.85],[.05,1,1]]:[[.8,.0,.34],[.95,.55,.8],[.55,.93,1]],v=(i,j)=>{const a=i/S*6.2832+q,R=ring[j];return [x+Math.cos(a)*r*R[0]*.86,y+h*R[1]*.95,z+Math.sin(a)*r*R[0]*.86,Math.cos(a)*(j>1?.5:.92),j>1?.85:.35,Math.sin(a)*(j>1?.5:.92),R[2]*.9,q,(i/S)*r*5,h*R[1]*.8+3];};
  const T=(a,b,c)=>{for(const p of [a,b,c]){mb.p.push(p[0],p[1],p[2]);mb.n.push(p[3],p[4],p[5]);mb.c.push(p[6],p[7],kd/8);mb.u.push(p[8],p[9]);}};
  for(let i=0;i<S;i++){for(let j=0;j<2;j++){const a=v(i,j),b=v(i+1,j),c=v(i+1,j+1),d=v(i,j+1);T(a,c,b);T(a,d,c);}const a=v(i,2),b=v(i+1,2);T(a,[x,y+h*.97,z,0,1,0,.95,q,0,3],b);}}
function grnPot(st,x,y,z,r,h,col,k,H){const n=9,p=(i,R,Y)=>[x+Math.cos(i/n*6.2832)*R,Y,z+Math.sin(i/n*6.2832)*R],R0=r*.72,R1=r*1.02,R2=r*1.1,Y1=y+h,quad=(a,b,c,d,nx,ny,nz,q)=>{for(const v of [a,b,c,a,c,d]){st.p.push(v[0],v[1],v[2]);st.n.push(nx,ny,nz);st.c.push(q.r,q.g,q.b);st.u.push(0,0);}};
  for(let i=0;i<n;i++){const m=(i+.5)/n*6.2832,c=Math.cos(m),s=Math.sin(m);quad(p(i+1,R0,y),p(i,R0,y),p(i,R1,Y1-.06),p(i+1,R1,Y1-.06),c*.97,-.1,s*.97,col);quad(p(i+1,R2,Y1-.06),p(i,R2,Y1-.06),p(i,R2,Y1),p(i+1,R2,Y1),c,0,s,col);quad(p(i+1,R2,Y1),p(i,R2,Y1),p(i,R0*1.1,Y1),p(i+1,R0*1.1,Y1),0,1,0,col);
    for(const v of [p(i+1,R0*1.12,Y1-.03),p(i,R0*1.12,Y1-.03),[x,Y1+.015,z]]){st.p.push(v[0],v[1],v[2]);st.n.push(0,1,0);st.c.push(GRNP.soil.r,GRNP.soil.g,GRNP.soil.b);st.u.push(0,0);}}
  if(k===6||k===7){grnBlades(st,x,Y1-.02,z,H,k);return;}const y2=Y1-.05;if(k===1)grnShrub(x,y2,z,.27,H,1,1);else if(k===5){st.box(x,y2+H*.28,z,.045,H*.56,.045,GRNP.bark);grnShrub(x,y2+H*.42,z,.30,H*.58,0);}else if(k===2)grnShrub(x,y2,z,r*1.15,Math.min(.5,H),4+Math.floor(hash2(Math.round(x*8),Math.round(z*8),457)*3));else grnShrub(x,y2,z,k===3?.34:r*1.25,Math.min(H,.9),k===3?3:k===4?6:0);}
function grnPits(){const C=CUR;if(!C||C.lod||!C.trees||!C.doors||!C.doors.grC)return;const T=C.trees,E=C.doors.grC,mb=LB('gut');for(let i=0;i<T.length;i+=8){if(T[i+5]===6||Math.abs(T[i+1]-SIDE_H)>.03)continue;const x=T[i],z=T[i+2];let b=9,u=0,w=0;
    for(let e=0;e<E.length;e+=4){const ax=E[e],az=E[e+1],dx=E[e+2]-ax,dz=E[e+3]-az,L2=dx*dx+dz*dz;if(L2<1||Math.abs(x-ax)>Math.abs(dx)+3&&Math.abs(z-az)>Math.abs(dz)+3)continue;const t=((x-ax)*dx+(z-az)*dz)/L2;if(t<0||t>1)continue;const L=Math.sqrt(L2),d=((x-ax)*dz-(z-az)*dx)/L;if(d>.35&&d<b){b=d;u=dx/L;w=dz/L;}}
    if(b>2.6)continue;const h=Math.min(.62,b-.30);if(h<.3)continue;const P=(a,c)=>[x+u*a*h+w*c*h,SIDE_H+.007,z+w*a*h-u*c*h],q=[P(-1,-1),P(1,-1),P(1,1),P(-1,1)],U=[[-h,-h],[h,-h],[h,h],[-h,h]];
    for(const k of [0,1,2,0,2,3]){mb.p.push(q[k][0],q[k][1],q[k][2]);mb.n.push(0,1,0);mb.c.push(4/8,h,0);mb.u.push(U[k][0],U[k][1]);}grnMound(x,SIDE_H+.006,z,.27,.05);}}
const GRNS={mall:new THREE.Color('#4a3626')},GRNS0=[];
function grnSpot(x,y,z,hw,hl,a,k,m){if(CUR&&CUR.lod)return;const d=CUR?(CUR.doors||(CUR.doors=[])):null;(d?d.grS||(d.grS=[]):GRNS0).push(x,y,z,hw,hl,a,k,m);}
function grnST(mb,a,b,c,k){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,q=[a,b,c];const l=Math.hypot(nx,ny,nz)||1;if(ny<0){q=[a,c,b];nx=-nx;ny=-ny;nz=-nz;}for(const v of q){mb.p.push(v[0],v[1],v[2]);mb.n.push(nx/l,ny/l,nz/l);mb.c.push(k/8,v[3],0);mb.u.push(v[0],v[2]);}}
function grnRow(x0,z0,x1,z1,w){const L=Math.hypot(x1-x0,z1-z0);if(L<.5)return;const ux=(x1-x0)/L,uz=(z1-z0)/L,nx=uz,nz=-ux,mb=LB('soil',x0,z0),N=Math.max(2,Math.round(L/.8)),y=SIDE_H+.013,s0=x0*ux+z0*uz,sd=Math.round((x0*nx+z0*nz)*4);let A=null;
  for(let i=0;i<=N;i++){const s=L*i/N,q=.82+.42*grnNz((s0+s)/.7,sd,481),e=i===0||i===N?0:1,B=[[-1,0,0],[-.66,.55,.8],[0,1,1],[.66,.55,.8],[1,0,0]].map(([a,h,g])=>[x0+ux*s+nx*a*w*q,y+h*.062*(.6+.8*grnNz((s0+s)/.9+a,sd,482))*e,z0+uz*s+nz*a*w*q,g*e]);
    if(A)for(let j=0;j<4;j++){grnST(mb,A[j],A[j+1],B[j+1],0);grnST(mb,A[j],B[j+1],B[j],0);}A=B;}
  grnSpot((x0+x1)/2,y,(z0+z1)/2,w*.95,L/2,Math.atan2(ux,uz),0,.05);}
function grnMound(x,y,z,r,h,k=0){const n=9,mb=LB('soil',x,z),v=(i,f,g,e)=>{const a=i%n/n*6.2832,q=r*f*(.8+.4*hash2(i%n+Math.round(x*4),Math.round(z*4),483));return [x+Math.cos(a)*q,y+h*g,z+Math.sin(a)*q,e];};for(let i=0;i<n;i++){const a=v(i,1,0,0),b=v(i+1,1,0,0),c=v(i+1,.5,.75,1),d=v(i,.5,.75,1);grnST(mb,a,b,c,k);grnST(mb,a,c,d,k);grnST(mb,d,c,[x,y+h,z,1],k);}grnSpot(x,y,z,r*.95,r*.95,0,k,h);}
function grnSoils(src,dst){const P=src.p,N=src.n,C=src.c,NT=P.length/9|0,K=[[SCC.soil,0],[GRNS.mall,0],[GRNP.soil,0],[COL.dirt,1],[SCC.dirt,1]];let cut=null;
  for(let t=0;t<NT;t++){const o=t*9;if(N[o+1]<.9)continue;const q=K.find(([c])=>C[o]===c.r&&C[o+1]===c.g&&C[o+2]===c.b);if(!q)continue;cut=cut||new Uint8Array(NT);const V=i=>[P[o+i],P[o+i+1],P[o+i+2],1],quad=t+1<NT&&P[o+9]===P[o]&&P[o+11]===P[o+2]&&P[o+12]===P[o+6]&&P[o+14]===P[o+8]&&C[o+9]===C[o];
    if(quad){const a=V(0),b=V(3),c=V(6),d=[P[o+15],P[o+16],P[o+17],1],l1=Math.hypot(b[0]-a[0],b[2]-a[2]),l2=Math.hypot(d[0]-a[0],d[2]-a[2]);cut[t]=cut[t+1]=1;t++;
      if(q[1]===0&&l1<6&&l2<6){const n=Math.max(2,Math.round(l1/.45)),m=Math.max(2,Math.round(l2/.45)),h=.07,g=(i,j)=>{const u=i/n,w=j/m,x=a[0]+(b[0]-a[0])*u+(d[0]-a[0])*w,z=a[2]+(b[2]-a[2])*u+(d[2]-a[2])*w,e=16*u*(1-u)*w*(1-w);return [x,a[1]-.035+h*Math.min(1,e*1.5)*(.7+.6*hash2(Math.round(x*9),Math.round(z*9),484)),z,1];};
        for(let i=0;i<n;i++)for(let j=0;j<m;j++){grnST(dst,g(i,j),g(i+1,j),g(i+1,j+1),0);grnST(dst,g(i,j),g(i+1,j+1),g(i,j+1),0);}}
      else{grnST(dst,a,b,c,q[1]);grnST(dst,a,c,d,q[1]);}
      grnSpot((a[0]+c[0])/2,a[1],(a[2]+c[2])/2,l2/2*.94,l1/2*.94,Math.atan2(b[0]-a[0],b[2]-a[2]),q[1],q[1]?0:.03);continue;}
    cut[t]=1;grnST(dst,V(0),V(3),V(6),q[1]);if(q[1]===1){const x0=Math.min(P[o],P[o+3],P[o+6]),x1=Math.max(P[o],P[o+3],P[o+6]),z0=Math.min(P[o+2],P[o+5],P[o+8]),z1=Math.max(P[o+2],P[o+5],P[o+8]);if(t%2===0)grnSpot((x0+x1)/2,P[o+1],(z0+z1)/2,(z1-z0)/2,(x1-x0)/2,Math.PI/2,1,0);}}
  if(cut)grnCut(src,cut,NT);}
function grnCut(src,cut,NT){const Q={p:9,n:9,c:9,u:6};if(src.e)Q.e=3;for(const f in Q){const a=src[f],z=Q[f];let w=0;for(let t=0;t<NT;t++)if(!cut[t]){for(let i=0;i<z;i++)a[w+i]=a[t*z+i];w+=z;}a.length=w;}
  if(!CUR||!CUR.tlB||src!==CUR.mbs.stat)return;const N=new Int32Array(NT+1);for(let t=0;t<NT;t++)N[t+1]=N[t]+(cut[t]?0:1);const S=new Set();for(const b of CUR.tlB)for(const m of [b[0],b[1]])if(m&&!S.has(m)){S.add(m);if(m.stat!==undefined)m.stat=N[Math.min(NT,Math.round(m.stat/9))]*9;}}
function grnSoilC(){const C=CUR;if(!C||C.lod)return;if(C.mbs.stat)grnSoils(C.mbs.stat,LB('soil'));}
function grnRoots(X0,Z0,S){const C=CUR;if(!C||C.lod||!C.trees||!C.doors||!C.doors.grM)return;const M=C.doors.grM,T=C.trees,k=GRN_M/S,b=(x,z)=>{const i=Math.floor((x-X0)*k),j=Math.floor((z-Z0)*k);return i>=0&&j>=0&&i<GRN_M&&j<GRN_M&&M[(j*GRN_M+i)>>3]>>((j*GRN_M+i)&7)&1;};
  for(let i=0;i<T.length;i+=8){const x=T[i],z=T[i+2];if(T[i+5]===6||Math.abs(T[i+1]-SIDE_H)>.03||!b(x+.7,z)||!b(x-.7,z)||!b(x,z+.7)||!b(x,z-.7))continue;grnMound(x,SIDE_H+.012,z,.55+.35*hash2(Math.round(x*8),Math.round(z*8),485),.075);}}
const GRNA={b:new THREE.Color('#d9d8d0'),b2:new THREE.Color('#c3c2b9'),d:new THREE.Color('#2b2e30'),f:new THREE.Color('#54595c'),r:new THREE.Color('#7b7f82'),p:new THREE.Color('#cfc6b2')};
function grnAC(st,x,y,z,nx,nz,w){const r=[-nz,0,nx].map(v=>-v),n=[nx,0,nz],u=[0,1,0],P=(a,b,c)=>[x+r[0]*a+n[0]*c,y+b,z+r[2]*a+n[2]*c],R=.215,k=10;
  grnSlab3(st,P(0,.28,.30),r,u,n,w,.56,.29,GRNA.b);grnSlab3(st,P(0,.572,.30),r,u,n,w+.02,.022,.31,GRNA.b2);for(const s of [-1,1]){grnSlab3(st,P(s*w*.36,-.02,.24),r,u,n,.035,.035,.48,GRNA.r);grnSlab3(st,P(s*w*.36,-.13,.03),r,u,n,.035,.26,.03,GRNA.r);}
  const cx=-w*.13,F=(a,b,rr)=>P(cx+Math.cos(a)*rr,.28+Math.sin(a)*rr,.4465+b),T=(a,b,c,col)=>{for(const v of [a,b,c]){st.p.push(...v);st.n.push(nx,0,nz);st.c.push(col.r,col.g,col.b);st.u.push(0,0);}},Q=(a,b,c)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];return (uy*vz-uz*vy)*nx+(ux*vy-uy*vx)*nz>0;},t=(a,b,c,col)=>Q(a,b,c)?T(a,b,c,col):T(a,c,b,col);
  for(let i=0;i<k;i++){const a=i/k*6.2832,b=(i+1)/k*6.2832;t(F(a,.001,R),F(b,.001,R),F(0,.001,0),GRNA.d);t(F(a,.012,R+.018),F(b,.012,R+.018),F(b,.012,R-.004),GRNA.b2);t(F(a,.012,R+.018),F(b,.012,R-.004),F(a,.012,R-.004),GRNA.b2);if(i%4===0)t(F(a,.003,.03),F(a+.75,.003,R*.93),F(a+.12,.003,R*.93),GRNA.f);}
  const F2=(a,b,c,ww,hh,col)=>{const o=P(a-ww/2,b-hh/2,c);st.face(o[0],o[1],o[2],r[0],0,r[2],0,1,0,ww,hh,col);};   // 앞면만
  for(let i=1;i<5;i++){const q=R*i/5;for(const s of [-1,1])F2(cx,.28+s*q,.462,2*Math.sqrt(R*R-q*q),.007,GRNA.r);}F2(cx,.28,.463,.09,.09,GRNA.b2);for(let i=0;i<4;i++)F2(w*.36,.15+i*.085,.449,w*.16,.014,GRNA.r);
grnSlab3(st,P(w*.42,.02-y/2+.1,.045),r,u,n,.05,y-.1,.045,GRNA.p);grnSlab3(st,P(w*.42,.10,.10),r,u,n,.045,.045,.14,GRNA.p);}
function grnACs(T,ox,oz,K){const bi=T.bi,bv=T.bv,bs=T.bs,st=LB('stat');for(let k=0;k+14<=bi.length;k+=14){const kd=bi[k+11],h=bi[k+4]/10;if(kd!==1&&kd!==2||h<5)continue;const v0=bi[k],n=bi[k+1];let c=0;for(let i=0;i<n&&c<1;i++){if(bs[v0+i])continue;const a=(v0+(i+1)%n)*2,b=(v0+i)*2,xa=ox+bv[a]*K,za=oz+bv[a+1]*K,dx=ox+bv[b]*K-xa,dz=oz+bv[b+1]*K-za,L=Math.hypot(dx,dz);if(L<3.6)continue;const q=hash2(k+i*7,v0,486);if(q>.30)continue;
      const rx=dx/L,rz=dz/L,s=.9+(L-1.8)*(q*13.7%1),fl=q*31%1<.55?1:Math.min(2,Math.floor(h/3)-1);if(fl<1)continue;c++;grnAC(st,xa+rx*s,fl*3+.12,za+rz*s,-rz,rx,.82+.12*(q*53%1));}}}
const GRNL=['#3e5a3c','#4d6b41','#5b7a48','#35502f'].map(h=>new THREE.Color(h)),GRNY=new THREE.Color('#a9a860');
function grnBlades(st,x,y,z,H,k){const T=(a,b,c,col)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;for(const [q,s] of [[[a,b,c],1],[[a,c,b],-1]])for(const v of q){st.p.push(v[0],v[1],v[2]);st.n.push(nx*s/l,Math.max(.25,ny*s/l),nz*s/l);st.c.push(col.r,col.g,col.b);st.u.push(0,0);}};
  const h=i=>hash2(Math.round(x*16)+i*7,Math.round(z*16)+i*3,487);
  if(k===6)for(let i=0;i<11;i++){const a=i*2.4+h(i),c=Math.cos(a),s=Math.sin(a),r=.03+.075*h(i+20),l=H*(.6+.45*h(i+40)),t=.05+.13*h(i+60),w=.024,p=(f,e,o)=>[x+c*(r+t*f*f)-s*e*w+c*o,y+l*f,z+s*(r+t*f*f)+c*e*w+s*o],col=GRNL[i&3];
      for(const [f0,f1,w0,w1] of [[0,.5,.8,1],[.5,.85,1,.6]]){T(p(f0,-w0,0),p(f0,0,-.008),p(f1,0,-.008),col);T(p(f0,-w0,0),p(f1,0,-.008),p(f1,-w1,0),GRNY);T(p(f0,0,-.008),p(f0,w0,0),p(f1,w1,0),col);T(p(f0,0,-.008),p(f1,w1,0),p(f1,0,-.008),GRNL[(i+1)&3]);}T(p(.85,-.6,0),p(.85,.6,0),p(1,0,0),col);}
  else for(let i=0;i<9;i++){const a=i*2.4+h(i)*.8,c=Math.cos(a),s=Math.sin(a),l=H*(.75+.4*h(i+20)),o=.30+.22*h(i+30),B=f=>[x+c*o*l*f*1.1,y+l*(f*1.35-.62*f*f*(1+.5*o)),z+s*o*l*f*1.1],col=GRNL[(i*3)&3],top=B(1);T([x-s*.006,y,z+c*.006],[x+s*.006,y,z-c*.006],B(.62),GRNL[3]);
      for(let j=0;j<7;j++){const e=(j-3)*.40,q=B(.60),ll=l*.42*(1-.10*Math.abs(j-3)),ce=Math.cos(a+e),se=Math.sin(a+e),dy=.10-.16*Math.abs(e),w=.020,m=[q[0]+ce*ll*.5,q[1]+ll*(dy+.10),q[2]+se*ll*.5],t=[q[0]+ce*ll,q[1]+ll*(dy-.22),q[2]+se*ll];T(q,[m[0]-se*w,m[1],m[2]+ce*w],[m[0]+se*w,m[1],m[2]-ce*w],col);T([m[0]-se*w,m[1],m[2]+ce*w],t,[m[0]+se*w,m[1],m[2]-ce*w],GRNL[(i+j)&3]);}}}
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
    grnBench(st,bx,bz,Math.PI,2.2);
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
    (CUR?CUR.apts:apts).push({x,z,a:alongX?0:Math.PI/2,t:tall});grnSlab({x,z,hl:19,hd:5.5,bx:alongX?0:-1,bz:alongX?-1:0,front2:1});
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
function getChunk(ci,cj){const k=(ci+500)*1000+cj;let Cq=chunks.get(k);if(!Cq){const i0=ci*CH,j0=cj*CH;
    Cq={ci,cj,k,i0,j0,X0:rc(i0)-ROAD/2,X1:rc(i0+CH)-ROAD/2,Z0:rc(j0)-ROAD/2,Z1:rc(j0+CH)-ROAD/2,level:0,content:null,job:null,want:0};
    if(ci===0&&!wzAt(-1,cj)&&!wzAt(0,cj))Cq.X0=-XW-4;if(cj===0)Cq.Z0=-XW-4;chunks.set(k,Cq);}return Cq;}
function newCtx(lod){return {lod,mbs:{},statics:[],lamps:[],ramps:[],props:[],pickups:[],shops:[],apts:[],extra:[],doors:[],statTo:null,trees:[]};}
const inOldV=(i,j)=>i>=OI0&&i<=OI0+9&&j>=OI0&&j<OI0+9,inOldH=(i,j)=>i>=OI0&&i<OI0+9&&j>=OI0&&j<=OI0+9,inOldN=(i,j)=>i>=OI0&&i<=OI0+9&&j>=OI0&&j<=OI0+9;
const landB=(i,j)=>{const B=getBlock(i,j);return !!B&&B.land&&B.type!=='hill';};
function seeded(sd,fn){const R=Math.random;let st=sd>>>0||1;Math.random=()=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return st/4294967296;};try{return fn();}finally{Math.random=R;}}
function appPiece(k,cc){if(k===0)return [RATL.A0,0];if(k===1)return [RATL.A1,cc>=2?0.5:0];if(k>3)return [RATL.A3,k===5?0.5:0];return [RATL.A2,k===3?0.5:0];}
const fracP=(s,P)=>{const q=s/P;return q-Math.floor(q);};
function armXwalk(i,j,di,dj){
  if(!roadSeg(i,j,di,dj)||!laneSpec(i,j,di,dj).xw||!nodeInter(i,j))return false;
  const old=inOldN(i,j),a=i-OI0,b=j-OI0;
  if(dj<0)return (!old||b===0)&&landB(i-1,j-1)&&landB(i,j-1);
  if(dj>0)return (!old||b===9)&&landB(i-1,j)&&landB(i,j);
  if(di<0)return (!old||a===0)&&landB(i-1,j-1)&&landB(i-1,j);
  return (!old||a===9)&&landB(i,j-1)&&landB(i,j);}
function roadSegDraw(i,j,di,dj){
  const sp=laneSpec(i,j,di,dj),k=sp.kk||sp.k,hw=sp.hw,v=dj!==0,ib=i+di,jb=j+dj;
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
const MED_EXITS={"N":[[-5007.5,6.65],[-4874.9,3.35],[-4416.8,3.35],[-4393.8,3.35],[-4354.3,2.1],[-4318.5,3.35],[-4264.2,3.35],[-4263.3,3.35],[-4208.8,2.1],[-4081.5,1.9],[-4030.7,6.9],[-4018.6,6.9],[-3723.9,1.9],[-3418.7,1.9],[-3155.9,3.35],[-2966.9,3.35],[-2953.1,10.85],[-2845.4,2.9],[-2538.5,2.42],[-2193.3,6.65],[-1978.4,3.65],[-1857.6,3.8],[-1844.0,6.65],[-1830.2,3.8],[-1489.7,5.28],[-1471.7,5.28],[-1232.4,2.54],[-1111.8,3.35],[-534.0,3.65],[-175.0,3.35],[1435.0,6.9],[1465.6,5.28],[1477.3,5.28],[1488.8,5.0],[1499.5,6.9],[1807.2,3.8],[1818.0,3.65],[1847.2,3.8],[2629.2,3.65],[2759.9,3.35],[3090.6,5.0],[3107.6,5.28],[3125.9,5.28],[3150.3,5.28],[3311.7,14.1],[3842.3,2.1],[3899.8,2.1],[3978.2,3.35],[4002.4,3.35],[4040.4,6.65],[4394.5,3.35],[4427.4,3.65],[4513.2,3.35],[4672.2,6.0],[4678.2,7.0],[4694.2,7.0],[4703.1,6.0],[4936.2,3.65]],"S":[],"W":[],"E":[]};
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
function roadMedian(i,j,di,dj,sp,v,c0,sA,sB,eA,eB){if(sp.mid&&midCell(v?1:0,v?i:j,v?(dj>0?j:j-1):(di>0?i:i-1)))return;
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
  else{const hwm=(sp.m0??sp.med)-0.25,step=(L-1.2)/Math.max(1,Math.round((L-1.2)/8));   // 모습은 src/bed.js 가 충돌 몸을 보고 그린다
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
const BUSC={band:C('#2a66b8'),white:C('#eef2f5'),frame:C('#3a434c'),roof:C('#dfe6ec'),glass:C('#c6dde6'),bench:C('#9a7a52'),pole:C('#2e5fb0'),sign:C('#e9eef2')};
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
    bx(3.25,s-L/2,s+L/2,SIDE_H+.3,SIDE_H+2.5,0.10,BUSC.glass,{top:BUSC.frame});bx(3.25,s-L/2,s+L/2,SIDE_H,SIDE_H+.3,.14,BUSC.frame);bx(3.18,s-L/2,s+L/2,SIDE_H+2.18,SIDE_H+2.42,.03,BUSC.band);for(const q of [-L/6,L/6])bx(3.2,s+q-.035,s+q+.035,SIDE_H+.3,SIDE_H+2.5,.10,BUSC.frame);                 // 뒷판
    for(const e of [-1,1])bx(3.25,s+e*L/2-0.08,s+e*L/2+0.08,SIDE_H,SIDE_H+2.7,0.16,BUSC.frame); // 기둥
    bx(2.5,s-L/2-0.2,s+L/2+0.2,SIDE_H+2.65,SIDE_H+2.82,1.9,BUSC.white,{top:BUSC.roof});for(const e of [-1,1]){bx(1.72,s+e*L/2-.06,s+e*L/2+.06,SIDE_H,SIDE_H+2.66,.12,BUSC.frame);const [fx,fz]=P(1.72,s+e*L/2);addStatic(new Body({shape:'circle',r:.09,x:fx,z:fz,h:2.6,kind:'pole',static:true}));}       // 지붕 · 앞 기둥
    bx(2.9,s-1.8,s+1.8,SIDE_H+0.42,SIDE_H+0.5,0.45,BUSC.bench);                                // 의자
    /* 노선 표지는 bis.js 가 세운다 */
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
const THR_OFF=/nothru/.test(location.hash),THR_L=[['stat',.07],['ssign',.07],['store',.07],['rstore',.07],['front',.07],['sch',.1],['hedge',.07],['wall',.17]],THR_C=.12,THR_H=[.5,.68,.9,1.14,1.4],THR_N={n:0,ms:0};
let thrA=null,thrB=null;
function thruFrom(PS,X0,Z0,W,H,st,no){
  const N=W*H;if(!thrA||thrA.length<N){thrA=new Uint8Array(N);thrB=new Uint8Array(N);}const hi=thrA,an=thrB,cells=[],wall=[];
  for(const [P,m] of PS){const i0=cells.length;
    const mark=(x,z,y,a)=>{const i=Math.floor((x-X0)/THR_C),j=Math.floor((z-Z0)/THR_C);if(i<0||j<0||i>=W||j>=H)return;const k=j*W+i,q=Math.min(254,Math.ceil(y*100));if(!hi[k]){hi[k]=q;an[k]=a;cells.push(k);}else{if(q>hi[k])hi[k]=q;if(!an[k])an[k]=a;}};
    for(let t=0;t+8<P.length;t+=9){const ay=P[t+1],by=P[t+4],cy=P[t+7],y0=Math.min(ay,by,cy),y1=Math.max(ay,by,cy);if(y1<.47||y0>1.74)continue;   /* 눈높이(1.64 m)까지: 표지판 · 파라솔 · 낮은 차양 */
      const ax=P[t],az=P[t+2],bx=P[t+3],bz=P[t+5],cx=P[t+6],cz=P[t+8];if(HIL&&hilHi(ax,az)>.04)continue;
      // 비탈진 바닥(고가 램프 · 경사로 · 언덕길): 45도보다 누운 큰 면은 벽이 아니다
      const ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,nl=Math.hypot(nx,ny,nz)||1;if(Math.abs(ny)/nl>.7&&nl>1.2&&y1-y0>.02)continue;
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
function thrCap(o){if(o.shape==='circle')return o.r>.13&&o.r<.5&&o.h<1.15?110:0;const a=o.hw*2,b=o.hl*2;return a*b<.95&&Math.max(a,b)<1.35&&Math.min(a,b)>.14&&o.h<1.5?260:0;}
function thruGen(Cq){const C=CUR;if(!C||C.lod||THR_OFF)return;const X0=Cq.X0-6,Z0=Cq.Z0-6,W=Math.ceil((Cq.X1-Cq.X0+12)/THR_C),H=Math.ceil((Cq.Z1-Cq.Z0+12)/THR_C),PS=[];for(const [n,m] of THR_L){const b=C.mbs[n];if(b&&b.p&&b.p.length)PS.push([b.p,m]);}if(!PS.length)return;
  // 문 앞은 비운다: 문 목록(벽 바깥 1m 점 · 법선) · 가게 문 · 비탈(지하 주차장)
  const D=[],d=C.doors||[];for(let i=0;i+5<d.length;i+=6)D.push([d[i],d[i+1],d[i+2],d[i+3],Math.min(1.1,Math.max(.62,(d[i+5]||1.6)/2-.1))]);for(const s of C.shopsOut?C.shopsOut.map(q=>q[0]):C.shops)if(s.dX!==undefined)D.push([s.dX,s.dZ,s.nx,s.nz,1.1]);
  const R=C.ramps||[],no=(x,z)=>{for(const q of D){const dx=x-q[0],dz=z-q[1];if(dx>3||dx<-3||dz>3||dz<-3)continue;const v=dx*q[2]+dz*q[3],u=dx*q[3]-dz*q[2];if(Math.abs(u)<q[4]&&v>-1.9&&v<1.4)return true;}{const M=xRampAt(x,z);if(M&&M.h>.02)return true;}for(const r of R){const dx=x-r.x,dz=z-r.z;if(Math.hypot(dx,dz)<r.bd+.5&&Math.abs(dx*r.c-dz*r.s)<r.w/2+.4&&Math.abs(dx*r.s+dz*r.c)<r.l/2+.6)return true;}return false;};
  for(const o of thruFrom(PS,X0,Z0,W,H,C.statics,no)){const b=new Body(Object.assign(o,{y:0,kind:'thru',static:true,cap:thrCap(o)}));b.pOnly=1;addStatic(b);THR_N.n++;}}
function wzCoast(q,L){let out=[q];for(const [a,b] of L)out=out.flatMap(([c,d])=>b<=c||a>=d?[[c,d]]:[[c,Math.max(c,a)],[Math.min(d,b),d]].filter(r=>r[1]-r[0]>.5));return out;}
function wzMouth(Cq){for(const [x,L] of [[-REAL_GX,WZ.w],[REAL_GX,WZ.e]]){if((x<0)!==(Cq.ci===0))continue;const a=Math.max(Cq.Z0,RZ0-1),b=Math.min(Cq.Z1,RZ1+1);if(b-a<.5||!L.some(q=>q[0]<=a+1&&q[1]>=b-1))continue;const s=Math.sign(x);
    if(x<0)seawall(x,b,x,a,0);else seawall(x,a,x,b,0);if(!(CUR&&CUR.lod))railZ(a,b,x+s*.3,0);addStatic(new Body({shape:'box',hw:.4,hl:(b-a)/2,x:x+s*.4,z:(a+b)/2,y:BED_Y,h:80,kind:'wall',static:true}));}}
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
  if(realChunk(Cq)&&!lod){seeded(hash2(Cq.ci,Cq.cj,78)*4294967296,()=>intRealShops(Cq));{const T=REAL.T.get(Cq.ci*1000+Cq.cj);if(T)aptlYards(T,(Cq.X0+Cq.X1)/2,(Cq.Z0+Cq.Z1)/2,.01,0,1);}}
  // 한강: 북쪽 둑 방벽 · 남쪽 한강공원 · 다리
  const xa=Math.max(Cq.X0,-XW),xb=Math.min(Cq.X1,XW);
  if(lod)CUR.statTo='lod';
  if(RZ0>Cq.Z0&&RZ0<=Cq.Z1&&xb>xa){
    for(const [a,b] of runPieces(xa,xb,[...bridgeGaps(0.2),...xBankGaps(0)])){const cx=(a+b)/2,hw=(b-a)/2;addStatic(new Body({shape:'box',hw,hl:0.6,x:cx,z:OE,h:1.2,kind:'rail',static:true}));barrierVis(cx,OE,hw,0.6);}
    seawall(xa,RZ0,xb,RZ0,0);addStatic(new Body({shape:'box',hw:(xb-xa)/2,hl:0.5,x:(xa+xb)/2,z:RZ0-0.5,y:BED_Y,h:-BED_Y,kind:'wall',static:true}));}
  if(RB1>Cq.Z0&&RB1<=Cq.Z1&&xb>xa){seeded(hash2(Cq.ci,7,33)*4294967296,()=>rvProm(xa,xb));if(lod)CUR.statTo='lod';rvWall(xa,xb);}
  // 해안 (지도 끝: 옹벽 + 난간)
  const coastX=(x)=>{for(const [a,b] of [[Math.max(Cq.Z0,-XW),Math.min(Cq.Z1,RZ0)],[Math.max(Cq.Z0,RZ1),Math.min(Cq.Z1,XW)]].flatMap(q=>wzCoast(q,x<0?WZ.w:WZ.e)))if(b-a>0.5){
      if(x<0)seawall(x,a,x,b,0);else seawall(x,b,x,a,0);railZ(a,b,x-Math.sign(x)*0.35,0);
      addStatic(new Body({shape:'box',hw:0.5,hl:(b-a)/2,x:x-Math.sign(x)*0.5,z:(a+b)/2,y:BED_Y,h:-BED_Y,kind:'wall',static:true}));}};
  const coastZ=(z)=>{if(xb-xa>0.5){if(z<0)seawall(xb,z,xa,z,0);else seawall(xa,z,xb,z,0);railX(xa,xb,z-Math.sign(z)*0.35,0);
      addStatic(new Body({shape:'box',hw:(xb-xa)/2,hl:0.5,x:(xa+xb)/2,z:z-Math.sign(z)*0.5,y:BED_Y,h:-BED_Y,kind:'wall',static:true}));}};
  if(Cq.ci===0)coastX(-XW);if(Cq.ci===NCH-1&&Cq.cj<NCH)coastX(XW);if(Cq.cj===0&&Cq.ci>=0&&Cq.ci<NCH)coastZ(-XW);if(Cq.ci===0||Cq.ci===NCH-1)wzMouth(Cq);
  if(lod)CUR.statTo=null;
  yield;
  const zm=(RZ0+RZ1)/2;if(zm>Cq.Z0&&zm<=Cq.Z1)for(let i=i0;i<=iN;i++){const BR=BRIDGE_SET.get(i);if(BR){seeded(hash2(i,9,34)*4294967296,()=>buildBridge(BR));yield;}}
  if(xwayRow(Cq)){xwayGen(Cq,lod);yield;}   // 도시고속도로 (고가 · 램프)
  if(lod)trFar(Cq);hilGen(Cq,lod);adlEnd(Cq,lod);   // 길가 배너 · 게시대 (src/adled.js)
  // 공사장 고깔 (가끔)
  if(!lod&&hash2(Cq.ci,Cq.cj,40)<0.35){const i=i0+Math.floor(hash2(Cq.ci,Cq.cj,41)*CH),j=j0+Math.floor(hash2(Cq.ci,Cq.cj,42)*CH),side=hash2(Cq.ci,Cq.cj,43)<0.5?1:-1;
    if(j<NB&&roadSeg(i,j,0,1)&&!inOldV(i,j)&&!(j>=RJ0&&j<=RJ1))for(let n=0;n<6;n++)addProp(n%3===2?'barrel':'cone',rc(i)+side*laneOff(laneSpec(i,j,0,1),laneSpec(i,j,0,1).n-1),lerp(rc(j),rc(j+1),0.35+n*0.05));}
  if(!lod){yield;grnMask(Cq);grnCurbC();}
  if(!lod){yield;thruGen(Cq);}   // 보이면 막힌다 (src/thru.js)
  yield;tlSplitCtx(Cq);   // 넓은 면을 높낮이 격자 줄에서 쪼갠다 (src/terrain.js)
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
function realBit(n,x,z){const ci=Math.floor((x+HALF)/210),cj=Math.floor((z+HALF)/210),T=REAL.T.get(ci*1000+cj);if(!T)return 0;if(n==='gr'&&!T.gr)wdGr(T);if(!T[n])return 0;
  const gx=Math.floor((x+HALF-ci*210)*2),gz=Math.floor((z+HALF-cj*210)*2);return (T[n][gz*53+(gx>>3)]>>(gx&7))&1;}
function realOut(x,z){return realBit('gx',x,z)===1;}
function realChunk(Cq){return REAL.on&&wzAt(Cq.ci,Cq.cj)>0;}
const REAL_TA=[Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Uint8Array,Int8Array];
function realParse(buf){const u8=new Uint8Array(buf),dv=new DataView(buf);
  if(u8[0]!==82||u8[1]!==84)throw new Error('real: 형식이 다릅니다');
  const n=dv.getUint32(4,true),hl=dv.getUint32(8,true),out={};let p=12;const hd=[],td=new TextDecoder();
  for(let k=0;k<n;k++){const nl=u8[p++];const name=td.decode(u8.subarray(p,p+nl));p+=nl;const dt=u8[p++];const len=dv.getUint32(p,true);p+=4;hd.push([name,dt,len]);}
  let off=12+hl;off=(off+3)&~3;
  for(const [name,dt,len] of hd){const T=REAL_TA[dt];out[name]=new T(buf,off,len/T.BYTES_PER_ELEMENT);off=(off+len+3)&~3;}
  return out;}
function realTileSet(ci,cj,buf,hil,ter){if(ter)tlSet(ter);if(hil)hilSet(hil);const T=realParse(buf);wdDec(T);rupCut(ci,cj,T);midCut(ci,cj,T);realClampTile(ci,cj,T);schTile(ci,cj,T);REAL.T.set(ci*1000+cj,T);wdSide(ci*1000+cj,T);}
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
      if(midIn(x,z)||hilInT(x,z)||rclIn(x,z)||CUR.awn&&CUR.awn.some(w=>sgxInAw(w,x,z)))continue;   // 가게 차양을 뚫지 않게
      pts.push([x,z]);addLamp(x,z,Math.atan2(-nx,-nz));if(++added>70)return;}}
}
const WD_SP={mq:[8,1],cs:[4,1],bv:[2,1],ft:[3,0],tr:[3,0],lp:[3,0],cb:[6,0]};
function wdDec(T){for(const Z in T){if(Z[0]!=='Z')continue;const b=T[Z],n=Z.slice(1);delete T[Z];
    if(n==='rt'||n==='pt'||n==='gt'||n==='wt'){const nv=b[0]|b[1]<<8|b[2]<<16,N=nv*2,V=new Int16Array(N);for(let c=0;c<2;c++){let v=0;for(let i=0;i<nv;i++){const k=4+c*nv+i,z=b[k]|b[k+N]<<8|b[k+2*N]<<16;v+=(z>>>1)^-(z&1);V[i*2+c]=v;}}
      const o=4+3*N,m=(b.length-o)>>1,A=new Int16Array(m*2);let hi=0;for(let i=0;i<m;i++){const q=b[o+i]|b[o+m+i]<<8,k=q?hi-q:hi++;A[i*2]=V[k*2];A[i*2+1]=V[k*2+1];}T[n]=A;continue;}
    const [s,rel]=WD_SP[n],N=b.length/3|0,r=N/s,A=n==='cb'?new Int32Array(N):new Int16Array(N);for(let i=0;i<r;i++)for(let c=0;c<s;c++){const k=c*r+i,z=b[k]|b[k+N]<<8|b[k+2*N]<<16;let v=(z>>>1)^-(z&1);if(rel&&c>1)v+=A[i*s+c-2];else if(c<2&&i)v+=A[(i-1)*s+(n==='cs'?s-2:0)+c];A[i*s+c]=v;}T[n]=A;}
  for(const n of ['rt','pt','gt','cs','mq','mc','bv','bi','bt','bs','cb','lp','tr','ft'])if(!T[n])T[n]=new Int16Array(0);}
function wdGr(T){if(T.gr)return T.gr;const g=T.gr=new Uint8Array(53*420),A=T.pt;if(A)for(let k=0;k+5<A.length;k+=6){const X=[0,2,4].map(i=>(A[k+i]+10500)/50-.5),Y=[1,3,5].map(i=>(A[k+i]+10500)/50-.5),y0=Math.max(0,Math.ceil(Math.min(Y[0],Y[1],Y[2]))),y1=Math.min(419,Math.floor(Math.max(Y[0],Y[1],Y[2])));
    for(let y=y0;y<=y1;y++){let a=1e9,b=-1e9;for(let e=0;e<3;e++){const f=(e+1)%3,p=Y[e],q=Y[f];if(p===q){if(p===y){a=Math.min(a,X[e],X[f]);b=Math.max(b,X[e],X[f]);}continue;}if(y<Math.min(p,q)||y>Math.max(p,q))continue;const x=X[e]+(X[f]-X[e])*(y-p)/(q-p);if(x<a)a=x;if(x>b)b=x;}
      for(let x=Math.max(0,Math.ceil(a-1e-6)),z=Math.min(419,Math.floor(b+1e-6));x<=z;x++)g[y*53+(x>>3)]|=1<<(x&7);}}return g;}
const WD_C={bank:C('#8f8a80'),rail:C('#8b8f95'),ball:C('#6f675d'),tie:C('#8d877c'),tieD:C('#5a5048'),steel:C('#a9adb3'),deck:C('#a7a49c'),deckD:C('#86837b'),fence:C('#5d6b5f'),wat:C('#2f4f58'),wallA:C('#7d8a86'),wallB:C('#b9c0bd')};
function wdSide(k,T){if(!T.sd||T.sdOk)return;T.sdOk=1;if(WD_S.has(k))return;WD_S.add(k);let S;try{S=JSON.parse(new TextDecoder().decode(T.sd));}catch(e){console.warn('실제 지도 표',k,e);return;}
  rupSide(k,S);
  if(S.f){SGN_FAC[k]=S.f;SGN_FI.delete(k);}
  if(S.s){const L=S.s.map(r=>[k,...r]);SGN_SHTK.set(k,L);for(const r of L)SGN_SHOPS.push(r);}
  if(S.r){const L=S.r.map(r=>[k,...r]);intRealList().set(k,L);if(!INT_HOLES)INT_HOLES=new Set();intGapList();for(const r of L){INT_REAL.push(r);INT_HOLES.add(r[0]+':'+r[14]+':'+r[15]+':'+r[16]);
      if(r[17]){const q=r[0]+':'+r[14]+':'+r[15];let l=INT_GAPS.get(q);if(!l)INT_GAPS.set(q,l=[]);l.push([r[16]/10,r[16]/10+r[6]]);l.sort((a,b)=>a[0]-b[0]);}}SGX_SB=null;}
  if(S.u){UP_RS[k]=S.u;UP_RC.delete(k);}
  if(S.a)for(const r of S.a){ADL_REAL.push(r);let l=ADL_RT.get(r[0]);if(!l)ADL_RT.set(r[0],l=[]);l.push(r);}
  if(S.h)for(const r of S.h)if(!SGX_HAIR.some(q=>q[0]===r[0]&&q[1]===r[1]))SGX_HAIR.push(r);
  if(S.d||S.x){sgxDoorNear(1e6,1e6);for(const r of (S.d||[]).concat(S.x||[])){const i=SGX_DR.length,a=Math.round(r[0]*10),b=Math.round(r[1]*10),q=Math.floor(a/40)*100000+Math.floor(b/40);SGX_DR.push(a,b);let l=SGX_DG.get(q);if(!l)SGX_DG.set(q,l=[]);l.push(i);}
    if(WD_S.main)WD_S.main(k,S);}
  else if(WD_S.main)WD_S.main(k,S);}
const WD_S=new Set();
function wdRailDir(c,i){const dx=c[i+2]-c[i],dz=c[i+3]-c[i+1],L=Math.hypot(dx,dz)||1;return [dx/L,dz/L,L*.01];}
function wdTile(Cq,T,ox,oz,K,lod){
  if(T.wt&&T.wt.length){const m=lod?LB('lod'):LB('rwat'),y=lod?.03:.045;for(let i=0,A=T.wt;i+5<A.length;i+=6)realTri(m,ox+A[i]*K,y,oz+A[i+1]*K,ox+A[i+2]*K,y,oz+A[i+3]*K,ox+A[i+4]*K,y,oz+A[i+5]*K,lod?WD_C.wat:WHITE,0);}
  const st=lod?LB('lod'):LB('stat');
  if(T.ob)for(let i=0,A=T.ob;i+4<A.length;i+=5){const x0=ox+A[i]*K,z0=oz+A[i+1]*K,x1=ox+A[i+2]*K,z1=oz+A[i+3]*K,dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);if(L<.05)continue;const ux=dx/L,uz=dz/L,nx=uz,nz=-ux,an=Math.atan2(ux,uz),mx=(x0+x1)/2,mz=(z0+z1)/2;   // 안쪽이 왼쪽 → n 은 바깥
    if(A[i+4]===0){   // 물가: 옹벽 + 난간
      st.face(x1,WATER_Y-1,z1,-ux,0,-uz,0,1,0,L,-WATER_Y+1+SIDE_H,WD_C.bank);st.face(x0,WATER_Y-1,z0,ux,0,uz,0,1,0,L,-WATER_Y+1+SIDE_H,WD_C.bank);
      if(!lod){for(const y of [.62,1.08]){st.face(x0,y,z0,ux,0,uz,0,1,0,L,.06,WD_C.rail);st.face(x1,y,z1,-ux,0,-uz,0,1,0,L,.06,WD_C.rail);st.face(x0,y+.06,z0,ux,0,uz,uz,0,-ux,L,.06,WD_C.rail);}for(let s=0;s<L;s+=2.4)st.box(x0+ux*s,.55,z0+uz*s,.07,1.1,.07,WD_C.rail);}}
    else{   // 땅 끝: 높은 가림벽 (공사 구간)
      const H=4.6;st.face(x1,0,z1,-ux,0,-uz,0,1,0,L,H,WD_C.wallA);st.face(x0,0,z0,ux,0,uz,0,1,0,L,H,WD_C.wallA);if(!lod){for(let s=0;s<L;s+=3.2)st.box(x0+ux*s-nx*.06,H/2,z0+uz*s-nz*.06,.16,H,.16,WD_C.wallB);}}
    if(!lod)addStatic(new Body({shape:'box',hw:.3,hl:L/2+.15,a:an,x:mx+nx*.25,z:mz+nz*.25,y:BED_Y,h:A[i+4]?900:80,kind:'wall',static:true}));}
  if(T.rw)wdRails(T,ox,oz,K,lod,st);}
function wdRails(T,ox,oz,K,lod,st){const A=T.rw,G_=wdGr(T),gr=(x,z)=>{const a=clamp(Math.floor((x-ox+105)*2),0,419),b=clamp(Math.floor((z-oz+105)*2),0,419);return (G_[b*53+(a>>3)]>>(a&7))&1;};for(let i=0;i+4<A.length;i+=5){const x0=ox+A[i]*K,z0=oz+A[i+1]*K,[ux,uz,L]=wdRailDir(A,i);if(L<.3)continue;const rx=-uz,rz=ux,lv=A[i+4],P=(s,o)=>[x0+ux*s+rx*o,z0+uz*s+rz*o];
    if(lv<1){const f=(o,w,y,c)=>{const q=P(0,o+w/2);st.face(q[0],y,q[1],ux,0,uz,-rx,0,-rz,L,w,c);};f(0,3.4,SIDE_H+.03,WD_C.ball);if(lod)continue;for(let s=.35;s<L;s+=1.1){const q=P(s,-1.2);st.face(q[0],SIDE_H+.055,q[1],rx,0,rz,ux,0,uz,2.4,.24,WD_C.tie);}for(const o of [-.72,.72]){f(o,.08,SIDE_H+.16,WD_C.steel);for(const e of [1,-1]){const q=P(e>0?L:0,o-e*.04);st.face(q[0],SIDE_H+.03,q[1],-ux*e,0,-uz*e,0,1,0,L,.13,WD_C.tieD);}}}
    else{const Y=5.9+(lv-1)*2.2,W=2.35,side=(o,y,h,c,flip)=>{const a=P(flip?L:0,o);st.face(a[0],y,a[1],flip?-ux:ux,0,flip?-uz:uz,0,1,0,L,h,c);},top=(y,w,c)=>{const q=P(0,w);st.face(q[0],y,q[1],ux,0,uz,-rx,0,-rz,L,w*2,c);};
      side(W,Y-1,1.75,WD_C.deck);side(-W,Y-1,1.75,WD_C.deck,1);side(W-.22,Y,.75,WD_C.deckD,1);side(-W+.22,Y,.75,WD_C.deckD);top(Y,W-.22,WD_C.deckD);{const q=P(0,-W);st.face(q[0],Y-1,q[1],ux,0,uz,rx,0,rz,L,W*2,WD_C.deckD);}
      if(!lod)for(const o of [-.72,.72]){const q=P(0,o+.05);st.face(q[0],Y+.14,q[1],ux,0,uz,-rx,0,-rz,L,.1,WD_C.steel);}
      const px=x0+ux*L/2,pz=z0+uz*L/2;if(gr(px,pz)&&[0,1,2,3,4,5,6,7].every(q=>gr(px+Math.cos(q*.785)*2.2,pz+Math.sin(q*.785)*2.2))){st.box(px,(Y-1)/2,pz,1.2,Y-1,1.2,WD_C.deck);if(!lod)addStatic(new Body({shape:'box',x:px,z:pz,hw:.6,hl:.6,h:Y-1,kind:'bldg',static:true})).real=1;}}}}
const RUP_OFF=/noup|nosub/.test(location.hash),RUP_C=/*RUP_C{*/[{"k":0,"p":[[-4888.0,-3894.5,6.2],[-4894.8,-3884.6,6.2],[-4901.6,-3874.7,6.2],[-4908.4,-3864.9,6.2],[-4915.2,-3855.0,6.2],[-4922.1,-3845.1,6.2],[-4928.9,-3835.3,6.2],[-4935.8,-3825.4,6.2],[-4942.6,-3815.6,6.2],[-4949.5,-3805.8,6.2],[-4956.4,-3795.9,6.2],[-4963.3,-3786.1,6.2],[-4970.2,-3776.3,6.2],[-4977.1,-3766.5,6.2],[-4984.0,-3756.7,6.2],[-4990.9,-3746.8,6.2],[-4997.8,-3737.0,6.2],[-5004.7,-3727.2,6.2],[-5011.6,-3717.4,6.2],[-5018.5,-3707.5,6.2],[-5025.4,-3697.7,6.2],[-5032.3,-3687.9,6.2],[-5039.1,-3678.1,6.2],[-5046.0,-3668.2,6.2],[-5052.9,-3658.4,6.2],[-5059.8,-3648.6,6.2],[-5066.7,-3638.8,6.2],[-5073.6,-3628.9,6.2],[-5080.5,-3619.1,6.2],[-5087.3,-3609.3,6.2],[-5094.2,-3599.4,6.2],[-5101.1,-3589.6,6.2],[-5108.0,-3579.8,6.2],[-5114.9,-3570.0,6.2],[-5121.8,-3560.1,6.2],[-5128.7,-3550.3,6.2],[-5135.5,-3540.5,6.2],[-5142.4,-3530.7,6.2],[-5149.3,-3520.8,6.2],[-5156.2,-3511.0,6.2],[-5163.1,-3501.2,6.2],[-5170.0,-3491.3,6.2],[-5176.9,-3481.5,6.2],[-5183.8,-3471.7,6.2],[-5190.6,-3461.9,6.2],[-5197.5,-3452.0,6.2],[-5204.4,-3442.2,6.2],[-5211.3,-3432.4,6.2],[-5218.2,-3422.6,6.2],[-5225.1,-3412.7,6.2],[-5232.0,-3402.9,6.2],[-5238.8,-3393.1,6.2],[-5245.7,-3383.2,6.2],[-5252.6,-3373.4,6.2],[-5259.5,-3363.6,6.2],[-5266.4,-3353.8,6.2],[-5273.3,-3343.9,6.2],[-5280.2,-3334.1,6.2],[-5287.1,-3324.3,6.2],[-5293.9,-3314.5,6.2],[-5300.8,-3304.6,6.2],[-5307.7,-3294.8,6.2],[-5314.6,-3285.0,6.2],[-5321.5,-3275.1,6.2],[-5328.4,-3265.3,6.2],[-5335.2,-3255.5,6.2],[-5342.1,-3245.7,6.2],[-5349.0,-3235.8,6.2],[-5355.9,-3226.0,6.2],[-5362.8,-3216.2,6.2],[-5369.7,-3206.4,6.2],[-5376.6,-3196.5,6.2],[-5383.5,-3186.7,6.2],[-5390.4,-3176.9,6.2],[-5397.3,-3167.1,6.2],[-5404.3,-3157.3,6.2],[-5411.2,-3147.5,6.2],[-5418.2,-3137.7,6.2],[-5425.1,-3128.0,6.2],[-5432.1,-3118.2,6.2],[-5439.1,-3108.4,6.2],[-5446.0,-3098.7,6.2],[-5453.0,-3088.9,6.2],[-5460.0,-3079.2,6.2],[-5467.0,-3069.4,6.2],[-5474.0,-3059.7,6.2],[-5481.0,-3049.9,6.2],[-5487.9,-3040.1,6.2],[-5494.8,-3030.3,6.2],[-5501.7,-3020.5,6.2],[-5508.6,-3010.6,6.2],[-5515.3,-3000.7,6.2],[-5522.1,-2990.8,6.2],[-5528.7,-2980.8,6.2],[-5535.3,-2970.8,6.2],[-5541.9,-2960.7,6.2],[-5548.4,-2950.6,6.2],[-5554.9,-2940.5,10.2],[-5561.3,-2930.4,10.2],[-5567.7,-2920.3,10.2],[-5574.2,-2910.2,10.2],[-5580.6,-2900.0,13.8],[-5587.1,-2889.9,13.8],[-5593.5,-2879.8,13.8],[-5600.0,-2869.7,13.8],[-5606.4,-2859.5,13.8],[-5612.9,-2849.4,13.8],[-5619.3,-2839.3,13.8],[-5625.7,-2829.2,13.8],[-5632.2,-2819.1,13.8],[-5638.6,-2808.9,13.8],[-5645.1,-2798.8,10.2],[-5651.5,-2788.7,10.2],[-5658.0,-2778.6,10.2],[-5664.4,-2768.4,10.2],[-5670.8,-2758.3,6.2],[-5677.3,-2748.2,6.2],[-5683.7,-2738.1,6.2],[-5690.2,-2728.0,6.2],[-5696.7,-2717.8,6.2],[-5703.1,-2707.7,6.2],[-5709.6,-2697.6,6.2],[-5716.1,-2687.5,6.2],[-5722.5,-2677.4,6.2],[-5729.0,-2667.3,6.2],[-5735.5,-2657.2,6.2],[-5741.9,-2647.1,6.2],[-5748.4,-2637.0,6.2],[-5754.9,-2626.9,6.2],[-5761.4,-2616.8,6.2],[-5767.8,-2606.7,6.2],[-5774.3,-2596.6,6.2],[-5780.8,-2586.5,6.2],[-5787.2,-2576.3,6.2],[-5793.7,-2566.2,6.2],[-5800.2,-2556.1,6.2],[-5806.6,-2546.0,6.2],[-5813.1,-2535.9,6.2],[-5819.5,-2525.8,6.2],[-5826.0,-2515.7,6.2],[-5832.5,-2505.6,6.2],[-5838.9,-2495.5,6.2],[-5845.4,-2485.4,6.2],[-5851.9,-2475.2,6.2],[-5858.3,-2465.1,6.2],[-5864.8,-2455.0,6.2],[-5871.3,-2444.9,6.2],[-5877.8,-2434.8,6.2],[-5884.2,-2424.7,6.2],[-5890.7,-2414.6,6.2],[-5897.2,-2404.5,6.2],[-5903.7,-2394.4,6.2],[-5910.2,-2384.3,6.2],[-5916.6,-2374.2,6.2],[-5923.1,-2364.1,6.2],[-5929.5,-2354.0,6.2],[-5936.0,-2343.9,6.2],[-5942.4,-2333.7,6.2],[-5948.8,-2323.6,6.2],[-5955.2,-2313.4,6.2],[-5961.5,-2303.2,6.2],[-5967.8,-2293.0,6.2],[-5974.1,-2282.8,6.2]]},{"k":0,"p":[[-6494.7,579.8,6.2],[-6496.2,591.7,6.2],[-6497.7,603.6,6.2],[-6499.2,615.5,6.2],[-6500.7,627.4,6.2],[-6502.2,639.3,6.2],[-6503.8,651.2,6.2],[-6505.3,663.1,6.2],[-6506.8,675.0,6.2],[-6508.2,686.9,6.2],[-6509.7,698.8,6.2],[-6511.0,710.8,6.2],[-6512.3,722.7,6.2],[-6513.5,734.6,6.2],[-6514.6,746.6,6.2],[-6515.5,758.5,6.2],[-6516.3,770.5,6.2],[-6516.9,782.5,6.2],[-6517.3,794.5,6.2],[-6517.6,806.5,6.2],[-6517.6,818.5,6.2],[-6517.4,830.5,6.2],[-6516.9,842.5,6.2],[-6516.2,854.5,6.2],[-6515.3,866.4,6.2],[-6514.1,878.4,6.2],[-6512.7,890.3,6.2],[-6511.1,902.2,6.2],[-6509.2,914.0,6.2],[-6507.2,925.8,6.2],[-6504.9,937.6,6.2],[-6502.3,949.4,6.2],[-6499.6,961.0,6.2],[-6496.7,972.7,6.2],[-6493.6,984.3,6.2],[-6490.3,995.8,6.2],[-6486.8,1007.3,6.2],[-6483.2,1018.7,6.2],[-6479.5,1030.1,6.2],[-6475.6,1041.5,6.2],[-6471.7,1052.8,6.2],[-6467.7,1064.2,6.2],[-6463.7,1075.5,6.2],[-6459.7,1086.8,6.2],[-6455.8,1098.1,6.2],[-6451.9,1109.5,6.2],[-6448.2,1120.9,6.2],[-6444.7,1132.4,6.2],[-6441.3,1143.9,6.2],[-6438.2,1155.5,6.2],[-6435.3,1167.1,6.2],[-6432.6,1178.8,6.2],[-6430.2,1190.6,6.2],[-6428.0,1202.4,6.2],[-6426.1,1214.2,6.2],[-6424.3,1226.1,6.2],[-6422.7,1238.0,6.2],[-6421.2,1249.9,6.2],[-6419.7,1261.8,6.2],[-6418.2,1273.7,6.2],[-6416.8,1285.6,6.2],[-6415.2,1297.5,6.2],[-6413.6,1309.4,6.2],[-6411.9,1321.3,6.2],[-6410.0,1333.1,6.2],[-6407.9,1344.9,6.2],[-6405.7,1356.7,6.2],[-6403.3,1368.5,6.2],[-6400.8,1380.2,6.2],[-6398.1,1391.9,6.2],[-6395.2,1403.6,6.2],[-6392.2,1415.2,6.2],[-6389.2,1426.8,6.2],[-6386.0,1438.4,6.2],[-6382.7,1449.9,6.2],[-6379.4,1461.4,6.2],[-6376.0,1472.9,6.2],[-6372.6,1484.4,6.2],[-6369.1,1495.9,6.2],[-6365.7,1507.4,6.2],[-6362.2,1518.9,6.2],[-6358.8,1530.4,6.2],[-6355.4,1541.9,6.2],[-6352.0,1553.4,6.2],[-6348.6,1565.0,6.2],[-6345.2,1576.5,6.2],[-6341.9,1588.0,6.2],[-6338.5,1599.5,6.2],[-6335.2,1611.0,10.2],[-6331.8,1622.6,10.2],[-6328.5,1634.1,10.2],[-6325.2,1645.6,10.2],[-6321.8,1657.1,13.8],[-6318.5,1668.7,13.8],[-6315.1,1680.2,13.8],[-6311.8,1691.7,13.8],[-6308.5,1703.2,13.8],[-6305.1,1714.8,13.8],[-6301.8,1726.3,13.8],[-6298.4,1737.8,13.8],[-6295.1,1749.3,13.8],[-6291.7,1760.9,13.8],[-6288.4,1772.4,10.2],[-6285.1,1783.9,10.2],[-6281.7,1795.4,10.2],[-6278.4,1807.0,10.2],[-6275.0,1818.5,6.2],[-6271.7,1830.0,6.2],[-6268.3,1841.5,6.2],[-6265.0,1853.1,6.2],[-6261.6,1864.6,6.2],[-6258.3,1876.1,6.2],[-6254.9,1887.6,6.2],[-6251.5,1899.1,6.2],[-6248.2,1910.7,6.2],[-6244.8,1922.2,6.2],[-6241.4,1933.7,6.2],[-6238.0,1945.2,6.2],[-6234.6,1956.7,6.2],[-6231.2,1968.2,6.2],[-6227.8,1979.7,6.2],[-6224.4,1991.2,6.2],[-6221.0,2002.8,6.2],[-6217.7,2014.3,6.2],[-6214.3,2025.8,6.2],[-6210.9,2037.3,6.2],[-6207.5,2048.8,6.2],[-6204.2,2060.3,6.2],[-6200.9,2071.9,6.2],[-6197.5,2083.4,6.2],[-6194.2,2094.9,6.2],[-6190.9,2106.5,6.2],[-6187.6,2118.0,6.2],[-6184.3,2129.5,6.2],[-6180.9,2141.1,6.2],[-6177.5,2152.6,6.2],[-6174.1,2164.1,6.2],[-6170.5,2175.5,6.2],[-6166.9,2186.9,6.2],[-6163.1,2198.3,6.2],[-6159.1,2209.7,6.2],[-6155.0,2220.9,6.2],[-6150.7,2232.1,6.2],[-6146.1,2243.2,6.2],[-6141.3,2254.2,6.2],[-6136.2,2265.1,6.2],[-6130.9,2275.8,6.2],[-6125.3,2286.5,6.2],[-6119.4,2296.9,6.2],[-6113.3,2307.2,6.2],[-6106.8,2317.3,6.2],[-6100.1,2327.3,6.2],[-6093.1,2337.0,6.2],[-6085.9,2346.6,6.2],[-6078.4,2356.0,6.2],[-6070.6,2365.1,6.2],[-6062.6,2374.1,6.2],[-6054.4,2382.8,6.2],[-6046.0,2391.4,6.2],[-6037.4,2399.8,6.2],[-6028.7,2408.0,6.2],[-6019.7,2416.0,6.2],[-6010.6,2423.8,6.2],[-6001.5,2431.5,6.2],[-5992.2,2439.1,6.2],[-5982.8,2446.7,6.2],[-5973.5,2454.2,6.2],[-5964.1,2461.7,6.2],[-5954.8,2469.3,6.2],[-5945.6,2476.9,6.2],[-5936.4,2484.7,6.2],[-5927.4,2492.6,6.2],[-5918.5,2500.7,6.2],[-5909.8,2508.9,6.2],[-5901.2,2517.2,6.2],[-5892.6,2525.6,6.2],[-5883.9,2534.0,6.2],[-5875.2,2542.2,6.2],[-5866.2,2550.1,6.2],[-5856.8,2557.6,6.2],[-5847.0,2564.4,6.2],[-5836.6,2570.6,6.2],[-5825.9,2575.9,6.2],[-5814.9,2580.6,10.2],[-5803.7,2585.0,10.2],[-5792.5,2589.2,10.2],[-5781.2,2593.5,10.2],[-5770.0,2597.7,13.8],[-5758.8,2602.0,13.8],[-5747.6,2606.3,13.8],[-5736.4,2610.5,13.8],[-5725.2,2614.8,13.8],[-5714.0,2619.1,13.8],[-5702.7,2623.3,13.8],[-5691.5,2627.6,13.8],[-5680.3,2631.9,13.8],[-5669.1,2636.1,13.8],[-5657.9,2640.4,10.2],[-5646.7,2644.7,10.2],[-5635.5,2649.0,10.2],[-5624.2,2653.1,10.2],[-5612.7,2656.5,6.2],[-5601.0,2659.1,6.2],[-5589.1,2660.8,6.2],[-5577.1,2661.5,6.2],[-5565.1,2661.5,6.2],[-5553.1,2660.9,6.2],[-5541.2,2660.0,6.2],[-5529.2,2658.9,6.2],[-5517.3,2657.9,6.2],[-5505.3,2657.0,6.2],[-5493.3,2656.2,6.2],[-5481.3,2655.7,6.2],[-5469.4,2655.4,6.2],[-5457.4,2655.3,6.2],[-5445.4,2655.3,6.2],[-5433.4,2655.4,6.2],[-5421.4,2655.5,6.2],[-5409.4,2655.6,6.2],[-5397.4,2655.5,6.2],[-5385.4,2655.2,6.2],[-5373.4,2654.7,6.2],[-5361.4,2653.9,6.2],[-5349.5,2652.7,6.2],[-5337.6,2651.2,6.2],[-5325.7,2649.3,6.2],[-5313.9,2647.1,6.2],[-5302.2,2644.6,6.2],[-5290.5,2641.7,6.2],[-5278.9,2638.6,6.2],[-5267.4,2635.3,6.2],[-5256.0,2631.7,6.2],[-5244.6,2627.9,6.2],[-5233.2,2624.1,6.2],[-5221.9,2620.0,6.2],[-5210.6,2615.9,6.2],[-5199.4,2611.8,6.2],[-5188.1,2607.6,6.2],[-5176.9,2603.3,6.2],[-5165.7,2599.1,6.2],[-5154.5,2594.8,6.2],[-5143.2,2590.5,6.2],[-5132.0,2586.3,6.2],[-5120.8,2582.1,6.2],[-5109.6,2577.9,6.2],[-5098.3,2573.7,6.2],[-5087.1,2569.5,6.2],[-5075.8,2565.3,6.2],[-5064.6,2561.1,6.2],[-5053.3,2556.9,6.2],[-5042.1,2552.8,6.2],[-5030.8,2548.6,6.2],[-5019.6,2544.4,6.2],[-5008.4,2540.1,6.2],[-4997.1,2535.9,6.2],[-4985.9,2531.6,6.2],[-4974.7,2527.3,6.2],[-4963.5,2523.0,6.2],[-4952.3,2518.7,6.2],[-4941.1,2514.4,6.2],[-4929.9,2510.0,6.2],[-4918.8,2505.7,6.2],[-4907.6,2501.3,6.2],[-4896.4,2497.0,6.2],[-4885.2,2492.6,6.2],[-4874.0,2488.2,6.2],[-4862.9,2483.8,6.2],[-4851.7,2479.4,6.2],[-4840.6,2474.8,6.2],[-4829.6,2470.1,6.2],[-4818.7,2465.1,6.2],[-4807.9,2459.8,6.2],[-4797.3,2454.2,6.2],[-4787.0,2448.1,6.2],[-4776.9,2441.6,6.2],[-4767.1,2434.7,6.2],[-4757.4,2427.5,10.2],[-4747.9,2420.2,10.2],[-4738.4,2412.9,10.2],[-4728.9,2405.6,13.8],[-4719.4,2398.3,13.8],[-4709.9,2391.0,13.8],[-4700.4,2383.7,13.8],[-4690.8,2376.4,13.8],[-4681.3,2369.0,13.8],[-4671.8,2361.7,13.8],[-4662.3,2354.4,13.8],[-4652.8,2347.1,13.8],[-4643.3,2339.8,13.8],[-4633.7,2332.5,13.8],[-4624.2,2325.2,10.2],[-4614.7,2317.9,10.2],[-4605.2,2310.6,10.2],[-4595.7,2303.2,6.2],[-4586.2,2295.8,6.2],[-4576.8,2288.4,6.2],[-4567.4,2280.9,6.2],[-4558.1,2273.4,6.2],[-4548.8,2265.8,6.2],[-4539.5,2258.2,6.2],[-4530.2,2250.6,6.2],[-4520.9,2243.0,6.2],[-4511.6,2235.5,6.2],[-4502.1,2228.1,6.2],[-4492.6,2220.8,6.2],[-4483.0,2213.6,6.2],[-4473.2,2206.6,6.2],[-4463.3,2199.9,6.2],[-4453.2,2193.4,6.2],[-4443.0,2187.2,6.2],[-4432.5,2181.3,6.2],[-4421.9,2175.7,6.2],[-4411.1,2170.5,6.2],[-4400.1,2165.6,6.2],[-4389.0,2161.1,6.2],[-4377.8,2156.9,6.2],[-4366.4,2153.1,6.2],[-4354.9,2149.6,6.2],[-4343.3,2146.5,6.2],[-4331.7,2143.7,6.2],[-4319.9,2141.2,6.2],[-4308.1,2139.0,6.2],[-4296.3,2137.2,6.2],[-4284.4,2135.6,6.2],[-4272.4,2134.4,6.2],[-4260.5,2133.5,6.2],[-4248.5,2132.9,6.2],[-4236.5,2132.7,6.2],[-4224.5,2132.8,6.2],[-4212.5,2133.2,6.2],[-4200.5,2134.0,6.2],[-4188.6,2135.1,6.2],[-4176.7,2136.6,6.2],[-4164.8,2138.4,6.2],[-4153.0,2140.6,6.2],[-4141.3,2143.1,6.2],[-4129.6,2146.0,6.2],[-4118.1,2149.2,6.2],[-4106.6,2152.8,6.2],[-4095.3,2156.8,6.2],[-4084.1,2161.0,6.2],[-4073.0,2165.7,6.2],[-4062.1,2170.6,6.2],[-4051.3,2175.9,6.2],[-4040.7,2181.6,6.2],[-4030.3,2187.5,6.2],[-4020.1,2193.8,6.2],[-4010.1,2200.4,6.2],[-4000.3,2207.3,6.2],[-3990.7,2214.5,6.2],[-3981.3,2222.0,6.2],[-3972.2,2229.8,6.2],[-3963.3,2237.9,6.2],[-3954.6,2246.1,6.2],[-3946.1,2254.6,6.2],[-3937.8,2263.3,6.2],[-3929.6,2272.1,6.2],[-3921.7,2281.1,6.2],[-3913.9,2290.2,6.2],[-3906.2,2299.4,6.2],[-3898.6,2308.7,6.2],[-3891.2,2318.2,6.2],[-3884.0,2327.7,6.2],[-3876.9,2337.4,6.2],[-3869.9,2347.1,6.2],[-3862.9,2356.9,6.2],[-3856.0,2366.7,6.2],[-3849.1,2376.5,6.2],[-3842.1,2386.3,6.2],[-3835.1,2396.1,6.2],[-3828.0,2405.7,6.2],[-3820.9,2415.4,6.2],[-3813.6,2424.9,6.2],[-3806.3,2434.5,6.2],[-3799.0,2444.0,6.2],[-3791.8,2453.5,6.2],[-3784.5,2463.1,6.2],[-3777.2,2472.6,6.2],[-3770.0,2482.2,6.2],[-3762.8,2491.8,6.2],[-3755.6,2501.4,6.2],[-3748.4,2511.0,6.2],[-3741.3,2520.7,6.2],[-3734.2,2530.3,6.2],[-3727.1,2540.0,6.2],[-3720.1,2549.7,6.2],[-3713.0,2559.5,6.2],[-3706.1,2569.2,6.2],[-3699.1,2579.0,6.2],[-3692.1,2588.8,6.2],[-3685.1,2598.5,6.2],[-3678.0,2608.2,6.2],[-3670.7,2617.7,6.2],[-3663.3,2627.1,6.2],[-3655.7,2636.4,6.2]]},{"k":0,"p":[[12170.2,-583.7,6.2],[12177.7,-593.1,6.2],[12185.1,-602.6,6.2],[12192.3,-612.2,6.2],[12199.3,-621.9,6.2],[12206.1,-631.8,6.2],[12212.6,-641.8,6.2],[12218.9,-652.0,6.2],[12225.0,-662.4,6.2],[12230.7,-673.0,6.2],[12236.1,-683.7,6.2],[12241.2,-694.5,6.2],[12246.0,-705.5,6.2],[12250.5,-716.6,6.2],[12254.7,-727.9,6.2],[12258.6,-739.3,6.2],[12262.1,-750.7,6.2],[12265.4,-762.3,6.2],[12268.4,-773.9,6.2],[12271.0,-785.6,6.2],[12273.4,-797.3,6.2],[12275.5,-809.2,6.2],[12277.2,-821.0,6.2],[12278.6,-832.9,6.2],[12279.8,-844.9,6.2],[12280.5,-856.9,6.2],[12281.0,-868.9,6.2],[12281.1,-880.9,6.2],[12280.9,-892.9,6.2],[12280.2,-904.8,6.2],[12279.3,-916.8,6.2],[12278.0,-928.7,6.2],[12276.3,-940.6,6.2],[12274.2,-952.4,6.2],[12271.8,-964.2,6.2],[12269.1,-975.9,6.2],[12266.1,-987.5,6.2],[12262.7,-999.0,6.2],[12259.1,-1010.5,6.2],[12255.3,-1021.8,6.2],[12251.2,-1033.1,6.2],[12246.9,-1044.3,6.2],[12242.5,-1055.5,6.2],[12237.9,-1066.6,6.2],[12233.2,-1077.6,6.2],[12228.5,-1088.6,6.2],[12223.7,-1099.6,6.2],[12218.9,-1110.6,6.2],[12214.0,-1121.6,10.2],[12209.1,-1132.6,10.2],[12204.3,-1143.5,10.2],[12199.4,-1154.5,10.2],[12194.6,-1165.5,13.8],[12189.7,-1176.4,13.8],[12184.8,-1187.4,13.8],[12180.0,-1198.4,13.8],[12175.1,-1209.4,13.8],[12170.2,-1220.3,13.8],[12165.4,-1231.3,13.8],[12160.5,-1242.3,13.8],[12155.7,-1253.2,13.8],[12150.8,-1264.2,13.8],[12145.9,-1275.2,10.2],[12141.1,-1286.2,10.2],[12136.2,-1297.1,10.2],[12131.3,-1308.1,10.2],[12126.5,-1319.1,6.2],[12121.6,-1330.0,6.2],[12116.7,-1341.0,6.2],[12111.8,-1351.9,6.2],[12106.9,-1362.9,6.2],[12101.9,-1373.8,6.2],[12096.9,-1384.7,6.2],[12091.9,-1395.6,6.2],[12086.8,-1406.5,6.2],[12081.6,-1417.3,6.2],[12076.5,-1428.1,6.2],[12071.2,-1438.9,6.2],[12066.0,-1449.7,6.2],[12060.7,-1460.5,6.2],[12055.4,-1471.3,6.2],[12050.1,-1482.0,6.2],[12044.7,-1492.8,6.2],[12039.4,-1503.5,6.2],[12034.1,-1514.3,6.2],[12028.8,-1525.0,6.2],[12023.4,-1535.8,6.2],[12018.1,-1546.5,6.2],[12012.8,-1557.3,6.2],[12007.6,-1568.1,6.2],[12002.3,-1578.9,6.2],[11997.0,-1589.6,6.2],[11991.7,-1600.4,6.2],[11986.4,-1611.2,6.2],[11981.1,-1621.9,6.2],[11975.7,-1632.7,6.2],[11970.4,-1643.4,6.2],[11965.1,-1654.2,6.2],[11959.7,-1664.9,6.2],[11954.3,-1675.6,6.2],[11949.0,-1686.4,6.2],[11943.6,-1697.1,6.2],[11938.2,-1707.8,6.2],[11932.7,-1718.5,6.2],[11927.3,-1729.2,6.2],[11921.9,-1739.9,6.2],[11916.5,-1750.6,6.2],[11911.1,-1761.3,6.2],[11905.6,-1772.0,6.2],[11900.2,-1782.8,6.2],[11894.8,-1793.5,6.2],[11889.4,-1804.2,6.2],[11884.0,-1814.9,6.2],[11878.6,-1825.6,6.2],[11873.1,-1836.3,6.2],[11867.7,-1847.0,6.2],[11862.3,-1857.7,6.2],[11856.9,-1868.4,6.2],[11851.5,-1879.1,6.2],[11846.1,-1889.8,6.2],[11840.7,-1900.5,6.2],[11835.2,-1911.3,6.2],[11829.8,-1922.0,6.2],[11824.4,-1932.7,6.2],[11819.0,-1943.4,6.2],[11813.6,-1954.1,6.2],[11808.2,-1964.8,6.2],[11802.8,-1975.5,6.2],[11797.4,-1986.2,6.2],[11791.9,-1996.9,6.2],[11786.5,-2007.6,6.2],[11781.1,-2018.3,6.2],[11775.7,-2029.1,6.2],[11770.3,-2039.8,6.2],[11764.9,-2050.5,6.2],[11759.4,-2061.2,6.2],[11754.0,-2071.9,6.2],[11748.6,-2082.6,6.2],[11743.2,-2093.3,6.2],[11737.8,-2104.0,6.2],[11732.4,-2114.7,6.2],[11727.0,-2125.4,6.2],[11721.5,-2136.1,6.2],[11716.1,-2146.9,6.2],[11710.7,-2157.6,6.2],[11705.3,-2168.3,6.2],[11699.9,-2179.0,6.2],[11694.5,-2189.7,6.2],[11689.1,-2200.4,6.2],[11683.7,-2211.1,6.2],[11678.2,-2221.8,6.2],[11672.8,-2232.5,6.2],[11667.4,-2243.2,6.2],[11662.0,-2254.0,6.2],[11656.6,-2264.7,6.2],[11651.2,-2275.4,6.2],[11645.8,-2286.1,6.2],[11640.3,-2296.8,6.2],[11634.9,-2307.5,6.2],[11629.5,-2318.2,6.2],[11624.1,-2328.9,6.2],[11618.7,-2339.6,6.2],[11613.3,-2350.3,6.2],[11607.8,-2361.0,6.2],[11602.4,-2371.7,6.2],[11597.0,-2382.4,6.2],[11591.6,-2393.2,6.2],[11586.2,-2403.9,6.2],[11580.8,-2414.6,6.2],[11575.4,-2425.3,6.2],[11570.0,-2436.0,6.2],[11564.6,-2446.7,6.2],[11559.2,-2457.4,6.2],[11553.8,-2468.2,6.2],[11548.4,-2478.9,6.2],[11543.0,-2489.6,6.2],[11537.6,-2500.3,6.2],[11532.2,-2511.0,6.2],[11526.7,-2521.7,6.2],[11521.3,-2532.4,6.2],[11515.9,-2543.1,6.2],[11510.4,-2553.8,6.2],[11504.9,-2564.5,6.2],[11499.4,-2575.1,6.2],[11493.8,-2585.8,6.2],[11488.3,-2596.4,6.2],[11482.7,-2607.0,6.2],[11477.1,-2617.6,6.2],[11471.5,-2628.2,6.2]]},{"k":2,"p":[[-5010.8,-851.0,4.800000000000001,2.1],[-5021.9,-846.5,4.800000000000001,2.1],[-5033.0,-841.8,4.800000000000001,2.1],[-5043.9,-836.9,4.800000000000001,2.1],[-5054.8,-831.9,4.800000000000001,2.1],[-5065.7,-826.8,4.800000000000001,2.1],[-5076.5,-821.6,4.800000000000001,2.1],[-5087.3,-816.3,4.800000000000001,2.1],[-5098.0,-811.0,4.800000000000001,2.1],[-5108.8,-805.6,4.800000000000001,2.1],[-5119.5,-800.2,4.800000000000001,2.1],[-5130.2,-794.8,4.800000000000001,2.1],[-5140.9,-789.4,4.800000000000001,2.1],[-5151.6,-784.0,9.7,2.1],[-5162.3,-778.5,9.7,2.1],[-5173.0,-773.1,9.7,2.1],[-5183.7,-767.7,9.7,2.1],[-5194.4,-762.2,9.7,2.1],[-5205.1,-756.8,9.7,2.1],[-5215.8,-751.4,9.7,2.1],[-5226.5,-745.9,9.7,2.1],[-5237.2,-740.5,9.7,2.1],[-5247.9,-735.1,9.7,2.1],[-5258.6,-729.6,9.7,2.1],[-5269.3,-724.2,9.7,2.1],[-5280.0,-718.8,9.7,2.1],[-5290.7,-713.3,9.7,2.1],[-5301.4,-707.9,9.7,2.1],[-5312.1,-702.5,9.7,2.1],[-5322.8,-697.0,9.7,2.1],[-5333.5,-691.6,9.7,2.1],[-5344.2,-686.1,4.800000000000001,2.1],[-5354.8,-680.6,4.800000000000001,2.1],[-5365.5,-675.1,4.800000000000001,2.1],[-5376.1,-669.5,4.800000000000001,2.1],[-5386.6,-663.8,4.800000000000001,2.1],[-5397.1,-658.0,4.8100000000000005,2.11],[-5407.6,-652.1,4.8100000000000005,2.11],[-5418.0,-646.2,4.82,2.12],[-5428.4,-640.2,4.84,2.14],[-5438.8,-634.1,4.85,2.15],[-5449.1,-627.9,4.87,2.17],[-5459.4,-621.8,4.890000000000001,2.19],[-5469.7,-615.6,4.91,2.21],[-5479.9,-609.4,4.94,2.24],[-5490.2,-603.2,4.96,2.26],[-5500.5,-597.0,4.99,2.29],[-5510.8,-590.9,5.03,2.33],[-5521.1,-584.8,5.0600000000000005,2.36],[-5531.5,-578.7,5.1,2.4],[-5541.9,-572.7,5.130000000000001,2.43],[-5552.3,-566.7,5.17,2.47],[-5562.7,-560.8,5.21,2.51],[-5573.2,-554.9,5.26,2.56],[-5583.7,-549.1,5.300000000000001,2.6],[-5594.2,-543.3,5.35,2.65],[-5604.7,-537.6,5.4,2.7],[-5615.3,-531.9,5.45,2.75],[-5625.8,-526.2,5.5,2.8],[-5636.4,-520.5,5.550000000000001,2.85],[-5647.0,-514.8,5.61,2.91],[-5657.6,-509.2,5.66,2.96],[-5668.2,-503.5,5.720000000000001,3.02],[-5678.7,-497.8,5.78,3.08],[-5689.3,-492.2,5.84,3.14],[-5699.9,-486.5,5.9,3.2],[-5710.5,-480.9,5.96,3.26],[-5721.1,-475.2,6.03,3.33],[-5731.7,-469.6,6.09,3.39],[-5742.2,-463.9,6.16,3.46],[-5752.8,-458.2,6.220000000000001,3.52],[-5763.4,-452.6,6.29,3.59],[-5774.0,-446.9,6.36,3.66],[-5784.6,-441.3,6.42,3.72],[-5795.2,-435.6,6.49,3.79],[-5805.7,-430.0,6.5600000000000005,3.86],[-5816.3,-424.3,6.630000000000001,3.93],[-5827.0,-418.7,6.7,4.0],[-5837.6,-413.1,6.78,4.08],[-5848.2,-407.6,6.8500000000000005,4.15],[-5858.8,-402.0,6.92,4.22],[-5869.5,-396.5,6.99,4.29],[-5880.1,-391.0,7.0600000000000005,4.36],[-5890.8,-385.5,7.13,4.43],[-5901.5,-380.0,7.21,4.51],[-5912.2,-374.6,7.28,4.58],[-5922.9,-369.2,7.3500000000000005,4.65],[-5933.6,-363.8,7.42,4.72],[-5944.3,-358.4,7.5,4.8],[-5955.1,-353.0,7.57,4.87],[-5965.8,-347.6,7.640000000000001,4.94],[-5976.5,-342.3,7.71,5.01],[-5987.3,-336.9,7.78,5.08],[-5998.0,-331.5,7.8500000000000005,5.15],[-6008.7,-326.2,7.92,5.22],[-6019.5,-320.8,7.99,5.29],[-6030.2,-315.4,8.06,5.36],[-6040.9,-310.1,8.129999999999999,5.43],[-6051.7,-304.7,8.2,5.5],[-6062.4,-299.3,8.27,5.57],[-6073.1,-293.9,8.33,5.63],[-6083.8,-288.5,8.4,5.7],[-6094.6,-283.1,8.46,5.76],[-6105.3,-277.8,8.530000000000001,5.83],[-6116.0,-272.4,8.59,5.89],[-6126.7,-267.0,8.65,5.95],[-6137.5,-261.6,8.71,6.01],[-6148.2,-256.3,8.77,6.07],[-6158.9,-250.9,8.83,6.13],[-6169.7,-245.6,8.879999999999999,6.18],[-6180.4,-240.3,8.940000000000001,6.24],[-6191.2,-234.9,8.99,6.29],[-6202.0,-229.6,9.04,6.34],[-6212.7,-224.4,9.09,6.39],[-6223.5,-219.1,9.14,6.44],[-6234.3,-213.8,9.190000000000001,6.49],[-6245.1,-208.6,9.23,6.53],[-6255.9,-203.3,9.280000000000001,6.58],[-6266.7,-198.1,9.32,6.62],[-6277.5,-192.8,9.36,6.66],[-6288.3,-187.6,9.4,6.7],[-6299.1,-182.4,9.43,6.73],[-6309.9,-177.1,9.469999999999999,6.77],[-6320.7,-171.9,9.5,6.8],[-6331.4,-166.6,9.530000000000001,6.83],[-6342.2,-161.3,9.56,6.86],[-6353.0,-156.0,9.58,6.88],[-6363.7,-150.7,9.61,6.91],[-6374.5,-145.4,9.629999999999999,6.93],[-6385.2,-140.0,9.65,6.95],[-6395.9,-134.5,9.66,6.96],[-6406.6,-129.1,9.67,6.97],[-6417.3,-123.6,9.690000000000001,6.99],[-6427.9,-118.1,9.690000000000001,6.99],[-6438.5,-112.5,9.7,7.0],[-6449.2,-106.9,9.7,7.0],[-6459.8,-101.3,9.7,7.0],[-6470.4,-95.7,9.7,7.0],[-6481.0,-90.0,9.7,7.0],[-6491.6,-84.4,14.6,7.0],[-6502.1,-78.8,14.6,7.0],[-6512.7,-73.1,14.6,7.0],[-6523.3,-67.5,14.6,7.0],[-6533.9,-61.8,14.6,7.0],[-6544.5,-56.2,14.6,7.0],[-6555.1,-50.5,14.6,7.0],[-6565.7,-44.9,14.6,7.0],[-6576.3,-39.3,14.6,7.0],[-6586.9,-33.6,14.6,7.0],[-6597.5,-28.0,14.6,7.0],[-6608.1,-22.3,14.6,7.0],[-6618.6,-16.7,14.6,7.0],[-6629.2,-11.0,14.6,7.0],[-6639.8,-5.4,14.6,7.0],[-6650.4,0.2,14.6,7.0],[-6661.0,5.9,14.6,7.0],[-6671.6,11.5,14.6,7.0],[-6682.1,17.3,9.7,7.0],[-6692.6,23.2,9.7,7.0],[-6702.8,29.4,9.7,7.0],[-6712.9,35.9,9.7,7.0],[-6722.9,42.6,9.7,7.0],[-6732.6,49.7,9.690000000000001,6.99],[-6742.1,56.9,9.67,6.97],[-6751.5,64.4,9.64,6.94],[-6760.7,72.1,9.61,6.91],[-6769.8,79.9,9.57,6.87],[-6778.9,87.8,9.530000000000001,6.83],[-6787.9,95.7,9.48,6.78],[-6796.9,103.6,9.42,6.72],[-6806.0,111.5,9.36,6.66],[-6815.1,119.3,9.3,6.6],[-6824.2,127.1,9.23,6.53],[-6833.4,134.8,9.15,6.45],[-6842.6,142.5,9.07,6.37],[-6851.9,150.0,8.98,6.28],[-6861.3,157.5,8.89,6.19],[-6870.7,165.0,8.8,6.1],[-6880.2,172.4,8.71,6.01],[-6889.7,179.7,8.61,5.91],[-6899.3,186.9,8.5,5.8],[-6908.8,194.2,8.4,5.7],[-6918.4,201.4,8.29,5.59],[-6928.1,208.5,8.18,5.48],[-6937.7,215.7,8.07,5.37],[-6947.4,222.8,7.95,5.25],[-6957.0,229.9,7.84,5.14],[-6966.7,237.0,7.72,5.02],[-6976.4,244.1,7.6000000000000005,4.9],[-6986.1,251.1,7.49,4.79],[-6995.8,258.2,7.37,4.67],[-7005.5,265.2,7.25,4.55],[-7015.3,272.2,7.13,4.43],[-7025.0,279.2,7.01,4.31],[-7034.8,286.2,6.890000000000001,4.19],[-7044.6,293.2,6.7700000000000005,4.07],[-7054.4,300.1,6.66,3.96],[-7064.2,307.0,6.54,3.84],[-7074.0,313.9,6.43,3.73],[-7083.9,320.7,6.32,3.62],[-7093.8,327.5,6.21,3.51],[-7103.7,334.3,6.1,3.4],[-7113.6,341.0,5.99,3.29],[-7123.6,347.7,5.890000000000001,3.19],[-7133.6,354.3,5.79,3.09],[-7143.7,360.8,5.69,2.99],[-7153.8,367.3,5.6,2.9],[-7163.9,373.6,5.51,2.81],[-7174.2,379.9,5.43,2.73],[-7184.5,386.0,5.34,2.64],[-7194.9,392.0,5.27,2.57],[-7205.4,397.8,5.2,2.5],[-7216.0,403.5,5.130000000000001,2.43],[-7226.6,409.2,5.07,2.37],[-7237.2,414.7,5.02,2.32],[-7247.8,420.3,4.970000000000001,2.27],[-7258.4,425.9,4.92,2.22],[-7268.9,431.7,4.890000000000001,2.19],[-7279.4,437.6,4.86,2.16],[-7289.6,443.9,4.83,2.13],[-7299.7,450.5,4.8100000000000005,2.11],[-7309.4,457.4,4.800000000000001,2.1],[-7318.9,464.8,4.800000000000001,2.1],[-7328.0,472.6,4.800000000000001,2.1],[-7336.7,480.8,4.800000000000001,2.1],[-7345.2,489.4,4.800000000000001,2.1],[-7353.3,498.1,9.7,2.1],[-7361.4,507.1,9.7,2.1],[-7369.4,516.0,9.7,2.1],[-7377.4,524.9,9.7,2.1],[-7385.5,533.8,9.7,2.1],[-7393.5,542.7,9.7,2.1],[-7401.5,551.7,9.7,2.1],[-7409.5,560.6,9.7,2.1],[-7417.6,569.5,9.7,2.1],[-7425.6,578.4,9.7,2.1],[-7433.6,587.3,9.7,2.1],[-7441.7,596.2,9.7,2.1],[-7449.7,605.2,9.7,2.1],[-7457.7,614.1,9.7,2.1],[-7465.7,623.0,9.7,2.1],[-7473.8,631.9,9.7,2.1],[-7481.8,640.8,9.7,2.1],[-7489.8,649.7,9.7,2.1],[-7497.9,658.6,5.37,2.67],[-7506.1,667.4,5.69,2.99],[-7514.3,676.2,5.720000000000001,3.02],[-7522.6,684.8,5.75,3.05],[-7531.0,693.4,5.78,3.08],[-7539.4,701.9,5.8100000000000005,3.11],[-7547.9,710.4,5.84,3.14],[-7556.4,718.9,5.87,3.17],[-7564.9,727.4,5.9,3.2],[-7573.4,735.9,5.93,3.23],[-7581.8,744.4,5.96,3.26],[-7590.3,752.9,5.99,3.29],[-7598.7,761.5,6.02,3.32],[-7607.1,770.0,6.050000000000001,3.35],[-7615.5,778.6,6.08,3.38],[-7623.8,787.3,6.11,3.41],[-7632.1,796.0,6.140000000000001,3.44],[-7640.3,804.7,6.17,3.47],[-7648.5,813.5,6.2,3.5],[-7656.5,822.4,6.24,3.54],[-7664.5,831.3,6.27,3.57],[-7672.4,840.4,6.300000000000001,3.6],[-7680.0,849.6,6.33,3.63],[-7687.6,859.0,6.37,3.67],[-7694.9,868.5,6.4,3.7],[-7701.9,878.2,6.43,3.73],[-7708.7,888.1,6.470000000000001,3.77],[-7715.1,898.2,6.5,3.8],[-7721.3,908.6,6.54,3.84],[-7727.0,919.1,6.57,3.87],[-7732.3,929.8,6.6,3.9],[-7737.3,940.8,6.640000000000001,3.94],[-7741.7,951.9,6.67,3.97],[-7745.7,963.2,6.71,4.01],[-7749.2,974.7,6.75,4.05],[-7752.1,986.3,6.78,4.08],[-7754.6,998.1,6.82,4.12],[-7756.6,1009.9,6.8500000000000005,4.15],[-7758.0,1021.8,6.890000000000001,4.19],[-7759.0,1033.8,6.930000000000001,4.23],[-7759.5,1045.8,6.96,4.26],[-7759.5,1057.8,7.0,4.3],[-7759.1,1069.8,7.03,4.33],[-7758.2,1081.7,7.07,4.37],[-7757.0,1093.7,7.11,4.41],[-7755.5,1105.6,7.140000000000001,4.44],[-7753.6,1117.4,7.180000000000001,4.48],[-7751.5,1129.2,7.22,4.52],[-7749.1,1141.0,7.26,4.56],[-7746.6,1152.7,7.29,4.59],[-7743.9,1164.4,7.33,4.63],[-7741.1,1176.1,7.37,4.67],[-7738.1,1187.7,7.4,4.7],[-7735.1,1199.3,7.44,4.74],[-7732.1,1210.9,7.48,4.78],[-7729.0,1222.5,7.5200000000000005,4.82],[-7725.9,1234.1,7.55,4.85],[-7722.7,1245.7,7.59,4.89],[-7719.5,1257.3,7.63,4.93],[-7716.4,1268.9,7.67,4.97],[-7713.2,1280.4,7.71,5.01],[-7710.1,1292.0,7.74,5.04],[-7707.0,1303.6,7.78,5.08],[-7703.9,1315.2,7.82,5.12],[-7700.9,1326.8,7.86,5.16],[-7697.9,1338.4,7.890000000000001,5.19],[-7695.0,1350.1,7.930000000000001,5.23],[-7692.2,1361.8,7.97,5.27],[-7689.5,1373.5,8.01,5.31],[-7687.0,1385.2,8.05,5.35],[-7684.5,1396.9,8.08,5.38],[-7682.3,1408.7,8.120000000000001,5.42],[-7680.1,1420.5,8.16,5.46],[-7678.2,1432.4,8.2,5.5],[-7676.4,1444.2,8.24,5.54],[-7674.7,1456.1,8.27,5.57],[-7673.2,1468.0,8.31,5.61],[-7671.8,1479.9,8.350000000000001,5.65],[-7670.5,1491.9,8.39,5.69],[-7669.4,1503.8,8.42,5.72],[-7668.3,1515.8,8.46,5.76],[-7667.4,1527.7,8.5,5.8],[-7666.5,1539.7,8.54,5.84],[-7665.7,1551.7,8.57,5.87],[-7664.9,1563.6,8.61,5.91],[-7664.2,1575.6,8.65,5.95],[-7663.6,1587.6,8.690000000000001,5.99],[-7662.9,1599.6,8.719999999999999,6.02],[-7662.3,1611.6,8.76,6.06],[-7661.7,1623.5,8.8,6.1],[-7661.0,1635.5,8.84,6.14],[-7660.4,1647.5,8.870000000000001,6.17],[-7659.8,1659.5,8.91,6.21],[-7659.2,1671.5,8.95,6.25],[-7658.5,1683.5,8.98,6.28],[-7657.9,1695.5,9.02,6.32],[-7657.3,1707.4,9.05,6.35],[-7656.6,1719.4,9.09,6.39],[-7656.0,1731.4,9.129999999999999,6.43],[-7655.3,1743.4,9.16,6.46],[-7654.7,1755.4,9.2,6.5],[-7654.0,1767.3,9.23,6.53],[-7653.4,1779.3,9.27,6.57],[-7652.8,1791.3,9.3,6.6],[-7652.1,1803.3,9.34,6.64],[-7651.5,1815.3,9.370000000000001,6.67],[-7650.9,1827.3,9.41,6.71],[-7650.2,1839.2,9.440000000000001,6.74],[-7649.6,1851.2,9.48,6.78],[-7649.0,1863.2,9.51,6.81],[-7648.3,1875.2,9.55,6.85],[-7647.7,1887.2,9.58,6.88],[-7647.0,1899.2,9.61,6.91],[-7646.3,1911.1,9.65,6.95],[-7645.7,1923.1,9.68,6.98],[-7645.0,1935.1,9.71,7.01],[-7644.3,1947.1,9.75,7.05],[-7643.6,1959.1,9.780000000000001,7.08],[-7642.9,1971.0,9.81,7.11],[-7642.3,1983.0,9.84,7.14],[-7641.6,1995.0,9.879999999999999,7.18],[-7640.9,2007.0,9.91,7.21],[-7640.3,2019.0,9.940000000000001,7.24],[-7639.6,2031.0,9.969999999999999,7.27],[-7639.0,2042.9,10.0,7.3],[-7638.3,2054.9,10.030000000000001,7.33],[-7637.7,2066.9,10.06,7.36],[-7637.1,2078.9,10.09,7.39],[-7636.5,2090.9,10.120000000000001,7.42],[-7635.9,2102.9,10.15,7.45],[-7635.3,2114.8,10.18,7.48],[-7634.7,2126.8,10.21,7.51],[-7634.1,2138.8,10.24,7.54],[-7633.5,2150.8,10.27,7.57],[-7632.9,2162.8,10.3,7.6],[-7632.3,2174.8,10.32,7.62],[-7631.7,2186.8,10.350000000000001,7.65],[-7631.1,2198.7,10.379999999999999,7.68],[-7630.4,2210.7,10.4,7.7],[-7629.7,2222.7,10.43,7.73],[-7629.0,2234.7,10.46,7.76],[-7628.2,2246.6,10.48,7.78],[-7627.4,2258.6,10.51,7.81],[-7626.5,2270.6,10.530000000000001,7.83],[-7625.6,2282.6,10.56,7.86],[-7624.5,2294.5,10.58,7.88],[-7623.4,2306.5,10.61,7.91],[-7622.2,2318.4,10.629999999999999,7.93],[-7620.8,2330.3,10.65,7.95],[-7619.3,2342.2,10.68,7.98],[-7617.6,2354.1,10.7,8.0],[-7615.8,2366.0,10.719999999999999,8.02],[-7613.8,2377.8,10.75,8.05],[-7611.6,2389.6,10.77,8.07],[-7609.2,2401.4,10.79,8.09],[-7606.7,2413.1,10.809999999999999,8.11],[-7603.9,2424.8,10.830000000000002,8.13],[-7601.0,2436.4,10.850000000000001,8.15],[-7597.9,2448.0,10.870000000000001,8.17],[-7594.6,2459.5,10.89,8.19],[-7591.3,2471.1,10.91,8.21],[-7587.8,2482.5,10.93,8.23],[-7584.2,2494.0,10.940000000000001,8.24],[-7580.5,2505.4,10.96,8.26],[-7576.8,2516.8,10.98,8.28],[-7573.0,2528.2,10.989999999999998,8.29],[-7569.1,2539.6,11.010000000000002,8.31],[-7565.2,2550.9,11.02,8.32],[-7561.3,2562.3,11.04,8.34],[-7557.4,2573.6,11.05,8.35],[-7553.5,2584.9,11.07,8.37],[-7549.5,2596.3,11.080000000000002,8.38],[-7545.5,2607.6,11.09,8.39],[-7541.6,2618.9,11.11,8.41],[-7537.6,2630.2,11.120000000000001,8.42],[-7533.6,2641.6,11.129999999999999,8.43],[-7529.7,2652.9,11.14,8.44],[-7525.7,2664.2,11.149999999999999,8.45],[-7521.8,2675.5,11.16,8.46],[-7517.8,2686.9,11.170000000000002,8.47],[-7513.9,2698.2,11.18,8.48],[-7510.0,2709.6,11.190000000000001,8.49],[-7506.1,2720.9,11.2,8.5],[-7502.1,2732.2,11.2,8.5],[-7498.2,2743.6,11.21,8.51],[-7494.3,2754.9,11.219999999999999,8.52],[-7490.4,2766.3,11.219999999999999,8.52],[-7486.5,2777.6,11.23,8.53],[-7482.6,2789.0,11.23,8.53],[-7478.7,2800.3,11.239999999999998,8.54],[-7474.8,2811.7,11.239999999999998,8.54],[-7470.9,2823.0,11.239999999999998,8.54],[-7467.0,2834.4,11.25,8.55],[-7463.1,2845.7,11.25,8.55],[-7459.1,2857.0,11.25,8.55],[-7455.2,2868.4,11.25,8.55],[-7451.3,2879.7,11.25,8.55],[-7447.3,2891.1,11.25,8.55],[-7443.4,2902.4,11.25,8.55],[-7439.5,2913.7,11.25,8.55],[-7435.5,2925.1,16.15,8.55],[-7431.6,2936.4,16.15,8.55],[-7427.7,2947.7,16.15,8.55],[-7423.8,2959.1,16.15,8.55],[-7419.8,2970.4,16.15,8.55],[-7415.9,2981.8,16.15,8.55],[-7412.0,2993.1,16.15,8.55],[-7408.1,3004.4,16.15,8.55],[-7404.1,3015.8,16.15,8.55],[-7400.2,3027.1,16.15,8.55],[-7396.3,3038.5,16.15,8.55],[-7392.4,3049.8,16.15,8.55],[-7388.4,3061.1,16.15,8.55],[-7384.5,3072.5,16.15,8.55],[-7380.6,3083.8,16.15,8.55],[-7376.7,3095.2,16.15,8.55],[-7372.7,3106.5,16.15,8.55],[-7368.8,3117.8,16.15,8.55],[-7364.9,3129.2,11.25,8.55],[-7361.0,3140.5,11.25,8.55],[-7357.0,3151.9,11.25,8.55],[-7353.1,3163.2,11.25,8.55],[-7349.2,3174.5,11.25,8.55],[-7345.2,3185.9,11.25,8.55],[-7341.3,3197.2,11.25,8.55],[-7337.4,3208.6,11.25,8.55],[-7333.4,3219.9,11.25,8.55],[-7329.5,3231.2,11.239999999999998,8.54],[-7325.6,3242.6,11.239999999999998,8.54],[-7321.7,3253.9,11.239999999999998,8.54],[-7317.7,3265.2,11.239999999999998,8.54],[-7313.8,3276.6,11.239999999999998,8.54],[-7309.9,3287.9,11.23,8.53],[-7306.0,3299.3,11.23,8.53],[-7302.0,3310.6,11.23,8.53],[-7298.1,3321.9,11.219999999999999,8.52],[-7294.2,3333.3,11.219999999999999,8.52],[-7290.3,3344.6,11.219999999999999,8.52],[-7286.4,3356.0,11.21,8.51],[-7282.5,3367.3,11.21,8.51],[-7278.6,3378.7,11.2,8.5],[-7274.7,3390.0,11.2,8.5],[-7270.8,3401.4,11.190000000000001,8.49],[-7266.9,3412.7,11.190000000000001,8.49],[-7262.9,3424.1,11.18,8.48],[-7259.0,3435.4,11.18,8.48],[-7255.1,3446.8,11.170000000000002,8.47],[-7251.2,3458.1,11.170000000000002,8.47],[-7247.3,3469.4,11.16,8.46],[-7243.4,3480.8,11.149999999999999,8.45],[-7239.5,3492.1,11.149999999999999,8.45],[-7235.6,3503.5,11.14,8.44],[-7231.7,3514.8,11.14,8.44],[-7227.8,3526.2,11.129999999999999,8.43],[-7223.9,3537.5,11.120000000000001,8.42],[-7220.0,3548.9,11.11,8.41],[-7216.1,3560.2,11.11,8.41],[-7212.2,3571.6,11.100000000000001,8.4],[-7208.3,3582.9,11.09,8.39],[-7204.4,3594.3,11.09,8.39],[-7200.5,3605.6,11.080000000000002,8.38],[-7196.6,3617.0,11.07,8.37],[-7192.7,3628.3,11.059999999999999,8.36],[-7188.7,3639.6,11.059999999999999,8.36],[-7184.8,3651.0,11.05,8.35],[-7180.9,3662.3,11.04,8.34],[-7177.0,3673.7,11.030000000000001,8.33],[-7173.1,3685.0,11.02,8.32],[-7169.2,3696.4,11.010000000000002,8.31],[-7165.3,3707.7,11.010000000000002,8.31],[-7161.4,3719.1,11.0,8.3],[-7157.5,3730.4,10.989999999999998,8.29],[-7153.6,3741.8,10.98,8.28],[-7149.7,3753.1,10.969999999999999,8.27],[-7145.8,3764.5,10.96,8.26],[-7141.9,3775.8,10.96,8.26],[-7138.0,3787.2,10.95,8.25],[-7134.1,3798.5,10.940000000000001,8.24],[-7130.2,3809.9,10.93,8.23],[-7126.3,3821.2,10.920000000000002,8.22],[-7122.4,3832.6,10.91,8.21],[-7118.5,3843.9,10.899999999999999,8.2],[-7114.6,3855.2,10.89,8.19],[-7110.7,3866.6,10.89,8.19],[-7106.8,3877.9,10.879999999999999,8.18],[-7102.9,3889.3,10.870000000000001,8.17],[-7099.0,3900.6,10.86,8.16],[-7095.1,3912.0,10.850000000000001,8.15],[-7091.2,3923.3,10.84,8.14],[-7087.3,3934.7,10.830000000000002,8.13],[-7083.4,3946.0,10.82,8.12],[-7079.5,3957.4,10.809999999999999,8.11],[-7075.5,3968.7,10.809999999999999,8.11],[-7071.6,3980.1,10.8,8.1],[-7067.7,3991.4,10.79,8.09],[-7063.8,4002.8,10.780000000000001,8.08],[-7059.9,4014.1,10.77,8.07],[-7056.0,4025.5,10.760000000000002,8.06],[-7052.1,4036.8,10.75,8.05],[-7048.2,4048.2,10.75,8.05],[-7044.3,4059.5,10.739999999999998,8.04],[-7040.4,4070.9,10.73,8.03],[-7036.5,4082.2,10.719999999999999,8.02],[-7032.6,4093.5,10.71,8.01],[-7028.7,4104.9,10.71,8.01],[-7024.8,4116.2,10.7,8.0],[-7020.9,4127.6,10.690000000000001,7.99],[-7017.0,4138.9,10.68,7.98],[-7013.0,4150.3,10.67,7.97],[-7009.1,4161.6,10.67,7.97],[-7005.2,4172.9,10.66,7.96],[-7001.3,4184.3,10.65,7.95],[-6997.3,4195.6,10.64,7.94],[-6993.4,4207.0,10.64,7.94],[-6989.5,4218.3,10.629999999999999,7.93],[-6985.5,4229.6,10.620000000000001,7.92],[-6981.6,4241.0,10.620000000000001,7.92],[-6977.6,4252.3,10.61,7.91],[-6973.7,4263.6,10.600000000000001,7.9],[-6969.8,4275.0,10.600000000000001,7.9],[-6965.8,4286.3,10.59,7.89],[-6961.9,4297.6,10.59,7.89],[-6958.0,4309.0,10.58,7.88],[-6954.0,4320.3,10.57,7.87],[-6950.1,4331.7,10.57,7.87],[-6946.2,4343.0,10.56,7.86],[-6942.2,4354.3,10.56,7.86],[-6938.3,4365.7,10.55,7.85],[-6934.3,4377.0,10.55,7.85],[-6930.4,4388.3,10.54,7.84],[-6926.5,4399.7,10.54,7.84],[-6922.5,4411.0,10.54,7.84],[-6918.6,4422.3,10.530000000000001,7.83],[-6914.7,4433.7,10.530000000000001,7.83],[-6910.7,4445.0,10.52,7.82],[-6906.8,4456.3,10.52,7.82],[-6902.8,4467.7,10.52,7.82],[-6898.9,4479.0,10.52,7.82],[-6894.9,4490.3,10.51,7.81],[-6891.0,4501.7,10.51,7.81],[-6887.0,4513.0,10.51,7.81],[-6883.0,4524.3,10.51,7.81],[-6879.1,4535.6,10.5,7.8],[-6875.1,4547.0,10.5,7.8],[-6871.2,4558.3,10.5,7.8],[-6867.2,4569.6,10.5,7.8],[-6863.3,4581.0,10.5,7.8],[-6859.3,4592.3,10.5,7.8],[-6855.4,4603.6,10.5,7.8],[-6851.5,4615.0,10.5,7.8],[-6847.6,4626.3,10.5,7.8],[-6843.7,4637.7,10.5,7.8],[-6839.8,4649.0,15.399999999999999,7.8],[-6835.9,4660.4,15.399999999999999,7.8],[-6832.0,4671.7,15.399999999999999,7.8],[-6828.1,4683.1,15.399999999999999,7.8],[-6824.2,4694.4,15.399999999999999,7.8],[-6820.3,4705.8,15.399999999999999,7.8],[-6816.4,4717.1,15.399999999999999,7.8],[-6812.5,4728.5,15.399999999999999,7.8],[-6808.6,4739.8,15.399999999999999,7.8],[-6804.7,4751.2,15.399999999999999,7.8],[-6800.8,4762.5,15.399999999999999,7.8],[-6796.9,4773.9,15.399999999999999,7.8],[-6793.0,4785.2,15.399999999999999,7.8],[-6789.1,4796.6,15.399999999999999,7.8],[-6785.2,4807.9,15.399999999999999,7.8],[-6781.3,4819.3,15.399999999999999,7.8],[-6777.4,4830.6,15.399999999999999,7.8],[-6773.5,4842.0,15.399999999999999,7.8],[-6769.6,4853.3,10.5,7.8],[-6765.7,4864.7,10.5,7.8],[-6761.8,4876.0,10.5,7.8],[-6757.9,4887.3,10.5,7.8],[-6753.9,4898.7,10.5,7.8],[-6750.0,4910.0,10.49,7.79],[-6746.0,4921.3,10.49,7.79],[-6742.0,4932.7,10.48,7.78],[-6738.0,4944.0,10.469999999999999,7.77],[-6734.0,4955.3,10.46,7.76],[-6730.0,4966.6,10.45,7.75],[-6726.0,4977.9,10.43,7.73],[-6721.9,4989.2,10.42,7.72],[-6717.9,5000.5,10.4,7.7],[-6713.8,5011.8,10.379999999999999,7.68],[-6709.7,5023.1,10.36,7.66],[-6705.7,5034.4,10.34,7.64],[-6701.6,5045.6,10.31,7.61],[-6697.6,5056.9,10.29,7.59],[-6693.5,5068.2,10.26,7.56],[-6689.5,5079.5,10.23,7.53],[-6685.5,5090.8,10.2,7.5],[-6681.5,5102.2,10.17,7.47],[-6677.5,5113.5,10.14,7.44],[-6673.5,5124.8,10.11,7.41],[-6669.5,5136.1,10.08,7.38],[-6665.5,5147.4,10.05,7.35],[-6661.6,5158.8,10.01,7.31],[-6657.6,5170.1,9.98,7.28],[-6653.7,5181.4,9.940000000000001,7.24],[-6649.8,5192.8,9.9,7.2],[-6645.8,5204.1,9.870000000000001,7.17],[-6641.9,5215.5,9.83,7.13],[-6638.0,5226.8,9.79,7.09],[-6634.1,5238.1,9.75,7.05],[-6630.2,5249.5,9.71,7.01],[-6626.2,5260.8,9.68,6.98],[-6622.3,5272.2,9.64,6.94],[-6618.4,5283.5,9.600000000000001,6.9],[-6614.5,5294.9,9.56,6.86],[-6610.6,5306.2,9.52,6.82],[-6606.7,5317.5,9.48,6.78],[-6602.8,5328.9,9.440000000000001,6.74],[-6598.9,5340.2,9.4,6.7],[-6595.0,5351.6,9.36,6.66],[-6591.1,5362.9,9.32,6.62],[-6587.2,5374.3,9.280000000000001,6.58],[-6583.3,5385.7,9.24,6.54],[-6579.4,5397.0,9.2,6.5],[-6575.6,5408.4,9.16,6.46],[-6571.7,5419.7,9.129999999999999,6.43],[-6567.8,5431.1,9.09,6.39],[-6563.9,5442.4,9.05,6.35],[-6560.0,5453.8,9.02,6.32],[-6556.0,5465.1,8.98,6.28],[-6552.1,5476.4,8.95,6.25],[-6548.2,5487.8,8.91,6.21],[-6544.3,5499.1,8.879999999999999,6.18],[-6540.4,5510.5,8.850000000000001,6.15],[-6536.5,5521.8,8.82,6.12],[-6532.6,5533.2,8.79,6.09],[-6528.7,5544.5,8.76,6.06],[-6524.9,5555.9,8.73,6.03],[-6521.0,5567.3,8.71,6.01],[-6517.2,5578.6,8.68,5.98],[-6513.4,5590.0,8.66,5.96],[-6509.7,5601.4,8.64,5.94],[-6505.9,5612.8,8.620000000000001,5.92],[-6502.2,5624.2,8.600000000000001,5.9],[-6498.6,5635.7,8.58,5.88],[-6494.9,5647.1,8.56,5.86],[-6491.3,5658.6,8.55,5.85],[-6487.7,5670.0,8.54,5.84],[-6484.2,5681.5,8.530000000000001,5.83],[-6480.6,5692.9,8.52,5.82],[-6476.9,5704.3,8.51,5.81],[-6473.3,5715.8,8.51,5.81],[-6469.6,5727.2,8.5,5.8],[-6465.9,5738.6,8.5,5.8],[-6462.1,5750.0,8.5,5.8],[-6458.3,5761.4,8.5,5.8],[-6454.4,5772.7,8.5,5.8],[-6450.5,5784.1,13.399999999999999,5.8],[-6446.5,5795.4,13.399999999999999,5.8],[-6442.6,5806.7,13.399999999999999,5.8],[-6438.6,5818.0,13.399999999999999,5.8],[-6434.6,5829.4,13.399999999999999,5.8],[-6430.7,5840.7,13.399999999999999,5.8],[-6426.7,5852.0,13.399999999999999,5.8],[-6422.8,5863.4,13.399999999999999,5.8],[-6418.8,5874.7,13.399999999999999,5.8],[-6414.8,5886.0,13.399999999999999,5.8],[-6410.9,5897.3,13.399999999999999,5.8],[-6406.9,5908.7,13.399999999999999,5.8],[-6402.9,5920.0,13.399999999999999,5.8],[-6399.0,5931.3,13.399999999999999,5.8],[-6395.0,5942.6,13.399999999999999,5.8],[-6391.1,5954.0,13.399999999999999,5.8],[-6387.1,5965.3,13.399999999999999,5.8],[-6383.1,5976.6,13.399999999999999,5.8],[-6379.2,5988.0,8.5,5.8],[-6375.2,5999.3,8.5,5.8],[-6371.3,6010.6,8.5,5.8],[-6367.3,6021.9,8.5,5.8],[-6363.3,6033.3,8.5,5.8],[-6359.4,6044.6,8.5,5.8],[-6355.4,6055.9,8.49,5.79],[-6351.5,6067.3,8.48,5.78],[-6347.6,6078.6,8.469999999999999,5.77],[-6343.6,6089.9,8.46,5.76],[-6339.7,6101.3,8.440000000000001,5.74],[-6335.8,6112.6,8.42,5.72],[-6331.9,6124.0,8.41,5.71],[-6328.0,6135.3,8.379999999999999,5.68],[-6324.1,6146.7,8.36,5.66],[-6320.2,6158.0,8.33,5.63],[-6316.3,6169.4,8.31,5.61],[-6312.5,6180.7,8.280000000000001,5.58],[-6308.6,6192.1,8.25,5.55],[-6304.8,6203.5,8.219999999999999,5.52],[-6301.0,6214.9,8.18,5.48],[-6297.2,6226.2,8.15,5.45],[-6293.4,6237.6,8.11,5.41],[-6289.6,6249.0,8.07,5.37],[-6285.8,6260.4,8.030000000000001,5.33],[-6282.1,6271.8,7.99,5.29],[-6278.4,6283.2,7.95,5.25],[-6274.7,6294.6,7.9,5.2],[-6271.0,6306.1,7.86,5.16],[-6267.3,6317.5,7.8100000000000005,5.11],[-6263.7,6328.9,7.76,5.06],[-6260.1,6340.4,7.72,5.02],[-6256.5,6351.8,7.67,4.97],[-6252.9,6363.3,7.61,4.91],[-6249.3,6374.7,7.5600000000000005,4.86],[-6245.8,6386.2,7.51,4.81],[-6242.2,6397.6,7.46,4.76],[-6238.7,6409.1,7.4,4.7],[-6235.2,6420.6,7.3500000000000005,4.65],[-6231.6,6432.0,7.29,4.59],[-6228.1,6443.5,7.24,4.54],[-6224.6,6455.0,7.180000000000001,4.48]]},{"k":3,"p":[[-7573.9,710.3,12.7],[-7570,714.9,12.8],[-7566.2,719.5,12.8],[-7562.2,724,12.9],[-7558.2,728.5,13],[-7554.2,733,13],[-7550.2,737.5,13.1],[-7546.2,742,13.2],[-7542.2,746.5,13.2],[-7538.2,751,13.3],[-7534.2,755.4,13.4],[-7530.2,759.9,13.4],[-7526.2,764.4,13.5],[-7522.2,768.9,13.6],[-7518.2,773.4,13.6],[-7514.2,777.8,13.7],[-7510.2,782.3,13.7],[-7506.1,786.7,13.7],[-7501.9,791.1,13.6]]},{"k":3,"p":[[-6325.4,6250.5,11.4],[-6319.9,6248.1,11.5],[-6314.4,6245.7,11.5],[-6308.9,6243.2,11.5],[-6303.4,6240.8,11.5],[-6297.9,6238.3,11.6],[-6292.3,6235.9,11.6],[-6286.8,6233.5,11.6],[-6281.3,6231,11.6],[-6275.8,6228.6,11.6]]},{"k":1,"p":[[-5254.7,-760.0,34],[-5243.2,-737.4,34],[-5231.8,-714.9,34]]},{"k":1,"p":[[-6594.1,-58.1,34],[-6582.4,-36.0,34],[-6570.6,-14.0,34]]},{"k":1,"p":[[-7440.1,556.7,34],[-7421.3,573.6,34],[-7402.5,590.5,34]]},{"k":1,"p":[[-7433.3,3028.8,34],[-7403.2,3018.4,34],[-7373.2,3008.0,34]]},{"k":1,"p":[[-6836.9,4752.8,34],[-6807.6,4742.7,34],[-6778.3,4732.7,34]]},{"k":1,"p":[[-6438.3,5891.1,34],[-6415.8,5883.2,34],[-6393.4,5875.4,34]]}]/*}*/;
function rupGap(x,z,kd,own){let b=1e9;for(const Q of RUP_C){if(kd!==undefined&&Q.k!==kd)continue;const L=Q.p;for(let i=0;i+1<L.length;i++){const a=L[i],c=L[i+1];if(Math.abs(x-a[0])>90||Math.abs(z-a[1])>90)continue;const vx=c[0]-a[0],vz=c[1]-a[1],t=clamp(((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz||1),0,1),r=Math.hypot(x-a[0]-vx*t,z-a[1]-vz*t),d=own?Math.abs(r-(a[3]+(c[3]-a[3])*t)):r-(a[2]+(c[2]-a[2])*t);if(d<b)b=d;}}return b;}
function rupTouch(ci,cj){const x=-HALF+210*ci+105,z=-HALF+210*cj+105;for(const L of RUP_C)for(const p of L.p)if(Math.abs(p[0]-x)<140&&Math.abs(p[1]-z)<140)return true;return false;}
function rupHits(n,X,Z){for(let i=0;i<n;i++){const x=X(i),z=Z(i),dx=X((i+1)%n)-x,dz=Z((i+1)%n)-z,m=Math.max(1,Math.ceil(Math.hypot(dx,dz)/4));for(let k=0;k<m;k++)if(rupGap(x+dx*k/m,z+dz*k/m)<0)return true;}return false;}
function rupKeep(A,s,f){if(!A||!A.length)return A;const o=[];for(let i=0;i+s-1<A.length;i+=s)if(f(i))for(let k=0;k<s;k++)o.push(A[i+k]);return o.length===A.length?A:new A.constructor(o);}
function rupCut(ci,cj,T){if(RUP_OFF||!RUP_C.length||!rupTouch(ci,cj))return;const ox=-HALF+210*ci+105,oz=-HALF+210*cj+105,K=.01,bi=T.bi,bv=T.bv,dead=[];
  for(let k=0,q=0;k+14<=bi.length;k+=14,q++){const v0=bi[k],n=bi[k+1],X=i=>ox+bv[(v0+i)*2]*K,Z=i=>oz+bv[(v0+i)*2+1]*K;if(!rupHits(n,X,Z))continue;const P=[];for(let i=0;i<n;i++)P.push([X(i),Z(i)]);dead.push([q,P]);}
  // 건물 번호는 간판 · 문 표와 이어져 있으므로 지우지 않고 한 점으로 줄인다
  for(const [q] of dead){const k=q*14,v0=bi[k],n=bi[k+1];for(let i=1;i<n;i++){bv[(v0+i)*2]=bv[v0*2];bv[(v0+i)*2+1]=bv[v0*2+1];}bi[k+3]=0;bi[k+4]=0;bi[k+5]=0;bi[k+10]=0;bi[k+11]=3;bi[k+12]=0;if(T.bs)for(let i=0;i<n;i++)T.bs[v0+i]=0;}
  const inn=(x,z)=>dead.some(([,p])=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;});
  T.cb=rupKeep(T.cb,6,i=>!inn(ox+T.cb[i]*K,oz+T.cb[i+1]*K));
  T.rw=rupKeep(T.rw,5,i=>{const x=ox+(T.rw[i]+T.rw[i+2])*K/2,z=oz+(T.rw[i+1]+T.rw[i+3])*K/2;return rupGap(x,z,0)>1.5&&rupGap(x,z,2,1)>2.7;});
  for(const n of ['tr','ft','lp'])T[n]=rupKeep(T[n],3,i=>rupGap(ox+T[n][i]*K,oz+T[n][i+1]*K)>(n==='lp'?-.5:.6));
  T.rup=new Set(dead.map(q=>q[0]));}
function rupSide(k,S){if(RUP_OFF||!RUP_C.length)return;const T=REAL.T.get(k),D=T&&T.rup;if(!D)return;const far=(x,z)=>rupGap(x,z)>2.2;
  if(S.f)S.f=S.f.filter(r=>!D.has(r[0]));if(S.s)S.s=S.s.filter(r=>far(r[1],r[2]));if(S.r)S.r=S.r.filter(r=>far(r[1],r[2]));if(S.a)S.a=S.a.filter(r=>far(r[2],r[3]));if(S.g)S.g.r=S.g.r.filter(r=>far((r[1]+r[3])/200,(r[2]+r[4])/200));for(const n of ['d','x','h'])if(S[n])S[n]=S[n].filter(r=>far(r[0],r[1]));}
const MID_C=[[1409.19,2481.2,.07304,-.99733,41,8.4],[1352.13,3535.43,.02735,-.99963,33,10],[1454.96,1799.24,-.03487,.99939,41,9.3],[1373.6,3022.7,-.04759,.99887,41,8.4],[1591.57,1219.1,-.62031,.78435,41,11.4]];
function midIn(x,z,m=0){for(const q of MID_C){const dx=x-q[0],dz=z-q[1];if(Math.abs(dx*q[2]+dz*q[3])<q[4]+m&&Math.abs(-dx*q[3]+dz*q[2])<q[5]+m)return true;}return false;}
function midClip(P,nx,nz,d){const I=[],O=[],n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],p=a[0]*nx+a[1]*nz-d,q=b[0]*nx+b[1]*nz-d;(p<=0?I:O).push(a);if(p<=0!==q<=0){const t=p/(p-q),m=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];I.push(m);O.push(m);}}return [I,O];}
function midCut(ci,cj,T){const ox=-HALF+210*ci+105,oz=-HALF+210*cj+105,K=.01;for(const [cx,cz,ax,az,L,W] of MID_C){if(Math.abs(cx-ox)>105+L+W||Math.abs(cz-oz)>105+L+W)continue;
    const bx=-az,bz=ax,E=[[ax,az,cx*ax+cz*az+L],[-ax,-az,-(cx*ax+cz*az)+L],[bx,bz,cx*bx+cz*bz+W],[-bx,-bz,-(cx*bx+cz*bz)+W]],rt=[],cs=[],put=(o,P)=>{for(let i=1;i+1<P.length;i++)for(const v of [P[0],P[i],P[i+1]])o.push(Math.round((v[0]-ox)/K),Math.round((v[1]-oz)/K));};
    for(const n of ['pt','gt']){const A=T[n];if(!A||!A.length)continue;const o=[];let hit=false;for(let k=0;k+5<A.length;k+=6){let P=[[ox+A[k]*K,oz+A[k+1]*K],[ox+A[k+2]*K,oz+A[k+3]*K],[ox+A[k+4]*K,oz+A[k+5]*K]],far=false;const out=[];
        for(const e of E)if(P.every(p=>p[0]*e[0]+p[1]*e[1]>=e[2])){far=true;break;}
        if(!far){for(const [i,e] of E.entries()){const [I,O]=midClip(P,e[0],e[1],e[2]);if(O.length>2)out.push(O);P=I;if(P.length<3)break;
              }if(P.length>2){hit=true;put(rt,P);for(const O of out)put(o,O);
              if(n==='pt')for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];for(const s of [0,1]){const e=E[s];if(Math.abs(a[0]*e[0]+a[1]*e[1]-e[2])<.02&&Math.abs(b[0]*e[0]+b[1]*e[1]-e[2])<.02&&Math.hypot(b[0]-a[0],b[1]-a[1])>.05){const f=(b[0]-a[0])*(-e[1])+(b[1]-a[1])*e[0]>0?[a,b]:[b,a];cs.push(...f.flatMap(v=>[Math.round((v[0]-ox)/K),Math.round((v[1]-oz)/K)]));}}}continue;}}
        for(let q=0;q<6;q++)o.push(A[k+q]);}
      if(hit)T[n]=new Int16Array(o);}
    if(rt.length){const o=new Int16Array(T.rt.length+rt.length);o.set(T.rt);o.set(rt,T.rt.length);T.rt=o;}
    {const A=T.cs,o=[];for(let k=0;k+3<A.length;k+=4){const x=ox+(A[k]+A[k+2])/2*K-cx,z=oz+(A[k+1]+A[k+3])/2*K-cz,q=Math.hypot(A[k+2]-A[k],A[k+3]-A[k+1])*K,u=x*ax+z*az,v=x*bx+z*bz;
        if(Math.abs(v)>W||Math.abs(u)-q/2>=L){for(let i=0;i<4;i++)o.push(A[k+i]);continue;}if(Math.abs(u)+q/2<=L)continue;   // 구간 끝에 걸친 연석은 바깥 토막만 남긴다
        const x0=ox+A[k]*K,z0=oz+A[k+1]*K,x1=ox+A[k+2]*K,z1=oz+A[k+3]*K,u0=(x0-cx)*ax+(z0-cz)*az,u1=(x1-cx)*ax+(z1-cz)*az,s=Math.abs(u0)>Math.abs(u1)?1:0,M=Math.sign(s?u0:u1)*L,t=(M-u0)/((u1-u0)||1e-6);if(!(t>0&&t<1))continue;const m=[Math.round((x0+(x1-x0)*t-ox)/K),Math.round((z0+(z1-z0)*t-oz)/K)];if(s)o.push(A[k],A[k+1],...m);else o.push(...m,A[k+2],A[k+3]);}
      T.cs=new Int16Array(o.concat(cs));}
    for(const n of ['tr','ft','lp'])T[n]=rupKeep(T[n],3,i=>{const x=ox+T[n][i]*K-cx,z=oz+T[n][i+1]*K-cz;return Math.abs(x*ax+z*az)>L+.6||Math.abs(x*bx+z*bz)>W;});}}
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
  wdTile(Cq,T,ox,oz,K,lod);aptlYards(T,ox,oz,K,lod);   // 아파트 둘레 화단 (src/aptlook.js)
  // 건물: 바닥 모양 그대로 세운 벽 (외벽 아틀라스) · 지붕 · 난간 · 1층 상가 (화단 뒤)
  const bi=T.bi,bv=T.bv,bt=T.bt,bs=T.bs,BI=14;
  for(let k=0;k+BI<=bi.length;k+=BI){
    const v0=bi[k],n=bi[k+1],t0=bi[k+2],tn=bi[k+3],h=bi[k+4]/10,roof=bi[k+6],lm=bi[k+10],kind=bi[k+11],fl=bi[k+12],hv=bi[k+13]/65535;
    _rTint.setRGB(bi[k+7]/255,bi[k+8]/255,bi[k+9]/255,THREE.SRGBColorSpace);
    let sty=bi[k+5];if(lm===2){sty=2;_rTint.setRGB(1,0.78,0.38,THREE.SRGBColorSpace);}else if(lm===1){sty=4;_rTint.setRGB(1,0.74,0.86,THREE.SRGBColorSpace);}   // 랜드마크: 금빛 · 분홍
    const X=i=>ox+bv[(v0+(i%n))*2]*K,Z=i=>oz+bv[(v0+(i%n))*2+1]*K;
    let cx=0,cz=0;for(let i=0;i<n;i++){cx+=X(i);cz+=Z(i);}cx/=n;cz/=n;if(hilIn(cx,cz))continue;const tlM=tlMark(),ap=kind===0&&lm!==2?aptlReal(n,X,Z,h,hv,lm):null,vi=aptlVi(kind,sty,lm,hv);   // 아파트 · 빌라 (src/aptlook.js)
    if(lod){const mb=LB('lod');_rCol.copy(LODC[sty]||LODC[2]).multiply(_rTint);let u=hv*7;
      for(let i=0;i<n;i++){const xa=X(i+1),za=Z(i+1),dx=X(i)-xa,dz=Z(i)-za,L=Math.hypot(dx,dz);if(L<0.05)continue;if(ap)aptlRealLod(mb,ap,i,xa,za,dx/L,dz/L,L,h);else mb.face(xa,0,za,dx/L,0,dz/L,0,1,0,L,h,vi?APL_VL[vi[1]%6]:_rCol,1,1,u+0.02,0);u+=L;}
      const rc_=ROOFC[roof]||ROOFC[6];for(let t=0;t+2<tn;t+=3){const a=bt[t0+t],b=bt[t0+t+1],c=bt[t0+t+2];realTri(mb,X(a),h,Z(a),X(b),h,Z(b),X(c),h,Z(c),rc_,0);}
      upReal(Cq,k/BI,n,X,Z,i=>bs[v0+i],h,kind,sty,hv,0,T,ox,oz,K);tlBld(tlM,cx,cz,h);continue;}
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
    tlBld(tlM,cx,cz,h);
  }
  if(lod)return;
  // 충돌 상자 (건물마다 바닥 모양을 덮는 몇 개)
  const cb=T.cb;for(let i=0;i+5<cb.length;i+=6){if(hilIn(ox+cb[i]*K,oz+cb[i+1]*K))continue;const b=addStatic(new Body({shape:'box',x:ox+cb[i]*K,z:oz+cb[i+1]*K,hw:cb[i+2]*K,hl:cb[i+3]*K,a:cb[i+4]/10000,h:cb[i+5]/10,kind:'bldg',static:true}));if(b)b.real=1;}
  sgnTileShops(Cq);sgxRealHair(Cq,T,ox,oz);   // 들어갈 수 있는 실제 가게 (src/signs.js)
  const lp=T.lp;for(let i=0;i+2<lp.length;i+=3)if(!hilInT(ox+lp[i]*K,oz+lp[i+1]*K)&&!rclIn(ox+lp[i]*K,oz+lp[i+1]*K,0))addLamp(ox+lp[i]*K,oz+lp[i+1]*K,lp[i+2]/1000);
  try{realCurbLamps(T,ox,oz,K,(Cq.X1-Cq.X0)/2,(Cq.Z1-Cq.Z0)/2);}catch(e){console.warn('curbLamp',e);}
  grmStreet(T,ox,oz,K);
  trReal(T,ox,oz,K);   // 가로수 · 숲 (src/tree.js)
  grnACs(T,ox,oz,K);
}
function schRaw(){return /*SCH_RAW{*/[{"n":"당곡초등학교","t":"e","c":[-32133,21069],"p":"8/6X/XD+Kv7e/X7+v/1x/8b9qv/9/UgACgCeAokAgQLVAecB5gHUAQUCFQE/AqIA4QDO/csAvP0DALL96/8F/p7/1/0=","b":[-31825,20846,2],"d":[-32351,20820,0.3918,0.9201,633,109,4],"g":[-31617,21352,0.9624,0.2716,64],"y":[-32135,21130,-26877,298,310,0],"f":["8/6X/XD+Kv7e/X7+v/1x/8b9qv/9/UgACgCeAokAgQLVAecB5gHUAf4BPQE=","EgL7AD8CogDhAM79ywC8/QMAsv3r/wX+nv/X/fP+l/0="],"w":"8gEWASz/E/8=","q":"/v89ACz/E/8=","o":["DAIdAUECtABBApkACwIvAA==","DAIdAfEBzgHgAecBqwEBAg=="],"i":"TSPhAUMBKDGU//7+KEHD/+j+KFWV/hcAKFU+/3EBKF2/AAn/KF1nAWMAKGlP/tf/KHn3/kf/KImv/nf/KJln/o//KIn//8/+KLln/gcAKMlv/xf/KMnf/l//KMkvALf+KAmv/k8ABhFM/nf/BhH2/i//BhHJ/9T+AADm/sr9AAC7/vr9AACQ/iv+AABc/lH+AAAk/nL+AADz/Zf+AADr/dj+AADc/Zn/AADv/df/AAAF/hQAAAAi/k0AAABN/n4AAAB3/q8AAACi/uAAAADN/hEBAAD4/kEBAAAj/3IBAABO/6MBAACk/wUCAADP/zYCAAD6/2YCAAAtAH4CAABsAG8CAACoAFgCAADjAD0CAAAeASECAABZAQYCAACUAesBAADNAcwBAADZAY0BAADLANv9AACNANH9AABMAM79AAASANT9AAD//xL+AADG/wr+AACN/+r9AABQ/9P9AAAU/739"},{"n":"당곡중학교","t":"m","c":[-29320,18943],"p":"G/0RAbz9lwF6/4wBlQD+AlkCcwL5AVz9af9m/SH/i/24/R3/ofw2AA==","b":[-29785,19103,2],"d":[-29292,18766,0.0175,0.9998,888,240,4],"g":[-28788,18627,0.9973,-0.0734,64],"y":[-29207,19058,15883,250,408,0],"f":["G/0RAbz9lwF6/4wBlQD+AlkCcwIWAub+","EQKh/vkBXP1p/2b9If+L/bj9Hf+h/DYAG/0RAQ=="],"w":"AgLF/pMBUP8dAFz/","q":"cQBzAB0AXP8=","o":["HALD/gkCtv0=","HALD/jEC0P8="],"i":"MCTtAZb+CzBtAIv/C0ChAIr/C1Bw/3P/C1hzAXMBC1BiAX7/C1iA/2gBC4TJ/pz/C6TJ/kQAC4TJ/uT/C7TJ/owAC8Tp/2z/C8TR/2z/C8TJ/hQACwS5/2z/AABF/RQBAAB3/T4BAACp/WcBAACk/nkBAACc/5EBAADD/8QBAADr//gBAAASACsCAAA6AF8CAABhAJMCAACJAMYCAAC7ANkCAAD5AMYCAAA3AbMCAAB1AaACAAC0AY0CAADyAXoCAAAwAmcCAAA8AjICAAA3AvEBAAAzArABAAAuAm8BAAApAi4BAAAkAu0AAAAfAq0AAAAbAmwAAAAWAisAAAARAur/AAAIAmn/AAADAij/AAD1AWX+AADwAST+AADrAeT9AADmAaP9AADRAXT9AACQAXX9AABPAXb9AAAOAXf9AAAKAHv9AADJ/3z9AACI/339AABL/5D9AABA/qr+AAAU/tr+AADp/Qr/AAC9/Tr/"},{"n":"은혜유치원","t":"k","c":[-29175,12534],"p":"JABb/yX/iP8s/8b/nP+8ACABLQA=","b":[],"d":[-29159,12549,0.3672,0.9302,227,185,2],"g":[-29354,12549,-0.9111,0.4122,30],"y":0,"f":["JABb/yX/iP8s/8T/","Lf/H/0b///8=","VP8eAJz/vAAgAS0AJABb/w=="],"w":"Xv8HAKP/QgAUABsA","q":"","o":["Rf8SAGH/JACf/60Atv+vAO7/mgA="],"i":"9WB1ABsA9XDl/2MA9ZC1/3sA9bC9ADMA9cAtAGMA9cAVAHsA9cB1AEsA9QBFAGMAAACG/1EAAADT/44AAACLAEsAAADgABgAAACuAO7/"},{"n":"신관중학교","t":"m","c":[-28669,32316],"p":"Y//s/HH9aQDd/aUAq/5yAr/+cALD/qYCv/5wApEATgIKA/L/","b":[-28419,32513,2],"d":[-28589,32020,-0.6213,0.7836,990,184,4],"g":[-28447,31842,0.6374,-0.7705,64],"y":[-28861,32295,24712,273,298,0],"f":["Y//s/HH9aQDd/aUAq/5yAr/+cALD/qYCv/5wApEATgJsAogA","hQJwAAoD8v/5ADz+","xAAQ/mP/7Pw="],"w":"0wA0/pT/Tv2F/079K/+3/Wf/L/5IAOL+","q":"QP/r/0gA4v4=","o":["5AAf/hQAc/0=","5AAf/rQBy/4="],"i":"PSbtAGD+Sz7n/9b+S06+/7b+S1LV/qr+S1Lw/cz/S1qRAAoAS1qr/ysBS4ahAHT/S6ZxAET/S4ZR/2z+S7bpAKT/S8aZ/5z+S8aB/4T+S8ahAFz/SwZZACz/Sx4e//v9Sx6GABn/Sx6qADb/Sx7OAFL/Sx7yAG//Sx4WAYv/Sx47Aaj/Sx5fAcT/Sx6DAeH/Sx6nAf7/AADb/lYCAAAc/1ECAABc/0wCAACd/0gCAADe/0MCAAAfAD4CAABgADkCAACaACUCAADJAPgBAAD4AMsBAAAnAZ4BAABWAXEBAACFAUQBAAC0ARcBAADjAeoAAAASAr0AAABBApAAAADOAgoAAADNAt//AACbArX/AABpAoz/AAA3AmL/AAAFAjn/AADTAQ//AAA8AZP+AAAKAWr+AAB6/x79AABU/zj9AAA0/3D9AAD1/uL9AADV/hv+AAC2/lT+AACW/oz+AAB3/sX+AABX/v7+AAA3/jf/AAAY/m//AAD4/aj/AADY/eH/AACZ/VMAAAC+/XgAAADz/ZsAAAAO/tcAAAAo/hIBAABD/k0BAABd/okB"},{"n":"당곡고등학교","t":"h","c":[-28025,18984],"p":"6gDs/cwAkf1W/xr9kf4a/Wb9Kv0K/p0C8AJPAqAClP8BAqr+","b":[-27681,18814,2],"d":[-28066,19122,-0.0737,-0.9973,711,240,5],"g":[-28207,18242,0.0817,-0.9967,64],"y":[-28221,18619,-14970,220,386,1],"f":["6gDs/cwAkf1s/yH9","KP8a/ZH+Gv1m/Sr9Cv6dAvACTwKgApT/AQKq/uoA7P0="],"w":"Sf8s/ab/WADW/30A","q":"PP+T/rX/ZwDW/30A","o":["S/8R/Zb+EP08/hX9","S/8R/Wf/Fv1NAF/9"],"i":"yycX/zn9MDgV/4n/MEjh/o3/MFhf/ov/MFg8AGf/MFA9/r/9MFAaAJz9MIy+/4r/MKxG/4r/MLyG/qL/MMzu/3L/MMwGAHL/MMweAHL/MAzW/3L/AADOAOb9AAC6AKn9AAB/AJL9AABBAH79AAADAGr9AADF/1f9AACH/0P9AADH/jL9AACG/jP9AABF/jb9AAAE/jr9AADD/T39AACC/UH9AACI/YD9AACQ/cD9AACY/QH+AACf/UL+AACn/YL+AACu/cP+AAC2/QP/AAC9/UT/AADN/cX/AADU/QYAAADc/UYAAADj/YcAAADr/ccAAADy/QgBAAD6/UgBAAAB/okBAAAJ/skBAAAR/goCAAAY/ksCAAAm/oQCAABn/oACAACo/nsCAADp/ncCAAAq/3MCAABq/28CAACr/2sCAADs/2cCAAAtAGMCAABuAF8CAACvAFsCAADwAFcCAAAwAVMCAABxAU8C"},{"n":"신성초등학교","t":"e","c":[-25961,41610],"p":"twLv/u394f3d/e39zf1N/r/9S/7N/U3+pf1K/5j9SP9Q/SIBWP0jAVH9UwG3AOoB0wBJAQ4CegELAqUBrgK8AbwCfwDIAn8ArwJ+AMMC+P4=","b":[-25660,41759,2],"d":[-25846,41391,-0.1607,0.987,501,240,4],"g":[-26047,41165,0.2148,-0.9767,64],"y":[-26201,41700,-17343,288,378,0],"f":["twLv/sv/S/4=","iP88/u394f3d/e39zf1N/r/9S/7N/U3+pf1K/5j9SP9Q/SIBWP0jAVH9UwG3AOoB0wBJAQ4CegELAqUBrgK8AbwCfwDIAn8ArwJ+AMMC+P63Au/+"],"w":"pv9V/vv9Mv7s/UH+3f2q/uz9uf69/0D/cQAy/w==","q":"EP9aAHEAMv8=","o":["rP87/qT+AP4=","rP87/rMAdP4="],"i":"lT88/1D/lU9v/1j/lVf4/VoBlVfH/6YBlV9Z/g7/lVcD/kcBlWvgAHn/lXvIAMH/lYuwAAkAlZuwAGH/lYuYAIEAlbuAACkBlcuAAPkAlcuYALEAlcvgANn/lQu4/hn/AACd/nQBAADd/oABAAAd/4sBAABd/5YBAACd/6EBAADd/6wBAAAdALcBAABdAMIBAACdAM4BAACtAJQBAAC5AFQBAADjADMBAAAjAT0BAABjAUcBAACkAVEBAAA/ApQBAACAAp0BAACZAncBAACcAjYBAACeAvUAAAChArQAAACXAncAAAChArX/AAClAnT/AACoAjP/AACYAgH/AABaAbv+AAAbAa3+AADbAJ/+AACcAJH+AACg/iH+AABh/hP+AAAh/gb+AADw/Q3+AADR/c3+AACn/Yf/AACd/cj/AACT/QgAAACJ/UgAAACA/YgA"},{"n":"승혜유치원","t":"k","c":[-25776,11456],"p":"nwCbAKMAQQA4ACj/KgAg/xwAJP9a/8v/af/6/2r/igA=","b":[],"d":[-25784,11441,0.0614,-0.9981,140,144,2],"g":[-25681,11344,0.9342,-0.3566,30],"y":0,"f":["nwCbAKMAQQBmAKD/","WQB//zgAKP8qACD/HAAk/1r/y/9p//r/af92AA==","af96AGr/igCfAJsA"],"w":"TwCW//n/5P8=","q":"","o":["aACN/1kAfP9DAET/NAAs/xkAMv+9/4H/","aACN/24AtP+jAEEAowCaAA=="],"i":"7iQ0AH//2He6/8j/2JdiABAA2McCAJj/2MdiAOD/2MeK/+D/2AcCAID/AAAPAE//AADd/3n/AACs/6T/AAB7/87/AABqAO//"},{"n":"상도초등학교","t":"e","c":[-25560,10233],"p":"cf2V/Tf//gEcAAYEpP81BMT/iQRFAFYEWABxBNoANgSMAYYD/AG0AwICCgPfAZEC/QGHAgoCKwLeAeIASQDd+0j+ePw4/of8Of6q/Fv+OP0=","b":[-25662,10096,2],"d":[-25727,10193,0.9507,-0.3101,630,240,4],"g":[-25451,11360,0.3685,0.9296,64],"y":[-25579,10334,-28262,48,183,0],"f":["cf2V/Tf//gEcAAYEpP81BMT/iQRFAFYETABfBA==","jQBZBNoANgSMAYYD/AG0AwICCgPfAZEC/QGHAgoCKwLeAeIASQDd+0j+ePw4/of8Of6q/Fv+OP1x/ZX9"],"w":"ZwBWBLL/VQKy/2YAZv/U/w==","q":"7f9lAGb/1P8=","o":["cQBvBN0APgRIAdUD"],"i":"9iCNADUEzjTh/6IAzkTR/3EAzlTZ/+MAzlwBAOf/zmhxANUAznj5/53/zogRALX/zpgpABUAzoj5/zUBzrgpAM3/zsgRAP3/zsgpAB0Bzsjh/x0BzggpAF0AAACc/b79AAC0/fr9AADM/Tf+AADk/XP+AAD8/a/+AAAV/uz+AAAt/ij/AABF/mT/AABd/qH/AAB2/t3/AACO/hkAAACm/lYAAAC+/pIAAADX/s4AAADv/gsBAAAH/0cBAAAf/4MBAAA3/8ABAABQ//wBAABq/zcCAACE/3MCAACf/64CAAC5/+oCAADT/yUDAADt/2EDAAAwABQEAAD2/y8EAADH/00EAADx/10EAAAtAEUEAADSAYkDAADpASMDAADeAeQCAADMAaUCAADlAXYCAADwATcCAADqAfYBAADiAbYBAADZAXUBAADQATUBAADIAfUAAAC3AbYAAACjAXgAAACPAToAAADzAEr+AADgAAz+"},{"n":"봉림중학교","t":"m","c":[-24749,32164],"p":"Ev8xBJwA9gTXAAkFEwEQBX8BAAVBA3oE5QCcAeUAcwEZAsj+ZwD8/eYA6/zD/2T8cv+H+0j/dPtc/0n7zP4G+4D/hPmh/h75Kf0k+4D+vPzE/nj9xv5t/pT/ngBp/gsB","b":[-24676,32313,1],"d":[-25125,31225,0.341,0.9401,87,240,4],"g":[-24520,32548,0.9945,0.1044,64],"y":[-24567,32986,6629,266,348,0],"f":["Ev8xBJwA9gTXAAkFEwEQBX8BAAVBA3oE6gCjAQ==","7gBfARkCyP5nAPz95gDr/MP/ZPxy/4f7SP90+1z/SfvM/gb7gP+E+Wn/evk=","9v5F+aH+Hvkp/ST7gP68/MT+eP3G/m3+lP+eAGn+CwES/zEE"],"w":"0wB/AS0AlAHx/xwBef+0/x//H/4B/wH+jf5h/A==","q":"tgA2A3n/tP8f/x/+Af8B/o3+Yfw=","o":["7gCBAfUAaAFXAY0A","7gCBAe8AmgGGAVEC"],"i":"sDHS/xICsEH7//IBsF0UAjYDsFVhAIkEsFVY/zUDsF0AAj0DsIE5/5YCsKFp/2YCsIGZ/zYCsLH5/9YBsMGZ/04CsMEJ/64CsMEh//YCsAEJ/94CAABB/y4EAAB8/0sEAAC2/2gEAADw/4UEAAAqAKIEAABkAL8EAACeANwEAADcAPEEAAAcAfYEAABdAe0EAACcAd4EAADaAcwEAAAYArkEAABXAqcEAACVApQEAADTAoIEAAARA28EAADyAkAEAADJAg4EAACfAtsDAAB2AqkDAABNAncDAAD6ARMDAAD/AP8AAAAaAcMAAAA1AYgAAABPAU0AAABqAREAAACFAdb/AACfAZv/AAC6AWD/AADVAST/AADwAen+AADUAcL+AACZAaf+AABeAYv+AAAjAW/+AADoAFT+AACtADj+AABzABz+AABSAPD9AABuALX9AACJAHr9AAClAD/9AADAAAT9AACZAOL8"},{"n":"구립장군봉어린이집","t":"k","c":[-23959,33530],"p":"LwAp/xP/fv+S/4EANQAXAXcAjwCkAEYA4gD9/w==","b":[],"d":[-23948,33695,-0.4957,0.8685,203,197,2],"g":[-23883,33762,0.9005,0.4348,30],"y":0,"f":["LwAp/xP/fv+S/4EANQAXAUQA9wA=","hQB4AKQARgDiAP3/LwAp/w=="],"w":"PADgAAUAsAA=","q":"","o":["VADsAEgABgE4ABYByv+wAA=="],"i":"rm6j/xkArn4DAAEArp7T/+n/rr4bAOn/rs6j/0kArs4bANH/rs7r/9H/rg4bABkAAAAKAE3/AADM/2D/AACN/3L/AABP/4X/AABF/67/AABi/+n/AACb/10AAACyAOr/AACIALj/AABeAIb/AAA0AFX/"},{"n":"삼성초등학교","t":"e","c":[-22486,45224],"p":"Lf+6/g3+9v54/pUB8QESAZABdv4=","b":[],"d":[-22307,45272,-0.9904,0.1379,361,240,4],"g":[-22697,44898,-0.1577,-0.9875,64],"y":[-22629,45249,1384,273,318,1],"f":["DP/B/g3+9v5P/pEA","Wv7WAHj+lQHxARIBkAF2/lD/tv4="],"w":"MP/L/qYAMgA=","q":"cf8ZAKYAMgA=","o":["LP+x/iP+6P4=","LP+x/pz/qP7B/6D+OQCS/g=="],"i":"WjxhAJf/WkxZAGT/WlylALUAWlxuAC7/WlR0/gMBWlQ+/nz/WmCVAO7+WnDFABYBWoDV/77+WpCVAE7/WoB9AL7+WrCtAB7/WsCtAM4AWsB9AH7/WsD1ABYBWgCtAOYAWhyMAJr/WhyTAMf/WhysAH0AWhyzAKsAAAAs/hz/AAA2/lz/AABA/p3/AABK/t3/AABV/h0AAAA0ARYBAAB0AQwBAAC0AQMBAADRAd8AAACQAR3/AACGAd3+AAB9AZz+AABHAZb+AAAGAZ3+AADGAKT+AACFAKz+AAAEALr+AACD/8j+"},{"n":"삼성초등학교 병설유치원","t":"k","c":[-22403,45897],"p":"O/4S/37+TwHEAe8AgQGx/g==","b":[],"d":[-22393,46057,0.1458,0.9893,673,240,2],"g":[-21986,45838,0.9933,-0.116,30],"y":0,"f":["O/4S/37+TwHEAe8AowHX/w==","nwG0/4EBsf47/hL/"],"w":"jwHI/3oBLQBcAWkATQF4AAsArQA=","q":"","o":["qgHE/4sBuf4=","qgHE/8gBywA="],"i":"TCR7Aav/X2BjANkAX3DT/9kAX5Cj/9kAX7ADAAkBX8AzAAkBX8DT/wkBX8ADABkAXwC7/wkBXxAH/9gAXxCP/8QAAABp/sb/AABw/gYAAAB4/kcAAAB//ogAAACH/sgAAACO/gkBAACo/jMBAADo/isBAAAp/yQBAABp/xwBAACq/xUBAACsAPcAAADtAO8AAAAtAegAAABuAeAAAACpAdQAAAChAZQAAACaAVMAAACDAZL/AAB7AVH/"},{"n":"은천초등학교","t":"e","c":[-20694,24692],"p":"0vzWAJr+rQDP/vMB6QKdAKcC6P8yA7f/0AKd/gL9//4=","b":[-20902,24937,2],"d":[-20838,24578,-0.9982,0.0606,283,240,4],"g":[-20304,24964,0.3097,0.9508,64],"y":[-21257,24736,16308,116,190,0],"f":["0vzWAJr+rQDP/vMBZQEbAQ==","pwEGAekCnQCnAuj/MgO3/9ACnf4C/f/+0vzWAA=="],"w":"gQH/AJUCoQCkAgz/lQLQ/oYCwf5r/+7+XP/9/mP/j/8=","q":"zf0sAGP/j/8=","o":["iQEZAYoCxgA=","iQEZAYkAbQE="],"i":"zSBOAf4AJzyi/h8AJ1A8/qf/J1BQ/bX/J2Sy/o3/J3SS/aX/J4SC/nX/J5TK/gUAJ4Rq/nX/J7QC/U0AJ8Sa/k0AJ8QK/qX/J8Ty/aX/JwQi/qX/KBxj/9T/KBxl/wIAAAAK/bkAAABL/bMAAACM/a0AAAAL/8YBAADE/4oBAAB9AE0BAAC7ADkBAAD5ACUBAAA3AREBAAC/AnAAAADwArX/AAALA4//AAD2AlL/AADgAhT/AADLAtf+AAAV//T+AADU/vj+AACT/vz+AABS/gH/AAAR/gX/AADQ/Qn/AACQ/Q3/AABP/RL/AAAW/R//AAAQ/V//AAAJ/aD/AAD8/CEAAADv/KMA"},{"n":"삼성중학교","t":"m","c":[-20671,45722],"p":"TQHOAlYCfv3M/wr9uP8Y/Z//HP3K/vT8q/3OAg==","b":[-20458,45787,2],"d":[-20776,46078,0.1492,-0.9888,776,119,4],"g":[-21223,46207,-0.9822,-0.1879,64],"y":[-20821,45516,29884,228,468,1],"f":["TQHOAlYCfv3M/wr9uP8Y/Z//HP3K/vT83v3EAQ==","0f0HAqv9zgJp/s4C","8wDOAk0BzgI="],"w":"6v3pAVb+IwGZ/1cB","q":"av8y/5n/VwE=","o":["z/3kAan9rQKp/ccCxv3IAg==","z/3kAQL+4AA="],"i":"hSvx/RsCnDcf/xYBnEfs/g4BnFNS/iwAnFuBADf+nFspAHUAnFO9/vv9nIfr/ywBnKfr/0QBnIez/vwAnLdr/vwAnMdb/xQBnMcbACwBnMdb/ywBnAcbAOQAnhd3AHQBAAA/AZkCAABMAVkCAABkAdkBAABxAZkBAAB9AVoBAACKARoBAACWAdoAAACiAZoAAACvAVoAAAC7ARoAAADIAdv/AADUAZv/AADgAVv/AADtARv/AAD5Adv+AAAGApz+AAASAlz+AAAeAhz+AAArAtz9AAA3Apz9AAAEAoj9AADEAX39AACEAXH9AABEAWb9AAAEAVr9AADEAE/9AACEAEP9AABEADj9AAAEACz9AADH/yv9AACH/zD9AABH/yT9AAAI/xj9AADZ/iX9AACQ/qT+AACD/uT+AAB3/iT/AABr/mT/AABf/qT/AABT/uT/AAA6/mMAAAAu/qMAAAAi/uMAAAAW/iMBAAAJ/mMBAADY/WIC"},{"n":"관악초등학교","t":"e","c":[-20431,31575],"p":"gv3a/an90P/r/Y0By/7ZAQECRwKSAn/+OwAo/g==","b":[-20052,31987,1,-20723,31841,2],"d":[-20837,31420,0.9921,0.1252,570,120,4],"g":[-21036,31444,-0.997,0.0769,64],"y":[-20239,31478,-1182,160,258,0],"f":["gv3a/aD9W/8=","pf2f/6n90P/G/ZYA","yP2gANv9IQE=","2/0lAev9jQHL/tkBAQJHAgICQgI=","OQLNAJICf/47ACj+gv3a/Q=="],"w":"tf18/w/+WP7+/8H+HADu/g0ASP/+/1f/d/5n/w==","q":"wACf/3f+Z/8=","o":["mv1+/6H92P+7/YoA","mv1+/4T9cf4="],"i":"MizJ/ar/szMyAI//s0M4AFv/s1tWAVIAs1t8ARX/s1MEACoAs1tDAUsAs2+aAMIAs38iAJr+s4/y/9L/s586AKoAs4/y/7r/s7/y/6oAs886AIL+s8/y/3oAs8/y/5IAsw/y/2IAAACf/RP+AACk/VT+AACp/ZX+AACu/db+AACz/Rb/AADD/dn/AAD8/VsBAAAf/oYBAABc/poBAACa/q8BAADY/sIBAAAY/8sBAABZ/9QBAACZ/9wBAADa/+UBAAAaAO0BAABaAPYBAACbAP8BAAAuAnkAAAA3AjkAAABBAvn/AABLArn/AABUAnj/AABeAjj/AADaAXz+AACaAXP+AAAZAWD+AADZAFf+AACYAE7+AAAYADz+AACU/hH+AABT/gr+AAAT/gP+AADS/fv9"},{"n":"삼성고등학교","t":"h","c":[-20266,43802],"p":"mQLN/+8Aa/1m/1H8of4A/LL99ft0/hEDsQHLAw==","b":[-20679,43122,2],"d":[-20266,44149,0.0233,-0.9997,630,240,5],"g":[-20716,44080,-0.9944,0.1061,64],"y":[-20338,43666,15474,250,363,0],"f":["mQLN/+8Aa/1m/1H8of4A/LL99fs6/vQA","Qv44AXT+EQOxAcsDmQLN/w=="],"w":"UP4UAQEATgE=","q":"uP94/wEATgE=","o":["Nf4XAVH+JAI=","Nf4XARj+CwA="],"i":"RSxP/uQA8TceAIsA8UdSAIwA8V+fAHj+8V/d/m7+8VeTAIEA8VfR/ncA8YMqAUUA8aOCAKUA8bOyAKUA8cPKAI0A8cPiAI0A8cMqAXUA8QP6AI0AAABuArn/AABJAoT/AAAkAk//AAD/ARn/AADZAeT+AAC0Aa/+AACPAXr+AABpAUT+AABEAQ/+AAAfAdr9AAD6AKX9AADRAHP9AACcAE39AABnACf9AAAyAAH9AAD9/9v8AADJ/7b8AACU/5D8AABf/2r8AAAk/1D8AADo/jf8AACs/h78AABs/hX8AAAr/hL8AADq/RD8AADR/TL8AAAP/nj+AAAW/rj+AAAd/vn+AAAj/jr/AAAq/nr/AAAx/rv/AAA4/vz/AAA//jwAAABG/n0AAABN/r0AAAB2/kECAAB9/oICAACE/sICAACQ/v8CAADP/g0DAAAO/xsDAABO/ykDAACN/zgDAADN/0YDAAAMAFQD"},{"n":"서울관광고등학교","t":"h","c":[-20175,23107],"p":"VAB1AvoBLgLYAbAA5QEsANcBz//+ARz+BgLG/OgBXPyxAEf8GQCT/NP/ZP15//j+GP9i/779bABH/foAx/xRAZX8EwLl/DwC6fyQAk4AVQI=","b":[-19953,22901,2],"d":[-20378,23552,-0.1424,-0.9898,359,212,5],"g":[-21017,23655,-0.4576,0.8891,64],"y":[-20558,23373,17137,160,168,0],"f":["VAB1ArUBOgI=","4gEyAvoBLgLYAbAA5QEsANcBz//+ARz+BgLG/OgBXPyxAEf8GQCT/BMApfw=","CQDC/NP/ZP15//j+GP9i/779bABH/foAx/xRAZX8EwKX/BQC","1Pw0AuX8PALp/JACTgBVAlQAdQI="],"w":"vvwUAjP/sAE=","q":"gf4KATP/sAE=","o":["svwsAtP8OwLn/EwC6vyIAvj8mAJw/ZAC","svwsAp78HwKd/AYCzPxZAeT8SAE="],"i":"XTiV/pcBXUhi/p4BXVDQ/lIAXVAB/nAAXYQ1//cAXaRl/4cBXbQ1/68AXcRN/1cBXcQd/2cAXcTl/bcBXQRN/z8BAADRAXMBAADLATIBAADFAfIAAADAAbEAAADGAXAAAADMATAAAADEAe//AADCAa//AADHAW7/AADNAS3/AADTAez+AADZAaz+AADeAWv+AADkASr+AADnAen9AADqAWf9AADsASb9AADtAeX8AADJAXL8AACIAW78AABIAWr8AAAHAWX8AADGAGH8AAD7/zj9AADM//X9AAC9/zT+AACv/3T+AACh/7P+AACT//P+AABu/yf/AABD/1f/AAAU/4P/AADg/qv/AACs/tP/AAB5/vr/AABF/iIAAAAS/kkAAADe/XEAAACy/aAAAACI/dIAAABe/QQBAAAr/SoBAAD1/E8BAADT/IIBAADD/MABAADi/WcC"},{"n":"신상도초등학교","t":"e","c":[-19661,9787],"p":"nP7Z/sf8XwGJ/eUB2v2LAVwAEQO+AegAoAIh/8YCNP+gAiH/AQNf/tcCJf7EARH+BgHb/YH/1fz0/vz9IP8w/g==","b":[-19566,9700,2],"d":[-19475,9498,-0.5818,0.8134,948,229,4],"g":[-19566,9126,0.5591,-0.8291,64],"y":[-19917,9957,-21917,298,333,0],"f":["nP7Z/sf8XwGJ/eUB2v2LAVwAEQO+AegANwL0/w==","eQJv/6ACIf/GAjT/oAIh/wEDX/7XAiX+xAER/gYB2/18AH79","QgBX/YH/1fz0/vz9IP8w/pz+2f4="],"w":"VQB5/Y//Rv0m/839sgDp/g==","q":"AP+qAMz+6v7M/tv+F/9y/ib/Y/6yAOn+","o":["ZABj/Yb/0Pw=","ZABj/fcAxv0RAdT9SwHl/Q=="],"i":"az6j/8b/a07N/+T/a1al/SwBa1b1/hwCa14L/zf/a15bACcAa2rnAK0Aa3r3/7UBa4q3AJUAa5onAG0Ba4qHAN0Aa7pXACUBa8qv/6X/a8oPAIUBa8o/AFUBawoPAO3/ax5PAV//AAAg/Q0BAAD6/EIBAAAH/W4BAAA8/ZMBAABy/bgBAACh/acBAADN/XcBAAAH/ooBAAA+/qwBAAB2/s0BAACt/u8BAACM/3YCAAB6ASUBAAD2AUEAAAATAgcAAACHAh7/AACkAuT+AADBAqr+AADeAnD+AADHAjz+AABFAjP+AADDASn+AABGAQb+AAD4/0L9AADD/x79AACN//r8AABw/zH9AAAq/xb+AAAn/07+"},{"n":"국사봉중학교","t":"m","c":[-19263,16985],"p":"df2k/lH9sAIP/q4CbACBAIYDIQAWBO3+sgIO/jACxP4=","b":[-18467,16698,2],"d":[-19460,16944,0.9996,0.0275,551,240,4],"g":[-19928,17017,-0.9994,-0.0345,64],"y":[-19078,16858,15336,176,340,0],"f":["df2k/mn9/v8=","Zv1CAFH9sAIP/q4CbACBAIYDIQAWBO3+sgIO/jACxP51/aT+"],"w":"ef0hAKH95v6w/df+Rf/m/lT/BP9I/9f/","q":"uQCB/0j/1/8=","o":["Xv0gAFX9LgE=","Xv0gAGf9Ev8="],"i":"6DN3/3X/6EN5/0H/6FeFAUIA6Ffg/zIA6F+MAeP+6Ffn/x8A6INh/04A6KN5/04A6IOR/04A6LOp/04A6MPB/zYA6MNh/87+6MPZ/04A6AMJADYAAAB9/WEAAAB7/aIAAAB5/eIAAAB2/SMBAAB0/WQBAABy/aUBAABw/eYBAAB7/ZcCAAC8/ZcCAAD9/ZcCAACP/hgCAAC//uwBAADu/sABAAAe/5QBAABO/2gBAAB+/zwBAACu/xABAADd/+QAAAANALgAAAA9AIwAAABxAGgAAACyAGAAAADyAFgAAAAzAVAAAAA1AjEAAAB1AioAAAC2AiIAAAD2AhoAAAA3AxIAAAB2AwkAAACSA87/AAAqAtz+AAAf/8f+AADe/sb+AACd/sT+AABc/sL+AACZ/b3+"},{"n":"영락의료과학고등학교","t":"h","c":[-19140,36473],"p":"qfu8AagD7QJWBDb+VwLr/VYC+P1K/Bz9","b":[-18332,36138,1],"d":[-19060,36136,-0.1918,0.9814,810,240,4],"g":[-19020,35885,0.1404,-0.9901,64],"y":[-19175,36595,13777,298,333,1],"f":["qfu8AagD7QJWBDb+VwLr/VYC+P2aALn9","VgCv/Ur8HP2p+7wB"],"w":"dQDG/fQBXf4DAmz+5QEC/9YBAv9NALv+","q":"3f96AE0Au/4=","o":["eQCr/W7/hf0=","eQCr/YUB0f0="],"i":"pCczAMH9gj/p/zb/gk+2/yz/gl/jAHP/gl9N/yT/gldsANABglfX/oEBgoNhAbz/gqNZAET/grOJAET/gsMRAET/gsOZ/yz/gsOhAFz/ggOB/yz/gh+N/5r+gh/n/6z+gh8UALX+AADi+6wBAAAi/LYBAABi/L8BAACj/MkBAADj/NMBAAAj/dwBAABk/eYBAACk/e8BAADk/fkBAAAl/gMCAABl/gwCAACl/hYCAADl/h8CAAAm/ykCAABm/zMCAACm/zwCAADn/0YCAAAnAE8CAABnAFkCAACnAGMCAADoAGwCAAAoAXYCAABoAX8CAACpAYkCAADpAZICAAApApwCAABpAqYCAACqAq8CAADqArkCAAAqA8ICAABrA8wCAACXA7sCAACgA3sCAACqAzoCAACzA/oBAAC8A7oBAADFA3kBAADPAzkBAADYA/kAAADhA7gAAADqA3gAAAD0AzgAAAD9A/f/AAAGBLf/AAAQBHf/AAAZBDb/"},{"n":"신림중학교","t":"m","c":[-19019,42923],"p":"iAOIABwAef25+5f+JP6GAO0APAM=","b":[-19570,42638,2],"d":[-18635,42830,-0.7003,0.7139,984,240,4],"g":[-19141,43402,-0.6972,0.7169,64],"y":[-18896,43122,7922,298,430,0],"f":["iAOIABwAef25+5f+JP6GAG3/xwE=","n//3Ae0APAOIA4gA"],"w":"k//SAXcBrf8=","q":"ewDHAHcBrf8=","o":["gP/lAUEAogI=","gP/lAb7+KQE="],"i":"CS64//ABBD6KARAABE6vATUABF4SAqcABF6WADD/BFZhAF0CBFbl/uYABIJ5AjkBBKIpAaH/BIJJAmkBBLJpAOH+BML5AIn/BMLhAHH/BMLRAWEABALJAFn/AABPA3YAAAAeA0oAAADuAh8AAAC9AvT/AACNAsj/AABdAp3/AAAsAnL/AAD8AUb/AADLARv/AACbAfD+AABqAcT+AAA6AZn+AAAXAJX9AADZ/6P9AACa/7P9AABb/8P9AAAc/9P9AADd/uP9AACe/vP9AABf/gP+AADl/GP+AACm/HP+AABn/IP+AAAo/JP+AADy+6X+AAAl/M7+AABX/Pf+AACK/B//AAC9/Ej/AADw/HH/AAAi/Zn/AABV/cL/AACI/er/AAC7/RMAAADt/TwAAAAg/mQAAABQ/pAAAAB//r0AAACt/uoAAADc/hgBAAAL/0UBAAA5/3IBAABo/6ABAAD0/ygCAAAiAFUCAABRAIIC"},{"n":"삼성학교","t":"e","c":[-17872,11045],"p":"3P5r/uP9WgBuAJUBIAFBANcCQwDiAp3/HQGQ/w==","b":[-17346,11023,2],"d":[-17923,10944,-0.4488,0.8936,638,159,4],"g":[-18263,10837,-0.8934,-0.4492,64],"y":[-17976,11145,26753,130,160,0],"f":["3P5r/oj+Ef8=","af5P/+P9WgBuAJUBIAFBANcCQwDiAp3/HQGQ/9z+a/4="],"w":"if44/8f/p/8=","q":"mP9kAMf/p/8=","o":["cf4s/2T+Uf/4/SYA","cf4s/3/+G//R/nv+5/57/g=="],"i":"0D77//b/0E4pAA4A0FJH/8z/0FLt/n4A0Gav//kA0HYz/6P/0IYb/+v/0Ja7/pMA0IYb/9P/0LYD/4v/0Mbz/9P/0MYjAOv/0MZTAAMA0AZTADMA0R6//ij/0R4xAOL/"},{"n":"구암초등학교","t":"e","c":[-17151,21870],"p":"wv32AFz+GwOXAfEBqQJnACcCSf+AAi7+pf4d/TX+Tf0C/qL/Gf6YAA==","b":[-16661,21877,2],"d":[-17273,21869,0.4496,0.8932,1033,240,4],"g":[-17543,22655,0.3385,0.941,64],"y":[-17175,22158,-11044,266,453,1],"f":["wv32AFf+CAM=","mf4FA5cB8QGCAp8A","hgKaAKkCZwAnAkn/gAIu/qX+Hf01/k39Av6i/xn+mADC/fYA"],"w":"cv4AA4z/CwA=","q":"6P8gAYz/CwA=","o":["e/4ZA3n/vgI=","e/4ZA1/+JANX/gcDQ/7kAhL+NgI="],"i":"4SCm/ukCMDH//oAAMEEu/2gAMFlp/5QCMFleAZcBMFFx/qgAMFFnAKv/MG32AJ7/MH06/q0AMI0iAXX/MI1SAdX/ML2CATUAMM0i/sUAMM06AaX/MM0K/m0BMA1qAQUAMBEB/tcAAAD2/VgBAAAI/pYBAAAZ/tUBAAAr/hMCAAA9/lICAABO/pECAAC7/t8CAAA2/7MCAACw/4cCAADt/3ECAAAqAFsCAABoAEUCAAClAC8CAADiABkCAAAfAQMCAABcAe0BAACSAc4BAAC4AZkBAADdAWMBAAACAi4BAAAnAvkAAACHAlcAAABsAhwAAABRAuH/AAA2Aqb/AAAbAmr/AAAWAi3/AAAqAu/+AAA9ArH+AABRAnP+AABYAjz+AAAaAiv+AADbARn+AACcAQj+AABeAff9AAAfAeb9AADgANT9AACiAMP9AABjALL9AAAkAKD9AADm/4/9AACn/379AADr/kr9AACt/jj9AABx/k79AABK/nf9"},{"n":"구암중학교","t":"m","c":[-16032,18171],"p":"WvzS/lf8lAC7/MIAHv3ZAFX+5wAY/+QAigAlAaUCxQG0A3X/3wHl/jH/sP4I/+7+","b":[-15570,18450,2],"d":[-15727,18183,-0.1638,0.9865,807,238,4],"g":[-15744,18508,-0.2856,0.9583,64],"y":[-16536,18163,15294,176,370,1],"f":["WvzS/lr83/4=","WvwD/1f8lAC7/MIAHv3ZAFX+5wAY/+QAigAlAf8ARwE=","QQFbAaUCxQG0A3X/3wHl/jH/sP4I/+7+WvzS/g=="],"w":"JQFAAYb/0QCk/1kAs/9KAC8BGQA=","q":"CP74/y8BGQA=","o":["HQFaASACqAE=","HQFaAY4AMAEYABsB"],"i":"5Ttp/+3/5Utn/yEA5V/1/kj/5V8q/TX/5Vfm/rsA5Vcb/agA5YOH/yj/5aNv/yj/5YNX/yj/5bM//yj/5cOH/7j/5cOH/+j/5cOH/zAA5QOH/0gAlR+6/+D/lR/n/+f/lR8UAO//lR9CAPb/lR9vAP7/lR9/ASsAlR+tATIAlR/aAToAlR8IAkEAlR81AkkAAABx/Er/AABx/Iv/AABw/Mz/AABw/A0AAABw/E4AAAB4/IkAAACz/KQAAADy/LYAAAAx/cIAAABy/cUAAACz/cgAAAD0/csAAAA1/s4AAAB2/s8AAAC3/s4AAAD4/s0AAAA5/9IAAABzAVEBAACxAWQBAADvAXYBAAAtAokBAABsApsBAACfApcBAAC7AlwBAADWAiABAADxAuUAAAAMA6oAAAAnA28AAABCAzQAAABdA/n/AAB4A77/AACRA4T/AABTA3D/AAAVA13/AADXAkr/AACYAjf/AABaAiT/AAAcAhH/AADeAf7+AACdAfj+AABdAfP+AAAcAe7+AADbAOn+AACaAOT+AABZAN/+AAAZANr+"},{"n":"소슬유치원","t":"k","c":[-15895,21449],"p":"ov+qACkBGgDzAGX/7/+i/yb/e//u/kwA","b":[-16044,21413,2],"d":[-15920,21459,-0.3224,-0.9466,175,175,2],"g":[-15920,21353,0.0459,-0.9989,30],"y":0,"f":["ov+qACkBGgDzAGX/+f+g/w==","1v+d/yb/e//u/kwAov+qAA=="],"w":"5/+y/+P//f8=","q":"","o":["6P+X/8H/mP8t/3z/Gf+F/wr/v/8=","6P+X//z/mv/lAGP/"],"i":"4icFALj/1sgmAK3/1sh+/20A1swOAN3/1gg+AK3/AABNAKX/"},{"n":"신봉초등학교","t":"e","c":[-15299,26453],"p":"z/8aAtYArQAjAv7+GwNJ/ccBsfyhAX792QA1/VgAEv45/7X+P/+p/4L+OgC6/W0ARP3iAhH/9gI=","b":[-15751,27018,2],"d":[-15193,26368,-0.6759,0.737,419,240,4],"g":[-15043,26570,0.7905,0.6124,64],"y":[-15393,26627,24505,213,280,1],"f":["z/8aAusAkQA=","FQFaACMC/v5SAqz+","9AKO/RsDSf3HAbH8oQF+/dkANf1YABL+Of+1/j//qf+C/joAuv1tAET94gIR//YCz/8aAg=="],"w":"8gBqAGIAtf8=","q":"ov+uAGIAtf8=","o":["BwF7AK0Bpv8=","BwF7AGkAVQE="],"i":"PVJl/5r/PVKH/qYAPVrf/8IBPVJx/6v/PWaE/zn/PXZs/2n/PYbk/2n/PZbc/ikAPYYk/8EBPbbE/nkBPcYsAJn/PcYUAIH/Pcbk/1H/PQY8/8n/AADO//MBAAAZAIkBAAA/AFUBAAD2Alv9AADFAj39AACKAiL9AADZAdX8AADNARX9AADBAVX9AACuAZH9AABxAYb9AAA0AXD9AAD3AFn9AADNAHr9AACsALL9AACLAOr9AABqACL+AAAyAEP+AAD6/2P+AADB/4P+AACJ/6P+AABS/8T+AABT/wX/AABW/4f/AAAT/+n/AACs/jgAAAB0/lYAAAA1/mYAAAD2/XcAAADK/ZkAAAC//dkAAACz/RkBAACn/VkBAACb/ZkBAACP/dkBAACD/RkCAAB3/VgCAABr/ZgCAABv/csCAAD0/twCAAAl/7oCAABQ/4kCAAB6/1gCAACl/yYC"},{"n":"구암고등학교","t":"h","c":[-14146,18684],"p":"/PvY/8oBlAEtA2cCPgSNAPP8rv0=","b":[],"d":[-14429,18669,-0.0153,0.9999,869,240,5],"g":[-14484,18850,-0.2861,0.9582,64],"y":[-13690,18881,-19581,160,468,0],"f":["/PvY/43+nAA=","z/6wAMoBlAEtA2cCPgSNAJ0BhP8=","DADm/vP8rv38+9j/"],"w":"s/6VAOX+/v8=","q":"yAHFAOX+/v8=","o":["q/6uAK7//AA=","q/6uAKj9YgA="],"i":"Qy/m/pIABDMDAAwABEMWANz/BFd7APUABFeVAtABBF8WA5UABFeMAOYABIvU/5YABKs0AKb/BLu8/5YABMvs/2YABMtMAHb/BMvs/8YABAsEAMYAAAA6/NH/AAD0/AkAAAAz/RwAAABx/S4AAACv/UEAAADu/VMAAAAs/mYAAABq/nkAAAAl/7AAAABj/8MAAACi/9YAAADg/+gAAAAeAPsAAABcAA0BAACbACABAADZADMBAAAXAUUBAABWAVgBAACUAWoBAAAKAp4BAABCAr8BAAB6AuABAACyAgICAADqAiMCAAAhA0QCAABjA9kBAACEA6EBAACkA2gBAADEAzABAADlA/cAAAAFBL8AAAAHBJEAAADLA3kAAACOA2IAAABSA0oAAAAVAzIAAADZAhoAAACcAgIAAABgAuv/AAAjAtP/AADnAbv/AACqAaP/AADH/+X+AACK/83+AABO/7X+AAAR/53+"},{"n":"청룡초등학교","t":"e","c":[-13495,36808],"p":"igEZ/WYBHf1QAVP81f+L/CP+BACP/SEBjP2EAiECdAIFArQBOgKsAQUCswFaASH9","b":[-13318,37316,2],"d":[-13469,36957,-0.0075,-1.0,815,127,4],"g":[-13030,36891,0.9895,-0.1446,64],"y":[-13390,36535,-31342,236,298,1],"f":["igEZ/WYBHf1QAVT8","1P+M/CP+BACP/SEBjP2EAiECdAIFArQBOgKsAQUCswHWAXUA","zAExAFoBIf2KARn9"],"w":"vwFWABoAiAA=","q":"aQDv/hoAiAA=","o":["2gFSALQBR/8=","2gFSAAICXQE="],"i":"XySoASkABThrAC8ABUifAC4ABVRy/zj+BVR1/6n/BVxdATT+BVxgAab/BWjM/0MABXiE/0MABYjUACsABZhU/xMABYgcASsABbi8AEMABchs/+P/Bchs/8v/Bchs/4P/BQj8/ysABRhw/4UABRhC/4UAAABJAe/8AABCAa/8AAA6AW78AAD6AHj8AAC6AIH8AAB6AIv8AAA5AJT8AAD5/578AADR/8n8AAC1/wP9AACY/z79AAB8/3j9AABf/7L9AABD/+39AAAm/yf+AAAK/2L+AADt/pz+AADR/tb+AAC0/hH/AACY/kv/AAB7/ob/AABe/sD/AABC/vr/AAAl/jQAAAAH/m4AAADp/agAAADL/eEAAACt/RsBAACm/VsBAACm/ZwBAACl/d0BAACl/R4CAACk/V8CAADY/WsCAAAZ/moCAACf/2UCAADg/2QCAAAhAGMCAABiAGICAACjAGECAADkAGACAAAlAWACAABmAV8CAACnAV4CAADoAV0CAAAAAjoC"},{"n":"문영여자고등학교","t":"h","c":[-13175,40076],"p":"1//2+v398/zT/af+kP2g/nT9rv8E/Ir/xvvvAWf75QFZ+2MCAvx1Aur7cwM//MwDYQAsBH4AGwOwAPoC3gDGAoQC9QLEArcA8ATuAAMFLgANBWb/BQUx/mcCff5EAnX+LAJP/q8BDvs=","b":[-12454,39915,2],"d":[-14004,40444,0.9947,0.1024,480,240,5],"g":[-12613,39653,0.8969,-0.4423,64],"y":[-13211,40516,-16747,213,298,1],"f":["1//2+v398/zT/af+kP2g/nT9rv8E/Ir/xvvvAWf75QFZ+2MCAvx1Aur7cwM//MwDYQAsBH4AGwOwAPoC3gDGAoQC9QLEArcA8ATuAAMFLgANBWb/BQUx/mcCff5FAnX+","KAI4/q8BDvvX//b6"],"w":"IgJh/tD8cQE=","q":"3P+4AdD8cQE=","o":["OgJV/jICO/4PAk79","OgJV/kgCav5fAnH+LQNd/g=="],"i":"KyUJAjf+vDOX/tYBvEOS/goCvFcN/4ICvFd9AKkCvF87/8cAvF+rAO0AvIu5/vYAvKuh/m4BvLuJ/l4CvMu5/sYAvMuh/j4BvMuJ/i4CvAuh/iYBvRPD/BkCvRPb/DQBvRPk/NgAAADM/yT7AACg/1T7AAB0/4T7AABH/7P7AAAb/+P7AAA+/tH8AAAU/gL9AADY/b7+AACk/cj+AACd/Qn/AACW/Un/AACQ/Yr/AAB9/cX/AAA6/Kf/AAAW/MX/AAAQ/AYAAAAJ/EYAAAAJ/CUDAAAD/GYDAAAt/JYDAABdAHADAABkADADAACCAPwCAACzANICAAAmAbYCAABmAb0CAACnAcQCAADnAcsCAAAoAtICAABpAtoCAAB1AqACAAB9Al8CAACEAh8CAACLAt4BAACSAp4BAACZAl0BAACgAhwBAACoAtwAAAC6AqEAAAD7AqQAAAA7A6oAAAB8A7EAAAC9A7cAAAD9A74AAAA+BMQAAAB/BMsA"},{"n":"상현초등학교","t":"e","c":[-12027,15788],"p":"7f/1/X7+Vf9d/oL/TP6s/0j+3P9f/g4A//+/ASoA4QFcAOUBwAGdAMIBdQBIAfT/HQFz/7MAD/+bAKT+","b":[],"d":[-11977,15646,-0.7133,-0.7008,240,240,4],"g":[-12276,15486,-0.6924,-0.7215,64],"y":[-12047,15469,-23651,108,123,0],"f":["7f/1/R//uv4=","7v7q/n7+Vf9d/oL/TP6s/0j+3P9f/g4A//+/ASoA4QFcAOUBwAGdAMIBdQBIAfT/HQFz/7MAD/+bAKT+7f/1/Q=="],"w":"E//f/ikAaf8=","q":"7P/B/ikAaf8=","o":["AP/M/on+R/9l/nb/WP6R/w==","AP/M/sP/Ef4="],"i":"8yk4/8H++jk1AAz/+klaAOj++lVi/93++l0KADj++mnoAAUA+nlwABX/+ong/43/+pnI/3X/+omIADUA+rlYAGUA+slAAC3/+smIAOX++slYAC3/+glwAJ3+AADt/gz/AACP/mb/AABs/pz/AABi/tv/AABjATMAAAA3AQQAAAAgAcf/AACVAPb+AABcAIb+AAAuAFj+"},{"n":"봉현초등학교","t":"e","c":[-9815,20208],"p":"ifwtAHH8RAB0/HoAxPzTAer8BQIV/fsBhP3FATX/XQFTAcMAxgIQAP0CF//3Ahb+6QBN/jMAWf7L/7D+A//x/8X+FAA=","b":[-9537,20275,2],"d":[-9877,20072,-0.9911,0.1328,239,240,4],"g":[-10074,20570,0.2354,0.9719,64],"y":[-10308,20416,-14379,146,348,0],"f":["ifwtAHH8RAB0/HoAxPzTAer8BQIV/fsBhP3FAdz+cgE=","H/9iAVMBwwDGAhAA/QIX//cCFv40Air+","egE+/ukATf4zAFn+y/+w/gP/8f/F/hQAifwtAA=="],"w":"+f5ZAbX/ef8=","q":"E/7QALX/ef8=","o":["AP9zAQMALAE=","AP9zAfv9sgE="],"i":"VzAC/lIAV0A1/ksAV1hR/YcBV1Ao/VMAV1hW/XIBV1DQ/i4AV2wB/b4BV3yh/xYBV4yh/J4AV5w5/nYBV4y5/yYAV7zR/yYAV8xx/4YAV8xZ//b/V8yx/l4BVwyZ/l4BAACL/F4AAACk/N0AAACz/B0BAADQ/JsBAABW/cEBAACS/aoBAADR/ZoBAAAQ/osBAADO/l0BAADJ/xoBAAAHAAgBAABGAPYAAACEAOQAAABAAa8AAAB7AZUAAAC2AXkAAADwAVwAAAArAkAAAABmAiQAAACgAggAAAC7AtP/AADJApP/AADXAlT/AADlAhT/AADjAtP+AADiApL+AADgAlH+AAC/AjT+AAC6AGj+AAB5AG3+AAA5AHP+AAAHAJ3+AADY/8n+AACT/zf/AABP/6b/AAAH/jQAAADG/TcAAACF/ToAAABE/TwAAAAD/T8AAADC/EIA"},{"n":"원당초등학교","t":"e","c":[-8992,31171],"p":"v/5fAeX+JwK7/3oCvQLsAKQAW/3x/Gr/Dv5eAIf+1QA=","b":[],"d":[-8743,31097,-0.8652,0.5014,788,240,4],"g":[-9294,31621,-0.9825,0.1864,64],"y":[-9031,31294,-26139,298,370,0],"f":["v/5fAcv+oAE=","2P7jAeX+JwK7/3oCvQLsAKQAW/3x/Gr/Dv5eAIf+1QC//l8B"],"w":"4/6+Ae0Avf8=","q":"2f97AO0Avf8=","o":["yf7DAdn+GwLr/i4Cd/9kAg==","yf7DAa/+UQGC/uMAcP7MAA=="],"i":"eiz9/uoBWD3nAB4AWE0BAUsAWFVc/k8AWFVD/9wBWF1wABn/WF1XAaYAWGlxAWMBWHmxAMMBWImp/9v+WJkpAXsBWInx/6v+WLn5AJMBWMn5APv/WMnJAJv/WMmZAFP/WAmxAIP/Vh1IAKj+Vh1fAND+Vh12APj+Vh27AG//Vh1dAYYAVh10Aa4AVh2LAdYAAADb/nQBAAAX/yACAABT/zgCAADM/1YCAAAFADgCAAA/ABsCAAB5AP0BAADsAMEBAAAmAaMBAADTAUoBAAANAiwBAABHAg4BAACAAvAAAACKAsQAAABpAowAAABIAlQAAAAnAhwAAAAGAuT/AADlAaz/AADEAXT/AACjATz/AACCAQT/AABhAcz+AABAAZT+AAAfAVz+AAD+ACT+AADdAOz9AAC8ALT9AACbAHz9AABjAJv9AAAqALr9AADx/9r9AAC4//r9AAB//xn+AABH/zn+AAAO/1n+AADV/nj+AACc/pj+AABj/rf+AAAr/tf+AADy/ff+AAC5/Rb/AACA/Tb/AABI/Vb/AAAm/Xf/AABX/aL/"},{"n":"숭실대학교","t":"u","c":[-7986,14195],"p":"Zvm/+T/5rfzc9rT8qvbC/Y70zf1+84j+L/ZnAjQLfwZVDHYGUg1KBSUMagREDLYD1AvjAqIIeAFkB2r/YAbJ/rEFGf6UBYD9kAWf/P4FN/xgBbT7wwOP+yMC2fqP/3f53/1M+Qf9XPn6+k35bPoi+cb5Pfk=","b":[-8102,13381,2],"d":[-8376,13308,-0.9976,-0.0699,883,240,6],"g":[-8000,12575,0.4728,-0.8812,90],"y":[-9908,14165,16859,298,438,1],"f":["Y/n6+T/5rfyZ97L8","2va//Kr2wv2O9M39fvOI/i/2ZwLN+OkC","XwxqBgcNowU=","Qg09BYQMsQQ=","PQx8BCUMagREDLYD7gsUAw==","3AvyAtQL4wKZC8kC","qwpgAlEKOAI=","mghrAawH4f8=","Vwdh/2AGyf5HBrD+","xwUu/rEFGf6sBf/9","kQXO/JAFn/z+BTf8cwXE+w==","0AOQ+8MDj/ukA4H7","EQNB+1MC7vo=","BALI+uMBtvo=","Nfor+f/5NPk=","rPlh+Yz5jPk="],"w":"6v+8+RD/U/qn/lP6mP5i+m3+iPw=","q":"fvji/376Qf1t/oj8","o":["9/+k+Yz/bvnz/l75","9/+k+eQAI/o="],"i":"vyas/675SzxH+q3/S0xN+uH/S1BN98/+S1iv+fUAS1iU9zMBS1Bi+ab+S6Qm+sL+S7Qm+nr+S8Qm+vL+S8T2+Xr+S8Te+Xr+SwQO+nr+AAB8+eX5AAB3+VP6AABx+cH6AABr+S/7AABl+Zz7AABf+Qr8AABZ+Xj8AAAs+cb8AAC++Mf8AABQ+Mj8AADi98n8AAB098v8AAAG98z8AACW9tv9AAAo9t39AAC69d/9AABM9eH9AADe9OP9AAB29Pr9AAAc9Dn+AADB83f+AADI88f+AAAG9CH/AABF9Hz/AACE9Nb/AADD9DAAAAAB9YsAAABA9eUAAAB/9T8BAAC+9ZoBAAD89fQBAAA79k4CAACm9mYCAAAS93sCAAB+95ACAAAF+g4DAABx+iMDAADd+jgDAABJ+00DAAC1+2IDAAAh/HcDAACN/IwDAAD5/KEDAABl/bYDAADR/csDAAA9/uAD"},{"n":"봉천초등학교","t":"e","c":[-7573,28931],"p":"D/8G/JP8PP28/bL/mAAzBeMA4gTjATMD2AJ5ASwDLQFEADT8","b":[-7293,28985,2],"d":[-7313,28589,-0.8603,0.5098,1449,123,4],"g":[-6879,29369,0.8749,0.4843,64],"y":[-7824,28782,-26067,250,468,0],"f":["D/8G/JP8PP28/bL/H/9eAg==","OP+OAkz/tQI=","ZP/kApgAMwXjAOIE4wEzA6YC1AE=","xwKYAdgCeQEJA00B","HQM7ASwDLQFEADT8D/8G/A=="],"w":"pwKtAfkAsP4=","q":"Bf9r//kAsP4=","o":["vgK6AdwChgEwAzYBJwMaAQkD5gA=","vgK6ATwCpwI="],"i":"tiKAAs8BXT3v/+D+XU3V/7P+XVWR/fb+XVW5/ukAXV1R/+z9XV15AOD/XWmr/0b+XXkjADb/XYmzAJ4AXZnD/47+XYl7//79XblrAM4AXcmr/3b+Xcl7/xb+XclL/879XQlrAMb/XR2R/1n8XR2o/4H8XR3A/6n8AAD4/iz8AAC+/kn8AACD/mX8AABJ/oL8AAAO/p78AADU/br8AACZ/df8AABf/fP8AAAl/RD9AADq/Cz9AAC1/Er9AADQ/IX9AADs/MD9AAAI/fv9AAAj/Tb+AAA//XD+AABb/av+AAB2/eb+AACS/SH/AACu/Vz/AADJ/Zb/AADn/dD/AAAF/goAAAAi/kQAAABA/n4AAABe/rcAAAB8/vEAAACa/isBAAC4/mQBAADW/p4BAAD0/tgBAAAS/xECAAAw/0sCAACK//gCAACo/zIDAADG/2sDAADk/6UDAAACAN8DAAAgABgEAAA+AFIEAABcAIwEAAB6AMYEAACYAP8EAADBAOMEAADmAK4EAAAHAXYE"},{"n":"봉원중학교","t":"m","c":[-7197,27760],"p":"4PtX/0X9/v+V/ZQA0f7DAGAAbgMGBOsAYgPm/44CnP+gAX/+a/+N/bT8pf0=","b":[-6770,27606,2],"d":[-6641,27997,-0.5026,-0.8645,627,240,4],"g":[-6273,28068,0.567,0.8237,64],"y":[-7525,27588,-19562,236,298,0],"f":["4PtX/0X9/v+V/ZQA0f7DAGAAbgN5AFwD","lwBIA38DRwE=","uAMgAQYE6wBoA+7/","KAPR//UCwP8=","qwKm/44CnP+gAX/+a/+N/bT8pf3g+1f/"],"w":"kgMlAaMDngCjA48AZwMmACUC4gA=","q":"uP5U/7UAQwElAuIA","o":["oQM7AQIE+QD9A+IAvgN8AA==","oQM7AcYC0AE="],"i":"iSG+A/EABTvh/8z/BUvN//3/BVex/fL/BVcH/30ABV9p/iv+BV/A/7b+BYuI/40ABasAAG3/BYswAPX+Bbug/40ABcvo/53/BcsYACX/BctY/6UABQu4/xUAVxmOATUBVxlmAUwBAAAc/Fj/AABX/HT/AACR/I//AADM/Kv/AAAH/cb/AABC/eL/AABr/REAAACJ/UsAAACr/X8AAADr/YkAAAAs/pIAAABs/psAAACs/qUAAADn/rkAAAAI//EAAAAp/ykBAABQACIDAACsABwDAADhAPcCAAAXAdICAABMAa4CAACCAYkCAAC3AWQCAADtAT8CAAAjAhoCAABYAvUBAACOAtABAADDAqwBAAD5AocBAAAuA2IBAABkAz0BAADRA8QAAAABA93/AABaAoP/AAAxAlH/AAAHAh//AADdAe3+AACzAbz+AABKAXX+AAAPAVv+AADTAEH+AACXACj+AABcAA7+AAAgAPT9AADk/9v9AACo/8H9"},{"n":"인헌초등학교","t":"e","c":[-5530,36380],"p":"WgLLAAQCAP+kATD+bgFJ/TkB+/yHAJH8qf98/Iz+n/wW/Tv9V/3rAD8AowObAMMDywBfA1oBmgOLAScDVAJuA/QCKgLaAyQC5AMBAjMEFwIwBCICRAQiAhIE0gHoA98BlwPLAQ==","b":[-5821,35805,2],"d":[-5673,36158,0.3914,0.9202,849,140,4],"g":[-6194,36631,-0.7077,0.7065,64],"y":[-5517,36487,19767,298,453,1],"f":["WgLLAAQCAP+kATD+bgFJ/TkB+/yHAJH8qf98/Iz+n/wW/Tv9Vv3dAA==","gf0SAT8AowObAMMDywBfA1oBmgOLAScDVAJuA/QCKgLaAyQC5AMBAjMEFwIwBCICRAQiAhIE0gHoA98BlwPLAVoCywA="],"w":"df3uAHb/Lv8=","q":"DQBrAHb/Lv8=","o":["Yv0BASX+uAE=","Yv0BAVD96wBC/f7/"],"i":"/y2j/QQBCTHN/yr/CUH9/xX/CVGVAOH+CVGR/r//CVmIARcBCVmE//UBCWX0/vkBCXVeAOz+CYVOAbz+CZVm/sT/CYXu/SQACbnWALz+CcUuAAT/CcWu/qz/CcUWAAT/CQXG/pT/AABAAsMAAAA0AoMAAAAoAkMAAAAcAgMAAAAQAsP/AAAEAoP/AAD4AUP/AADrAQT/AADQAcn+AAC1AY7+AACaAVP+AACFARX+AAB3Adb9AABoAZf9AABZAVf9AAA2ASH9AAAFAfj8AADNANf8AACVALX8AABYAKX8AAAXAJ/8AADX/5n8AACW/5f8AABW/578AAAV/6b8AADV/q78AACU/rb8AABY/s/8AAAc/uj8AADg/QH9AACk/Rr9AABo/TP9AAAv/U79AAAz/Y79AAA4/c/9AABF/ZL+AABK/dP+AABO/RP/AABT/VT/AABX/ZX/AABc/db/AABg/RcAAABl/VgAAABp/ZkAAADJ/TQBAAD4/WEB"},{"n":"구립흑석어린이집","t":"k","c":[-5369,10640],"p":"XP9v/2n/2gCk//MA6f/wAGkAZwDWAKT/5gBK/3v/Wf8=","b":[],"d":[-5377,10639,0.0257,0.9997,244,154,2],"g":[-5526,10675,-0.9994,0.0359,30],"y":0,"f":["XP9v/2L/EgA=","Y/81AGn/2gCk//MA6f/wAGkAZwDWAKT/5gBK/3v/Wf9c/2//"],"w":"df8jAPj/DAA=","q":"","o":["Wv8kAGD/1wCU//AAwv/5AA==","Wv8kAFP/b/9r/13/pf9W/w=="],"i":"FyyH/0EAEWDs/4IAEXA0ACIAEZA0AFIAEbCk/2oAEcC8/zoAEcC8/1IAEcBkACIAEQCk/1IAAAB9/1wAAAB//50AAACT/9IAAADS/9kAAAADALEAAAAvAIIAAABaAFEAAAB6ABkAAACZAOD/AAC5AKf/AADIAGn/"},{"n":"상현중학교","t":"m","c":[-4530,16881],"p":"Av8d/RD99P8P/ZoAMgCfAt0A1AJaAQgDJwI3AaYCuf8mAqb+egEB/jkB3f3LALb9EwCA/XD/ZP0m/0b9Fv83/Q7/IP0=","b":[-4073,17138,2],"d":[-4414,16576,-0.2835,0.959,779,115,4],"g":[-4307,16303,0.3277,-0.9448,64],"y":[-4504,16978,28542,298,363,0],"f":["Av8d/UX+MP4=","of0g/xD99P8P/ZoAMgCfAt0A1AJaAQgDmAF9Ag==","nAFyAicCNwGmArn/JgKm/noBAf45Ad39AAHJ/Q==","vwCz/RMAgP1w/2T9Jv9G/Rb/N/0O/yD9Av8d/Q=="],"w":"2QDP/Q8Cxv4PAtX+8QE+/+IBTf9wANz+","q":"GgBhAHAA3P4=","o":["4gC1/RkAeP3d/239","4gC1/TcB0v1uAe/9hgEA/skBP/4="],"i":"JienAM/9RT+nACP/RU/ZADL/RVMz/zL/RVOz/uIARVuBAeH/RVsCAZABRYf3/83+Raev/7X+RYdn/53+Rbc3/7X+Rcc3/xX/RcenAXX/Rcc3//3+RQePAb3/AADy/l79AADN/pT9AACp/sn9AACD/Xb/AABe/az/AAA5/eL/AAAn/R0AAAAn/V4AAAA2/ZcAAABt/boAAACk/d0AAADa/QABAAAR/iMBAABI/kcBAAB+/moBAAC1/o0BAADs/rABAAAi/9MBAABZ//cBAACP/xoCAADG/z0CAAD9/2ACAAAzAIMCAABwAJkCAACuAKwCAADsAMACAAAoAdkCAABXAdMCAAByAZcCAAAkAvUAAAA5ArcAAABNAnoAAABiAjwAAAB2Av7/AACLAsH/AAB0AoX/AABYAkr/AAA9AhD/AACgAUb+AABxARn+AACAALn9AABCAKf9AAADAJb9AADD/4v9AACD/4D9AABF/239"},{"n":"상도중학교","t":"m","c":[-4252,20881],"p":"GP6Q/Qr+wP9E/VAADP8lA2UBOwLHArsB1AFv/nYBMf5TASj9Z/4a/Q==","b":[],"d":[-4252,20275,0.0615,0.9981,724,117,4],"g":[-3778,20501,0.9416,-0.3366,64],"y":[-4256,20898,-30800,250,298,0],"f":["GP6Q/Qr+wP9E/VAADP8lA2UBOwLHArsB4wGl/g==","xwFn/nYBMf5hAZD9","VgAj/Wf+Gv0Y/pD9"],"w":"yQGK/gEAr/0=","q":"/P8RAAEAr/0=","o":["4gGB/tYBbP6KATz+fQEl/msBsf0=","4gGB/i0ChP8="],"i":"4CTJAb3+KDDC/9T+KECP/9f+KFTs/mj/KFQD/9kAKFz0AEj/KFwLAbkAKIhU/+L+KKi8AMr+KIh0AMr+KLgM/+L+KMhEAMr+KMjsAMr+KMjc/vr+KAgsAMr+KBCX/7r9KBDF/7f9KBDZAKb9KBAHAaP9AAAv/rb9AAAt/vf9AAAs/jj+AAAq/nn+AAAp/rr+AAAn/vv+AAAl/jz/AAAk/n3/AAAi/r7/AAD4/ev/AADD/REAAACO/TcAAABr/WEAAACN/ZgAAACw/c8AAADT/QYBAAD1/T0BAAAY/nQBAAA7/qsBAABd/uIBAACA/hkCAACi/lACAADF/ocCAADo/r4CAAAK//UCAAA+//gCAAB7/+ACAAC3/8kCAAD0/7ECAAAwAJkCAABtAIICAACpAGoCAADmAFICAAAjATsCAABfASMCAACcAQ0CAADZAfcBAAAXAuEBAABUAssBAACRArUBAACfAocBAACNAkkBAAB7AgoBAABpAswAAABXAo0AAABFAk8A"},{"n":"관악중학교","t":"m","c":[-4062,31817],"p":"6v9LBBEDwv7gA4z+ZwEI/NgAD/w6AEv80f/D/Ef8QQFk/SYC1P0NAw==","b":[-4069,32592,2],"d":[-3987,31674,-0.6186,0.7857,814,122,4],"g":[-4504,31491,-0.7854,-0.619,64],"y":[-4285,31946,-6765,298,348,0],"f":["6v9LBBEDwv7gA4z+ZwEI/NgAD/w6AEv80f/D/Fv+n/4=","MP7V/kf8QQFk/SYC1P0NA+r/SwQ="],"w":"VP7F/kMAfP8=","q":"If+BAEMAfP8=","o":["Pv60/i7+2f6Z/Zb/","Pv60/lP+qv7n/u79"],"i":"TSo5/u3+R1qK/+oBR1qYAJoAR1Kq/WkAR1K4/hj/R45/AMj/R66P/wj/R47HAPj/R773ACgAR84v/8D+R86vAIgAR87HAHAARw53//D+TR45/7D+TR5d/83+TR7J/yL/AADw/xAEAAAQANcDAAAwAJ8DAADxAEwCAAASARQCAAAyAdsBAABSAaMBAAByAWoBAACSATIBAACyAfkAAADTAcEAAADzAYgAAAATAlAAAAAzAhcAAABTAt//AADUAv3+AAD0AsT+AAAoA6P+AABmA5P+AAClA4P+AACOA1v+AABgAyz+AAAzA/79AAAFA8/9AADYAqH9AACqAnP9AAB9AkT9AABPAhb9AAAhAuj8AAD0Abn8AADGAYv8AACZAV38AABrAS78AAAwASP8AADvACb8AACxADf8AAB0AE78AAA9AG38AAASAJ78AADn/8/8AAC//wL9AACX/zX9AABv/2j9AABG/5v9AAAe/879AAD2/gH+"},{"n":"행림초등학교","t":"e","c":[-1715,29131],"p":"QgLT/2T/d/3p/Xj/IgDbAg==","b":[-2039,28919,2],"d":[-1580,29037,-0.6474,0.7622,889,107,4],"g":[-1430,28845,0.6359,-0.7717,64],"y":[-1718,29237,8666,198,340,0],"f":["QgLT/zcB9/4=","AgHM/mT/d/3p/Xj/IgDbAkIC0/8="],"w":"EQHv/kj/9v3u/lD+fgCs/w==","q":"/f9qAH4ArP8=","o":["IgHb/gAB1v5HAD3+","IgHb/i4B/P7nAZX/"],"i":"PyY0ARH/NT6YAAIANU7AACQANV4kAVUANVYXAJIBNVbV/oAANV4SAV8ANWKZ/08BNXLx/qcANYJR/w//NZIBAWcBNYLx/of/NbLB/rf/NcIBAS8ANcIxAR8BNcJJAQcBNQLpABcANR6+AOj/NR5KAV8ANR5tAX0ANR6RAZsAAAAKAsT/AADYAZv/AACmAXL/AAB0AUj/AAB5AHr+AABHAFD+AAAVACf+AADi//79AACw/9T9AAB+/6v9AABT/7f9AAC4/oj+AACR/r3+AABr/vH+AABE/iX/AAAe/ln/AAAU/o7/AAA4/sX/AABb/vv/AACj/mgAAADG/p4AAADq/tQAAAAO/wsBAAAy/0EBAABV/3cBAAB5/64BAACd/+QBAADA/xoCAADk/1ECAAAIAIcCAAAsAKQCAABRAG4CAAB2ADkCAACcAAQCAADBAM8BAADmAJkBAADrASUAAAARAu//"},{"n":"동작고등학교","t":"h","c":[-936,30036],"p":"8/+RAhMBMQSkAmoCNgHbAAMDIf6CAiv++AEh/osB/P08/078G/1X/8X9UAFy/ykC","b":[-1272,30151,2],"d":[-846,29974,-0.5032,0.8642,816,240,5],"g":[-638,31083,0.7505,0.6608,64],"y":[-698,30571,7399,243,340,0],"f":["8/+RAgkBIgQ=","QQH9A6QCagI2AdsAAwMh/oICK/74ASH+iwH8/Tz/Tvwb/Vf/xf1QAXL/KQLz/5EC"],"w":"HAELBFQAzf8=","q":"7gAXAlQAzf8=","o":["MQEdBJQBrQM=","MQEdBB0BNQQLASIE2ADYAw=="],"i":"KSI+Ad8D4jH5/wsB4kEgAOgA4l0aAdEA4lXBAF4D4lWl/yYC4l0kAhEC4oHDAFYA4qHbAG4A4rG7/0YB4sFLAM4A4sHzAJ4A4sELAbYA4gFLALYAqB4v/yj/qB5//1b/qB6m/23/qB72/5v/qB4eALP/qB6VAPj/qB7lACYAqB4MAT0AqB40AVUAAAA5AMwCAABeAAEDAACDADcDAACoAGwDAADNAKIDAADyANcDAABtAaYDAACYAXUDAADDAUUDAADuARQDAAAZAuMCAABIAZUAAABsAV4AAACPASgAAAAfAk//AABCAhn/AABmAuP+AACKAqz+AACuAnb+AADSAkD+AACXAkL+AABWAkD+AAAVAjv+AADWAS7+AACYARr+AABgAfr9AAArAdT9AAD3AK79AADCAIf9AACOAGH9AABZADv9AAAlABX9AADw/+78AAC7/8j8AACH/6L8AABS/3z8AAAo/5P8AAAD/8n8AADe/v78AAC4/jP9AACT/mj9AABu/p79AABI/tP9AAAj/gj+AAD+/T3+AADY/XP+"},{"n":"신남성초등학교","t":"e","c":[-927,22885],"p":"p/+E/ej+ov2l/uz9dP0o/tD9i//j/bH//P0SAPD9XQD7/SACvv4KAp3/tgFhAMYB8AKUAm8BMv5mALT9","b":[],"d":[-1263,22990,1.0,0.0053,735,240,4],"g":[-1447,22929,-0.9889,-0.1484,64],"y":[-841,22931,1379,298,340,0],"f":["p/+E/ej+ov2l/uz9dP0o/tD9i//j/bH/+v0KAA==","8/1PAPD9XQD7/SACvv4KAmr/yQE=","cP/HAZ3/tgFhAMYB8AKUAm8BMv5mALT9p/+E/Q=="],"w":"Cv4vAAH+dgE9/t8Bpv7fAbX+0AG9/mkA","q":"VgAuAL3+aQA=","o":["7/0rAOf9ZgDs/TsB","7/0rAPL9EQDc/br/xf2F/679Lv8="],"i":"nysV/gAAWjQg/4wAWkQn/8AAWlykAdQAWlxqATL/WlRC/ykBWlQI/4f/WmD0/tz/WnAM/yQAWoAk/xQBWpA8/1wBWoBU/+z+WrAM/+z+WsAk/+QAWsD0/hz/WsAk//wAWgD0/jT//RPC/vP//RPD/sX/AACJ/6H9AABI/6v9AAAI/7X9AADW/tr9AACn/gT+AAC9/eL+AADN/SH/AADe/WD/AAD0/Z3/AAAG/tv/AAAR/uABAAAu/gICAABu/vsBAADs/t8BAAAp/8gBAABm/7EBAADk/6QBAAAlAKkBAABmAK8BAACkAMIBAADiANYBAAAgAekBAABeAf0BAACcARACAADaASQCAAAYAjcCAABWAksCAACUAl4CAADHAmcCAACyAikCAACdAuwBAACHAq4BAAByAnEBAABdAjMBAABIAvYAAAAzArgAAAAeAnsAAAAJAj0AAAD0AQAAAADfAcL/AADKAYX/AAC1AUf/AACgAQr/AACLAcz+AAB2AY/+AABhAVL+"},{"n":"총신대학교","t":"u","c":[987,22324],"p":"egbGADgE4v1SAF/9VP3R+mL8uPqG+mb8Z/pT/ZT6V/6j/AUEtv22BUz+HwU8/mQENv9FAmn/TQEFABcBzgPSBOsEnAPjBhoC","b":[2066,22235,2],"d":[433,21374,0.9894,0.145,209,240,6],"g":[-374,21974,-0.9402,0.3407,90],"y":[1265,22105,-14176,298,378,1],"f":["egbGADgE4v1SAF/9VP3R+mL8uPqG+mb8Z/pT/Yb6CP4=","df1QBYf9bAU=","wv2pBUz+HwU8/mQENv9FAmn/TQEFABcBzgPSBOsEnAPjBhoCegbGAA=="],"w":"wPqc/qT+fv3R/kL90f4V/cL+9/xK/n/84/1M/A==","q":"FgEl/0r+f/zj/Uz8","o":["p/qm/gL7pP8=","p/qm/ov6U/5s+qH9"],"i":"4yzc+tz+ZDDlAOn9ZEAZAeH9ZFhdAHkAZFgtAjEAZFDPAdH9ZFhiAGQAZKxf/zD+ZLx3/8D+ZMx3/5D+ZMy//xj+ZMyn/xj+ZAyP/xj+AABRBroAAAAOBmMAAADKBQwAAACGBbb/AABDBV//AAD/BAj/AAC7BLH+AAB4BFv+AAA0BAT+AADNA+z9AABfA979AADyAs/9AACFAsH9AAAYArP9AACrAaT9AAA+AZb9AADRAIf9AABkAHn9AAAKAED9AAC2//n8AABi/7H8AAAP/2r8AAC7/iL8AABn/tv7AAAU/pT7AADA/Uz7AABs/QX7AAAJ/eH6AACc/Nb6AAA+/Pn6AADs+0P7AACa+437AABJ+9f7AAD3+iD8AACm+mr8AACQ+tT8AACC+kH9AACP+q39AACi+hr+AAAJ+1L/AAAu+7r/AABU+yEAAAB5+4kAAACf+/AAAADE+1cBAADq+78B"},{"n":"사당중학교","t":"m","c":[2349,24077],"p":"RP1WAMP/qwI7AcYCmgGIAk8CPP8rAg//MQIK/04ABv2i//38RP3s/w==","b":[],"d":[2566,23704,-0.7407,0.6719,640,132,4],"g":[2825,24417,0.9777,0.2101,64],"y":[2204,24178,-23075,298,438,0],"f":["RP1WAMP/qwI7AcYCmgGIAtUBdgE=","4wEyAU8CPP8rAg//MQIK/04ABv2i//38RP3s/0T9VgA="],"w":"ygFQAdAAlP4=","q":"b/9lANAAlP4=","o":["5QFWAQgCkAAcAkYA","5QFWAaoBYgI="],"i":"diO7AYYBID53AKT/IE6dAMf/IFbX/ZMAIFZp/wACIF51/8r+IF4HATcAIIq0/93+IKoUAD3/IIpcAG3/ILrc/mX+IMrk/yX/IMrM/w3/IMq0//X+IAq8AOX/4B2hAGj+AABy/WAAAACh/YwAAADR/bgAAAAA/uUAAAAw/hEBAABf/j0BAACP/moBAAC+/pYBAADu/sMBAAAd/+8BAABN/xsCAAB8/0gCAACs/3QCAADg/5UCAAAhAJkCAABiAJ4CAACjAKMCAADkAKcCAAAkAawCAABdAZMCAACIAWcCAACWASgCAACjAegBAACxAakBAADaAeoAAADoAaoAAAD1AWsAAAADAisAAAARAuz/AAAeAqz/AAAsAm3/AAAoAjH/AABHACL9AAAJABv9AADI/xf9AACV/zT9AABs/2b9AABD/5n9AAAb/8v9AADy/v79AADJ/jH+AACg/mP+AAB3/pb+AABP/sj+AAAm/vv+AAD9/S7/","v":[2615,23660,-8341,320,66]},{"n":"인헌중학교","t":"m","c":[2655,40389],"p":"BwIfAj4Cm/+mAa/9sQDy/c79n/2c/VcAsv/HAg==","b":[2863,40808,2],"d":[2605,40013,-0.0853,0.9964,897,141,4],"g":[2943,39832,-0.2666,-0.9638,64],"y":[2577,40345,-16562,288,370,0],"f":["BwIfAj4Cm/+mAa/9QgHK/Q==","/wDd/bEA8v3O/Z/9nP1XALL/xwIHAh8C"],"w":"JQHl/Y4BK/6dATr+nQGy/hYBwf7N/5X+","q":"sv/U/83/lf4=","o":["HgHL/foA3v2kAPT9DgDk/Q==","HgHL/TQBzv2LAbb9oAG8/cQBL/4="],"i":"sChpAeT9yD9a/77+yE+O/8L+yFez/uoAyFd9ABEByF/m/pj+yFe8/tYAyItEAQf/yKtE/tf+yItEAU//yLss/t//yMu8/o/+yMtE/h//yMtE/qf+yAsE/4/+yB8n/nX+yB9V/nn+yB+D/n3+yB/f/oX+yB86/43+yB9o/5H+AADzAe4BAAD5Aa4BAAD+AW0BAAAEAiwBAAAJAusAAAAPAqoAAAAUAmoAAAAlAqf/AAAVAmn/AADcAa7+AADJAXD+AACiAfT9AACAAdL9AACEAAX+AABDAP79AAADAPf9AADC/+/9AACB/+j9AABB/+H9AAAA/9n9AADA/tL9AAB//sv9AAA+/sT9AAD+/bz9AADh/eD9AADd/SH+AADY/WL+AADT/aP+AADP/eT+AADK/ST/AADF/WX/AADB/ab/AAC8/ef/AAC3/SgAAADG/WIAAADw/ZQAAAAa/sUAAABE/vcAAABv/igBAACZ/lkBAADD/osBAADt/rwBAAAY/+4BAABC/x8CAABs/1ACAACW/4IC"},{"n":"인헌고등학교","t":"h","c":[3157,41686],"p":"Kv/5ASkA0QJeAlYCIwLx/vQARP20/TT+Bv1x/q39sgBU/jgB","b":[2664,41440,2],"d":[3153,41786,-0.3526,-0.9358,758,240,5],"g":[2941,42190,-0.6595,0.7517,64],"y":[3095,41436,-27813,250,298,0],"f":["Qv8OAikA0QJeAlYCIwLx/vQARP20/TT+Bv1x/q39sgBU/jgBDv/hAQ=="],"w":"NP/qAb/+cwGS/uwAof7dAPj/VwA=","q":"wv8G//j/VwA=","o":["Iv//Ae3/owI=","Iv//AWT+SwE="],"i":"Ky5j//0B6zgkAAwA60hVAPn/61SN/rX+61QP/w4A61x0AP3961z2AFf/64g2ACwA66h+ABQA67j2AOT/68he/3QA68iuAPz/68gu/3QA6wgW/ywA6xg+ADgAAACC/yUCAADl/3kCAAAXAKMCAABPALACAACPAKMCAAAOAYcCAABNAXkCAACNAWsCAADMAV0CAAAMAk8CAABEAjwCAAA3AnkBAAAqArcAAAAmAnYAAAAUAnP/AAAHAvL+AACWAVP+AABxAR7+AABLAen9AAAmAbT9AAAAAX/9AADQAGj9AACSAHr9AABTAIz9AADW/7D9AACY/8L9AABZ/9T9AAAb/+b9AADc/vj9AACe/gr+AABg/hz+AADj/T/+AACl/VP+AABn/Wj+AAAq/X7+AAAz/bj+AABF/ff+AABX/TX/AABp/XP/AAB8/bL/AACO/fD/AACg/S8AAACy/W0AAADH/akAAAD6/dIAAAAt/voA"},{"n":"남성중학교","t":"m","c":[5337,33770],"p":"nP7qAIj/uwFEAHQCpAI5AAX/ev35/R////3L/w==","b":[],"d":[5185,33918,0.6814,-0.7319,560,132,4],"g":[5056,34070,-0.6651,0.7467,64],"y":[5359,33707,-23204,228,468,0],"f":["nP7qAM3+FQE=","Af9DAYj/uwFEAHQCpAI5AAX/ev35/R////3L/5z+6gA="],"w":"8/4fAYX+fgDu/hUAcf+KAA==","q":"FgDB/3H/igA=","o":["4f4zAaj/6QE=","4f4zAZ3+9wBF/l0A"],"i":"Ji4Z/zwBFzZT/ysAF0Yt/wgAF1af/qr/F1ZIADUBF17k/07+F16MAdn/F4rR/gIAF6q5/ur/F4qh/tL/F7rhALIBF8qp/6oAF8qJ/qL/F8px/or/FwrB/8IAAABX/3ABAACI/5sBAAC3/8gBAADl//YBAAAUACMCAABCAFECAABxACgCAAChAPwBAAAvAXcBAABeAUoBAACOAR4BAAC9AfEAAADtAcUAAAAcApgAAABLAmwAAAB7Aj8AAABQAhcAAAAcAvD/AADpAcn/AAC1AaL/AACBAXr/AABNAVP/AAAaASz/AADmAAT/AACyAN3+AAB+ALb+AABKAI/+AAAXAGf+AACv/xn+AABH/8r9AAAU/6P9AADu/sv9AADL/gL+AACo/jj+AACF/m/+AABi/qb+AAA//t3+AAAc/hT/AAAT/lH/AAAV/pL/AAAe/tH/AAA9/goAAABd/kMA","v":[5222,34042,23920,280,66]},{"n":"사당초등학교","t":"e","c":[7029,38940],"p":"VANE/6QCgfwHAPr8Xfw1AZX9xAK8/voD+P/QAqsBBQG0AQ4BqwEFAQ==","b":[7421,39060,2],"d":[6499,39441,0.7739,-0.6333,255,240,4],"g":[6345,39564,-0.7873,0.6166,64],"y":[7088,38692,22565,280,298,1],"f":["VANE/6QCgfwHAPr8Xfw1AT/9VQI=","af2LApX9xAK8/voD+P/QAqsBBQG0AQ4BqwEFAVQDRP8="],"w":"Yv1lAq/8NwG+/BkBzP0pAOr9KQCe/oMA6f7dAPj97QE=","q":"OwAI/+n+3QD4/e0B","o":["Tf11Apj91AL//UED","Tf11Aqb8oQE="],"i":"sS2I/Y4CvzVE/9P/v0Uj/6v/v1ESALL9v1H0/pz+v1mCAXT/v1lkAF4Av2Xt/7kAv3W9/3EAv4Wl/0EAv5X9/oH/v4XN/jn/v7Wd/gn/v8UdAKEAv8XV/4kAv8Vd//n/vwU1AIkAAACNAvP/AAC6AsP/AADmApT/AAATA2X/AAA3AzP/AAAnA/T+AAAYA7X+AAAIA3b+AAD4Ajf+AADpAvj9AADZArn9AADJAnr9AAC6Ajv9AACqAvz8AACaArz8AAByAqP8AAAyAq78AADzAbr8AACzAcX8AABzAdH8AAAzAdz8AADzAOj8AACzAPT8AABzAP/8AAAzAAv9AAD+/yr9AADT/1v9AACp/4z9AAB+/739AABU/+79AAAp/x/+AAD//lD+AADU/oL+AACp/rP+AAB//uT+AABU/hX/AAAq/kb/AAD//Xf/AADV/aj/AACq/dn/AAB//QsAAABV/TwAAAAq/W0AAAAA/Z4AAADV/M8AAACr/AAB"},{"n":"삼일초등학교","t":"e","c":[7717,23307],"p":"yP0DANL9GAC0/zcCFwBBAkgC8f8EAKn9qv+F/aj/s/2G/yv+RP90/iP/gf4Z/6r+","b":[],"d":[7672,23388,-0.6981,0.716,649,240,4],"g":[7522,22913,-0.5177,-0.8556,64],"y":[7545,23497,-23435,123,386,0],"f":["yP0DANL9GAC0/zcCFwBBAkgC8f8EAKn9qv+F/aj/s/2G/yv+V/9f/g==","If+K/hn/qv7I/QMA"],"w":"R/+G/gn/iv8J/5n/yv9aAA==","q":"VP++AMr/WgA=","o":["Of9v/iL/ef4c/5b+DP+u/pD+L/8=","Of9v/nX/MP6B/xr+mv/E/aD/i/0="],"i":"Yyly/3D+CD50/0oACE5P/yYACFZM/nYACFai/8QBCF5cAAUBCFZg/m0ACGrQ/k3/CHpI/40BCIpg/x3/CJp4/70BCIpg/+3+CLpYAbUACMro/hUBCMrQ/v0ACMoA/y0BCAq4/uUACB75/44ACB4aAK4ACB46AM4ACB5bAO4ACB6dAC8BAAB5/rEAAACk/uEAAADQ/hIBAAD7/kMBAAAm/3MBAACn/wUCAADc/yMCAAB+AaMAAAAcAuf/AADuAbn/AADAAYv/AACSAVz/AABlAS7/AAA3AQD/AAAJAdL+AADbAKT+AACtAHb+AAB/AEj+AABSABr+AAAkAOz9AAD2/779AADB/7D9AACw/+/9AACe/y3+AAD5/uz+"},{"n":"남성초등학교","t":"e","c":[8563,27661],"p":"KgL1AR8ESAEdAoj+KwGO/db/Bf1B/DP/Gv6NAg==","b":[],"d":[8504,27527,0.5077,0.8616,1152,240,4],"g":[9105,27286,0.7673,-0.6413,64],"y":[8658,27762,-10383,236,468,1],"f":["KgL1AR8ESAEyAqX+","BgJw/isBjv3W/wX9Qfwz/xr+jQIqAvUB"],"w":"EAKV/sv/hf8=","q":"XwBlAMv/hf8=","o":["JQKD/mkBwf0=","JQKD/sQCXf8="],"i":"xiXkAXv+WzF4//H/W0Gl/9f/W1ni/8wBW1nWAaUAW1Hp/iUAW1ng/7YBW20zAjEAW31R/q0AW42x/j0BW51p/t0AW43JARX/W70RAo3/W80R/wUAW82Z/k0AW80hAc3+Ww2J/73/WxGDAYj+AABBAtQBAAB+Ar8BAAC7AqoBAAD5ApQBAAA2A38BAAB0A2oBAACxA1UBAADvA0ABAADXAxABAACxA9sAAACLA6cAAABlA3IAAAA+Az4AAAAYAwkAAADyAtX/AADLAqD/AAClAmz/AAB/Ajf/AABYAgP/AAAyAs7+AACyATz+AACEAQ3+AABXAd/9AAAqAbD9AADyAJH9AAC2AHn9AAB5AGH9AAA9AEj9AAABADD9AADG/yr9AACP/0z9AABX/279AAAg/5D9AADo/rH9AACx/tP9AAB5/vX9AABC/hf+AAAK/jn+AADT/Vv+AACb/Xz+AABk/Z7+AAAs/cD+AAD1/OL+AAC9/AT/AACG/CX/AABs/E//"},{"n":"동작초등학교","t":"e","c":[9460,16870],"p":"5/4a/sP+c/6d/TUAL/21Ae79OAKJ/tcBN/+IAdz/VwF4ADgBMwFBAcsBXgFAApUBOgJzAVYC/ABjAuYAaQKyAAoDuv/ZAP79/v/t/Q==","b":[9068,16770,2],"d":[9677,16722,-0.2114,0.9774,822,170,4],"g":[10059,17120,0.9294,0.3691,64],"y":[9642,16949,13578,183,423,0],"f":["5/4a/sP+c/6d/TUAL/21Ae79OAKJ/tcBN/+IAdz/VwF4ADgBMwFBAcsBXgFAApUBOgJzAU4CGwE=","ZALaAGkCsgAKA7r/hwJS/w==","fwJM/9kA/v3+/+395/4a/g=="],"w":"RgLzANYAef8=","q":"tgBPANYAef8=","o":["YAL9AGwC5QBvAscAeAKrANoCFAA=","YAL9AEQCcQFIAokBNgKJAeUBZwE="],"i":"dT9dAJL/dU+QAJ3/dV/gAcn/dV/f/1v/dVeN/9QAdV/TAdv/dWP3/uX/dXMvAAUBdYMn/23/dZOHAi0AdYP3/l0AdbPf/qUAdcM3AZ3/dcOXAbX/dcMPAs3/dQNHAG3/dR9rAGb/dR+YAHD/dR95AaD/AADt/kz+AADT/of+AACv/r3+AACM/vT+AACj/XgAAACR/bcAAAB//fUAAABt/TQBAABb/XIBAABP/a4BAACF/dMBAAC6/fgBAADw/RoCAAAn/vgBAABe/tUBAACX/rYBAADS/psBAAAO/4ABAABK/2kBAACJ/1cBAADH/0UBAAAGADYBAABGACoBAACGACEBAADHACQBAAAIAScBAAAEAl4BAACCAl8AAACmAigAAADJAvH/AADmArz/AACzApT/AAAaAhv/AADnAfL+AAC0Acr+AACBAaL+AABOAXn+AAAcAVH+AADpACj+AACuABP+AABuAA7+AAAtAAn+AADs/wj+AACs/xP+AABs/x3+AAAs/yf+"},{"n":"동작중학교","t":"m","c":[9754,15821],"p":"uAJkAtMC+wHWAYEBjgFAASsBCQHFAJMAzABeAJEBiv7mAer9GgJx/Sv/WvyL/X8Awf0tAtj+AAK2/xEC5wHOAw==","b":[9526,15250,2],"d":[9887,16356,-0.8244,-0.5661,241,240,4],"g":[9956,15925,0.9769,0.2135,64],"y":[9586,15873,11214,298,318,0],"f":["uAJkAtMC+wHWAYEBjgFAASsBCQHFAJMAxgCKAA==","1QBHAJEBiv7mAer9GgJx/Sv/WvyL/X8Awf0tAtj+AAK2/xEC5wHOA7gCZAI="],"w":"uQBkAI0AiAF7ABAC","q":"WP80AHsAEAI=","o":["0wBpADkBcv8=","0wBpAM8AggDWAJkAJQHzADsBBwFvASQB"],"i":"2zpjABgB20pMAEcB216PAHT/214s/8n+21aD/58B21Yg/vQA24L7/+IB26Kz/8oB24ITAOIB27LL/+IB28ITALIB28JzANoA28Kb/7IB2wJDAGoBAACpAj4CAACvAgQCAADPAMMAAAAEAZv/AAAdAV//AAA2ASP/AABPAef+AABpAav+AACDAXD+AACiATf+AADBAf39AADdAcP9AAD2AYf9AADFAWv9AACIAVT9AABLAT79AAAOASf9AADSABD9AAAbAMz8AAAy/4r8AAAa/8f8AAAD/wP9AADr/kD9AADT/nz9AAC7/rn9AACM/jL+AAB0/m7+AABc/qv+AABF/uf+AAAt/iT/AAAV/mD/AAD9/Z3/AADm/dn/AADO/RYAAAC2/VIAAACl/ZAAAACt/dAAAAC1/REBAAC9/VEBAADF/ZIBAADO/dIBAADX/RECAAAX/gcCAABX/v0BAACX/vIBAADX/ugB"},{"n":"남사초등학교","t":"e","c":[11049,29853],"p":"SwIbADcCGgBgAh7+UQIN/gL+1/3L/QAAwv3//6f9+AENAiMCKgIaAA==","b":[11466,29884,2],"d":[11056,29563,-0.0407,0.9992,1082,188,4],"g":[11055,29325,0.0486,-0.9988,64],"y":[11020,29978,-408,298,318,0],"f":["SwIbADcCGgBgAh7+UQIN/igA8v0=","4//v/QL+1/39/Qn+","6f3L/sv9AADC/f//p/34AQ0CIwIqAhoASwIbAA=="],"w":"BQAC/iECgf4wApD+MAL5/kEACP8GAOv+","q":"4/99AAYA6/4=","o":["BgDn/fn+2v0=","BgDn/RQB9P0="],"i":"4CfU/xH+5T+X/yX/5U/L/yf/5VsOAU4B5VsfAcT/5VOn/jUB5VO3/qv/5W8//w//5X+v/j//5Y+PACf/5Z/3/g//5Y8fAT//5b8HASf/5c9HACf/5c/vAD//5c/P/w//5Q9fACf/AADX/TEAAADU/XIAAADQ/bMAAADN/fQAAADK/TUBAADG/XYBAADD/bcBAADY/eIBAAAZ/uQBAABZ/ucBAACa/ukBAADb/uwBAAAc/+4BAABd//EBAACe//MBAADf//YBAAAgAPgBAABhAPsBAACiAP0BAADjAAACAAAkAQICAABlAQUCAACmAQcCAADnAQoCAAD5AdkBAAD9AZgBAAAAAlcBAAAEAhYBAAAIAtYAAAALApUAAAAPAlQAAAATAhMAAAAkAtj/AAApApf/AAAvAlb/AAA0AhX/AABEAlP+AAA0AiT+AADzASD+AACyAR3+AABxARr+AAAxARf+AADwABT+AACr/wT+AABq/wH+AAAp//79"},{"n":"경문고등학교","t":"h","c":[13621,18922],"p":"bf0iAK78OwCa/OsBdP3pAn79jgMq/lkD8f5zA0X/tQNA/+8DIwAhBPgAaARyAXQEywFCBGcCugOrArD7FAHI+xj/hvv5/qD7oP7z/G/9fv0=","b":[14181,18214,2],"d":[13321,18866,-0.0129,0.9999,299,240,5],"g":[13457,19935,-0.2153,0.9766,64],"y":[13408,19368,14472,298,370,1],"f":["bf0iAK78OwCa/OsBdP3pAn79jgMq/lkD8f5zA0X/tQNC/98D","ff/9AyMAIQT4AGgEcgF0BMsBQgRnAroDnAJ4/Q==","pAKK/KsCsPsUAcj7GP+G+/n+oPug/vP8b/1+/W39IgA="],"w":"YP/kA9T+1f8=","q":"K/++AdT+1f8=","o":["Wv/+AyYALARfAD8E","Wv/+Az7/9gNA/7wD+/6EA+D+egOk/nID"],"i":"cy+P/+oDrz9T/4EAr0+G/4cAr181AKkAr19t/nAAr1fp/wwDr1ch/tQCr4PS/X4Ar6Oq/mYAr7My/k4Ar8NK/mYAr8Mi/34Ar8OS/mYArwOy/5YA+B9Y/tj/+B+G/tj/+B8Q/9r/+B8+/9v/AAB1/TkAAAA0/UIAAAD0/EoAAADE/GIAAADB/KMAAAC+/OQAAAC7/CQBAAC4/GUBAAC1/KYBAAC1/OYBAADf/BcCAAAK/UkCAAA0/XoCAABf/asCAACJ/dwCAACP/R0DAACT/V4DAADD/WADAAAB/kwDAABA/kMDAACA/kwDAADB/lQDAAAA/2ADAAAz/4gDAAC0//ADAAD0//4DAAAzAA0EAABxACIEAACuADYEAADsAEsEAAAsAVUEAABtAVsEAAClATsEAADaARUEAAALAuoDAAA8AsADAABQAogDAABTAkcDAABVAgYDAABXAsUCAABZAoQCAABbAkMCAABdAgICAABfAsEBAABiAoABAABkAj8B"},{"n":"이수초등학교","t":"e","c":[16141,34539],"p":"n/3sAMD9SwErAekCsgEYA8IBEgP0Abv/BAKH/ez/ev3m/wL+uf38/Q==","b":[],"d":[16153,34233,-0.0427,0.9991,928,240,4],"g":[16266,33896,0.0254,-0.9997,64],"y":[16172,34608,-16185,298,333,0],"f":["n/3sAMD9SwErAekCsgEYA8IBEgP0Abv/BAKH/aAAfv0=","WwB8/ez/ev3m/wL+uf38/Z/97AA="],"w":"fQCP/b4BM/7rAW/+6wHn/t0A9v4LANv+","q":"HwBFAAsA2/4=","o":["fQB0/QYAcf3t/3X95//t/Q==","fQB0/YsBe/0="],"i":"7ydMAJ/94T9eADD/4U+SADL/4VdC/28B4VfeAIMB4V9f/wj/4V/8ABv/4WunASr/4XvH//r+4Yu//lr/4ZuX//r+4Yu//qL/4bu//hL/4cuHABL/4cufABL/4cs3//r+4QtXABL/5B+D/s/+5B+x/tH+5B/f/tP+5B8N/9T+5B87/9b+5B9p/9j+5B+X/9r+5B/F/9z+AADB/QQBAADb/T0BAAAW/lkBAABR/nUBAACM/pEBAADH/q0BAAAB/8gBAAA8/+QBAAB3/wACAACy/xwCAADs/zgCAAAnAFMCAABiAG8CAACdAIsCAADXAKcCAAASAcMCAABOAdwCAACLAfECAACtAd0CAACxAZwCAAC0AVsCAAC4ARoCAAC8AdkBAADAAZgBAADEAVcBAADHARcBAADLAdYAAADPAZUAAADTAVQAAADXARMAAADaAdL/AADdAZH/AADfAVD/AADhAQ//AADoAQv+AADqAcr9AADWAZ79AACVAZz9AABUAZv9AAATAZn9AADSAJf9AAAPAJP9AAABAMf9AAD9/wj+AADF/xr+AACE/xn+"},{"n":"서문여자고등학교","t":"h","c":[16621,22618],"p":"WAF8+yP/jvvK/gj8O/4h/Rz+Nf3s/Tf90P1d/Rv94/61/qME0/9iBe4CogBmA9//fgOs/xUDc/8lA0n/RwLP/jACef4YAm3+CQJU/g==","b":[16074,22565,2],"d":[17084,22568,-0.9609,0.277,534,240,5],"g":[17497,22574,0.8931,0.4498,64],"y":[16701,22713,-28638,288,468,0],"f":["WAF8+yP/jvvK/gj8O/4h/Rz+Nf3s/Tf90P1d/Rv94/61/qME0/9iBYYAUAQ=","yQDpA+4CogBbA/L/","egO0/34DrP8VA3P/JQNJ/0cCz/4wAnn+JAJz/g==","+QET/lgBfPs="],"w":"XAPM/8AC1gD9ARIB7gEDAd8BxwDDAdH/","q":"UABfAMMB0f8=","o":["dAPY/4EDvf94A6n/KQN+/yQDaP8sA0z/EgM+//QCI/8=","dAPY/+cCvgA="],"i":"tTyNAU4AtUycAYAAtVTi/pr/tVSB/8gBtVwfAff+tVy+ASUBtYhrAZz/tahrAbT/tbhrAYT/tchrAcz/tciDARQAtcg7ATz/tQg7AVT/txyiAXD/AAAkAJ77AADj/6D7AACi/6L7AABh/6T7AAAm/7L7AAAA/+f7AADb/hz8AAC9/lb8AACg/pD8AACC/sr8AABl/gT9AABC/jn9AAAG/k79AADd/Xr9AADC/bX9AACn/fD9AACL/Sr+AABw/WX+AABU/aD+AAA5/dv+AABD/Rn/AABU/Vj/AACa/VIAAACr/ZEAAAC9/c8AAADO/Q4BAADg/U0BAADx/YsBAAAD/soBAAAU/gkCAAAm/kcCAAA3/oYCAABJ/sQCAABa/gMDAABs/kIDAAB9/oADAACP/r8DAACg/v0DAACx/jwEAADD/nsEAADq/qkEAAAg/80EAABW//IEAACM/xYFAADD/zoFAADiAJcD"},{"n":"방배초등학교","t":"e","c":[18693,24528],"p":"hQBG/WD96/4I/zkCvQKyAQ==","b":[18350,24625,2],"d":[18989,24458,-0.8937,0.4487,975,240,4],"g":[19064,25009,0.1404,0.9901,64],"y":[18750,24591,4653,220,386,0],"f":["hQBG/WD96/4I/zkCUAHmAQ==","lQHcAb0CsgGFAEb9"],"w":"cAHPARwBwP8=","q":"OQA/ABwBwP8=","o":["dAHqAX8CxQE=","dAHqAWkAEQI="],"i":"XCCfAcUBLz26AHz/L03RAKv/L11yAa0AL12bAAL/L1XW/3wBL1X//tD/L2EIAa4BL3GwAU4BL4GoAMYBL5GI/wYBL4GoAN4BL7Gg/04BL8HwAJ7/L8HYAG7/L8HAAD7/LwHwAIb/AABgAHX9AAAmAJP9AADt/7H9AACz/8/9AAB5/+39AABA/wv+AAAG/yn+AADN/kf+AAAg/qH+AADm/cD+AACs/d7+AACG/QL/AADe/bD/AADH/oEBAADk/rsBAAAB//UBAAAo/xwCAABp/xMCAACp/woCAADp/wECAABqAO8BAAArAdMBAADsAbgBAACDAHf9"},{"n":"웹툰애니메이션고등학교","t":"h","c":[19555,44062],"p":"pQAM/mf/yv1G/lz+h/2W/u/8Bf8GADcC6wDCAhwCxAHRAbX+","b":[],"d":[19363,43839,0.6917,0.7222,429,240,5],"g":[19426,43501,0.1837,-0.983,64],"y":[19658,44141,7680,176,298,0],"f":["pQAM/qH/1v0=","Xf/P/Ub+XP6H/Zb+7/wF/wYANwLrAMICHALEAdEBtf6lAAz+"],"w":"fP/h/dQAdP6mAVX/TAGg/0n/K/8=","q":"ZwBPAEn/K/8=","o":["gf/G/WL/w/2K/i/+","gf/G/YcA/P0="],"i":"9TFj/43/9UE9/7H/9V1sAVMA9V1sAEn/9VViAFQB9VVh/0sA9YEX/9r/9aHv/wL/9bEv/5L/9cG//xr/9cEX/8L/9cH//tr/9QHX/xr/8hHl/pD/AAB/AB3+AAA/AA/+AABE//b9AAAK/xT+AADQ/jH+AACW/k7+AABc/mz+AAAf/oH+AADh/ZT+AACj/ab+AABs/cj+AAA3/e7+AAAh/Rf/AABO/Ub/AAB8/XX/AACp/aP/AADW/dL/AAAD/gEAAAAx/i8AAABe/l4AAACL/o0AAAC4/rsAAADl/uoAAAAT/xkBAABA/0cBAABt/3YBAACa/6UBAADH/9QBAAD1/wICAAAlAC0CAABcAE8CAACUAHECAADLAJMCAAAAAZICAAAyAWgCAABkAT4CAACWARUCAADIAesBAAD6AcIBAAD+AYUBAAD4AUQBAADyAQQBAADrAcMAAADlAYIAAADfAUIAAADZAQEA"},{"n":"서래초등학교","t":"e","c":[20447,14656],"p":"Wfxz/u78uv9f/c7/5v7aASX/wAGmAsIBnwKW/g==","b":[20759,14799,2],"d":[20410,14506,-0.0048,1.0,1187,240,4],"g":[19645,14550,-0.9096,0.4155,64],"y":[20407,14808,15664,258,258,1],"f":["Wfxz/s/8d/8=","7Py1/+78uv9f/c7/5v7aASX/wAGmAsIBowKGAA==","ogLr/58Clv5Z/HP+"],"w":"7vyO/9v/d/8=","q":"2P+YANv/d/8=","o":["1vya/+L8tv/6/ML/Uv3S/5z9LwA=","1vya/2X8pf4="],"i":"Fy3e/GH//T8nAKj//U9bAKj//V95AIz//Vd3AKQB/Vc3/6MB/Vc8/48B/WOx/sP//XPxAJP//YPJ/gsA/ZOx/lMA/YPxANv//bOx/gsA/cPJ/oMA/cPxAAsA/cPxADsA/QPJ/psAAACL/Kf+AACm/OL+AADB/B3/AAAs/a3/AABs/br/AACU/e3/AAC7/SEAAADi/VUAAAAI/okAAAAv/r0AAABW/vEAAAB9/iUBAACk/lkBAADL/o0BAAD0/roBAABy/6gBAACz/6kBAAD0/6kBAAA1AKkBAAC3AKkBAAD4AKkBAAA5AakBAAB6AaoBAAC7AaoBAAD8AaoBAAA9AqoBAAB+AqoBAACOAnkBAACNAjgBAACNAvcAAACMArYAAACJArL/AACJAnH/AACIAjD/AACIAu/+AACHAq7+AABHAqz+AAAGAqv+AADFAan+AACEAaj+AABDAaf+AAACAaX+AADBAKT+AACAAKL+AAA/AKH+AAD+/5/+"},{"n":"방현초등학교","t":"e","c":[21130,36652],"p":"Hf+h/GT/dP32/uj+pP2gAaoBPgMiAWH9QQBN/A==","b":[21160,36615,2],"d":[21213,37037,-0.9352,-0.354,412,240,4],"g":[21524,37469,-0.3728,0.9279,64],"y":[20930,36919,-19327,250,258,0],"f":["Hf+h/GT/dP32/uj+pP2gAWoBJAM=","pwEeAyIBYf1BAE38Hf+h/A=="],"w":"kQEgAxIATAIDAD0CRgB8AQ==","q":"OP8LAUYAfAE=","o":["hwE5A6sBRAOoAQ8D","hwE5A3UBLAMHAf4C4AD3AowA1QI="],"i":"FDszABoBFEtFAOkAFFdG/sYBFFdx/zcCFF///t//FF8pAFAAFGscAZ0AFHvk/2UCFItcABUBFJukAIUAFIt0AM0AFLvs/XUBFMtEAEUBFMuc/00CFMtEAFUAFAuMAJ0AAABF/838AABa/wv9AABv/0n9AAB4/4f9AABl/8X9AABT/wT+AABA/0L+AAAu/4D+AAAb/7/+AAAH//z+AADr/jf/AADO/nH/AACy/qz/AABA/pUAAAAk/tAAAAAH/goBAADr/UUBAADP/X8BAAAp/rwBAABl/tQBAACh/uwBAADe/gQCAAAa/x0CAABW/zUCAAALAH4CAABIAJYCAACEAK4CAACFAbICAAB/AXICAAB5ATECAABzAfABAABtAa8BAABoAW8BAABiAS4BAABcAe0AAABWAawAAABQAWwAAABKASsAAABEAer/AAA/Aan/AAA5AWn/AAAzASj/AAAtAef+AAAnAab+AAAhAWb+AAAbASX+"},{"n":"이수중학교","t":"m","c":[21261,31604],"p":"+wAd/bH8Nf/m/pQCQgNJASoCSP8CAlz/3QET/wMCAP8=","b":[],"d":[21147,31218,0.4387,0.8986,640,132,4],"g":[21314,30961,-0.4387,-0.8986,64],"y":[21444,31604,-11166,298,340,0],"f":["+wAd/VQAbv0=","FgCM/bH8Nf/m/pQCQgNJASoCSP8CAlz/3QET/wMCAP/7AB39"],"w":"PQCN/UsAIv48ADH+lP+K/g==","q":"twAAAJT/iv4=","o":["MQB1/Un/7P0=","MQB1/ekAH/37ACz9CgFG/Q=="],"i":"KClwAIf9KDErAOD+KEFZAMn+KFmAAHEBKFn8AbgAKFFy/0j/KFHuAI7+KI3x/o3/KK2x/xX/KI0h/+3/KL05/0X/KM3J/xX/KM2Z/y3/KM2B/y3/KA0J/3X/KBHh/uf+KBEz/77+KBF+AB3+AADWAEn9AACcAGb9AACk/dn+AABq/fX+AAAv/RL/AAD1/C7/AADj/Fb/AAAH/Yz/AAAr/cP/AABO/fn/AABy/S8AAACV/WYAAAC5/ZwAAADd/dMAAAAA/gkBAAAk/j8BAABH/nYBAABr/qwBAACO/uMBAACy/hkCAADW/k8CAAAA/3MCAAA+/2ACAAB9/04CAAC7/zwCAAD5/ykCAAA4ABcCAAB2AAQCAAC0APIBAADzAN8BAAAxAc0BAABvAboBAACuAagBAADsAZUBAAAqAoMBAABpAnEBAACnAl4BAADlAkwBAAAcAzYBAAD9Av0AAADdAsQAAAC+AosAAACfAlIAAACAAhkAAABhAt//AABCAqb/","v":[21003,31215,4542,320,66]},{"n":"동덕여자고등학교","t":"h","c":[22979,36985],"p":"1ft/AIf7RwIqApIE7ALFARgD0QHyAscBBwN8AUwCeADSAzj8FQQu+3ADKftnAlD7nAEQ/DQAivwn//f8M/5Q/Yr9df0=","b":[23283,36816,2],"d":[22984,37122,-0.4059,0.9139,650,240,5],"g":[23747,37389,0.9667,0.2561,64],"y":[22685,37452,11495,298,460,0],"f":["1ft/AIf7RwIqApIE7ALFARgD0QHyAscB9wK2AQ==","AANyAUwCeADSAzj8FQQu+3ADKftnAlD7nAEQ/DQAivwn//f8M/5Q/Yr9df3V+38A"],"w":"7wKQAQ4CrwEQAKEAAACVAA==","q":"2v7TAQAAlQA=","o":["CQOXAQ0DewGBArgA","CQOXAQEDtAEDA8sBIAPTAQYDzAHyAtQB0gJHAg=="],"i":"VyPSAroB7T5d/68A7U6M/8QA7V5cAC4B7V5T/kUA7VZg/2ED7VZX/XcC7YL3AKEB7aIfAPkA7bKXACkB7cLv//kA7cIHAPkA7cI3ABEB7QIX/5kA8B5r/1gA8B6V/2sA8B6//30AAADm+6UAAADc++UAAADR+yUBAADG+2UBAAC7+6UBAACw++UBAACG/IYCAADE/JsCAAAB/bECAAA//cYCAAB8/dsCAAC5/fACAAD3/QUDAAA0/hsDAABy/jADAACv/kUDAADt/loDAAAq/28DAABo/4UDAACl/5oDAADi/68DAAAgAMQDAABdANkDAACbAO8DAADYAAQEAAAWARkEAABTAS4EAACRAUMEAADOAVkEAAALAm4EAAAmAkIEAAA3AgMEAABIAsQDAABZAoYDAABqAkcDAAB7AggDAACMAskCAACdAosCAACuAkwCAAC/Ag0CAADSAlsBAACsAicBAACGAvIAAABgAr0AAAA6AokAAABCAksA"},{"n":"방일초등학교","t":"e","c":[28065,26665],"p":"JAHGAc4BdgGuA8AA3AFH//kA2v30/5L99PzZ/tb+gAI=","b":[28145,26970,2],"d":[28264,26513,-0.9021,0.4315,829,240,4],"g":[28073,26049,0.2084,-0.978,64],"y":[27880,26649,-11246,243,298,1],"f":["JAHGAc4BdgGuA8AA3AFH//kA2v0pAKH9","5v+Y/fT82f7W/oACJAHGAQ=="],"w":"BACq/TQAW/68AG7/","q":"R//w/7wAbv8=","o":["CgCP/e3/jP0L/+v9","CgCP/fEAzv0FAeL9"],"i":"dyfP/7/9Iz1YAEX/I01BABb/I1kN/yQBI1lbAIUAI1Ez/lz/I1GA/7z+I220ANL/I33MADIAI40kAOL+I50MAJr+I408AOL+I73kABoAI820ABoAI820AGIAI82EAHoAIw3E/5r+AAA3AaMBAABxAYcBAACsAWsBAADoAVIBAAAlAjsBAABiAiQBAACeAg0BAADbAvYAAAAYA98AAABVA8gAAABvA6sAAAA8A4IAAAAKA1oAAADXAjEAAACkAggAAAByAt//AAA/Arb/AAANAo3/AADaAWX/AACyATL/AACQAfv+AABuAcT+AABLAYz+AAApAVX+AAAHAR7+AADgAOz9AACiANv9AABjAMr9AACq/8z9AAC7/jH+AAB//kv+AABD/mT+AAAI/n3+AADM/Zf+AACQ/bD+AABU/cr+AAAY/eP+AAAx/Rv/AABP/VX/AABs/Y7/AACK/cj/AACo/QIAAADG/TwAAADk/XYAAAAB/q8AAAAf/ukA"},{"n":"방배중학교","t":"m","c":[28472,16457],"p":"GQLRAA0CWQAcAmX+1v0S/t39jAE+AvEBRwLdAA==","b":[28219,16283,2],"d":[28410,16683,0.0787,-0.9969,355,189,4],"g":[27955,15966,0.0754,-0.9972,64],"y":[28692,16334,14923,280,280,0],"f":["GQLRAA0CWQAcAmX+Hv4Y/g==","2f0T/tb9Ev7d/YwBPgLxAUcC3QAZAtEA"],"w":"+v0n/kP/cv5S/4H+rP+9/sP/1QA=","q":"3ACF/8P/1QA=","o":["/P0M/t39Cf7W/R/+1/3x/g==","/P0M/gn/IP4="],"i":"zTfEALMAzUeQAK8AzV+gAXH+zV9FAFb+zVdyAbUAzVcYAJkAzYOG/4IAzaOG/zoAzYPuAMoAzbMGAcoAzcOe/2oAzcOe/zoAzcMWALIAzQOe/4IAzRd1/8oAAAABAtIAAAD6AZEAAAD1AVAAAAD3AQ8AAAD5Ac//AADK/1D+AACK/0v+AABJ/0b+AAAI/0H+AADv/Zf+AADv/dj+AADw/Rn/AADw/Vr/AADx/Zv/AADx/dz/AADy/R0AAADy/V4AAADz/Z8AAADz/eAAAAD0/SEBAAD0/WIBAAAi/noBAABj/oABAACj/oYBAADk/osBAAAl/5EBAABm/5cBAACm/50BAADn/6MBAAAoAKkBAABpAK4BAACpALQBAADqALoBAAArAcABAABsAcYBAACsAcwBAADtAdEBAAAnAs8BAAApAo4BAAArAk0BAAAtAgwB"},{"n":"상문고등학교","t":"h","c":[33791,32174],"p":"owLGAXsA8vux/kn+Mv1D/2v/VAMtAsgBTwLMAa0CFALMAl8C","b":[34302,33587,2],"d":[34259,32962,-0.4931,-0.87,465,199,5],"g":[34140,32746,0.49,0.8717,64],"y":[33936,32154,4450,258,298,1],"f":["owLGAXsA8vux/kn+Mv1D/2v/VAM/AU0C","ewErAi0CyAFPAswBrQIUAswCXwKjAsYB"],"w":"VQEtAmEBMwLOAQkD","q":"kQDs/2EBMwLOAQkD","o":["YgFEAjEC0QFIAtQB","YgFEAncAyQI="],"i":"TiF2AQYCIjk9Af0AIklsAeYAIl3SASAAIl0zAdL+IlXu/wYBIlVP/7n/IoHCADIBIqFiAGIBIrHKAboAIsGSAEoBIsEyAHoBIsGaAdIAIgECADIBAACBArEBAABrAnQBAABUAjcBAAA+AvoAAAAnAr0AAAARAoAAAAD6AUMAAADkAQYAAADNAcn/AAC2AYz/AACgAU//AACJARL/AABzAdX+AABcAZj+AABGAVv+AAAvAR7+AAAZAeH9AAACAaT9AADsAGf9AADVACr9AAC/AO38AACoALD8AACRAHT8AAB7ADf8AABZAEf8AAAxAHv8AAAKAK78AADi/+L8AAC7/xX9AACT/0n9AABs/339AABE/7D9AAAd/+T9AAD1/hf+AADN/kv+AACc/nP+AABl/pf+AAAv/rv+AAD4/d7+AADC/QL/AACL/SX/AABV/Un/AABu/YD/AACO/bn/AACt/fL/AADM/SsA"},{"n":"서울고등학교","t":"h","c":[35099,27977],"p":"e/rvBKj6cQVjB38CuQam/9cHQP15BMH7+gOS+/gDifvxA5f7LwMv+00BWfpxAFv8UAB6/MX/cvx8/2b8Zf5u/In8k/yG/H38hvyW/GP6nfwN+a/8vvgT/w==","b":[35065,27326,2],"d":[34658,28538,0.2202,0.9755,1016,206,5],"g":[34524,27076,-0.0781,-0.9969,64],"y":[34658,28858,17763,258,468,1],"f":["e/rvBKj6cQVjB38CuQam/9cHQP15BMH7+gOS+/gDifvxA5f7LwMv+00BWfpxAFv8YwBo/A==","KwB3/MX/cvx8/2b8Zf5u/OT9ePw=","n/1+/In8k/yG/H38hvyW/GP6nfwN+a/8vvgT/3v67wQ="],"w":"w/2N/IH+Ev3b/i/+6v4+/p7/tv7a/7b+6f/F/lIAWgCOALMB+f46Akr+PgI=","q":"R/5xA0r+PgI=","o":["wf1y/LP8h/w=","wf1y/Fb+ZvzO/mL8"],"i":"MyiT/ZX8hjAX/oYChkDk/ZAChlD1/KYChlhi/bIEhlhn/Z0EhoT2/1EChqQOALEChrjm/WkChsSG/YEChsRu/YEChsQO/ZkChgSe/YECkRB1/KwCkRCi/KICkRDP/JgCkRD7/I4CkRAo/YQCkRCv/WUCkRAJ/lECkRDp/h4CkRAW/xQCAACc+gQFAACx+kEFAADj+ksFAAAi+zwFAABh+y0FAACh+x8FAADg+xAFAAAf/AEFAABf/PMEAACe/OQEAADd/NUEAAAd/ccEAACb/aoEAADb/ZsEAAAa/owEAABUAAgEAACTAPoDAADTAOsDAAASAdwDAABRAc4DAACRAb8DAADQAbADAAAPAqIDAABPApMDAACOAoQDAADNAnYDAAANA2cDAABMA1gDAACLA0oDAADKAzsDAAAKBCwDAABJBB4DAACIBA8DAADIBAADAAAHBfICAABGBeMCAACGBdQCAADFBcYCAAAEBrcCAABEBqgCAACDBpoCAADCBosCAAACB3wCAABBB24CAAA4BzICAAAqB/MB"},{"n":"서초고등학교","t":"h","c":[35150,22270],"p":"GQLZ/Zr/1P3J/X/+hP3T/mf92AGP/RICHgLzAWoCmwFzAib+","b":[35076,22515,2],"d":[34755,22384,1.0,0.0057,547,240,5],"g":[34498,22385,-0.9993,-0.0386,64],"y":[35471,22244,-31273,228,468,1],"f":["GQLZ/Zr/1P3J/X/+hP3T/nb9UQA=","c/2VAGf92AGP/RICHgLzAWoCmwFzAib+GQLZ/Q=="],"w":"hv10AKj9UP/z/ef+IP7J/pf/Ff7i/43+gv5yAA==","q":"QQHm/z3/EwCC/nIA","o":["a/1zAGD9gAE=","a/1zAHX9Zf8="],"i":"5yuJ/aQACTRGAKT/CURGAHD/CVRPAMj+CVRYAAwBCVwrAsH+CVw0AgUBCYg3AOT/Cag3ADz/CbhnANwBCchPABQACchPAMz/Ccg3AFT/CQhPAEQA/BOG/uAA/BOG/rIA/BOH/vr//BOH/sz//BOH/p7/AADyAfD9AACxAfD9AABwAe/9AAAvAe/9AADuAO79AACtAO79AABsAO39AAArAO39AADq/+z9AACp/+z9AABs//79AAAv/xT+AADy/iv+AAC1/kH+AAB4/lj+AAA7/m7+AAD+/YX+AADI/ab+AACf/dj+AACa/Rj/AACJ/d8BAABC/+4BAACD/+wBAADE/+sBAAAFAOkBAADIAOQBAAAJAeIBAABKAeABAACLAd8BAADMAd0BAAANAtsBAAA6Aq4BAABSAnYBAABTAjUBAABUAvQAAABUArMAAABVAnIAAABWAjEAAABWAvD/AABXAq//AABYAm7/AABYAi3/AABZAuz+AABaAqv+AABaAmr+AABVAiz+"},{"n":"서초중학교","t":"m","c":[37413,26677],"p":"GP80/e39s//k/a7/6/2x/zz9HQEv//0BKv8IAi///QH3AMkCuQLb/g==","b":[],"d":[37601,26388,-0.4075,0.9132,852,240,4],"g":[37691,26193,0.4139,-0.9103,64],"y":[37475,26728,-19937,298,326,0],"f":["GP80/e39s//k/a7/6/2x/zz9HQEv//0BKv8IAi///QH3AMkCuQLb/jUBK/4=","9wAO/hj/NP0="],"w":"DwEt/nkCG/95Ajn/TAKE/z0Ck/+3AOv+","q":"PgAzALcA6/4=","o":["GgEU/iQApP0=","GgEU/hACg/4="],"i":"7D5pAOf+7E45ANL+7FYI//kA7FZ4AJ8B7F4FAMj+7F51AW3/7Ipk/+T+7Kp8/5z+7IrUAez/7Lo0/0T/7MosAUT/7MpcAVz/7Mr0/7T+7Ar8ACz/7h4aAKr+AAAC/lwBAAA9/nYBAAB4/pEBAAC0/qsBAADv/sYBAAAq/+ABAABm//sBAACh/xUCAADc/zACAAAYAEsCAABTAGUCAACOAIACAADKAJoCAAD2AI8CAAARAVMCAAArARgCAABGAd0BAABhAaEBAAB7AWYBAACWASsBAACwAe8AAADLAbQAAADlAXkAAAAAAj0AAAAaAgIAAAA1Asf/AACMAuH+AABRAsb+AAAWAqv+AAA8ANT9AAABALn9AADG/579AACL/4P9AABQ/2j9AAAd/2P9"},{"n":"신중초등학교","t":"e","c":[38425,32469],"p":"cP3G/on9xf6u/doBSQEnAnIClgFTAv/9gP0S/on9xf4=","b":[38562,32145,2],"d":[38690,32681,-1.0,-0.0052,492,240,4],"g":[39045,32687,0.9994,-0.0336,64],"y":[38387,32595,-52,266,348,0],"f":["cP3G/on9xf6u/doBSQEnAnIClgFtAvwA","agK3AFMC//2A/RL+if3F/nD9xv4="],"w":"WgLaACcCAgDrAdX/CgHV//sA5P/8ANQA","q":"2v9+APwA1AA=","o":["dQLaAGwCzP8=","dQLaAHsCjQFoAp8BMgK6AQ=="],"i":"FiRXAgsB/TvSAH8A/UvSAEsA/VvtAFcB/VvvAKj//VPG/lQB/VPI/qX//W8YAWf//X8AAe8B/Y+4AO8B/Z9wAO8B/Y8oAO8B/b/g/wf//c/4/+8B/c/I/+8B/c8AATf//Q/g/+8BAACi/eL+AACl/SP/AACo/WT/AACr/aX/AACv/eX/AACy/SYAAAC1/WcAAAC4/agAAAC7/ekAAAC+/SoBAADB/WsBAADE/awBAADu/ccBAAAv/s0BAABw/tIBAACw/tgBAAAy/+MBAABz/+gBAACz/+0BAAC3AAMCAAD3AAkCAAA4AQ4CAAB0AfgBAAAjAqIBAABZAoMBAABXAkIBAABMAv3/AABKArz/AABIAnv/AABGAjv/AABDAvr+AABBArn+AAA/Anj+AAA9Ajf+AAAaAhj+AADZARn+AACYARr+AABXARv+AAAWARz+AADVAB3+AACUAB7+AABTAB/+AAASACD+AADR/yH+AACQ/yL+AABP/yP+"},{"n":"한국예술종합학교","t":"u","c":[38994,34697],"p":"Fv3H/Rr/TAJnADgCtAJNAcIBG/7q/iP/K/7u/A==","b":[],"d":[39172,34634,-0.3222,-0.9467,148,240,6],"g":[38492,33937,-0.6182,-0.7861,90],"y":[39075,34493,-12408,116,400,1],"f":["Fv3H/Rr/TAJnADgCtAJNAcIBG/7q/iP/OP4U/Q==","5P0l/Rb9x/0="],"w":"Ff4W/d7+If/t/jD/rgC1/w==","q":"UQA0/64Atf8=","o":["BP4B/Y/9XP0=","BP4B/Rz+7fwr/vf8SP5M/Q=="],"i":"sinZ/Ur91zj//7f/10jO/8j/11iP//v/11hlAVv/11iQ/+b/11ASAYP+16wuANb/17weAY7/18zuAI7/18wWANb/18w2AXb/1wzWAI7/AABA/er9AABt/U7+AACa/bP+AADG/Rf/AADz/Xz/AAAg/uD/AABN/kUAAAB6/qkAAACn/g4BAADT/nIBAAAA/9YBAAAy/zICAACg/ywCAAAOACUCAAB6ABcCAADgAO4BAACsAZwBAAASAnMBAAB5AkoBAABCAiEAAAAjArf/AAAEAk7/AADFAXv+AAC//WH9AABo/aX9"},{"n":"서울교육대학교","t":"u","c":[44167,21337],"p":"dPlh/ND5zv98+hUF5/oMB0j+xAXZAXgEfAaqApwI4QEAB+79hwbj/D0GWfzmBS/8BgXz+9ED4vtKA5/7ngIE+x8CO/pN+Uf7","b":[43570,20546,2],"d":[43281,22006,0.9339,-0.3576,530,240,6],"g":[42711,22297,-0.992,0.1263,90],"y":[44257,21346,-27589,228,298,1],"f":["dPlh/ND5zv9K+pED","VvrvA3z6FQXn+gwHSP7EBdkBeAR8BqoCkgjkAQ==","mAL6+o8C7fo=","eALI+h8CO/qD+wT7","T/lU+3T5Yfw="],"w":"Yvq+A+j6VAT3+mMEffzcA+b8oAP1/JEDlvyYAg==","q":"WgAJAJb8mAI=","o":["R/rBA2n6zgQ=","R/rBAyX6tgI="],"i":"Uyxw+gwE+TRy/2YA+URf/zYA+VQ4/7b/+VTC/w0B+VzyAAT/+Vx8AVsA+aglAHMB+bjF/1sB+cjF/ysB+ciV/7MA+cjd/3MB+Qit/+MA7hR9/EkC7hRs/B4C7hRc/PMB7hRL/MgBAACP+Xz8AACb+en8AACm+Vf9AACy+cT9AAC9+TH+AADI+Z/+AADU+Qz/AADf+Xr/AADr+ef/AAAV+i4BAAAj+psBAAAx+gkCAAA++nYCAABa+lADAAB2+ioEAACE+pcEAACS+gQFAACo+nAFAAC/+twFAADW+kcGAADt+rMGAAAq+9kGAACX/zEFAADNAMAEAAA0AZoEAACcAXUEAAADAk4EAABpAiYEAADQAv4DAAA2A9cDAACdA68DAAADBIcDAABqBF8DAABqBpcCAADRBnECAAA5B0sCAACgByUCAAAHCP4BAABuCNgBAABZCHsBAAAvCBUBAAAGCLAAAACzB+T/AACJB37/AABfBxj/AAA2B7L+"},{"n":"원명초등학교","t":"e","c":[44736,9840],"p":"Iv3v/8f+xwGv/yEDBADsAg0A+gKOAtj/EwMV/3T/X/0=","b":[45202,9851,2],"d":[44851,9659,-0.4034,0.915,684,240,4],"g":[45144,10107,0.7816,0.6238,64],"y":[44658,10069,7324,296,298,0],"f":["Iv3v/zT9AwA=","wf2hAMf+xwGv/yEDBADsAg0A+gKDASYB","rgHwALYB5QA=","uQHiAI4C2P8TAxX/dP9f/SL97/8="],"w":"igEAAcsAMABtAFf/","q":"sv/lAG0AV/8=","o":["nwERAUkCPQA=","nwERAfgA5AE="],"i":"SSJfARsB3T2BACsA3U2jAFIA3V0aAI//3VVL/zsC3VVU/igB3V3+AKsA3WGS/z//3XFqAM//3YEKAFf/3ZFi/2//3YEy/7f/3bHq/uf/3cEKAG//3cHy/1f/3cHa/z//3QGCAP//8R6f/wH/8R7J/xP/8R7FAIP/8R5EAbr/AAAE/scAAAAA//ABAAAk/yYCAABI/1wCAABs/5ICAACQ/8kCAAC0//8CAADr/+ACAAAeAL8CAABGAIwCAABvAFkCAACXACYCAADAAPQBAADpAMEBAAARAY4BAAA6AVsBAAAtAioAAABVAvj/AAB+AsX/AACiAo//AADHAln/AADsAiT/AAC6Agb/AAB/Aur+AABEAs7+AAAKArL+AADPAZf+AACUAXv+AABZAV/+AAAfAUP+AADkACf+AACpAAz+AABuAPD9AAA0ANT9AAD5/7j9AAC+/5z9AACD/4H9AABV/6T9AAAq/9T9AAD+/gX+AADS/jX+AACn/mX+AAB7/pX+AABQ/sX+AAAk/vb+AAD4/Sb/"}/*WD*/,{"n":"구일초등학교","t":"e","c":[-82403,17750],"p":"Bf4aAXr+VwGXAawCNwIiAwAC5P1W/SD+Lf1A/qb9wQA=","b":[-81973,17790,2],"d":[-82425,17439,0.0482,0.9988,827,240,4],"g":[-81971,17214,-0.0502,-0.9987,64],"y":[-82426,17782,16195,296,333,0],"f":["Bf4aAXr+VwGXAawCNwIiAwAC5P3SAeb9","jQHq/Vb9IP4t/UD+pv3BAAX+GgE="],"w":"sQH6/ZgBrP6JAbv+6v/W/g==","q":"6f8gAOr/1v4=","o":["rwHf/aIA7P0=","rwHf/esB3P0AAuT9BwKY/g=="],"i":"ISjhAfz9IDCq/w3/IEB2/xD/IFAM//n+IFjGAEcBIFgq/1sBIFCjAPn+IGSd/3QBIHR9/mT/IIQ1ARz/IJR9/pT/IIR9/hz/ILR9/tz/IMS1/+z+IMSd/+z+IMSF/+z+IARt/+z+HxCV/uv+HxDD/un+HxDx/ub+HxAf/+T+HxBN/+L+AAAu/hQBAABo/jIBAADe/mgBAAAa/4EBAABW/5sBAACR/7QBAADN/84BAAAJAOgBAABFAAECAACAABsCAAC8ADQCAAD4AE4CAAA0AWgCAABvAYECAACqAZwCAADfAcMCAAATAukCAAAbAr0CAAAYAnwCAAAWAjsCAAATAvoBAAAQArkBAAAOAngBAAALAjcBAADzAe7+AADwAa3+AADuAWz+AADrASz+AACH/Tb+AABL/Uf+AABT/YX+AABf/cX+AABr/QX/AAB3/UX/AACD/YX/AACP/cX/AACb/QUAAACn/UQAAACz/YQA"},{"n":"구일고등학교","t":"h","c":[-81623,16442],"p":"F/0L/kv9NQIxAgAC5wKwAcIC0v0=","b":[-82106,16619,2],"d":[-81445,16156,0.0566,0.9984,807,240,5],"g":[-80911,16056,0.9993,-0.0372,64],"y":[-81317,16592,-15142,296,386,0],"f":["F/0L/kv9NQIxAgAC5wKwAcoCoP4=","xwJb/sIC0v0X/Qv+"],"w":"tgJ+/q0CMP+eAj//cgFO/7MA7/4=","q":"MgGWALMA7/4=","o":["0QJ9/swC6P3DAtL9agLV/Q==","0QJ9/twCi/8="],"i":"GCSwAkf+JTAiAYH/JUBWAX7/JVhUANQBJVgyArkBJVAyAHL/JVhbAMABJYx3AFL/JawHAVL/JbxfAFL/JcxHAGr/JcwXAGr/JczvAFL/JQynAGr/JRBo/wb/JRCW/wP/JRDE/wH/JRAFAe/+AAAy/UD+AAA1/YH+AAA4/cL+AAA7/QL/AAA+/UP/AABB/YT/AABF/cX/AABI/QYAAABL/UcAAABO/YgAAABR/ckAAABV/QoBAABY/UsBAABb/YwBAABe/c0BAABh/Q0CAACU/RoCAADV/RcCAAAW/hUCAABX/hICAACY/g8CAADZ/gwCAAAa/woCAABb/wcCAACc/wQCAADd/wECAAAeAP8BAABfAPwBAACgAPkBAADhAPYBAAAhAfQBAABiAfEBAACjAe4BAADkAesBAAAlAukBAABhAtABAACdArYBAADOApYBAADLAlUBAADJAhQBAADHAtMAAADEApIAAADCAlEAAAC/AhAAAAC9As//AAC6Ao7/"},{"n":"구일중학교","t":"m","c":[-81585,15395],"p":"yv78/UX97/8F/WsACv30AZoCtwF1Asf9","b":[-82149,15648,2],"d":[-81525,15187,0.0337,0.9994,765,240,4],"g":[-80943,15185,0.9993,-0.0369,64],"y":[-81587,15536,-15368,298,408,0],"f":["yv78/UX97/8F/WsACv30AZoCtwGDAlH/","gQIM/3UCx/3K/vz9"],"w":"cAIv/18CrABBArsAyQG7ADwAPf8=","q":"/v+NADwAPf8=","o":["iwIu/4ICIP4=","iwIu/5YCPAA="],"i":"GCRdAgD/FjD1/3X/FkDB/3f/FlgM/8kBFlD3/mH/FlDxAFD/FlgU/7UBFoydAY//FqDFAEf/FoydAdf/FrAlAUf/FsxVAUf/FsxtAUf/FsydAV//Fgx9AEf/FhDY/k7/FhBi/0n/FhDs/0T/AADE/iv+AACc/l7+AAB0/pH+AABM/sX+AAAk/vj+AAD8/Sv/AADU/V7/AACs/ZL/AACE/cX/AABc/fj/AAA9/TEAAAAg/WsAAAAe/asAAAAe/ewAAAAf/S0BAAAg/W4BAAAh/a8BAAA3/doBAAB8/swBAADIAagBAAAJAqUBAABKAqIBAACBApYBAAB+AlUBAAB8AhQBAAB6AtMAAABmAsz+AABkAov+AABiAkr+AABfAgn+AABFAuL9AAAEAub9AADDAen9AACCAe39AABBAfH9AAAAAfT9AADAAPj9AAB/APv9AAA+AP/9AAD9/wP+AAC8/wb+AAB7/wr+AAA6/w3+AAD5/hH+"},{"n":"구현고등학교","t":"h","c":[-81160,7258],"p":"Zv1CAmH/pwI3AvkAGAO//cQBL/7jADT+3AAn/m7+WP0=","b":[],"d":[-81351,7343,-0.2084,0.9781,922,240,5],"g":[-81136,6720,0.3157,-0.9489,64],"y":[-81501,7609,13609,250,250,0],"f":["Zv1CAmH/pwI3AvkAGAO//cQBL/7jADT+3AAn/jkA8f0=","9//b/W7+WP1m/UIC"],"w":"EgD3/af+9f2Y/gT+Pv4S/yD+IAA+/2IA","q":"q/5fAT7/YgA=","o":["GwDd/Rv/iP0=","GwDd/fcAKv4SASr+"],"i":"dz/b/nsAd0+o/nEAd195/4AAd1cN/34Cd1fd/T0Cd19w/5MAd4PW/9AAd6O+/2ABd7PW/xgBd8Pu/6AAd8Om/6gBd8P2/SgAdwOm/4gAAACg/TUCAAAf/k4CAABf/lsCAACf/mgCAADf/nQCAACW/2wCAADO/0sCAAAGACoCAAA+AAkCAAB2AOcBAACtAMYBAADlAKUBAAAdAYQBAABVAWMBAACNAUIBAADFASEBAAD9AQABAAAoAtQAAAA5ApYAAABKAlcAAABbAhgAAABsAtr/AAB9Apv/AACOAlz/AACfAh3/AACxAt/+AADCAqD+AADTAmH+AADkAiP+AAD1AuT9AAC3Avj9AAB5Agz+AAA7AiH+AAD+ATX+AAC/AUf+AAB+AUj+AAA9AUr+AAD9AEv+AADDADj+AACFACT+AABIAA/+AACP/9L9AABR/739AAAT/6n9AADW/pT9AACY/oD9"},{"n":"신미림초등학교","t":"e","c":[-76568,2270],"p":"YAK0AFICQwDv/1P9ef1r/xYAuQI/AaUB","b":[],"d":[-76408,2312,-0.7707,0.6371,619,240,4],"g":[-76918,1868,-0.6477,-0.7619,64],"y":[-76577,2522,-24310,220,318,0],"f":["YAK0AFICQwDv/1P9vP5Y/g==","h/6F/nn9a//c/28C","+P+SAhYAuQJPAIQC","UwCBAj8BpQFgArQA"],"w":"rf58/tr90P9h/nUAlgAzAA==","q":"9//8AJYAMwA=","o":["nP5o/s79Fv8=","nP5o/mn/uP0="],"i":"yynU/mD+zz2vAJwAz03RAMQAz1XJ/ygCz10lAND/z10mAfsAz1Xb/vUAz2kJAXv/z3mBAUMBz4mh/5P/z5mxARMBz4kp//P/z7nhAeMAz8lhAAsAz8lJAPP/z8nZAJsAzwnBAIMAwh37/37/wh0YAKL/wh01AMX/wh3IAHcAwh0DAb0AAABDAowAAAA6AkwAAAARAhoAAADoAef/AAC/AbX/AACWAYL/AABtAVD/AABEAR3/AAAbAev+AADyALn+AADJAIb+AACgAFT+AAB3ACH+AABOAO/9AAAlALz9AAD8/4r9AADO/479AACd/7j9AABr/+P9AAA6/w3+AAAI/zf+AABC/t/+AAAQ/gn/AADf/TP/AACt/V7/AACz/Y3/AACX//EBAADn/1cCAAAQAIoCAAA+AHMCAAAlAsYA"},{"n":"신도림고등학교","t":"h","c":[-74433,-5681],"p":"fPy7AYf9awLL/X8CeP/vAeoAZwEEAtYAYgPY/1UDOf/6Aq3+xgAw/VH9DgA=","b":[],"d":[-74416,-5631,-0.7478,0.664,482,240,5],"g":[-74309,-5282,0.344,0.939,64],"y":[-74775,-5517,-8447,266,296,0],"f":["fPy7AYf9awLL/X8CeP/vAVsAmwE=","nACDAeoAZwEEAtYAYgPY/1UDOf/6Aq3+xgAw/VH9DgB8/LsB"],"w":"dQB+AQcAOwA=","q":"qv6kAAcAOwA=","o":["fwCYAfAAbwF1ASoB","fwCYAYH/9QE="],"i":"5SCpAGcB2T19/7P/2U2f/9r/2VnX/usB2Vnp//gA2VFq/U8A2VF8/lz/2Y3E/wAA2a0MAPAA2b1M/3D/2c3E/yAB2c1UAKgA2c0c/1j/2Q2s/zgBAAC0/MMBAADq/OcBAAAg/QoCAABX/S4CAACN/VICAADL/WUCAAAI/lECAABG/jwCAADB/hMCAAD//v4BAAA8/+kBAAB6/9QBAAC3/74BAAD0/6cBAAAxAJEBAADoAE0BAAAhAS8BAABbARIBAACVAfQAAADPAdYAAAAHArYAAAA8ApAAAABwAmoAAAClAkQAAADaAh0AAAAOA/f/AABDA9H/AABFA5P/AAA/A1P/AAAkAxn/AAABA+P+AADXArL+AAChAo7+AABsAmn+AAA2AkX+AAAAAiH+AADKAfz9AACUAdj9AAAoAY/9AADzAGv9AAC9AFb9AACLAID9AADJ/vX+AACX/h//AABl/kj/AAAz/nL/"},{"n":"신도림초등학교","t":"e","c":[-73518,-3854],"p":"iPxcAPf8gAD1/IcAYgJIAlIDaP8xAcP+Vf74/eT82f4=","b":[-73247,-3524,2],"d":[-73694,-4095,-0.336,0.9419,444,240,4],"g":[-73803,-4335,0.2674,-0.9636,64],"y":[-73895,-3903,10154,198,356,0],"f":["iPxcAPf8gAD1/IcAYgJIAlIDaP+9Ajv/","RgHJ/gX/Kf4=","wv4W/lX++P3k/Nn+iPxcAA=="],"w":"3/4x/sj+3v7X/u3+TP8b/w==","q":"h/7P/0z/G/8=","o":["5v4X/lb+8P3o/S/+","5v4X/ur/Xv4="],"i":"UCev/ij+lj7m/jb/lk66/hv/ll6w/5P/ll45/qr+llbU/vQAllZe/QwAlmLo/5D/lnKI/2D/loIYAAgAlpKY/tD+loLo/1AAlrKA/rj+lsKg/3j/lsJw/0j/lsJo/rj+lgIAAMD/IR+W/zv/IR/s/1n/AADB/FYAAAD+/GoAAAA4/YQAAAB2/ZgAAAC0/awAAADy/cAAAAAw/tQAAABu/ugAAACs/vwAAADp/hABAABl/zgBAACj/0wBAADh/2ABAAAfAHQBAABcAIgBAACaAJwBAADYALABAAAWAcQBAABUAdgBAACSAewBAADPAQACAAANAhQCAABLAigCAABkAvMBAAB4ArYBAACNAngBAAChAjoBAAC1AvwAAADyAkMAAAAGAwUAAAAaA8f/AAAuA4r/AAAIA2v/AADJAlj/AAAWAdT+AADXAMP+AABl/hX+AAAs/i3+AAD0/U/+AACG/ZP+AABO/bX+AAAX/df+AADy/Ab/AADj/EX/AADU/IX/AADF/MT/"},{"n":"관악고등학교","t":"h","c":[-73465,-14085],"p":"pAOa/s7/0P3L/5z9k/+Q/XX/tf2b/D79/PyKARz9wgF8AsYC4gJaAg==","b":[],"d":[-73979,-14187,0.9845,0.1751,451,238,5],"g":[-74175,-13629,-0.1852,0.9827,64],"y":[-73383,-13760,-17468,243,298,0],"f":["pAOa/s7/0P3L/5z9k/+Q/XX/tf2b/D79/PyKARn9vQE=","XP3OAXwCxgLiAloCpAOa/g=="],"w":"Pv22Aev9XwAL/pz/","q":"UgBFAQv+nP8=","o":["Of3RAUL+AwI=","Of3RARv9zAH9/JgB9fxdAev8NwHj/N0A"],"i":"hy9w/a8BjTMX/w0BjUMg/9kAjVdw/x0CjVfcAF4CjV/I/ysAjV80AWwAjYs7/z4AjauD/w4AjbsL/14BjctT/w4Ajctr/w4Ajcsj/7YAjQuz/yYAAABqA6f+AAArA5r+AADrAo3+AACrAoD+AABsAnP+AAAsAmX+AADsAVj+AACtAUv+AABtAT7+AAAtATH+AADuACT+AACuABf+AABuAAr+AAAvAP39AADv/+/9AAC3/9f9AACc/6v9AABp/8v9AAAp/8H9AADp/rb9AACp/qz9AABp/qH9AAAp/pf9AADo/Yz9AACo/YL9AABo/Xf9AAAo/W39AADo/GL9AAC3/Gn9AAC9/Kr9AADD/Or9AADI/Cv+AADO/Gz+AADU/K3+AADZ/O3+AADf/C7/AADl/G//AADq/LD/AAD7/HIAAAAB/bMAAAAH/fMAAAAM/TQBAAAS/XUBAACu/cUBAADu/dEBAAAu/t0B"},{"n":"영일초등학교","t":"e","c":[-73036,26210],"p":"NgES/eMA7PwnAM38ev/I/PL+3Pwz/vL/Iv4HAN787gDX/P4ACQCjA1YCcgALAgwA5wIP/7oCz/5DAl7+JgGZ/Q==","b":[-73261,26729,2],"d":[-72971,26006,-0.4986,0.8669,826,167,4],"g":[-73430,25919,-0.9723,-0.2339,64],"y":[-73124,26302,-20927,288,356,0],"f":["NgES/eMA7PyHAN38","SgDT/C4Azvw=","CADM/Hr/yPzy/tz8fv67/g==","bv7+/jP+8v8i/gcA3vzuANf8/gAJAKMDVgJyAAsCDADnAg//ugLP/kMCXv4mAZn9NgES/Q=="],"w":"iP7h/joAP/8=","q":"qP9cADoAP/8=","o":["bf7b/i7+4f8=","bf7b/qz+1P0="],"i":"ZiuA/hH/rD5dAIz/rE6KAKb/rFZV/vAArFbT/8wBrF5+/+v+rF78AMf/rGpvAVgArHrn/qj+rIoPAdAArJqf/jj/rIqH/mj/rLqXAKgBrMrfALD/rMoX/6j+rMq3/iD/rApnAGj/rB7p/oL+rB44/7D+rB5g/8f+rB6I/97+rB6w//X+rB6fAH7/rB7HAJX/rB4XAcP/rB4/Adr/rB5nAfH/AAAO/Q0BAABA/TYBAABy/WABAACk/YkBAADW/bMBAAAJ/twBAAAD/6sCAAA1/9UCAABn//4CAACZ/ygDAADL/1EDAAD9/3oDAAAlAFMDAABLAB4DAABxAOoCAABVAa0BAAB7AXgBAAChAUQBAADHAQ8BAADtAdoAAAATAqUAAAA3AnEAAAAQAjwAAAD0AQUAAAAdAtL/AABIAqH/AABzAnD/AACdAj//AADIAg7/AACjAtr+AAB0Aq3+AABEAoD+AAARAln+AADcATT+AACmAQ/+AABxAer9AAA7AcX9AAAOAZr9AAAVAVn9AAAVAR39AADZAAP9AACZAPj8AABZAO38AAAZAOT8AADY/+P8AACX/+H8"},{"n":"문래중학교","t":"m","c":[-72291,-12672],"p":"af41/tH9JwHh/UMBkgH/ASUCNf+2AaD+rP4E/g==","b":[-71954,-12508,2],"d":[-72259,-12898,-0.2068,0.9784,760,240,4],"g":[-72226,-13099,0.1965,-0.9805,64],"y":[-72357,-12582,29328,243,288,1],"f":["af41/tH9JwHh/UMBkgH/ASUCNf+2AaD+YwBc/g==","HwBO/qz+BP5p/jX+"],"w":"PQBm/pn+VP6K/mP+Ev6OACH+nQB7/qwAiv6dAB0AK/8=","q":"vv9aAB0AK/8=","o":["QwBM/jr/Fv4=","QwBM/kwBgf4="],"i":"fydpAIH+eD+u/0L/eE97/zj/eFPr/nb/eFOh/tQAeFvaAN//eFuQAD0BeIex/yT/eKcBAYT/eIehAFT/eLehAHwBeMc5/wz/eMfpALT/eMfx/jz/eAdR/wz/eB8c//n+eB92/wz/eB9XADv/eB/eAFj/eB8LAWL/AAD4/d4AAADr/R0BAAAf/jcBAABf/kMBAACe/lABAADe/l0BAAAe/2oBAABe/3YBAACd/4MBAACcALYBAADcAMMBAAAcAc8BAABcAdwBAACFAccBAACSAYcBAADuAcr/AAD7AYr/AAAIAkr/AADHAd/+AACcAbP+AABcAab+AAAcAZn+AADcAIz+AACdAID+AABe/0D+AAAe/zP+AADf/ib+AACi/ij+"},{"n":"신도림중학교","t":"m","c":[-71396,-1934],"p":"8QLp/TH/pPwZ/7n88/6P/Bn/ufyx/f/95f2//tj9bgBc/m0D8AB0Aw==","b":[-71136,-1740,2],"d":[-71332,-2132,-0.3121,0.9501,815,142,4],"g":[-71938,-2138,-0.9995,-0.0319,64],"y":[-71532,-1722,28361,206,298,0],"f":["8QLp/TH/pPwZ/7n88/6P/Bn/ufyx/f/95f2//uP9Ef8=","4f1W/9j9bgBc/m0DT/9vAw==","af9wA/AAdAPxAun9"],"w":"9P01/zwARv8=","q":"eP/UADwARv8=","o":["2f00/9D9QQA=","2f00/9v9vf60/S7+"],"i":"6yv2/WX/OT/Y/6P/OU+n/5P/OVPi/uP/OVNz/kMBOVt9AGUAOVsOAMUBOYdpANf/OadJ/3f/OYdpAL//ObeR/3f/OcchAL//Ocd5/4//OceZAB8AOQc5AL//MR/R/tT+MR/8/uL+MR8o//D+MR9U///+MR9//w3/MR+r/xv/MR+GAGP/MR+xAHH/MR/dAID/MR8JAY7/MR80AZ3/MR9gAav/MR+MAbn/AAAT/9/8AADj/gv9AACz/jb9AACD/mL9AABT/o39AAAi/rn9AADy/eX9AADQ/RT+AADh/VP+AADy/ZL+AAD9/dH+AAD3/ZT/AAD1/dX/AADy/RYAAADw/VcAAAD3/ZgAAAAC/tgAAAAN/hgBAAAY/lgBAAAj/pgBAAAu/tgBAAA5/hgCAABE/lgCAABP/pgCAABb/tgCAABm/hgDAABz/lUDAAC0/lYDAAD1/lYDAAA2/1cDAAB3/1gDAAC4/1gDAAD5/1kDAAA6AFoDAAB7AFoDAAC8AFsDAADqAD8DAAAAAQIDAAAWAcUCAAAsAYgCAABCAUsCAABYAQ4CAABuAdEBAACEAZQBAACaAVYBAACwARkB"},{"n":"구로초등학교","t":"e","c":[-70964,13195],"p":"E/7oAlb+CAOB/gkDowKsAm8C7/0kAQD9kv0w/Xn9P/1m/Xr9mP0UAer9oQI=","b":[-71076,12567,2],"d":[-71200,13230,0.9973,-0.073,506,240,4],"g":[-71591,13260,-0.9985,0.0543,64],"y":[-70759,13195,-14977,288,298,0],"f":["E/7oAlb+CAOB/gkDowKsAqMCpQI=","ogKLApwCCAI=","mAKxAZcCmwE=","lAJTAW8C7/0kAQD9kv0w/Xn9P/1m/Xr9i/0fAA==","j/1kAJj9FAHq/aECE/7oAg=="],"w":"n/1AANT9P//j/TD/AP8S/w//MP8h/yIA","q":"zQAAACH/IgA=","o":["hP1CAI/9EwGb/U8B","hP1CAHX9NP8="],"i":"Iyyz/W8AMDSL/+z/MESH/7j/MFgrADcBMFibARwBMFD//+T+MFBwAcn+MGyO/9gAMHyO/0gAMIyO/5AAMJx2/4j/MIym/yABMLx2/0D/MMyO/3D/MMx2/7j/MMx2/xD/MAweAOD+MBQ2/wQBMBQy/9YAAAA//uMCAAB9/vECAAC+/usCAAD+/uYCAAA//+ACAACA/9oCAADB/9UCAAABAM8CAABCAMkCAACDAMMCAADEAL4CAAAEAbgCAABFAbICAACGAa0CAADHAacCAAAHAqECAABIApsCAACJApYCAACHAlYCAAB/ApMBAAB8AlIBAAB5AhEBAAB2AtAAAAB0Ao8AAABxAk4AAABuAg0AAABrAs3/AABoAoz/AABmAkv/AABjAgr/AABgAsn+AABdAoj+AABaAkf+AABYAgb+AAArAtz9AAD2AbX9AADBAY/9AACNAWn9AABYAUP9AADkABv9AACjAB79AABiACL9AAAiACX9AADh/yn9AACg/yz9AABf/zD9"},{"n":"영문초등학교","t":"e","c":[-69272,-12073],"p":"e/77/d/9BQH9/UQBYAH4AV8B/gGMAQgCIgLD/g==","b":[],"d":[-69255,-11999,0.9868,0.1619,692,240,4],"g":[-69242,-11636,-0.2024,0.9793,64],"y":[-69031,-11915,-1932,183,296,0],"f":["e/77/d/9BQH9/UQB/P+uAQ==","PwC8AWAB+AFfAf4BjAEIAiICw/57/vv9"],"w":"IQCjAR4ATAA=","q":"8QCeAB4ATAA=","o":["HAC+ASQB9QE=","HAC+ARP/iAE="],"i":"ey/2/4kBgluLAXcBglvRAQ8AglNWAMX/glt4AW0Bgm9H//P/gn+vAEv/go/3AGP/gp9nADP/go9vAXv/gr+3AXv/gs83ACMAgs9PAKv/gs9PAJP/gg9PANv/lhM5AMP/AABV/jT/AABI/nT/AAA7/rP/AAAI/rIAAAD7/fIAAAAN/i4BAABM/jwBAACL/kkBAADL/lcBAAAL/2QBAAB7AeABAACHAaABAACSAWABAACdASABAACpAeAAAAC0AaAAAADuAWD/AAD5ASD/AAAFAuD+AADSAcr+AACSAbz+"},{"n":"미래초등학교","t":"e","c":[-69075,4197],"p":"rP24/0H/3wF2/+QBSwDkAbQB+QCWAcoAfgE0AAgC1f+7AML9","b":[],"d":[-69342,4216,0.5497,0.8354,361,240,4],"g":[-68975,4665,0.5449,0.8385,64],"y":[-69250,4426,5819,123,190,0],"f":["rP24/0H/3wF2/+QBRgDkAQ==","gQDBAbQB+QCWAcoAfgE0AAgC1f+7AML9rP24/w=="],"w":"WgDFAfz+HgA=","q":"Uf/lAPz+HgA=","o":["aQDbAUsBSQE=","aQDbAVAA7AFa/+sB"],"i":"eCGAAKcBezHT/moAe0Go/oYAe10BAP8Ae11//zoAe2FMACIBe3F0/wIAe4HU/4IBe5G8/3oAe4GM/7IBe7G8/7IBe8HM/koAe8GE/noAe8GE/qoAewGk/2IAexGk/l0AAADg/df/AACg/twAAADH/hEBAADt/kUBAADw/8wBAAChAI8BAADYAGwBAAAOAUkBAABFASUBAAB7AQIBAACAAdMAAAB1AZMAAABrAVMAAAB5ARsAAACvAfb/AADkAdH/AACDAS3/AABgAfb+AAA9Ab/+AACzAOP9AAB8AAb+AABFACn+AAAPAEz+AADY/3D+AACh/5P+AABq/7b+AAA0/9n+AAD9/vz+AADG/h//AACQ/kL/AABZ/mX/AAAi/oj/AADs/av/"},{"n":"신구로초등학교","t":"e","c":[-68017,10458],"p":"Z/8OArkC5P9EAZL9Rv0kAFv+DQI=","b":[-68389,10670,2],"d":[-67992,10265,0.4884,0.8726,818,171,4],"g":[-68218,10174,-0.5414,-0.8408,64],"y":[-67839,10467,20811,206,423,0],"f":["Z/8OArkC5P9EAZL9VP/R/g==","Gv/3/kb9JABb/g0CZ/8OAg=="],"w":"Qf/z/nj/xf5oAE3+SQEC/oUBa/6FAXr+HwBK/w==","q":"sgAJAB8ASv8=","o":["Mv/c/k/+bv8=","Mv/c/hUASv4="],"i":"dSki/xv/TTGNAEf/TUG7AC3/TVFj/83/TVkAAkUATVk2AEYBTVEwAeP+TWUm//IATXUO/6oATYX2/noATZUWAGoBTYUmAir/TbVu/1IBTcX+/3L/TcXO/4r/TcUm/+r/TQWe/6L/TRFL/8b/AAB5/+YBAACv/8IBAADm/58BAABTAFgBAACJADQBAADAABEBAAD2AO0AAAAsAcoAAABjAaYAAACZAYMAAACMAsv/AABqApT/AABHAl3/AACbAUn+AAB4ARL+AABWAdv9AAAtAb39AAD3AOD9AADAAAP+AADU/kD/AACe/mP/AABn/ob/AAAw/qr/AAD6/c3/AADD/fD/AACM/RMAAABw/T0AAACQ/XUAAACw/a4AAADQ/eYAAADw/R8BAAAQ/lcBAAAw/pABAABQ/skBAAB3/vUBAAC4/vUBAAD5/vYBAAA6//YB"},{"n":"구로고등학교","t":"h","c":[-67433,11425],"p":"y/6lA1wDxAB0ACL8JP1L/uX9gv6V/mH/Xf3+AKr9+wFq/pgDs/50Aw==","b":[-67815,11966,2],"d":[-67339,11219,0.511,0.8596,734,240,5],"g":[-66965,10996,0.8471,-0.5315,64],"y":[-67189,11654,21097,266,468,0],"f":["y/6lA1wDxADmAXD+","wQE2/nQAIvwk/Uv+5f2C/pX+Yf9d/f4Aqv37AWr+mAOz/nQDy/6lAw=="],"w":"xQFd/vAACP9lAD3/","q":"9ADlAGUAPf8=","o":["2wFO/kwBaf0=","2wFO/msCM/8="],"i":"bSWdAT3+XzFhAO7/X0E0AAkAX1FgAWT/X1Fu/40AX1l7AjwBX1mJAGYCX4X8AIL/X6XkAJr/X7UMABIAX8XMALL/X8UUAYL/X8VEAWr/XwV0AVL/XhFp/9j/XhHg/5H/XhEvAGL/AADu/nIDAAAl/08DAABc/y0DAACT/woDAADK/+cCAAABAMUCAAA4AKICAABvAIACAACmAF0CAADdADoCAAAUARgCAABLAfUBAACCAdIBAAA6A70AAAAZA4cAAAD3AlAAAADUAhkAAACyAuL/AACPAqv/AABsAnP/AABKAjz/AAAnAgX/AAAFAs7+AADiAZf+AAB7AfL9AABYAbv9AAA2AYT9AAATAU39AADwABb9AADOAN/8AACrAKj8AACJAHH8AABjAEr8AAAsAG38AAD2/5H8AAC//7T8AACJ/9j8AABT//v8AAAc/x/9AADm/kL9AACv/mb9AAB5/on9AABC/q39AAAM/tD9AADV/fT9AACf/Rf+"},{"n":"당중초등학교","t":"e","c":[-67147,-19213],"p":"kv0z/UH9y/5e/J3+F/wJABX/pwAE//0AB/8bAbT+ogIBAlMDnwKNABUDR/4=","b":[-67699,-19368,2],"d":[-67030,-19184,-0.2097,0.9778,568,240,4],"g":[-67400,-18909,-0.9831,-0.1833,64],"y":[-66990,-18784,13589,298,408,0],"f":["t/yv/l78nf4X/AkAFf+nAAT//QAG/w4B","+/5SAbT+ogIBAlMDnwKNABUDR/6T/TT9"],"w":"FP80AXIAKgA=","q":"nQCtAXIAKgA=","o":["+v4vAcH+NgI=","+v4vAfz++AAJ/78ABP+rAJP+lgA="],"i":"dj/gAHQAdk8TAX8Adl/VAbUAdl/m/0sAdldTARADdldl/6UCdmP9/lkCdnOvAGMAdoMv/3sAdpO//zMAdoMv/zMAdrdXAZMAdsMHAEsAdsOP/zMAdsPv/zMAdgMHADMAdh/P/wwAdh+vADwAdh/cAEUAdh8JAU8Adh82AVkAAACf/W39AACT/a39AACG/ez9AAB5/Sz+AABt/Wz+AABg/az+AABG/eL+AAAG/df+AADG/Mr+AACG/L3+AABp/OP+AABc/CP/AABQ/GP/AABD/KP/AAA3/OP/AABf/P//AACf/A0AAADe/BoAAAAe/ScAAABe/TQAAACd/UEAAADd/U4AAAAd/lsAAABc/mkAAACc/nYAAADc/oMAAADT/oYCAAAH/5sCAABG/6gCAACG/7UCAADG/8MCAAAFANACAABFAN0CAACFAOsCAADEAPgCAAAEAQUDAACDASADAADDAS0DAABzAugAAACBAqgAAACOAmkAAACbAikAAACoAun/AAC1Aqr/AADCAmr/AADPAir/"},{"n":"영림중학교","t":"m","c":[-66845,12439],"p":"r/yX//r+MgNMA14AEwHU/A==","b":[-67170,12866,2],"d":[-66846,11997,0.5477,0.8367,1113,144,4],"g":[-66471,11784,0.8471,-0.5314,64],"y":[-66556,12363,-9993,298,348,0],"f":["r/yX//r+MgNMA14AiAGO/Q==","ZAFU/RMB1Pyv/Jf/"],"w":"ZwF7/QYAUf4=","q":"IQG0/wYAUf4=","o":["fgFs/R8B1PwHAdv81AD7/A==","fgFs/Q4CUf4="],"i":"bSVKAVT9dTGfAIr+dUHLAG7+dVkSASsBdVl9AkIAdVHE/yX/dVEvATz+dY33/+T+da0nAMz+dY1n/6T/db3H//z+dc0/AMz+dc0PAOT+dc2v/yz/dQ3/AFT+AADh/Lj/AAAD/e//AAAm/SYAAABJ/VwAAABs/ZMAAACP/coAAACy/QEBAADV/TgBAAD3/W8BAAAa/qYBAAA9/twBAABg/hMCAACD/koCAACm/oECAADJ/rgCAADs/u8CAAAW/wMDAABM/98CAACD/7wCAAC5/5gCAADJAOYBAAAAAcMBAAA2AZ8BAABsAXwBAACjAVgBAADZATQBAAAQAhEBAABGAu0AAAB8AsoAAACzAqYAAADpAoMAAAAgA18AAAAQAywAAAC3AQb+AACUAc79AAAtASn9AAAJAfb8AAD0/Ij/"},{"n":"구로남초등학교","t":"e","c":[-66754,26526],"p":"tf5/A5wAmgKpAQAD/AFjAkEDkgHbAg4AaQLR/04CGv3PANX7DwCD/Kb+i/xo/rr+RP23/hn9FQNx/ocD","b":[-66389,26087,2],"d":[-67185,26984,0.9974,0.0724,481,240,4],"g":[-67356,27361,-0.3148,0.9491,64],"y":[-66704,26847,30888,298,310,0],"f":["tf5/A5wAmgKpAQAD/AFjAkEDkgHbAg4AaQLR/04CGv3PANX7DwCD/Kb+i/xo/rr+RP23/hn9FQOF/TgD","xv1OA3H+hwO1/n8D"],"w":"q/0yA0r+5AJe/ssB","q":"MgBBAV7+ywE=","o":["o/1MA2r+jgOm/ooD","o/1MAxb9HAMb/aQC"],"i":"Ly9//R8D3jPy/jAB3kP1/vwA3lMI/3AA3lP0/vEB3ltvAZEA3ltbAREC3mfJ/h0C3nfh/mUC3ocp/30C3pfh/nUB3odx/30C3rfJ/tUB3sf5/s0A3seh/30C3sf5/rUA3ge5/30C0RNx/gQBAADK/lsDAAAE/z8DAAA//yQDAAB6/wgDAAC1/+wCAADv/9ACAAAqALUCAABlAJkCAADeAJkCAAAbAbACAABXAccCAACUAd4CAAC3AbECAADWAXgCAAD9AUYCAAA0AiMCAABqAv8BAAChAtwBAADYArkBAAAOA5YBAAAcA2MBAAALAyQBAAD7AuUAAADqAqYAAADaAmcAAADJAigAAACWAgUAAABdAub/AABPAqr/AABNAmn/AABKAij/AABIAuf+AABFAqb+AABDAmX+AABAAiT+AAA+AuP9AAA8AqL9AAA5AmH9AAAzAiL9AAABAvj8AADQAc78AACeAaT8AABsAXr8AAA7AVD8AAAJASb8AADYAPz7"},{"n":"두산초등학교","t":"e","c":[-66719,46238],"p":"kv2g/qT+0wHO/ucBrAH7Ad0BDQJHAhECbQLuAewAgf0=","b":[],"d":[-66818,45962,0.3227,0.9465,576,240,4],"g":[-67258,46133,-0.9484,0.3169,64],"y":[-66711,46318,3286,228,333,0],"f":["kv2g/tr9dv8=","8P23/6T+0wHO/ucBrAH7Ad0BDQJHAhECbQLuAcIB9/8=","rAG1/+wAgf2S/aD+"],"w":"9v2R/8X+kgHU/qEBTP90AUz/ZQGh//j+","q":"CABQAKH/+P4=","o":["3P2a/zH+mgA=","3P2a/5D9tv6T/aD+"],"i":"1lwsAccA1lynAED/1lTk/tn/1lwXAccA1mBiALkB1nCSANH+1oCqAIkB1pCqABn/1oDyAHEB1rA6AVkB1sBy/xn/1sDq/+n+1sAq/zH/1gDK/pH/AAC6/cz+AADP/Qn/AADj/Uf/AACx/q8BAADi/tABAAAj/9IBAABk/9MBAADm/9cBAAAnANkBAACpANwBAADqAN4BAAArAd8BAABsAeEBAACtAeMBAADrAfUBAAArAvgBAABLAtQBAAA2ApYBAAAhAlkBAAAFAOj9AADH//z9AACJ/xH+AABM/yb+AAAO/zr+"},{"n":"구로중학교","t":"m","c":[-66696,16025],"p":"n//xBBQBEwSYAiMBcQOHAG4DgQCcA2cAbgOBAMQCR//IAi3/0wIc/2EDpf5WAXH73vv7/g==","b":[-66736,16874,2],"d":[-66886,15571,0.4707,0.8823,1113,135,4],"g":[-67058,15313,-0.5431,-0.8397,64],"y":[-66581,15974,-10673,298,326,0],"f":["n//xBIgAZgQ=","tQBLBBQBEwSYAiMBcQOHAG4DgQCcA2cAbgOBAMQCR//IAi3/0wIc/2EDpf5WAXH7s/4m/Q==","ev5L/d77+/6f//EE"],"w":"oP5H/R0AHP0sACv9dwCj/Uj/Rf4=","q":"cwDN/0j/Rf4=","o":["kv4x/a/9w/0=","kv4x/XT/nvw="],"i":"dil6/mX9SDHY/7X+SEEGAJz+SFlXAD0BSFm4AXoASFEt/yH/SFGPAF7+SI2G/9H+SK1u/+n+SI3e/qn/SL2u/mH/SM1W/wH/SM0uAIn+SM1eAHH+SA3e/kn/QBF2/UP/QBGf/S3/QBHH/Rj/QBHw/QL/QBEY/uz+QBFB/tf+QBFp/sH+QBGS/qv+QBG7/pb+QBEM/2r+QBGiAJL9AADA/8EEAAD4/6AEAAAwAH8EAABoAF4EAACfADwEAADXABsEAAAJAfQDAAAnAboDAABFAYADAABiAUcDAACAAQ0DAACeAdMCAAC8AZkCAADaAWACAAD4ASYCAAAVAuwBAAAzArIBAABRAnkBAABvAj8BAACSAgoBAADHAuQAAAD8Ar4AAAAxA5gAAABGA2oAAAAIA/j/AADqAr//AADLAob/AACtAkz/AAC/Ag//AADwAuX+AAAiA7v+AAA1A4z+AAASA1b+AADvAh/+AADMAuj9AACpArH9AACGAnr9AADXAWj8AAC0ATL8AACRAfv7AABuAcT7AABJAZb7AAATAbn7AADcAN37AACmAAD8AABvACP8"},{"n":"동구로초등학교","t":"e","c":[-65086,15476],"p":"8Ptj/bX8Y/6T/bP+NP4z/xr90v/J/QcB3f6ZAbP/MgJyAKkDlQNrAX4C7P69AGb+GQC4/VP/VP2O/ir9Ev7r/GX9A/2S/C/9","b":[-64754,15964,2],"d":[-65118,15163,-0.2741,0.9617,1470,123,4],"g":[-65704,15649,-0.8698,0.4933,64],"y":[-65204,15509,12932,298,370,0],"f":["8Ptj/bX8Y/6T/bP+NP4z/xr90v+F/Y8A","p/3LAMn9BwHd/pkBs/8yAnIAqQOVA2sBfgLs/r0AZv4ZALj9U/9U/Y7+Kv0S/uv8Zf0D/ZL8L/3w+2P9"],"w":"pv2kANz/1P4=","q":"iv8hANz/1P4=","o":["jv2yALr9+ADP/QsBH/41AUP+UAFe/l8B","jv2yABj94v8h/c7/"],"i":"UC2O/XIASz8XAP3+S09JAAv/S1+7ADj/S18B/7r+S1cSAIgBS1dY/goBS2NI/rP+S3No/8v+S4NIAXP/S5MwAev/S4MY/rv/S7MYATMAS8OgACv/S8NwABP/S8Mg/7P+SwPoAEP/Sx9hApD/AAAq/If9AABS/Lv9AAB6/O79AACh/CL+AADL/FL+AAAJ/Wj+AABG/X7+AACD/ZT+AAC7/bT+AADt/dz+AAAg/gX/AAAd/lv/AADl/Xv/AACs/Zv/AABz/bv/AAA7/dv/AABa/RMAAAB7/UwAAADb/fUAAAAU/hQBAABO/jIBAACH/lABAADB/m8BAAD5/o8BAAAu/7UBAABi/9sBAACX/wECAADJ/yoCAADn/2QCAAAEAJ0CAAAiANcCAAA/ABEDAABdAEsDAAB6AIUDAACvAGADAADkADoDAAAZARQDAABOAe8CAACDAckCAAC4AaMCAADsAX0CAAAhAlcCAABWAjICAACLAgwCAADAAuYBAAD1AsAB"},{"n":"선유초등학교","t":"e","c":[-64783,-26423],"p":"dQKs/yD/e/3d/vn9tP1+AKcAegI=","b":[],"d":[-64655,-26578,-0.5407,0.8412,758,240,4],"g":[-64438,-26694,0.55,-0.8352,64],"y":[-64781,-26276,9995,280,378,1],"f":["dQKs/3YBBP8=","PAHe/ikAKf4=","OP+K/SD/e/3d/vn9Kv5+/w==","tv16ALT9fgC8/YMA","A/6zAKcAegJ1Aqz/"],"w":"TwEA/xIC0v/HATsAbQEdAHkAcP8=","q":"AgCTAHkAcP8=","o":["XgHq/n0AVf4=","XgHq/kACfv8="],"i":"jD6/ANX/jE7rAPH/jF7a/yD/jFYqAAYCjFax/vwAjGJj/qMAjHJM/8v+jII0//v+jILs/nP/jLLsAUsAjMI8AFv/jMIc/yv/jMIE/0P/jAL0/yv/AAA7AqP/AAAFAn//AADOAVv/AABhAC4CAACXAFICAAAdAgkAAABAAtL/"},{"n":"문래초등학교","t":"e","c":[-64318,-10921],"p":"Bf95/b7+NgIUAVMCPAHk/QIB2/3mAPX9gADj/YoAwP0=","b":[-64382,-11393,2],"d":[-64475,-10843,0.9984,0.0569,735,240,4],"g":[-64022,-10872,0.9994,0.0356,64],"y":[-64327,-10864,-570,108,356,0],"f":["Bf95/b7+NgIUAVMCJgFTAA==","KQEPADwB5P0CAdv95gD1/YAA4/2KAMD9Bf95/Q=="],"w":"FgEwAHD/TwA=","q":"9/85AHD/TwA=","o":["MQExADsBJP8=","MQExACcBPwE="],"i":"6SMUAe7/2zOg//7/20Oj/8r/21tgABsB21t5AGP/21N1/w4B21OO/1b/22+eAKH/23+GAOn/24/2/8n+25+u/7H+248mALEB278+AMn+28+GAEH/28+GABkA28+GACn/2w9uAGEA2xNr/+0A2xNu/78A2xNw/5EA2xOF/yH/AAAL/7f+AAAUAar/AAAXAWn/AAAZASj/AAAbAef+AAAeAab+AAAgAWX+AAAiAST+AAAPAfX9AADWAAr+AACWAAD+"},{"n":"가산중학교","t":"m","c":[-63668,44800],"p":"jP96A9QBqwKlAT/9mP15/bD9WP5s/24D","b":[],"d":[-63633,45382,-0.3268,-0.9451,371,185,4],"g":[-63890,45463,-0.9465,0.3227,64],"y":[-63783,44843,-28087,280,298,0],"f":["jP96A9QBqwKlAT/9tv5p/Q==","cv5t/Tb+cP0=","2/11/Zj9ef2w/Vj+F/92Ag==","Lv+4Amz/bgOM/3oD"],"w":"NP+RAh8AOgI=","q":"jf8rAB8AOgI=","o":["Gv+aAl3/YQN7/3sDl/+AAw==","Gv+aAsL+mwE="],"i":"1ixJ/8UC2TgeAEwB2UhPADsB2VxkAB7/2VzcAHsA2VRT/tv/2VzHAHwA2YiQ/3cB2ahI/48B2YiYABcB2biQ/48B2cjA/18B2cgA/6cB2cjgAP8A2QjA/3cBAACo/1YDAADm/0EDAAAjACsDAABgABUDAACdAP8CAADbAOoCAAAYAdQCAABVAb4CAACSAagCAAC7AYUCAAC5AUQCAAC3AQMCAAC0AcIBAACyAYEBAACwAUABAACuAf8AAACsAb4AAACpAX0AAACnATwAAAClAfv/AACjAbr/AAChAXn/AACeATj/AACcAff+AACaAbb+AACYAXX+AACWATT+AACTAfP9AACRAbL9AACPAXH9AABmAVv9AAAlAV/9AADkAGL9AACjAGb9AABiAGn9AAAhAG39AADg/3H9AACf/3T9AABf/3j9AAAe/3v9AADd/n/9AABb/ob9AAC1/an9AAC8/er9AADP/Wr+AADk/aj+"},{"n":"영서중학교","t":"m","c":[-63412,21922],"p":"GwIH/CoCHPw5+0oBgf6eA9MDuv/pAoP8hgLY+yoCHPw=","b":[-62963,21703,2],"d":[-63868,21920,0.6084,0.7937,1861,101,4],"g":[-63975,21760,-0.598,-0.8015,64],"y":[-63693,22283,22248,298,416,0],"f":["GwIH/CoCHPzp/Un/","sf1z/zn7SgGB/p4D0wO6/+kCg/yGAtj7KgIc/BsCB/w="],"w":"2P1s/zL8BwF9/GEBQP4JAA==","q":"5/5pAUD+CQA=","o":["yP1X/+/8+P8=","yP1X/6D+tf4="],"i":"oikI/l3/qjEk/msAqkH7/YsAqlH4/tj/qlFf/REBqllvAMEBqlnW/voCqoWB/hAAqqWx/vj/qoWh/5j/qrX5/rD/qsWZ/hAAqsXh/uD/qsWp/dAAqgUp/7D/qhEs/KYBqhFQ/IoBqhF0/uf/qhGY/sv/qhHh/pP/qhEG/3f/qhFP/z//qhFz/yP/qhG8/+v+qhHh/8/+qhEFALP+qhFOAHv+qhFzAF/+qhHgAAv+qhEFAe/9AAAgAkL8AADsAWj8AAC4AY/8AACEAbb8AABQAd38AAAcAQT9AADoACv9AAC0AFL9AACAAHn9AABMAJ/9AAAXAMb9AADj/+39AACv/xT+AAB7/zv+AABH/2L+AAAT/4n+AADf/q/+AACr/tb+AAB3/v3+AABD/iT/AADW/DQAAACi/FsAAABu/IIAAAA6/KkAAAAG/NAAAADR+/cAAACd+x0BAABp+0QBAACQ+2oBAADF+5ABAAD6+7UBAAAv/NsBAABk/AACAACZ/CYCAADO/EwCAAAD/XECAAA4/ZcCAABt/bwCAACi/eICAADX/QgDAAAM/i0DAABB/lMDAAB2/ngDAACr/mEDAADf/jsDAAAU/xUD"},{"n":"선유중학교","t":"m","c":[-63277,-26614],"p":"5wC2ApoC2P+pAqD/Hf9G/Un9XQA=","b":[],"d":[-63047,-26400,-0.8486,-0.5291,380,190,4],"g":[-62870,-26891,0.5527,-0.8334,64],"y":[-63402,-26633,-21283,298,378,0],"f":["5wC2ApoC2P+pAqD/tAH+/g==","egHY/h3/Rv1J/V0A5wC2Ag=="],"w":"jQH6/tsAzwA=","q":"g//t/9sAzwA=","o":["nAHj/rsATf4=","nAHj/n0CeP8="],"i":"giZjAeL+lTqFAPcAlUppACMBlVYZ/nYAlVan/24BlV5f/2v+lV7tAGP/lYqRAB4BlapJAJYBlYppAc7/lbppAf7/lcphAGYBlcp5AE4BlcpRAf7/lQoBAK4BlRqcACwBAADuAHsCAAAPAUMCAAAwAQsCAABSAdMBAABzAZsBAACUAWMBAAC1ASsBAADWAfMAAAD3AbsAAAAYAoQAAAA6AkwAAABbAhQAAAB8Atz/AACDAqT/AABNAoD/AAAWAlz/AADgATj/AAA+Acz+AAAIAaj+AADRAIT+AACbAGD+AABlAD3+AAAvABn+AAD5//X9AADD/9H9AACM/639AABW/4n9AAAi/239AAAB/6X9AADg/t39AAC//hX+AACe/k3+AAB9/oT+AABb/rz+AAA6/vT+AAAZ/iz/AAD4/WT/AADX/Zz/AAC2/dT/AACV/QwAAAB0/UQAAACQ/W4AAADG/ZEAAAD9/bUAAAAz/tgAAABq/vwA"},{"n":"영서초등학교","t":"e","c":[-62883,22789],"p":"FAJY/cQBXfx1/D4Am/7FAQb/fgJg/+wCyP8MA4MCLgGuAVH+","b":[],"d":[-63114,22661,0.5725,0.8199,859,203,4],"g":[-63421,23114,-0.5789,0.8154,64],"y":[-62807,22959,-9612,298,386,0],"f":["FAJY/cQBXfx1/D4Ayv0xAQ==","Av5YAZv+xQEG/34CYP/sAsj/DAODAi4BrgFR/hQCWP0="],"w":"8f02ASH/i/8=","q":"TACqACH/i/8=","o":["4f1MAYz+xgGr/vMB","4f1MAQX9sAA="],"i":"bi4i/kQBjTGV/6T/jUG//4b/jVk4ADACjVnAAR4BjVHY/jcAjVFfACX/jW0dAC3/jX0V/+3/jY2F/t0AjZ3t/13/jY3N/j0Bjb0NAf3+jc1F/9X/jc3l/h0Ajc39/gUAjQ2VAP3+jRHD/x//jRHo/wX/jREOAOr+AADxATv9AADeAf38AADKAb/8AAC1AYb8AACAAa38AABMAdP8AAAXAfn8AADjACD9AACuAEb9AAB6AGz9AABFAJP9AAARALn9AADc/9/9AACo/wb+AABz/yz+AAA//1L+AAAK/3n+AADW/p/+AACh/sX+AABt/uz+AAA4/hL/AABm/az/AAAy/dL/AAD+/Pj/AADJ/B8AAACo/EUAAADd/GoAAAAS/ZAAAABH/bYAAAB8/dsAAACx/QEBAABQ/nIBAACF/pcBAAC1/sIBAADV/voBAAD2/jICAAAX/2oCAAA//50CAABo/9ACAACj/+cCAADd/+ACAAATALwCAABJAJcCAAB+AHICAAC0AE4CAADpACkC"},{"n":"선유고등학교","t":"h","c":[-62748,-27542],"p":"hQJ0AA0Bj/+wAYz+Yv8p/Vb9YgAiAcIC","b":[],"d":[-62596,-27898,-0.5159,0.8566,560,132,5],"g":[-62952,-28197,-0.844,-0.5364,64],"y":[-62707,-27391,-21129,298,468,0],"f":["hQJ0AA0Bj/+wAYz+Yv8p/Ub/VP0=","Iv+O/Vb9YgAiAcIChQJ0AA=="],"w":"Q/97/T3/1f2RAKf+","q":"KQCXAJEAp/4=","o":["LP9s/Zv+UP4=","LP9s/Uz/Of1e/yb9+P+D/Q=="],"i":"jypr/1v9nz7OAIX/n077AKD/n1aS/gkBn1aDADQCn17Q//n+n17BASUAn4r2//H+n6oOAAn/n7oe/6n+n8omACH/n8pWADn/n8qeAGn/nwo+ADn/AABKAmwAAAATAkoAAADbASgAAACkAQcAAABsAeX/AAA1AcP/AAAKAWj/AAAsATH/AABPAfr+AAByAcP+AACGAY/+AAAa/8f9AAD3/v79AADU/jX+AACx/mz+AACO/qP+AABr/tn+AABJ/hD/AAAm/kf/AAAD/n7/AADg/bX/AAC9/ez/AACa/SMAAAB3/VoAAACt/XwAAADl/Z8AAADB/igBAAD4/ksBAAAv/20BAABm/5ABAACd/7IBAADV/9UBAAAMAPcBAABDABoCAACxAF8CAADoAIECAAAdAZsC","v":[-62658,-28013,-5421,280,66]},{"n":"세일중학교","t":"m","c":[-62510,38179],"p":"XwD1/CwA+/wh/db+Ev36/rL/FgPSAGkC2wB5AtIAaQL8AbcBBQLFAd4CPgHtAiAB","b":[],"d":[-62824,37974,0.537,0.8436,337,177,4],"g":[-63100,38168,-0.8429,0.538,64],"y":[-62309,38233,5668,298,318,1],"f":["XwD1/CwA+/zQ/tD9","af4O/kL+Jv4=","3P1k/iH91v4S/fr+oP3Y/w==","xf0SALL/FgPSAGkC2wB5AtIAaQL8AbcBBQLFAd4CPgHtAiABXwD1/A=="],"w":"wf3r/83+Pv8=","q":"yQA2AM3+Pv8=","o":["q/36/zz+3gA=","q/36/xn9Fv8="],"i":"ci3f/RIAcjETABf/ckE/APv+cl03AjcAcl1jAer+clUvAIEBclVc/zUAcoE6/63/cqHK/03/coEK/63/crEi/w0AcsEK/8X/csGa/2X/csEi//X/cgEi/93/chEZ/xP/chFA//r+AAA0ABP9AAD9/zT9AADF/1b9AACO/3j9AABW/5r9AAAf/7z9AADn/t39AADS/Yb+AACa/aj+AABj/cr+AAAw/fD+AABL/Sf/AABu/V7/AACR/ZX/AAD6/TkAAAAd/nAAAABA/qcAAABj/t4AAACG/hQBAACp/ksBAADM/oIBAADv/rkBAAAS//ABAAA1/yYCAABY/10CAAB7/5QCAACe/8sCAADG/+4CAAD9/80CAAA1AKsCAABtAIoCAAClAGgCAADcAEcCAAAUASYCAABMAQQCAACEAeMBAAC7AcIBAADzAaABAAAtApABAABkAm4BAACbAksBAADPAiYBAACzAu4AAACRArcAAABvAoAAAABNAkgA"},{"n":"금나래초등학교","t":"e","c":[-62137,56279],"p":"yQB6/b79hf4J/38CRAKNAf4Anv0=","b":[],"d":[-62113,56440,0.3499,0.9368,662,240,4],"g":[-62163,55711,-0.324,-0.9461,64],"y":[-62027,56629,18732,146,400,0],"f":["yQB6/QYAvf0=","xf/T/b79hf4J/38CRAKNAf4Anv3JAHr9"],"w":"7P/Z/d8Anv39AMv9KgF//lcBMgAdAK0A","q":"bgBeAR0ArQA=","o":["4//A/eT+F/4=","4//A/cYAcf3fAIL9"],"i":"xTDK/+IAxUCY//IAxVAtAYAAxVBT/xQBxViKAakBxVArAZYAxWSWATIAxXRmAWIAxYTG/iIBxZSWAer/xYSu/iIBxbSW/sIAxcSOAKoAxcTWAJIAxcS+AJIAxQTuAJIA6RAB/xwB6RAs/wwB6RBX//wA6RCC/+wAAACz//P9AAB2/wj+AAAf/mP/AAAz/qH/AABH/t7/AABc/hwAAABw/loAAACE/pgAAAAxAcUBAABvAbIBAACuAaABAADsAY4BAAAkAngBAACYAcf/AACEAYn/AABwAUz/AABcAQ7/"},{"n":"영남중학교","t":"m","c":[-62092,12602],"p":"Ev7QAPP9xAI7/vUCFQNTAYwB7/wl/kn+9v1l/tf9aP4n/a7+Q/2S/z39ZwBk/eIA","b":[],"d":[-62200,12187,0.3697,0.9292,640,132,4],"g":[-62612,12190,-0.3294,-0.9442,64],"y":[-62116,12686,19494,298,326,1],"f":["Ev7QAPP9xAI7/vUCFQNTAYwB7/wl/kn+Fv5S/g==","1v1p/if9rv5D/ZL/Pf1nAGT94gAS/tAA"],"w":"/v11/mf+5P6Z/23+","q":"6P9UAJn/bf4=","o":["9f1c/tv9Xv41/aD+K/22/i790/4=","9f1c/if+Pv7q/vH9"],"i":"2yjS/Yn+9zBx/yr/90BB/z7/91AxAOv+91C6/oD/91gVAScB91ie/70B94T3/+f+96QPAOf+94TPAP/+97S3ALf+98Tf///+98SX/xf/98RXAM/+9wRvAM/+9xAKAEX+9xA1ADT+9xBfACP+9xCKABL+AAAn/sYAAAAm/gYBAAAi/kcBAAAe/ogBAAAa/skBAAAW/goCAAAS/ksCAAAO/owCAAAd/sMCAABV/tMCAACT/r4CAADR/qkCAAAO/5UCAABM/4ACAACJ/2sCAADH/1YCAAAFAEICAABCAC0CAACAABgCAAC9AAMCAAD7AO8BAAA5AdoBAAB2AcUBAAC0AbABAADxAZwBAAAvAocBAABtAnIBAACqAl0BAADoAkkBAADmAhUBAADRAtgAAAC7ApoAAACmAl0AAACQAiAAAAB7AuL/AABlAqX/AABQAmf/AAA6Air/AAAlAu3+AAAQAq/+AAD6AXL+AADlATX+AADPAff9AAC6Abr9AACkAX39AACPAT/9","v":[-62225,12126,3786,320,66]},{"n":"신영초등학교","t":"e","c":[-62075,9388],"p":"A/2a/xv/FQN0AtwAjwJtAGEB0/w=","b":[],"d":[-62188,9081,0.5357,0.8444,1080,240,4],"g":[-62099,8815,-0.5363,-0.844,64],"y":[-62033,9373,-10054,288,468,0],"f":["A/2a/xv/FQN0AtwAjwJtAGEB0/wFALH9","y//W/QP9mv8="],"w":"8f/S/RcBNf1iAa39lv/Y/g==","q":"KgDx/5b/2P4=","o":["4/+8/f/+TP4=","4/+8/ccAKv0="],"i":"cTFe/zP/cUEy/0//cVnU/4gBcVm/AVIAcVGV/pH/cVnS/3MBcW0SATz+cX0uAuL/cY1rAWv+cY0L/hsAcc07ASP+cc1TATv+cc07/mMAcQ0r/yv/cRFb/qb/cRHP/lz/cRH2/kP/AACpAPABAADfAMwBAAAWAagBAABMAYQBAACCAWABAAC4ATwBAADuARgBAAAlAvQAAABbAtAAAABtApQAAABuAlUAAABaAhcAAAAxApz/AAAdAl7/AAAJAiD/AAD1AeL+AADgAaX+AADMAWf+AAC4ASn+AACkAev9AACPAa39AAB7AXD9AABnATL9AABQAfr8AAC+/p3+AACH/sD+AABQ/uL+AAAa/gX/AADj/Sj/AACs/Uv/"},{"n":"가산초등학교","t":"e","c":[-61851,34223],"p":"MgDoAS0BvgFcAZsBfQHo/xYBO/4DASj+uwAl/kz+i/44/qn+Hv/zAaf/yQE=","b":[-61558,34283,2],"d":[-61986,34086,0.2471,0.969,203,240,4],"g":[-62275,33999,-0.9646,0.2638,64],"y":[-61810,34382,-28921,160,243,0],"f":["MgDoAS0BvgFcAZsBfQHo/xYBO/4DASj+uwAl/kz+i/44/qn+T/7//g==","Yf5B/x7/8wGn/8kBMgDoAQ=="],"w":"af4b/9P+ggA8/3MAS/9kAFr/VQB8/4P/","q":"KQCfAHz/g/8=","o":["T/4i/5b+JwA=","T/4i/y/+r/4+/pb+X/5//rj+cP4="],"i":"rixc/tv+ozDy/8X/o0AkALn/o1Sp/1sBo1ypAOP/o1z0AAcBo1zfAAgBo2hY/60Ao3h4AHX/o4gAALUBo5iI/w0Bo4hw//UAo7hgAJ0Bo8gAAKX/o8jQ/6X/o8hIAI3/owi4/6X/AABQAMsBAACRAMABAADRALUBAAARAasBAABFAYoBAABKAUkBAABPAQgBAAABAUr+AADFAD3+AACFAEb+AABFAFH+AAAFAFv+AADF/2b+AACF/3D+AABF/3v+AAAE/4X+AADE/pD+AACE/pv+AABU/rX+AADd/qsAAADu/ukAAAD//igBAAAQ/2cBAAAh/6UBAAA9/9EBAAB7/74BAAC6/7UB"},{"n":"양화중학교","t":"m","c":[-61757,-11831],"p":"2P6+/2/+7gGbAYYCZwKm/or9vv04/XH/","b":[-62187,-12221,2],"d":[-61637,-12061,-0.2125,0.9772,536,190,4],"g":[-61188,-11953,0.9796,0.2011,64],"y":[-61671,-11650,-17851,298,378,0],"f":["gv6HAW/+7gGbAYYCMgKn/w==","QAJk/2cCpv6K/b79OP1v/w=="],"w":"JwKC/3UAJv8=","q":"VgC1AHUAJv8=","o":["QgKH/2wCuv5lAqb+RwKg/g==","QgKH/wwCkAA="],"i":"fCMgAlD/dD/RAIj/dE8EAZP/dFcv/7ABdFf5ABQCdF+y/1b/dF98Abr/dIuYAG7/dKsIAFb/dIs4AFb/dLvY/z7/dMvw/1b/dMsoAZ7/dMsgAFb/dAtI/z7/dB8PABX/dB88AB7/AADw/rv/AADl/vv/AADZ/jsAAADN/nsAAADB/rsAAAC1/voAAACp/joBAACd/noBAACR/roBAACq/uEBAADq/u0BAAAq//kBAABq/wQCAACq/xACAADp/xwCAAApACgCAABpADQCAACpAEACAADpAEwCAAApAVgCAABpAWQCAACPAUkCAACcAQoCAACpAcoBAAC2AYoBAADDAUsBAADQAQsBAADeAcsAAAASAs3/AAA5Ag7/AABGAs7+AAAgArH+AADgAaX+AACh/zr+AABh/y7+AAAh/yL+AADh/hb+AACh/gr+AABh/v79AAAh/vL9AADh/ef9AACh/dv9AAB6/ZX+AABu/dX+AABi/RX/AABW/VT/"},{"n":"꿈나래어린이집","t":"k","c":[-61063,59909],"p":"FAGV/yEAjv8iAFj/Df9P/wT/iwAMAZoA","b":[],"d":[-61174,59903,0.0039,1.0,237,147,2],"g":[-61313,59957,-0.9996,-0.0299,30],"y":0,"f":["FAGV/yEAjv8iAFj/Df9P/wf/HwA=","Bv9CAAT/iwDc/5EA","7/+SAAwBmgAUAZX/"],"w":"GP8xAJH/BwA=","q":"","o":["/f4wAPr+igCt/5AA","/f4wAAP/Xv8T/1D/Mf9R/w=="],"i":"7Cso/1AAA2AkAD8AA3Dc/ycAA5CU/28AA7BM/28AA8Bk/1cAA8DE/1cAA8AMAA8AAwBM/1cAAADdAKz/AACcAKr/AABbAKj/AAB3/3YAAAC4/3gAAAA6AHwAAAB7AH4AAAC8AIAAAAD1AHoAAAD3ADkAAAD5APj/AAD7ALf/"},{"n":"문일중·고등학교","t":"h","c":[-60355,65936],"p":"wQOQ/h8D4PzWAbf7TwHE+gAB1Pl3/+L7CP6c/cH9Zf5X/W7+XP0K/5j8Ef/v+z3/TfzbAMj7CwGA/WsFOf/vA0oBDwOrAhgDqgOzAbsDTgHGAy//JwMp/ysDvv6/A8P+xgPB/g==","b":[-61013,66767,1,-59949,64945,2],"d":[-59703,66063,-0.9335,-0.3585,709,240,5],"g":[-59413,65726,0.0686,-0.9976,64],"y":[-60186,65824,11962,296,298,0],"f":["wQOQ/h8D4PzWAbf7TwHE+gAB1Pl3/+L7CP6c/cH9Zf5X/W7+XP0K/5j8Ef/v+z3/TfzbAMj7CwGA/WsFOf/vA0oBDwOrAhgDqgOzAbsDTgHGA0f/","iwMs/ycDKf8rA77+vwPD/g=="],"w":"rQNA/yIDNP8TAyX/BAM0/4ACegA=","q":"qQCQ/4ACegA=","o":["rgMl/zYDIP8oAxD/KwPJ/kcDyP4=","rgMl/8YDK//BAxsA"],"i":"DDvjAdz/DEv2Aav/DF/EAbf+DF9sADD+DFflAPAADFeN/2kADIOYAXwADKOAAcQADLMQAlz/DMOwAUwADMNoAfQADMMoAhT/DAP4AYz/ERs8Ah4BAADRAdP7AACsAZ37AACNAWX7AABtASz7AABOAfP6AAAyAbj6AAAeAXv6AAAJAT36AADzAA/6AADMAEP6AAClAHf6AAB+AKv6AABXAN/6AAAwABP7AAAJAEf7AADi/3v7AAC7/7D7AACV/+T7AABs/xb8AAAI/uP9AADz/SD+AADd/V3+AACu/X/+AABw/Yf+AABy/cj+AAB0/Qn/AABC/SP/AAAB/SX/AADA/Cj/AACA/DD/AABB/EH/AAAN/Fj/AAAc/Jf/AAAq/Nf/AAA5/BYAAABH/FUAAABV/JUAAABk/NQAAAA6/PsAAAD9+xEBAAD3+0ABAAAP/H0BAAAm/LkBAAA+/PYBAABW/DICAABu/G8C"},{"n":"영등포초등학교","t":"e","c":[-59748,-4411],"p":"xwEz/9QAIv3S/OL+tfwy/zX+JAMo/5UCngDRARwEKgBvA4f+","b":[-59166,-4293,2],"d":[-59966,-4523,0.4266,0.9044,946,119,3],"g":[-59653,-3913,0.4645,0.8856,64],"y":[-59874,-4183,20075,298,468,0],"f":["xwEz/9QAIv3S/OL+tfwy/zX+JAMo/5UCQAACAg==","fQDiARwEKgBvA4f+xwEz/w=="],"w":"VgDiASv/m/8=","q":"gv/kACv/m/8=","o":["YwD6AVUBhAE=","YwD6AXT/eAI="],"i":"HTHM/gQAHUH7/u7/HVEHAFP/HVH5/UgAHVkLAYEBHVn9/nYCHWVo/oECHXW9AAL/HYXVAEr/HYUFAar/Hbmd/3r/HcVt/5L/HcXN/2L/HcWV/vL/HQXd/tr/AAC1AUP/AACZAQj/AAB+Ac3+AABjAZL+AABIAVf+AAAsARz+AAARAeH9AAD2AKb9AADbAGv9AAC2AEr9AAB6AGT9AAA/AH79AAADAJj9AADI/7L9AACM/8z9AABQ/+b9AAAV/wD+AADZ/hr+AACe/jT+AABi/k7+AAAn/mj+AADr/YL+AACv/Zz+AAB0/bb+AAA4/dD+AAD9/Or+AADY/Bn/AADd/Fb/AAD0/JP/AAAL/c//AAAi/QwAAAA5/UkAAABQ/YYAAAB+/f8AAACV/TwBAACs/XkBAADD/bYBAADa/fIBAADx/S8CAAAI/mwCAAAg/qkCAAA3/uUCAABg/u8CAACY/s4CAADQ/q0CAAAI/4wC"},{"n":"당산서중학교","t":"m","c":[-59522,-25719],"p":"+wLZ/qf/zPzz/AIBeQA1A/kB0ADOAbAA","b":[-59924,-25756,2],"d":[-59409,-26168,-0.5344,0.8452,717,240,4],"g":[-60016,-25282,-0.5292,0.8485,64],"y":[-59544,-25474,10067,298,340,0],"f":["+wLZ/qf/zPzz/AIB9f2jAQ==","L/7IAXkANQP5AdAAzgGwAPsC2f4="],"w":"G/6mAWoASv4=","q":"6v/1AGoASv4=","o":["Df69AfL+TAI=","Df69ASj9LgE="],"i":"lC5N/sABkD6VAOf/kE7BAAMAkF5BAWIAkF7c/4D/kFb4/2oCkFaT/okBkIJL/1T/kKKT/zz/kIJ7/yT/kLJrALT/kMLz/4T/kMIz/4T/kMILAIT/kAIb/5z/kB51/7X9kB6c/839kB7D/+b9kB4RABf+kB6sAHr+kB76AKv+AAAaAmr+AADjAUj+AACrASb+AAB0AQT+AACXAHz9AABfAFn9AAAoADf9AADx/xX9AAC5//P8AAAp/739AAAG//T9AADj/iv+AADA/mH+AACd/pj+AAB5/s/+AABW/gX/AAAz/jz/AAAQ/nP/AADt/an/AADK/eD/AACn/RcAAACE/U0AAABg/YQAAAA9/bsAAAAa/fIAAABC/RcBAADn/X8BAACN/uYBAADE/ggCAAD7/isCAAAy/00CAABq/28CAACh/5ICAADY/7QCAAAPANcCAABGAPkCAAB5AAkDAACbANICAAC+AJoCAADgAGMCAAADASwCAAAlAfUBAABIAb4BAABqAYcBAACNAVABAACvARkB"},{"n":"문백초등학교","t":"e","c":[-59524,68564],"p":"Bv1H/wP+CQJuAicBjQI6Aa8CGgG9AvMAxAKzAJQC5v+uAlT/fwLl/p0BN/7PABP+JQAW/g==","b":[-60072,68529,2],"d":[-59539,68709,-0.2167,-0.9762,883,240,4],"g":[-59258,68930,0.1958,0.9807,64],"y":[-59564,68434,-13524,236,363,0],"f":["Bv1H/wP+CQLoAHUB","LAFoAW4CJwGNAjoBrwIaAb0C8wDEArMAlALm/64CVP9/AuX+nQE3/s8AE/4lABb+Bv1H/w=="],"w":"BgFdAVb+bwE4/vcAR/7oAO7/hAA=","q":"2P9+/+7/hAA=","o":["DAF3ARUCQwE=","DAF3AQMArQE="],"i":"gCAyAUMBjjg8AEYAjkhvADsAjljpAD0AjlDH/r/+jlB/AF3+jlg0/4kAjmyuABMBjnyG/oMAjoxuAdv/jpx2/4v+joxu/vP/jrxW/pP/jsyG/lMAjsxWAXv/jsw+AQP/jgweAGsAjhh1AGEAAAAv/XL/AABF/a//AABb/ez/AABw/SkAAACG/WYAAACc/aQAAACy/eEAAADI/R4BAADe/VsBAAD0/ZgBAAAK/tYBAAA5/uYBAAB5/tkBAAC5/swBAAD4/sABAAA4/7MBAAB4/6YBAAC4/5kBAAD3/40BAAA3AIABAAB2AUABAAC2ATQBAAD1AScBAAA1AhoBAAB1AhABAAChAvsAAACrArsAAACfAnwAAACQAj0AAACBAv3/AACDAr7/AACOAn7/AACLAj//AAByAgP/AABFAtb+AAARAq/+AADeAYf+AABwAUj+AAAwATz+AADwADH+AACvACv+AABvAC3+AAAuAC7+AADx/0T+AAC0/1v+AAA6/4n+"},{"n":"문성초등학교","t":"e","c":[-59344,38069],"p":"ZAII/mL+e/1E/oT92v1oAs7/gALsAGwC8AEfAfQBCQHcAXUAVQKX/2sCpf4=","b":[],"d":[-59318,38057,-0.5244,0.8514,881,240,4],"g":[-58893,38414,0.7883,0.6153,64],"y":[-59478,38393,-17582,220,348,0],"f":["ZAII/mL+e/1E/oT92v1oAs7/gALsAGwCrgF0AQ==","2AE+AfABHwH0AQkB3AF1AFUCl/9rAqX+ZAII/g=="],"w":"tQFOARMA//8=","q":"ev9EARMA//8=","o":["ygFeAe8BLwH6ARQB5AGAAO8BZQA=","ygFeASQBMwI="],"i":"UCLPASUBhj+n/1UAhk90/0wAhld7/v4BhlcjAE4Chl/R/jkAhl95AIkAhmsS/xsAhnsaAGMAhovyACMBhptC/zMAhovaAJsBhrs6/jMAhstKAHsAhstiAHsAhsvS/0sAhgtKAGMAAACq/p39AABp/pT9AABW/sj9AABR/gn+AABL/kn+AABG/or+AABA/sv+AAA7/gz/AAA2/k3/AAAw/o3/AAAr/s7/AAAl/g8AAAAg/lAAAAAa/pAAAAAV/tEAAAAP/hIBAAAK/lMBAAD5/RUCAAD4/VICAAA5/lUCAAB6/lgCAAC7/lsCAAD8/l4CAAA9/2ECAAB+/2QCAAC//2cCAAD//2QCAABAAGACAADCAFYCAAD1ADkCAAAdAQYCAABFAdIBAABtAZ8BAADaAQEBAADQAcEAAADaAUYAAAD5AQ0AAAAZAtT/AAA4Apv/AABCAlv/AABIAhv/AABOAtr+AABTApn+AABQAlj+"},{"n":"당서초등학교","t":"e","c":[-58797,-25301],"p":"Kv8v/6r9lgFJ/5cClv+eAuP/fwJfApr+KwA6/QH/Df8=","b":[],"d":[-58778,-25456,-0.5267,0.8501,536,240,4],"g":[-59281,-24824,-0.5259,0.8505,64],"y":[-58925,-25079,-5546,273,298,0],"f":["Kv8v/6r9lgH+/csB","Of7vAUn/lwKW/54C4/9/Al8Cmv4rADr9Af8N/yr/L/8="],"w":"Jf7OAQwAcP8=","q":"gP/eAAwAcP8=","o":["F/7lAfz+cwI=","F/7lAbH9pgGt/ZEB7P0rAQ=="],"i":"ly4F/qYBlj4pAM7/lk5VAOn/lloPABACllrSANYAllIu/uYAlloCAAAClm6i/2L/ln5a/0r/lo6qACIAlp6SAPL/lo7yAFIAlr5iAML/ls56AAoAls5iANr/ls6qAAoAlg4KAYIAlh48//X+lh5j/w3/lh7Y/1X/AABA/zf/AADo/V8BAADS/ZMBAADn/j4CAAAe/2ACAABW/4ACAACX/4QCAACBAFoBAACkACMBAADHAOwAAADqALUAAACZAaP/AAC8AW3/AAAtApf+AAD2AXX+AAC/AVP+AACIATD+AABRAQ7+AAAaAev9AADjAMn9AACsAKb9AAB0AIT9AAA9AGH9AAAh/wb/"},{"n":"독산초등학교","t":"e","c":[-58735,48413],"p":"0QF4/bwBZf2h/lj9V/5NAFH+TQBg/k4ALv5yAjz+gAI8AcQCWgGmAg==","b":[-59053,48482,2],"d":[-58692,48165,-0.0988,0.9951,719,240,4],"g":[-59124,48128,-0.9952,-0.0977,64],"y":[-58656,48475,-16698,266,288,0],"f":["0QF4/bwBZf2h/lj9fv7A/g==","d/4F/1f+TQBR/k0AYP5OAC7+cgI8/oACPAHEAloBpgLRAXj9"],"w":"jP7k/ioAFf8=","q":"TwA+ACoAFf8=","o":["cv7i/lf+7/8=","cv7i/ov+1f0="],"i":"wCuK/if/vz9nAEf/v0+bAEz/v1eC/z4Bv1flAGEBv18cAT3/v1eK/ysBv2v2/2D+v3tO/0gBv4s2/2j/v5tGAXgBv4se/1gAv7se/xAAv8s2/zj/v8uOAYD/v8se/+D/vwv+ADj/AABU/t0BAABO/h4CAABI/l4CAAB9/m4CAAC+/nQCAAD//nkCAAA//38CAACA/4UCAADB/4oCAAACAJACAABCAJYCAACDAJsCAADEAKECAAAFAacCAABAAZ4CAABJAV8CAABOAR4CAABUAd0BAABaAZ0BAABgAVwBAABmARsBAABrAdoAAABxAZoAAAB3AVkAAAC3AZH9AACIAXz9AABHAXv9AAAGAXr9AADFAHn9AACEAHj9AAC9/nD9AACx/qv9AACr/uz9AACl/iz+AACe/m3+AACY/q7+AACF/nD/AAB+/rD/AAB4/vH/AABy/jIA"},{"n":"대동초등학교","t":"e","c":[-58432,17221],"p":"twC//HoAsvzg/HT/yv3kAAn/+AJr/+cCqv8/Ax4DjAA=","b":[-58282,16777,2],"d":[-58704,16929,0.6075,0.7943,899,174,4],"g":[-58737,16702,-0.6076,-0.7943,64],"y":[-58529,17304,6531,298,356,0],"f":["twC//HoAsvzr/uT9","tP4O/uD8dP/K/eQACf/4Amv/5wKq/z8DHgOMALcAv/w="],"w":"2v4H/hAAXf1bAMb9WwDV/fj+5v4=","q":"n/9TAPj+5v4=","o":["yv7y/fP9lf4=","yv7y/aD/Tf0="],"i":"qjHS/kf/qkGo/mf/ql0ZAUcAql0NAOn+qlUw/70BqlUk/l8AqmHg/3r+qnH4/6r+qoGQ/lL/qpFAAAr/qoHA/iL/qrFI/oL/qsEY/rL/qsHQ/eL/qsHo/cr/qgHo/RIAqhGq/ev/qhHP/c//qhGF/kP/AADu/zz9AAC7/2P9AAAe/p/+AADq/cb+AAC2/e7+AACD/RX/AABP/T3/AAAb/WT/AAAQ/ZP/AAAz/cr/AABW/QEAAAB5/TgAAACc/W4AAAC//aUAAADh/dwAAAAD/hQBAAAk/kwBAABG/oQBAABn/rsBAACI/vMBAACq/isCAADL/mMCAADt/poCAAAO/9ICAABI/9UCAACC/98CAACo/xMDAADZ//wCAAAMANQCAABAAKwCAABzAIQCAACmAFwCAADZADQCAAANAQwCAABAAeQBAABzAbwBAACmAZQBAADZAWwBAAANAkQBAABAAhwBAAAlAi7/AAACAvf+AADsAD/9AADJAAj9"},{"n":"도신초등학교","t":"e","c":[-57780,11313],"p":"JAC//c7/iPyF/8T8BP0s//n+SQEQAQEDCwMgAfn/8v0=","b":[-58085,10820,2],"d":[-57596,11212,-0.7299,0.6835,1036,109,4],"g":[-57889,10474,-0.6527,-0.7576,64],"y":[-57814,11397,7526,250,468,0],"f":["JAC//c7/iPyt/6P8","ef/Q/AT9LP/5/kkBEAEBAwsDIAH5//L9JAC//Q=="],"w":"nv/H/Pn/Yv3b/wf+gf9h/q4ApP8=","q":"3v9UAK4ApP8=","o":["jf+y/N/+V/0=","jf+y/Lr/i/zL/4388/8e/Q=="],"i":"6z1XAIL/6000AFz/611iAXYA61Xm/9oB61VZ/jIA611NAX0A62Eg/qj/63GEAWgB64EU/4D+64FE/1D+67HMASAB68Hk/rD+68EMAcgB68GcAVAB6wGk/5gB6x3UANP/6x3zAPX/6x2RAZ0A6x3vAQEBAAD2/m/9AADH/pz9AACY/sn9AABp/vb9AAA7/iP+AAB//df+AABQ/QT/AAAq/TL/AABW/WH/AACC/ZH/AACu/cH/AADb/fD/AAAH/iAAAAAz/lAAAABf/oAAAACL/q8AAAC3/t8AAADj/g8BAAAQ/z4BAABD/2cBAAB1/5ABAACn/7kBAAALAAwCAABwAF4CAACAAoMBAACwAlYBAADfAikBAADGAvsAAACZAswAAABsAp0AAAA/Am8AAAASAkAAAADkAREAAAC3AeL/AACKAbT/AABdAYX/AAAwAVb/AAADASf/AADVAPj+"},{"n":"영원초등학교","t":"e","c":[-56472,-1877],"p":"vv0c/8j+zwFJ/wsCof/yAan/DgKi//EByQCgAUkCKAFkAvsAmgCb/Q==","b":[],"d":[-56787,-1984,0.4555,0.8903,274,240,4],"g":[-56600,-1370,0.2778,0.9606,64],"y":[-56332,-1630,19602,116,386,0],"f":["vv0c/8j+zwFJ/wsCX/8FAg==","ov/0Aan/DgKi//EByQCgAUkCKAFkAvsAmgCb/b79HP8="],"w":"e//qAZb+vAB4/nEAeP5iAMv+of8=","q":"jAD3ALT+6QB4/nEAeP5iAMv+of8=","o":["g/8EAp///AGr/xMCpf/+Ab7/9AFOAMwB","g/8EAkn/EwLc/uABvP7IAab+kAE="],"i":"uCBA/+kB/jBXAHcA/kCIAGQA/lA5ASgA/liYARAB/lje/8YB/lA6AT0A/mTuACMA/nS2/7MA/oQm/7sB/pSG/7MA/oS+ADsA/rT2/osB/sQWAJsA/sRu/8sA/sRW/8sA/gSe/8sANBFq/tj/NBGT/sP/AADn/UP/AAD+/YD/AAAV/rz/AAAt/vn/AABE/jYAAABc/nIAAACK/usAAACi/igBAAC5/mUBAADQ/qEBAAD7/swBAAAvALIBAABuAKABAACtAI8BAADrAH0BAAApAWkBAABnAVYBAAClAUIBAADjAS8BAAAhAhwBAABDAvIAAAAlArgAAAAHAn8AAACrAdL/AACNAZn/AABvAV//AABQASb/AACaAM39AABpAND9AAAvAO79AAD2/wz+AAC8/yr+AACD/0n+AABJ/2f+AAAQ/4X+AADW/qP+AACd/sL+AABj/uD+AAAq/v7+AADw/Rz/"},{"n":"영림초등학교","t":"e","c":[-56026,24125],"p":"gAAMAhkBLAE6AskBygK8AOoAh/86Af3+H/+c/X39GgA=","b":[],"d":[-56050,24292,0.5459,-0.8378,417,240,4],"g":[-55999,24584,-0.543,0.8398,64],"y":[-55818,24183,-21302,130,446,0],"f":["gAAMAhkBLAEWArUB","TgKjAcoCvADqAIf/OgH9/h//nP1L/uD+","+P1e/339GgD+/7gB","OADdAYAADAI="],"w":"JQC7AWMA6wDv/5wA","q":"0AA6AO//nAA=","o":["FgDSAXsAFALPAJkB","FgDSATP/QAE="],"i":"ii5WAMcBkzZ/ALwAk0ZTAKAAk1ab/x8Ak1ZwAUQBk14xADH/k14FAlYAk2qtAPwAk3rV/1QAk4oV/5T/k5pd/wwAk4pF/0z/k7qN/9T+k8q9/zwAk8o1AJwAk8ql/zwAkwot/9z/AACLANIBAACvAJ0BAADUAGcBAAD4ADEBAABbAlcBAAB6Ah4BAACZAuUAAADeAJz/AADjAGP/AAAEASv/AAAJAfr+AADSANb+AACcALL+AABmAI/+AAAvAGv+AAD5/0j+AADD/yT+AABK/oEAAABsAOIB"},{"n":"영중초등학교","t":"e","c":[-54940,-16306],"p":"k/1DAXP9KAKwAQED3wHfAhgCvABEAqf9YAGA/WcBV/1eAX79hP7e/HT+7fw=","b":[-54523,-15963,2],"d":[-54892,-16512,-0.2077,0.9782,873,159,4],"g":[-54797,-16994,0.2137,-0.9769,64],"y":[-54948,-16222,-17800,258,370,1],"f":["k/1DAXP9KAKwAQED3wHfAhgCvAAfAjAA","JALa/0QCp/1gAYD9ZwFX/V4Bfv2xAFj9","bgBJ/YT+3vx0/u38k/1DAQ=="],"w":"jABi/TkBxP1IAdP9/AEd/+0Bhv/eAZX/LQA//w==","q":"+P9UAC0AP/8=","o":["kQBI/Yr/Df0=","kQBI/V8BdP1mAVj9ZQFg/Q=="],"i":"dCdZAGj9eD+9/1L/eE/w/13/eFfg/ioBeFehAIoBeF9P/x7/eFfr/hgBeGsTAI4BeHsj/0YBeIur/jb/eJtzAI4BeIuTAfb/eLsbAb4BeMuT/q7/eMt7AW4AeMurAa7/eAvL/zb/AACn/WUBAACe/aUBAACV/eYBAACf/RgCAADf/SUCAAAf/jICAABe/j8CAACe/ksCAADe/lgCAAAe/2UCAACd/34CAADd/4sCAAAcAJgCAABcAKUCAACcALECAADcAL4CAADJAcUCAADQAYUCAADXAUQCAADeAQMCAADkAcMBAAAOAr3/AAARAnz/AAAVAjv/AAAZAvr+AAAcArn+AAAgAnj+AAAjAjf+AAAnAvb9AAAlArr9AADlAa/9AAClAaT9AABlAZn9AAAmAYr9AAAoAFL9AADo/0X9AACp/zf9AABp/yn9AAAq/xv9AADq/g39AACr/v/8AACE/hj9AAB3/lf9AABq/pf9AABd/tf9AABQ/hb+"},{"n":"시흥초등학교","t":"e","c":[-54568,59991],"p":"T/3IAGv91wCL/iUBsP5oAZr+DQK5/g0Cuv4EAmH/IQLF/0sC6wCcAnYBpwLXAaMC7wEsAmoCLAJzAuAB5ALdAcYCpAAIA57/EQMc/4P/5/2q/3X9Of4B/Zf9zP1O/Zf+6fwuAA==","b":[-54147,60237,2],"d":[-54463,59737,-0.3406,0.9402,1279,171,4],"g":[-54689,59329,0.2995,-0.9541,64],"y":[-54655,60038,-19184,298,400,0],"f":["T/3IAGv91wDz/fwA","DP4DAYv+JQGw/mgBmv4NArn+DQK6/gQCYf8hAsX/SwLrAJwCdgGnAtcBowLvASwCagIsAnMC4AHkAt0BxgKkAAgDnv8RAxz/g//n/ar/df2o/3T9","Zv9f/Tn+Af2X/cz9Tv2X/un8LgDu/DUA","Ef1qAE/9yAA="],"w":"gv97/Tj+rP38/ST+Kf5C/mUADv8=","q":"qf8vAGUADv8=","o":["iv9h/Yn+EP0=","iv9h/af/af2m/4H9if/X/Zz/5f3x/wL+"],"i":"HT8IACj/HU/X/xb/HVdW/vwAHVcpAKUBHV/7AGL/HVdl/uwAHWtUAbv/HXuZAbn/HYtpARkAHYtR/in/Hb/BAEH/Hcs5AXH/HcuBAYn/Hcs5AZEAHQtpAYn/HR8tAVz/AAB7/cMAAAC6/dQAAAA3/vYAAACo/ikBAADH/mIBAADA/qMBAAC4/uMBAADu/vQBAAAu/wACAABt/wwCAACp/yUCAADm/zsCAAAlAE0CAABkAF4CAACiAG8CAADhAIACAAAhAYgCAABiAY4CAACjAY0CAADKAWwCAADWAS0CAAAKAhQCAABLAhQCAABcAt0BAACRAscBAADJAr0BAADCAnwBAAC8AjsBAAC2AvsAAACwAroAAAC4AnoAAADHAjsAAADXAvz/AADnAr3/AAD3Ajz/AADJAh3/AACMAgj/AABOAvP+AAARAt7+AADTAcn+AACWAbT+AABYAZ/+AADdAHX+AACfAGH+AABiAEz+AAAkADf+"},{"n":"백산초등학교","t":"e","c":[-54468,68673],"p":"x/44Ag4CbwKDAlECdAIaAmICHgL0AX4A6gGBADQBzv1o/5j9qP2X/ZT9n/0=","b":[-54293,69086,2],"d":[-54409,68855,-0.2565,-0.9665,711,125,4],"g":[-53999,68723,0.9668,-0.2554,64],"y":[-54490,68592,18302,228,423,0],"f":["x/44Ag4CbwKDAlECdAIaAmICHgL0AX4A6gGBAN4BVAA=","zQERADQBzv1o/5j9qP2X/ZT9n/3H/jgC"],"w":"xAE3ADgAqQA=","q":"6v+v/zgAqQA=","o":["3gEwAJoBK/8=","3gEwAO4BagD8AXwAKwIpAQ=="],"i":"qCTOAW4AqTji/4sAqUiw/5gAqVCqAIb+qVCv/g3/qVgp/9kAqVCnAJz+qWS0/icBqXQcAJ/+qYTs/5/+qZRkAIf+qYQ0AIf+qbT0AFf+qcTs/68AqcSM/8cAqcQs/+f+qQTU/68AqRgH//UAAAC4/cz9AADJ/Qv+AADZ/Ur+AADp/Yj+AAD6/cf+AAAK/gb/AACv/nsBAAC//roBAADP/vkBAADx/iMCAAAy/ycCAABz/ysCAAD1/zQCAAA2ADgCAAB3ADwCAAC3AEECAAD4AEUCAAA5AUkCAAB6AU4CAAC7AVICAAD8AVYCAAA7AksCAABYAjQCAAA/AvsBAAAvArwBAAAeAn0BAAAOAj4BAAD9Af8AAADsAcEAAADTAYcAAAA+AVL+AAAtARP+AAAQAeL9AADQANv9AACPANP9AABOAMv9AAAOAMT9AADN/7z9AACN/7X9AABM/7D9AAAL/7D9AADK/rD9AACJ/q/9AABI/q/9AAAH/q/9AADG/a/9"},{"n":"시흥중학교","t":"m","c":[-54099,69945],"p":"eAJoAr8B/f1r/Z39OP7fADD+NwLi/xcCQwAsAg==","b":[-53647,70263,2],"d":[-54125,69896,-0.0491,0.9988,762,240,4],"g":[-54674,69685,-0.971,0.2391,64],"y":[-54174,70201,15266,258,356,0],"f":["eAJoAr8B/f1r/Z39uf3b/g==","yf0e/zj+3wAw/jcC4v8XAkMALAJ4AmgC"],"w":"0/34/mH+v/9w/s7/5f/c/w==","q":"tf8AAeX/3P8=","o":["uP3+/vj9BAA=","uP3+/nf9+P0="],"i":"nSzL/cj+4z+K/w4A409W/wwA41+dAP7/41eFABYC41fN/gIC41+VABIA44MrAW0A46MrAc0A44MrARUB47ND/m0A48M7APX/48NTAPX/48NrAPX/4wMjAPX/AABWAi8CAABLAu8BAABBAq8BAAA3Am4BAAAsAi4BAAAiAu4AAAAXAq4AAAANAm4AAAACAi4AAAD4Ae7/AADtAa3/AADjAW3/AADYAS3/AADOAe3+AADEAa3+AAC5AW3+AACvASz+AACDARD+AABCAQr+AAACAQX+AADBAP/9AACAAPr9AAA/APT9AAD+/+79AAC+/+n9AAB9/+P9AAA8/939AAD7/tj9AAC7/tL9AAB6/s39AAA5/sf9AAD4/cH9AAC4/bz9AACO/cr9AACe/Qn+AACu/Uj+AAC9/Yj+AAD7/YT/AAAL/sP/AAAa/gIAAAAq/kEAAABJ/sAAAABJ/gQCAABw/hoCAACx/hUCAADy/hAC"},{"n":"금천고등학교","t":"h","c":[-53904,71007],"p":"uQFO/rYBSP5//wz+H//3/W39F/5Q/bf+Qf22/hj9VgAP/VUAGP1WAPv8cwF+/YMBgv1sAZr/owE4AI8CggE0AhwCSgHyAjkBxwJR/g==","b":[-54456,71195,1,-54319,70757,2],"d":[-53667,71200,0.1372,-0.9905,381,240,4],"g":[-54645,71067,-0.9952,-0.0976,64],"y":[-53609,71031,-17087,138,393,0],"f":["uQFO/rYBSP5//wz+H//3/W39F/5Q/bf+Qf22/h79GQA=","F/1eAPv8cwF+/YMBgv1sAZr/owE4AI8CggE0AhwCSgHyAjkBxwJR/rkBTv4="],"w":"Lf0+ADv/ZP/uALUA","q":"JwEYAO4AtQA=","o":["Ev07AAv9VAAN/WUA+Pw2AQ==","Ev07ACz9Lv8="],"i":"wCtD/QcApjdRAZcApkeEAZ4AplchAIkAplcEAswApl9KAGT/pl8tAqf/pouD/2cApqvbAd8AprurAd8Apsuz/38ApssDAXf/psv7/5cApgtzAJcAphc3AboAAAAw/WEBAABp/mwBAACq/nIBAADr/nkBAAAr/4ABAABs/4YBAACr/5IBAADP/8gBAAAYADQCAAA8AGoCAAB2AGUCAAC0AFQCAADzAEMCAAAxATECAACVAewBAAC5AbUBAADdAX8BAAAAAkkBAAA3AjABAAB4AisBAAC5AiYBAADWAgIBAADTAsEAAADPAoAAAADLAj8AAADIAv7/AADAAnz/AAC8Ajz/AAC5Avv+AAC1Arr+AACxAnn+AACAAmj+AAA/Amf+AAD+AWb+AAC9AWb+AAB+AVr+AAA+AVP+AAD9AEz+AAC8AEX+AAB8AD/+AAA7ADj+AAC6/yr+AAB5/yP+AAA6/xX+AAD5/hH+AAC5/hb+"},{"n":"신대림초등학교","t":"e","c":[-53444,18886],"p":"Ef7MAPT/cQJDApj/IQJz/8X/kf0v/2X+6f7c/t7+1v7a/tv+5P7j/mb+f/8=","b":[-53694,19123,2],"d":[-53593,18668,0.7855,0.6188,496,240,4],"g":[-53682,18524,-0.8652,-0.5015,64],"y":[-53350,18882,-22382,228,280,0],"f":["Ef7MAPT/cQJDApj/IQJz/8X/kf0v/2X+I/94/g==","Af+0/un+3P7e/tb+2v7b/uT+4/5m/n//Ef7MAA=="],"w":"Iv+f/nD+pf/K/vD/2f7w/3X/Lv8=","q":"XgD8/3X/Lv8=","o":["Cv+R/uz+xf7a/tP+2f7i/n3+Vf8=","Cv+R/ij/Xf6i/7P9"],"i":"qipJ/37+TTJl/4//TUJF/7j/TVZC/0sATVZTACMBTV5pANb+TV56Aa3/TWoJACEBTXrB/8EATYrB/+H+TZqhAbn/TYoRAfEATbrRAdH/Tcrx/7H+TcqR/5EATcqp/6kATQohAJn+TRLw/5r+AABo/9gBAACZ/wICAADK/y0CAAD6/0QCAAAjABICAABLAN8BAAB0AK0BAACdAHoBAACTAUsAAAC8ARkAAADlAef/AAAOArT/AAAOAoP/"},{"n":"대영고등학교","t":"h","c":[-53439,6515],"p":"sAFh+5UBn/tT/ef9nPvi/nz7Dv8J/rADEv71A3/+3AT2AoACegNsAUYDvv8AA4r+zAKy+94CCvu5Atf6","b":[-52742,6937,2],"d":[-53363,6085,0.446,0.895,715,240,5],"g":[-52677,6050,0.9974,-0.0718,64],"y":[-53894,6866,-26793,280,298,0],"f":["sAFh+5UBn/tT/ef9nPvi/nz7Dv+H+yD/","B/wKAAn+sAMS/vUDf/7cBPYCgAJ6A2wBRgO+/wADiv78AlL+","9wIN/swCsvveAgr7uQLX+rABYfs="],"w":"6AIx/lIAXv4=","q":"Of5fAVIAXv4=","o":["AwMv/vACIf0=","AwMv/goDiP4xAzf/"],"i":"LyTTAgL+LT1I/9kALU1f/wcBLVXj/DwBLVWH/YYCLV2P/4MBLVX3/DgBLYmU/s//Lanc/uf/Lbk0/v//LcnE/s//Lcnc/v//Lclk/uf/LQnc/hcALREr//b+LRFU/+H+LRF9/83+LRGn/7j+LRHQ/6P+LRH5/4/+LRHHACj+LRHwABT+LREZAf/9LRFCAev9LRFrAdb9AAC2AY77AACOAb37AABVAdz7AAAcAfv7AADiABn8AACpADj8AABwAFf8AAA3AHX8AAD9/5T8AADE/7P8AACL/9L8AABR//D8AAAY/w/9AADf/i79AACm/kz9AABs/mv9AAAz/or9AAD6/an9AADA/cf9AACH/eb9AABO/QX+AAAW/SX+AADd/Eb+AACl/Gb+AABs/Ib+AAA0/Kf+AAD8+8f+AADD++f+AAA4/DEAAABX/GoAAAB2/KMAAACW/NwAAAC1/BUBAADU/E4BAAD0/IcBAAAT/b8BAAAy/fgBAABS/TECAABx/WoCAACQ/aMCAACw/dwCAADP/RUDAADu/U4DAAAO/ocDAAAk/sMDAAAz/gIE"},{"n":"국립전통예술중고등학교","t":"h","c":[-53140,69746],"p":"jAKLAXcBffyy/+D8qP4x/mr+Df4Z/ln+mPkN/qr5Xv4F/r/+wP41A8v/OAONASEDEwKkAjYC+QE=","b":[-52781,69629,1,-52766,70083,2],"d":[-53323,69969,0.9763,-0.2164,470,240,5],"g":[-53251,68988,-0.7851,-0.6194,64],"y":[-53100,69884,-3331,116,190,0],"f":["jAKLAXcBffyy/+D8p//v/A==","fP8l/aj+Mf5q/g3+Gf5Z/pj5Df6q+V7+Bf6//sD+NQPL/zgDjQEhAxMCpAI2AvkBjAKLAQ=="],"w":"n/8V/YgACf6mAAj/Vv/cAA==","q":"KACKAFb/3AA=","o":["iv8E/Tf/dv3i/tn9","iv8E/a//3vx9ALP8"],"i":"TSqP/0X9JzO5/6AAJ0PK/28AJ1t4ACIBJ1vFAEMAJ4+Y/y0BJ68QAF0BJ7+Y/0UBJ8/g/0UBJ89YAHUBJ8/g/8X/Jw/I/0UBAABsAmgBAABeAigBAABRAukAAABDAqkAAADWAa3+AADJAW3+AAC7AS7+AACtAe79AACgAa/9AACSAW/9AACFAS/9AAB3AfD8AABqAbD8AAA8AaP8AAB9AMz8AAA+ANr8AAD+/+j8AAC///b8AABv/139AABG/5D9AAAe/8P9AAD2/vb9AADO/in+AACb/kX+AABl/jP+AAA1/mD+AAD6/W/+AAC5/Wv+AAB5/Wb+AAA4/WL+AAD3/F7+AAC2/Fr+AAB1/FX+AAA0/FH+AADz+03+AACz+0j+AABy+0T+AAAx+0D+AADw+jz+AACv+jf+AABu+jP+AAAt+i/+AADt+Sr+AAC5+TH+AADo+Uv+AAAo+lH+"},{"n":"한울중학교","t":"m","c":[-52459,33456],"p":"HwHMARgBwAGzAs8A0gDK/Sv9qv6d/54CGAHBAQ==","b":[],"d":[-52710,33580,0.8505,-0.526,640,132,4],"g":[-52680,33928,-0.8505,0.526,64],"y":[-52330,33460,5539,298,430,0],"f":["HwHMARgBwAGzAs8A0gDK/Sv9qv4Q/7sB","Nf/1AZ3/ngIYAcEBHwHMAQ=="],"w":"Mv/PAZr/YwGL/zYBEP92AA==","q":"gQAEABD/dgA=","o":["G//dAYn/kAKo/6MCwv+UAg==","G//dAY3+9wA="],"i":"aS1a/+4BaTVx/6wAaUWN/9kAaV0UAkUAaV37AH/+aVUIAIkBaVXv/sP/aYEL/yIAaaHz/vL/aYHb/gL/abGT/hr/acFT/4IAacEL/woAacHz/tr/aQHb/qr/AABwAtsAAACEArEAAABiAnoAAABAAkMAAAAdAgwAAAD7AdX/AADZAZ7/AAC2AWb/AACUAS//AABxAfj+AABPAcH+AAAtAYr+AAAKAVP+AADoABv+AADFAOb9AACGAPX9AABGAAT+AAAHABP+AADI/yL+AACJ/zL+AABK/0H+AAAK/1D+AADL/l/+AACM/m7+AABN/n3+AAAO/oz+AADO/Zv+AACP/ar+AABR/br+AAB0/fH+AACW/Sn/AAC4/WD/AAB0/y8CAACX/2YCAADF/2sCAAD9/0oCAAA1ACoC","v":[-52793,33572,21247,320,66]},{"n":"도림초등학교","t":"e","c":[-52179,877],"p":"JQQe/zID4v0jAAr9+f1K/+L7OwAK/XwCvf9gAu7/6AJuAO0CVwH2ASwBaQGgAkEATwMBAA==","b":[-52206,244,2],"d":[-52159,1105,0.8897,-0.4566,457,240,4],"g":[-51857,1401,0.7273,0.6863,64],"y":[-51838,727,4321,298,310,0],"f":["JQQe/zID4v2XACr9","OQAQ/SMACv38/zL9","Yv/S/fn9Sv/i+zsACv18Ar3/YALu/+gCbgDtAisBJQI=","VQHvASwBaQGgAkEATwMBACUEHv8="],"w":"NQEAAh8A3gA=","q":"VQFq/x8A3gA=","o":["SQESAl4B/QE0AW4BeQE3AQ==","SQESApAA1wI="],"i":"EyIFAS0CGjUzAPD/GkUdAMH/Gl2+Apj/Gl0dAjr+GlWOAJoAGlXt/zz/GmHaACoBGnGSAMoAGoE6AeIAGpGqAPoAGoFKAFIAGrGaAbIAGsFKACIAGsEKAfoAGsF6ALIAGgFKADoANRWAAJABNRVrAGcBNRXY/0kAAADzAwX/AADLA9H+AACkA57+AAB8A2r+AABUAzf+AAAtAwP+AAD0Aur9AAC1Atn9AAB2Asf9AAA4Arb9AAD5AaX9AAC6AZP9AAB8AYL9AAA9AXH9AAD+AF/9AADAAE79AABa//39AAAt/yz+AAAA/1v+AADT/or+AACm/rn+AAB5/uf+AABM/hb/AAAf/kX/AADs/Wv/AACw/YX/AAB1/aD/AAA6/bv/AAD//NX/AADD/PD/AACI/AsAAABN/CUAAAAR/EAAAAAZ/HIAAAA3/KwAAABU/OYAAABy/CABAACQ/FkBAACt/JMBAADL/M0BAADp/AcCAAAG/UECAAAy/WICAABz/WACAAC0/V0CAAD1/VoC"},{"n":"영동초등학교","t":"e","c":[-51916,-19737],"p":"0v78/bH+Af4x/vT9vP0z/mH+MAGQ/sEBD/+1Am8CXgH0Adz/GgFz/WwAnP03/wn+","b":[-51826,-19339,2],"d":[-51637,-19834,-0.9471,0.321,900,240,4],"g":[-51429,-19811,0.9429,-0.333,64],"y":[-52011,-19785,-12440,288,298,0],"f":["0v78/bH+Af4x/vT9vP0z/mH+MAF9/oYB","r/77AQ//tQKCAbwB","CAKHAW8CXgHyAdb/","2wGV/xoBc/1sAJz9N/8J/tL+/P0="],"w":"1gG8/yYCIQH5AT8BrgFOAZ8BTgELAaP/","q":"of/Q/wsBo/8=","o":["7wGz/5YBtP4=","7wGz/0MCtAA="],"i":"3SS2AZT/1TzQAGn/1UzAADj/1VhS/yUB1ViwAK8A1VCT/vH+1VDx/3r+1Wxk/kMA1XykANv+1YwEARMA1Zy8AAv/1YwcAVsA1byMAKv+1czsAKMA1cx0AHv+1cwEAaMA1QzUADv/1RzXABj/AAC1/hn+AAB0/hP+AAA0/g7+AAD7/S3+AADc/Vj+AADq/Zf+AAD4/df+AAAF/hb/AAAT/lb/AAAh/pb/AAAv/tX/AAA8/hUAAABY/pQAAABm/tMAAABz/hMBAACF/lEBAAAL/3gCAAA3/4sCAAB0/3MCAACw/1sCAADs/0MCAAApACsCAABlABMCAABIAlMBAACzAWr/AACdAS3/AACHAfD+AAByAbL+AABcAXX+AABGATj+AAD7AJP9"},{"n":"대림중학교","t":"m","c":[-51857,18615],"p":"PgJ2/mj+TP51/Y7/nPzOAM3+hgFq/38BQwEWAtcBYQH/AesAKwNG/w==","b":[-51322,18602,2],"d":[-51827,18418,-0.0793,0.9969,944,240,4],"g":[-52468,18447,-0.7976,-0.6032,64],"y":[-51912,18728,18502,168,326,0],"f":["PgJ2/mj+TP5f/lf+","Sv50/rL9Pf8=","iP10/3X9jv+c/M4Azf6GAWr/fwFDARYC1wFhAf8B6wArA0b/PgJ2/g=="],"w":"q/1j/2f92v8c/X8AK/2dAIX9ygAdAEj/","q":"yf9xAB0ASP8=","o":["lv1T//v8MAA=","lv1T/zj+e/4="],"i":"WirL/T//tjCg/+D/tkDS/9L/tlBaAI7/tli9AOQAtlg5/1MBtlBaAKP/toTsAJz/tqR0AGz/toQEAeT/trQcASwAtsS8AGz/tsS0/7T/tsSkAGz/tgTM/7T/zB/q/jT/zB8Y/zf/zB8QAWD/AAAXAoz+AADWAYr+AACVAYf+AAAPAHb+AADO/3P+AACO/3D+AABN/27+AAAM/2v+AAAD/WAAAADf/JYAAADP/MUAAAAM/doAAABK/e4AAACI/QIBAADG/RcBAAAD/isBAABB/j8BAAB//lQBAAD9/mwBAAA9/2kBAAB+/2wBAAC8/4ABAAD6/5QBAAA3AKgBAAB1ALsBAACzAM8BAADxAOMBAAAvAfcBAABcAdIBAACFAZ8BAACvAW0BAADNATUBAAAJA0z/AADdAiH/AACsAvb+AAB7Asv+AABKAqD+"},{"n":"당산중학교","t":"m","c":[-51821,-25607],"p":"eP+o/Bb+sf2A/UX+Gv9SA64CEQJ5AjQBYgKrABcB/P0IAHn8qP9z/A==","b":[-52182,-26057,2],"d":[-51632,-25733,-0.847,0.5316,954,240,4],"g":[-51172,-25234,0.9729,-0.2311,64],"y":[-51940,-25453,-27931,280,453,0],"f":["eP+o/Bb+sf2A/UX+Gv9SA64CEQKRApcB","gQJUAXkCNAFiAqsAFwH8/QgAefyo/3P8eP+o/A=="],"w":"dwJ5AXICrwFUAs0BZAFyArAArgKDAFQCsgCI/w==","q":"if+aALIAiP8=","o":["kQJzAXwCJAF5AvwAaQKjAE8CbQA=","kQJzAbQCAwKjAhQCTwIxAg=="],"i":"mCRcAk8B4zzUALIA40zlAOMA41TY/gUC41w6AC//41z6AD8B41Qu/vf/44hoAFv/46hoAHP/44io/5v+47hg/7P+48g4ABP/48hQAEP/48g4APv+4wiAAOv/bR2//w3+bR3w/1v+bR0IAIL+bR05AND+bR1qAB7/bR3kAOD/AABy/8r8AAAK/xj9AADW/j/9AACi/mb9AABu/o39AADb/Q3+AACo/XL+AAC7/bD+AADP/e7+AADi/Sz/AABs/t4AAACA/hwBAACT/loBAACn/pgBAAC7/tYBAADi/lICAAD1/o8CAAAJ/80CAAAd/wsDAAA//ywDAAB9/xYDAAC6/wEDAAD3/+sCAAA1ANUCAAByAMACAAAfAikCAABdAhQCAACPAvgBAABXAvsAAABNArsAAAAyAn8AAAAWAkUAAAD6AQoAAADeAdD/AADCAZX/AAClAVv/AACJASD/AABtAeX+AABRAav+AAA1AXD+AAAYATb+AAD6APz9AADVAMf9AACvAJL9AACKAF39AABlACj9"},{"n":"금산초등학교","t":"e","c":[-51701,74630],"p":"sQFS/lX/6P33/pn/t/6R/1X+qwG4ABgCJgH6/14BBwA=","b":[-51484,74343,2],"d":[-51611,74632,-0.3408,-0.9401,172,240,4],"g":[-52041,74577,-0.9839,-0.1788,64],"y":[-51751,74362,30171,130,206,0],"f":["sQFS/lX/6P33/pn/t/6R/7L+qf8=","pv7s/1X+qwG4ABgCJgH6/14BBwCxAVL+"],"w":"vv7O/1YA9v8=","q":"zv/0/lYA9v8=","o":["o/7J/3P+0gA=","o/7J/6/+kP/q/pj/Df8O/w=="],"i":"iyvG/gAArzs+AAL/r0s3ADb/r1NS/2T+r1Mz/2H/r2ct/xAAr3d9AEj+r4dlAJj/r5fl/igAr4fV/xj+r7d9AIgAr8dlANj+r8dlAPD+r8ct/zj/rwdNAID/AAB3AWD+AAA3ACj+AAB3/wf+AABB/7P+AAA0//L+AAAY/3H/AAAE/67/AACy/jIAAACm/nIAAACa/rIAAACP/vIAAACD/jEBAAB4/nEBAACL/pwBAACtANgBAAC6AJgBAADHAFgBAADUABgBAADhANkAAADuAJkAAAD6AFkAAAAHARoAAAAhAeP/AABPAdT/AABbAZT/AABnAVT/AAB0ART/AACAAdT+AACMAZX+"},{"n":"서울문성중학교","t":"m","c":[-51513,37004],"p":"bf4AAsL+RAKyAsABsAHM/QH/Of74/gD+hv01/hL9P/8S/Zj/8v28/w==","b":[],"d":[-51348,37099,-0.9769,0.2138,201,201,4],"g":[-51447,36498,-0.1564,-0.9877,64],"y":[-51695,37027,2137,288,298,0],"f":["bf4AAsL+RAKyAsABsAHM/WQAAP4=","IAAL/gH/Of74/gD+hv01/hL9P/8S/Zj/8v28/23+AAI="],"w":"RQAX/owAVgCZAGIA","q":"Sv8XAJkAYgA=","o":["QAD9/Tb/J/4=","QAD9/UsB0v0="],"i":"ZigYADD+izxSAN7/i0xdABEAi1xGACP/i1RO/gsBi1T//aL/i1QU/qP/i4ByABQBi6C6AOQAi4ASACwBi7C6ABQBi8C6APwAi8BCACwBi8Ca/0QBiwBCAAT/AACb/gYCAADP/ioCAAAP/yICAABP/xkCAACQ/xECAADQ/wgCAAARAAACAABRAPcBAACSAO8BAADSAOYBAAATAd4BAABTAdYBAACTAc0BAADUAcUBAAAUArwBAABVArQBAACUAqoBAACEAmsBAAB0AiwBAABkAu4AAABUAq8AAABEAnAAAAA0AjEAAAAjAvL/AAATArP/AAADAnT/AADzATX/AADjAfb+AADTAbf+AADDAXj+AACzATn+AACjAfr9AABxAe79AAAxAfj9AADxAAL+AACwAAz+AABwABf+AADw/yv+AACw/zX+AABv/z/+AAAv/0n+AADw/kr+AADU/h3+AACU/if+AABU/jD+AAAT/jn+"},{"n":"정심초등학교","t":"e","c":[-51281,41565],"p":"Dv66/T/+uv4f/vj+RP6B///9pv/+/d7/g/8eA+f/UAPFASgCFgLqATcCWwExAtgAeADz/DsAyvwb/mP9","b":[-51009,41609,2],"d":[-51348,41383,0.3441,0.9389,631,240,4],"g":[-51586,41978,-0.9057,0.4239,64],"y":[-51327,41856,-27903,228,298,0],"f":["Dv66/T/+uv4f/vj+RP6B///9pv/+/d7/wf5+AQ==","3v68AYP/HgPn/1ADxQEoAhYC6gE3AlsBMQLYAHgA8/w7AMr8G/5j/Q7+uv0="],"w":"4P6VAcH/Vv8=","q":"0v8jAcH/Vv8=","o":["x/6hATn/lQI=","x/6hAVr+sgA="],"i":"HS0D/7oB5TBD/wIA5UAT/xQA5VSz/scA5VQy/yIC5VxxACQA5VzxAH8B5Wg+AIL/5XgOALL/5YjW/ioA5ZiO/kIA5Yj2/5r/5bg2/+L/5cg+ALL/5ciO/nIA5ciO/ooA5Qj2/8r/5RCz/r7/5RBg/3//5RC5AAD/AABQ/pf+AABM/tX+AAA+/hD/AABP/k//AABY/o7/AAAh/q//AAAd/uj/AAA5/iMAAABU/l4AAABw/pkAAACL/tQAAACn/g8BAADD/kkBAAAV//oBAABM/3ACAABo/6sCAACD/+YCAACq/xYDAADk/zQDAAAbABQDAABSAPICAACJAM8CAADBAK0CAAD4AIsCAAAvAWkCAABmAUYCAACeASQCAADTAf8BAAADAtUBAAARApYBAAAeAlYBAAAcAhUBAAAWAtUAAAD7AZoAAADhAV4AAADHASMAAACtAej/AACSAaz/AAB4AXH/AABeATX/AABDAfr+AAApAb7+AADaAAz+AADAAND9AABIAO/8AAAMAPD8"},{"n":"문교초등학교","t":"e","c":[-51104,47108],"p":"TwGG/egAZv3AAEn9fgAt/SgAE/2a/yr9/P5V/dP+gf60/sL+r/70/on+P/9J/pf/+v1BASb+PQJo/m8C5P6xAkL/1AKz/+ECKgDiAnIAwwIAAQkCXAFuAaEB3ADrAQwACAJ5//wBH//HAbX+3wGQ/Q==","b":[-51431,47324,2],"d":[-51076,46668,-0.1043,0.9945,316,240,4],"g":[-51410,46735,-0.94,-0.3412,64],"y":[-51118,47418,30376,176,298,0],"f":["TwGG/egAZv3AAEn9fgAt/SgAE/2a/yr9/P5V/db+af4=","wP6q/rT+wv6v/vT+if4//0n+l//6/UEBJv49Amj+bwLk/rECQv/UArP/4QIqAOICcgDDAgABCQJcAW4BoQHcAOsBDAAIAnn//AEf/8cBtf7fAZD9TwGG/Q=="],"w":"3/6R/hoAVf4=","q":"8v82ARz/cP8r/xb/Ov8H/wwAU/4aAFX+","o":["xv6I/qz+vf6i/vj+h/4u/1X+d/8=","xv6I/uz+f/0="],"i":"HSvT/r/+vD8TAPf/vE9HAP3/vFNN/2sAvFMm/9oBvFu+AJEAvFuXAAECvGfKAPv/vHeS/+P/vIeCAPv/vJfC/+P/vIfiACsAvLfiAEMAvMfKAFsAvMfKAHMAvMdSAOP/vAeyABsBAAC6AGP9AAB/AEj9AABCADT9AAACADH9AADC/zz9AACD/0n9AABE/1r9AAAQ/3X9AAAH/7X9AAD+/vX9AAD1/jb+AADI/vH+AACt/iz/AACM/mT/AABm/pj/AABW/tb/AAA+/lYAAAAy/pYAAAAn/tYAAAAb/hYBAAAW/lYBAAAt/tYBAAA4/hYCAABb/kcCAACS/moCAADL/okCAAAG/6QCAABD/7sCAACD/8QCAADE/8oCAAAFAMoCAABDAL0CAAB1AJcCAACdAGQCAADEADACAADsAPwBAAANAcQBAAAuAYwBAABOAVQBAABqARkBAACGAd4AAACdAaIAAACyAWQAAADIAScAAADZAej/AADlASj/"},{"n":"신흥초등학교","t":"e","c":[-51018,54921],"p":"6/0j/tX8kv6h/ZX/1v3f//v9LQAs/gQCVQIFAkICJv4=","b":[],"d":[-51093,54937,-0.0053,1.0,680,240,4],"g":[-51507,55238,-0.9946,0.1036,64],"y":[-51080,55194,-17293,168,363,0],"f":["6/0j/tX8kv6h/ZX/1v3f//v9LQAU/hsB","G/5fASz+BAJVAgUCQgIm/uv9I/4="],"w":"Kf47AbX/HQA=","q":"wv8RAbX/HQA=","o":["Dv4+ASD+8AEs/gQCaP4EAg==","Dv4+AfP9NAA="],"i":"RCwy/moBmT8WAF4AmU9JAGYAmVfI/p0BmVeFAOUBmV8A/z4AmV+9AIUAmWs9/pMAmXt9AGMAmYs9ASMBmZvdAHsAmYtV/ksAmbs9/tsAmcvl/jMAmcvt/0sAmcst/zMAmQvN/jMA/R8G/yEA/R80/yEA/R9i/yEA/R92ACMA/R+kACMAAADU/Ub+AACX/V7+AABb/Xb+AAAf/Y/+AAAM/bL+AAA1/eX+AABd/Rj/AACF/Uv/AACu/X7/AADU/bL/AAD2/er/AAAR/iQAAAAZ/mUAAAAm/uYAAAA7/qgBAABB/ukBAAB//uwBAADA/uwBAAAB/+wBAABC/+wBAACD/+0BAADE/+0BAAAFAO0BAABGAO0BAABKAe0BAACLAe0BAADMAe0BAAANAu0BAAA8AtwBAAA7ApsBAAAxApP/AAAwAlL/AAAsAo/+AAArAk7+AAD5AT7+AAC4AT7+AAB3AT7+AAA2AT3+AAD1AD3+AAC0AD3+AABzAD3+AAAyAD3+AADx/zz+AACw/zz+AABv/zz+AAAu/zz+"},{"n":"영남초등학교","t":"e","c":[-50342,36877],"p":"LgLH/kICqv01Anz9I/1K/iX+PgKo/i8CHgF+AjYCBQI5ApUBMwKOAVQCpf8=","b":[-50729,37121,2],"d":[-49992,36665,-0.9704,0.2416,588,240,4],"g":[-50061,36278,-0.1565,-0.9877,64],"y":[-50528,36633,18150,220,298,0],"f":["LgLH/kICqv01Anz9OwGk/Q==","9wCu/SP9Sv4l/j4CqP4vAh4BfgI2AgUCOQKVATMCjgFUAqX/LgLH/g=="],"w":"HAG7/QcBJ/5RATD/","q":"Rv8M/1EBMP8=","o":["GAGg/Q0Ayv0=","GAGg/SMCdf0="],"i":"ZijtAMb9nzx9AL7+n0yKAPH+n1DC///9n1Bb/ln+n1gyAL//n1jL/hgAn2TLAIz/n3RrALz/n4RTADz+n5SbALz/n4RTANT/n7RrADz+n8SbAFz/n8RrAIT+n8SzAFz/nwSbAET/nxx7Aev/nxyGARgAAAAYAq3+AAAcAmz+AAAhAiv+AAAlAur9AAApAqn9AAD2AZ79AAC2Aaj9AAB2AbP9AAC1ANH9AAB1ANv9AAA1AOb9AAD1//D9AAB0/wT+AAA0/w7+AAD0/hj+AAC0/iP+AABz/i3+AAAz/jf+AADz/UH+AACz/Uv+AABz/VX+AABE/Wv+AABU/ar+AABk/en+AAB0/Sj/AACE/Wf/AACV/ab/AACl/eX/AAC1/SQAAADF/WMAAADV/aIAAADl/eEAAAD1/SABAAAF/l8BAAAV/p4BAAAl/t0BAAA1/hwCAABw/h0CAACx/hcCAADx/iACAAAy/ygCAABy/zACAACz/zgCAADz/0ACAAA0AEgCAAB0AFAC"},{"n":"조원초등학교","t":"e","c":[-50188,27509],"p":"u/0fAc39QAHl/j4BAgAdAesBKAB3AYj+DQGj/p4AEf/2/2n+lv4GAA==","b":[],"d":[-50042,27298,0.6386,-0.7695,349,240,4],"g":[-49796,27194,0.9633,-0.2683,64],"y":[-49890,27285,6927,63,78,0],"f":["u/0fAc39QAHl/j4BAgAdASEADgE=","IQAOAesBKACRAeb+","fwGk/ncBiP4NAaP+ngAR//b/af7X/47+","gP/0/pb+BgAz/oUA","z/0EAbv9HwE="],"w":"dwHK/poAI/8=","q":"KgEg/5oAI/8=","o":["kQHD/oEBif5mAYz+EQGl/tEA5f4=","kQHD/toBx/8="],"i":"xDUHAT3/xEUoAWX/xF2BARf/xFURAXT/xGFjAYn/xHF7Abn/xIGTAdH/xJFjAQEAxIGTAQEAxLFjATEAxMEDAcn+xMEbAYn/xMEzAaH/xAHTAEH/AAC1/iYBAAD2/iQBAAA2/xwBAAB3/xUBAAC3/w4BAACnALAAAADhAJMAAAAbAXYAAABVAVkAAACPATwAAADJAR8AAAC/AeP/AACtAaT/AACcAWb/AAAsAbT+"},{"n":"영신고등학교","t":"h","c":[-49978,12635],"p":"tAFx/br/hP23/SL+SP4+ApMAiwIaAkkC","b":[],"d":[-50042,12512,0.0805,0.9968,747,240,5],"g":[-50520,12144,-0.2933,-0.956,64],"y":[-50079,12866,811,298,303,0],"f":["tAFx/br/hP1R/vP9","Gv4E/gP+C/4=","wf0g/rf9Iv5I/j4CkwCLAhoCSQK0AXH9"],"w":"5/0n/kT+of9T/rD/wf+S/w==","q":"m//nAMH/kv8=","o":["3/0N/sL9Ff62/Sn+0/35/g=="],"i":"NTCE/8v/NUBQ/9D/NVzdAIoBNVy/ABMANVR3/rwBNVRZ/kUANYAPAJn/NaBXAJn/NbDPAJn/NcCHAJn/NcDPAIkANcDPAHEANQDPAKEAAAC9AJP9AAB8AJX9AAA7AJj9AAD6/5r9AAC5/579AAB7/7H9AAA9/8T9AADc/X7+AADl/b7+AADu/f/+AAD2/T//AAD//X//AAAI/sD/AAAR/gAAAAAa/kEAAAAj/oEAAAAs/sEAAAA0/gIBAAA9/kIBAABG/oMBAABP/sMBAABY/gMCAAB5/iwCAAC5/jQCAAD5/j0CAAA6/0UCAAB6/04CAAC7/1YCAAD7/18CAAA8AGcCAAB8AHACAAC8AGsCAAD8AGECAAA8AVYCAAB9AUsCAAC9AUACAAD9ATUC"},{"n":"난곡중학교","t":"m","c":[-49199,34554],"p":"Ef9m/fH+WP33/AP+tPvK/rD8fQAxAG4C1QPIAfsCHv6N/9/+N/89/g==","b":[],"d":[-48511,34665,-0.9706,0.2408,352,202,4],"g":[-48635,35084,0.1759,0.9844,64],"y":[-49077,34562,2432,298,303,0],"f":["Ef9m/fH+WP33/AP+tPvK/rD8fQAxAG4CEgIYAg==","VgIMAtUDyAGiA+wA","jQOUAPsCHv6N/9/+N/89/hH/Zv0="],"w":"MQIAAqQCcgA=","q":"egAIAKQCcgA=","o":["NQIbAj8D7AE=","NQIbAisBSwI="],"i":"cyBfAvQBnzywAbv/n0y9Ae3/n1zSAXQAn1x4AQf/n1R8/wgBn1Qi/5z/n4C0AQABn6D8AdAAn4BUARgBn7D8AaAAn8DkAYgAn8D8AegAn8DMASgAnwDkAQABnxx7AuH/nxyGAg4AnxyRAjoAnxyyAsAAAADf/nf9AACi/oz9AABk/qH9AAAn/rb9AADp/cr9AACr/d/9AABu/fT9AAAw/Qn+AAD0/CH+AAC9/EP+AACF/GX+AABO/If+AAAX/Kn+AADf+8v+AADu+//+AAAP/Df/AAAv/G//AABQ/Kj/AABx/OD/AACR/BgAAACy/FAAAADf/HwAAAAY/ZsAAABR/bsAAACJ/doAAADC/foAAAD7/RkBAAA0/jkBAABt/lgBAACm/ngBAADf/pcBAAAY/7cBAABQ/9YBAACJ//YBAADC/xUCAAD7/zUCAAA0AFQCAAB0AEoCAAC0AD4CAAD0ADMCAAA0AScCAAB0ARwCAAC0ARECAAD0AQUCAAB0Au4BAAC0AuMB"},{"n":"독산고등학교","t":"h","c":[-49062,36386],"p":"NP2xAFr9jwE5/XoDCADYA3sAXQQwAd4CcwH4AbgB0wCdAvX+IwMM/bABy/yZAaT7Dv8G/AP/EPxl/1D+Cf/4/jL+Pf87/Wb/SP2V/w==","b":[],"d":[-49484,37043,0.9968,0.0801,403,214,5],"g":[-49734,36226,-0.1637,-0.9865,64],"y":[-48899,36063,-802,298,468,0],"f":["NP2xAFr9jwE5/XoDCADYA3sAXQQwAd4CcwH4AbgB0wCdAvX+IwMM/bABy/yZAaT7Dv8G/AP/EPxl/1D+Cf/4/jL+Pf+C/Vr/","Pv1l/zv9Zv9I/ZX/NP2xAA=="],"w":"Y/1y/3T+wgFn/pIC","q":"owC9/mf+kgI=","o":["X/1X/0H9W/8//XL/Rv2P/zr9QwA=","X/1X/yv+Nf9k/iP/"],"i":"ayiT/W7/zDd8AKUAzEdIAKEAzFu/Afb/zFvtAbT9zFNZ/8X/zFOH/4P9zI9c/4QAzK8cAJwAzL/U/5wAzM9E/2wAzM9E/1QAzM9E/zwAzA9E/yQAAABR/c4AAABc/Q4BAABn/U4BAABy/Y4BAABu/c8BAABq/RACAABl/VACAABh/ZECAABc/dICAABY/RMDAABT/VQDAACC/WsDAADC/XMDAAAD/nwDAABD/oQDAACE/o0DAADE/pUDAAAE/54DAABF/6YDAACF/64DAADG/7cDAAAGAL8DAAA2AOgDAABgABkEAACDABMEAACfANkDAAC7AJ4DAADXAGMDAADyACgDAAAOAe0CAAAkAbECAAA3AXICAABJATQCAABbAfUBAABqAbYBAAB5AXcBAACIATgBAACWAfgAAACpAboAAADFAYAAAADhAUUAAAD9AQoAAAAZAtD/AAA2ApX/AABSAlv/AABuAiD/"},{"n":"금천초등학교","t":"e","c":[-47761,60320],"p":"j/4r/l3+u/5f/hf/9P17/4/9i/9p/an/aP3s/1P9KADO/igBr/5XAdL+KwG0AK4CkQLM/+X/q/0+/9b9u/4G/g==","b":[-47920,60065,2],"d":[-47500,60195,-0.6177,0.7864,795,182,4],"g":[-47926,60729,-0.6264,0.7795,64],"y":[-47679,60499,9050,298,310,0],"f":["j/4r/l3+u/5f/hf/9P17/4/9i/9p/an/aP3s/1P9KADO/igBr/5XAdL+KwFA/4MB","dv+vAbQArgKRAsz/5f+r/T7/1v27/gb+j/4r/g=="],"w":"Zv+LAf0Ajv8=","q":"UgCzAP0Ajv8=","o":["Vv+gASgASgI=","Vv+gAeD+QgHK/jUBrf5ZAb7+QAE="],"i":"Ry6O/6YBTj4kAfT/Tk5NARQATl6oATgATl55AEr/TlYrABwCTlb9/i4BTmIz/+v/TnLz/xP/ToLD/1v/TpLr/mMAToJ7/7v/TrJzAVMBTsITAbv/TsKbAFv/TsJbAev/TgIrAdP/Th7W/6z+Th4eAOX+Th5CAAH/Th5mAB3/Th6LADr/Th6vAFb/Th4/Acj/Th6IAQEATh6sAR0ATh7QAToATh70AVYAAACa/lb+AACE/pP+AAB1/tL+AAB3/hP/AABS/kX/AAAi/nH/AADu/ZX/AACu/Z7/AACB/cL/AAB6/QIAAACM/TIAAADB/VYAAAD3/XoAAAAt/p8AAABj/sMAAACZ/ucAAADN/9YBAAAAAP8BAABlAFACAACYAHkCAADCAGsCAADlADUCAAAIAf4BAAAsAcgBAABPAZEBAACWASQBAABpAtz/AABIArH/AAAVAoj/AADjAWD/AACwATj/AADkAJb+AACxAG3+AAB/AEX+AABMABz+AAAZAPT9AADm/8v9AACp/9P9AABq/+P9AAAs//b9AADv/gz+AAC2/ir+"},{"n":"미성초등학교","t":"e","c":[-47718,34459],"p":"+gCq/Tj9e/4S/iYCLgNgAVcDKwE=","b":[-47460,34720,2],"d":[-47961,34201,0.2355,0.9719,714,240,4],"g":[-47883,34959,0.149,0.9888,64],"y":[-47912,34591,11543,250,250,0],"f":["+gCq/Tj9e/4S/iYCOf/5AQ==","ff/vAS4DYAFXAysB+gCq/Q=="],"w":"WP/iARH/C/8=","q":"Pv+EABH/C/8=","o":["XP/9AWcA1QE=","XP/9AVH+JgI="],"i":"YiCH/9cB8D6t/4v/8E7c/6D/8F42ANX/8FZH/jMB8F4pAOX/8FZU/iMB8GJ4/1r/8HKI/nL/8IJw/rr/8JJY/ur/8IJA/jIA8LIIAKL/8MKg/lr/8MJI/1r/8MKI/kL/8AKg/kL/mxD9/VL/mxCD/jL/mxCP//H+mxC8/+b+mxAVAND+mxBCAMX+AADRAMv9AACSANn9AABSAOf9AAATAPX9AADT/wP+AACU/xD+AABU/x7+AAAV/yz+AADV/jr+AACW/kj+AABW/lb+AAAX/mP+AADX/XH+AACY/X/+AABY/Y3+AABj/cr+AABy/Qn/AACA/Un/AACP/Yj/AACe/cf/AACs/QcAAAC7/UYAAADK/YUAAADY/cUAAADn/QQBAAD2/UMBAAAE/oMBAAAT/sIBAAAi/gECAABb/gICAACb/vkBAADb/u8BAAAb/+UBAACc/9IBAADc/8gBAAAdAL8BAABdALUBAACdAKsBAADdAKIBAAAeAZgBAABeAY4BAACeAYQBAADeAXsBAAAfAnEBAABfAmcBAACfAl4B"},{"n":"미성중학교","t":"m","c":[-47711,37312],"p":"MgKz/d794P2e/RP/Pv4gAKr+8QEl/4YCOQHsAmMBdQK0ARwB4QHt/g==","b":[],"d":[-47618,37591,-0.179,-0.9839,320,201,4],"g":[-47254,37325,0.9968,0.0798,64],"y":[-47759,37194,-13906,298,386,0],"f":["MgKz/d794P2e/RP/Pv4gAKr+8QEl/4YCOQHsAmMBdQK0ARwBxwEwAA==","zAHr/+EB7f4yArP9"],"w":"uAEMAFsACwE=","q":"0P+K/1sACwE=","o":["0gEOAOgBAv8=","0gEOAL0BGgE="],"i":"zCOqAdv/dTgJAMUAdUjW/84AdVgc/+QAdVCt/ob+dVCEADD+dVgg/88AdYyu/+MAdax+/+MAdYx2AcP/dbxO//sAdcxWALMAdcxuALMAdcyGALMAdQy2AJsAdRj7/xcBAAD1Ac79AAC0AdD9AABzAdP9AAAyAdX9AADxANj9AACwANv9AABvAN39AAAuAOD9AADt/+P9AACt/+X9AABs/+j9AAAr/+v9AADq/u39AACp/vD9AABo/vL9AAAn/vX9AADv/QP+AADi/UL+AADV/YL+AADI/cH+AAC6/QH/AADR/Tv/AADz/XP/AAAU/qr/AAA1/uL/AABV/hsAAABk/loAAACQ/hgBAACf/lcBAACu/pcBAAC8/tYBAADf/gsCAAAI/z0CAAAy/3ACAABy/3wCAACx/4gCAADx/5UCAAAxAKECAABxAK0CAACxALkCAADxAMUCAAAsAcoCAABBAYwCAABUAU4CAABiAQ8CAABxAc8B"},{"n":"대길초등학교","t":"e","c":[-46394,11975],"p":"yv9p/rL8Bf0X/f0B0wOqAckD//4=","b":[],"d":[-46993,12084,0.9994,-0.0335,387,240,4],"g":[-47234,11284,-0.9968,0.0794,64],"y":[-45952,12116,-15242,288,298,0],"f":["yv9p/rL8Bf21/Cr9","uvxv/fT8QQA=","+Px3ABf9/QHTA6oByQP//sr/af4="],"w":"yvxL/Wz9Z/1q/7H+ef/A/nn/Kf+2/W0A","q":"ugGNALb9bQA=","o":["r/xN/b/8H/4=","r/xN/an8Ev26/A794vwR/TX9Nv0="],"i":"HjR8AMcAHkR/APsAHlDzAGz/HlBkAlv/HlgUAasBHlBfAm//HmxyAD0BHnxyAO3/HoxyAI3/HpxyAB0AHoyKAIUBHrxaAI3/HsxyAL3/HsxyAE0AHsyKALUBHgxyAGUAFhS+/eYAFhS9/bgAFhS4/S4AFhS3/QEAFhS1/dP/AACr/3b+AABw/1v+AAA1/0H+AAD5/ib+AAC+/gv+AACD/vH9AAD6/Fr/AAD//Jv/AAC1/8UBAAD2/8IBAAA3AL4BAAB4ALsBAAABA5wBAABCA5kBAACDA5YBAAC7A4oBAAC6A0kBAAC5AwgBAAC4A8cAAAC3A4YAAAC2A0UAAAC1AwQAAAC0A8P/AACzA4L/AACyA0H/AACdAxH/AABdAwj/AAAcA/7+AADcAvX+AACcAuv+AABbAuL+AAAbAtn+AADbAc/+AACaAcb+AABaAbz+AAAaAbP+AADaAKn+AACZAKD+AABZAJf+AAAZAI3+AADY/4T+"},{"n":"문창초등학교","t":"e","c":[-46371,22277],"p":"TwPl/xwCV/1PAFn+Uv/M/D/+oPwO/sf87f7J/uz+F/+K/kv/b/6m/0j93/8T/RYAR/1TAKn9AQHS/aUBzv0MA9n9TQMx/lEDp/52A/r/ggLa/zUCHQLbAA==","b":[-45801,22184,2],"d":[-46366,22369,-0.3337,0.9427,116,240,4],"g":[-46961,22569,-0.9704,0.2414,64],"y":[-46741,22827,3595,93,243,0],"f":["TwPl/yYDjv8=","HgN9/xwCV/1PAFn+Uv/M/D/+oPwO/sf87f7J/uz+F/+K/kv/b/6m/0j93/8T/RYAR/1TAKr9AgE=","uv1FAdL9pQHO/QwD2f1NAzH+UQOn/nYD+v+CAtr/NQIdAtsATwPl/w=="],"w":"w/0fATb/OAEBAGgA","q":"jv4mAgEAaAA=","o":["qf0mAcb9mgHH/S4C","qf0mAZX98QA9/VYAKf0/AA=="],"i":"nyzV/VUB6jz5/v0B6kwM/y4C6lwj/48C6ly5/nQB6lRi/tcC6lT4/b0B6mBT/7gC6nDb/mgB6oCT/vAA6pAj/1gC6oDb/hgD6rAD/igC6sCT/ggB6sDb/pgB6sBj/ggB6gCr/ggBAAAkA8P/AACaAp3+AAB/AmL+AABjAif+AABHAuz9AAAsArH9AAAPAnn9AADXAZn9AACeAbn9AABlAdj9AAAtAfj9AAD0ABj+AAC7ADj+AACDAFj+AABIAHD+AAAhAD3+AAD+/wb+AADb/8/9AAC4/5n9AACV/2L9AABy/yv9AABP//T8AAAZ/9v8AACY/sf8AABY/r38AAAw/tr8AABK/hb9AABk/lH9AAB+/o39AACY/sn9AACy/gT+AADL/kD+AAD//rf+AADx/jD/AAC3/k7/AACU/n7/AAB9/rn/AAA+/sj/AAD+/dT/AAC+/eD/AAB+/e3/AABF/QUAAABN/TUAAABw/WsAAACQ/aQAAACw/d0A"},{"n":"탑동초등학교","t":"e","c":[-46340,62385],"p":"Rv80/kj/YP4u/2H+qv5K/0j+kP9m/p8BCf91AXIB7gFyAYH++//w/bv/8P0=","b":[],"d":[-46607,62528,0.9985,-0.0556,400,132,4],"g":[-46778,62295,-0.9999,-0.0114,64],"y":[-46273,62380,557,266,356,0],"f":["Rv80/kj/YP4u/2H+xP4c/w==","av54/1b+hv8=","TP7I/2b+nwHh/oAB","Yf+GAXIB7gFyAYH++//w/bv/8P1G/zT+"],"w":"XP6m/+T+t//z/sb/Av+OAA==","q":"QwD7/wL/jgA=","o":["Qf6m/1L+rQA="],"i":"JDQk/wsAJEQh/9f/JFxKARD/JFQ8/+YAJFQj/y7/JFxOAcIAJGAI/3D/JHAg/wgBJIBwAGgBJJD4/4ABJIBo/5j+JLC4AGgBJMAg/2AAJMAg/0gAJMA4/zgBJAA4/8AAJBQQ/zsBJBQL/98AAABg/1/+AAA1/4X+AAAV/77+AAD1/vb+AADV/i//AACw/mP/AAB//oABAAC+/nABAAA9/2cBAAB9/3MBAAC8/4ABAAA8AJkBAAB8AKUBAAC8ALIBAAD7AL4BAAA7AcoBAABaAa8BAABaAW4BAABaASkAAABaAej/AABaAaf/AABaAWb/AABaASX/AABaAeT+AABaAaP+AAAuAYD+AADxAGn+AAC0AFL+AAB4ADr+AAA7ACP+AAD+/wv+AAC+/wr+AACG/yr+","v":[-46673,62531,16265,200,66]},{"n":"대방중학교","t":"m","c":[-46333,15348],"p":"NP2w/rP9KAK3AmsBwwJMAdMCqgBpAiz/9AG5/Q==","b":[-46850,15383,2],"d":[-46093,15011,0.1402,0.9901,629,134,4],"g":[-45726,15105,0.9536,-0.3012,64],"y":[-46010,15305,-14228,258,266,1],"f":["NP2w/rP9KAK3AmsBwwJMAdMCqgBqAi7/","VQLs/vQBuf00/bD+"],"w":"TgIT//EAvP4=","q":"QwHV//EAvP4=","o":["aAIL/xcCCf4=","aAIL/7ICDwA="],"i":"xyQ6At/+YFjHAPYAYFgNAsYAYFB4AOT+YFC+AbT+YIwcAIH/YKwEAAn/YIw0ABEAYLwcAMn/YMyUANn+YMzkAan+YMwEADn/YAysANn+XBDU/+n+XBACAOL+XBAvANz+XBBdANb+XBC4AMn+XBBuAa/+XBCcAaj+AABT/eD+AABc/SH/AABl/WH/AABv/aL/AAB4/eL/AACB/SIAAACK/WMAAACU/aMAAACd/eMAAACm/SQBAACv/WQBAAC4/aQBAADC/eUBAADg/QkCAAAg/gACAABg/vYBAACh/u0BAADh/uMBAAAh/9oBAABh/9EBAACi/8cBAADi/74BAAAiALQBAABjAKsBAACjAKEBAADjAJgBAAAkAY4BAABkAYUBAACkAXsBAADlAXIBAABlAl8BAAClAlYBAACwAhYBAAC3AtUAAAC0ApUAAACjAlcAAACSAhgAAACAAtn/AABvApv/AABeAlz/AAAkAqL+AAARAmT+AAD9ASb+AADqAej9AAC3Ad79AAB3Aev9"},{"n":"수도여자고등학교","t":"h","c":[-44882,17677],"p":"7/wlAmYCRAK1AqD9Bv6T/QT+vP0N/g3+/v0Q/g7+Dv4n/ib/EP5I/xP96v8=","b":[-45386,17932,2],"d":[-44801,17563,-0.0117,0.9999,918,240,5],"g":[-45409,17512,-0.5409,-0.8411,64],"y":[-44744,17907,-15824,296,460,1],"f":["7/wlAvL/NgI=","6AA7AscBQAI=","UQJDAmYCRAK1AqD94gGe/Q==","nwGd/Qb+k/0E/rz9Df4N/v79EP4O/g7+J/4m/w7+Sf8=","1P1u/xP96v/v/CUC"],"w":"+/1q/z7+l/9RAJv/","q":"igDmAFEAm/8=","o":["7f1U/yL91f8O/ej/","7f1U/wb+Q/8V/i//HP4Z/wz+Z/4="],"i":"dSnO/Yz/+D/SANL/+E8GAdL/+Fdp/xUC+FekARsC+F+rAbj/+Fdy/wEC+ItLAur/+KtBAvcB+Mu3/rv/+Mu3/uv/+B9SAaL/AAAm/Q8CAABn/RACAACo/RECAADp/RMCAAAq/hQCAABr/hYCAACs/hcCAADt/hgCAAAu/xoCAACw/x0CAAA2ASUCAAB3AScCAABgAj4BAABkAv0AAABoArwAAABsAnsAAABxAjoAAAB1Avr/AAB5Arn/AAB+Anj/AACCAjf/AACGAvb+AACKArX+AACPAnT+AACTAjT+AACXAvP9AACVArj9AABUArf9AAATArf9AABQAbT9AAAPAbT9AADOALP9AACNALL9AABMALL9AAALALH9AADK/7D9AACJ/7D9AABI/6/9AAAH/679AADG/q79AACF/q39AABE/qz9AAAd/sb9AAAl/gb+AAAr/kf+AACR/bb/"},{"n":"동일여자고등학교","t":"h","c":[-44387,64129],"p":"+f2mAln+4QKZ/kgDxf5zAwv/qQSC/68EIgHZA4cBlAMBAgwDVQM+At0DsgFoBAIAXgS0/4oEbf+NBSr/PwYB/jgFKv0RBfX8Nv31/Df9AP0Q/Tv9uPx3/VL8tv1t+rz+L/ru/uH6iAEC+7kBj/sDAvb7JQJ3/D4C/vxlAs39tgI=","b":[-44328,65124,2],"d":[-44360,64631,-0.2623,-0.965,661,240,5],"g":[-44727,64987,-0.7027,0.7115,64],"y":[-44986,64112,2654,243,298,0],"f":["+f2mAln+4QKV/kED","xf5zAwv/qQSC/68E1v+EBA==","2AD/AyIB2QOHAZQDAQIMA1UDPgLdA7IBaAQCAF4EtP+KBG3/jQUq/z8GAf44BSr9EQX1/Db99fw3/QD9EP07/bj8d/1S/Lb9bfq8/i/67v7h+ogBAvu5AY/7AwL2+yUCd/w+Av78ZQLN/bYC+f2mAg=="],"w":"uf5NA07/MQJd/yICGADpAQ==","q":"qf3v/07/mwEYAOkB","o":["pv5hA7r+dQPB/o0D7/5YBA==","pv5hA5H+TANS/ugCBf65Auv9sgI="],"i":"BC7e/mwDrTj9/SMBrUjK/TEBrVzN/l4ArVxs/vr+rVTl/OMArVSE/H//rYDf/uUAraD3/rUArbBP/hUBrcD3/s0ArcDf/oUArcB//v0ArQDH/j0ArRgo/yYCrRj7/jICAAA7/Sb9AAAR/Vf9AADb/Hv9AACl/J/9AABu/MH9AAA1/OH9AAD8+wD+AADD+x/+AACK+z7+AABQ+1z+AAAX+3v+AADe+pr+AACl+rn+AABt+tv+AABP+gr/AABg+kn/AABx+oj/AACC+sf/AACS+gUAAACj+kQAAAC0+oMAAADF+sIAAADV+gEBAADm+j8BAAD3+n4BAAAh+64BAABa+8wBAACU++oBAADR+wACAAAQ/BICAABP/B4CAACP/CwCAADN/D4CAAAM/VACAABI/WgCAACF/YACAADB/ZcCAAD//Y8CAAA3/rACAABt/tMCAACP/goDAADr/rADAAD6/u8DAAAI/y8EAAAW/24EAABHAaMD"},{"n":"금동초등학교","t":"e","c":[-44395,68167],"p":"RAPO/5j/u/yN/8/8cf/A/EH/z/zN/DgB5v77AZIACAM=","b":[],"d":[-44446,68049,0.0131,0.9999,438,240,4],"g":[-44556,67341,-0.1875,-0.9823,64],"y":[-44396,68445,13041,266,333,0],"f":["RAPO/5j/u/yN/8/8gf/J/A==","P//S/M38OAHm/vsBkgAIA0QDzv8="],"w":"Y//X/DgCwP9HAs//sQF0AM3/l/8=","q":"//8WAc3/l/8=","o":["Xf+9/Er/yPw5/+D80v6X/Q==","Xf+9/HP/wfyc/8H8JgA0/Q=="],"i":"Uj9KAAAAUk99AA4AUl+A/9b/Uld9AFYCUlfv/ukBUl8DAVQAUmOt/mMAUnNV/7v/UoPd/hsAUpMVAOv/UoOt/sMAUrPF/hsAUsOd/9P/UsP1/rv/UsOF/7v/UgMl/7v/CRAM/57/CRBOAJr/CRB8AJn/AAAs/yb9AAAN/179AADt/pf9AADN/tD9AACu/gn+AACO/kL+AABv/nr+AABP/rP+AAAv/uz+AAAQ/iX/AADw/V7/AADR/Zb/AACx/c//AACR/QgAAABy/UEAAABS/XoAAAAz/bIAAAAT/esAAADz/CQBAAAl/T4BAABi/VQBAACf/WsBAADc/YEBAAAZ/pcBAABX/q0BAAAL//YBAABC/xgCAAB5/zsCAACw/10CAADn/4ACAAAeAKMCAABVAMUCAACMAOgCAAC2ALgCAADgAIYCAAAzASICAABdAfABAACGAb4BAACwAYwBAADaAVsBAAADAikBAAAtAvcAAABXAsUAAACAApMAAACqAmEAAADUAi8A"},{"n":"보라매초등학교","t":"e","c":[-44282,14726],"p":"Kf5O/v3+BALqAKMCgwFB/6QBPP4JAeL9","b":[],"d":[-44251,14884,0.0068,1.0,471,240,4],"g":[-43966,14939,0.9847,0.1745,64],"y":[-44277,15080,15770,153,236,1],"f":["Kf5O/v3+BALqAKMCNgH2AA==","QgGzAIMBQ/8=","igEK/6QBPP4JAeL9Kf5O/g=="],"w":"KgHRAB8AqwA=","q":"BQBiAR8AqwA=","o":["RQHWAHQBzP8=","RQHWABYB4AE="],"i":"jiMRAf4ABDC9/9sABECJ/9sABFBy/8AABFiYAAQCBGTp/rIABHQB//oABIQB/0IBBJQJABoCBIQB/4oBBLQ5ADICBMT5ABIBBMT5AEIBBMQZ/7IABAQRASoBBBBN/7EABBCp/7AAAABN/oD+AABb/r/+AABp/v/+AAB3/j7/AACF/n7/AACU/r3/AACi/vz/AACw/jwAAAC+/nsAAADa/voAAADo/joBAAAF/7kBAABW/wcCAACU/xsCAADR/y8CAAAPAEMCAABNAFcCAACLAGsCAADJAH8CAADgAFICAADrABICAAACAZIBAAANAVIBAAAvAZIAAAA7AVIAAABGARIAAABdAZL/AABYASz+AAAgAQv+AADkAP/9AACkAAn+AABkABL+AAAjABz+AADj/yX+AACj/y/+AABi/zj+AAAi/0L+AABh/l7+"},{"n":"난곡초등학교","t":"e","c":[-43734,44027],"p":"ePw1/rX87ACNApEC4QKiAg0DmAJBA30CZwMsAiQEHwCuA93/kwMPAN4BJf86AbT+BwFm/gwA3P0Y/jD9i/wa/g==","b":[-43755,44364,2],"d":[-43953,43960,0.9563,0.2924,777,240,4],"g":[-43434,43675,0.8355,-0.5495,64],"y":[-43621,44006,12741,273,280,0],"f":["ePw1/rX87ACNApEC4QKiAg0DmAJBA30CZwMsAiQEHwCuA93/kwMPAN4BJf9CAbr+","GQGD/gcBZv4MANz9GP4w/Yv8Gv54/DX+"],"w":"HQGp/jL/wf8=","q":"cQDr/zL/wf8=","o":["NAGb/hQBaP7cAET+WgD8/Q==","NAGb/kMBsP7YARX/CwIy/w=="],"i":"eyX/AIT+PzON/1D/P0Od/x7/P19qAQ//P18dAKn+P1fEACwBP1d4/8YAP2PY/2j+P3NoALD+P4Mw/xgAP5MIAID+P4MY/2AAP7N4/xD/P8Ng/3D/P8OQ/+D+P8Oo/5j+PwNg/1j/PxP1/pkAPxMC/20APxMP/0EAPxOJ/7X+PxOW/4n+AACT/Fn+AACZ/Jr+AACf/Nv+AACk/Bz/AACq/Fz/AACw/J3/AAC7/B8AAADT/NsAAAAS/e0AAABQ/f8AAACP/RABAADN/SIBAAAM/jMBAABK/kUBAACJ/lcBAADH/mgBAACD/50BAADC/68BAAAAAMEBAAA/ANIBAAB9AOQBAAC8APUBAAD7AAcCAAA5ARkCAAB4ASoCAAC2ATwCAAD1AU4CAAAzAl8CAAByAnECAACxAoACAADxAoYCAAAsA2wCAABJAzMCAABhA/cBAAB3A7kBAACNA3wBAACjAz8BAAC5AwIBAADPA8UAAADlA4gAAAD7A0oAAADsAxsAAAC1AwIAAACIAyMAAABOAwUAAAAVA+b/"},{"n":"신림고등학교","t":"h","c":[-43471,33751],"p":"1fyVAIn9YgK0BE8B5QQ7AbYEcQBUAgsAbgF6/0MAP/2C/4j8S/0K/q393/7O/Xv/W/0WAA==","b":[-43828,33441,2],"d":[-43715,33241,0.067,0.9978,497,151,5],"g":[-44267,33937,-0.9316,0.3636,64],"y":[-43564,33913,-15037,298,438,0],"f":["8PzaAIn9YgK0BE8B5QQ7AbYEcQBUAgsAbgF6/0MAP/2C/4j8S/0K/q393/7O/Xv/W/0WANX8lQA="],"w":"9fy0ANr9fP9h/lD+cP5B/g3/D/4=","q":"o/+iAA3/D/4=","o":["2/y9AD39uQE=","2/y9AND8ogDc/I0AHf1PAG398/8="],"i":"8ywW/doALDCN/2P/LEDB/1//LFio/ugBLFjGAMMBLFB//oH/LFCdAF3/LIwt/1j/LKyd/nD/LLwV/1j/LMz9/nD/LMzl/nD/LMzN/nD/LAy1/nD/AAAU/fQAAAAs/TABAABD/W0BAABb/akBAABy/eYBAACK/SICAACy/UQCAADy/ToCAAAy/jACAABz/icCAACz/h0CAADz/hMCAAAz/woCAAB0/wACAAC0//YBAAD0/+0BAAA0AOMBAAB1ANoBAAD1AMYBAAA2Ab0BAAB2AbMBAAC2AakBAAD2AaABAAA3ApYBAAB3AowBAAC3AoMBAAD4AnkBAAA4A3ABAAB4A2YBAAC4A1wBAAD5A1MBAAA5BEkBAAB5BD8BAAC5BDMBAAC/BP8AAACwBL8AAACcBIUAAABcBHsAAAAcBHAAAADcA2UAAACcA1oAAABcA08AAAAcA0UAAADcAjoAAACbAi8AAABbAiQA"},{"n":"난우초등학교","t":"e","c":[-42932,35571],"p":"tgE5AJ4BOf/HAeX+VAI+/g4Drv1LAqr8KwGN/Y4A1P1S/y7+Lv9D/mf+F/8t/ZH/If2f/4P9YwBx/WsAg/1jAGD+FALz/vUCTf8EA9b/7QJqAJcC9gApAlEBnQFWAQMBcAF/AIABYwA=","b":[-42727,35296,2],"d":[-43121,35292,0.5793,0.8151,578,240,4],"g":[-43612,35443,-0.3604,-0.9328,64],"y":[-42889,35841,26696,198,340,0],"f":["tgE5AJ4BOf/HAeX+VAI+/g4Drv1LAqr8zgEN/Q==","DwGa/ewAqv0=","0AC2/Y4A1P18ANn9","sv8S/lH/L/4=","Av9x/q7+y/4=","GP42/3j9c/8=","OP2M/y39kf8h/Z//g/1jAHH9awCD/WMAYP4UAvP+9QJN/wQD1v/tAmoAlwL2ACkCUQGdAVYBAwFwAX8AgAFjALYBOQA="],"w":"X/2R//n9NAGA/rsB+P5wAUv/8/4=","q":"KwAOAUv/8/4=","o":["Vf13/zn9gv8h/ZL/JP26/3T9WwA=","Vf13/xn+K/8="],"i":"zDJn/6oAzEJ+/3sAzFLR//P/zFpEAbAAzFqEACgCzFLg/wIAzGYhAGL/zHbx/5L/zIaBAKr/zJbZ/8L/zIbhANr/zLaR/zoAzMZRAJL/zMap/yIAzMaxAML/zAZRAHr/kxHC/lr/kxHo/j//kxEUAGr+AABU/sgBAABy/gICAACV/jkCAAC4/m8CAADc/qYCAAAA/9wCAAA+/+kCAAB+/+MCAAC//9kCAAD5/70CAAAxAJ0CAABoAHoCAACbAFICAADOACoCAAD4APkBAAAcAcMBAAA6AYsBAAA8AUoBAAA+AQkBAABJAckAAACcASQAAACWAeP/AACQAaL/AACOASL/AACrAej+AADRAbT+AAC4AtL9AADsAqr9AADGAnb9AACfAkL9"},{"n":"난향초등학교","t":"e","c":[-42929,51924],"p":"RwLU/tQBUf5CAVr9IgFp/c7/s/0p/8r9EP29/178IABL/dYBnP6YAPz+YgB3/2YA0P+PAAYAwwAsAAoBsgCJAqsATwMJAU8DLAJlAx8CwwIjApcC3AGNAvAB+gHTAekBxQHUAYYB6wDsAcsAEgJTAXcCM/8=","b":[-42647,52436,2],"d":[-42906,51643,0.5052,0.863,420,240,4],"g":[-42995,51338,-0.1518,-0.9884,64],"y":[-42754,51854,-11494,198,213,0],"f":["RwLU/tQBUf5CAVr9IgFp/eD/r/0=","nP+6/Sn/yv0Q/b3/XvwgAEv91gGc/pgA/P5iAHf/ZgDQ/48ABgDDACwACgGyAIkCqwBPAwkBTwMsAmUDHwLDAiMClwLcAY0C8AH6AdMB6QHFAdQBhgHrAOwBywASAlMBdwIz/0cC1P4="],"w":"wf/H/VEBrP1QAl//UAJu/+cBqv8dAPP+","q":"rwC6/x0A8/4=","o":["vf+t/SP/w/3L/hX+","vf+t/cMAdP0="],"i":"YyiS/9P9EzGPANj+E0G/AML+E1mMAK4AE1l9AUIAE22m/8r/E332AKr+E41WAQr/E53W/xIAE40+AcL+E73u/0IAE83u/yL/E82O/2r/E81mANr+Ew2+/zr/AAAfAsv+AABDAYv9AAAOAYb9AADPAJT9AABQ/939AAAZ//r9AADp/ib+AAC6/lL+AACK/n7+AABa/qv+AAAr/tf+AAD7/QP/AADL/S//AACc/Vv/AABs/Yj/AAA8/bT/AAAK/dz/AADR/Pv/AACY/BsAAACP/EkAAACu/IIAAADN/LsAAADs/PQAAAAL/S0BAAAq/WcBAABJ/aABAAB0/Y8BAACj/WIBAADS/TYBAAAC/gkBAAAx/t0AAABg/rAAAACQ/oQAAADI/mQAAAAD/0sAAABE/00AAACE/1IAAAC//20AAAD1/5EAAAAgAMAAAADJAKkCAADHAOoCAADEACsDAAD5ADcDAAA6ATsDAAB6AUAD"},{"n":"성보고등학교","t":"h","c":[-40959,31971],"p":"J/2ZBC3/WwTbAJYCkAE2Ag4CZALKA7UBxAPxAGwD9v4/BMv+tQMA/D/9av1I/Kn9B/wG/g==","b":[-40132,31438,2],"d":[-40734,32302,-0.2019,-0.9794,508,240,5],"g":[-40561,31068,-0.2134,-0.977,64],"y":[-40588,31672,2035,266,298,1],"f":["J/2ZBC3/WwTbAJYCkAE2Ag4CZALKA7UBxAPxAGwD9v4/BMv+tQMA/LABcfw=","bAGA/D/9av1I/Kn9B/wG/if9mQQ="],"w":"kgGK/N4APgE=","q":"cwHV/t4APgE=","o":["jAFw/IQAqfw=","jAFw/IwCPvw="],"i":"jChkAZn8hTi0AQ8AhUiBARkAhVynAlP/hVxcAun9hVSLAML/hVRAAFj+hYC3ADgAhaC3AFAAhbA3AvD/hcBHASAAhcAHAvD/hcCHANj/hQBfASAAhRi9AQwBhRg1AScBhRiBAE0BhRgnAF8BAABZ/XsEAACZ/XMEAADa/WsEAAAa/mQEAABb/lwEAACc/lQEAADc/k0EAAAd/0UEAABL/xkEAAB4/+oDAACk/7sDAADR/4wDAAD+/1wDAAArAC0DAABXAP4CAACEAM8CAACxAKACAADiAHcCAAAcAVkCAABVAToCAACQAR4CAADNATICAAAKAkkCAABHAjMCAACDAhsCAAC/AgQCAAD8AuwBAAA4A9QBAAB1A7wBAACxA6QBAACvA2MBAACtAyIBAACpA+IAAACeA6EAAACTA2EAAACHAyEAAAB8A+H/AABxA6H/AABmA2H/AABbAyH/AABcA+P+AACbA9T+AADbA8f+AAAaBLr+AACIAyP8AABIAzH8"},{"n":"남서울중학교","t":"m","c":[-39779,30193],"p":"PQOBAWMDSQEVA6sA/ALV/40BXP6SAZn9bQFS/UQBUv0+/R7+Gf1O/vD9kgIS/qUC","b":[],"d":[-40039,30509,-0.1915,-0.9815,168,168,4],"g":[-40356,29685,-0.1947,-0.9809,64],"y":[-39908,29906,17650,280,298,0],"f":["PQOBAWMDSQEVA6sA/ALV/40BXP6SAZn9bQFS/UQBUv3h/f79","nf0L/j79Hv4Z/U7+8P2SAhL+pQI9A4EB"],"w":"w/0W/vn+LwE=","q":"f//h/vn+LwE=","o":["vf38/Uf9E/4x/SP+Hv07/hr9Vv4m/ZH+","vf38/cb+x/0="],"i":"gCiU/SP+fzi6/woAf0iH/xQAf1htANr/f1gC/yIAf1D6/7X9f1gE/w0Af4Rp/iIAf6Th/joAf4RZ/zoAf7QBAAoAf8TJ/joAf8QR/zoAf8QZAPL/fwT5/joAfhgy/x8BAAA/A1MBAAAxAxoBAAAUA98AAAD8AqQAAAD0AmMAAADtAiIAAADlAuL/AAC5ArP/AACMAoT/AABeAlb/AAAxAif/AAAEAvj+AADWAcr+AACpAZv+AAB8AW3+AAB3AS3+AAB4Aez9AAB6Aav9AABiAXD9AAAlAXD9AADlAH39AACmAIn9AABp/S7+AAA2/U/+AAA+/Y7+AABK/c7+AABX/Q7/AABk/U3/AABw/Y3/AAB9/c3/AACJ/Q0AAACW/U0AAACj/YwAAACv/cwAAAC8/QwBAADI/UwBAADV/YsBAADh/csBAADu/QsCAAD7/UsCAAAN/oYCAABL/oACAACL/nICAADI/ywCAAAHAB4CAABHABAC"},{"n":"성보중학교","t":"m","c":[-39392,31364],"p":"gf3//Sb+KgFU/VkBq/1PA+b/xwIEAKUCUADuAXYAxQHCAYQB9wGLAT4CzwGnAsEBsgLS/wwCK/3NAQH9","b":[],"d":[-39396,30867,0.2255,0.9742,640,132,4],"g":[-38832,30783,0.9717,-0.2363,64],"y":[-39258,31201,-13433,298,468,0],"f":["gf3//Sb+KgFU/VkBq/1PA+b/xwIEAKUCUADuAXYAxQHCAYQB9wGLAT4CzwGnAsEBsgLS/zgC3f0=","JwKa/QwCK/3NAQH9gf3//Q=="],"w":"HgK//f//G/4=","q":"hgBd////G/4=","o":["OAK5/RUCKv3iAQf9xwED/aoBCv0=","OAK5/XECuP4="],"i":"nCQPApL9lDC1/0X+lECD/1D+lFix/8oAlFjnAUcAlFAm/3L+lFi2/7UAlIx0/sn+lKC8/oH+lIyM/in/lMxk/1H+lMwE/2n+lMyk/on/lAxM/1H+AACj/S/+AACw/W/+AAC9/a7+AADK/e7+AADX/S7/AADk/W3/AADx/a3/AAD+/e3/AAAL/iwAAAAY/mwAAAAl/qwAAAAy/uwAAAA+/isBAAAK/kkBAADL/VcBAACL/WUBAAB1/Y8BAACA/c8BAACM/Q8CAACX/U8CAACi/Y8CAACt/c8CAAC4/Q8DAADc/SsDAAAb/hwDAABa/gwDAACZ/v0CAADY/u4CAAAY/98CAABX/9ACAACW/8ECAADV/7ICAAD6/34CAAATAEICAAAsAAYCAABMAM8BAAB/AKsBAAC/AJ4BAAD/AJIBAAA/AYUBAAB+AXgBAAC+AWwBAAD+AXUBAAAvAqABAABnArEBAACQApQB","v":[-39460,30814,2275,320,66]},{"n":"문창중학교","t":"m","c":[-39282,14655],"p":"f/6n/jP+E//I/d3+Bv09ABwA1gFUAHkBBQHmAbMBIgExAnIBBAN5AA0A2P0=","b":[-38999,14901,2],"d":[-39117,14429,-0.6394,0.7689,789,240,4],"g":[-39231,14137,0.6635,-0.7482,64],"y":[-39382,14644,8770,288,318,0],"f":["f/6n/jP+E//I/d3+Bv09ABwA1gFUAHkBBQHmAbMBIgExAnIBBAN5AE0AEf4=","GQDj/Q0A2P1//qf+"],"w":"JwAI/t3/g/6dACj/","q":"nP/1/50AKP8=","o":["OQD0/SMA3/0MANX9Uf82/g==","OQD0/QMBpv4="],"i":"PD5JACX/PE4hAAT/PF7yAI7/PFZ1/1gBPFZG/lwAPF7hAJn/PILeAHgAPKKO/1D+PIL+/rD+PLK+/2j+PMLeAHD/PMI+AQAAPMJWAej/PALGAFj/PB4nAaH/PB5uAdv/PB6RAfn/PB61ARYAAAB+/tL+AABZ/gf/AAAp/in/AADv/Qv/AADC/Rn/AACj/VL/AACD/Yv/AABk/cT/AABF/f3/AAAp/TUAAABj/VMAAACd/XAAAADW/Y4AAAAQ/qwAAABK/soAAACE/ugAAAC9/gYBAAD3/iMBAAAx/0EBAAAWALEBAAA4AHkBAADd/wz+AACj/yr+AAAw/2b+AAD2/oT+AAC9/qL+"},{"n":"남부초등학교","t":"e","c":[-39075,26741],"p":"RP3H/iv+aAIqAn8BcQKj/Q==","b":[-38868,26858,2],"d":[-39417,26523,0.2137,0.9769,1013,240,4],"g":[-39722,26642,-0.9706,0.2409,64],"y":[-39356,26927,-29262,258,298,0],"f":["RP3H/nH9fP8=","gv2+/yv+aAIqAn8BPAKDAA==","RgL8/3ECo/1E/cf+"],"w":"i/2Z/63+Mv8=","q":"5/66AK3+Mv8=","o":["cf2f/7H9pQA=","cf2f/z390/5W/br+c/2z/g=="],"i":"nyyn/cP/jDB9/or/jEBK/pX/jFS6/T8AjFzF/8z/jFwUADUBjFTP/UAAjGgk/1P/jHgc/pv/jIjs/bP/jJhs/1P/jIi0/zv/jLjM/2v/jMj0/mv/jMic/1P/jMhM/oP/jAik/eP/AACn/fP/AAA0/isCAABb/kQCAACb/jYCAADa/icCAAAZ/xkCAABZ/woCAACY//wBAADX/+0BAAAXAN8BAABWANEBAACWAMIBAADVALQBAAAUAaUBAABUAZcBAACTAYgBAADSAXoBAAASAmsBAAAYAiwBAAAcAusAAAAhAqoAAAA4Amb/AAA9AiX/AABCAuT+AABGAqP+AABLAmP+AABQAiL+AABUAuH9AAA2Asj9AAD3Adb9"},{"n":"난우중학교","t":"m","c":[-38746,46975],"p":"owHdAH4Crv5hAp/+XwGf/voAjv5kAEf+DAAO/tH/2v3J/+P9TP96/SL+2gAX/uwAAf72APH9SwFE/lECYv5YAoP+UAKRAfAA","b":[],"d":[-38892,47102,0.4862,-0.8739,321,226,4],"g":[-39155,46992,-0.9456,-0.3255,64],"y":[-38680,46858,10631,273,340,0],"f":["owHdAH4Crv5hAp/+XwGf/voAjv5kAEf+DAAO/tH/2v3J/+P9TP96/XP+8P8=","XP4yACL+2gAX/uwAAf72APH9SwFE/lECYv5YAoP+UAKRAfAAowHdAA=="],"w":"eP4XAOb+JgB0/3QA","q":"QgCL/3T/dAA=","o":["X/4OABr+1QD+/fkA","X/4OALb+D/8="],"i":"KCt5/koAtTbG/2oAtUbz/4MAtV6EAfr+tV4TAC3+tVZxAOkAtV50AQn/tYLJ/lr/taIxANoAtYL5/vr+tbJJAPIAtcIZAMIAtcKx/or/tcKZ/ur/tQLR/5IAAAC1//L9AACE/8n9AABV/6n9AABA/+f9AAAr/yT+AAAV/2L+AAAA/5/+AADr/tz+AADW/hr/AABX/osAAABC/sgAAAAj/gABAAAN/jkBAAAY/ncBAAAr/rUBAAA//vMBAABT/jECAACI/jMCAADE/hgCAAD//v0BAAA6/+MBAAB2/8gBAACx/60BAADs/5MBAAAnAHgBAABjAF0BAACeAEMBAADZACgBAAAVAQ4BAABQAfMAAACJAdUAAACjAZoAAAC7AV4AAADTASEAAADqAeX/AAACAqj/AAAaAmz/AAAxAi//AABJAvP+AABdArj+AAAcArf+AADbAbf+AACaAbf+AABZAbf+AAAZAaz+AADbAJr+"},{"n":"남강중학교","t":"m","c":[-37300,41607],"p":"QALsAHICswC8Ap8A8wIcAHsDNQDNAyUAPgR5/0MEDv8vBNX+nf5M/p3+U/4O/k7+uP03/l39Lv7+/Cn+xPxG/pr89ACN/EYB1PxfAQ39YAEBAf4BcAELAgQCCAI6AtcB","b":[-37042,41924,2],"d":[-36910,41572,-0.9993,-0.037,653,83,4],"g":[-37685,41177,0.0347,-0.9994,64],"y":[-37530,41491,15339,250,298,0],"f":["QALsAHICswC8Ap8A8wIcAHsDNQDNAyUAPgR5/0MEDv8vBNX+6AGd/g==","jwGV/qH+Tf4=","XP5Q/g7+Tv64/Tf+Xf0u/v78Kf7E/Eb+mvz0AI38RgHU/F8BDf1gAQEB/gFwAQsCBAIIAjoC1wFAAuwA"],"w":"fv5k/nkB3P8=","q":"Gv+M/3kB3P8=","o":["f/5J/gn+Q/6y/S3+d/0n/g==","f/5J/rH+Rv58/2D+"],"i":"6SdN/nP+6DtXAOP/6EtVABcA6F/c/47+6FfJ/5cA6FdY/okA6F/V/6L+6INNAFEA6KNNAJkA6INlAAH/6LNlALn+6MNNAJH/6MNlAJH/6MNlACEA6AOl/5kA6Bt+Ad7+6Bt4AWj/6BtwAU4AAAAM/mb+AADN/VX+AACN/Uv+AABN/UX+AAAM/UL+AADa/GH+AADW/KL+AADS/OL+AADO/CP/AADL/GT/AADH/KX/AADD/Ob/AAC//CcAAAC7/GgAAAC3/KkAAACz/OoAAACq/CoBAADa/EcBAAAb/UkBAABb/VQBAACb/V4BAADb/WgBAAAb/nIBAABc/nwBAACc/oYBAADc/pABAAAc/5oBAABd/6QBAACd/64BAADd/7gBAAAdAMIBAABdAMwBAACeANYBAADeAOABAAAeAekBAABfAfEBAACgAfIBAADhAfEBAAAYAtYBAAAkApoBAAAlAlkBAAAnAhgBAAAxAtkAAABbAqgAAACWApAAAAC7AmIA"},{"n":"남강고등학교","t":"h","c":[-37004,40491],"p":"7AIe/t8CfP6+AqH+NgGj/gUBYf7oAB/+0ACv/eoALP2wAA/9JP/H/Gb+B/0P/Qn9dvzf/A/8FP0Z/Gn+F/zH/3T82wCI/DoB0vxTAQv97wEH/UACeP1EAnf9WQJd/nkC8QDDAkAB5QI/AxEDngMRA8gD+QLlA9gC/QMo/vEDB/4FA/X9","b":[],"d":[-37035,39947,-0.1582,0.9874,417,225,5],"g":[-37694,41069,-0.0321,0.9995,64],"y":[-36378,40707,-1589,288,298,0],"f":["7AIe/t8CfP6+AqH+NgGj/gUBYf7oAB/+0ACv/eoALP3XACP9","zQAe/bAAD/0k/8f8Zv4H/Q/9Cf12/N/8D/wU/Rn8af4X/Mf/dPzbAIj8OgHS/FMBC/3vAQf9QAIr/UEC","cP1DAnj9RAJ3/VkCXf55AvEAwwJAAeUCPwMRA54DEQPIA/kC5QPYAv0DKP7xAwf+BQP1/ewCHv4="],"w":"Tv0wAt//7f0=","q":"cgLYAN//7f0=","o":["Tf1LAmv9TQJ3/V8Civ1kAjr+dgI=","Tf1LAhH9SgII/TYCC/36AeD8iQE="],"i":"6y9+/S4CmDNAAacAmENIAXQAmFt7A70BmFu1A1EAmFMuAV8BmFNpAfL/mI+vAX//mK/3AX//mL+vAWf/mM9nAd//mM9/AWf/mM8/Apf/mA9nAX//AAD/AkT+AAD2AoT+AADMArX+AACLArn+AABKArr+AAAJArr+AADIAbr+AACHAbr+AABGAbv+AAATAZz+AADtAGf+AADUACz+AAAI/+n8AADK/v78AACN/hP9AABO/h/9AAAN/iD9AADM/SD9AACL/SH9AABK/SH9AAAJ/SD9AADK/A/9AACL/P78AABQ/A79AAAo/DX9AAAq/Hb9AAAs/Lf9AAAu/Pj9AAAw/Dn+AAAx/Hr+AAAw/Lv+AAAw/Pz+AAAw/D3/AAAv/H7/AAAv/L//AABC/P3/AABX/DsAAABs/HgAAACB/LYAAACS/PQAAACp/CsBAADl/EQBAAD8/IABAAAT/b0BAAAj/fsBAACn/UgC"},{"n":"광신고등학교","t":"h","c":[-36548,49170],"p":"TgDK+s/8ofpR/Pb6QPw9/bb/lP/f/9j/1P8DABL89ABL+3kJH/yTCa7/0QMhACYDmAF/ATMCAwJDA24B+gP1AEYErwD2BNX/UgU9/2wFyf7FBcj7/QXO+8wFxvvmBTv7HAUi+9wC8fo=","b":[-35400,48548,1,-36637,48459,2],"d":[-36946,48033,-0.0404,0.9992,537,240,5],"g":[-35939,49660,0.481,0.8767,64],"y":[-37388,50371,30744,213,298,1],"f":["TgDK+s/8ofpR/Pb6QPw9/bb/lP/f/9j/1P8DABL89ABL+3kJH/yTCa7/0QMhACYDmAF/AcYBpwE=","JQL3ATMCAwJDAvsB","fwLaAUMDbgH6A/UARgSvAPYE1f9SBT3/bAXJ/sUFyPv9Bc77zAXG++YFO/scBSL73ALx+k4Ayvo="],"w":"WALbAeEAcwDSAGQAl/8p/3n/7f5y/pz7","q":"uPyxBOL/+//x/7//Af8q/nL+nPs=","o":["ZQLyAVIDcAE="],"i":"1D/O/HID1E8C/XUD1FPm++kD1FPN+1oF1Fuj/QcE1FuK/XgF1Icj/HED1Kdr/HED1LdD/XED1Mej/YkD1Meb/HED1Me7/aED1Ae7/YkDAAAvAOH6AADu/976AACt/9v6AABs/9j6AAAr/9X6AADq/tL6AACp/s/6AABo/sz6AAAn/sn6AADm/cb6AACl/cL6AABk/b/6AAAj/bz6AADi/Ln6AACr/Nf6AAB1/Pv6AABn/Db7AABm/Hf7AABk/Lj7AABi/Pn7AABg/Dr8AABe/Hv8AABc/Lz8AABa/P38AABj/Dj9AACZ/Fz9AADP/IH9AAAE/aX9AAA6/cn9AABw/e79AACm/RL+AADc/Tf+AAAS/lv+AABI/n/+AAB9/qT+AACz/sj+AADp/uz+AAAf/xH/AABV/zX/AACL/1r/AACP/y0AAABQ/z0AAAAR/00AAADS/l0AAACT/mwAAABU/nwA"},{"n":"대림초등학교","t":"e","c":[-35825,9302],"p":"QwNC/zv+mP4V/Zj+Ef1oAKr9bgCk/TkBjQJWAZECfQA4A34A","b":[],"d":[-35693,9311,0.9986,0.0522,226,240,4],"g":[-36574,9209,-1.0,-0.0089,64],"y":[-35420,9356,30888,236,258,0],"f":["QwNC/+QCNv8=","2wI1/5gCLP8=","QwIh/zIB/P4=","/AD1/jv+mP4V/Zj+E/2A/w==","E/3F/xH9aACq/W4ApP05AY0CVgGRAn0AOAN+AEMDQv8="],"w":"Jf2j/3D9IwB//TIAu/1uALv99QDK/QQBUP8TAXwAbgCLAF8AkQAKAA==","q":"lQE2AJEACgA=","o":["Cv2j/xH9t/8Q/U0AHP1fAFf9YgA=","Cv2j/xL9e/8P/Zr+"],"i":"3jO5AFEA3kO3AIUA3lOoAIn/3lOXAMkA3luSAqP/3lO8AI//3mdxAAgB3neJAKgA3oeRASj/3pehACj/3ofpABD/3rdZANgA3sehAHD/3sehAFj/3sfRADgB3gehAND/AAANA1P/AADMAkv/AADLASn/AABKARj/AACIAP7+AAAIAO3+AADH/+X+AACH/9z+AABG/9T+AAAG/8v+AADF/sP+AACF/rr+AACC/bD+AAAq/SIAAAA7/VIAAAC9/R8BAAD7/SMBAAA8/iUBAAB9/iYBAACB/ywBAADC/y4BAAADAC8BAABEADEBAACFADIBAADGAmUAAAAHA2YAAAAiAz8AAAAlA/7/AAAnA73/AAApA3z/"},{"n":"원신초등학교","t":"e","c":[-34545,46647],"p":"AwHZ/Xn9BP9a/T3/j/14/13+hgDP/pgB//5RAiX/kgKN/xsC6v/WAVUAmgGmAHsBUAFMAZsCHQE=","b":[-34275,46591,2],"d":[-34875,46499,0.5287,0.8488,377,118,4],"g":[-35036,46687,-0.7952,0.6063,64],"y":[-34727,46825,-26359,168,298,0],"f":["AwHZ/Xn9BP9a/T3/j/14/wD+DQA=","Kv5DAF3+hgDP/pgB//5RAiX/kgKN/xsC6v/WAVUAmgGmAHsBUAFMAZsCHQEDAdn9"],"w":"I/4dALz+d/8=","q":"Sv+yALz+d/8=","o":["Dv4tAFX+jACO/hYB","Dv4tAGf9Wv8="],"i":"SlUI/6oBSl2N/7r/Sl1AAP0ASlVq/mIASmnK/+n/Snki/1n/SomC/3H/Splq/1n/Soma/4n/Srmy/6H/SskK/3H/SslS/0H/Sska/un/Sgni/0kAAADaAP/9AACdABT+AABfACj+AAAhAD3+AADj/1H+AACm/2X+AADt/qL+AACv/rf+AABx/sv+AAAz/uD+AAD2/fT+AAC4/Qj/AACC/Sb/AACU/Vn/AAC8/Yz/AADk/cD/AACu/goBAADH/kYBAADg/oIBAADy/sABAAAC//8BAAAT/z4CAAAz/10CAABe/ywCAACM//4BAADA/9cBAABpAHgBAACmAGIBAADlAFABAAAkAT8BAABjATEBAACjAScBAADkAR4BAAAkAhUBAABkAgwBAABjAuAAAABHAqYAAAAqAmsAAAAOAjEAAADxAff/AAB/AQ3/AABjAdL+"},{"n":"신림초등학교","t":"e","c":[-34414,35150],"p":"Mf4xAo0BVwL4AXoCRAIwAqACvP5aAsj9cf98/aX+gv2J/Qb/Iv3SAT399wGI/fQB","b":[-33937,34981,2],"d":[-34405,35285,0.103,-0.9947,753,240,4],"g":[-34267,34536,0.101,-0.9949,64],"y":[-34423,34849,14676,280,348,0],"f":["Mf4xAo0BVwL4AXoCRAIwAqACvP5aAsj9tQCd/Q==","cACW/XH/fP2l/oL9if0G/yL90gE9/fcBiP30ATH+MQI="],"w":"kQCr/QoAegA=","q":"9//T/goAegA=","o":["lACR/Yf/df0=","lACR/aABq/0="],"i":"vTfY/wAAvUel//r/vV/sAMj9vV8//5z9vVewAAoAvVcD/93/vWNK/wQAvXPiABwAvYNqABwAvZOaADQAvYNSABwAvbN6/wQAvcNCAez/vcOCABwAvcMSARwAvQMqARwAvRdnAZkAvRc6AZUAvRcMAZAAvRfeAIsAvRewAIYAvReDAIIAvRdVAH0AvRfL/28AvRee/2oAvRdw/2UAvRdC/2EAvRcU/1wAAABU/hsCAACU/h0CAADV/iACAAAW/yMCAABX/yYCAACY/ykCAADZ/ywCAAAaAC8CAABbADICAACcADQCAADdADcCAAAeAToCAAAvAgwCAAA2AssBAAA9AosBAABDAkoBAABKAgkBAABRAskAAABYAogAAABeAkcAAABlAgcAAABsAsb/AABzAoX/AAB5AkX/AACAAgT/AACHAsP+AAB3AoX+AABlAkb+AABTAgj+AAAyAtz9AADxAdX9AACwAc/9AABwAcj9AAAvAcL9AAAsAKf9AADs/6H9AACr/5r9AABq/5T9AAAp/5b9AACs/qL9AACF/tf9AABf/gv+AAA4/j/+AAAS/nT+AADr/aj+AADF/d3+"},{"n":"신우초등학교","t":"e","c":[-30156,51419],"p":"qQE1/RX+ZP3V/ZH9Ff5v/4P+OQOk/l8DB/9bA1j/BgNeAKACuAF8AvIBLAIBAq0B3QFq/Q==","b":[-30127,51920,2],"d":[-29880,51351,-0.9987,0.0504,1077,240,4],"g":[-30151,50726,-0.0507,-0.9987,64],"y":[-30248,51381,504,298,400,1],"f":["qQE1/SgASf0=","4/9M/RX+ZP3V/ZH9Ff5v/4P+OQOk/l8DB/9bA1j/BgNeAKACuAF8AvIBLAIBAq0B3QFq/akBNf0="],"w":"BgBc/XD+sv1h/tD9cP4q/n/+Of4HAb3/","q":"pP/a/wcBvf8=","o":["BQBC/ff+T/0=","BQBC/RMBM/0="],"i":"ITzmAAYAIUzpADkAIVzkAMIAIVzLANL+IVR9/uEAIVRk/vH+IWCQAGP+IXDtAGUAIYBdAG0BIZDtAHX/IYClAG0BIbTVAC3/IcDVAP3+IcDVAOX+IcDtAJUAIQDtAN0AIRzrAOv9IRzuABn+IRzwAEf+IRzyAHX+IRz1AKP+IRz3ANH+IRz5AP/+IRz8AC3/IRwHARMAIRwKAUAAIRwMAW4AIRwOAZwAIRwRAcoAIRwTAfgAIRwVASYBIRwYAVQBIRwaAYIBIRwcAbABAACBAU/9AABBAVP9AAAAAVb9AAC/AFn9AAB+AFz9AAA9AGD9AAD4/nD9AAC3/nT9AAB2/nf9AAA2/nr9AAD8/ZP9AAD1/cz9AAD+/Q3+AAAH/k3+AAAP/o7+AAAY/s7+AAAh/g//AAAp/k//AAAx/o//AAA4/tD/AABA/hEAAABH/lEAAABO/pIAAABV/tIAAABd/hMBAABk/lQBAABr/pQBAABz/tUBAAB6/hUCAACB/lYCAACI/pcCAACQ/tcCAACX/hgDAAC4/kYDAAD5/kQDAAAn/xcDAABY/+0CAACU/9UCAADR/74CAAANAKYCAABKAI4CAACKAIQCAADKAH0CAAALAXYCAABMAXACAACMAWkC"},{"n":"미림여자정보과학고등학교","t":"h","c":[-30103,47223],"p":"pf2pAon/ewLP/7IBdQOfAbEDGwCRAwkAhAPh/+gDzf0r/c396vzr/rj8WQCu/OMAsPxUAw==","b":[-30666,47623,2],"d":[-29911,47131,-0.9855,-0.1698,480,240,5],"g":[-29201,47196,0.9948,-0.1016,64],"y":[-30418,47119,-2854,298,333,0],"f":["pf2pAon/ewLP/7IBOgOgAQ==","fANtAbEDGwCRAwkAkAMGAA==","igPD/+gDzf2iA839","KwPN/bkBzf0=","+ADN/Sv9zf3q/Ov+uPxZAK784wCw/FQDpf2pAg=="],"w":"dAPn/zQDGwBiAt//NgGz/usApP7NAOD+swCi/w==","q":"xf6Y/7MAov8=","o":["jwPk/74D3v4=","jwPk/5cD/f+pAwsAsQMhAJUD0wA="],"i":"QiRrA7j/Rjv4//L/Rkvq/yQARluz/7UARlsnACn/RlNk/QgARlPY/Xv+Ro9WAKX+Rq8mAGX/Rr8OAI3+Rs8mAE3/Rs8+AO3+Rs8+AAX/Rg8OAMX/kRucAAsAAAC0/ZACAAD1/YoCAAA2/oMCAAB2/n0CAAC3/ncCAAD4/nECAAA4/2sCAAB4/2MCAACO/yYCAACj/+gBAAC4/6sBAADy/5kBAAAzAJgBAAB0AJcBAAC1AJUBAAD2AJQBAAA3AZMBAAB4AZEBAAC5AZABAAD6AY8BAAA7Ao0BAAB8AowBAAC9AosBAAD+AokBAABvAygBAAB5A+gAAACDA6cAAACNA2cAAACXAycAAACAA3f/AACMAzf/AACYA/f+AACkA7f+AACvA3f+AAC7Azf+AADHA/f9AADZAuX9AACYAuX9AABXAuX9AAAWAuX9AADVAeX9AADRAOX9AACQAOX9AABPAOX9AAAOAOX9AADN/+X9"},{"n":"서울대학교 관악캠퍼스","t":"u","c":[-12036,55159],"p":"bw4UAWITHf1sFQn6TBQ897YVqvcgFrX2Txay9NwVd/E2GAzuoBc77agYhOzSFzTrWxru6OEbRuamHJrk5xzq4+QcF+NpHM3egRHN3m4RBOBwEXThrBG1574RcejbEb/oEhL26CYS/ug0Eq7pFRL/6SwSleqgEavqyRF5690RLuzNEajsCxEi8M8Q4/CPEIDxORD08TwNp/UKDQn21gyI9oUMaffhC7T3jgvB9x8LuveFCpv3oAla99MHE/fCBsH2PQZv9uYF7/XYBUj12QWH9DMGZPBlBqnvnwb/7twHVuwFCKPrIQhe6isIROfWCGDnjwlh560K9eV7C8vk1Qde4sIH8uGLCA/hwwU23wcGzd7/8s3elvGs37PwB+AA8Cfg4O9F4KPv1+Cy7+bhlfAW5PjwPeVC8SDnmfMF9c/zdvbJ8073sPPW977yBPsY8jD6q/EY+jnxKvrH8Ij6ifDr+mfwavtA8EP84u0l/oftiP5N7fD+J+1X/yvtyf+A7iQG2u5kCSrv7glp73AMiO/MDMnw7Q4C8rQQXfNvEXf0IxI89RISovbsF/P23hzq9lEdzva+HdX1MCCx9bogDvXTJAP1pSUz9QcoNfXCKC31likb9Vgq8fQwK6D0KSxG86sv5fLIMMryazHH8hUy5/KeMiLzNjOH884z8/MvNIv0gzR290U13vdfNZH4fDVW+Xc17vlgNWr6OjUe+840WPuZNN77EjRN/GszmPy9Mqf8ezK6/OcxvPwtMfX8HTGM/ykxMP+6K9T/JivQ/7EpRv+2KUv/Qybe/0Qm8f+OI1//jSNe/0wjyf5II8b+eiMZ/nojWgG8Gn0BIxoqAt0YYQJdGIcDKRYVBGQVbQUNE+IH4w5yCkEL5wqtClML/QmrCxgJ3gtMCI4MFgX2DKsD","b":[-7188,48702,1,-12769,55350,2],"d":[-6066,49162,-0.5409,-0.8411,589,240,5],"g":[-7513,48898,-0.9993,0.0379,90],"y":[-6576,49159,24024,280,468,1],"f":["bw4UAWITHf1sFQn6TBQ897YVqvcgFrX2Txay9NwVd/H+FUbx","LBYC8VwXSe8=","ahc179UXme4=","ABhb7jYYDO6gFzvtqBiE7NIXNOtbGu7o4RtG5qYcmuTnHOrj5BwX42kczd7LG83e","PxrN3tQYzd4=","0BfN3uQUzd4=","EBPN3oERzd5uEQTgbxGH4A==","bxH84HARdOGpEVvn","rRG6574RcejbEb/oEhL26CYS/ug0Eq7pFRL/6SwSleqgEavqyRF5690RLuzNEajsCxEi8M8Q4/CPEIDxORD08TwNp/UKDQn21gyI9oUMaffhC7T3jgvB9x8LuveFCpv3oAla99MHE/fCBsH2PQZv9uYF7/XYBUj12QWH9DMGZPBlBqnvnwb/7twHVuwFCKPrIQhe6isIROfWCGDnjwlh560K9eV7C8vk1Qde4sIH8uGLCA/hgAaz3w==","Ywah38MFNt8HBs3e1AXN3g==","1wPN3tgBzd4=","yAHN3m3+zd4=","bP3N3rb3zd4=","2vbN3jHzzd4=","6+864ODvReCj79fgsu/m4ZXwFuT48D3lQvEg55nzBfXP83b2yfNO97Dz1ve+8gT7GPIw+qvxGPo58Sr6x/CI+onw6/pn8Gr7QPBD/OLtJf6H7Yj+Te3w/iftV/8r7cn/gO4kBtruZAkq7+4Jae9wDIjvzAzJ8O0OAvK0EF3zbxF39CMSPPUSEqL27Bfz9t4c6vZRHc72vh3V9TAgsfW6IA710yQD9aUlM/UHKDX1wigt9ZYpG/VYKvH0MCug9CksRvOrL+XyyDDK8msxx/IVMufynjIi8zYzh/POM/PzLzSL9IM0dvdFNd73XzWR+Hw1Vvl3Ne75YDVq+jo1HvvONFj7mTTe+xI0TfxrM5j8vTKn/HsyuvznMbz8LTH1/B0xjP8pMTD/uivU/yYr0P+xKUb/tilL/0Mm3v9EJuf//yQ=","xP56Ixn+eiNaAbwafQEjGioC3RhhAl0YhwMpFhUEZBVtBQ0T4gfjDnIKQQvnCq0KUwv9CasLGAneC0wIjgwWBfYMqwNvDhQB"],"w":"vRGK57wRF+XLEQjlQhP55EsXiOg=","q":"VBWQ6EsXiOg=","o":["ohGL57IRXOjCEZXo","ohGL55cRfeY="],"i":"Hjo0FlzpHkoRFoLpHlJBFfbmHlK6E6PoHlpnFSrqHlJKFQrnHqZvF+XnHrY/F7XnHsY/Fy3oHsZXFxXoHsYPF53nHgbHFr3odRkqGPPndRkEGAzodRndFyTodRm2Fz3odRmQF1bodRn1FrrodRnOFtPodRmnFuzodRmBFgTpAABwDvQAAADGDq8AAAAcD2oAAAByDyYAAADHD+H/AAAdEJz/AABzEFf/AADJEBP/AAAfEc7+AAB1EYn+AADLEUT+AAAgEgD+AAB2Erv9AADMEnb9AAAiEzH9AABsE+L8AACpE4b8AADmEyr8AAAiFM/7AABfFHP7AACcFBf7AADZFLz6AAAWFWD6AABQFQT6AAAnFZ75AAD+FDj5AADVFNL4AACsFGz4AACDFAb4AABaFJ/3AAA0FDn3AACVFDn3AAD+FFn3AABnFXn3AAC5FWf3AADlFQL3AAAKFpv2AAAUFi72AAAeFsD1AAAoFlP1AAAzFuX0AAAvFnj0AAAgFgv0AAAQFp7zAAABFjHzAADyFcTy"},{"n":"과천중앙고등학교","t":"h","c":[17710,95954],"p":"ggDZAo0AnQI9AnQCMAKVASUCvf4yAvf80P1m/dD9JgJ4/p4C8P58A7v/HQM=","b":[17656,96289,2],"d":[17618,95436,0.0932,0.9956,607,240,5],"g":[17695,95234,-0.0981,-0.9952,64],"y":[17997,96005,1122,206,298,1],"f":["ggDZAo0AnQI9AnQCMAKVASUCvf4yAvf8EwAt/Q==","z/80/dD9Zv3Q/dz9","0P0oAdD9JgJ4/p4C8P58A7v/HQOCANkC"],"w":"8/9C/UsAdf1aAIT9aQDt/bX/C/6m/wf+","q":"HwEzAKb/B/4=","o":["8P8n/eP+Qf0=","8P8n/f0ADP0="],"i":"STD7APX+SUAvAe/+SVwKAtIASVzgAWP/SVRdAAMBSVQ0AJP/SYC4AAf/SaAQAB//SbC4AO/+ScAoAE//ScCIAAf/ScAoAGf/SQAoADf/PRBJ/xT+PRC3APL9AACcAIQCAADdAH4CAAAeAXcCAABeAXECAACfAWsCAADgAWUCAAAhAl8CAAAgAiECAAAdAuABAAAZAp8BAAAXAl4BAAAWAh0BAAAUApsAAAATAloAAAASAhkAAAARAtj/AAAQApf/AAAPAlb/AAAOAhX/AAAOAtT+AAAOApP+AAAQAlL+AAASAhH+AAAUAtD9AAAWApD9AAAYAk/9AAAVAhL9AADUARn9AACUAR/9AABTASX9AAASASz9AADSADL9AACRADn9AABQAD/9AACO/1L9AABN/1j9AAAN/1/9AADM/mX9AACL/mz9AABL/nL9AAAK/nj9AADo/Zr9AAD4/SQCAAAs/koCAABh/nACAACR/poC"},{"n":"과천외국어고등학교","t":"h","c":[19295,85695],"p":"wgAjAmEC0/8tAH7+4f4w/pn97v8=","b":[19602,85863,2],"d":[19092,85822,0.5741,-0.8188,945,117,5],"g":[19879,85685,0.8184,0.5746,64],"y":[19188,85606,9592,190,333,0],"f":["wgAjAjUCEwA=","XALa/2EC0/8tAH7+4f4w/rj9xP8=","of3j/5n97v+p/fr/","tgAbAsIAIwI="],"w":"OgLs/2ABnv89/3QA","q":"lf+n/z3/dAA=","o":["UAL8/2MC3/9cAs3/qAFi/w==","UAL8/y4CIwC0Ac0A"],"i":"cTYJ/xgAcUbe/vr/cV6xAHr/cV5f/43+cVbL/8IAcVZ5/tX/cYJRAAABcaKBALgAcbL5ABAAccJB/jj/ccKxAHAAccIp/lD/cQKR/6AAcRYXAAcBcRbx/+0AcRbE/hoAcRYt/rD/cRYH/pb/AAACArX/AADKAZT/AACTAXL/AABbAVH/AAAkAS//AADsAA3/AAC0AOz+AAB9AMr+AABFAKn+AAAKAI/+AADL/4D+AACM/3H+AABM/2L+AABm/gD/AAAZ/mn/"},{"n":"과천여자고등학교","t":"h","c":[19380,85139],"p":"zvzKAT/9FwKK/lUA2v+lABAC+gE6A6wA6v6G/Q==","b":[],"d":[19076,84965,0.8774,0.4798,1143,162,5],"g":[19960,85586,0.7461,0.6658,64],"y":[19572,85188,-20713,190,298,0],"f":["zvzKAT/9FwJF/Q4C","g/26AYr+VQDa/6UAEAL6AS0C2QE=","WwKlAToDrADq/ob9zvzKAQ=="],"w":"NwKzAdv+WP8=","q":"wAAxANv+WP8=","o":["SwLFAWoCnAHzAv4A","SwLFASQC8QEPAvcBdAGbAQ=="],"i":"JSJKAoQBujK1/3//ukLO/1H/ula+/4kAulYCAToBul5+ACn/ul7DAdr/uopu/w4Auqr+/wb/urpW//b/uspW/z4Ausrm/zb/uspu/24AugpW/1YAuhKg/s3/uhK2/qX/uhIP/wT/uhIl/9v+uhI7/7P+uhJR/4v+uhJn/2L+uhJ9/zr+AABI/oYAAABv/lEAAACn/kMAAADm/lIAAAAl/2EAAACk/38AAAAxAVcBAABpAXkBAACgAZsBAADYAbwBAAAPAtcBAABlAnYBAACRAkYBAAC8AhUBAADnAuUAAAASA7QAAADnAo0AAACyAmcAAAB+AkAAAABJAhoAAAAVAvT/AADgAc3/AACsAaf/AAB3AYH/AABDAVr/AAAOATT/AADaAA7/AAClAOf+AABxAMH+AAA8AJv+AAAIAHT+AADT/07+AACf/yj+AABq/wH+AAA2/9v9AAAB/7X9AAAx/jH/AADb/eD/AAC+/RoAAACh/VUAAACE/Y8AAABn/ckA"},{"n":"과천중학교","t":"m","c":[20161,84577],"p":"2//O/SD/7v22/ff9Cv1C/t/7sv/7AGkDygOB/5kAOP1KAGj9","b":[19419,84396,2],"d":[20306,84178,0.808,0.5892,385,215,4],"g":[20145,83996,-0.6757,-0.7372,64],"y":[20537,84662,24777,298,460,0],"f":["1f/P/SD/7v22/ff9Cv1C/t/7sv/7AGkDygOB/5kAOP1KAGj9CgCj/Q=="],"w":"/P/I/bQAif0OAdT9nAB5/g==","q":"eAFVAJwAef4=","o":["6v+0/db/xv0n/+P97f7m/Q==","6v+0/UIAY/2OADT9vwBS/Q=="],"i":"5Cnc/+v9TzJ8AI//T0KcAGb/T1I1Abb+T1LW/3gAT1obAzEAT1q7AfMBT4avASj+T6YHAdD+T4Y3AYj+T7b3AVj+T8a/ADD/T8bvAOj+T8Z/AUD+Twa/AEj/AACO//T9AABO//79AAAO/wb+AADN/gj+AACM/gn+AABL/gv+AAAK/g3+AADJ/Q7+AACM/SP+AABR/T3+AABz/CP/AABK/FX/AAAh/Ij/AAAP/Lf/AAAW/XYAAABK/ZwAAAB//cIAAACz/ekAAADo/Q8BAADv/s4BAAAk//QBAABY/xoCAACN/0ACAADB/2cCAAD2/40CAAArALMCAABfANkCAACUAAADAADIACYDAAD7AEADAAAhAQsDAABHAdcCAABtAaICAACTAW0CAAC5ATgCAADfAQMCAAAFAs8BAAArApoBAABQAmUBAAB2AjABAACcAvwAAADCAscAAADoApIAAAAOA10AAAA0AygAAABaA/T/"},{"n":"과천초등학교","t":"e","c":[24353,80634],"p":"bABoAz0BTAKAArUAqwKQAF8Dp//PAWn+Gf9Z/OP+tPzo/JEByv2WAQ==","b":[24411,81098,2],"d":[23879,80736,0.9465,0.3226,391,240,4],"g":[23605,81036,-0.0216,0.9998,64],"y":[24515,80644,11714,298,303,0],"f":["bABoAz0BTAKAArUAqwKQAF8Dp//SAWz+","xwFj/iUB6P0=","FwHd/Rn/Wfzj/rT86PyRAfL8kQE=","N/2SAcr9lgFsAGgD"],"w":"Ff2AAe/9KAEy/moA","q":"ogAKADL+agA=","o":["FP2bAaj9ngE=","FP2bAfX8mgHs/IsB8fxjAQf9KwE="],"i":"/DJ3/4z//EKL/1z//F7HATj//F5tAKX+/FbXAG8B/FZ9/90A/GL4/pEA/HJA/wEA/IJY/9H//JJA/9kA/IIQ/9kA/LKg/yn//MKg//EA/MIo/xkA/MLQ/wkB/AIo/2EAKhNK/jIAAAB4AC4DAACfAPoCAADGAMYCAADsAJICAAATAV0CAAA6ASoCAABjAfcBAACLAcQBAACzAZEBAADcAV4BAAAEAisBAAAsAvgAAABVAsUAAACAApUAAACtAmYAAADUAjMAAAD8Av//AAAkA8z/AAArA53/AAD4AnT/AADFAkz/AACTAiP/AABgAvv+AAAtAtL+AAD6Aar+AACRAJX9AABdAG79AAApAEb9AAD2/x/9AADC//j8AACO/9D8AABa/6n8AAAn/4L8AAAD/638AADo/uj8AADa/X7/AABg/asAAABH/ecAAAAv/SQBAABy/XwBAACz/X0BAADu/ZEBAAAk/rYBAABZ/tsBAACO/gACAADE/iUC"},{"n":"문원초등학교","t":"e","c":[24625,95011],"p":"6wJp/9gC5P7t/7z80vzZADUAQgM=","b":[24959,94639,2],"d":[24251,94819,0.7984,0.6022,596,240,4],"g":[23922,95307,-0.5794,0.815,64],"y":[24723,94968,9285,298,430,0],"f":["6wJp/9gC5P7t/7z80vzZACX9FAE=","Xf08ATUAQgPrAmn/"],"w":"TP0aAUD/CQJP//oB1v9GAdb/NwGU/kj/","q":"YgDV/5T+SP8=","o":["PP0wARj+zQE=","PP0wAdr86wDU/NYAHf12AA=="],"i":"bS4u/fAAXTIY/97+XUI3/7T+XV7wAX7/XV5FAD7+XVZ/AGsBXVbU/iwAXWJy/wz+XXJC/1T+XYLK/hT/XZI6/uz/XYaa/gQAXbYS/2QAXcIS/7T+XcJS/tT/XcJq/uz/XQLi/kwAAADOAkX/AADFAgX/AACeAtb+AABqArD+AAA1Aon+AAABAmP+AADNATz+AACZARX+AABkAe/9AAAwAcj9AAD8AKH9AADHAHv9AACTAFT9AABfAC79AAArAAf9AAD2/+D8AADO/w39AACn/0H9AACA/3X9AABZ/6n9AAAx/939AAAK/xD+AAAN/bMAAAAH/eIAAAAQ/p4BAABF/sMBAAB6/ukBAACv/g8CAADk/jQCAAAZ/1oCAABO/4ACAACD/6UCAAC4/8sCAADt//ECAAAiABYDAABLAPkCAABxAMQCAACWAI8CAAC8AFoCAADhACQCAAAGAe8BAAAsAboBAABRAYUBAAB3AVABAACcARsBAADCAeYA"},{"n":"과천문원중학교","t":"m","c":[25566,95643],"p":"PgK5AXoD4/9/AXf+oQFM/rb/9vxD//X8jfzNAE3+9AEk/0EC9v9XAtUAPwKxARMC","b":[26096,95861,2],"d":[25370,95300,0.7983,0.6023,595,205,4],"g":[25807,95085,0.5719,-0.8203,64],"y":[25633,95588,-6464,298,430,1],"f":["PgK5AXoD4/9/AXf+oQFM/g0B5f0=","1QC+/bb/9vxD//X8jfzNAE3+9AEk/0EC9v9XAtUAPwKxARMCPgK5AQ=="],"w":"5wDg/Uf/sP4=","q":"QwDJ/0f/sP4=","o":["9gDK/RkAMP0=","9gDK/aABQf6EAW/+"],"i":"cya9AMj9WzJD/wj/W0Ik/zL/W1qYAFgBW1rZAa7/W1Ks/uX/W1qNAEUBW479/k3/W67l/n3/W45lALX9W761/q3/W87t/y3+W879/mX/W841AM39Ww4FABX+WxLC/mf/AAA9Ao8BAABiAlkBAACGAiMBAAA7AxYAAABQA+L/AAAbA73/AADmApf/AACxAnH/AAB9Akv/AABIAiX/AAB6AVf+AABPATD+AAAaAQv+AAB6AJz9AABFAHf9AACi/w79AABh/w39AAA0/zP9AAAP/2j9AACf/gj+AAB5/j3+AABU/nL+AAC+/Uf/AACY/Xz/AABz/bH/AABO/eb/AAAo/RsAAAAD/VAAAADd/IUAAAC4/LoAAADZ/OIAAAAP/QYBAABF/SoBAAB8/U0BAACy/XEBAADo/ZUBAAAe/rkBAABV/twBAACS/vMBAADP/gkCAAAM/x8CAABL/y0CAACM/zQCAADM/zoCAAANADwCAABNADUC"},{"n":"청계초등학교","t":"e","c":[26152,86772],"p":"5v/E/Of8FQHp/ccB9P23AR0AOgMUA/X+","b":[],"d":[26472,86404,-0.6015,0.7988,851,240,4],"g":[25810,87339,-0.5733,0.8193,64],"y":[26217,86960,24920,288,468,0],"f":["5v/E/Dr9nQA=","Ev3XAOf8FQHp/ccB9P23AY7+IwI=","x/5KAh0AOgMUA/X+zwLG/g==","fQKO/rsAV/0=","PwAC/eb/xPw="],"w":"tf4oAjkBm/4=","q":"QQC8ADkBm/4=","o":["pf4+AoL/2QI=","pf4+Avn9xgHl/c0B0/3AAQ=="],"i":"ci7e/kACWT5pATb/WU6TAVX/WVIDACD/WVKk/u8AWVreAYkAWVp/AFcCWWanAIz+WXbXALz+WYb3Aaz/WZY3AQT/WYbHAXz/WbYvALz+WcZfAIz+WcZ3AHT+WcZHAKT+WQYXAAT/Wx5lAAH+Wx7TAFT+Wx7UARX/Wx4eAk3/AAD//aIBAAA1/scBAABq/uwBAAAK/1wCAAA//4ECAAB0/6cCAACq/8wCAADf//ECAAAUABYDAAA6AOYCAABfALECAACEAHsCAACpAEYCAADOABECAADzANsBAAAZAaYBAAA+AXEBAABjATsBAACIAQYBAACtAdAAAADSAZsAAABmAsX/AABGAoX+AAARAmD+AADbATv+AABwAfH9AAA7Acz9AAAFAaf9AADQAIP9AAD6/+/8AADR/w79AACr/0P9AAAQ/QQBAAAz/SwBAABp/VEBAACe/XYBAADU/ZsB"},{"n":"과천고등학교","t":"h","c":[27160,87454],"p":"0wC8AxQDdgCyAzH/Kf9O/DL8kwCx/aUB","b":[27271,88132,2],"d":[26989,86946,0.7934,0.6087,1147,175,5],"g":[26458,87796,-0.58,0.8146,64],"y":[27450,87252,9164,288,298,1],"f":["0wC8AxQDdgCyAzH/KgDy/A==","kv+R/Cn/Tvwy/JMAJv1CAQ==","Xv1qAbH9pQHTALwD"],"w":"Tf1HAV//DP4=","q":"IgE2/1//DP4=","o":["Pf1dARv+9wE=","Pf1dAWH8wQA="],"i":"bS5+/VUBVTI+AFD+VUJeACf+VV5qArr+VV5EAdn9VVb/AJIAVVba/7H/VYLy/77+VaKCAP79VbLC/+7+VcKq/x7/VcKyAM79VcKS/zb/VQKaAOb9VRJO/nj/VRKe/8L9VRLW/3n9VRIOADD9AACWAXYCAAC7AUECAADgAQsCAAAEAtYBAAApAqABAABOAmsBAABzAjUBAACYAgABAAC9AsoAAADiApQAAAAFA14AAAAhAyQAAAA+A+n/AABaA6//AAB3A3T/AACTAzr/AABcAxf/AAAlA/T+AADuAtH+AAC4Aq7+AACBAov+AABKAmn+AAATAkb+AADcASP+AAClAQD+AABvAd39AAA4Abr9AAABAZf9AADKAHT9AACTAFH9AABcAC79AABK/4D8AAAd/4v8AAD4/sD8AADS/vX8AACt/iv9AACI/mD9AABj/pb9AAA+/sv9AAAZ/gD+AAD0/Tb+AADP/Wv+AACq/aD+AACF/db+AABg/Qv/AAA7/UH/"},{"n":"관문초등학교","t":"e","c":[30662,83740],"p":"s/zi/mz+XQL7AHMCzQIEAs4C8gAyAdf8","b":[31075,83490,2],"d":[30427,83439,0.4185,0.9082,893,228,4],"g":[31031,83090,0.931,-0.365,64],"y":[30515,83830,20026,298,423,1],"f":["s/zi/mz+XQL7AHMCzQIEAs4C8gB9AZb9","ZAFW/TIB1/yz/OL+"],"w":"YAF9/VsBzf0a/97+","q":"bf9aABr/3v4=","o":["eQFz/UMB5/wzAdf84QD8/A==","eQFz/dwBbv4="],"i":"GTHo/jf/GUG4/k3/GVHb/9T+GVH+/bD/GVndAAQBGVkA/98BGWlj/l//GXWD/+f+GYWLALf+GZWz/8/+GYWT/kf/GbXTAEf/GcVr///+GcX7/7f+GcVDAJ/+GQUTALf+GRGe/ZP/GRHI/X//GRHy/Wz/AADh/Aj/AAD9/EP/AAAa/X3/AAA3/bf/AABU/fH/AABx/SwAAACO/WYAAACr/aAAAADH/doAAADk/RQBAAB1/jgCAACt/kcCAADu/kkCAAAv/0sCAABw/04CAACx/1ACAADy/1ICAAAzAFQCAAB0AFYCAAC1AFkCAAD2AFsCAAA1AU0CAAB0AT0CAAC0AS4CAADzAR8CAAAyAhACAABxAgECAACxAvIBAAC1ArQBAAC1AnMBAAC2AjIBAAC0AvIAAACdArUAAACFAnkAAABtAjwAAABVAgAAAAA+AsP/AACYARz+AACAAd/9AAAbAfz8AADgABb9AAClADH9AABqAEz9AAAuAGf9AABC/9P9AAAH/+79"},{"n":"우솔초등학교","t":"e","c":[46710,58139],"p":"Kf4A/g7+ogJ9AOoBJgL8AC8CAP4=","b":[],"d":[46769,58172,0.3882,0.9216,429,240,4],"g":[47066,58500,0.489,0.8723,64],"y":[46765,58401,-15762,130,206,0],"f":["Kf4A/g7+ogJ9AOoBRgF6AQ==","ggFYASYC/AAvAgD+Kf4A/g=="],"w":"WwFZAUAALQA=","q":"NwAGAUAALQA=","o":["aAFxASACCgErAvMALALVAA==","aAFxAXwA9AE="],"i":"TSF8ATMB/D/7/20A/E/H/2wA/Fe3/5EB/Fe2AJMB/GveAFgA/HsmAYgA/Ite/4gA/JsmAbgA/Ite/9AA/LtG/9AA/Mum/3AA/MuO/3AA/Mt2/3AA/Ate/wABBBGSAA8ABBG9AP7/BBHnAOz/AABA/jb+AAA6/jr/AAA5/nv/AAAz/n8AAAAs/oACAABq/m4CAACp/lsCAABk/yQCAACi/xICAADg//8BAAAfAO0BAABdANsBAACYAMABAADQAKABAACzASEBAADsAQEBAAAPAtQAAAAQApMAAAAQAlIAAAARAhEAAAASAtD/AAATAo//AAATAk7/AAAUAg3/AAAVAsz+AAAWAov+AAAWAkr+AAAJAhj+AADIARj+AACHARj+AABGARj+AAAFARj+AABCABj+AAABABj+AADA/xj+AAB//xj+AAA+/xj+AAD9/hj+AAC8/hj+AAB7/hj+"},{"n":"서일중학교","t":"m","c":[49564,11719],"p":"i/yP/if9WAB+/bsAXf5MA28DfgGfAbX8","b":[49201,12153,2],"d":[49497,11325,0.3463,0.9381,863,240,4],"g":[50034,11022,0.9351,-0.3545,64],"y":[49921,11892,19135,298,386,0],"f":["i/yP/if9WAB+/bsArf1GAQ==","/P0vAl3+TANvA34B4gFn/Q==","ygEm/Z8BtfyL/I/+"],"w":"xQFN/SICyP4TAtf+bgET/8H/g/4=","q":"ZQGtAMH/g/4=","o":["3wFD/aoBt/yRAbr8PQHZ/A==","3wFD/T8CQP4="],"i":"7CSkASb93zD6AID/30ArAW7/31DfATv/31AdANv/31iuAn8B31jsAB8C34Sj/10A36TT/+X/34QzALX/37TDAIX/38R7ALX/38SL/xUA38Tr/+X/3wS7//3/5xBJ/7T+5xB3AET+AACz/Lr+AADI/Pj+AADd/DX/AADy/HP/AAAH/bD/AAAc/e7/AAAx/SsAAABR/WMAAAB7/ZQAAAAa/jwCAAAv/nkCAABE/rcCAABZ/vQCAABx/isDAACu/hUDAADr/gADAAAo/+oCAABm/9QCAACj/74CAADg/6kCAAAdAJMCAABbAH0CAACYAGcCAADVAFECAAASATwCAABQASYCAACNARACAADKAfoBAAAHAuQBAABFAs8BAACCArkBAAC/AqMBAAD8Ao0BAAA6A3gBAABCA0kBAABbAun+AABEAq3+AAAtAnD+AACjAQP9AACEAdj8AABHAe/8AAAKAQX9AADMABv9AACPADL9AABSAEj9AAAVAF79"},{"n":"서일초등학교","t":"e","c":[49772,27335],"p":"5f3i/TT9Qv5w/nABcv9zAkUCCwIJA4kAawDL/VD/0v3h/m392/1S/Q==","b":[],"d":[50130,27410,-0.7376,0.6752,464,240,4],"g":[50454,27373,0.7234,-0.6904,64],"y":[49771,27590,12956,206,326,0],"f":["5f3i/TT9Qv5w/nABcv9zAkUCCwIJA4kAwQI/AA==","kgINAGsAy/0iAM39","GwDN/VD/0v3h/m392/1S/eX94v0="],"w":"nQIyAK4CZAAJAvoA+gH6AFwBUwA=","q":"////AFwBUwA=","o":["sAIfAPYBXP8=","sAIfAP8CcwAGA4sA0AL2AA=="],"i":"8SV4AhIATT89ACQATU9vADIATV93//n/TVeHAAUCTVcC/5gBTV/wAHgATWPcADoATXNsAfoATYNUASoBTZOUADoATYM8AXIBTbMMAToATcNsAcoATcOEAbIATcNUAVoBTQOEAcoA4x3OAL7/4x3tAOD/4x0MAQIA4x0rASQAAADu/fj9AAC1/Rf+AAB8/Tb+AABZ/V3+AABw/Zr+AACI/db+AACf/RP/AAC3/VD/AADO/Yz/AADm/cn/AAD9/QUAAAAV/kIAAAAs/n8AAABE/rsAAABb/vgAAABz/jQBAAC+/pwBAADs/soBAAAZ//gBAABH/yYCAAB1/1QCAACz/1ECAAD0/0gCAAA0AD4CAAB0ADUCAAC1ACwCAAA1ARoCAAB2ARACAAC2AQcCAAD2Af4BAAA2AvMBAABTArkBAABxAn8BAACOAkYBAACsAgwBAADJAtIAAADmApgAAABgAe/+AACsADL+AAB/AAP+AACJ/+n9AAAX/779AADn/pL9AACr/oD9AABr/nn9AAAq/nP9"},{"n":"우면초등학교","t":"e","c":[50731,49809],"p":"wf3WALL+IAGKALsChgGTAb4CCwDE/yz9+fx5AA==","b":[],"d":[50696,49780,0.0672,0.9977,518,240,4],"g":[50897,50476,0.7621,0.6474,64],"y":[50840,50142,-22755,236,236,1],"f":["wf3WALL+IAGKALsCjwC1Ag==","vACAAoYBkwG+AgsAxP8s/fn8eQDB/dYA"],"w":"mACPAt3/8P8=","q":"bQBNAd3/8P8=","o":["rAChAlsB0wE=","rAChApkAuAKEALUC5f8sAg=="],"i":"NTKp/6YANULL/34ANV6dADMANV57AfAANWpp/9QANXrRAEQANYopABQANZoBAXQANYo5/zQBNbqx/1wANcpxAPz/NcqJABQANcqJAPz/NQqhABQAAADm/ckAAAAk/twAAABi/u8AAACh/gIBAADY/iEBAAAJ/0wBAADdAf8AAAAFAswAAAAuApoAAABWAmcAAAB/AjQAAACTAgIAAABkAtX/AAA1Aqj/AABLAcf+AAAcAZn+AADtAGz+AAC/AD/+AACQABL+AABhAOX9AAAyALj9AAAEAIv9AADV/179AACp/3H9AAB//6P9AABV/9T9AAAr/wb+AAAB/zj+AADX/mn+AACt/pv+AACD/s3+AABZ/v7+AAAw/jD/AAAG/mL/AADc/ZP/AACy/cX/AACI/fb/AABe/SgAAAA0/VoAAAA//YAAAAB6/ZsAAAC1/bYA"},{"n":"서초초등학교","t":"e","c":[51151,11318],"p":"LwMAAUwD3ADpATL9rfwN/wr+tAJC/sAC","b":[51689,11208,2],"d":[51016,11056,0.3326,0.9431,1199,171,4],"g":[50436,11439,-0.9366,0.3505,64],"y":[51189,11432,-12317,298,400,0],"f":["LwMAAUwD3ADpATL9rfwN/yn9WAA=","Qf2ZAAr+tAJC/sACLwMAAQ=="],"w":"Rv1yAH3/Bv8=","q":"JgByAH3/Bv8=","o":["LP18AIr9eQE=","LP18AM38f/8="],"i":"6Sxm/ZkA3TD0/zD/3UAlAB//3Vij/+cB3Vh3AUIB3VDW/qL/3VCqAP3+3WxVAPr+3Xw1/3L/3YzF/yr/3ZzNAOL+3Yx1/noA3bxF/hoA3cwF/4r/3cxl/1r/3cxN/1r/3Qx9/1r/3RBi/cn/3RCN/br/3RC5/av/3RDk/Zv/3RAP/oz/3RA7/n3/3RBm/m3/3RCR/l7/3RC9/k//3RDo/j//3RDB//P+3RDs/+T+3RAYANT+3RBDAMX+3RBvALb+3RCaAKb+3RDFAJf+3RDxAIj+3RAcAXj+3RBIAWn+AAAvA9QAAAAYA5cAAAABA1oAAADqAh0AAADTAuH/AAC8AqT/AAClAmf/AACOAir/AAB3Au3+AABgArH+AABJAnT+AAAyAjf+AAAbAvr9AAAEAr39AADtAYH9AADOAVX9AACRAWr9AABUAYD9AAAXAZb9AADZAKz9AACcAMH9AABfANf9AAAiAO39AADk/wL+AACn/xj+AABq/y7+AAAs/0T+AADv/ln+AACy/m/+AAB1/oX+AAA3/pr+AAD6/bD+AAC9/cb+AACA/dz+AABC/fH+AAAF/Qf/AADN/B//AADk/Fz/AAD7/Jn/AAAR/db/AAAo/RMAAABt/ckAAACD/QYBAACa/UMBAACx/YABAADI/b0B"},{"n":"우암초등학교","t":"e","c":[51337,41606],"p":"6/z0/kH9Vv+IAKICywLNAHIDOgCk/0/+sf81/qP/Tv5A/o/99/y3/g==","b":[],"d":[51214,41552,0.6774,0.7356,641,240,4],"g":[51512,41307,0.4502,-0.893,64],"y":[51489,41793,-8265,298,326,0],"f":["6/z0/kH9Vv+IAKICywLNAHIDOgDNAOX+","kADG/jMAl/4=","EwCG/qT/T/6x/zX+o/9O/kD+j/33/Lf+6/z0/g=="],"w":"pwDl/o7/0/8=","q":"mAC7AI7/0/8=","o":["swDN/i0Aif4=","swDN/qQBRv8="],"i":"5TH+/8z/5UEkAKn/5VnUACcC5Vn9ARUB5VEz/2EA5VFbAFD/5W1TAW//5X1z/xcA5Y37/u8A5Z3j/o8A5Y3L/r8A5b3zACf/5c1b/y8A5c1D/0cA5c0T/3cA5Q0DAJ//5RG4/p4A5RH8/mAA5REe/0EA5RE//yIA5RFh/wIAAAAZ/QT/AABD/TX/AACsAGUCAADfADwCAAASARMCAABEAeoBAAB3AcEBAACpAZgBAADcAXABAAAOAkcBAABBAh4BAABzAvUAAACmAswAAADXAqIAAAAIA3cAAAA5A0wAAAAfAysAAADlAg4AAACrAvD/AABxAtP/AAA3Arb/AAD9AZj/AADDAXv/AACJAV7/AAAVASP/AAC4/3T+AAB//1b+AABF/zf+AAAM/xj+AACa/tv9AABg/rz9AAAs/sL9AAD7/e39AADL/Rn+AACb/UT+AABq/XD+AAA6/Zv+AAAM/cj+"},{"n":"신구초등학교","t":"e","c":[51486,-15291],"p":"mf7kAKz/gwK8AM4BxQDbAbcAxAEmAzMAZgFH/Zj8OQDR/OQB","b":[],"d":[51181,-15391,0.5286,0.8489,680,240,4],"g":[51587,-14771,0.5557,0.8314,64],"y":[51663,-15230,-9465,288,468,0],"f":["mf7kAKz/gwJIABsC","gQD1AbwAzgHFANsBtwDEASYDMwBmAUf9DwAa/g==","TP+R/pj8OQC1/AwB","tfwSAdH85AGZ/uQA"],"w":"WwD5Adb+p/8=","q":"sQA9ANb+p/8=","o":["agAPArUA3gHKAOIBvgDLASIBigE=","agAPArv/hQKn/3wCl/9jAg=="],"i":"gCGPANEBlzE0ABn/l0FfAPr+l1lKAoUAl1HuAKL+l1lvAMMBl1HyALj+l22Q/i8Al33A/hcAl414/l8Al51o/5//l42o/qcAl72A/4f/l83I/2//l83Y/v//l83w/gcBlw0QAD//AACp/tMAAADN/ggBAADx/j8BAAAV/3UBAAA5/6sBAABd/+EBAACB/xcCAACl/00CAADU/0wCAAAKACgCAADaAJEBAAARAW4BAABHAUsBAAB+AScBAAC0AQQBAADrAeEAAAAiAr4AAABYApsAAACPAncAAADGAlQAAAD8AjEAAADqAv3/AADJAsX/AACnAo3/AACGAlb/AABlAh7/AABDAub+AAAiAq7+AAAAAnf+AADfAT/+AAC9AQf+AACcAc/9AAB7AZj9AABWAW39AAAeAY/9AADnALH9AACwANP9AAB4APX9AABBABf+AAAs/8H+AAD0/uP+AAC9/gX/AACF/if/AABO/kn/AAAX/mv/AADf/Y3/"},{"n":"서운중학교","t":"m","c":[51693,17393],"p":"9gE8/cL8Tf/z/a0COgPSAA==","b":[51350,17863,2],"d":[51906,17043,0.3397,0.9405,598,240,4],"g":[52178,17723,0.3321,0.9432,64],"y":[51934,17461,-12279,298,468,0],"f":["9gE8/cL8Tf/z/a0CxAFVAQ==","BQI+AToD0gD2ATz9"],"w":"3wE5AdkAr/4=","q":"8QBEANkAr/4=","o":["6AFSAecC+QA=","6AFSAekArAE="],"i":"4DCFABf/4EC2AAX/4FhHAMgB4FhqAgQB4FB4/4P/4FCbAcD+4IxaAbz+4KwqAdT+4IxCAbz+4Lw6ABz/4MxyAbz+4MzSAaT+4My6AaT+4AwKAEz/4hAwAPD+4hCHANH+4hA0AZP+4hBfAYP+4hC2AWT+AADaAMf9AACeAN/9AABiAPf9AAAlAA/+AAA0/2/+AAD3/of+AAC7/p/+AAB+/rf+AABC/s/+AAAF/uf+AADJ/f/+AACN/Rf/AABQ/S//AAAU/Uf/AADk/GT/AADS/QYCAADn/UQCAAD9/YECAAARA6UAAAD7AmgAAADlAisAAADQAu3/AAC6ArD/AAClAnP/AACPAjX/AAB5Avj+AABkArv+AABOAn3+AAA4AkD+"},{"n":"영동중학교","t":"m","c":[52013,48402],"p":"Q/1cAFj+/QBpALQC1ALz/+ABJf86AqX+5/8V/nn+zf0=","b":[52036,48894,2],"d":[52100,48378,0.7619,0.6477,745,240,4],"g":[52196,47962,0.2351,-0.972,64],"y":[52308,48515,24373,206,348,0],"f":["Q/1cAFj+/QBpALQC1ALz/+ABJf86AqX+2ABQ/g==","lQA//uf/Ff4Q/+v9","Dv/q/Xn+zf1D/VwA"],"w":"swBZ/hkBlv5GAcP+VQHS/mEA8f8=","q":"JwFxAGEA8f8=","o":["uQA//rL/Af4=","uQA//r8Bfv4="],"i":"ZSeDAFL+NTK6AND/NULcAKj/NVL3/4oANVpXAlgANVpAAaEBNVIaAVP/NYaz/xUBNaaTAe3+NYYrAHUBNbab/y0BNcbDAR3/Nca7AO0BNcbTAAUCNQZDACUAAAB8/WEAAAC1/YIAAADt/aMAAAAl/sMAAABd/uQAAACQ/gwBAADC/jYBAAD0/l8BAAAm/4kBAABY/7IBAACAAHUCAACrAEQCAAAtAo0AAACDAisAAACtAvr/AADrAez+AAARArf+AADWAab+AACXAZb+AABYAYf+AABbAEr+AAAcADv+AADc/yz+AACd/x/+AADd/vn9AACe/u39AAB1/g7+AABZ/kj+AAA9/oP+AAAh/r7+AAAG/vn+AADq/TP/AADO/W7/AACy/an/AACX/eT/AAB7/R8A"},{"n":"서이초등학교","t":"e","c":[52753,20223],"p":"Df7UAlcD1wAhAqf9AQJs/dcBTv2pAUT9WgFg/av8K/8=","b":[52277,20440,2],"d":[52698,19948,0.3593,0.9332,1154,205,4],"g":[51945,20129,-0.9354,0.3535,64],"y":[52881,20303,19757,298,430,1],"f":["Df7UAlcD1wAhAqf9AQJs/dcBTv2pAUT9WgFg/av8K//M/IL/","5PzC/w3+1AI="],"w":"6fyc/939rgHc/lQB6/5FAc3/+f4=","q":"gABQAM3/+f4=","o":["0Pyl/y79ogA=","0Pyl/6X8Nf/1/AX/Lf3v/g=="],"i":"7CzZ/Gb/CDE+ABH/CEFtAPz+CFH8AMz+CFES/57/CFnvAQIBCFkEANUBCGUz/2z/CHWzANz+CIULAAz/CJXr/pz/CIVj/1T/CLWDANz+CMV7/1T/CMXT/rT/CMXjAMT+CAWj/sz/8BD4/bL/8BAj/qL/8BBO/pH/8BB5/oH/8BCk/nD/8BDP/mD/8BD6/k//8BAk/z//8BBP/y7/8BB6/x7/8BAmANz+8BBRAMv+8BCnAKr+8BDSAJn+8BD9AIn+8BAoAXj+8BBTAWj+8BB9AVf+8BCoAUf+AAA3/qsCAAB0/pQCAACx/n0CAADu/mYCAAAr/08CAABn/zgCAACk/yICAADh/wsCAAAeAPQBAABbAN0BAACYAMYBAADUAK8BAAARAZgBAABOAYEBAACLAWoBAADIAVMBAAAFAj0BAABBAiYBAAB+Ag8BAAC7AvgAAAD4AuEAAAA1A8oAAAAiA48AAAALA1IAAAD0AhYAAADdAtn/AADGApz/AACvAl//AACXAiL/AACAAub+AABpAqn+AABSAmz+AAA7Ai/+AAAkAvP9AAANArb9AADvAXz9AAC2AV/9AAB5AW/9AAA8AYX9AAD/AJ39AADCALT9AACGAMv9AABJAOL9AABW/z/+AAAZ/1b+AADd/m7+"},{"n":"논현초등학교","t":"e","c":[53186,1387],"p":"2AF0/Tz9NP9+/o0CRwIhASoCa/4=","b":[53532,1490,2],"d":[53070,1166,0.348,0.9375,1052,189,4],"g":[52568,1424,-0.9361,0.3517,64],"y":[53101,1554,3554,273,298,0],"f":["2AF0/Tz9NP+K/QQA","ov1FAH7+jQJHAiEBKgJr/tgBdP0="],"w":"p/0eAJH/L/8=","q":"q/+nAJH/L/8=","o":["jv0oAOz9JQE=","jv0oADn9R/8//TP/"],"i":"6iym/ev/6DBK/6H/6EB7/4//6Fz1APIA6Fx0AJf/6FTi/rcB6FRi/lwA6GBsACT/6HDc/zz/6IA0/4T/6JAkACT/6ICEAGz/6LCcALT/6MBk/2z/6MAE/5z/6MBsAFT/6AD0/yT/6BAU/sL/6BBHAZL+AACtAZ79AABxAbX9AAA0Acz9AAD3AOP9AAC6APr9AAB+ABH+AABBACj+AAAEAD/+AADH/1b+AAAR/5v+AADU/rL+AACY/sr+AABb/uH+AAAe/vj+AADh/Q//AACk/Sb/AABo/T3/AABt/XL/AACD/a//AACn/mQCAADj/k0CAAAg/zYCAABd/x8CAACa/wgCAADX//EBAAAUANsBAABRAMQBAACNAK0BAADKAJYBAAAHAX8BAABEAWgBAACBAVIBAAC+ATsBAAD7ASQBAAAuAgcBAAArAsYAAAAoAoUAAAAmAkQAAAAjAgMAAAAdAoH/AAAbAkD/AAAYAv/+AAAVAr7+AAATAn3+AAACAj/+AADuAQH+"},{"n":"서초문화예술정보학교","t":"e","c":[56092,24160],"p":"GQNiAWYB1PxKAcj82vx4/qD+QAOGAIcCigCRAocAhwIHA5kB","b":[55984,23672,2],"d":[55760,24365,0.9421,-0.3352,1015,207,4],"g":[55986,24899,0.3549,0.9349,64],"y":[56303,24413,-12289,298,318,0],"f":["GQNiAWYB1PxKAcj82vx4/qD+QAN2/+8C","t//WAoYAhwKKAJEChwCHAgcDmQEZA2IB"],"w":"kP/SAsD+yQA=","q":"0wD9AMD+yQA=","o":["mv/rAnoAlgKMAJYC","mv/rArn+QQOh/kMD"],"i":"7SC3/7EC3zSS/28B30SB/z4B31iAAGEC31j0Ad0B31Cy/x0A31AlAZj/32wy/4gA33xi/ygA34zC/9gB35xi/xgB34wa/0AA37wy/ygA38xK/7gA38zC/xAA38yq/6gB3wwKAPj/3xSt/oUA3xSd/lkA3xRv/tf/3xRg/qz/3xRQ/oH/3xQx/ir/AACaAGYCAADXAFACAAAUATkCAABRASICAACOAQwCAADLAfUBAABEAsgBAACBArEBAAC+ApoBAAD2An8BAADzAkEBAADcAgQBAADGAscAAACvAooAAACYAk4AAACCAhEAAABrAtT/AABUApf/AAA9Alr/AAAnAh3/AAAQAuD+AAD5AaP+AADjAWb+AADMASn+AAC1Ae39AACfAbD9AACIAXP9AABxATb9AABaAfn8AAAqAe38AADtAAX9AACwABz9AAB0ADP9AAA3AEr9AAD6/2H9AAC9/3j9AACB/4/9AABE/6b9AAAH/739AADK/tX9AACO/uz9AABx/cv/AACI/QgAAACf/UUAAAC1/YIAAAA9/vAB"},{"n":"압구정초등학교","t":"e","c":[57345,-24327],"p":"owKwAHwCTv9QAkD99fzc/kT9KQAs/rMCrgJkAQ==","b":[57876,-24298,1,57883,-24633,2],"d":[57226,-24568,0.2823,0.9593,1284,193,4],"g":[57311,-23762,0.2788,0.9603,64],"y":[57298,-24173,-12846,298,408,0],"f":["owKwAHwCTv9QAkD99fzc/kT9KQAs/rMCvP8/Ag==","//8sAq4CZAGjArAA"],"w":"2f8kAo3/G/8=","q":"0f+aAI3/G/8=","o":["4P8+AuMA8wE=","4P8+At3+igI="],"i":"uCACAAYCuzA8/3j/u0AK/4f/u1g1/wgCu1gbAXoBu1CI/rn/u1BtACv/u2wlACD/u3z1/zj/u4xl/1D/u5y9/pj/u4wtAWj/u7wVAQj/u8zd/1D/u8xVACD/u8zF/zj/uwzt/pj/uxBr/cD/uxDD/ab/uxDv/Zn/uxB0/nL/uxCg/mX/uxAk/z7/uxDV/wv/uxABAP7+uxAtAPH+uxBZAOT+uxCxAMr+uxDeAL3+uxAKAbD+uxA2AaP+uxBiAZb+uxCOAYn+AAA+Aoz9AAAnAmb9AADpAXj9AACqAYv9AABsAZ79AAAuAbD9AADwAMP9AACxANb9AABzAOn9AAA1APv9AAD3/w7+AAC4/yH+AAB6/zP+AAA8/0b+AAD9/ln+AAC//mv+AACB/n7+AABD/pH+AACI/cn+AABK/dv+AAAT/fL+AAAi/TL/AAAx/XH/AABA/bD/AABP/fD/AABf/S4AAAB1/WwAAACL/akAAACg/eYAAAC2/SMBAADM/WEBAADi/Z4BAAD4/dsBAAAO/hgCAAAk/lUCAAA5/pMCAAB2/oUCAAC0/nMCAADy/mECAAAx/08CAABv/zwCAACu/yoCAAArAAYCAABpAPQBAACnAOIBAADmANAB"},{"n":"양재초등학교","t":"e","c":[57985,39528],"p":"vf+5/TT8XABb/nsDEQRe/4YB1/yZAED9","b":[57600,40052,2],"d":[57812,39339,0.5862,0.8101,1380,159,4],"g":[57693,39113,-0.598,-0.8015,64],"y":[58036,39642,21972,298,438,0],"f":["vf+5/fj+TP4=","wf51/jT8XABb/nsDEQRe/4YB1/yZAED9vf+5/Q=="],"w":"5/5v/lj96f8r/UMAdv2dAIX9nQBb/03/","q":"MwByAFv/Tf8=","o":["1/5a/v79+/4=","1/5a/rD/t/0="],"i":"oikQ/1b+mDGs/0n/mEHW/yr/mFFaANr+mFGi/hgAmFnDAc0AmFkLAAsCmGWE/ysCmHUE/7//mIX8AIf+mJUMAP/+mIVE/scAmLVEAef+mMU0/6f/mMVM/4//mMX0/xf/mAXU/u//mBFE/dYAAACy/+D9AAB9/wb+AABJ/y3+AADd/T3/AACp/WT/AAB0/Yv/AABA/bL/AAAM/dn/AADY/AAAAACk/CcAAABw/E4AAABn/HsAAACM/LEAAACx/OYAAADW/BwBAAD6/FEBAAAf/YcBAABE/bwBAABp/fIBAACO/SgCAACz/V0CAADY/ZMCAAD9/cgCAAAi/v4CAABH/jMDAABw/k4DAACl/igDAADa/gIDAAAO/9wCAABD/7YCAAB4/5ACAACt/2oCAADh/0QCAAAWAB4CAABLAPgBAACAANIBAAC0AKwBAADpAIYBAAAeAWABAABTAToBAACHARQBAAC8Ae4AAADxAckAAAAmAqMAAABaAn0AAACPAlcA"},{"n":"신구중학교","t":"m","c":[58485,-19459],"p":"tP08AgUCdQJJAsX9/v2I/Q==","b":[58911,-19206,2],"d":[58378,-19519,-0.0478,0.9989,831,240,4],"g":[57942,-19621,-0.9982,-0.0607,64],"y":[58359,-19181,15229,296,408,0],"f":["tP08AgUCdQJJAsX9/v2I/eP9PP8=","3/2B/7T9PAI="],"w":"8/1f/0H+uP+U/9H/","q":"gv8WAZT/0f8=","o":["2P1e/8f9awA=","2P1e/+j9UP4="],"i":"2Cv6/TD/4T8KAAcA4U8+AAkA4V+NAPH/4V+EAAQA4VeA/icC4YMsAaAA4aNEARAA4YPk/YgA4cMsAXAA4cMU/sj/4cP8/cj/4QPE/+D/4R/AAOT/AAA4AVICAAB5AVUCAAC6AVkCAADvAVACAADzAQ8CAAAQAggAAAAUAsf/AAAYAob/AAAbAkX/AAAfAgT/AAAjAsP+AAAmAoL+AAAqAkH+AAAuAgD+AAATAtr9AADSAdf9AACRAdP9AABRAdD9AAAQAcz9AADPAMj9AACOAMX9AABNAMH9AAAMAL39AADL/7r9AACK/7b9AABJ/7L9AAAI/6/9AADI/qv9AACH/qj9AABG/qT9AAAT/rD9AAAP/vH9AAAL/jL+AAAH/nP+AAAD/rT+AAD//fX+AADs/TkAAADk/bsAAADg/fwAAADc/T0BAADY/X4BAADU/b8BAADQ/f8B"},{"n":"양재고등학교","t":"h","c":[58684,29462],"p":"rvxdAQ79CAN5/lsCz/7MASMARAEdA8EAOgOEAJYECQAyBFz/fwPI/fP/hf45/Nn+","b":[59595,29290,1],"d":[58699,29440,0.9822,-0.1879,563,240,5],"g":[57812,29689,-0.9839,0.1789,64],"y":[59073,29364,-13817,298,333,1],"f":["rvxdAQ79CAN5/lsCz/7MASMARAEdA8EAOgOEAJYECQAyBFz/fwPI/fP/hf45/Nn+kfzBAA==","nvwFAa78XQE="],"w":"qfzgACD9jQIv/ZwCp/2NAmr+FQKH/zQBOwAHAUoA+AAcAOj/","q":"hQGe/xwA6P8=","o":["j/zkAKX8VQHI/OMB","j/zkAF782/8="],"i":"ezRhADEAe0RrAGQAe1j0APMAe1iKAqYAe1CBAJb+e1AWAkn+e4wRADD/e6z5/9D+e7zhAnj/e8wpAKj/e8xZAJgAe8wRAGD/ewxBAKD+AAAT/bICAAAq/d8CAABl/cQCAAAV/nACAABQ/lQCAAB0/3ABAACx/1gBAADt/0ABAAAqACsBAABqACABAACrABUBAADrAAoBAAArAf8AAABrAfQAAACrAekAAADrAd4AAAArAtMAAABrAsgAAACrAr0AAADrArIAAAAaA5AAAABGA2YAAACEA1EAAADBAzsAAAD+AyUAAAA7BA8AAABwBPf/AABQBL7/AACoA1/+AACNAyT+AABzA+j9AAA2A/D9AAD2Av39AAC3Agr+AAB3Ahj+AAA3AiX+AAD4ATL+AAC4AT/+AAB4AUz+AAA5AVr+AAD5AGf+AAC5AHT+AAB6AIH+AAA6AI7+AAD6/5z+AAC6/6L+"},{"n":"역삼초등학교","t":"e","c":[58804,18497],"p":"jwJtAewAPP10/Yf+C//CAlYB6wE=","b":[59226,18501,2],"d":[58707,18173,0.3463,0.9381,901,240,4],"g":[58251,18383,-0.9362,0.3514,64],"y":[58863,18606,3536,236,298,0],"f":["XAFZ/kcBI/4=","of12/nT9h/7L/W3/","4/2u/wv/wgJWAesB6gGvAQ=="],"w":"5/2H/6P/yP4=","q":"OwBtAKP/yP4=","o":["zv2R/y3+jgA=","zv2R/2/9lP4="],"i":"6iz8/bP/5zAOACj/50A/ABb/51xhAcUA51zhAGr/51SV/28B51QV/xQA52CE/0z/53Ak/3z/54CMAAT/55B0AOz+54D0/pT/57D8/wT/58BU/2T/58DUADT/58BEAAT/5wDk/zT/5xAcAKD+5xDJAGD+AACh/bv+AAC4/fj+AADP/TX/AACz/pUBAADK/tIBAADh/g8CAAD4/kwCAAAP/4kCAAA7/5cCAAB4/4ACAAC1/2oCAADy/1QCAAAvAD0CAABsACcCAACpABECAADmAPoBAAAjAeQBAABgAc0BAACcAbUB"},{"n":"압구정고등학교","t":"h","c":[59126,-23745],"p":"yQJVAcQCLgFIA7j8xgGi/V78Jv+D/csC","b":[59770,-24146,1,59729,-23669,2],"d":[59085,-24046,0.285,0.9585,579,240,4],"g":[58209,-23923,-0.9542,0.2991,64],"y":[58978,-23560,18599,298,416,1],"f":["yQJVAcQCLgFIA7j8xgGi/V78Jv9h/C7/","dfxv/4P9ywLJAlUB"],"w":"fPxJ//v8kAAK/ZAAc/1yANv/4P4=","q":"bP+5ANv/4P4=","o":["YvxR/7P8UwA=","YvxR/1n8NP9m/CT/Mf3r/g=="],"i":"vDBN/3T/vEB//2X/vFALAEj/vFAe/tv/vFi7AJYBvFjN/ikCvISuABD/vKTu/0D/vLTGAFj/vMRmACj/vMROACj/vMQ2ACj/vASWABD/AADSAuP/AADaAqL/AADhAmL/AADpAiH/AAAkAx39AAAiA+v8AADrAgz9AAB8AlD9AABEAnH9AAAMApP9AADbAP39AACcAA7+AABeACD+AAAfADH+AADh/0P+AACi/1T+AABk/2b+AAAl/3j+AADm/on+AACo/pv+AABp/qz+AAAr/r7+AADs/c/+AACt/eH+AABv/fP+AAAw/QT/AADy/Bb/AACz/Cf/AAD0/LMAAAAH/fEAAAAb/S8BAAAu/W0BAABC/asBAABV/ekBAABo/ScCAAB8/WUCAACP/aMCAADH/Z8CAAAF/o4CAABE/n0CAACC/msCAADB/loCAAAA/0kCAAA+/zcCAAB9/yYCAAC8/xUC"},{"n":"아란유치원","t":"k","c":[59189,-24480],"p":"qAHO/3f/MP+r/mb/Ev/oALgBOgA=","b":[],"d":[59263,-24559,0.2815,-0.9596,72,240,2],"g":[59575,-24541,0.2709,-0.9626,30],"y":0,"f":["qAHO/5IByP8=","cQG+/3f/MP+r/mb/Ev/oALgBOgCoAc7/"],"w":"fQHU/04Apf8=","q":"","o":["hAG6/24BvP+kAIP/","hAG6/6gBzP+1AeP/wQE7AGoBUgA="],"i":"TSeSAfv/Rme7AAgARneLADgARpe7AFAARrcDASAARse7ANj/RseLAGgARscDAfD/RgdzAGgAAACB/0z/AABC/1b/AAAE/2f/AADK/nv/AADa/rr/AADr/vj/AAD8/jcAAAAM/3YAAAAd/7UAAABL/8EAAACK/7AAAAAEAVAAAABDAT8AAACCAS8A"},{"n":"압구정중학교","t":"m","c":[59231,-22629],"p":"agIu/Sr9h/6J/s4ChwFNAuEBCQI=","b":[59588,-22681,1],"d":[59103,-22911,0.2792,0.9602,1259,166,4],"g":[58600,-22708,-0.9522,0.3056,64],"y":[59113,-22436,18538,298,363,0],"f":["agIu/Sr9h/5//ZD/","lP3S/4n+zgKHAU0C4QEJAmoCLv0="],"w":"m/2r/4P/8/4=","q":"iv/BAIP/8/4=","o":["gf20/9P9tQA=","gf20/y79s/4="],"i":"yiy5/dT/uDAx/43/uEBj/3//uFAMAFr/uFBc/tj/uFi4AKkBuFgI/ycCuISiAD7/uKTi/1b/uISy/1b/uLS6AIb/uMQK/57/uMRaAD7/uMRCAD7/uATC/rb/uBDy/Wz/uBDY/9/+uBAEANL+uBAwAMX+uBBcALn+uBCIAKz+uBDhAJL+uBANAYX+uBBlAWv+uBCRAV/+uBC9AVL+AAAxAlX9AADyAWX9AACzAXX9AAB0AYb9AAA1AZb9AAD2AKb9AAC3ALb9AAB4AMb9AAA5ANf9AAD6/+f9AAC7//f9AAB9/wf+AAA+/xf+AAD//ij+AADA/jj+AACB/kj+AABC/lj+AAAD/mj+AADE/Xn+AACF/Yn+AABJ/Zv+AADB/Q4AAADU/UwAAADo/YoAAAD8/cgAAAAQ/gYBAAAk/kQBAAA4/oEBAABM/r8BAABf/v0BAABz/jsCAACH/nkCAACe/rICAADe/qcCAAAe/5wCAABf/5ECAACf/4YCAADf/3wCAAAfAHECAABfAGYCAACfAFsCAADfAFACAAAfAUYCAABfATsCAACZASECAADLAfkB"},{"n":"언북중학교","t":"m","c":[59352,-10698],"p":"bP1C/jj+UAAt/lUALf/pAoACCwLbAO38","b":[59157,-10270,2],"d":[59306,-10854,0.3681,0.9298,819,240,4],"g":[58873,-10678,-0.9322,0.362,64],"y":[59534,-10500,-27647,288,298,0],"f":["bP1C/hT+9P8=","Lf40ADj+UAAt/lUALf/pAoACCwLbAO38bP1C/g=="],"w":"Mv4NAEP/tP/W/3D/","q":"tgDGANb/cP8=","o":["GP4XAC7+TwAo/mQAaf4MAQ==","GP4XALb9HP8="],"i":"8SxK/kAA9jBAAJz/9kBxAIn/9lRd/4gA9lTl/98B9lyHAaz/9lwPAgQB9ojE/9X/9qh8/+3/9oi0AHX/9rg0/wUA9sj8AF3/9sg0/zUA9sis/73/9ghM/2UA9hAfAFj/9hBKAEj/9hB1ADf/9hCgACb/9hDKABX/9hD1AAT/9hAgAfP+AACW/Wv+AACt/aj+AADF/eX+AADc/SH/AAD0/V7/AAAL/pr/AAAj/tf/AABc/o0AAAB0/skAAABb/8QCAACa/7QCAADZ/6MCAAAYAJMCAABXAIICAACWAHICAADUAGICAAATAVECAABSAUECAACRATACAADQASACAAAPAg8CAABOAv8BAABUAtABAABAApIBAAAEAtgAAADwAZoAAADdAVwAAADJAR4AAAC1AeH/AAChAaP/AACNAWX/AAB5ASf/AABlAen+AADtAHb9AADaADj9AAC6ABP9AAB9ACv9AABBAEL9AAAEAFr9AADH/3H9AACL/4n9AABO/6D9AACY/uf9AABc/v79AAAf/hb+AADj/S3+"},{"n":"은성중학교","t":"m","c":[61637,24150],"p":"4P2CARQAOATjALwEWwRQAn4DtwA+AhD+9gDz/Vb/+vqi+3r9avyj/nH9JQE=","b":[62151,24006,2],"d":[60910,23402,0.5853,0.8108,421,240,4],"g":[60631,23671,-0.8303,0.5574,64],"y":[61855,24774,21857,298,318,0],"f":["4P2CARQAOATjALwEWwRQAn4DtwA+AhD+9gDz/Vb/+vqi+3r9//sE/g==","Jfw+/mr8o/5x/SUB4P2CAQ=="],"w":"IfwX/hH9Of8+/Sr/if3u/jH9H/0=","q":"2gBwAk39aP0x/R/9","o":["C/wm/l78o/6M/A//","C/wm/qb7kf2h+3r90/tZ/Q=="],"i":"kTFIAE8BkUFzADEBkVHJAAIBkVGH/+YBkVktAvkCkVnrAN0DkYUa/zICkaWq/7oBkYVaAeIAkbXa/4oBkcUy/xoCkcWS/9IBkcXiAOIAkQUSAcoAmBF+/e38mBGj/dL8AAAC/ocBAAAr/rkBAABU/uwBAAB9/h4CAACm/lECAADP/oMCAAD4/rYCAAAh/+gCAABK/xoDAABz/00DAACc/38DAADF/7IDAADu/+QDAAAXABcEAABKAD4EAACBAGEEAAC3AIQEAADuAJcEAAAjAXIEAABZAUwEAACOAScEAADDAQIEAAD5Ad0DAAAuArgDAABjApIDAACYAm0DAADOAkgDAAADAyMDAAA4A/4CAABuA9kCAACjA7MCAADYA44CAAAOBGkCAAA4BEECAAAZBAgCAAD6A88BAADbA5YBAAC8A1wBAACdAyMBAAB+A+oAAABgA7AAAABFA3UAAAApAzsAAAANAwAAAADxAsX/AADWAor/"},{"n":"언주초등학교","t":"e","c":[62650,25386],"p":"bAB6/fH87f8l/SwAM/0iAKb9xwBK/o4Bgv+sAqMA4wI0ASYClwGyAFECzQAeAgAAlgHR/KwA9/w=","b":[],"d":[62689,25341,0.8001,-0.5999,553,240,4],"g":[63150,25134,0.9863,-0.1651,64],"y":[62955,25153,2239,153,400,0],"f":["bAB6/fH87f8l/SwAM/0iAKb9xwBK/o4Bgv+sAqMA4wI0ASYClwGyAFECzQAeAgAA+gEm/w==","7gHi/pYB0fysAPf8bAB6/Q=="],"w":"4gEH/zEAy/8=","q":"MQEX/zEAy/8=","o":["/QEC/9EB+P0=","/QEC/ysCDAA="],"i":"kjSHAD3/kkR7AAv/klyZAQD+klTJAC0AklRbAEn+klzyAeH/kmCZAOn/knDJAGEAkoApAcEAkpBpAMn+koCZABkAkrDhANkAksCxADEAksCBAHH/ksCxAEkAkgBpAJn+AAC1/bMAAADe/eYAAAAH/hgBAAAw/koBAABa/nwBAACK/qgBAAB6/4MCAACz/50CAADz/6kCAAAzALUCAAByAMECAACpALQCAADQAIACAAD4AE0CAAAeARkCAAAvAdoBAABAAZsBAABRAVwBAABhAR0BAAByAd8AAADEAaAAAAAEAqkAAAAsApwAAADrAV7/AADVAd7+AADLAZ7+AADAAV7+AAC1AR7+AACqAd79AACgAZ79AACVAV39AACKAR39AABzAe/8AAAzAfn8AADzAAT9AAC4ABX9AACbAFD9AAB+AIr9AAAUANX9AADf//r9AACq/yD+AAB1/0X+AAA//2v+"},{"n":"강남유치원","t":"k","c":[64519,-6527],"p":"yABK/kX+Q/87/7MBugHAAA==","b":[],"d":[64340,-6605,-0.9169,0.3991,289,240,2],"g":[64146,-6539,-0.9306,0.366,30],"y":0,"f":["yABK/kX+Q/+E/uT/","kf4EADv/swG6AcAAyABK/g=="],"w":"m/7u/0L/t/8=","q":"","o":["gv73/+X+8wA=","gv73/0D+UP9T/jP/i/4d/w=="],"i":"9Cyt/hAADG01/xIADH0F/4L/DJ3V/pr/DL3t/lL/DM0F/1L/DM0F/xIADM3t/vr/DA3t/hIAAACeAHT+AABhAIz+AAAlAKP+AADo/7r+AACr/9L+AABv/+n+AAAy/wH/AAD1/hj/AAC5/i//AAB8/kf/AABy/nX/AACK/rH/AAC6/ioAAADR/mcAAADp/qMAAAAB/+AAAAAZ/xwBAAAx/1kBAABJ/5QBAACF/30BAADC/2YBAAD//08BAAA8ADgBAAB4ACEBAAC1AAoBAADyAPMAAAAvAdsAAABrAcQAAACVAaUAAAB+AWgAAABnASsAAABPAe//AAA4AbL/AAAhAXX/AAAKATn/AADyAPz+AADbAL/+AADEAIP+"},{"n":"학동초등학교","t":"e","c":[65125,-2876],"p":"o/6b/cb92QHL/dcBMv7yAoEChgEiAcf8","b":[65445,-3163,2],"d":[64846,-2814,0.9783,0.2073,1029,240,4],"g":[64649,-2862,-0.9799,-0.1995,64],"y":[65212,-2709,10199,243,273,0],"f":["o/6b/Sv+7f8=","Hf4wAMb92QHL/dcBMv7yAoEChgHrAXz/","qAGU/iIBx/yj/pv9"],"w":"Nf4SABj+IwIn/jICgf5BAp/+9gH2/kEA","q":"VwCnAPb+QQA=","o":["G/4NAOX9FQE=","G/4NAFD+BP8="],"i":"fStE/tz/mTJb/wwAmUJ2/+D/mV5rASgAmV5LAHb/mVZiANcBmVZC/yYBmWKO/5f/mXJe/0cBmYLW/0//mZL+/hcBmYJG//f/mbIW/y8BmcIW/4cAmcKO/18BmcK+/3cBmQI2AGf/AADs/ekBAAAY/mQCAAAu/qECAABK/tECAACI/r0CAADG/qgCAAAD/5QCAABB/4ACAAB//2sCAAC9/1cCAAD6/0ICAAA4AC4CAAB2ABoCAADxAPEBAAAvAdwBAABtAcgBAACqAbQBAADoAZ8BAAAmAosBAABkAncBAABSAjgBAABAAvoAAAAuArsAAAAcAn0AAAAKAj8AAAD4AQAAAADmAcL/AABVAc79AAAfARP9AAABAez8AADDAAD9AABR/3v9AAAT/4/9AADW/qT9AACx/s/9AACk/g/+AACX/k7+AACK/o7+AAB+/s7+AABx/g3/AABk/k3/AABX/o3/AAAJ/gsBAAD8/UsBAADv/YoBAADi/coB"},{"n":"매헌초등학교","t":"e","c":[66907,42622],"p":"dv45AH7+MwC7/6kBsQH2/0IAXP5O/gcA","b":[],"d":[67085,42712,0.7586,-0.6516,158,240,4],"g":[67230,42707,0.6549,0.7558,64],"y":[67160,42594,-24344,93,108,0],"f":["dv45AH7+MwC7/6kBKQFsAA==","XQE+ALEB9v9CAFz+Tv4HAHb+OQA="],"w":"NwFHALwAUQA=","q":"/QDk/7wAUQA=","o":["SQFcAKQBDgC0Afr/ZAGg/w==","SQFcACUBbwBwAAwB"],"i":"zTWvAPz/zUWNANX/zVWDAPT/zV13AdT/zWlGAAwAzXnWAEz/zYn+/zwAzZm+ABz/zYn+/1QAzblGAKT+zcmmAJT/zcm+AHz/zcmmADT/zQmmACQAAAD4AEz/AAChAOv+AAB2ALr+"},{"n":"영동고등학교","t":"h","c":[67161,-12208],"p":"1PrwBH39KASMANcEigDgBIwA1wQ1BKIFwwQxAxoFQwGrBQP/Twb3+779IPrJ/Fj9AfmO/g==","b":[68282,-11933,2],"d":[67215,-11358,0.2204,-0.9754,652,240,5],"g":[67505,-10925,-0.2119,0.9773,64],"y":[66037,-12123,29193,258,298,0],"f":["1PrwBH39KASl/moE","KAH5BDYB/AQ=","eQELBTUEogXDBDEDGAVOAQ==","GwU/AasFA/8XBgH9","RgYi/E8G9/ugBdH7","fwXK+2IFxPs=","EAWy+779IPq8/SX6","qv1h+sn8WP0B+Y7+1PrwBA=="],"w":"XAHyBIYBlQM5AEUD","q":"nPtVADkARQM=","o":["VgEMBV4CRgU="],"i":"dS+OAesEbzut/JMAb0ui/MYAb1O/+mb/b1Nu+s4Ab1vK/Nz/b1t5/EUBb4cx/LgBb6d5/KABb7e5+6ABb8d5/HABb8d5/IgBb8eR/BABbwdh/LgBbxfL/ycDbxee/x0Dbxdx/xMDbxdE/wkDAAAB+8oEAAA/+7cEAAB++6UEAAC8+5MEAAD6+4AEAAA5/G4EAAB3/FwEAAC2/EkEAAD0/DcEAAAy/SUEAABx/RIEAACw/RoEAADw/SkEAAAv/jcEAABu/kUEAACnAfwEAADnAQoFAAAmAhcFAABmAiUFAAClAjMFAADlAkEFAAAkA08FAABkA1wFAACkA2oFAADjA3gFAAAiBIYFAAAxBEYFAAA/BAcFAABOBMcEAABcBIgEAABrBEkEAAB5BAkEAACIBMoDAACWBIsDAAClBEsDAACyBAwDAAC9BMsCAADIBIsCAADTBEsCAADeBAsCAADqBMsBAAD1BIsBAAAPBQwBAAAfBc0AAAAvBY4AAAA/BU8A"},{"n":"언남고등학교","t":"h","c":[68302,41036],"p":"TPuiAJX+UwGe/3ICYAGwBNIFywJABRECS//++hb6Fv8=","b":[68470,41242,2],"d":[67787,40890,0.7706,-0.6373,868,240,5],"g":[67289,40408,-0.6182,-0.786,64],"y":[68305,40697,-23648,298,356,0],"f":["TPuiAJX+UwGe/3ICYAGwBNIFywJABRECS//++ib8d/0=","8Puh/Rb6Fv9M+6IA"],"w":"Fvya/XX8if0H/mb/","q":"AwCt/gf+Zv8=","o":["BfyF/TH7K/4=","BfyF/dn83fw="],"i":"sinz+7v9+jUe/47/+kX6/mn/+lWN/uj++lXC/yIA+l1EADj9+l15AXP++oke/nb++qk2/qb++rlO/kb++smW/gb/+slm/tb++slO/r7++gne/k7/AAB3+5MAAAB1/MgAAAC1/NUAAAD0/OMAAAA0/fAAAAB0/f4AAACz/QsBAADz/RgBAAAy/iYBAABy/jMBAACK/zgCAAC1/2gCAADd/5sCAAAFAM8CAAAtAAIDAABWADUDAAB+AGgDAACmAJsDAADOAM4DAAD2AAIEAAAeATUEAABGAWgEAABxAY4EAACtAXUEAADpAVsEAAAlAkIEAABhAigEAACdAg8EAADYAvUDAAAUA9wDAABQA8IDAACMA6kDAADIA48DAAADBHYDAAA/BF0DAAB7BEMDAAC3BCoDAADzBBADAAAuBfcCAABqBd0CAACmBcQCAACIBZMCAABgBWACAAA4BS0CAAAOBfsBAADkBMoB"},{"n":"청담고등학교","t":"h","c":[68368,-20693],"p":"Q/5F/Rj9RgGpAcoC7QKp/g==","b":[67958,-20418,2],"d":[68499,-20758,-0.9582,-0.2861,798,240,5],"g":[69004,-20668,0.956,0.2932,64],"y":[68152,-20912,-2902,298,370,0],"f":["Q/5F/Rj9RgGpAcoCcgI6AA==","hgL4/+0Cqf5D/kX9"],"w":"awIUAHMCWP8KAiv/wADR/nYAvP8=","q":"KP8l/3YAvP8=","o":["hQIcANQCGv8=","hQIcADYCHgE="],"i":"PiNZAkEAQztrAEv/Q0tcAH3/Q1sOAFkAQ1uRAKH+Q1PA/an/Q1ND/vH9Q4/Q/+0AQ69IAOX/Q7+I/9UAQ88wAP3/Q88YAEUAQ88wABUAQw94AA3/QxvdAFX+QxvPAIH+QxtZAA0AQxsxAJIAQxskAL4AQxsXAOoAQxsKABYBAABL/n/9AAA5/r79AAAn/vz9AAAU/jv+AAAC/nn+AADw/bf+AADe/fb+AADM/TT/AAC5/XP/AACn/bH/AACV/e//AACD/S4AAABx/WwAAABe/asAAABM/ekAAAA6/ScBAABS/+oBAACQ//4BAADN/xMCAAALACgCAABJADwCAACHAFECAADEAGUCAAACAXoCAABAAY4CAAB9AaMCAACjAYoCAAC3AUsCAADKAQ0CAADdAc8BAADwAZEBAAADAlMBAAAWAhUBAAApAtcAAAA8ApgAAABPAloAAACbAmL/AACuAiT/AADBAuX+AAC9ArT+AAB+AqH+AABAAo/+AAACAnz+AADEAWr+AACFAVf+AABHAUT+"},{"n":"한국과학기술원 도곡캠퍼스","t":"e","c":[68663,28771],"p":"0v+y/rr+JgBHAEcBQAHw/4IAaP+dAEP/","b":[],"d":[68648,28771,0.7848,0.6198,330,238,4],"g":[68558,28970,-0.5875,0.8092,64],"y":[68762,28857,24839,86,190,0],"f":["0v+y/rX/2f4=","vf4iALr+JgDL/jMA","s//bAEcARwFAAfD/ggBo/50AQ//S/7L+"],"w":"of+4APz/CAA=","q":"YwBWAPz/CAA=","o":["kv/OADsASgFtACMB"],"i":"U1JgAL//U1r3ADMAU2YoAOkAU3aZAK3/U4ZSACr/U4YKAPr+U8Y6AOr/U8aCAIr/U8ZqAKL/UwY6ANL/AABKABsBAABwAOYAAABsAHH/"},{"n":"도곡중학교","t":"m","c":[69621,18914],"p":"EQA5AToBtQHXAVQCmwIAAv4Ajf3n/cL+r/2yAL79rAFn/pgB","b":[],"d":[69653,18962,-0.3424,-0.9396,946,240,4],"g":[69549,18415,-0.3634,-0.9316,64],"y":[69567,18698,19202,243,400,1],"f":["EQA5AToBtQHXAVQCmwIAAv4Ajf3Y/wD+","mP8Z/uf9wv6v/bIAvv2sAWf+mAERADkB"],"w":"vv8d/hsAJAA=","q":"yv8o/xsAJAA=","o":["tP8E/rn+Zv4=","tP8E/rAAov0="],"i":"5DhPAOf/5EiAANX/5FBcAOX95FgKAcD/5Fg3/2oA5FBcAPv95ISH/nUA5KRX/v3/5IQ//rX/5LQn/m3/5MSHAT3/5MRv/i0A5MQnATX+5ARv/kUAAAAoACgBAABkAEIBAACgAFsBAADcAHQBAAAYAY0BAABRAaoBAAB/AdkBAACsAQcCAADaATUCAAAVAh8CAADaALX9AACdAM39AAD2/Q3/AADv/U7/AADo/Y7/AADh/c//AADZ/Q8AAADS/VAAAADL/ZEAAADJ/dEAAADN/RIBAADR/VMBAADX/ZEBAAAY/okBAABY/oIBAACY/nQBAADX/mYBAAAX/1gBAABW/0oBAACV/zwBAADV/y4B"},{"n":"청담초등학교","t":"e","c":[69842,-20518],"p":"FAPa/v/9Qf3u/CAB+wHDAg==","b":[69282,-20628,2],"d":[69904,-20728,-0.3176,0.9482,1258,124,4],"g":[69672,-20030,-0.3078,0.9515,64],"y":[69788,-20377,12475,298,438,0],"f":["FAPa/v/9Qf3u/CABNf/dAQ==","d//yAfsBwwIUA9r+"],"w":"XP/XAToAOv8=","q":"yv+NADoAOv8=","o":["U//wAVQARAI=","U//wAVL+ngE="],"i":"NC+P/9UBLT9tAHL/LU+fAIP/LV8tAb//LV8q/xP/LVdpAAcCLVdm/lsBLWP9/QABLXPW/zn/LYPOAREALZOO/yH/LYO2AVkALbfeAJn/LcMGADn/LcNG/wn/LcO+/yH/LQPu/1H/AADaAuH+AACcAs7+AABeArr+AAAgAqf+AADiAZP+AACkAYD+AABmAWz+AAAoAVn+AADqAEX+AACsADL+AABuAB7+AAAwAAv+AADy//f9AAC0/+T9AAB2/9D9AAA4/739AAD6/qn9AAC8/pb9AAB+/oL9AABA/m/9AAAM/m39AAD6/av9AADp/er9AADY/Sn+AADH/Wf+AAC1/ab+AACk/eX+AACT/ST/AAAr/ZwAAAAa/doAAAAT/RMBAABR/ScBAACP/TsBAADN/U8BAAAL/mMBAABJ/ncBAACG/osBAADE/p8BAAAC/7MBAAC8/+8BAAD6/wMCAAA3ABcCAAB1ACsCAACzAD8CAADxAFMCAAAvAWcC"},{"n":"청담중학교","t":"m","c":[70114,-21469],"p":"8fzyAAYCjAInAyb/6v1p/Q==","b":[69732,-21716,2],"d":[70144,-21191,0.2909,-0.9567,1327,139,4],"g":[70200,-21926,0.3148,-0.9492,64],"y":[70307,-21524,12689,298,460,0],"f":["8fzyAAYCjAInAyb/dwBC/g==","NgAs/ur9af3x/PIA"],"w":"UQBI/iIACgE=","q":"wQDJ/yIACgE=","o":["WQAv/ln/2f0=","WQAv/lkBg/4="],"i":"LyciAD3+OzekAA8BO0dyAP8AO18tAvj+O18MAE7+O1d2AUQBO1dV/5oAO4Oh/lEAO6Op/8kAO4O5/gkAO7PR/sH/O8PZ/8kAO8OR/7EAO8PB/8kAOwPx/+EAQBctAqQBQBcBApcBQBfVAYkBQBepAXwBQBf5AEYBQBfNADkBQBehACwBQBd1AB4BQBfF/+kAQBdt/84AQBdB/8AAQBfp/qYAQBc5/nAAQBcN/mMAQBfh/VUAAAAr/esAAABp/f8AAACn/RIBAADl/SYBAAAj/jkBAABh/k0BAACf/mABAADd/nQBAAAb/4cBAABZ/5sBAACX/64BAADV/8IBAAATANUBAABRAOkBAACPAPwBAADNABACAAALASMCAABJATcCAACHAUoCAADFAV4CAAD7AWICAABNAmsBAABhAi0BAAB2AvAAAACKArIAAACfAnQAAACzAjcAAADIAvn/AADdArv/AADxAn7/AAAGA0D/AADWAiX/AACYAhD/AABaAvz+AAAdAuf+AADfAdP+AAChAb7+AABjAar+AAAmAZX+AADoAIH+AACqAGz+AADx/y/+AAC0/xv+AAB2/wb+AAA4//L9AAD7/t39"},{"n":"언북초등학교","t":"e","c":[70289,-11587],"p":"3wP4ABcDrP17AfP98/9H/jL/T/4U/Ur+fvy9AEn8vAFh/OEBJ/4+Ag==","b":[70409,-11826,2],"d":[69962,-11562,0.9255,0.3787,786,240,4],"g":[69982,-12021,0.0083,-1.0,64],"y":[70896,-11687,-29174,273,400,0],"f":["3wP4ABcDrP17AfP98/9H/jL/T/7v/k7+","qv5N/hT9Sv5+/L0ASfy8AWH84QGl/SMC","3P0vAif+PgLfA/gA"],"w":"zP5g/tIASP5KASgAOwE3APAARgCI/3MAxv4eAA==","q":"XwKc/x0BRgCI/3MAxv4eAA==","o":["zf5F/r/9Qv4=","zf5F/tr/P/4="],"i":"+yec/nD+kjRmAdX/kkRbAaL/klSCAc0AklQpAez+klyVA0wAkmhxAQwBknhZAWQAkogpATz+kphZAZQAkoiJAST+krgpAST+kshxAawAksj5ADz+ksiJATwBkghZAST+AxMz/x//AxNE//T+AADOAtH9AACOAtz9AABOAuf9AAAOAvL9AADOAf39AACOAQj+AABK/mX+AAAJ/mT+AADI/WT+AACH/WP+AABG/WL+AAAf/YP+AAAQ/cL+AAAB/QH/AADy/EH/AADj/ID/AADU/L//AADF/P7/AAC1/D0AAACm/H0AAACX/LwAAACK/PwAAAB9/DsBAABw/HsBAABa/fwBAAAZ/iMCAABZ/hsCAACY/gwCAADY/v4BAAAX//ABAABX/+IBAACW/9QBAADW/8YBAAAVALgBAABUAKkBAACUAJsBAADTAI0BAAATAX8BAABSAXEBAACSAWMB"},{"n":"진선여자고등학교","t":"h","c":[71376,8903],"p":"GQLd/A4C4fwMAtv8W/wQ//H9KwOhA+0A","b":[70921,9344,2],"d":[71353,8607,0.3504,0.9366,1078,200,5],"g":[71227,8358,-0.3615,-0.9324,64],"y":[71428,9036,-27836,298,378,0],"f":["GQLd/A4C4fwMAtv8jP/T/Q==","S//s/Vv8EP/x/SsDoQPtABkC3fw="],"w":"cv/w/W7+lP4F/gz/Mv51/0H+hP/t/+T+","q":"NACFAO3/5P4=","o":["aP/X/Wz+OP4=","aP/X/WQAdf0="],"i":"8Sig/+P96TC2/zT/6UCF/0b/6VTB/hUA6VRm/8wB6VwCAT7/6VynAfUA6YhjANP+6ajbAKP+6bjzALv+6cirALv+6cjzAAP/6cjzAOv+6QiTALv+6RAO/pz/AADuAQD9AACyARj9AAB1AS/9AAA4AUf9AAD8AF79AAC/AHb9AACDAI39AABGAKT9AAAJALz9AADN/9P9AACe/kn+AABh/mD+AAAl/nj+AADo/Y/+AACr/af+AABv/b7+AAAy/db+AAD1/O3+AAC5/AX/AAB8/Bz/AACQ/Ff/AACn/JT/AAC//NH/AADW/A0AAADu/EoAAAAF/YcAAAAd/cMAAAA0/QABAADv/eUCAAAU/gQDAABQ/uwCAACN/tQCAADJ/rwCAAAG/6QCAABC/4wCAAB//3UCAAC7/10CAAD4/0UCAAA0AC0CAABxABUCAACtAP0BAADqAOYBAAAmAc4BAABjAbYBAACfAZ4BAADcAYYB"},{"n":"언주중학교","t":"m","c":[71387,-5316],"p":"yQB0AWYBEQMFA3oCQgKbAKUCcgC0ApgAYAH4/Lr8t/4Q/m4C","b":[71842,-4850,2],"d":[70874,-5119,0.9443,-0.3292,760,240,4],"g":[70781,-5732,-0.3517,-0.9361,64],"y":[71301,-5245,19120,298,408,1],"f":["yQB0AWYBEQMFA3oCQgKbAKUCcgC0ApgAYAH4/ML9U/4=","gv1s/rr8t/7H/Nv+","CP5YAhD+bgLJAHQB"],"w":"qP1w/r3/wf1wAWf9nQHu/Y4B/f0L/sEA","q":"qv9HAAv+wQA=","o":["n/1X/r78q/64/M/+","n/1X/pv++P0="],"i":"3jRJ/vMA3kRb/iQB3lAxAND+3lBV/nn/3lj/ABQB3lgj/70B3oTa/RAA3qTC/Zj/3oRq/qgB3rTy/YD/3sQ6/hgB3sTy/VgA3sRS/mAB3gSa/vAB2xSE/g0CAADcAGYBAABnAdICAACQAekCAADNAdICAAAKArwCAABHAqYCAACEApACAADBAnkCAADbAlMCAADCAhcCAACqAtsBAACRAp8BAAB5AmIBAABhAiYBAABIAuoAAAAwAq4AAABIAn4AAACEAmYAAABzAisAAABcAu7/AABGArH/AAAvAnT/AAAZAjf/AAADAvr+AADsAb3+AADWAYD+AAC/AUP+AABMARn9AAAPATD9AADTAEb9AACWAF39AABZAHT9AAAcAIv9AAB//Yb+AAC0/hkCAADx/gQCAAAv/+4BAABs/9gBAACp/8IBAADm/6wBAAAjAJYBAABhAIABAACeAGoB"},{"n":"삼릉초등학교","t":"e","c":[71564,-3740],"p":"nP+IAuYBtgF1AID9Ef5P/g==","b":[71828,-3736,2],"d":[71467,-3910,0.3413,0.94,533,240,4],"g":[71217,-3768,-0.9392,0.3433,64],"y":[71560,-3517,-27877,213,348,1],"f":["nP+IAuYBtgF1AWoA","HgFu/3UAgP0R/k/+mf7E/w==","sf4FAJz/iAI="],"w":"tv7e/6P/Yv8=","q":"/P/fAKP/Yv8=","o":["nP7n//n+5QA=","nP7n/z/+6v4="],"i":"5zBr/7T/50A7/8b/51yCAMf/51wYAVwB51T1/mEA51wDAVwB52iBAGD/53j5AOAA54jx/2D/55hpADD/54g5AEj/57gpASgB58iBAJD/58gRARAB58gpAXAB5wixADgA4xDx/0r/AABzAcYBAACwAbABAAC7AYIBAACmAUUBAACRAQcBAAB8AcoAAABnAYwAAAD9AFn/AACpAGP+AACUACb+AAB/AOj9AABqAKv9AAA0ALD9AABq/v7+"},{"n":"대치중학교","t":"m","c":[71956,28158],"p":"AQBnAw8DNwFQAKH84vyT/rb/XQM=","b":[72326,28065,2],"d":[71696,27744,0.4787,0.878,697,240,4],"g":[71188,27845,-0.861,0.5086,64],"y":[72018,28240,5145,266,298,1],"f":["AQBnAw8DNwExAsX/","CQKC/94BOv8=","xQEQ/1AAofzi/JP+7/yp/g==","Ev3k/rb/XQMBAGcD"],"w":"EP2+/jP+lACc/lgAAv9u/g==","q":"PgBSAAL/bv4=","o":["+fzL/oL9tP8=","+fzL/tr8mP6R/TD+"],"i":"TzHD/yj/T0Hx/w7/T12JAWsAT13TACr/T1Wp/3sBT1Xz/jkAT4FS/3H/T6FCAOH+T4EK/4n/T7GKALH+T8ESAPn+T8FS/1n/T8GiAMn+TwHa/hkARRE6/uD+AAATAD0DAABIABcDAAB9APECAACyAMsCAADmAKUCAAAbAX8CAABQAVoCAACFATQCAAC6AQ4CAADvAegBAAAjAsIBAABYApwBAACNAnYBAADCAlEBAADqAigBAADJAvAAAACnArgAAACGAoEAAABkAkkAAABDAhEAAADfAWr/AACcAfr+AAB7AcP+AABZAYv+AAA4AVP+AAAXARv+AAD1AOP9AADUAKz9AACyAHT9AACRADz9AABwAAT9AABOAM38AAAbANr8AADi//v8AACq/xv9AABx/zv9AAA5/1v9AAAA/3v9AADH/pv9AACP/rv9AABW/tv9AAAe/vv9AADl/Rz+AACt/Tz+AAB0/Vz+AAA8/Xz+"},{"n":"성요셉유치원","t":"k","c":[72644,-19068],"p":"zQAd/9j/0v42/+cAJQAuAQ==","b":[],"d":[72655,-19062,0.9584,0.2855,266,213,2],"g":[72475,-18946,-0.9564,-0.2921,30],"y":0,"f":["zQAd/9j/0v5c/2oA","Uv+LADb/5wAlAC4BzQAd/w=="],"w":"aP+AAOH/iwDw/3wAFwAKAA==","q":"","o":["Tv94ADP/zgAz/+YAw/8RAQ==","Tv94AJ3/df8="],"i":"Pytj/58AQ2MOAMoAQ3M+ANr/Q5M+AFIAQ7NuANr/Q8NuAAoAQ8M+AKr/Q8MOAIIAQwNWAML/AABe/7QAAABv/98AAACt//EAAADr/wQBAABDAIAA"},{"n":"진선여자중학교","t":"m","c":[72689,8398],"p":"EAMjAZMC4P9kATD9RAEj/f781P6G/uQC","b":[73153,8504,2],"d":[72406,8217,0.3494,0.937,1063,163,4],"g":[72299,7947,-0.3677,-0.9299,64],"y":[72545,8605,19277,298,386,0],"f":["EAMjAZMC4P9kATD9RAEj/Zr+Mf4=","Wv5K/v781P6G/uQCEAMjAQ=="],"w":"gf5O/pr9RP+L/VP/uP3L/+r+V/8=","q":"cP/PAOr+V/8=","o":["d/41/nz9mP4=","d/41/nL/0f0="],"i":"9Siv/kD+6TBt/3v/6UCe/2n/6VDl/1v/6VAl/gIA6Vi8AJ0B6Vj8/kQC6YTG/qv/6aSW/sP/6YQ+/3v/6bSu/qv/6cR+/tv/6cRm/tv/6cQ2/vP/6QQG/gsA6RCT/dz/6RBt/yv/6RCY/xv/6RDD/wv/6RDu//v+6RAZAOv+6RCbALr+6RDGAKr+AADmAvkAAADOAr0AAAC3AoAAAACfAkMAAACIAgcAAABvAsv/AABVAo//AAA7AlT/AAAhAhj/AAAGAt3+AADsAaH+AADSAWb+AAC4ASr+AACdAe/9AACDAbP9AABpAXj9AABLAUD9AAAPAVL9AADTAGr9AACWAIL9AABaAJn9AAAdALH9AADh/8n9AACk/+H9AABo//n9AAAs/xH+AADv/in+AAD9/Yj+AADB/aD+AACE/bj+AABI/dD+AAAj/fP+AAA6/S//AABR/Wz/AABo/an/AACW/SMAAAB7/oMCAACS/sACAADL/rACAAAI/5gCAABF/4ECAACB/2kCAAC+/1ICAAD6/zoCAAA3ACMCAAB0AAsC"},{"n":"역삼중학교","t":"m","c":[72975,15460],"p":"YwEh/fz84f6B/ukCHgMDAQ==","b":[73517,15647,2],"d":[72773,15244,0.3959,0.9183,928,240,4],"g":[73187,15961,0.3809,0.9246,64],"y":[72855,15665,-11637,298,393,0],"f":["YwEh/fz84f6B/ukCtAACAg==","9ADoAR4DAwFjASH9"],"w":"zQDkATv/NP8=","q":"iP/NADv/NP8=","o":["1wD9AdEBlwE=","1wD9Ad7/ZAI="],"i":"/yD4AM4BCTEJ/6f/CUHZ/rz/CVki/0gCCVnhAIcBCVEu/hMACVHt/1L/CY2E/2H/Ca2c/2H/CY2kAGH/Cb20/0n/Cc0sADH/Cc3M/0n/Cc0UADH/CQ2s/tn/CRGr/eX/CRHV/dP/CRFU/pz/CRGo/nj/CRF7/x3/CRHQ//j+CRH6/+b+CRGjAJ3+AAA7AUv9AAD/AGP9AADCAHv9AACGAJP9AABJAKv9AAANAMP9AADR/9v9AACU//P9AABY/wv+AAAb/yP+AADf/jv+AACj/lP+AABm/mv+AAAq/oP+AADt/Zv+AACx/bP+AAB1/cv+AAA4/eP+AAAm/Q7/AAA9/Ur/AABU/Yf/AABr/cT/AACC/QEAAACZ/T4AAADH/bcAAADe/fQAAAD1/TEBAAAM/m4BAAAj/qoBAAA6/ucBAABR/iQCAABo/mECAAB//p4CAACg/sMCAADc/qoCAAAY/5ICAABU/3kCAACQ/2ACAADM/0cCAAAIAC8CAABEABYCAACAAP0BAAA1AbMBAABxAZoBAACdAh4BAADZAgUB"},{"n":"도성초등학교","t":"e","c":[73338,9612],"p":"iQBr/B/9uP2u/n0Be/+dA9cCTAI=","b":[73079,9033,2],"d":[73223,9363,0.3612,0.9325,690,130,4],"g":[74005,10224,0.3647,0.9311,64],"y":[73272,9935,-27718,243,298,0],"f":["iQBr/B/9uP2u/n0Be/+dA3sCcAI=","uwJXAtcCTAKJAGv8"],"w":"lAJTAuUBTQKR/xP/","q":"vv9DAZH/E/8=","o":["ngJsAtcCVgLSAj0CkAKWAQ==","ngJsAqMBzwI="],"i":"8TBK/xkA8UB6/wYA8VSP/vIA8VQV/0sC8VzsAJQB8VSk/vEA8Wjn/isA8XjX/+P/8Yif/lsA8ZhPAMv/8YhH//v/8bif/kMA8cg3ALP/8chv/nMA8chnAPv/8Qi//8v/AABfAJT8AAAiAKv8AADm/8L8AACp/9r8AABs//H8AAAv/wj9AADz/h/9AAC2/jb9AAB5/k39AAA8/mT9AAAA/nz9AADD/ZP9AACG/ar9AABJ/cH9AABT/ff9AABs/TP+AACF/W/+AACe/av+AAC2/ef+AADP/SP/AADo/V//AAAB/pv/AAAa/tf/AAAz/hMAAABL/k8AAABk/osAAAB9/scAAABR/+kCAABo/yYDAAB//2IDAACq/3EDAADn/1kDAAAjAEEDAABgACkDAACcABIDAADZAPoCAAAVAeICAABSAcsCAACOAbMCAADLAZsCAAAHAoQCAABEAmwCAACfAv0BAACHAsEBAABvAoQBAABYAkgB"},{"n":"국립국악중·고등학교","t":"h","c":[75153,37065],"p":"JAQS/zgDgP34Akj9of9z/cj+LP7B/iP+9vtwAOf8lQHi/JoBsv6zAw==","b":[75076,36859,2],"d":[74978,37051,-0.7669,0.6417,943,144,5],"g":[74713,36688,-0.6354,-0.7722,64],"y":[74747,37246,6930,266,430,0],"f":["JAQS/zgDgP34Akj9of9z/cj+LP7B/iP+Y/5x/g==","Lf6d/vb7cAAR/JEA","0P2tArL+swMkBBL/"],"w":"VP6V/kb+xP5H//r/","q":"av61AEf/+v8=","o":["Qv6A/nL9K/8=","Qv6A/rb+IP7L/h3+EP/j/Q=="],"i":"wSl7/nn+xD1S/0gAxE1z/3AAxF3o/9IAxFVB/jICxFXs/JgAxF3U/9gAxIFGAGgBxKEWAJgBxLGG/xACxMG2/+ABxMHm/8gBxMGm/YABxAG2/5AAAAAR/tUCAAA8/gYDAADdALsBAAAPAZEBAABAAWcBAAByAT0BAACjARMBAADVAekAAAAGAr8AAAA4ApUAAABpAmsAAACbAkEAAADNAhcAAAD+Auz/AACtA3b+AACMAz7+AABrAwb+AABKA879AAApA5b9AAA7Amr9AAD6AW39AAC5AXD9AAB4AXT9AAA3AXf9AAD3AHr9AAC2AH39AAB1AIH9AAA0AIT9AADz/4f9AACy/4v9AAB//7D9AABN/9v9AAAc/wX+AADq/i/+AAC0/k3+AABa/D0A"},{"n":"서울나래학교","t":"e","c":[75357,51041],"p":"X/4J/pn+RwK6/pMC//6VAoYBBAKhAWcAjAFb/7EBLv5VAcn9+P6g/Q==","b":[75286,50981,2],"d":[75338,50692,-0.0131,0.9999,703,115,4],"g":[75773,51160,0.9993,0.0375,64],"y":[75371,51311,15839,220,356,0],"f":["X/4J/pn+RwK6/pMC//6VAoYBBAKeAZoA","oAFVAIwBW/+xAS7+VQHJ/fj+oP1f/gn+"],"w":"jgF3AK0AZ//s/7D+","q":"DgAOAcsA/f/LAIX/7P+w/g==","o":["qQF4AKMBAQCTAXL/","qQF4AJgBhQE="],"i":"CTCg/x0ACUDU/x0ACVDnACUACVAu/ysACVjtAPIBCVg0//gBCWRfAcj/CXSX/wgCCYSP/vj/CZRn/wgCCYTH/yACCbTf/yACCcS//igACcSn/igACcT/ABAACQRn/ygA9x/V/rH+9x8x/7L+9x+N/7P+9x9FALb+AACA/rX+AACE/vb+AACH/jf/AACL/nj/AACO/rn/AACV/joAAACZ/nsAAACc/rwAAACf/v0AAACt/gECAACx/kICAADM/nwCAAAM/3oCAABM/2sCAACL/10CAADL/08CAAAKAEECAABKADICAACJACQCAADIABYCAAAIAQcCAABHAfkBAAB+ARYBAACCAdUAAACCARMAAAB5AZH/AAB2AVD/AAB9ARD/AACFAc/+AACNAY/+AACVAU7+AAB9ARj+AABRAej9AAAUAdz9AADTANj9AACSANT9AABRAM/9AAAQAMv9AADP/8f9AACP/8L9AABO/779AAAN/7n9AADV/tX9AACf/vr9"},{"n":"구룡초등학교","t":"e","c":[75664,31955],"p":"5P4FAhH/lQIm/ocD8P3PAx7+BQRMA2IAXQDA/IQAoPzs/Dr/I/78AA==","b":[76205,31954,2],"d":[75375,31600,0.5752,0.818,835,240,4],"g":[75848,31235,0.7778,-0.6285,64],"y":[75543,31974,21838,298,393,0],"f":["5P4FAhH/lQIm/ocD8P3PAx7+BQRMA2IAEALb/g==","twFs/s4AS/0=","ogAW/V0AwPyEAKD87Pw6/yP+/ADk/gUC"],"w":"qgA8/TsAEP1N/Sz/Pv07/3r9hv+J/ZX/8v1Z/+b+qP4=","q":"h/8TAOb+qP4=","o":["vwAr/XQAzfxoALf8gACj/FAAxvw=","vwAr/WkB/f0="],"i":"uyXFAGT9kDHP/g7/kEGl/iv/kFGd/4v+kFEP/qT/kFkAAYMAkFlx/5sBkGVE/5j+kHWE/kD/kIVMAGj+kJXU/1D+kIWk/2j+kLV0/4D+kMVs/lj/kMW8/2j+kMUEADj+kAVU/nD/kBGS/zX+AAAB/xMCAAAV/1ECAAAo/48CAAAG/8MCAADZ/vICAACs/iADAAB+/k8DAABR/n4DAAAm/q8DAAAg/uEDAABU/sIDAACJ/pwDAAC//ncDAAD0/lIDAAAp/ywDAABe/wcDAACT/+ICAADJ/7wCAAD+/5cCAAAzAHECAABoAEwCAACdACcCAADTAAECAAAIAdwBAAA9AbcBAAByAZEBAACnAWwBAADdAUcBAAASAiEBAABHAvwAAAB8AtcAAACxArEAAADnAowAAAAcA2cAAAALAzgAAADiAgUAAAC6AtL/AACRAqD/AABoAm3/AAA/Ajv/AAAWAgj/AABzAT7+AABKAQv+AAAhAdn9AAD4AKb9AABUAOH8"},{"n":"중앙대학교 사범대학 부속고등학교","t":"h","c":[75881,19348],"p":"CPyFAdH8KgNL/c0Db/73AvQA7QFfA2gBiQQCAV0IOf9ACPr+bgSQAOIDrgBoAyr/JgOt/t0Chv5YAnr+TAER/AEAzfwp/o/9eP3z/Vr80f/b+9IA","b":[],"d":[75858,19486,-0.2935,-0.9559,1562,240,5],"g":[78005,19112,0.909,-0.4169,64],"y":[75699,19143,18696,298,438,1],"f":["CPyFAdH8KgNL/c0Db/73AvQA7QFfA2gBiQQCAV0IOf9bCDP/","MAgB/24EkADiA64AaAMq/yYDrf7dAob+WAJ6/kwBEfwBAM38Kf6P/Xj98/1a/NH/2/vSAAj8hQE="],"w":"PAgb/0EEqgDnA7kA2AOqANkCnP/l/34A","q":"Sv8z/+X/fgA=","o":["VQgQ/0gI9/5qB1P/","VQgQ/2IIK/9VCD3/lgeW/w=="],"i":"wzhq/3gAw0g4/4cAw1Dz/7z9w1Ds/Vz+w1ipAAkAw1ih/qkAw4RLAbn/w6Sb/3kAw7QzAVn/w8RDADEAw8QTAEkAw8SLABkAwwRbADEAwhjm/RYBAAAs/JgBAABI/NIBAABk/A0CAACA/EgCAACc/IICAAC4/L0CAADU/PgCAADz/DADAAAa/WQDAABB/ZgDAABx/ZMDAACl/W0DAADa/UYDAAAO/iADAABD/vkCAAB6/tgCAAC2/r8CAADy/qcCAAAu/44CAABq/3UCAACn/1wCAADj/0QCAAAfACsCAABbABICAACXAPkBAADTAOEBAAARAc4BAABRAcEBAACQAbMBAADQAaUBAAAPApgBAABPAooBAACOAnwBAADOAm8BAAAOA2EBAABNA1MBAACLA0ABAADIAyoBAAAGBBUBAABDBAABAACBBOsAAAC8BNAAAAD3BLQAAAAyBZkAAABtBX0AAACnBWIA"},{"n":"포이초등학교","t":"e","c":[75993,37658],"p":"YgKg/eAAxfxu+2cBgPt7AXf7hAGG+3YBJvwqAm/8bgLX/J4Civ3KAqb+1QJt/7wCzAC8AQgCwgDEBLb+QQQg/tYD4/0=","b":[75588,37560,2],"d":[75733,38029,0.7683,-0.64,390,240,4],"g":[75945,38286,0.5884,0.8086,64],"y":[76055,37711,23919,298,333,1],"f":["YgKg/eAAxfxu+2cBgPt7AXf7hAGG+3YBJvwqAm/8bgK5/JAC","6vyiAor9ygKm/tUCbf+8ArT/iAI=","7P9gAswAvAEIAsIAxAS2/kEEIP7WA+P9YgKg/Q=="],"w":"xf9lAhf/ewEG/2sB","q":"PgA1AAb/awE=","o":["1f97ArAA3QE=","1f97AnT/wgLc/tgC"],"i":"miHq/0YCFzZt/1cBF0aT/3sBF1Lp/8z+F1LQ/vr/F1qsAXAAF1qTAJ4BF2bm/v0AF3a+/6UBF4YeAO0BF5a2/rUAF4aG/oUAF7Z2/40BF8Yu/xUBF8ae/oUAF8YW/xUBFwbO/s0AxRXi/jkBxRXF/hYBxRWn/vIAAABE/aACAACD/bACAADE/bQCAAAF/rcCAABG/rkCAACH/rwCAADI/rgCAAAI/7ACAABJ/6gCAACC/48CAAAgABwCAABUAPYBAACJAM8BAAC+AKkBAADwAIEBAAAjAVgBAABWATABAACJAQgBAAC8Ad8AAADvAbcAAAAjAo8AAABXAmkAAACLAkIAAAC/AhsAAADzAvT/AAAnA83/AABbA6b/AACPA3//AADDA1j/AAD3AzH/AAArBAr/AABfBOP+AACTBLz+AACBBI7+AABWBF3+AAApBC7+AADxAw7+AAC2A/X9AAB2A+r9AAA2A9/9AAD2AtP9AAC2Asj9AAB2Arz9AAA6AqX9AAACAoX9AADJAWX9"},{"n":"숙명여자중/고등학교","t":"h","c":[76726,20563],"p":"KgWa+hIFf/o/AUj8FACv/Kn9NP0k+z3+/fkW/4f5cf6H+Pv+V/zhBcUAegM1B8f/","b":[76674,20652,2],"d":[75675,20469,0.4952,0.8688,771,240,5],"g":[78561,20479,0.9301,-0.3672,64],"y":[77687,20742,-10480,213,298,1],"f":["KgWa+hIFf/o/AUj8FACv/Kn9NP0k+z3+/fkW/4f5cf6H+Pv+V/zhBcUAegMoB8//","HgeM/yoFmvo="],"w":"Ggez/w4AU//r+63/","q":"wQOzACwAU//r+63/","o":["Mwep/9EGrv4=","Mwep/z0Hxf8JB+P/6wb9/2kGSAA="],"i":"9SQFB4j/VTFMA+f/VUF5A87/VVmMA7wBVVH3A6r/VY1HApcAVa13AvcAVb2nAj8BVc13AmcAVc1fAscAVc1fAmcAVQ2PAg8BUhHd+kwAUhEt+x8AUhEN/Q3/AAD+BKP6AADDBL/6AACIBNr6AABNBPb6AAASBBH7AADXAy37AACcA0j7AABhA2T7AAAmA3/7AADrApv7AACxArb7AAB2AtL7AAA7Au37AAAAAgn8AADFAST8AACKAUD8AABPAVv8AAASAXH8AADVAIb8AACXAJv8AABaALD8AAAcAMX8AADd/9P8AACd/+H8AABd/+78AAAe//z8AADe/gr9AACf/hf9AABf/iX9AAAg/jP9AADg/UD9AACh/VH9AABl/Wr9AAAp/YL9AADt/Jv9AACx/LT9AAB1/M39AAA5/OX9AAD9+/79AADB+xf+AACF+zD+AABI+0j+AAAR+2n+AADc+pD+AACo+rb+AAB0+tz+"},{"n":"대도초등학교","t":"e","c":[77160,18746],"p":"K/4CAW/+ggHn/gEDbf/kAkADTgEQAuP9tgED/UMBdf0KAN/9Zf4o/lP8av5d/c4A4P3bAA==","b":[76550,18643,2],"d":[76929,18922,0.9588,-0.2842,855,240,4],"g":[77737,18346,0.9447,-0.328,64],"y":[77382,18767,2522,298,348,0],"f":["K/4CAW/+ggHn/gEDbf/kAh0AmwI=","NwCQAkADTgFMApD+","NQJP/hAC4/22AQP9QwF1/QoA3/1l/ij+U/xq/l39zgDg/dsAK/4CAQ=="],"w":"MAJ2/ib/rAA=","q":"3gAVACb/rAA=","o":["SQJt/hgC3/3sAW/9","SQJt/qICbP8="],"i":"2iQcAkr+pDTC/8oApETP//wApFw+ApkApFzTAff+pFTq/zMBpFR+/5H/pGBr/9P/pHCD/wMApIDL/yMBpJDj/2sBpIBDALMBpLCjAJsBpMCb/xsApMCz/5MApMBr/1v/pAD7/4MBAABI/gQBAABm/j4BAACE/ncBAACY/rUBAACr/vMBAAC//jECAADS/m8CAADm/q0CAABsAGACAACoAEcCAADkAC4CAAAgARYCAABcAf0BAACYAeQBAADUAcsBAAAQArIBAABMApkBAACIAoABAADEAmcBAAAAA04BAAAYAyUBAAADA+gAAADtAqoAAADYAm0AAADDAi8AAACtAvL/AACYArX/AACDAnf/AABtAjr/AABYAvz+AABDAr/+AAADAgf+AADsAcr9AADUAY79AAC8AVH9AACaAUH9AABsAW79AAA4AZL9AAD6AKf9AAC9ALz9AAB/ANH9AABBAOb9AAADAPn9AADD/wT+AACD/w/+AABD/xr+"},{"n":"서울정애학교","t":"e","c":[77942,-5323],"p":"y/5Z/zz9CP4H/Wr+aP6oAdsCtABQApX+","b":[78295,-5311,2],"d":[77931,-5354,0.2316,0.9728,932,161,4],"g":[78045,-5008,0.2095,0.9778,64],"y":[77813,-5136,18046,138,303,0],"f":["y/5Z/zz9CP4H/Wr+aP6oAUUAQgE=","iQA0AdsCtABQApX+y/5Z/w=="],"w":"YwApAfj/7v8=","q":"f/+7APj/7v8=","o":["aQBEAWkBCgE=","aQBEAWH/fQE="],"i":"mDBk/0cAmECW/zsAmFCm/lcAmFjr/ncBmFjs/mIBmGRX/kgAmHQn/pAAmISXAAAAmJQ//vAAmISvAGAAmLTHAKgAmMRnAOj/mMRPAOj/mMSP/xgAmASn/xgAmBCn/kMAmBDT/jgAAAC2/mb/AACE/jz/AABS/hL/AAAh/uj+AADv/b7+AAC9/ZT+AACM/Wv+AABa/UH+AAAy/Uv+AAAt/Yb+AABG/cL+AABg/f7+AAB5/Tn/AACS/XX/AACs/bH/AADF/e3/AADf/SkAAAD4/WQAAABE/hgBAABe/lQBAAB3/1YBAAC3/0gBAAD2/zoBAAA2AC0BAAC1ABIBAAD1AAQBAAA0AfYAAAB0AekAAACzAdsAAADzAc4AAAAyAsAAAAByArIAAACyAqUAAACwAm8AAACgAjAAAACQAvH/AACAArL/AABwAnP/"},{"n":"도곡초등학교","t":"e","c":[78179,11654],"p":"7QKXAf0CYQEeAcf87vx8/uv+OwM=","b":[77982,11164,2],"d":[78213,11992,-0.3794,-0.9252,580,240,4],"g":[78325,12308,0.379,0.9254,64],"y":[77987,11651,-11816,298,370,0],"f":["7QKXAf0CYQEeAcf87vx8/uv+OwNyAJsC","sgCBAu0ClwE="],"w":"iwB9AuP/mgJ6/5sBev+MAR0ARgE=","q":"QP/9/x0ARgE=","o":["lQCWAo8BMAI=","lQCWApv//QI="],"i":"/SCxAFsC/ji6/yUB/kiJ/zkB/ljg/nEB/liKAMMA/lD3/Tf//lCg/4n+/mxOAP8A/nzGALcA/owOAW8A/pwu/18B/ox+AOcA/rz2ACcA/sxe/0cB/sz2AJ8A/syuAM8A/gye/o8B/hgQAd4A/hjmAO8A/hi7AAAB/hiRABIB/hhmACMB/hg8/54BAADhAmgBAADNAiwBAAC1AvAAAACcArQAAACEAncAAABrAjsAAABTAv//AAA6AsP/AAAiAob/AAAKAkr/AADxAQ7/AADZAdL+AADAAZX+AACoAVn+AACPAR3+AAB3AeH9AABeAaX9AABGAWj9AAAuASz9AAAVAfD8AADfAPv8AACjABP9AABmACz9AAAqAET9AADu/139AACy/3X9AAB2/479AAA5/6b9AAD9/r/9AADB/tf9AACF/vD9AABJ/gj+AAAM/iH+AADQ/Tr+AACU/VL+AABY/Wv+AAAc/YP+AAAh/bf+AAA6/fP+AABT/S//AABs/Wv/AABn/sIBAACA/v4BAACZ/joCAACy/nYCAADM/rIC"},{"n":"경기고등학교","t":"h","c":[79393,-8015],"p":"k/eGCCL51wmj/BMJzvwMBgT+yARu/64DCwHcAnkCXgLTAycCZAi5AN0DZvV3+3T/IvovAcz55wE=","b":[78471,-6733,1,79542,-7727,2],"d":[80318,-9627,0.3409,0.9401,312,240,5],"g":[79671,-9878,-0.7675,-0.6411,64],"y":[80438,-8884,12885,250,298,1],"f":["k/eGCCL51wmj/BMJzvwMBgT+yARu/64DCwHcAnkCXgLTAycCZAi5AN0DZvUsAZ/4","AAHU+Hf7dP8i+i8BzPnnAZP3hgg="],"w":"JAHF+AYD8/mhA8H5","q":"FQSb/PYDXPrJA+T5oQPB+Q==","o":["DwG0+GIAg/k=","DwG0+LwB5Pc="],"i":"OioIAez4SD9hBJX7SE+TBKP7SF8PBdT7SF+sA237SFd+BMj9SFcbA2H9SIMzA077SKN7A077SLMbA077SMNjA077SMMbA5b7SMPDA2b7SANLA077AADG95IIAAD497wIAAAq+OYIAABb+BAJAACN+DoJAAC++GQJAADw+I4JAAAi+bgJAABf+bEJAACf+aMJAADf+ZUJAAAe+ocJAABe+noJAACd+mwJAADd+l4JAAAc+1AJAABc+0IJAACb+zQJAADb+ycJAAAa/BkJAABa/AsJAACN/PMIAACR/LIIAACU/HEIAACY/DAIAACc/O8HAACf/K4HAACj/G4HAACm/C0HAACq/OwGAACu/KsGAACx/GoGAAC1/CkGAADJ/O8FAAD2/MAFAAAj/ZEFAABQ/WIFAAB9/TMFAACq/QQFAADX/dUEAAAG/qgEAAA5/oAEAABs/lgEAACg/jAEAADT/ggEAAAG/+AD"},{"n":"구룡중학교","t":"m","c":[79674,26261],"p":"NgCWA5AC5AGoAi0BXwE//tQAJ/2TAF/8TgB5/Mz86v4pAJUD","b":[79663,25680,2],"d":[79549,26146,0.576,0.8174,950,240,4],"g":[79195,26457,-0.8111,0.5848,64],"y":[79795,26480,-9569,298,386,0],"f":["NgCWA5AC5AGoAi0BXwE//tQAJ/2TAF/8TgB5/Mz86v73/Cb/","Bv6eAA3+qAA=","Nv7gACkAlQM2AJYD"],"w":"MP65AIr/mP8=","q":"eQDbAIr/mP8=","o":["Gv7JALj+pAE="],"i":"ly1P/t4AkDHv/7T/kEEaAJb/kFlnAGECkFntAU0BkFEE/2kAkFGLAFb/kI2E/+//kK1s/wcAkI0sAHf/kL1EAF//kM2c/+//kM08/zcAkM1U/x8AkA0k/08AAABMAGkDAACBAEMDAAC1AB0DAADqAPcCAAAfAdECAABTAaoCAACIAYQCAAC9AV4CAADyATgCAAAmAhICAABbAuwBAAB9ArsBAACFAnsBAACOAjoBAAB5Av4AAABfAsIAAABFAocAAAAqAksAAAAQAhAAAAD2AdT/AADcAZn/AADCAV3/AACoASL/AACOAeb+AAB0Aav+AABaAW/+AAA/ATT+AAAiAfr9AAAFAcD9AADoAIX9AADLAEv9AACzAA/9AACfANH8AACKAJP8AABbAI78AAAmALP8AADm/pL9AACw/rf9AAB7/tz9AABG/gH+AAAQ/ib+AADb/Uv+AACm/XD+AABw/ZX+AAA7/bv+AAAG/eD+"},{"n":"단국공업고등학교","t":"h","c":[79730,15348],"p":"lgfs/9IFm/9BBKL/QAS0/y0CrP8SAo3/YQBG+0f7ZP0J/U0CDv7eBHv/vwOvBrEA","b":[80811,15537,1,79438,16098,2],"d":[79552,15452,-0.3665,-0.9304,778,240,5],"g":[80267,15242,0.8073,-0.5901,64],"y":[79016,15070,-27569,288,298,1],"f":["lgfs/9IFm/9BBKL/QAS0/zQCrP8=","CQJ3/2EARvtH+2T9Cf1NAg7+3gR7/78DrwaxAJYH7P8="],"w":"CwKg/3YAlP9J/1wA","q":"Nv3q/kn/XAA=","o":["IQKR/7wBmf4=","IQKR/zECo/8eA6b/"],"i":"myXnAXb/+ziu/RIA+0h+/SYA+1Td+67++1Rn/AUA+1wF/s79+1yQ/iX/+4in/q7/+6gv/t7/+7jX/n7/+8in/k7/+8jn/fb/+8i//mb/+win/jb/9RhuAOT/9RgZAAUA9RjC/owA9RhC/r8A9RgX/tAAAABDBMz/AAACBMv/AADBA8r/AACAA8n/AAA/A8j/AAD+Asf/AAC9Asb/AAB8AsX/AAA7AsT/AADSAS7/AAC6AfL+AACjAbX+AACLAXn+AABzATz+AABbAQD+AABDAcT9AAArAYf9AAATAUv9AAD7AA79AADkANL8AADMAJX8AAC0AFn8AACcABz8AACEAOD7AABsAKP7AABUAGf7AAAZAH77AADd/5f7AACh/7D7AABl/8n7AAAp/+L7AADt/vv7AACx/hT8AAB1/i38AAA5/kb8AAD8/V78AADA/Xf8AACE/ZD8AABI/an8AAAM/cL8AADQ/Nv8AACU/PT8AABY/A39AAAc/Cb9AADg+z/9AACk+1j9"},{"n":"개일초등학교","t":"e","c":[81010,26228],"p":"pf9qAxAALgNXAIoDewCFA7YCDgAvA2D/YQMs/5UCd/4oAX7+yf86/ob+G/3V/Hn97PzX/YH/JQM=","b":[81544,26064,2],"d":[80785,26135,0.653,0.7573,336,240,4],"g":[80579,26410,-0.8992,0.4376,64],"y":[81097,26402,7116,298,310,0],"f":["pf9qAxAALgNXAIoDewCFA7YCDgAvA2D/YQMs/5UCd/4oAX7+yf86/ob+G/3V/Hn97PzX/UL+lwA=","YP7VAIH/JQOl/2oD"],"w":"Yf6uACf/rf8=","q":"VwCuACf/rf8=","o":["Sf66AL/+rQE=","Sf66ANP9x/8="],"i":"Jy2G/tEA0DGg/5X/0EHH/3P/0F2+AXcA0F3DAFP/0FXs/wkC0FXw/uYA0GH9/iMB0HG1/sMA0IEV/xsA0JGN/3P/0IEV/wMA0LGtABP/0MF1/7v/0MHt/1v/0MEFAEP/0AF1/6P/AADJ/zoDAAABABoDAAA0ADQDAABbAGgDAACEAEoDAACnABQDAADLAN0CAADuAKYCAAARAXACAAA0ATkCAABXAQICAAB6AcwBAACdAZUBAADBAV4BAADkASgBAAAHAvEAAAAqAroAAABNAoQAAABwAk0AAACUAhYAAAAqA0P/AAAkAxb/AADzAuv+AADDAsD+AACSApX+AABTApD+AACQAZT+AABPAZX+AAAOAZL+AADPAIX+AACPAHn+AABPAG3+AAAPAGD+AADP/1T+AACa/zH+AABq/wb+AAA5/9v9AAAJ/6/9AADY/oT9AACn/ln9AAB0/jj9AAD1/VP9AAB2/W79AAA3/Xz9AAD3/Ir9AAAA/cX9"},{"n":"대청중학교","t":"m","c":[81597,21591],"p":"Nv/lAr0ChgH3AvsAggDs/Pz83P4=","b":[],"d":[81307,21214,0.4813,0.8766,640,132,4],"g":[81637,22238,0.3622,0.9321,64],"y":[81438,21737,-26394,298,303,0],"f":["Nv/lAggAkwI=","SAB7Ar0ChgH3AvsAggDs/Pz83P42/+UC"],"w":"IQB2AuT+k/4=","q":"Yf+SAOT+k/4=","o":["KwCPAicBLgI=","KwCPAkz/5wI1/+UC"],"i":"8iBIAFUCRzHF/nX/R0Hz/lz/R1X5/YIAR10VAFn/R13KAKMAR1UN/n0AR4mE/xT/R6l8/qT/R4nM/+T+R7lU/xT/R8lU/yz/R8lM/rz/R8n8/xT/Rwnk//z+RxHl/ST/RxE2/vj+RxFe/uL+RxEn/3P+AABc/7wCAACZ/6UCAADW/40CAACLAEcCAADIAC8CAAAFARgCAABBAQACAAB+AegBAAC6AdEBAAD3AbkBAAAzAqIBAABwAooBAACrAnEBAADEAjUBAADaAvoAAAC4AsIAAACXAooAAAB1AlMAAABTAhsAAAAyAuT/AAAQAqz/AADuAXT/AADNAT3/AACrAQX/AACJAc7+AABoAZb+AABGAV7+AAAkASf+AAADAe/9AADhALf9AAC/AID9AACeAEj9AAB8ABH9AABFACn9AAAMAEn9AACZ/aH+AABg/cD+AAAn/d/+AAA2/RP/AABV/Uz/AAB1/YX/AACU/b7/AACz/ff/AAAN/2kCAAAs/6IC","v":[81320,21132,5021,320,66]},{"n":"개원초등학교","t":"e","c":[81928,31334],"p":"QP5x/nn8HgCc/2sDgAPA/4kAoPzL/kT+","b":[],"d":[81756,31086,0.6736,0.7391,1084,240,4],"g":[81850,32188,0.6856,0.728,64],"y":[81983,31479,23140,298,378,1],"f":["QP5x/nn8HgCQ/14D","y/8+A4ADwP+JAKD8y/5E/kD+cf4="],"w":"pf9JA1z/Ev8=","q":"NwCRAFz/Ev8=","o":["uP9dA30ApAI=","uP9dA6L/cgP8/sQC"],"i":"7CHK/w8D5DEL//L/5EEx/8//5FETABD/5FG6/k0A5Fm0AdUA5FlbABIC5GWZAJj+5HXB/0D/5IUhAOD+5JVpALD+5IXZ/xD/5LU5AMj+5MWp/1j/5MUhAPj+5MXZ/yj/5AXp/hgAAAA3/pv+AAAH/sj+AADY/fT+AACp/SH/AAB6/U3/AABK/Xr/AAAb/af/AADs/NP/AAC8/AAAAACp/C0AAADW/FwAAAAC/YsAAAAv/boAAABc/eoAAACJ/RkBAAC1/UgBAADi/XcBAAAP/qYBAAA8/tUBAABp/gQCAACV/jMCAADC/mMCAADv/pICAAAc/8ECAABI//ACAAB1/x8DAAABAOoCAAAwAL4CAABfAJECAACPAGUCAAC+ADgCAADtAAwCAAAdAd8BAABMAbMBAAB7AYYBAACrAVkBAADaAS0BAAAJAgABAAA5AtQAAABoAqcAAACXAnsAAADHAk4AAAD2AiEAAAAlA/X/AABVA8j/AAA7A5r/"},{"n":"개포고등학교","t":"h","c":[82067,27401],"p":"ewNa/70CMP+QAXD/HAE2//wAcP7tAKf97gBe/Nv/IPvq/nj88vy5/zj95v/l/JIADgAwBEIDKgE0A0gA","b":[81990,26613,2],"d":[82178,27364,-0.7376,0.6752,1171,240,5],"g":[82677,27911,0.6863,0.7273,64],"y":[81889,27645,7413,298,408,0],"f":["ewNa/70CMP+QAXD/HAE2//wAcP7tAKf97gBe/Nv/IPvq/nj88vy5/zj95v/l/JIADgAwBEkCFQI=","ewLmAUIDKgE0A0gAewNa/w=="],"w":"VgLxAWAA9v9lAOP/","q":"Tv/0AGUA4/8=","o":["aAIEAi0DSwE=","aAIEAqQBvgI="],"i":"7SEwAg8C4z1jAEkA402GAG8A413cAN8A412G/2n/41UV/34C41XA/QkB44EVAND/46Hl/7j/47HN/4j/48EVAOj/48H9/9D/48GlAJAA4wEVAAAA4x3o/kr+4x0H/2z+4x0m/47+4x1F/7D+4x1k/9L+4x0AAHv/AAA/A2X/AAAAA1f/AADAAkn/AACBAlX/AABBAmP/AAACAnD/AADCAX7/AACDAYT/AABJAWf/AAAPAUr/AAD9AA3/AADzAM3+AADoAI3+AADhAEz+AADcAAv+AADXAMr9AADVAIr9AADVAEn9AADVAAj9AADWAMf8AADWAIb8AADAAE38AACVABz8AABrAOv7AABAALn7AAAVAIj7AADr/1f7AADE/2v7AACf/6D7AAB5/9X7AABU/wv8AAAv/0D8AAAJ/3X8AADn/qz8AADF/uT8AACj/hv9AACC/lP9AABg/or9AAA+/sL9AAAd/vr9AAD7/TH+AADZ/Wn+AAC4/aH+AACW/dj+AAB1/RD/AABT/Uf/"},{"n":"봉은초등학교","t":"e","c":[83770,-11969],"p":"mf5CAZP/pQPgABUDZQKgAYwCgQB/AV7/DABr/Gf9k/3V/icB","b":[83899,-12272,2],"d":[83826,-11812,-0.3896,-0.921,644,240,4],"g":[83698,-11052,0.3953,0.9186,64],"y":[83510,-12228,4002,213,298,1],"f":["mf5CAZP/pQOY/6MD","1/+HA+AAFQNlAqABjAKBAH8BXv8MAGv8Z/2T/dX+JwGZ/kIB"],"w":"sf+EAzD/BAEyAJEA","q":"/P79/jIAkQA=","o":["u/+dA83/kAOpADED","u/+dA5r/qgOM/5wDP//ZAg=="],"i":"CSHW/2IDBTl5/yMABUlJ/zgABV0RAFD/BV2B//z9BVV2/v7/BV39/1L/BWE3AOP/BXHv//v/BYHn/lsABZG3/nMABYEX/1sABbGP/0MABcE3AJv/BcGn/xMABcEX/0MABQEfAGv/BRnsAD4ABRltAHQAAADE/moBAADc/qYBAAD1/uIBAAAN/x4CAAAm/1sCAAA//5cCAABX/9MCAABw/w8DAAAaAFEDAABWADcDAACRAB0DAADNAAMDAAD9ANgCAAAsAasCAABbAX4CAACKAVECAAC5ASQCAADoAfcBAAAXAsoBAABGAp0BAABWAmEBAABeAiABAABnAuAAAABvAp8AAABVAmoAAAApAjoAAAD9AQoAAADRAdv/AAClAav/AAB5AXv/AABXAUT/AAA7AQr/AAAeAc/+AAABAZX+AADlAFv+AACPAKz9AAByAHH9AABVADf9AAA5AP38AAAcAML8AAD+/4v8AADD/6X8AACH/7/8AABL/9r8AAAQ//T8AADU/g79"},{"n":"대명중학교","t":"m","c":[83880,3907],"p":"+QIXAWMBGv0D/ff+gP0TAAL+fQGT/t0C","b":[84403,4002,2],"d":[83719,3651,0.3787,0.9255,759,240,4],"g":[83221,3883,-0.9156,0.4021,64],"y":[83826,4144,19620,298,438,1],"f":["+QIXAWMBGv0D/ff+X/3J/w==","e/0IAAL+fQGT/t0C+QIXAQ=="],"w":"ff3h/+r9PAAI/jwAcf4PAGT/DP8=","q":"yv/tAGT/DP8=","o":["ZP3s/8P96AA=","ZP3s/wP9EP8A/fj+"],"i":"Di1u/bP//zBQ/8X//0Ag/9n//1BQAGn//1Ba/jgA/1g7AaIB/1hE/3EC/4S7/4r//6TT/4r//4Tr/3L//7Sj/4r//8QbAHL//8RjAFr//8T7/ur//wQzAHL//RB0/nP//RCe/mH//RDJ/lD//RCe//n+/RAdAMX+/RCdAJD+AADfAZL+AADHAVb+AACvARn+AACXAd39AAB/AaD9AABnAWT9AABEAUL9AAAIAVv9AADMAHT9AABUAKf9AAAZAMH9AADd/9r9AACh//T9AABl/w3+AAAp/yf+AADu/kD+AACy/ln+AAB2/nP+AAA6/oz+AAD+/ab+AADC/b/+AACH/dn+AABL/fL+AAAr/Rf/AABF/VL/AABf/Y7/AACq/UIAAAAC/jYBAAAY/nMBAAAx/q8BAABK/uwBAABi/igCAAB7/mQCAACU/qACAAC+/rICAAD6/pkCAABz/2kCAACv/1ACAADs/zgCAAAoACACAABkAAgCAACgAO8BAADdANcBAAAZAb8BAABVAaYBAACSAY4B"},{"n":"개현초등학교","t":"e","c":[84272,31748],"p":"YQKA/6sAyv2q/WAATf9HAg==","b":[],"d":[84362,31769,-0.6832,-0.7302,387,155,4],"g":[84810,31549,0.7073,-0.7069,64],"y":[84172,31650,23231,138,468,0],"f":["YQKA/zICUv8=","AgIh/6wAy/0=","qv1hALv+ngE=","Cf/4AU3/RwJhAoD/"],"w":"DQJG//kAdf9RAAwA","q":"nP+e/1EADAA=","o":["IAIz/2IBdP4=","IAIz/2ECcv9ZAof/6gHr/w=="],"i":"ACbaASr/6jlwALP/6kmWAJD/6lFj/vn/6lnVAET/6lkt/9EA6lERAIH+6mU6ARr/6nUCACIA6oU6AYr+6pUKATL/6oUKAVr+6rXaACr+6sWi/2oA6sWqAHr/6sXq/zoA6gXS/zoA6hkhADMA6hn//1IAAAApAmr/AADNAQ7/AACfAeD+AABxAbL+AAC5APr9AABh/wX/AAAw/zD/AAD//lr/AADO/oX/AACc/q//AABr/tn/AAA6/gQAAAAJ/i4AAADX/VkAAABB/usAAABr/hwBAACV/k0BAAA//xICAABt/woCAACd/94BAADO/7MBAAD+/4cBAAAuAFwBAABeADABAACPAAUBAAC/ANkAAADvAK0AAAAfAYIAAABQAVYAAACAASsAAACwAf//AADgAdT/AAARAqj/"},{"n":"한국외국인학교 서울캠퍼스","t":"e","c":[84761,26508],"p":"cP0s/Qn95f36/Bz/2gG8BPsD8QJgAgEBUgC2/lr/g/0x/4783P//+nv/kvoa/8L6p/7J+sv9Tvs=","b":[],"d":[84979,26912,-0.6623,-0.7493,437,240,4],"g":[84553,25155,-0.4419,-0.8971,64],"y":[84557,26378,7280,298,460,1],"f":["cP0s/Qn95f36/Bz/2gG8BPsD8QJgAgEBUgC2/lr/g/0x/4783P//+nv/kvpP/6j6","EP/D+qf+yfrL/U77cP0s/Q=="],"w":"OP/H+ir/w/yx/yr/0gCLAQ==","q":"NP9+/9IAiwE=","o":["LP+v+hT/ufq7/r76nv7E+jn+A/s=","LP+v+mL/lPp5/4/6yf/p+tH/AfvH/xz7"],"i":"KikP/+D62zm4AKsA20nfAIgA213YAIb/21UM/yAB21WQ/Xb/213DAI3/22ESAFIB23FCACIB24ECAWIA25HK/4IB24EyATIA27Ga/7IB28Hi/2oB28Fq/5oB28HqAJIA2wFKAQIA2Bk8ASYB2BkaAUUB2BmQAL8B2BltAN0B2BlLAPwBAAB6/Uv9AABb/YT9AAA7/bz9AAAg/ff9AAAd/Tf+AAAa/Xj+AAAX/bn+AAAU/fr+AAAt/TH/AABX/WP/AACC/ZT/AACs/cX/AADX/fb/AAAB/icAAAAs/lgAAABW/okAAACB/rsAAACs/uwAAADW/h0BAAAB/04BAAAr/38BAABW/7ABAACA/+EBAACr/xICAADV/0QCAAAAAHUCAAArAKYCAABVANcCAACAAAgDAACqADkDAADVAGoDAAD/AJwDAAAqAc0DAABUAf4DAAB/AS8EAACqAWAEAADUAZEEAAAEAnkEAAA2Ak8EAABoAiUEAACaAvsDAADLAtEDAAD9AqcDAAAvA30DAABhA1QDAACSAyoD"},{"n":"휘문중고등학교","t":"h","c":[84808,4927],"p":"MAUK/7cDdfsA+wP/ovuOADv8IgLY/MEEYQMTAoYCKgA=","b":[84685,4357,2],"d":[85250,5102,-0.3706,-0.9288,568,240,5],"g":[86083,4551,0.9251,-0.3798,64],"y":[85426,4573,19649,298,423,0],"f":["MAUK/wgFqP4=","7QRo/rcDdfsA+wP/ovuOADv8IgLY/MEEYQMTAoYCKgAwBQr/"],"w":"6gSP/rUBowA=","q":"agKe/rUBowA=","o":["AwWF/p0Ei/0=","AwWF/jEF8/4vBQr/wQQ4/w=="],"i":"/iTIBGn+ATlvAvb/AUk/AgoAAVHmAh39AVEBAeb9AVHmAjL9AVnuAQkAAYVIAVUAAaUYAfX/AbUwAVUAAcV4AVUAAcWQAVUAAcUIAiUAAQWoAT0A+Bh4AbcA+Bj4AOoAAAAFBeH+AAC7BC3+AACiBPD9AACKBLT9AABxBHj9AABYBDz9AABABAD9AAAnBMT8AAAOBIj8AAD2A0z8AADdAw/8AADEA9P7AACsA5f7AABxA6z7AAA1A8T7AAD5At37AAC8AvX7AACAAg78AABEAib8AADbALr8AACfANL8AABjAOv8AAAmAAP9AADq/xz9AACu/zT9AABy/039AAA2/2X9AAD5/n79AAC9/pf9AACB/q/9AABF/sj9AAAJ/uD9AADM/fn9AACQ/RH+AABU/Sr+AAAY/UL+AADc/Fv+AACf/HP+AABj/Iz+AAAn/KT+AADr+73+AACv+9b+AABz++7+AAA2+wf/AAAv+zX/AABI+3L/"},{"n":"개포중학교","t":"m","c":[84800,32414],"p":"Qf2y/4T9WQBd/0ADAwPk/1UA6vw=","b":[],"d":[84875,32280,0.597,0.8023,509,240,4],"g":[85096,31859,0.743,-0.6692,64],"y":[84966,32605,23100,228,468,1],"f":["Qf2y/4T9WQBd/0ADAwPk/z8B7v0=","EQG7/VUA6vxB/bL/"],"w":"GwHh/XABpP5hAbP+UwCE/w==","q":"pgC/AFMAhP8=","o":["LwHO/XoABf0=","LwHO/eQBl/4="],"i":"3iX4AMD94jH9/wYA4kEkAOP/4lHcAEz/4lEv/9MA4lHiAGH/4llpAB0C4oWRAfr+4qXZAUL/4oXJ/xoA4rWx/zIA4sVBANL/4sVBALr/4sWZ/2IA4gWhAHL/AACB/RAAAACZ/U0AAAC8/YQAAADf/bsAAAAC/vEAAAAl/igBAABI/l8BAABr/pYBAACN/s0BAACw/gQCAADT/joCAAD2/nECAAAZ/6gCAAA8/98CAABf/xYDAACO//ICAAC9/8YCAAC7AgYAAADZAtn/AACuAqn/AACCAnn/AABXAkj/AAArAhj/AAAAAuj+AADUAbj+AACpAYf+AAB9AVf+AADPAJb9AACkAGX9AAB4ADX9AABMABP9AAAcAD79AADs/2r9AAC7/5X9AACL/8H9AABb/+z9AAAr/xj+AAD6/kT+AADK/m/+AACa/pv+AABq/sb+AAA5/vL+AAAJ/h3/"},{"n":"대치초등학교","t":"e","c":[84891,20709],"p":"pv7WAuQD7wGTAJD8Zfy9/g==","b":[85500,20967,2],"d":[84477,20414,0.4919,0.8707,588,240,4],"g":[84624,21421,0.1699,0.9855,64],"y":[84829,20742,-10252,298,400,0],"f":["pv7WAtP+zgI=","F//DAuQD7wGTAJD8Zfy9/qb+1gI="],"w":"8v63Amj+5P4=","q":"wv8hAGj+5P4=","o":["9v7RAgAApAI=","9v7RArv+3AKj/tcCiv64AkL+NAI="],"i":"byAo/6kCZDEc/w//ZEFI//T+ZFmN/6kBZFk2AacAZFFO/pr/ZFH2/5j+ZG39/aj/ZH3N/dj/ZI2l/kj/ZJ19/9D+ZI3t/hj/ZL3l/TgAZM0t/qj/ZM1l/+j+ZM3N/QgAZA2t/7j+AABQ/6ACAACQ/5UCAADQ/4oCAAAQAH8CAABRAHQCAACRAGkCAADRAF4CAAARAVMCAABRAUgCAACRAT0CAADRATICAAARAicCAABRAhwCAACRAhECAADRAgYCAAARA/sBAABRA/ABAACRA+QBAACyA8sBAACQA5QBAABtA10BAABLAyUBAAChAhEAAAB+Atn/AABcAqL/AAA6Amv/AAAYAjP/AAD2Afz+AADUAcX+AACPAVb+AABtAR/+AABLAej9AAApAbD9AAAHAXn9AACgANP8AAB2ALr8AAAc/279AADi/oz9AACp/qr9AABv/sj9AAA1/ub9AAD8/QT+AADC/SL+AACI/UD+AABP/V7+AAAV/Xz+"},{"n":"봉은중학교","t":"m","c":[85402,-10378],"p":"dvyDAIL9jgG1/bABC/65ASEAxAFzANcBSQFiARADlv8HA47/DgOF/7cC0/7IAQT+qAC4/ev+Bv+D/df/Iv3m/w==","b":[85817,-10664,2],"d":[85334,-10493,0.7408,0.6718,1065,240,4],"g":[85335,-9928,-0.0206,0.9998,64],"y":[85545,-10310,24050,243,280,0],"f":["dvyDAIL9jgG1/bABC/65AZr/wQE=","3//DASEAxAFzANcBSQFiARADlv8HA47/DgOF/7cC0/7IAQT+qAC4/ev+Bv+D/df/Iv3m/3b8gwA="],"w":"vf+wAcX/lv8=","q":"jwBEAMX/lv8=","o":["vP/LARYAzQFsAN8BxQC0AQ==","vP/LAa/+xgE="],"i":"8y/t/6ABIDIhAG//IEJEAEj/IFJJABr/IFJf/xsAIFrAAW4AIFrWAG8BIIZ2/9AAIKYW/4gAIIbeAPD+ILYGAGABIMauANj+IMZG/7gAIMZWAWj/IAYu/6AAIBKL/97/IBKCAM3+IBIcASP+AACu/JkAAADc/McAAAAK/fUAAAA4/SMBAABm/VEBAACU/X4BAADN/ZoBAAAO/qEBAABP/qIBAACQ/qQBAADR/qUBAAAS/6YBAABT/6gBAACU/6kBAAAWAKwBAABWALgBAADKAIwBAAADAW0BAAA8AU0BAABqAR8BAACXAfEAAADFAcIAAADzAZQAAAAhAmYAAABOAjgAAAB8AgoAAACqAtv/AADXAq3/AADtAnj/AADRAj7/AAC0AgP/AACPAtD+AABdAqX+AAAsAnv+AAD7AVD+AADKASb+AACPAQ7+AABQAf39AAARAez9AADSANz9AACYAOL9AABkAAn+AAAwADD+AAD8/1f+AADI/37+AACU/6X+"},{"n":"수도전기공업고등학교","t":"h","c":[86197,26350],"p":"yfybAWf+kANC/F8FZfwDBjT9NQfA/UcHa/4mCO3+PAgxAEoHZwBcB9YAswceAfsH8gFTB3YDAQZ5B2YCPwZ4ABAFAf/uAVL7Tf7Q9hL6C/vk+Sv7R/qc+5v5Lf3D+R7+u/pQ/w==","b":[85929,27978,2],"d":[85883,26587,-0.6528,-0.7575,736,240,5],"g":[87076,27893,0.6614,0.75,64],"y":[85240,26228,-24129,220,298,0],"f":["yfybAWf+kANC/F8FZfwDBjT9NQfA/UcHa/4mCO3+PAgxAEoHZwBcB9YAswceAfsH8gFTB1YDHQY=","iQPwBXkHZgI/BngAEAUB/+4BUvtN/tD2EvoL++T5K/tH+pz7m/kt/cP5Hv67+lD/yfybAQ=="],"w":"ZAP5BS4CQgWJAVEFPgGcBSABjQVu/r0C9v02Avb9GAIU/nMBvv7jAA==","q":"Q/yG/77+4wA=","o":["dQMNBj8EWQU=","dQMNBqoCvwY="],"i":"1yF8A80F2zkY/XUA20ny/JgA21Uc+5b/21US/KoA2110/GP+211q/Xf/24mL/QAA26lD/UgA27nT/dD/28mz/MAA28mL/RgA28m7/bj/2wmj/aD/0BnW/aUBAADu/KIBAAAX/dQBAABB/QYCAABq/TgCAACT/WoCAAC9/ZwCAADm/c4CAAAQ/gADAAA5/jMDAABj/mUDAAB8/psDAABL/sYDAAAa/vADAADo/RoEAAC2/UQEAACF/W4EAABT/ZgEAAAh/cIEAADv/OwEAAC+/BUFAACM/D8FAABc/GoFAABq/KkFAAB4/OkFAACW/CEGAAC6/FcGAADf/I0GAAAD/cMGAAAo/fkGAABV/SEHAACV/SkHAADT/TkHAAD7/WwHAAAi/qAHAABK/tMHAABy/gcIAACt/hkIAADs/h4IAAAg//gHAAC9/4MHAADx/1wHAAAlADYHAABjAEIHAACZAGUHAADMAI0HAAD9ALcH"},{"n":"대현초등학교","t":"e","c":[86316,6667],"p":"Hv3u/tX9rADC/bMAxP27AOb9uwDg/QMBlf7hAvAC8ABcAS79","b":[86414,7001,2],"d":[86233,6332,0.3808,0.9247,1027,240,4],"g":[86230,6124,-0.3816,-0.9243,64],"y":[86398,6578,-11666,243,468,1],"f":["Hv3u/tX9rADC/bMAxP27AOb9uwDg/QMBlf7hAvAC8ABcAS79yv/U/Q==","iv/u/R797v4="],"w":"sf/y/V0BcP2ZAej9ewEG/rL/vf4=","q":"UgCn/7L/vf4=","o":["p//Z/a3+P/4=","p//Z/aAAcf0="],"i":"BzE6ALz+B0FqAKj+B1mq/wEBB1nAAR0AB1Hj/jD/B1mr/+sAB22OAUb+B31AAsL/B41W/s7/B42G/kYAB7Fe//b+B82O/97+B80W/w7/B822/j7/Bw0u/w7/AABJ/Rf/AABi/VP/AAB6/Y//AACT/cv/AACr/QcAAADE/UQAAADd/YAAAAD9/bUAAAD5/fYAAAAM/jMBAAAj/nABAAA6/q0BAABR/ukBAABo/iYCAAB//mMCAACW/qACAAC+/rQCAAD5/poCAAA1/38CAABw/2UCAACr/0oCAADn/zACAAAiABYCAABdAPsBAACZAOEBAADUAMYBAAAQAawBAABLAZEBAACGAXcBAADCAVwBAAD9AUIBAAA4AicBAAB0Ag0BAACvAvIAAADGAskAAACtAo4AAACTAlIAAAB6AhYAAABhAtr/AABIAVD9AAAMAWn9AACz/mH+AAB3/nr+AAA7/pL+AADD/cT+AACH/d3+"},{"n":"대곡초등학교","t":"e","c":[87441,16873],"p":"1/wt/yT+qwIsA9IA2AFU/Q==","b":[87973,16733,2],"d":[87362,16571,0.3449,0.9386,1165,240,4],"g":[87315,16410,-0.3463,-0.9381,64],"y":[87457,16964,19096,298,393,1],"f":["1/wt/yT+qwIsA9IA+QJKAA==","0ALf/9gBVP2i/yX+","Yv89/tf8Lf8="],"w":"iP9C/qwBpv27Aab92QEA/tkBD/62/97+","q":"EABbALb/3v4=","o":["f/8p/oH+hv4=","f/8p/nwAy/0="],"i":"3TBu/0H/3UA9/1L/3VCQAOj+3VDE/or/3VhdAS0B3ViR/88B3WT//kz/3XQHAAT/3YQ3AOz+3ZTfALz+3YSP/xz/3bQ/AdT+3cRnAOz+3cRPAOz+3cSvANT+3QTv/xz/5hAv/nL/5hCF/lP/5hAy/xP/AABy/YgAAACJ/cUAAACg/QIBAAC2/T8BAADN/XwBAADk/bkBAAD6/fYBAAAR/jICAAAo/m8CAABS/oECAACP/moCAADM/lQCAAAJ/z0CAABG/ycCAACD/xECAADA//oBAAD9/+QBAAA6AM0BAAB3ALcBAAC0AKABAADxAIoBAAAuAXMBAABrAV0BAACoAUcBAADlATABAAAiAhoBAABfAgMBAACcAu0AAADZAtYAAAAKA7oAAADzAn0AAAA6Apf+AAAjAlv+AAALAh7+AAD0AeH9AADdAaT9AAC/AXf9AACCAY79AABFAaT9AACm/pz+AABp/rL+AAAs/sn+AADv/d/+AACy/fb+AAB1/Qz/AAA5/SP/"},{"n":"Seoul Scholars International","t":"e","c":[87491,7994],"p":"Ov/F/8D/xADFADwAQAA8/w==","b":[],"d":[87507,8029,0.8903,-0.4553,203,240,4],"g":[87643,7968,0.8869,-0.462,64],"y":[87588,8000,-26725,40,70,0],"f":["Ov/F/8D/xADFADwAqAAEAA==","iADH/0AAPP86/8X/"],"w":"iADu/xsAHQA=","q":"YQAGABsAHQA=","o":["oADh/00AQv83AEH/AgBd/w==","oADh/8oAMQC6AEIAUAB6AA=="],"i":"MlVIAEQAMl2QAB4AMolCALT/MskSAOT/MskSAMz/"},{"n":"개포디지털혁신파크","t":"e","c":[87511,23639],"p":"FgCBAqkD6wArAqL9SwFW/SP9/v7f+53/ePyuAPb8QQE=","b":[87062,23734,2],"d":[87720,23831,-0.4333,-0.9013,300,240,4],"g":[87397,23134,-0.3701,-0.929,64],"y":[87766,23493,-11223,236,430,0],"f":["FgCBAqkD6wArAqL9SwFW/a7/+v0=","bv8U/iP9/v7f+53/ePyuAPb8QQEWAIEC"],"w":"lf8Y/ssAtAA=","q":"/wBu/8sAtAA=","o":["i////ZD+Yv4=","i////YUAmv0="],"i":"9yhq/y3+JDlvAVYAJElAAW0AJFl5AL8AJFlaAtj/JFGk/wX/JFGFAR3+JG23//4AJH2vAT4AJI2f/54AJJ3fASYAJI1v/z4AJL0nAg4AJM0HAYYAJM33AQ4AJM2H/24AJA2PALYAJBmTAMoAAAAxAFsCAABtAEACAACoACYCAADkAAwCAAAfAfEBAABaAdcBAACWAb0BAADRAaIBAAANAogBAABIAm4BAACEAlMBAAC/AjkBAAD6Ah8BAAA2AwQBAABxA+oAAAB5A7wAAABeA4EAAABEA0YAAAApAwoAAAAOA8//AADzApT/AABRAjH+AAA2Avb9AAAcArv9AADhAaL9AACkAY39AABmAXj9AAApAX39AADtAJX9AACxAK39AAB0AMX9AAA4AN39AAD7//b9AAC//w7+AABG/z7+AAAK/1b+AADN/m7+AACR/ob+AABV/p7+AAAY/rb+AADc/c7+AACg/eb+AABj/f7+AAAn/Rf/AADt/DP/AACy/FD/"},{"n":"경기여자고등학교","t":"h","c":[88074,25378],"p":"mAQeAhEDF/7lAs/9pAJ+/doBp/vJAeb6eQEm+ub9u/ud+hr/v/3JAu/+QQQoAC4G1QGkBGMCQATIAu4DcAODA1oE3wKEBKsC","b":[88392,24613,2],"d":[87884,25390,0.3733,0.9277,933,240,5],"g":[88903,26310,0.5377,0.8431,64],"y":[87989,26095,-27591,220,298,1],"f":["mAQeAhEDF/7lAs/9pAJ+/doBp/vJAeb6eQEm+ub9u/ud+hr/v/3JAu/+QQQoAC4G1QGkBGMCQATIAu4DHwO3Aw==","WgOSA1oE3wKEBKsCmAQeAg=="],"w":"MwOVA0b/GAA=","q":"q//NAkb/GAA=","o":["QQOsAyAEEwM=","QQOsA8UC/QNoAkkE"],"i":"ciFZA3gD+TA0/6QB+UAE/7gB+VSR/ngC+VQb/88D+Vw8AMwB+VzGACID+YjF/3YB+ajF/14B+bi9/tYB+cj1/14B+cglAHYB+cgNAEYB+QglAI4B+RBaAK7/AAB1BAUCAABeBMgBAABHBIsBAAAwBE4BAAAZBBEBAAACBNUAAADqA5gAAADTA1sAAAC8Ax4AAAClA+L/AACOA6X/AAB3A2j/AABgAyv/AABJA+7+AAAyA7L+AAAbA3X+AAAEAzj+AADmAv/9AADBAsn9AACZApb9AAB8Al39AABiAiH9AABIAuX8AAAvAqr8AAAVAm78AAD7ATL8AADiAfb7AADIAbv7AAC+AXv7AAC4ATr7AACyAfr6AACdAbz6AACEAYD6AABrAUb6AAAvAWD6AAD0AHv6AAB9AK/6AABCAMr6AAAGAOT6AADL///6AACP/xn7AABU/zP7AAAZ/077AADd/mj7AACi/oL7AABm/p37"},{"n":"개포초등학교","t":"e","c":[91486,25946],"p":"JQEI/RH9sP7g/vcC6wJWAQ==","b":[91043,25799,2],"d":[91822,25983,-0.9314,0.3639,798,240,4],"g":[91612,25254,-0.3759,-0.9267,64],"y":[91464,26249,-11981,288,298,1],"f":["JQEI/Z4AP/0=","XgBZ/RH9sP7g/vcC6wJWASUBCP0="],"w":"hQBc/Y/+dv7a/ir/6f4q/0QBKgA=","q":"6v8vAUQBKgA=","o":["ewBD/YH/qP0=","ewBD/SIB//xEAVL9"],"i":"+yizAE798zwUAbsA80wnAesA81ir/4gC81gDAQIC81DS/l0A81AqANf/82xhAVgB83wZAYAA84yhAKj/85xJARAB84y5AKj/87x5AbgB88zRACAA88zpADgA88yJAKj/8wwRANj/8xzaACb/8xwMAab/8xxgAX0A8xxxAacA8xyBAdIA8xyjASgB8xyzAVMB8xzEAX4BAAD8ADL9AABX/939AAAa//b9AADe/g7+AACi/if+AABm/j/+AAAq/lj+AADt/XD+AACx/Yn+AAB1/aH+AAA5/bn+AABH/fH+AABg/Sz/AAB5/Wj/AACT/aT/AACs/eD/AADF/RwAAADe/VgAAAD4/ZQAAAAR/tAAAAAq/gsBAABE/kcBAABd/oMBAAB2/r8BAACQ/vsBAACp/jcCAADC/nMCAADc/q4CAAAA/9ACAAA8/7gCAAB4/58CAADx/28CAAAtAFcCAABqAD4CAACXAcUBAADTAa0BAAAQApQBAABMAnwBAACIAmQBAADFAksBAAC2AhQBAACdAtgAAACFApwAAABsAl8AAABTAiMAAAA6Auf/"},{"n":"양전초등학교","t":"e","c":[91678,21321],"p":"bv0JA7oArwHSA6b/SAG7/IH8jAA=","b":[],"d":[91064,21705,0.9288,-0.3707,419,240,4],"g":[91261,21999,0.38,0.925,64],"y":[91906,21365,-9489,183,468,0],"f":["bv0JAz/+tAI=","f/6ZAroArwHSA6b/SAG7/IH8jABu/QkD"],"w":"WP6WAqb9ewE=","q":"5AAsAKb9ewE=","o":["Yv6vAlz/SQI=","Yv6vAoT9CgNu/QkD"],"i":"/iCD/oAClTVV/0oBlUU3/yABlVloAHIBlVlAAiAAlVGH/zkAlVFfAeb+lW05/0sAlX3x/sMAlY2Z/5sBlZ3x/pMAlY2B/5sBlb2x/+MBlc0h/3sAlc3Z/qsAlc0J/3sAlQ0h/wsB+BSI/SMB+BR3/fgAAACY/d4CAADU/cYCAAAQ/q0CAADE/mMCAAAA/0oCAAA9/zECAAB5/xkCAADx/+cBAAAtAM8BAABpALYBAAClAJ0BAADdAHsBAAATAVgBAABJATQBAACAARABAAC2AewAAADsAckAAAAjAqUAAABZAoEAAACPAl4AAADGAjoAAAD8AhYAAAAyA/P/AABpA8//AACfA6v/AACQA37/AABlA03/AAA6Axz/AAAQA+v+AADlArr+AAC6Aon+AACQAlj+AABlAif+AAA6Avb9AAAQAsX9AADlAZT9AAC6AWP9AACQATL9AABlAQH9AAA4Aef8AAAFAQ/9AADTADj9AACgAGD9AABtAIn9AAA6ALH9AAAHANr9"},{"n":"개원중학교","t":"m","c":[92963,20211],"p":"XANbAEkBVvtI/A0B0v75Aw==","b":[92359,20524,2],"d":[93277,19996,-0.6686,0.7436,698,240,4],"g":[93595,20484,0.623,0.7822,64],"y":[92968,20334,24059,298,408,0],"f":["XANbAEkBVvtI/A0B0v75A10CJwE=","kwL8AFwDWwA="],"w":"bAIDATEBM/8=","q":"BQB7ADEBM/8=","o":["fQIZAVEDcQA=","fQIZAasBwQE="],"i":"tiE2AikBID7IAB7/IE6hAPv+IFLK//H+IFJ2/mgAIFqTAY4AIFo/AAUCIIbgAP7+IKboAe7/IIZoAJ7+ILY4AG7+IMaYAM7+IMawAM7+IMa4Ab7/IAbQAdb/Ix4+AF7+Ix5gAH3+Ix6UAZL/AAA0AzgAAAAbA/z/AAACA8D/AADpAoT/AADQAkj/AAC4Agz/AACfAtD+AACGApT+AABtAlj+AABUAhz+AAA7At/9AAAjAqP9AAAKAmf9AADxASv9AADYAe/8AAC/AbP8AACnAXf8AACOATv8AAB1Af/7AABcAcP7AABDAYf7AAAaAbD7AADvAOH7AADEABL8AACZAEP8AABuAHT8AABEAKX8AAAZANb8AADu/wf9AADD/zj9AACY/2n9AABu/5r9AABD/8r9AAAY//v9AADt/iz+AADC/l3+AACX/o7+AABt/r/+AABC/vD+AAAX/iH/AADs/VL/AADB/YP/AACX/bT/AABs/eT/AABB/RUAAAAW/UYA"},{"n":"정신여자중학교","t":"m","c":[94051,60],"p":"CfsQ/tz7XQQ8BbUCyAON+zz86/w=","b":[93148,462,1,93876,876,2],"d":[94233,351,-0.1722,-0.9851,753,240,4],"g":[94225,959,0.1741,0.9847,64],"y":[94312,-317,1889,250,298,0],"f":["CfsQ/tz7XQSMAIkD","0AB9AzwFtQLIA437PPzr/An7EP4="],"w":"qwByA+YEjAJ9BH8AQQRwALQAFgE=","q":"BQGH/rQAFgE=","o":["sACMA7oBXgM=","sACMA6b/vAM="],"i":"ciB5AGkDezhBAcH/e0gOAcv/e1wnAgv/e1ziAaD9e1QnAG3/e1Ti/wL+e4B5AN3/e6CZAa3/e4BhAPX/e7ARApX/e8BpAa3/e8CpAN3/e8AxAMX/ewAxAK3/AAAm+zf+AAAv+3j+AAA3+7j+AABA+/j+AABI+zn/AABQ+3n/AABZ+7r/AABh+/r/AABq+zsAAABy+3sAAAB7+7wAAACD+/wAAAC2+38CAAC++78CAADH+wADAADP+0ADAADX+4EDAADx+0EEAAAx/DYEAABx/CsEAACx/B8EAADx/BQEAAAx/QkEAABx/f4DAACx/fIDAADx/ecDAAAx/twDAABx/tADAACx/sUDAADx/roDAAAx/64DAABx/6MDAACx/5gDAADx/4wDAAAxAIEDAACxBLUCAADxBKoCAAAdBZECAAAQBVECAAADBRECAAD2BNIBAADpBJIBAADcBFIBAADPBBIBAADCBNMAAAC1BJMA"},{"n":"아주초등학교","t":"e","c":[96768,4560],"p":"r/4vA+oCcf9iAer90v2E/g==","b":[96433,4698,2],"d":[96731,4292,0.1554,0.9879,786,240,4],"g":[96253,4412,-0.9833,0.1821,64],"y":[96820,4559,17632,228,273,1],"f":["r/4vA+oCcf9iAer90v2E/vf9Sv8=","A/6O/6/+LwM="],"w":"D/5o/33+zQGM/twBE/8JAl7/+gFt/+sB3f8B/w==","q":"NAD//93/Af8=","o":["9P1t/yX+dwA=","9P1t/839n/7N/YX+6/2A/g=="],"i":"dyw3/pL/fTA0ACn/fUBnAB//fVCsAPX+fVBg/zb/fVgHAcgAfVi7/wkBfWTa/mr/fXQK/zr/fYQyATr/fZRKAYL/fYQi/1oAfbRiASoAfcSy/yL/fcQqAAr/fcQSAAr/fQSa/yL/ZhDO/jD/ZhBW/xv/ZhCD/xP/ZhA5APf+ZhCUAOj+ZhDCAOH+AADW/u0CAAAG/8ICAAA3/5cCAABo/2wCAACY/0ACAADJ/xUCAAD6/+oBAAAqAL8BAABbAJQBAACMAGkBAAC9AD4BAADtABMBAAAeAegAAABPAb0AAAB/AZIAAACwAWcAAADhATwAAAARAhEAAABCAub/AABzArv/AACjApD/AAC7AmT/AACQ/gECAACc/kECAACn/oECAACz/sEC"},{"n":"아주중학교","t":"m","c":[97170,5279],"p":"SP/MAn8Dyf5cAaf8Hv1nAFz9NwKA/eYCr/0hA/f9PQM=","b":[96675,5879,2],"d":[97406,5074,-0.728,0.6856,698,240,4],"g":[96809,6054,0.3181,0.9481,64],"y":[97096,5433,23263,298,303,1],"f":["SP/MAn8Dyf5cAaf8Hv1nAFz9NwKA/eYCr/0hA/f9PQN2/hID","t/78Akj/zAI="],"w":"kf72AuMAPP8=","q":"tv+aAOMAPP8=","o":["mv4QA0T/1wKL/5kC","mv4QAwv+QAPu/UIDsP0sA5z9FgM="],"i":"7D3BANv/7E3lAAEA7FFs/zn/7FFa/joA7FkSAfkA7FkBAPsB7IVmAHf/7KU2AEf/7IUOATcA7LUGABf/7MXW/+f+7MU+AWcA7MV+AHf/7AW+/+f+7B0eAYH/7B09AaL/7B1dAcT/7B18AeX/7B2cAQcA7B27ASgAAABR/6ICAACA/3UCAACGAYgAAAC1AVsAAABCAtX/AABxAqj/AACgAnv/AADPAk//AAD+AiL/AAAtA/X+AABcA8j+AAAuA5r+AAAAA2z+AADSAj7+AACkAhD+AAAyAez8AAACARf9AADRAEL9AACgAG39AABwAJj9AAA/AMP9AAAOAO79AADd/xn+AACt/0T+AAB8/2/+AABL/5r+AAAb/8X+AADq/vD+AAC5/hv/AACJ/kb/AABY/nH/AAAn/p3/AAD2/cj/AADG/fP/AACV/R4AAABk/UkAAAA5/XYAAABB/bYAAABb/XcBAABj/bgBAACC/XgCAACP/bgCAACo/fICAADa/RgDAAAX/hkDAADQ/tsC"},{"n":"일원초등학교","t":"e","c":[97336,22340],"p":"wQDs/Nb+CP76/aD+oPyl/6n/8wIsA+AA","b":[97751,22065,2],"d":[97148,22103,0.5628,0.8266,1127,131,4],"g":[96929,21911,-0.5687,-0.8226,64],"y":[97424,22459,-9730,298,363,0],"f":["wQDs/Nb+CP6F/kD+","TP5n/vr9oP6g/KX/qf/zAiwD4ADfAmMA","twF+/sEA7Pw="],"w":"c/5i/iD94f8+/R0Aa/1ZAJj9SgBL/x3/","q":"WAB3AEv/Hf8=","o":["ZP5M/oj96v4=","ZP5M/sb+B/5I/7v9"],"i":"iimk/lX+hjHR/1D/hkH8/zL/hllLAPQBhlm/AfcAhlHw/vf/hlFkAPr+hm0Q/7z/hn1w/4z/ho2A/mQAhp1A/6T/ho0wAPz+hr2w/qwAhs2w/hwAhs2g/1z/hs14AOT+hg3I/gQAhhGA///+hhGm/+X+hhHM/8v+hhHy/7H+hhEYAJf+hhE+AH3+hhFkAGT+hhGKAEr+hhGwADD+hhHWABb+hhH8APz9AACfABz9AABnADz9AAAvAF39AAD2/339AAC+/579AACG/779AABN/9/9AAAV///9AADd/iD+AADT/dv+AACg/QP/AABs/Sr/AAA4/VH/AAAE/Xj/AADQ/J//AADm/M3/AACV/Y0AAADB/b0AAADt/ewAAAAZ/hwBAABF/kwBAABx/nwBAACd/qwBAADJ/twBAAD1/gwCAAAh/zwCAABN/2sCAAB5/5sCAACl/8sCAADb/7oCAAATAJkCAABLAHgCAACDAFcCAAC6ADYCAADyABUCAAAqAfMBAABiAdIBAACaAbEBAADSAZABAAAKAm8BAABCAk4BAAB6Ai0BAACyAgwBAADqAusAAAD8AsAAAADaAokA"},{"n":"대진초등학교","t":"e","c":[98908,14425],"p":"CgEF/TH9if72/vwCzwJ4AQ==","b":[99381,14652,2],"d":[98687,14051,0.3783,0.9257,693,240,4],"g":[98256,14218,-0.9293,0.3693,64],"y":[98887,14539,-11828,298,303,0],"f":["CgEF/TH9if5o/RH/","gf1R//b+/ALPAngBCgEF/Q=="],"w":"hf0r/1X++v4n/5b+","q":"6/9yACf/lv4=","o":["bP01/8/9MAA=","bP01/yn9jv57/Wz+"],"i":"9yyb/Vb//TBI/1v//UAY/2///Viy/9YB/VgOAUgB/VDJ/pz//VAlAA7//Wy5/xX//XyJ/y3//YypAP3+/ZxhAOX+/Yxp/gUA/bzh/nX//cwBABX//czp/xX//cz5/nX//QxJAP3+/RCA/3b+/RCq/2X+/RDV/1T+/RAAAEL+AADgAC/9AACkAEb9AABoAF79AAArAHb9AADv/479AACy/6b9AAB2/779AAA5/9X9AAD9/u39AADA/gX+AACE/h3+AABH/jX+AAAL/k3+AADO/WT+AACS/Xz+AABV/ZT+AABn/c7+AACv/YP/AADH/b//AADf/fz/AAD3/TgAAAAP/nQAAAAn/rEAAAA//u0AAABX/ioBAABv/mYBAACH/qIBAACf/t8BAAC3/hsCAADP/lgCAADn/pQCAAD//tACAAAz/8oCAABw/7MCAACs/5sCAADp/4MCAAAlAGsCAABiAFMCAACeADsCAADbACQCAAAXAQwCAABUAfQBAACQAdwBAADNAcQBAAAJAqwBAABGApUB"},{"n":"중동중학교","t":"m","c":[98924,23113],"p":"uPxQ/oH/sQMrAwQCoAAy/I0ANvz3/hb9TP0N/kP9/v0=","b":[99053,22575,2],"d":[99185,23159,-0.8966,0.4428,515,240,4],"g":[98722,22332,-0.4826,-0.8759,64],"y":[98779,23226,-26830,298,430,0],"f":["uPxQ/oH/sQMrAwQCoAAy/I0ANvxU/+P8","GP8E/Uz9Df5D/f79uPxQ/g=="],"w":"P/8D/fkAMwA=","q":"b/9xAPkAMwA=","o":["Mv/r/Ef+cf0=","Mv/r/B4Aafw="],"i":"SCkd/yn9Kz2OAOP/K02lABIAK1Xk/QoAK1XR/ugBK10NAPn+K135ANgAK4nwAIIAK6l4AKr/K4kgAYoBK7kIAbIAK8l4AML/K8nwAJoAK8lgAJL/KwkgARIBKx1GAdkAAADl/HP+AAAD/a3+AAAh/ef+AAA//SH/AABd/Vr/AAB7/ZT/AACY/c7/AAC2/QcAAADU/UEAAADy/XsAAAAQ/rUAAAAu/u4AAABM/igBAABq/mIBAACI/psBAACm/tUBAADD/g8CAADh/kkCAAD//oICAAAd/7wCAAA7//YCAABZ/y8DAAB3/2kDAACd/4oDAADY/28DAAAUAFQDAABPADkDAACKAB4DAAAJA/ABAADvArQBAADVAnkBAAC6Aj0BAACgAgIBAACGAsYAAABsAooAAABSAk8AAAA4AhMAAAAeAtj/AAAEApz/AADqAWH/AADQASX/AAC2Aer+AACcAa7+AAAAAUn9AADmAA39AADMANL8"},{"n":"신천중학교","t":"m","c":[99276,-7034],"p":"wP3EAX4C/QFZA53+YP3+/df8m/55/agB","b":[99818,-6911,2],"d":[99374,-7321,-0.1071,0.9942,1182,240,4],"g":[98473,-7364,-0.979,0.2037,64],"y":[99257,-6951,-16782,298,408,1],"f":["wP3EAX4C/QFZA53+YP3+/d38lP4=","5PzY/nn9qAHA/cQB"],"w":"7vyz/lT9lwCB/fEAkP0AARf+DwFhAO7+","q":"7f9TAGEA7v4=","o":["1Py4/gr9v/8=","1Py4/s/8mf4g/Tj+YP32/X79+f0="],"i":"uj/T/w7/uk+f/wn/ulfR/moBulfIAKEBul8T/wb/ul8KATz/uoufAfb/uquXAB7/uou3AU7/ur/HAB7/ussnATb/ussHAAb/ust3/wb/ugtf/wb/AADj/a4BAAAk/rEBAABl/rQBAACm/rcBAADn/roBAAAo/70BAABp/8ABAACq/8MBAADr/8YBAAAsAMkBAABsAMwBAACtAM8BAADuANIBAAAvAdUBAABwAdgBAACxAdsBAADyAd4BAAAzAuEBAABtAtsBAAB9ApwBAACNAl0BAACdAh4BAACtAt8AAAC9AqAAAADNAmEAAADdAiIAAADtAuP/AAD9AqT/AAANA2X/AAAdAyb/AAAtA+f+AAAxA7H+AADxAqr+AABl/R3+AAA6/U7+AAAP/X/+AAB5/TABAACG/XABAACm/aAB"},{"n":"중산고등학교","t":"h","c":[101179,26780],"p":"Wv8I/oL95P64/LP/hfx/AJz84QDZ/Z4BYf78AVb+wQLR/lsDJgD5Ab8AkQH1AFwBZAFKAQsCHAFFA+UAzQJ//Q==","b":[101794,26549,2],"d":[101095,26629,0.1694,0.9856,995,240,5],"g":[101349,27196,0.5619,0.8272,64],"y":[101194,26997,-10864,198,468,0],"f":["Wv8I/oL95P64/LP/hfx/AJz84QDZ/Z4BYf78AVb+wQLR/lsDJgD5AY0AswE=","xQCLAfUAXAFkAUoBCwIcAUUD5QDNAn/9Wv8I/g=="],"w":"nwCRAa7/dv8=","q":"DwDZAK7/dv8=","o":["rwCnAccAlgHyAGwBCQFiAWIBVAGcAUQB","rwCnATMA/AHg/1AC"],"i":"hSF1AKkBPDGp/xYAPEF7/y4APFlv/xgCPFlxAQoBPFGt/qgAPFGvAJr/PI39/9f/PK1FAL//PL1dAKf/PM0tANf/PM0VANf/PM11AKf/PA2NAKf/bxDu/pz/bxAOAT7/bxA7ATb/AABG/yz+AAAL/0j+AADQ/mP+AACV/n7+AABa/pr+AAAf/rX+AADk/dH+AACq/ez+AADJ/NH/AAC5/BAAAACp/E8AAACh/I8AAACw/M4AAADl/PEAAAAd/RIBAACN/VUBAADF/XYBAAD7/ZkBAAAx/r4BAABn/uMBAAB3/hwCAAB0/l0CAABw/p4CAACF/tYCAACu/gkDAADX/jEDAAAE/wMDAAAy/9QCAABf/6UCAACM/3YCAAC5/0gCAADm/xkCAAATAOoBAABJAMUBAAAfAT0BAABfATMBAACeASEBAADcARABAAAbAgABAABbAvUAAACcAuoAAADcAt8AAAAcA9QAAAAjA58AAAAaA18AAAARAx4A"},{"n":"영희초등학교","t":"e","c":[101655,19666],"p":"8wGEAUMDuADbAdr8wfy5/nj+hgM=","b":[],"d":[101347,19375,0.3456,0.9384,544,240,4],"g":[102207,19073,0.9399,-0.3414,64],"y":[101727,19750,-12180,298,378,1],"f":["8wGEAUMDuAA5A58A","DgMpADQCz/0=","HAKO/dsB2/w=","wvy6/nj+hgPzAYQB"],"w":"FwK1/bQBSf0+/9/9QP3t/jH9/P5e/WX/mv10/9H+6f4=","q":"SABUANH+6f4=","o":["MQKs/ekB5vw=","MQKs/Y0Cqf4="],"i":"4yQkAuP95jDZ/yf/5kAKABX/5ljX/8YB5liOASQB5lAC/4T/5lC6AOL+5my5/nr/5nx5/0r/5oxx/sL/5pwB/2L/5oyJ/goA5ryJ/pL/5szp/nr/5syh/joA5syp/zL/5gwZ/3r/5hAa/9P+5hBF/8P+AAAAAmABAAA4Aj4BAABvAhwBAACnAvsAAADeAtkAAADeASr9AADBAfz8AACEARP9AABHASn9AAAKAUD9AADNAFb9AACQAG39AAAu/k3+AADx/WP+AAC0/Xn+AAB3/ZD+AAA6/ab+AAD9/L3+AADs/Of+AAAB/SX/AAAX/WL/AAAt/Z//AABD/dz/AABZ/RoAAABv/VcAAACE/ZQAAACa/dEAAACw/Q4BAADG/UwBAADc/YkBAADy/cYBAAAH/gMCAAAd/kECAAAz/n4CAABJ/rsCAABf/vgCAAB0/jYDAACT/loDAADM/joDAAAE/xkDAAA8//kCAAB1/9gCAACt/7gCAADl/5cCAAAeAHcCAABWAFYC"},{"n":"잠일초등학교","t":"e","c":[102016,-5570],"p":"xP54/Wb9GQE7AYgCmgLm/g==","b":[],"d":[101978,-5449,-0.9368,-0.3499,658,240,4],"g":[102339,-5980,0.3497,-0.9368,64],"y":[101712,-5518,27869,236,298,1],"f":["xP54/Wb9GQE7AYgCmgLm/mMBcv4=","IgFa/sT+eP0="],"w":"PAF3/sb+nP1s/oz+zv90AA==","q":"0P40AM7/dAA=","o":["RgFd/kkA//0=","RgFd/kMCu/4="],"i":"FydjAZf+GTuN/6kAGUt6/9oAGVv2/9z/GVt2/zcBGVM7/j7/GVtl/yoBGWdmACABGXfW/0D/GYcGAFj/GZem/yj/GYcW/5gBGbdG/xD/Gcd2/yj/GcfO/oABGcdG/7ABGQcGALj/FxsjAIL/Fxvz/wMAFxui/9sAAACH/QYBAAC9/SABAAD6/TcBAAA3/k4BAAB0/mQBAACx/nsBAADu/pIBAABoAc4BAAB/AZEBAACVAVQBAADaAZ4AAADxAWEAAAAIAiQAAABNAm7/AABkAjH/AAB7AvT+AAA+At3+AAABAsb+AADEAbD+AACHAZn+"},{"n":"밀알학교","t":"e","c":[102531,26500],"p":"4wFb/ikAM/6L/Zf+Av78Ac8CJwE=","b":[102251,26802,2],"d":[102787,26216,0.9636,-0.2675,251,240,4],"g":[102810,26871,0.1709,0.9853,64],"y":[103082,26596,1929,56,190,0],"f":["4wFb/ikAM/6L/Zf+Av78AT//xQE=","5/+oAfUAeQE=","OQFtAc8CJwHjAVv+"],"w":"FAFiAdgBNQHnASYBqwGg/w0B4f4=","q":"JwJgAKsBoP8NAeH+","o":["GQF8ASMCTwE=","GQF8AQ8AqwE="],"i":"cCDkAGYBfjQDAmcAfkT5ATQAflx+AscAflT+AeAAfmDzAYP/fnCbAgMBfoDzAVP/fpCrAVP/foDzATv/frDzASP/fsAjAmv/fsCDAqMAfsALAjMBfgAjAoP/AACzAW/+AABzAWn+AAAyAWP+AACwAFf+AABwAFH+AAAvAEv+AADv/1T+AACu/13+AABu/2f+AAAu/3D+AADu/nr+AACt/oP+AABt/o3+AAAt/pf+AADs/aD+AACs/ar+AACu/eX+AADR/ef/AADa/ScAAAAhAIYBAABhAHsBAAChAHABAAAhAi0BAABhAiIBAACgAuQAAAB3AmkAAABjAisAAAD9Afb+AADpAbn+AADUAXv+"},{"n":"잠일고등학교","t":"h","c":[102855,-5257],"p":"WP+v/fr9UQGoAFECBgKv/g==","b":[],"d":[102799,-5111,-0.3469,0.9379,642,240,5],"g":[103053,-5713,0.3499,-0.9368,64],"y":[102734,-4944,12165,138,340,0],"f":["WP+v/fr9UQGoAFECBgKv/ucARP4=","pgAs/lj/r/0="],"w":"wABJ/sAB4f7PAfD+/QD9AO4ADAHD/54A","q":"h/85AcP/ngA=","o":["ygAv/s3/0P0=","ygAv/sYBjf4="],"i":"FyeNAEj+GT8RAOwAGU9CAP4AGV/1/mUAGV9zAAgBGVeb/moBGYMKAL//GaPy/7//GbNSANf/GcP6AD8BGcOK/gcAGcO6/o//GQNK/38AAABc/+r9AADjAcb+AACzAar+AABGACH+AAAJAAv+AADM//T9AACP/939"},{"n":"서울로봇고등학교","t":"h","c":[104296,32130],"p":"dwEM/ab9sv1S/s8CfgJPAg==","b":[104130,31688,2],"d":[104590,32370,-0.9829,0.1841,616,240,5],"g":[104336,31431,-0.167,-0.986,64],"y":[104301,32453,1854,250,296,0],"f":["dwEM/UoAP/0=","BgBL/ab9sv1S/s8CfgJPAncBDP0="],"w":"KwBX/V0A5P17AJj+jP7E/6r+LQC5/jwAGQHzAA==","q":"BQBDARkB8wA=","o":["JwA8/Rz/af0=","JwA8/TEBDv0="],"i":"bSj//2/9eTzyAEQBeUz7AHcBeVwnAccBeVzjAF8AeVQn/ycCeVTj/r8AeYB2APT/eaAeAUwCebCmAGQCecAeAXQBecAeAVwBecA2AewBeQDuAIQAAABHAS39AAAHATj9AADHAEL9AACHAE39AADG/279AACG/3n9AABG/4T9AAAG/479AADG/pn9AACG/qT9AABG/q/9AAAG/rr9AADG/cX9AADI/QH+AADR/UH+AADZ/YL+AADi/cL+AADq/QP/AADz/UP/AAD7/YP/AAAE/sT/AAAM/gQAAAAV/kUAAAAd/oUAAAAm/sYAAAAu/gYBAAA3/kcBAAA//ocBAABI/scBAABQ/ggCAABZ/kgCAABh/okCAAB8/rICAAC8/qoCAAD9/qMCAAB+/5MCAAC+/4wCAAD//4QCAAA/AHwCAAABAWUCAABCAV0CAACCAVUCAADDAU4CAAADAkYCAABEAj4CAABbAhkC"},{"n":"잠전초등학교","t":"e","c":[104329,3197],"p":"5vz6AMIBvwIKAzH//AL9/toANv7hACT+2gA2/kT+P/0=","b":[104677,3648,1,104612,3295,2],"d":[104108,2838,-0.332,0.9433,486,220,4],"g":[104044,2551,0.3502,-0.9367,64],"y":[104095,3268,-19203,298,430,0],"f":["5vz6AMIBvwIKAzH//AL9/toANv7hACT+2gA2/gP/hv0=","w/5u/UT+P/3m/PoA"],"w":"3f6L/VT+2/02/kT+Rf5T/h7/pf4=","q":"Fv9HAB7/pf4=","o":["5v5y/Vr+Pf1E/j/9Lf5h/Rn+mf0=","5v5y/eP/0P0="],"i":"FyeZ/oT9HD+E/xr/HE+0/yz/HFey/QwBHFen/8MBHF+F/sr+HF96AIH/HG82/o/+HHuu/r/+HIvW/af+HJtW/wf/HIt2/a//HLsG/nf+HMv2/u/+HMvG/tf+HMve/tf+HAv+/0//Ix9V/73+Ix+r/9z+Ix/X/+v+AAAh/fYAAABe/QwBAACb/SIBAADY/TkBAAAV/k8BAABS/mUBAACP/nsBAADN/pEBAAAK/6gBAABH/74BAACE/9QBAADB/+oBAAD+/wECAAA7ABcCAAB4AC0CAACqAZwCAABgAsAAAAB2AoMAAACMAkYAAACiAgkAAAC4Asz/AADOAo//AADkAlH/AADpAhT/AACvAvv+AAByAuT+AAA1As7+AADGAEj+AACJADL+AABMABv+AABl/mX9AABD/of9AAAt/sT9AAAW/gH+AAAA/j7+AADp/Xv+AAAK/d4A"},{"n":"대모초등학교","t":"e","c":[105962,31739],"p":"PAL5/pMC/P2BAoz83gEf/WcBov3rANv9K/4h/lP+TANF/2wD/v/pAsEBif8=","b":[105813,32053,2],"d":[105791,31428,0.0706,0.9975,206,240,4],"g":[105528,31256,-0.099,-0.9951,64],"y":[105889,31711,16603,190,348,0],"f":["PAL5/pMC/P2BAoz83gEf/WcBov3rANv9cf4a/g==","LP4g/lP+TANF/2wD/v/pAsEBif88Avn+"],"w":"UP4v/or+K//z/hz/Vv/W/g==","q":"t//k/1b/1v4=","o":["Tv4U/i/+F/4q/jD+MP4C/w==","Tv4U/ln/+f0="],"i":"OjCk/xD/OkDY/wv/OlB8AAn/OligAJgAOljy/r8AOlB3AB3/OmQrAUT/OnRb/iz/OoRb/nwAOpQ7APz+OoSbAOT+OrSzAOT+OsTz//z+OsQLAPz+OsTLAPz+OgTjAPz+LhCT/9b+AABbAlb+AABwAhj+AAB5Atn9AAB2Apj9AABzAlf9AABwAhb9AABsAtX8AABLAt38AAAbAgj9AAC/AWX9AACTAZX9AABjAb79AABo/xn+AAAn/yD+AADn/ib+AACm/iz+AABH/pf+AABJ/tj+AABS/hwAAABY/t8AAABa/iABAABc/mEBAABe/qIBAABg/uMBAABi/iQCAABk/mUCAABm/qYCAABo/ucCAABq/igDAACd/j0DAADd/kYDAAAd/04DAABY/0EDAACN/xsDAADD//YCAADy/8wCAAARAJICAAAvAFgCAABNAB8CAABrAOUBAACJAKsBAACnAHIBAADFADgBAADjAP8AAAABAcUAAAA9AVIA"},{"n":"왕북초등학교","t":"e","c":[106200,26074],"p":"DP9nARP/RgFMAcQBjAIYArACSv9g/xn+kP4d/m79Qv55/UQBCP9FAQ==","b":[106676,26337,2],"d":[106088,25970,0.9999,-0.0142,560,240,4],"g":[106008,26410,-0.2164,0.9763,64],"y":[106491,25996,-16644,130,348,1],"f":["DP9nARP/RgEf/0kB","Yv9YAUwBxAGMAhgCsAJK/2D/Gf6Q/h3+bv1C/nn9RAEI/0UBDP9nAQ=="],"w":"RP8/AZ7/sgCd/5j/","q":"IwGy/53/mP8=","o":["Pv9ZAUYAlAE=","Pv9ZASH/UwEO/10BCv9nAQL/TwFs/k4B"],"i":"ci93/zkBw1c/ACoAw1fsAVIAw19ZABL/w18HAjr/w2v2/0EAw3ve//H+w4uu/zn/w5uGAAn/w4sOAPH+w7smAPH+w8vG/zn/w8vG/ykAw8s+AAn/wwvG/yH/AACs/1ABAADs/14BAAArAGwBAABrAHoBAACqAIgBAADqAJYBAAApAaQBAABoAbMBAACnAcMBAADmAdQBAAAlAuQBAABkAvUBAAB4AssBAAB8AooBAAB/AkkBAACCAggBAACFAscAAACJAoYAAACMAkUAAACPAgQAAACSAsP/AACWAoP/AABDAjz/AAAGAib/AADIARD/AACLAfr+AABOAeT+AAARAc7+AADUALj+AACXAKL+AABZAIz+AAAcAHb+AADf/2D+AACi/0r+AABl/zT+AAAk/zP+AADj/jT+AACi/jX+AABi/jv+AAAh/kP+AADh/Uz+AACg/VT+AACH/X7+AACI/b/+AACJ/QD/AACK/UH/"},{"n":"대왕중학교","t":"m","c":[107022,29452],"p":"vf0d/iz+oACM/oMCEAL+ASYCgQHbAXf/eAF2/Q==","b":[107436,29671,2],"d":[106959,29219,0.1926,0.9813,638,240,4],"g":[106501,29304,-0.9855,0.1697,64],"y":[106931,29643,-29477,298,340,1],"f":["vf0d/vH9Sv8=","/P2O/yz+oACM/oMCEAL+AR4CqgE=","HgJNAdsBd/94AXb9vf0d/g=="],"w":"CP5p/4X/Pv/D/yP/","q":"pf+/AMP/I/8=","o":["7v1u/xv+eAA=","7v1u/7/9ZP4="],"i":"bywU/pj/fjBn/4L/fkCa/3j/flRO/isAflSg/skBflyrALT/flz8AFMBfogtAD7/fqh1ACb/fogl/27/frgtACb/fsj9/z7/fsjF/ob/fsilAG7/fgilAIb/fhAOABn/fhA7ABD/fhDDAPb+AADe/U7+AADp/Y7+AAD0/c/+AAD//Q//AAAg/s//AAAr/g8AAAA2/k8AAABB/o8AAABN/s8AAABa/g4BAABn/k4BAAB0/o4BAACB/s4BAACN/g0CAACa/k0CAADF/mICAAAF/1kCAABF/08CAACG/0YCAADG/zwCAAAGADMCAABGACkCAACHACACAADHABYCAAAHAQ0CAABIAQMCAACIAfoBAADIAfABAAD9AdsBAABnAZr9AAAtAZv9AADtAKf9AACtALL9AABtAL39AAAtAMj9AADt/9T9AACt/9/9AABt/+r9AAAt//X9AADt/gD+AACt/gz+AABt/hf+AAAt/iL+AADt/S3+"},{"n":"대청초등학교","t":"e","c":[107543,18699],"p":"8f6UAoYCNgEQAWP9dP3b/g==","b":[107526,19156,2],"d":[107311,18466,0.3669,0.9303,354,222,4],"g":[106955,18566,-0.9283,0.3718,64],"y":[107552,18727,-11955,258,460,0],"f":["8f6UAoYCNgEQAWP9dP3b/qf9W/8=","wf2b//H+lAI="],"w":"xf11/y7+hf8c/yP/","q":"CQAcABz/I/8=","o":["rP1//xD+egA=","rP1//3T99P5y/dz+xf26/g=="],"i":"+Czp/aL/9TAjAOT+9UBTANH+9Vhi/34B9Vh1AawA9VCd/ov/9VCxALr+9WxDAbn+9Xxs/yv/9YwE/gMA9ZyMALP+9YBM/qP/9bAE/rv/9cz0/lv/9czE/nP/9cz8//v+9Qys/nP/AAAb/2oCAAABAbEBAAA9AZoBAAB6AYIBAAC3AWsBAAD0AVQBAAAwAj0BAABlAiIBAABOAuUAAAA3AqkAAAAgAmwAAACUAQD/AAB9AcP+AABmAYb+AABOAUr+AAA3AQ3+AAAgAdD9AAAJAZT9AADXAJT9AACbAKz9AABfAMX9AAAiAN39AADm//b9AAC5/nD+AAB9/on+AABB/qH+AAAF/rr+AADI/dP+AACW/e/+AACu/Sv/AAAn/lkAAAA//pUAAAC4/sMBAADQ/gACAADo/jwC"},{"n":"잠신중학교","t":"m","c":[107575,-6787],"p":"dwOz/z4ClP6BAD39aP6A/Wn8JQC3AGoD","b":[107999,-6520,2],"d":[107807,-7012,-0.5832,0.8124,727,240,4],"g":[107280,-6276,-0.6043,0.7967,64],"y":[107421,-6673,9443,298,400,1],"f":["dwOz/z4ClP6BAD39aP6A/Wn8JQC+/uoB","9P4UArcAagN3A7P/"],"w":"5P7xAeAAKv8=","q":"Zv9yAOAAKv8=","o":["1P4GAqr/qgI=","1P4GAvz9YwE="],"i":"WS4U/wACaD4hAG//aE73/1H/aF7jAAoAaF5R/+f+aFZ6//0BaFbo/doAaILRAN3/aKKhAMX/aIJJAZ0AaLIZAQ0AaMK5AN3/aMIxAT0AaMLJ/zX/aALpAPX/ah5nAZD/ah6MAav/AABBA6H/AAARA3b/AADhAkr/AACxAh7/AACBAvL+AABRAsb+AAAgApz+AADtAXT+AAC5AUz+AACGAST+AABSAf39AAAfAdX9AADsAK39AAC4AIX9AACFAF79AABHAFz9AAAGAGT9AADG/2z9AACF/3X9AABF/339AAAE/4X9AABX/r/9AAAv/vP9AAAI/if+AADh/Vv+AAC6/Y/+AACT/cP+AACo/Pr/AACX/CsAAADL/FIAAAD//HkAAAAz/aAAAABm/cgAAACa/e8AAADO/RYBAAAC/j4BAAA2/mUBAABp/owBAACd/rMBAAA4/ykCAABs/1ECAACg/3gCAADU/58CAAAIAMYCAAA7AO4CAABvABUD"},{"n":"잠신초등학교","t":"e","c":[107887,-4763],"p":"WANwAMv+6/yf/Kb/WwEMAw==","b":[107785,-5171,2],"d":[108009,-4730,0.7957,0.6057,692,240,4],"g":[107604,-5532,0.612,-0.7908,64],"y":[108245,-4498,-6465,280,298,1],"f":["WANwAAD/FP0=","xf7y/J/8pv9bAQwDWANwAA=="],"w":"2v4N/WYAPP5WAQ7/hAApAA==","q":"ZgEJAYQAKQA=","o":["6v74/NL+5fw9/pz9","6v74/Ln/m/0="],"i":"Uybs/kT9WzJ6AI8AW0JbALgAW1IPAO4AW1rTATsCW1L6ANj/W26XAYv/W37fAdP/W45PAXP/W57P/2sBW44PAgMAW74XAJsBW85fAHsAW85HAJMAW84XANsAWw6vAbv/AAAeA2IAAADrAjoAAAC3AhMAAACEAuv/AABRAsP/AAAdApv/AADqAXP/AAC2AUz/AACDAST/AACR/lr9AABo/o39AABA/sD9AAAY/vP9AADv/Sb+AADH/Vn+AACe/Yv+AAB2/b7+AABN/fH+AAAl/ST/AAD9/Ff/AADU/Ir/AADe/Lb/AAAT/dz/AABI/QIAAAB8/SgAAACx/U4AAADm/XMAAAAb/pkAAABQ/r8AAACE/uUAAAC5/gsBAADu/jEBAAAj/1cBAABX/30BAACM/6MBAADB/8kBAAD2/+8BAAArABUCAABfADoCAACUAGACAADJAIYCAAD+AKwCAAAzAdICAABjAdoCAAAUA6EA"},{"n":"버들초등학교","t":"e","c":[108682,-614],"p":"TP9oAikCvP6VAJv93f1hAQ==","b":[],"d":[108936,-889,0.7938,0.6082,297,240,4],"g":[109099,-1035,0.5811,-0.8139,64],"y":[108551,-345,-6535,138,280,0],"f":["TP9oAikCvP69AW/+","hQFH/pUAm/3l/vL/","Gf4OAd39YQFM/2gC"],"w":"lgFp/gkB9f4=","q":"","o":["pgFT/ssAtv0=","pgFT/iECqv4nAr7+8AEF/w=="],"i":"bCbKAZP+Vj4dAD0AVk5GAFwAVlqJ//EBVlpdAN0AVlKe/j0BVlJy/ykAVm4l/lsBVn4lAXv/Vo7t//P/Vp71AEv/Vo5NADsAVr49AWP/Vs6VAGsAVs6l/9v/Vs6VAJsAVg5d/zsAVhLeADT/AADR/5YBAAD5/2IBAAAhAC8BAABJAPwAAABxAMkAAABhAZX/AACJAWL/AACxAS//AADZAfv+AAABAsj+AABI/pAB"},{"n":"잠신고등학교","t":"h","c":[108690,-5877],"p":"KgPPANwCmP7j/3/8F/xnARP+6wJQ/0ABagHZAg==","b":[107950,-5504,2],"d":[108402,-6251,0.7978,0.6029,747,240,5],"g":[107880,-5764,-0.7907,-0.6122,64],"y":[108852,-5846,-25124,258,468,0],"f":["KgPPABIDIgA=","6ALu/twCmP7j/3/8vv+v/A==","n/1t/+v8VQA=","wfyMABf8ZwET/usCUP9AAWoB2QIqA88A"],"w":"5Px8AP79wP/r/pL+","q":"ogAfAOv+kv4=","o":["zvxrADL8PQE=","zvxrAHL9n/8="],"i":"mjGB/5P+mkGr/3X+mlUe/9P/mlV0AKgBml3QAJf+ml0lAmwAmonP/h//mqnn/u/+mrnv/0f+mskX/+/+mslH/7/+msm3/k//mgnP/mf/WhIy/zv+WhJO/xb+WhJp//L9WhKF/839WhKh/6j9AAANA6oAAAAEA2kAAADGAqb+AACRAoH+AABcAlv+AAAnAjb+AADyARD+AAC9Aev9AACIAcX9AABTAaD9AAAeAXr9AADpAFX9AACzAC/9AAB+AAr9AABJAOT8AAAUAL/8AADh/6n8AACM/az/AABl/d//AAA9/RMAAACG/WECAAC6/YkCAADt/bACAAAc/rYCAABD/oICAABq/k4CAACQ/hoCAAC3/uYBAADe/rEBAAAF/30BAAAr/0kBAABd/y0BAACR/1QBAADF/3sBAAD4/6IBAAAsAMoBAABgAPEBAACUABgCAADIAD8CAAD7AGcCAAAvAY4CAABjAbUCAACOAYoCAAC4AVkCAADjASgCAAANAvYB"},{"n":"영동일고등학교","t":"h","c":[109297,-156],"p":"FAM8/8f/9fzp/KIAOgAbAw==","b":[],"d":[109148,-14,-0.5811,0.8138,813,240,5],"g":[109821,-534,0.5677,-0.8233,64],"y":[109052,170,-21909,160,468,1],"f":["FAM8/ykCmv4=","8AFz/sf/9fzp/KIAOgAbAxQDPP8="],"w":"AgKV/kUCJ/9zAa0AvwB/AbAAfwFj/5kA","q":"C/9GAWP/mQA=","o":["EQJ//jQB5f0=","EQJ//vACGP8="],"i":"dibRAYj+bD6X//oAbE7B/xkBbFa8/SgBbFaU/3kCbF6C/hIAbFbP/R0BbIqp/fX/bKrZ/a3/bLph/VUAbMrJ/j0AbMoh/sX/bMrBAKUBbAop/4UAbB4x/3oAAADZAjD/AACkAgz/AABuAuf+AAA5AsL+AACYAVP+AABjAS7+AAAtAQn+AAD3AOT9AADCAL/9AACMAJv9AABXAHb9AAAhAFH9AADs/yz9AAC8/yv9AACU/179AABs/5H9AABE/8X9AAAc//j9AAD0/iv+AADM/l7+AACk/pL+AAB8/sX+AABU/vj+AAAs/iv/AAAE/l//AAC0/cX/AACM/fj/AABk/SsAAAA8/V8AAAAU/ZIAAADV/vMBAAAJ/xkCAAA9/0ACAABx/2cCAACl/44CAADZ/7UCAAANANwCAAA+AOwCAABlALgCAACLAIQCAACyAE8CAADYABsCAAD/AOcBAAAmAbIBAABMAX4BAABzAUoB"},{"n":"세곡중학교","t":"m","c":[111236,41903],"p":"bwPhAI//sf33/FcARP2aAKz94AAZ/kcB9gJHAQ==","b":[110773,42022,2],"d":[111530,41977,0.455,0.8905,707,240,4],"g":[110622,42115,-0.5684,0.8227,64],"y":[111727,42050,23007,86,146,0],"f":["bwPhAI//sf33/FcARP2aAH79wQA=","tv3pABn+RwFN/kcB","bP5HAfYCRwFvA+EA"],"w":"pP3FAFn9PABZ/S0A/v2X/w3+l/9I//AAZv8sAXX/OwEsAVUA","q":"6wGTACwBVQA=","o":["lf3bAAP+PwEb/k4BOf5OAQ==","lf3bADP9mAD4/F0AIv0yAA=="],"i":"3DGjAUMA3EHKASAA3FHvAQ8A3FluAp4A3IVHAckA3KV3AREB3IUXAbEA3LVnAskA3MUHAvH/3MVHAeEA3MV/AlEA3AXvAREBAAAzA84AAAAAA6UAAADOAnwAAACcAlIAAABqAikAAAAFAtf/AABvAVv/AAA9ATH/AAAKAQj/AADYAN/+AACmALX+AAB0AIz+AABCAGP+AAAQADr+AACr/+f9AAB7/+f9AABO/xX+AAAg/0T+AADz/nL+AADF/qH+AACY/s/+AABr/v7+AAA9/iz/AAAQ/lv/AAAt/UMAAAA4/XAAAADT/eQAAAC5/i8BAAD6/i8BAAA7/y8BAAD+/y8BAAA/AC8BAACAAC8BAADBAC8BAAACAS8BAABDAS8BAAAGAi8BAABHAi8BAACIAi8BAADJAi8BAAAEAxwBAAA1A/IA"},{"n":"삼전초등학교","t":"e","c":[111741,9104],"p":"GAPt/lr+Mf3k/BgBsQHKAg==","b":[111207,9055,2],"d":[111652,8855,-0.3373,0.9414,584,218,4],"g":[111266,9498,-0.3333,0.9428,64],"y":[111724,9299,-19299,298,408,0],"f":["GAPt/p8Cwf4=","OAKb/lr+Mf3k/BgBBf5+AQ==","Rv6VAbEBygIYA+3+"],"w":"K/55AaP/FP8=","q":"7//DAKP/FP8=","o":["Iv6SASH/7AE=","Iv6SAST9OAE="],"i":"Ii/4/WIBFj9fAJf/Fk+QAKr/FleW/ooBFldvADwCFl9IAfv/Flel/noBFmus/in/Fns8/yn/Fovk/1n/Fpv8/3H/Fosk/xH/FruU/qH/FsvM/1n/FsssAIn/Fsv0/hH/Fgus/nH/AADdAvH+AADpAZf+AACsAYH+AABvAWv+AAAyAVX+AAD1AD7+AAC3ACj+AAB6ABL+AAA9APv9AAAAAOX9AADD/8/9AACG/7n9AABJ/6L9AAAM/4z9AADP/nb9AACS/l/9AABh/mP9AABK/qD9AAAz/t39AAAc/hn+AAAF/lb+AADv/ZP+AADY/dD+AAAi/bcAAAAL/fQAAAAr/RcBAABo/S0BAACl/UMBAADi/VgBAABd/oQBAADY/q8BAAAV/8UBAABS/9oBAACP//ABAADN/wYCAAAKABsCAABHADECAACFAEcCAADCAFwCAAD/AHICAABxAnIAAACHAjUAAACeAvf/AAC0Arr/AADKAn3/AADgAkD/"},{"n":"송전초등학교","t":"e","c":[113674,1411],"p":"Y/0VAeH/3QKjAuD+EgAr/Q==","b":[113846,1259,2],"d":[113625,1657,-0.8286,-0.5598,380,240,4],"g":[113722,705,0.5539,-0.8326,64],"y":[113388,1559,25475,213,303,0],"f":["Y/0VAeH/3QKjAuD+TABR/Q==","EwAr/WP9FQE="],"w":"JgBN/Vn/9P5Z/xEAxP/vAA==","q":"4v6UAMT/7wA=","o":["NQA3/RcAJP0FADX9j//j/Q==","NQA3/RAByv0="],"i":"fTpq/ycBfUpN/1IBfVKT/nz/fVLA/bMAfVoEAHUAfVoy/60BfWZz/5MBfXZLAPv/fYbr/8v/fZYT//MBfYaj/5v/fbYbAMv/fcYr/8MBfcb7/gsCfcYr/9sBfQbr/7P/fRqb/yMBAAAP/ykCAABE/08CAAB5/3UCAACt/5sCAADg/7UCAAAFAH8CAAAqAEoCAABPABQCAAB0AN8BAACZAKkBAAC+AHQBAADjAD4BAAAIAQkBAAAtAdMAAABSAZ4AAAB3AWgAAACcATMAAADBAf3/AADmAcj/AAALApP/AAAwAl3/AABUAij/AAB5AvL+AAATAfL9AADdAM79AACnAKr9AABwAIb9AADB/8v9AACd/wH+AAB4/zb+AABT/2z+AAAu/6L+AAAK/9f+AADl/g3/"},{"n":"신천초등학교","t":"e","c":[114120,-4329],"p":"Yv6BAtkChAF3AWT9N/2S/g==","b":[114607,-4386,2],"d":[113875,-4702,0.2571,0.9664,980,99,4],"g":[113455,-4535,-0.9586,0.2847,64],"y":[113937,-4223,18310,298,333,0],"f":["Yv6BAtkChAF3AWT9N/2S/l39Ef8=","cP1T/2L+gQI="],"w":"eP0t/w//l/4=","q":"Sf9qAA//l/4=","o":["Xv00/6r9NwA=","Xv00/zP9pP47/ZD+kv14/g=="],"i":"vCyW/Vb/qjDG/kH/qkD5/jT/qlDB/wv/qlAy/nX/qlhgAF4BqljR/sgBqmR3//z+qnRH/xT/qoRPAPz+qpRX/lz/qoRnAFz/qrSH/kT/qsTX//z+qsSn//z+qsQ3AOT+qgTv//z+qRBl/4X+qRCcADL+AACQ/l4CAADQ/lACAAAP/0ICAABP/zQCAACO/yYCAADO/xgCAAANAAoCAABMAPwBAACMAO4BAADLAOABAAALAdIBAABKAcQBAACKAbYBAADJAagBAAAJApoBAABIAowBAACIAn4BAAC1AmUBAACgAigBAACMAuoAAACj/aj/AAC1/eb/AADI/SQAAADa/WMAAADt/aEAAAD//d8AAAAS/h0BAAAk/lwBAAA3/poBAABc/hcCAABu/lUC"},{"n":"배명고등학교","t":"h","c":[114552,12504],"p":"FP2YAjz/jAOJAXQEPQIUBLsCefwjAVv8JQFF/CMBW/yq/RL8","b":[114072,12552,1,114466,11805,2],"d":[114517,12169,-0.0743,0.9972,933,171,4],"g":[115003,11583,0.0735,-0.9973,64],"y":[114589,12701,-744,298,303,0],"f":["FP2YAjz/jAOJAXQEPQIUBLsCefzmAWr8","oQFl/I8BY/w=","TwFf/CMBW/wlAUX8IwFb/Kr9EvyR/Sb9","jf1Y/Yv9bv0=","hP23/RT9mAI="],"w":"wgF5/HAByv5hAdn+3P++/g==","q":"JQDFANz/vv4=","o":["xAFe/C4BU/wlAT78HwFR/OMATfw=","xAFe/LMCb/y7AoX8"],"i":"0CfyAYH8zz89AIH/z09xAIX/z1tKAZcBz1tmASEAz1Pk/moBz1MA//P/z488/3L/z6+E/3L/z7+8AIr/z88M/3L/z8+0/3L/z89kAaL/zw/M/3L/zx9S/qX+zx+A/qn+AACF/bACAADA/coCAAD8/eQCAAA3/v4CAABy/hkDAACu/jMDAADp/k0DAAAl/2cDAABh/4EDAACd/5kDAADa/7ADAAAWAMgDAABTAOADAACPAPgDAADLABAEAAAIASgEAABEAUAEAACBAVcEAAC7AT8EAAD0ASAEAABVAjMBAABhAnEAAABmAjAAAABqAu//AABuAq7/AAByAm3/AAB2Ai3/AAB7Auz+AAB/Aqv+AACDAmr+AACcAuX8AAChAqT8AAB1Aoz8AAA1Aoj8AAAo/jX8AADn/TD8AAC9/Ub8AAC4/Yb8AACy/cf8AACs/Qj9AACm/Un9AACV/Qv+AACP/Uz+AACJ/Yz+AACD/c3+AAB+/Q7/"},{"n":"대진디자인고등학교","t":"h","c":[114884,21261],"p":"WQGdAn4CE/89/z/9MP2lAED+QQFmAFwC","b":[],"d":[114824,21311,0.4943,-0.8693,809,240,5],"g":[115322,20912,0.4903,-0.8716,64],"y":[115011,21071,-20983,258,400,1],"f":["WQGdAn4CE//UAbT+","mAGS/j3/P/0w/aUAQP5BAWYAXAJZAZ0C"],"w":"rQGz/sr/JwA=","q":"fwBC/8r/JwA=","o":["uwGc/tAAF/4=","uwGc/nECAv9+Ahb/dQIy/w=="],"i":"sibVAc7+qDY6AC8AqEZnAEkAqFYh/6z/qFbOAKYAqF4vAN39qFYy/5//qIqY/k//qKqwAW8AqLoQ/3f+qMpw/9//qMpA/8f/qMqQAIcAqAoYAD8ArxYVAd4ArxbtAMcArxZOAGwArxYmAFYArxb+/z8ArxaG//v/rxYO/7f/rxbm/qD/rxa+/on/AABTAWMCAABnASUCAAB7AegBAACPAaoBAACjAWwBAAC3AS4BAADLAfAAAADeAbIAAADyAXQAAAAGAjcAAAAaAvn/AAAuArv/AABCAn3/AABGAhD/AAANAvD+AACe/5H9AABl/3H9AAA3/3j9AAAV/7D9AAD0/uj9AADS/h/+AACw/lf+AACP/o/+AADF/dz/AACk/RQAAACC/UwAAABg/YMAAABx/a4AAACp/c8AAADh/e8AAAAa/hABAABS/jABAACM/k0BAADG/msBAAAA/4kBAAA5/6cBAABz/8QBAACt/+IBAADn/wACAAAhAB0CAABaADsCAACYAFACAADWAGECAAAVAXIC"},{"n":"잠실중학교","t":"m","c":[117711,-8467],"p":"FP2c/r3/NgPsAmMBQwDJ/A==","b":[117981,-8439,2],"d":[117490,-8523,0.4883,0.8727,786,240,4],"g":[117678,-7664,0.497,0.8677,64],"y":[117658,-8135,5102,228,298,0],"f":["FP2c/r3/NgPB/zQD","/f8SA+wCYwFDAMn8FP2c/g=="],"w":"1v8TAyn/0/8=","q":"y/9MASn/0/8=","o":["4/8qA80ApQI=","4/8qA8n/OgO2/y0DTf93Ag=="],"i":"UyH+//gCTTHz/lYATUHG/nAATV31AHkBTV1BADcATVWi/h8BTV3hAH4BTYGE/xEATaHM/+H/TYF8/qEATbGE/+H/TcGs/okATcH8/8n/TcGE//n/TQEUAOH/TRE7/l4ATRFj/kcATRGM/jEATRG0/hoATRHc/gQATRF8/6r/TRGl/5P/TRHN/33/TREdAFD/TRFFADr/TRFtACP/AABE/b/+AABk/ff+AACF/TD/AACl/Wj/AADG/aD/AADm/dj/AAAH/hEAAAAn/kkAAABI/oEAAABFAMwCAAB+AKwCAAC2AIwCAADvAGsCAAAnAUsCAABfASsCAACYAQoCAADQAeoBAAAJAsoBAABBAqkBAAB5AokBAACyAmkBAAC5AjsBAACYAgMBAAB4AssAAABXApIAAAA3AloAAAAWAiIAAAD2Aer/AADVAbH/AAC1AXn/AACUAUH/AAB0AQj/AABTAdD+AAAzAZj+AAASAWD+AADyACf+AADRAO/9AACxALf9AACQAH79AABwAEb9AABPAA79AAAmAPX8AADu/xb9AAC1/zb9AAB9/1b9AABF/3f9"},{"n":"자곡초등학교","t":"e","c":[117749,41675],"p":"sP4WAvz+KwI5AisCpAHd/UQBov2f/Tv+Hv4sAQ==","b":[],"d":[117738,41770,0.9884,-0.1519,324,240,4],"g":[118231,41583,0.991,-0.134,64],"y":[118079,41869,1527,160,318,0],"f":["sP4WAvz+KwI5AisC5gHG/w==","3QGC/6QB3f1EAaL9n/07/h7+LAGw/hYC"],"w":"0AGn/wIAXQA=","q":"SgHCAAIAXQA=","o":["6gGj/8cBl/4=","6gGj/w8CrgA="],"i":"ZDS9ANgAZES1AKQAZFzVAeX/ZFTAAJ8BZFz8AWgBZGBXAMr/ZHCHALoAZIDnAIL/ZJBvAPr/ZIBXAJr/ZLCPAQoCZMCHAFoAZMBvAKIAZMCPAWr/ZAC3AHoBYxQUALYAAADd/gkCAAAc/xMCAABd/xMCAACe/xMCAADf/xMCAAAgABMCAABhABMCAACiABMCAAAkARMCAABlARMCAADnARMCAAAcAggCAAC8AUT/AACzAQP/AACrAcP+AACiAYL+AACZAUL+AACRAQL+AABpAdX9AAAwAb39AADwAMj9AACwANL9AABvAN39AAAvAOj9AADv//L9AACv//39AABv/wf+AAAv/xL+AADv/hz+AACu/if+AABu/jH+AAAu/jz+AADu/Ub+AAC9/Vz+AADI/Zz+AADT/dz+AADe/Rz/AADo/Vz/AADz/Zz/AAD+/dz/AAAJ/hwAAAAU/lwAAAAf/pwAAAAp/t0AAAA0/h0BAABU/lUB"},{"n":"잠동초등학교","t":"e","c":[118409,-9103],"p":"CgLsADMAyP32/RP/zf84Ag==","b":[118683,-8879,2],"d":[118282,-9004,0.8701,-0.4928,618,240,4],"g":[118345,-8557,-0.8631,0.505,64],"y":[118483,-9162,-26270,206,220,0],"f":["CgLsADMAyP32/RP/r/8EAg==","4f8tAgoC7AA="],"w":"0P8YAigAcAGM/10A","q":"SgDF/4z/XQA=","o":["uP8mAtX/PwKkAMYB","uP8mArX/EAI8/0EB"],"i":"WS27/+0BTzWW/wQAT0V8/9f/T1VL/7j/T13CAOT+T2lmAKABT3keAPgAT4muAJgAT5l+AIj+T4l2/zD/T7m+/wD/T8l+ALAAT8ku/5D/T8k2AOAATwl2/yAAUBVQ/+j/UBU5/8D/UBUi/5j/UBUM/3D/AAB3ASEAAABwAGD+AABQACj+AAAvAPD9AAD6/wT+AADC/yX+AACJ/0X+AABR/2b+AAAZ/4f+AADh/qf+AACp/sj+AABw/un+AAA4/gn/AAAl/jT/AABG/mz/AABn/qT/AACI/tz/AACo/hQAAADJ/kwAAADq/oQAAAAL/7wAAAAs//QAAABM/ywBAABt/2UBAACO/50BAACv/9UBAAA8ANwBAACsAJsBAADlAHoBAAAdAVoBAABVATkBAACNARkB"},{"n":"수서초등학교","t":"e","c":[119651,20944],"p":"PgK7AZ8AUf3N/UX+Rf6y/1f/pwI=","b":[],"d":[119612,20834,0.3167,0.9485,675,240,4],"g":[119252,20987,-0.9403,0.3402,64],"y":[119728,21177,18931,298,356,0],"f":["PgK7AZ8AUf3N/UX+Rf6y/2X+CwA=","ff5MAFf/pwI+ArsB"],"w":"gv4lAN3/nv8=","q":"TQDpAN3/nv8=","o":["aP4uAMT+LQE=","aP4uABD+L/8="],"i":"4ix1/vf/0jBMAJf/0kB+AIf/0lC8AH//0lAa/woA0lh/AccB0ljd/1IC0mRw/z8C0nTlAGH/0oR1Adn/0pQtAUn/0oSNASEA0rTtASkB0sQlAKn/0sSdAHn/0sRdAZH/0gSlAWkA0hAUAJH/0hBAAIL/0hBsAHT/0hCXAGX/AAAVApABAAD+AVIBAADRAdgAAAC7AZsAAABnAH39AAApAJL9AADs/6f9AACu/7z9AABw/9H9AAAz/+b9AAD1/vr9AAC4/g/+AAB6/iT+AAA9/jn+AAD//U7+AAD5/X7+AAAN/rz+AAAh/vn+AAA2/jf/AABK/nX/AABf/rP/AABs/4cCAACq/3MCAAAmAEwCAABkADgCAACiACUCAADgABECAAAeAf0BAABcAeoBAACaAdYBAADYAcIBAAAWAq8B"},{"n":"해누리초중이음학교","t":"e","c":[120191,12772],"p":"Qv6WAgkDvQC+AWr99/xD/w==","b":[],"d":[120222,12810,0.3657,0.9307,1162,240,4],"g":[120137,12303,-0.3606,-0.9327,64],"y":[120245,13031,19453,176,468,0],"f":["Qv6WAgkDvQC+AWr96v8f/g==","qv83/vf8Q/9C/pYC"],"w":"0f88/p4Byv2tAdn9QwJQ/zQCX/8jADIA","q":"NgADASMAMgA=","o":["x/8j/sv+hP4=","x/8j/sMAwf0="],"i":"8Cil/1H+9DC7/4oA9EDr/3cA9FDk/sEA9FD/AAIA9Fht/wQC9GQHAjoA9HTXAdr/9IQfArIA9JQv/hIB9IRH/kIB9LRf/ooB9MTXAQoA9MS/AcL/9MQHAoIA9AT3/1IA9BBL/vAA9BB2/t8A9BCh/s4A9BAh/5wA9BBM/4sA9BB3/3oA9BCi/2oAAABs/mwCAACp/lUCAAA2AvUAAABzAt4AAACvAsYAAADqAq4AAADSAnEAAAC6AjUAAACjAvj/AACLArv/AAB0An//AAAVAo3+AAD+AVD+AADmART+AADOAdf9AAC3AZr9AACFAZr9AABIAbH9AAALAcn9AABj/23+AAAm/4T+AADq/pz+AACt/rP+AABx/sr+AAA0/uL+AAD3/fn+AABB/UD/AAAc/WL/AAA0/Z7/AABM/dv/AABj/RcAAAB7/VQAAACS/ZAAAACq/c0AAADC/QkBAADZ/UYBAADx/YMBAAAJ/r8BAAAg/vwBAAA4/jgCAABP/nUC"},{"n":"수서중학교","t":"m","c":[120505,20771],"p":"7v5mAsMD5gBY/7r96P5z/U/9/P0=","b":[120245,20464,2],"d":[120546,20713,0.2936,0.9559,704,240,4],"g":[120343,20194,0.5658,-0.8246,64],"y":[120703,20960,18688,243,310,0],"f":["7v5mAsMD5gB6/9P9","Qf+s/ej+c/1P/fz97v5mAg=="],"w":"VP/O/doADv8HAYb/rQCz/y0A0/8=","q":"xgC9AC0A0/8=","o":["Y/+3/f7+dv3c/m39av6T/Q==","Y/+3/T8AVP4="],"i":"wjCEAOb/wkC2ANf/wlA0AZP/wlDE/wQAwlA0Aaj/wlhYANMBwoRH/0MAwqRf/4sAwoR3/9MAwrTnARMAwsRXAYP/wsSP/xsBwsSn/2MBwgTX//v/AADT/wYCAABAAkUBAAB+AjIBAAC8Ah4BAAD6AgsBAAA4A/gAAAB3A+QAAABtA8YAAAA4A6AAAAAEA3oAAADPAlQAAACaAi4AAABlAggAAAAwAuL/AAD7Abz/AADHAZb/AACSAXH/AABdAUv/AAAoASX/AADzAP/+AADe/pD9AACh/qT9AABj/rn9AAAl/s79AADo/eL9AACq/ff9AABv/Qz+AACF/Un+AACc/Yf+AACy/cT+AADI/QH/AADf/T7/AAD1/Xv/AABP/m8AAABl/qwA"},{"n":"세종고등학교","t":"h","c":[120520,21854],"p":"+QPOAM8C+fz0+x//D/xr/wj8bf8Q/Gv/aP0cAw==","b":[121060,21373,2],"d":[120166,21680,0.25,0.9682,1137,200,5],"g":[119580,21894,-0.9394,0.3428,64],"y":[120153,22095,18235,298,408,0],"f":["+QPOAM8C+fz0+x//D/xr/wj8bf8Q/Gv/SfwHAA==","YPxIAGj9HAP5A84A"],"w":"ZfwhAKH+X/8=","q":"kf7xAKH+X/8=","o":["TPwrAKj8KAE=","TPwrAA78gv8B/HD//vtX//T7O/8="],"i":"5CyG/EkApTBB/rv/pUBz/q7/pVA5/4f/pVBP/QYApVjT/9wBpVjp/VoCpYTc/oH/paQM/4H/pbTk/2n/pcQc/sn/pcT0/oH/pcSc/2n/pQTU/eH/pRDB/N//pRDu/NT/pRAa/cj/pRAE/0r/pRAx/z7/pRBd/zP/pRCK/yf/pRC2/xz/pRDj/xD/pRAPAAX/pRA8APn+pRBpAO7+pRCVAOL+AACJ/HMAAACg/LAAAAC2/O0AAADM/CoBAADj/GcBAAD5/KQBAAAP/eEBAAAl/R8CAAA8/VwCAABS/ZkCAABo/dYCAACN/fUCAADK/eACAAAH/soCAABF/rUCAACC/p8CAAC//ooCAAD9/nQCAAA6/18CAAB3/0kCAAC1/zQCAADy/x4CAAAvAAkCAABtAPMBAACqAN0BAADnAMgBAAAlAbIBAABiAZ0BAACfAYcBAADdAXIBAAAaAlwBAABXAkcBAACVAjEBAADSAhwBAADHA8YAAADOA5UAAAC7A1YAAACoAxgAAACVA9r/AACDA5z/AABwA17/AABdAx//AABKA+H+AAA3A6P+AAAkA2X+AAARAyf+"},{"n":"석촌초등학교","t":"e","c":[122485,7953],"p":"KwEd/Rb9wP7L/tUCeQJyAZACcwGgAn0BxALBAQEDqQE=","b":[122630,8328,2],"d":[122273,7635,0.3571,0.9341,911,173,4],"g":[122079,7497,-0.3725,-0.928,64],"y":[122357,7954,19360,288,408,0],"f":["KwEd/Yr+K/4=","Sv5F/hb9wP7L/tUCeQJyAZACcwGgAn0BxALBAQEDqQH5ApcB","5QJmASsBHf0="],"w":"cf5J/pX9x/6G/db+wv1d/zD/zv4=","q":"gP8BADD/zv4=","o":["Z/4w/mz9lP4=","Z/4w/mH/yv0="],"i":"7jDn/hv/7kC2/i3/7lACAJD+7ljXAL0A7lj+/nIB7lACAKb+7mR+/moB7nS7/ZT/7oSmAG3+7piO/XX/7oTWAOX+7rSm/dX/7sS+AJ3+7sTuAC3/7sS+/QUA7gSe/7X+7hB5/7f+7hDP/5b+7hAlAHX+7hBQAGX+AAACAUf9AADGAF/9AACKAHj9AABNAJD9AAARAKj9AADV/8D9AAB5/bL+AAA9/cv+AABM/QL/AABl/T7/AADJ/S4AAADj/WoAAAD8/aYAAAAV/uIAAAB5/tIBAACS/g4CAACr/koCAADE/oYCAADk/rICAAAh/5sCAABe/4QCAACb/20CAADX/1YCAAC+AZ8BAAD7AYgBAAA4AnEBAAB0AloBAAC4AjQBAACfAvgAAACHArwAAABvAn8AAABWAkMAAAA+AgcAAAAmAsr/AAANAo7/AAD1AVL/AADdARb/AADFAdn+AACsAZ3+AACUAWH+AAB8AST+AABjAej9AABLAaz9AAAzAXD9"},{"n":"잠실고등학교","t":"h","c":[123780,-14048],"p":"kPy9/dj81QLlA6oBLAOZ/Q==","b":[123045,-14442,2],"d":[123522,-14471,0.0913,0.9958,365,240,5],"g":[124365,-14658,-0.0209,-0.9998,64],"y":[123757,-13986,14207,266,468,0],"f":["pfxA/9j81QLlA6oBLAOZ/WsCnv0=","egCo/RQAqv0=","of+s/X//rf0=","1f6x/XX+s/0=","SP60/Zz9t/0="],"w":"SQKw/eAC2/3vAur9/gKP/u8Cnv6zAsv+lgE0/+IAQ/+2//j+//5m/g==","q":"6f8+AP/+Zv4=","o":["SQKV/RsDkP0uA5z9PQPC/Q=="],"i":"nj8OAEn/nk9BAFH/nl/z/gL/nlffAHoBnleh/iMBnl8lAWv/noMo/kn/nqO4/un+nrMo/gH/nsMY/wH/nsNw/un+nsOI/un+ngOg/un+AADA/Hj/AADE/Ln/AADH/Pr/AADL/DoAAADO/HsAAADS/LwAAADW/P0AAADZ/D4BAADd/H8BAADg/MABAADk/AECAADn/EICAADr/IMCAAD5/LcCAAA5/awCAAB5/aICAAC5/ZcCAAD5/Y0CAAA5/oICAAB5/ncCAAC6/m0CAAD6/mICAAA6/1gCAAB6/00CAAC6/0ICAAD6/zgCAAA6AC0CAAB7ACMCAAC7ABgCAAD7AA0CAAA7AQMCAAB7AfgBAAC7Ae4BAAD7AeMBAAC8A5kBAADAA2MBAAC0AyMBAACpA+MAAACeA6MAAACSA2MAAACHAyMAAAB8A+P/AABwA6P/AABlA2P/AABaAyP/AABOA+P+"},{"n":"가락초등학교","t":"e","c":[125158,10943],"p":"iAFw/Sf9Ev96/pEC2QLsAA==","b":[],"d":[125056,10677,0.3552,0.9348,851,240,4],"g":[125026,10483,-0.3489,-0.9372,64],"y":[125233,11030,-10684,298,370,0],"f":["iAFw/Zz/J/4=","W/9A/if9Ev+3/Y0A","2/3vAHr+kQLZAuwAiAFw/Q=="],"w":"gv9E/nQBs/2hAf79+wEM/4MBOf90ATn/n/8C/w==","q":"SwBXAJ//Av8=","o":["eP8r/nv+if4=","eP8r/nUAzP0="],"i":"SDFP/3T/SEF9/1v/SFkVANMBSFmoAfYASFHt/rf/SFGAANr+SG0H/4D/SH1XANj+SI0vAdj+SJ2n/sj/SI13/igASL2//rD/SM0/APD+SM2fAMD+SM3PAKj+SA3/AJD+AABeAZn9AACD/qr+AABG/sD+AAAJ/tf+AADN/e7+AACQ/QT/AABT/Rv/AACd/QYAAAC0/UMAAAAQ/jYBAAAn/nMBAAA+/q8BAABV/uwBAABs/ikCAACD/mYCAAC5/l8CAAD1/kkCAAAy/zICAABv/xsCAADp/+0BAABjAL8BAACfAKkBAADcAJIBAAAZAXsBAABWAWQBAACTAU0BAADQATYBAAAMAh8BAABJAgkBAACGAvIAAAC2AtUAAACfApgAAACIAlsAAABxAh8AAABaAuL/AABDAqX/AAAtAmj/AAAWAiv/"},{"n":"율현초등학교","t":"e","c":[125466,39054],"p":"lv5GAs7+NwIs//UBzP+qAZMAgAEvAXQBTAJ5AZUCXQHAAigB0QLmANECpwB3AXn9Nv0u/5L9AQGt/WIB8/3jATb+MQI=","b":[125094,38972,2],"d":[125731,38782,0.398,0.9174,478,240,4],"g":[125980,38735,0.9202,-0.3915,64],"y":[125859,39076,-27669,213,273,1],"f":["lv5GAs7+NwIs//UBzP+qAZMAgAEvAXQBTAJ5AZUCXQHAAigB0QLmANECpwAQAuH+","9QGi/tIBT/4=","pgHp/XcBef02/S7/kv0BAa39YgHz/eMBNv4xApb+RgI="],"w":"8gHI/g8B/P4=","q":"iQEWAA8B/P4=","o":["CwK+/tEBO/4=","CwK+/nUCtv8="],"i":"9FR8AMr/9FT4AAUB9FyXAmIA9FSQAMj/9GguAiEB9HiWADEA9IiWAEH/9JiuAHkA9Ii2ATkB9Lh2AvEA9MjeACn/9MhmAFn/9MhmAKH/9AjGACn/CxHJAbD+AACy/iUCAADq/gYCAAAg/+EBAABa/8UBAACV/6kBAADR/5ABAAAQAIMBAABQAHUBAACQAGgBAADQAGMBAAARAV4BAABSAV0BAACTAV4BAADUAV8BAAAVAmABAABVAlwBAACOAj8BAACwAgkBAACrAosAAAB4AhQAAAB6Ab39AABUAaH9AAAXAbn9AADbANH9AACfAOn9AABiAAL+AAAmABr+AADq/zL+AACt/0r+AABx/2P+AAA1/3v+AAD4/pP+AAC8/qv+AACA/sT+AABE/tz+AAAH/vT+AADL/Qz/AACP/SX/AABS/T3/AABe/Xz/AABr/bz/AAB3/fz/AACE/TwAAACQ/XsAAACd/bsAAACp/fsA"},{"n":"울산대학교 의과대학","t":"u","c":[127278,-17137],"p":"OgTt/2YAB/15/mX/RP16/v37//8m/LcBxwK5AQ==","b":[126602,-17198,2],"d":[127290,-17172,-0.6095,0.7928,693,240,6],"g":[127263,-16697,-0.0011,1.0,90],"y":[127187,-17080,9152,100,333,1],"f":["OgTt/2YAB/15/mX/RP16/v37//8m/LcBwv+4AQ==","IQC4AccCuQE6BO3/"],"w":"8f+mAQQA5/8=","q":"pf85AAQA5/8=","o":["8f/BAf8AwgE=","8f/BAeP+wQE="],"i":"/y8uAJUBVT6w/9n/VU6H/7n/VV6MAF8AVV5F/2P/VVa+/hMAVV57AGsAVaKVAD8BVbI1AFcBVcJd/5cAVcK9/98AVcLFAPcAVQKl/8cAAAD/A9//AACoA53/AABQA1r/AAD4Ahj/AAChAtb+AABJApP+AADxAVH+AACaAQ7+AABCAcz9AADqAIn9AACTAEf9AABFAFb9AABQ/mP/AAD4/SH/AACh/d7+AABJ/Zz+AAAC/e7+AAC7/EL/AAB1/Jb/AAAu/Ov/AAAn/L0AAAAx/CsBAAA7/JgBAACj/J8BAAAR/Z8BAAB//Z8BAADt/Z8BAABb/p8BAADJ/p8BAAA3/6ABAACl/6ABAACBAKABAADvAKABAABdAaABAAA5AqABAACnAqEBAAD0AlsBAADDA1oAAAAIBAQA"},{"n":"송파초등학교","t":"e","c":[127776,3022],"p":"BACy/Nv80QCo/1YDMgGgAU0DKv8SAkn+HQI6/hACSP4=","b":[127698,3642,2],"d":[127959,2696,-0.6498,0.7601,743,240,4],"g":[128175,2481,0.6129,-0.7901,64],"y":[127549,3044,-22661,298,303,1],"f":["BACy/Nv80QCo/1YDkQBTAg==","vgAhAjIBoAFNAyr/EgJJ/h0COv4QAkj+qgH5/Q==","cwHO/QQAsvw="],"w":"hAHy/f3/Mf2U/8f9sv/0/a8AxP4=","q":"Hf8WAK8AxP4=","o":["lAHc/b8ANv0=","lAHc/QsCOP4hAjX+HwJH/lACav4="],"i":"UianARL+Oz7q/yD/O07C///+O1bH/YoAO1bo/nsBO15S/7H+O15yAKL/O2qzAEIAO3qzAMr/O4o7AFL/O5pTAGr/O4prAHIAO7qr/9r+O8rLAPr/O8rLAOL/O8qbALL/OwprAIL/AAD2/+v8AADP/x/9AACn/1L9AACA/4b9AABY/7r9AAAx/+39AAAJ/yH+AADi/lT+AAC6/oj+AACT/rv+AABr/u/+AABE/iP/AAAc/lb/AAD0/Yr/AADN/b3/AABW/VgAAAAv/YwAAAAH/b8AAAAe/e0AAABO/RkBAAB//UQBAACv/XABAADf/ZsBAAAQ/scBAABA/vIBAABw/h0CAACh/kkCAADtAnb/AAAXA0T/AAAMAxn/AADXAvT+AACiAs7+AABtAqj+AAA5AoL+AAAEAl3+AADQATX+AADPAG79AACcAEb9AABpAB79AAA1APb8"},{"n":"가원초등학교","t":"e","c":[128278,22974],"p":"hv6qAsEC9gCFAWH9P/38/g==","b":[],"d":[128459,22559,0.3429,0.9394,458,240,4],"g":[128712,22434,0.9454,-0.3258,64],"y":[128450,23027,19206,298,408,0],"f":["hv6qAsEC9gC+AQT+","pwHD/YUBYf0//fz+hv6qAg=="],"w":"oQHq/ZwBDf5+ASv+uQBt/g==","q":"rAA1ALkAbf4=","o":["uwHh/ZQBb/2DAWL9EwGN/Q==","uwHh/RMC4P4="],"i":"2CSOAb395DA+AAn/5EBvAPf+5FAwAb3+5FBV/2r/5FgDAgAB5FgoAK0B5GR3AYH+5HTnAMn+5ITXAZn+5JRHAZn+5ITvAeH+5LT3/xH/5MQXAbH+5MSHAOH+5MT/ALH+5ASnAYH+5BBTAJj+5BB+AIj+AACw/n8CAADs/mcCAAAp/08CAABl/zcCAACh/x4CAADe/wYCAAAaAO4BAABWANYBAACTAL0BAADPAKUBAAALAY0BAABHAXQBAACEAVwBAADAAUQBAAD8ASwBAAA5AhMBAAB1AvsAAACeAtoAAAAfAmr/AAAKAiz/AAC1ATb+AAB0AYH9AAA4AZj9AAD7AK/9AAC+AMb9AACBAN39AABEAPT9AAAHAAr+AADK/yH+AACO/zj+AAAU/2b+AADX/n3+AACa/pP+AABd/qr+AAAg/sH+AADk/dj+AACn/e/+AABq/Qb/AABv/Tv/AACE/Xn/AACZ/bb/AACu/fP/AADE/TEAAADZ/W4AAADu/awAAACD/loC"},{"n":"잠실초등학교","t":"e","c":[128305,-11457],"p":"pf0O/yv+yAEQAu8AZAJNANEBTP4=","b":[128732,-11361,2],"d":[128389,-11363,-0.9828,0.1847,449,240,4],"g":[128353,-11113,0.2127,0.9771,64],"y":[128085,-11270,-13866,183,273,1],"f":["pf0O/yv+yAEOAF8B","UgBQARAC7wBkAk0A0QFM/qX9Dv8="],"w":"LABGAUcAYQA=","q":"JP+7AEcAYQA=","o":["MgBgAToBKAE=","MgBgASr/mgE="],"i":"jCBiADYBeFih/pgBeFBa/hwAeFCn/97/eFii/oMBeGwFAeT/eHzN/8z/eIzt/RQAeJz9/7T/eIwFAVwAeLwdAdQAeMwtACwAeMxt/+T/eMzd/vz/eAxdABwBeRwmAMz/eRwvAPn/eRw3ACYAeRxZANsAAADH/T//AADT/X7/AADg/b7/AABQ/qgBAABKAQIBAACJAfQAAADJAeYAAAAEAtIAAAAiApkAAAA+AiIAAAAsAuT/AAAbAqX/AAAJAmf/AAD3ASj/AADBAW3+AACFAXL+AABFAX7+AAAFAYn+AADFAJX+AACFAKH+AABFAKz+AAAFALj+AADF/8P+AACF/8/+AABF/9v+AAAF/+b+AADF/vL+AACG/v3+AABG/gn/AAAG/hX/AADG/SD/"},{"n":"풍성중학교","t":"m","c":[129410,-17214],"p":"OfyvAaL8+AGcAfQBjANR/7//A/0=","b":[128944,-16884,2],"d":[129631,-17548,-0.4564,0.8898,851,240,4],"g":[129235,-17833,-0.7982,-0.6023,64],"y":[129421,-17245,10966,298,423,0],"f":["OfyvAaL8+AGcAfQBjANR/7//A/1m/3n9","Pf+w/Tn8rwE="],"w":"YP+g/Vv/+v3XAL3+","q":"CwDh/9cAvf4=","o":["Sv+P/af+Z/4=","Sv+P/bb///wCACr9"],"i":"WyqA/3z9yz4OAf7+y048ARb/y16BAUf/y16u/1f+y1ZoAGsBy1aV/nsAy4IJArv/y6LBAUsAy4LxAQMAy7ZxALP+y8JBAJv+y8IRAIP+y8JhASv/ywLh/2v+yx5cAQf/yx6uATH/yx7XAUb/yx4AAlv/yx4pAnD/AAB0/LsBAACp/OABAADq/OABAAAz/94BAAB0/94BAAC1/94BAAD2/94BAAA3AN4BAAB4AN0BAAC5AN0BAAD6AN0BAAA7Ad0BAAB8Ad0BAAAeAhsBAABEAucAAABrArIAAACRAn4AAAC4AkkAAADeAhUAAAAFA+H/AAArA6z/AABSA3j/AABTA0v/AAAbAyn/AADkAgf/AACsAub+AAB1AsT+AAA9AqL+AAAFAoD+AADOAV/+AACWAT3+AABfARv+AAAnAfn9AADwANj9AAC4ALb9AACBAJT9AABJAHP9AAARAFH9AADa/y/9AACt/0T9AAA3/9/9AAAQ/xP+AADp/kf+AADC/nv+AACb/q/+AABz/uP+"},{"n":"방이중학교","t":"m","c":[129825,-5262],"p":"CANC/qP/kfyF/5v8a/3SAGH9AgFL/f4AYf0EAVf9KgEJ/coBawB6Aw==","b":[130120,-5767,2],"d":[129883,-5445,-0.4456,0.8952,873,175,4],"g":[129444,-5613,-0.8948,-0.4464,64],"y":[129573,-5067,-20326,298,310,0],"f":["CANC/qP/kfyF/5v8k/6C/g==","dP7A/mv90gBh/QIBS/3+AGH9BAFX/SoBCf3KAWsAegMIA0L+"],"w":"k/6p/jQAVf8=","q":"BP/DADQAVf8=","o":["e/6d/gL+jv8=","e/6d/vP+q/0="],"i":"0ip+/t3+0z6S/6X/005k/43/01bO/YEB01Yn/y0C017h/lr/0145AAUA04qZAGkA06oJANn/04rB/6n/07qBAAkA08rx/9n/08ohAPH/08pRAAkA0wox/3n/0x6IAIT/0x7aAK3/0x4tAdb/0x5WAer/AABX/WEBAAA7/ZsBAAA//coBAAB6/ecBAAC0/QQCAADu/SECAAAo/j4CAABi/lsCAACc/ngCAADX/pUCAAAR/7ICAABL/88CAACF/+0CAAC//woDAAD5/ycDAAAzAEQDAABnAE0DAACEABMDAAChANkCAAC+AJ8CAADbAGUCAAD4ACsCAAAWAfEBAAAzAbYBAABQAXwBAABtAUIBAACKAQgBAACnAc4AAADEAZQAAADhAVoAAAD+AR8AAAAbAuX/AAA4Aqv/AABVAnH/AAByAjf/AACPAv3+AACsAsP+AADKAoj+AADnAk7+AACvAjH+AAB1AhT+AAA6Avf9AAAAAtr9AADGAb39AACMAaD9AABSAYP9"},{"n":"풍성초등학교","t":"e","c":[130128,-18061],"p":"wQCbAhMDmv8h/3P99fxNAA==","b":[130420,-17816,2],"d":[130374,-18221,-0.5279,0.8493,497,219,4],"g":[129773,-18540,-0.7953,-0.6062,64],"y":[129943,-18032,-20368,296,363,0],"f":["wQCbAhMDmv8h/3P9sv4G/g==","iP48/vX8TQDBAJsC"],"w":"q/4s/nEAS//vAGv/","q":"R/8dAO8Aa/8=","o":["lv4c/vL98v4=","lv4c/hX/dP0t/3j9R/+H/Q=="],"i":"VyqR/lX+0D7D/yX/0E7y/z3/0Fb0/ckA0FaH/5MB0F4H/6f+0FYE/roA0GpFAeP/0Hr9ABMA0IoVAcv/0JrlAEMA0Iq1AIsA0LqdANMA0MoVAZv/0MrNAFsA0Mp9/9v+0AptABsBAADOAGQCAAD1ADECAAAdAf0BAABFAcoBAABtAZYBAACUAWMBAAC8AS8BAADkAfwAAAALAsgAAAAzApUAAABbAmEAAACCAi4AAACqAvr/AADSAsf/AADfApn/AACmAnr/AABQAb/+AABrAEP+AAAyACT+AAD5/wX+AADA/+X9AACH/8b9AABO/6f9AABW/qb+AAAu/tr+AAAH/g3/AADg/UH/AAC4/XX/AACR/aj/AABp/dz/AABC/RAAAAAb/UQAAABN/WYAAAAr/u0AAABj/g8BAACa/jEBAADS/lIBAAAJ/3QBAABB/5YBAAB4/7gBAACw/9kBAADn//sBAAAfAB0CAABXAD8CAACOAGAC"},{"n":"잠실여자고등학교","t":"h","c":[130222,9040],"p":"MfwXAUz8FwFL/PUCZvwWA0P8MgNl/BgD1vytA3f9MQOT/S0Dqv08A87+tATP/scExf7cBBj+cQV6/uUFcQJeAvYCLAL+AjgC+gIrAigE0wHCBUEBwwN1/iQC/fwyAu78HgIE/coA0PveALr7zwDJ+8L/zvpL/AL9RPwXAQ==","b":[131105,9082,2],"d":[129940,8294,0.4076,0.9131,947,240,5],"g":[130680,8200,0.6713,-0.7412,64],"y":[130572,9174,4042,288,298,0],"f":["MfwXAUz8FwFL/PUCZvwWA0P8MgNl/BgD1vytA3f9MQOT/S0Dqv08A87+tATP/scExf7cBBj+cQUg/nkF","Wf69BXr+5QVxAl4C9gIsAv4COAL6AisCKATTAcIFQQE+BCH/","BQTR/sMDdf6sA2D+","6AKu/SQC/fwyAu78HgIE/eMBz/w=","sAGh/P8AAPw=","1ADF+94AuvvTAMX7","rACo+8L/zvpL/AL9SfyL/g==","SPwQ/0b8CQA=","RfyGAET8FwEx/BcB"],"w":"vgHF/LwBDv2tAR39RAFZ/ev+Iv0=","q":"XgGGAOv+Iv0=","o":["0AGx/AgB/Ps=","0AGx/BMC7fwpAvj8NALs/DYCAf15Aj39"],"i":"ICblAe78BzHgAGD/B0EQAUv/B125ArsAB10nAmf/B1WVAKUBB1UDAFEAB4EJAMb/B6FpAJb/B7GJAR7/B8HZ/97/B8E5AK7/B8FZATb/BwHZ//b/EhHS/aT9EhGk/kb9EhFN//v8EhH1/7D8AABk/CIBAABk/GMBAABk/KQBAABj/OUBAABj/CYCAABj/GcCAABj/KgCAABj/OkCAACH/B4DAACu/FIDAADW/IUDAAAI/WgDAAA7/UADAABw/RoDAAB4/h4EAADI/oUEAADN/vUEAACb/h8FAADC/oQFAADz/lkFAAAj/y4FAABU/wMFAACE/9gEAABHACsEAAB3AAAEAACoANUDAADYAKkDAAAJAX4DAAA6AVMDAABqASgDAACbAf0CAADLAdECAAD8AaYCAAAsAnsCAABdAlACAACYAjYCAADVAh8CAAASAwoCAABRA/gBAACPA+YBAADOA9QBAACHBJgBAADEBIIBAAACBWwBAAA/BVYBAAB8BUEB"},{"n":"중대초등학교","t":"e","c":[130566,10735],"p":"pgJC/YkBCvw7AS/82fsBASn94QKD/s8DHACEAiEAiwKkACUCsAFMAagBQgE4BC3/","b":[],"d":[130516,10662,0.7207,-0.6932,153,240,4],"g":[130246,10326,-0.6672,-0.7449,64],"y":[131021,10325,-8076,298,303,0],"f":["pgJC/YkBCvw7AS/82v5Q/g==","p/5+/tn7AQEp/eECg/7PAxwAhAIhAIsCpAAlArABTAGoAUIBOAQt/6YCQv0="],"w":"zP51/s3/hf/X/67/","q":"xwFm/tf/rv8=","o":["uv5h/vH9FP8=","uv5h/oP/rP0="],"i":"3Cmr/pj+8jXcAEf/8kUAAWz/8lkUAsf/8lkkA8P+8lFqAAn+8lF6AQb98m1xAPL+8n1BAKr+8o0xAZr/8p0RAHr+8o1hAcr/8r2RAfr/8s1ZAML+8s0pAJL+8s0RAEr+8g2hAAr/AAA5AFsCAABsADMCAACfAAoCAADSAOEBAAAEAbgBAAA3AY8BAABpAWYBAACSATkBAADDAQ4BAAD1AeUAAAAoArwAAABaApMAAACMAmoAAAC/AkEAAADxAhgAAAAkA+//AABWA8b/AACJA53/AAC7A3T/AADuA0v/AAAPBCD/AADlA+7+AAC8A7v+AACTA4n+AABBAyT+AAAYA/L9AADvAsD9AADFAo79AACcAlv9AABxAiv9AABFAvv8AAAZAsv8AADtAZv8AADBAWv8AACVATv8AABgATj8AAAsAV38AAD7AIj8AADLALT8AACbAN/8AABqAAr9AAA6ADb9AAAJAGH9AADZ/4z9AACo/7j9AAB4/+P9"},{"n":"풍납중학교","t":"m","c":[132704,-17299],"p":"Fv/T/G390P9z/W0CEACLApMAbwJ+A9j/eQN0/2EDO/8=","b":[132365,-17656,2],"d":[132614,-16947,0.0315,-0.9995,381,237,4],"g":[132860,-16684,0.5527,0.8334,64],"y":[132855,-17356,-16024,298,378,0],"f":["Fv/T/G390P9z/W0CEACLAnwAdAI=","tgBRAn4D2P95A3T/YQM7/xb/0/w="],"w":"kgBYAiQAbAEVAF0Bp/9TAQ==","q":"lwDH/6f/UwE=","o":["oQBvAmwBuwE=","oQBvAoYAewIMAJQClP+PAg=="],"i":"fiGxADAC6zeNAAcB60dZAAUB61ej//QA61d4AQMB61+3/4z+61+LAZv+64sF/9sA66sNAAsB64tl/wsB67sF/5MA68v1/wsB68slAAsB68s9AAsB6wtN//MA6xdLAFQB6xdl/0wB6xc3/0sBAAAQ/w79AADx/kf9AADR/oD9AACy/rj9AACS/vH9AABz/ir+AABT/mP+AAAz/pz+AAAU/tX+AAD0/Q3/AADV/Ub/AAC1/X//AACW/bj/AACF/fX/AACG/TYAAACG/XcAAACH/bgAAACI/fkAAACI/ToBAACJ/XsBAACJ/bwBAACK/f0BAACK/T4CAACz/VgCAAD0/VsCAAA1/l4CAAB2/mECAAC3/mQCAAD3/mYCAAA4/2kCAAB5/2wCAAC6/28CAAD7/3ICAAA7AGkCAADfAAwCAAAQAeEBAABAAbUBAABxAYoBAACiAV8BAADSATQBAAADAgkBAAAzAt4AAABkArIAAACVAocAAADFAlwAAABXA9v/"},{"n":"가락 고등학교","t":"h","c":[133178,9422],"p":"YAOqAMgA6/xc/jX+i/xK/wz+WQH//WIBEf5VAWv/JAPQ/+IC1v/oAtL/4QItAn0B","b":[132605,9330,2],"d":[133237,9359,0.5534,0.8329,920,240,5],"g":[133566,9902,0.5079,0.8614,64],"y":[133456,9601,-9805,273,453,0],"f":["YAOqAMgA6/xc/jX+i/xK/wz+WQH//WIBEf5VAWv/JAPQ/+IC1v/oAtL/4QJnAfIB","ogHPAS0CfQFgA6oA"],"w":"ewHRAUIAzP8=","q":"FgGzAEIAzP8=","o":["iQHoASQCjQFwAlsB","iQHoAaEAcgI="],"i":"WyGjAbUBgTHAALn/gUHsAJz/gVmdAgIBgVGP/2QAgVFiASv/gVnHACUCgY37/tsAga0r/yMBgb1b/2sBgc17ALv/gc3r/xsAgc3DAIv/gQ0bAAMAfhEC/6YAfhEo/40AfhF1/1oAfhGb/0EAfhEOAPT/fhH0AFv/fhEaAUL/fhFnAQ//fhGNAfb+AAB5/rgBAACg/uwBAADH/iACAADu/lQCAAAV/4gCAAA8/7wCAABi//ACAACT/+0CAADJ/8oCAAABAKkCAABRAeMBAADBAaEBAAD5AYABAAAxAl4BAABmAjkBAADRAu8AAAAHA8oAAAA8A6UAAAAbA3EAAAD2AjsAAADRAgYAAADzAcX+AADOAZD+AACpAVr+AACEASX+AABfAfD9AAA6Abr9AAAVAYX9AADwAE/9AADLABr9AABeAD/9AAAkAF39AADr/3z9AACy/5r9AAB4/7n9AAA//9f9AAAF//b9AADM/hT+AACT/jP+AABa/lL+AAAi/nP+AADq/ZX+AAC8/GP/AADi/Jf/AAAI/cz/AAAu/QAA"},{"n":"가락중학교","t":"m","c":[134198,8456],"p":"Z/29/7r/MAOwAfQBsAGd/Hn9Q/8=","b":[134587,7723,2],"d":[134028,8135,-0.0531,0.9986,322,231,4],"g":[133804,8107,-0.5318,-0.8469,64],"y":[134120,8712,5924,280,298,0],"f":["Z/29/7r/MAOwAfQBsAFH/Q==","sAHE/LABnfy4/9r9","q//h/ZT+kf4=","Wf62/nn9Q/9n/b3/"],"w":"gP6z/h//0f5W/8z+","q":"sv8AAVb/zP4=","o":["cv6c/o39K/8=","cv6c/lb/DP4="],"i":"bilg/tr+gjH//vb/gkEr/9n/gl0KAfcAgl08AMT/gl32AP0AglVu/gIBgoHX/23/gqG3/i0AgoHX/1X/grFv/l0AgsEHAG3/gsGn/4X/gsFf/7X/ggFH/83/3R+1/9b+AACR/dD/AAC1/QYAAADZ/TwAAAD+/XIAAACN/8MCAACx//gCAADh//sCAAAYANkCAABPALYCAACFAJMCAAC8AHECAADzAE4CAAAqASsCAABhAQkCAACYAeYBAACYAaUBAACYAWQBAACYASMBAACYAeIAAACYAaEAAACYAWAAAACYAR8AAACYAd7/AACYAZ3/AACYAVz/AACYARv/AACYAdr+AACYAZn+AACYAVj+AACYARf+AACYAdb9AACYAZX9AADEAE79AACNAHD9AABWAJP9AAAfALX9AADo/9j9AAAv/uz+AAD4/Q//AADB/TL/AACO/Vf/AACF/Zf/"}]/*}SCH_RAW*/;}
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
    s.on=s.p.every(q=>inRealZ(q[0],q[1]));L.push(s);}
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
  else if(k==='bench'){grnBench(st,x,z,a,1.7);rec(0,0,1.7,.5,.5);}
  else if(k==='bed'){bx(0,0,0,4.2,.28,.95,SCC.brick,SCC.soil);for(let i=0;i<15;i++){const u=-1.95+i*.28,v=(hash2(i,Math.round(x*2),618)-.5)*.55,h=.16+.16*hash2(i,Math.round(z*2),619),c=i%3===0?SCC.bush:SCC.flw[Math.floor(hash2(i,Math.round(x+z),620)*5)];const q=P(u,v),kc=i%3?4+Math.floor(hash2(i>>2,Math.round(x+z),620)*3):0;grnShrub(q[0],Y+.26,q[1],.19,h+.10,kc);}rec(0,0,4.2,.95,.4);}}
function schGenBlock(B){const s=schSites().find(q=>q.B&&q.B[0]===B.i&&q.B[1]===B.j);if(!s)return;const Q={X0:B.x0-2,X1:B.x1+2,Z0:B.z0-2,Z1:B.z1+2};schSiteGen(s,Q,!!(CUR&&CUR.lod));}
function realArea(x,z){if(!REAL.ready||!REAL.dg)return '실제 지도 · 서울 남쪽';/*return '실제 지도 · 관악·동작·서초';*/const M=REAL.meta;
  for(const L of M.landmarks){if(Math.hypot(x-L.x,z-L.z)<45)return L.name;}
  for(const [nm,sx,sz] of REAL.st)if(Math.hypot(x-sx,z-sz)<120)return nm;
  const gx=Math.floor((x-REAL_IN[0])/20),gz=Math.floor((z-REAL_IN[1])/20);if(gx>=0&&gx<REAL.dgw&&gz>=0){const k=REAL.dg[gz*REAL.dgw+gx];if(k)return REAL.dongs[k];}
  return wdGuName(x,z)||M.title;}
const SGN_FAC={};
const SGN_SHOPS=[];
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
  const p=upP(F,a+w*.31,1);for(const [k,t] of L)if(UP_T[t][9])doorPut(p[0],p[1],-F.rz,F.rx,1000+t*16+k,w);}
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
const UP_RS=/*UP_RS{*/{}/*}UP_RS*/;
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
function w27Door(x,z,nx,nz){const D=CUR&&CUR.doors;if(D)for(let i=0;i+5<D.length;i+=6){const dx=x-D[i],dz=z-D[i+1];if(Math.abs(dx)>7||Math.abs(dz)>7)continue;const u=Math.abs(dx*D[i+3]-dz*D[i+2]),v=dx*D[i+2]+dz*D[i+3];if(u<1.9+(D[i+5]||1)/2&&v>-1.6&&v<5)return true;}
for(const S of CUR?[CUR.shops,CUR.shopsOut]:[])if(S)for(const r of S){const q=Array.isArray(r)?r[0]:r;if(q.fx===undefined)continue;const dx=x-q.fx,dz=z-q.fz;if(Math.abs(dx)>14||Math.abs(dz)>14)continue;const u=Math.abs(dx*q.tx+dz*q.tz),v=dx*q.nx+dz*q.nz;if(u<q.W/2+1.6&&v>-1.5&&v<6)return true;}return false;}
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
function intSubNames(){return ['사당역 2·4호선','이수역 4·7호선','신림역 2·신림선','봉천역 2호선','서울대입구역 2호선','낙성대역 2호선','방배역 2호선','서초역 2호선','교대역 2·3호선','남부터미널역 3호선','내방역 7호선','남성역 7호선','숭실대입구역 7호선','신대방삼거리역 7호선','서원역 신림선','서울대벤처타운역 신림선','관악산역 신림선','가락시장역 3·8호선','가산디지털단지역 1·7호선','강남역 2·신분당선','강남구청역 7·수인분당선','개포동역 수인분당선','경마공원역 4호선','과천역 4호선','구로역 1호선','구로디지털단지역 2호선','구룡역 수인분당선','금천구청역 1호선','남구로역 7호선','남태령역 4호선','당곡역 신림선','당산역 2·9호선','대공원역 4호선','대림역 2·7호선','대모산입구역 수인분당선','대청역 3호선','대치역 3호선','도곡역 3·수인분당선','도림천역 2호선','독산역 1호선','매봉역 3호선','몽촌토성역 8호선','문래역 2호선','보라매역 7·신림선','보라매공원역 신림선','보라매병원역 신림선','봉은사역 9호선','삼성역 2호선','삼성중앙역 9호선','삼전역 9호선','석촌역 8·9호선','석촌고분역 9호선','선릉역 2·수인분당선','선바위역 4호선','선유도역 9호선','선정릉역 9·수인분당선','송파역 8호선','송파나루역 9호선','수서역 3·수인분당선','신논현역 9·신분당선','신대방역 2호선','신도림역 1·2호선','신풍역 7호선','압구정역 3호선','압구정로데오역 수인분당선','양재역 3·신분당선','양재시민의숲역 신분당선','양평역 5호선'];}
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
var INT_REAL=[];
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
const WD_GU=[['관악',-1500,3300],['동작',-900,1500],['서초',3300,2600],['강남',7000,1600],['송파',11500,1200],['영등포',-5600,-500],['구로',-6600,1800],['금천',-5800,4500],['과천',2100,8300],['잠실',10800,-300]];
function wdGuName(x,z){let b='',d=1e18;for(const [n,a,c] of WD_GU){const q=(a-x)**2+(c-z)**2;if(q<d){d=q;b=n;}}return b;}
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
  grid(-XW+19,63,x=>{const st=LB('stat',x,RZ1+8),z=RB1-1.5;grnBench(st,x,z,Math.PI,2.2,1,H);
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
function hilSet(buf){const D=realParse(buf),M=JSON.parse(new TextDecoder().decode(D.meta)),NX=M.NX,NZ=M.NZ,H=hilBlk(D,M);
  // 이 판의 실제 구역이 자료보다 좁으면 둘레에서 산을 깎아 맞춘다 (0.6 물매)
  const B=REAL_IN,cut=false&&B[0]>M.box[0]+20||B[1]>M.box[1]+20||B[2]<M.box[2]-20||B[3]<M.box[3]-20,lim=(x,z)=>Math.max(0,(Math.min(x-B[0],B[2]-x,z-B[1],B[3]-z)-8)*.6);
  // 등산로 점 (0.125m 칸 · 0.05m 높이, 앞 점과의 차이)
  const n=D.tp.length/3,x=new Float32Array(n),y=new Float32Array(n),z=new Float32Array(n),kd=new Uint8Array(n),rl=new Uint8Array(n),nx=new Float32Array(n),nz=new Float32Array(n),E=[],SG=[];
  for(let i=0,a=0,b=0,c=0;i<n;i++){a+=D.tp[i*3];b+=D.tp[i*3+1];c+=D.tp[i*3+2];x[i]=M.X0+a/8;z[i]=M.Z0+b/8;y[i]=Math.min(c/20,cut?lim(x[i],z[i]):1e9);kd[i]=D.tk[i]&15;rl[i]=D.tk[i]>>4;}
  const IN=(x,z)=>!cut||lim(x,z)>0;
  for(let e=0;e<D.te.length;e+=2){const p=D.te[e],m=D.te[e+1];E.push([p,m]);for(let i=p;i<p+m;i++){const a=Math.max(p,i-1),b=Math.min(p+m-1,i+1),dx=x[b]-x[a],dz=z[b]-z[a],L=Math.hypot(dx,dz)||1;nx[i]=-dz/L;nz[i]=dx/L;if(i<p+m-1&&IN(x[i],z[i])&&IN(x[i+1],z[i+1]))SG.push(i);}}
  // 10m 칸 색인: 칸 → 지나는 토막들 · 다진 자리들
  const CW=Math.ceil(NX/4)+1,CH_=Math.ceil(NZ/4)+1,bk=(items,ex)=>{const c=new Int32Array(CW*CH_+1),each=f=>{for(let q=0;q<items;q++){const [x0,z0,x1,z1]=ex(q);for(let j=Math.max(0,Math.floor((z0-M.Z0)/20));j<=Math.min(CH_-1,Math.floor((z1-M.Z0)/20));j++)for(let i=Math.max(0,Math.floor((x0-M.X0)/20));i<=Math.min(CW-1,Math.floor((x1-M.X0)/20));i++)f(j*CW+i,q);}};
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
function hilBlk(D,M){const NX=M.NX,NZ=M.NZ,bx=M.v===2?(NX-1)>>5:Math.ceil(NX/32),bz=M.v===2?(NZ-1)>>5:Math.ceil(NZ/32),bi=new Int32Array(bx*bz).fill(-1);let n=0;
  if(M.v===2){for(let b=0;b<bx*bz;b++)if(D.hb[b>>3]>>(b&7)&1)bi[b]=n++;const d=new Uint16Array(n*1024),up=new Int32Array(32);for(let q=0,k=0;q<n;q++){up.fill(0);for(let j=0;j<32;j++)for(let i=0,l=0;i<32;i++,k++){l+=((D.hh[k]<<8|D.hl[k])<<16)>>16;up[i]+=l;d[k]=up[i];}}return {bi,d,bx,bz};}
  const H=new Uint16Array(NX*NZ),up=new Int32Array(NX);for(let j=0,k=0;j<NZ;j++)for(let i=0,l=0;i<NX;i++,k++){l+=((D.hh[k]<<8|D.hl[k])<<16)>>16;up[i]+=l;H[k]=up[i];}
  const L=[];for(let b=0;b<bz;b++)for(let a=0;a<bx;a++){const o=new Uint16Array(1024);let any=0;for(let j=0;j<32&&b*32+j<NZ;j++)for(let i=0;i<32&&a*32+i<NX;i++)any|=o[j*32+i]=H[(b*32+j)*NX+a*32+i];if(any){bi[b*bx+a]=n++;L.push(o);}}
  const d=new Uint16Array(n*1024);L.forEach((o,q)=>d.set(o,q*1024));return {bi,d,bx,bz};}
function hilCell(H,i,j){const a=i>>5,b=j>>5;if(i<0||j<0||a>=H.bx||b>=H.bz)return 0;const q=H.bi[b*H.bx+a];return q<0?0:H.d[q*1024+((j&31)<<5)+(i&31)];}
function hilRaw(x,z){const H=HIL.h;if(!H)return 0;const a=(x-HIL.X0)*.2,b=(z-HIL.Z0)*.2;if(!(a>=0&&b>=0&&a<HIL.NX-1&&b<HIL.NZ-1))return 0;
  const i=a|0,j=b|0,I=i&31,J=j&31;let p,q,r,s;if(I<31&&J<31){const e=H.bi[(j>>5)*H.bx+(i>>5)];if(e<0||e===undefined)return 0;const k=e*1024+(J<<5)+I,d=H.d;p=d[k];q=d[k+1];r=d[k+32];s=d[k+33];}else{p=hilCell(H,i,j);q=hilCell(H,i+1,j);r=hilCell(H,i,j+1);s=hilCell(H,i+1,j+1);}
  if(!(p|q|r|s))return 0;const u=a-i,v=b-j;return ((p+(q-p)*u)*(1-v)+(r+(s-r)*u)*v)*.1;}
var hl_d=0,hl_y=0,hl_i=-1,hl_t=0,hl_p=0;
function hilTrail(x,z){hl_d=99;hl_i=-1;const c=(((z-HIL.Z0)*.05)|0)*HIL.CW+(((x-HIL.X0)*.05)|0),T=HIL.T,tl=HIL.tl;let bd=1e9;
  for(let k=HIL.tc[c],e=HIL.tc[c+1];k<e;k++){const i=tl[k],ax=T.x[i],az=T.z[i],dx=T.x[i+1]-ax,dz=T.z[i+1]-az;let t=((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1);t=t<0?0:t>1?1:t;const px=x-ax-dx*t,pz=z-az-dz*t,d=px*px+pz*pz;if(d<bd){bd=d;hl_i=i;hl_t=t;hl_y=T.y[i]+(T.y[i+1]-T.y[i])*t;}}
  if(hl_i>=0)hl_d=Math.sqrt(bd);return hl_i>=0;}
function hilAt(x,z,m){let h=hilRaw(x,z);hl_d=99;hl_i=-1;hl_p=0;if(h<=0)return 0;m=m||0;
  if(hilTrail(x,z)){const a=HIL_HW+m,b=HIL_SH+m*1.2;if(hl_d<b){let w=hl_d<a?1:1-(hl_d-a)/(b-a);w=w*w*(3-2*w);h=h*(1-w)+(hl_y-(m?.13+m*.07:0))*w;}}
  const c=(((z-HIL.Z0)*.05)|0)*HIL.CW+(((x-HIL.X0)*.05)|0);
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
  if(m.tile)realTileSet(m.ci,m.cj,m.tile,m.hil,m.ter);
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
