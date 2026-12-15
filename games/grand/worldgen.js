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
const LANE=3;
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
const RB0=rc(RJ0)+ROAD/2,RB1=rc(RJ1+1)-ROAD/2;
const RZ0=OE+1,RZ1=RB1-10;
const XW=rc(NB)+ROAD/2+6;
const BRW=ROAD/2+2.6;
function hash2(i,j,s=0){let h=(i*73856093)^(j*19349663)^(s*83492791);h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);h^=h>>>16;return (h>>>0)/4294967296;}
function vnoise(x,z){const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,ux=fx*fx*(3-2*fx),uz=fz*fz*(3-2*fz);
  const a=hash2(i,j,5),b=hash2(i+1,j,5),c=hash2(i,j+1,5),d=hash2(i+1,j+1,5);return a+(b-a)*ux+(c-a)*uz+(a-b-c+d)*ux*uz;}
const HILL_NAMES=['인왕산','안산','응봉산','매봉산','우면산','관악 공원','개운산','배봉산','아차산','봉화산','용마산','와룡 공원','낙산','북악 공원','청계 공원','매봉 공원','대모산','일자산','개화산','궁산'];
const LANDMARKS=[[59,80,'tower63'],[80,81,'supertall'],[79,81,'lake']];
const _hills=new Map();
function hillGroup(i0,j0){const k=i0*1000+j0;if(_hills.has(k))return _hills.get(k);let h=null;
  const fixed=i0===62&&j0===81;
  const ok=fixed||(i0>=2&&j0>=1&&i0+1<=NB-3&&j0+1<=NB-3&&!(j0+1>=RJ0-1&&j0<=RJ1+1)&&!(i0+1>=OI0-1&&i0<=OI0+9&&j0+1>=OI0-1&&j0<=OI0+9)
    &&!LANDMARKS.some(([li,lj])=>Math.abs(li-i0-0.5)<3&&Math.abs(lj-j0-0.5)<3)&&hash2(i0,j0,7)<0.012);
  if(ok){const x0=rc(i0)+ROAD/2,x1=rc(i0+2)-ROAD/2,z0=rc(j0)+ROAD/2,z1=rc(j0+2)-ROAD/2;
    h={i0,j0,x:(x0+x1)/2,z:(z0+z1)/2,hw:(x1-x0)/2,R:(x1-x0)/2-1,H:fixed?24:15+hash2(i0,j0,8)*14,name:fixed?'남산 공원':HILL_NAMES[Math.floor(hash2(i0,j0,9)*HILL_NAMES.length)],x0,z0,x1,z1,tower:fixed};}
  _hills.set(k,h);return h;}
function hillAtB(i,j){if(i<0||j<1||i>=NB||j>=NB)return null;return hillGroup(i&~1,((j-1)>>1)*2+1);}
const bIdx=x=>Math.floor((x+HALF-ROAD/2)/PITCH);
function mergeXZ(x,z){const h=hillAtB(bIdx(x),bIdx(z));if(h&&x>h.x0&&x<h.x1&&z>h.z0&&z<h.z1)return h;return null;}
function roadSeg(i,j,di,dj){
  if(di<0)return roadSeg(i-1,j,1,0);if(dj<0)return roadSeg(i,j-1,0,1);
  if(i<0||j<0||i+di>NB||j+dj>NB)return false;
  if(dj===1){if(j>=RJ0&&j<=RJ1)return BRIDGE_SET.has(i);if(i>0){const h=hillAtB(i,j);if(h&&h.i0===i-1)return false;}return true;}
  if(j>RJ0&&j<=RJ1)return false;
  if(j>0){const h=hillAtB(i,j);if(h&&h.j0===j-1)return false;}return true;
}
const DIRS4=[[1,0],[-1,0],[0,1],[0,-1]];
function nodeOK(i,j){for(const [di,dj] of DIRS4)if(roadSeg(i,j,di,dj))return true;return false;}
function bridgeAt(x){const i=Math.round((x-rc(0))/PITCH),B=BRIDGE_SET.get(i);return B&&Math.abs(x-rc(i))<BRW?B:null;}
function isLand(x,z){return x>-XW&&x<XW&&z>-XW&&z<XW&&!(z>RZ0&&z<RZ1);}
function onDeck(x,z){return z>RB0-0.5&&z<RB1+0.5&&!!bridgeAt(x);}
function hillH(x,z,H){if(!H)H=mergeXZ(x,z);if(!H)return 0;const dx=x-H.x,dz=z-H.z;const r=Math.hypot(dx,dz)/H.R;if(r>=1)return 0;
  const s=1-r*r*(3-2*r);return H.H*s*(1+0.07*Math.sin(dx*0.11+1.3)*Math.cos(dz*0.09)*Math.min(1,r*4));}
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
function addTree(x,z,s=1,y0=SIDE_H){
  if(CUR&&CUR.lod)return;
  const mb=LB('tree',x,z),h=rand(2.2,3.0)*s;const base=pick(COL.leaf);
  mb.geom(new THREE.CylinderGeometry(0.13*s,0.21*s,h,6,1,true),M4(x,y0+h/2,z),COL.trunk);
  const blobs=[[0,h+1.0*s,0,1.45],[0.55*s,h+1.6*s,-0.3*s,1.05],[-0.5*s,h+1.5*s,0.35*s,1.0],[0.05*s,h+2.25*s,0.1*s,0.85]];
  for(const [ox,oy,oz,r] of blobs){const det=r>1.2?1:0;const c=base.clone().offsetHSL(rand(-0.02,0.02),0,rand(-0.04,0.06)+oy*0.012);mb.geom(new THREE.IcosahedronGeometry(r*s,det),M4(x+ox,y0+oy,z+oz,rand(0,6),rand(-0.3,0.3),0,1),(ly,v)=>c.clone().multiplyScalar(0.72+0.5*clamp((v.y-y0-h)/(2.6*s),0,1)));}
  addStatic(new Body({shape:'circle',r:0.3*s,x,z,y:y0-SIDE_H,h:8,kind:'tree',static:true}));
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
  for(let i=0;i<v.length;i+=3){t.set(v[i],v[i+1],v[i+2]).applyMatrix4(m);mb.p.push(t.x,t.y,t.z);t.set(n[i],n[i+1],n[i+2]).applyMatrix3(nm).normalize();mb.n.push(t.x,t.y,t.z);mb.c.push(cl[i],cl[i+1],cl[i+2]);mb.u.push(0,0);}
  const bx=x+Math.sin(a)*(hl+0.25),bz=z+Math.cos(a)*(hl+0.25);
  addStatic(new Body({shape:'box',hw:hw,hl:0.25,x:bx,z:bz,a,h:H*0.5,kind:'rampwall',static:true}));
  return r;
}
function wallBox(mb,cx,cz,w,d,y0,y1,uo,vo){
  const hw=w/2,hd=d/2,h=y1-y0,us=1/12,vs=1/24,v0=vo+y0*vs;
  mb.face(cx+hw,y0,cz+hd,0,0,-1,0,1,0,d,h,WHITE,us,vs,uo,v0);
  mb.face(cx-hw,y0,cz-hd,0,0,1,0,1,0,d,h,WHITE,us,vs,uo+0.5,v0);
  mb.face(cx-hw,y0,cz+hd,1,0,0,0,1,0,w,h,WHITE,us,vs,uo+0.25,v0);
  mb.face(cx+hw,y0,cz-hd,-1,0,0,0,1,0,w,h,WHITE,us,vs,uo+0.75,v0);
}
function storefronts(cx,cz,w,d,skip=-1){
  const H=4.2-SIDE_H,hw=w/2,hd=d/2,e=0.03;let si=-1;
  for(const [ox,oz,rx,rz,len] of [[cx+hw+e,cz+hd,0,-1,d],[cx-hw-e,cz-hd,0,1,d],[cx-hw,cz+hd+e,1,0,w],[cx+hw,cz-hd-e,-1,0,w]]){if(++si===skip)continue;
    const n=Math.max(1,Math.round(len/6)),uw=len/n,mb=LB('store',ox,oz);
    for(let k=0;k<n;k++){const t=Math.floor(Math.random()*8),col=t%4,row=Math.floor(t/4);
      mb.face(ox+rx*uw*k,SIDE_H,oz+rz*uw*k,rx,0,rz,0,1,0,uw,H,WHITE,0.246/uw,0.49/H,col*0.25+0.002,1-(row+1)*0.5+0.005);}
  }
}
function bladeSign(cx,cz,w,d,h){
  const sides=[[1,0,d],[-1,0,d],[0,1,w],[0,-1,w]];const [nx,nz,len]=pick(sides);const tx=-nz,tz=nx;
  const along=(len/2-1.3)*(Math.random()<0.5?1:-1);const fx=cx+nx*(nx?w/2:0)+tx*along,fz=cz+nz*(nz?d/2:0)+tz*along;
  const sx=fx+nx*0.62,sz=fz+nz*0.62,L=rand(3.4,Math.min(6,h-6)),y0=5.2,tile=Math.floor(Math.random()*4);if(L<3)return;
  const mb=LB('sign',sx,sz),us=0.125/1.0,vs=0.49/L,u0=tile*0.125+0.004;
  // 넓은 두 면 (법선 ±t)
  mb.face(sx-nx*0.5+tx*0.09,y0,sz-nz*0.5+tz*0.09,nx,0,nz,0,1,0,1.0,L,WHITE,us*0.97,vs,u0,0.505);
  mb.face(sx+nx*0.5-tx*0.09,y0,sz+nz*0.5-tz*0.09,-nx,0,-nz,0,1,0,1.0,L,WHITE,us*0.97,vs,u0,0.505);
  const st=LB('stat',sx,sz);st.box(sx-nx*0.55,y0+L/2,sz-nz*0.55,nx?0.12:0.08,L+0.2,nz?0.12:0.08,COL.steel);
  st.box(sx,y0-0.08,sz,nx?1.1:0.24,0.16,nz?1.1:0.24,COL.steel);st.box(sx,y0+L+0.08,sz,nx?1.1:0.24,0.16,nz?1.1:0.24,COL.steel);
}
function billboard(cx,cz,w,d,h){
  const [nx,nz]=pick([[1,0],[-1,0],[0,1],[0,-1]]);const tx=-nz,tz=nx;const bw=Math.min(10,(nx?d:w)-2),bh=bw*0.5;if(bw<6)return;
  const px=cx+nx*((nx?w/2:d/2)-1.2),pz=cz+nz*((nz?d/2:w/2)-1.2),y0=h+2.2;
  const tile=Math.floor(Math.random()*4),reg=[[0.5,0.75],[0.5,0.5],[0,0.25],[0.5,0.25]][tile];
  const ox=px+tx*bw/2+nx*0.12,oz=pz+tz*bw/2+nz*0.12; // 오른쪽 벡터 -t → 법선이 바깥(+n)을 향하고 글자가 바로 읽힘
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
];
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
  if(W<8||Dp<6.2)return false;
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
    for(let k=0;k<n;k++){const g0=a+(b-a)*k/n,g1=a+(b-a)*(k+1)/n;vfaceOut(gl,g0,g1,0.15,F0+0.32,3.0,WHITE);}}
  vfaceOut(gl,dc-DW/2,dc+DW/2,0.15,2.68,3.0,WHITE);
  for(const m of muls){const e=Math.abs(m)>=W/2-0.01?0.09:0.05;ob(m-e,m+e,0.04,SHOP_FT-0.04,F0+0.32,3.0,frame);}
  // 정면 양옆 (건물 모서리까지) 1층 마감
  for(const [a,b] of [[uA,-W/2],[W/2,uB]]){const len=b-a;if(len<0.05)continue;
    if(len>=4.4){const t=Math.floor(Math.random()*8),col=t%4,row=Math.floor(t/4),H=4.2-SIDE_H;vfaceOut(LB('store',fx,fz),a,b,-0.03,SIDE_H,4.2,WHITE,0.246/len,0.49/H,col*0.25+0.002,1-(row+1)*0.5+0.005);}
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
  }else{ // cafe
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
    if(T.plank){const along=nx!==0;const nu=along?Math.round((x1-x0)/1.2):Math.round((x1-x0)/0.3),nv=along?Math.round((z1-z0)/0.3):Math.round((z1-z0)/1.2);M.faceL(x0,F0+0.006,z1,1,0,0,0,0,-1,x1-x0,z1-z0,fc0,nu,nv,fc1);}
    else M.faceL(x0,F0+0.006,z1,1,0,0,0,0,-1,x1-x0,z1-z0,fc0,Math.round((x1-x0)/T.cell),Math.round((z1-z0)/T.cell),fc1);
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
  return shopDone(S,M);
}
function addBuilding(B,cx,cz,w,d,h,st,shop){
  const made=shop&&!(CUR&&CUR.lod)?makeShop(B,cx,cz,w,d,h,shop.side,shop.T,shop.force):false;
  storefronts(cx,cz,w,d,made?shop.side:-1);
  {const wm=LB('wall',cx,cz);wm.ev=st;wallBox(wm,cx,cz,w,d,4.2,h,Math.floor(Math.random()*4)*0.25,Math.floor(Math.random()*8)*0.125);}lodBox(cx,cz,w,d,SIDE_H,h,st);
  const mb=LB('stat',cx,cz);
  mb.box(cx,h+0.05,cz,w,0.1,d,COL.roof2,{top:COL.roof});
  const pc=st===1?C('#7b4535'):st===3?C('#2a2f3a'):COL.parapet,ph=0.9;
  mb.box(cx,h+ph/2,cz+d/2-0.15,w,ph,0.3,pc);mb.box(cx,h+ph/2,cz-d/2+0.15,w,ph,0.3,pc);mb.box(cx+w/2-0.15,h+ph/2,cz,0.3,ph,d-0.6,pc);mb.box(cx-w/2+0.15,h+ph/2,cz,0.3,ph,d-0.6,pc);
  mb.box(cx,4.25,cz,w+0.5,0.22,d+0.5,C('#5d5853'));
  if(!made)addStatic(new Body({shape:'box',hw:w/2,hl:d/2,x:cx,z:cz,h:h+1,kind:'bldg',static:true}));
  if(made)B.nShops=(B.nShops||0)+1;
  return mb;
}
function barrierVis(x,z,hw,hl){const along=hw>hl,L=(along?hw:hl)*2,n=Math.max(1,Math.ceil(L/110));
  for(let k=0;k<n;k++){const a=-L/2+L*k/n,b=-L/2+L*(k+1)/n,m=(a+b)/2,px=along?x+m:x,pz=along?z:z+m;
    LB('stat',px,pz).box(px,0.6,pz,along?b-a:hw*2,1.2,along?hl*2:b-a,C('#b9b2a6'),{top:C('#e0a820')});}}
function runPieces(x0,x1,gaps){const g=gaps.filter(v=>v[1]>x0&&v[0]<x1).sort((p,q)=>p[0]-q[0]);const out=[];let a=x0;
  for(const v of [...g,[x1,x1]]){const b=Math.min(v[0],x1);if(b-a>0.5)out.push([a,b]);a=Math.max(a,v[1]);}return out;}
const bridgeGaps=(pad)=>BRIDGES.map(B=>[rc(B.i)-BRW-pad,rc(B.i)+BRW+pad]);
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
function getBlock(i,j){if(i<0||j<0||i>=NB||j>=NB)return null;const k=i*NB+j;let B=BLK[k];if(B)return B;
  const x0=rc(i)+ROAD/2,z0=rc(j)+ROAD/2;B={i,j,x0,z0,x1:x0+BLOCK,z1:z0+BLOCK,cx:x0+BLOCK/2,cz:z0+BLOCK/2,type:'city',d:3,dn:0.5,land:true,walk:true};
  if(j>=RJ0&&j<=RJ1){B.type='water';B.land=B.walk=false;}
  else if(i>=OI0&&i<OI0+9&&j>=OI0&&j<OI0+9)B.old=true;
  else{B.dn=worldDensity(i,j);B.d=(1-B.dn)*6;const h=hillAtB(i,j);if(h){B.type='hill';B.walk=false;B.hill=h;}else B.type=planWorld(i,j,B.dn);}
  BLK[k]=B;return B;}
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
        const T=hash2(B.i,B.j,53)<0.15?SHOP_T[4]:SHOP_T[Math.floor(hash2(B.i,B.j,54)*4)];shop={side:sd,T:T.key==='mart'?Object.assign({},T,{chain:Math.floor(hash2(B.i,B.j,55)*3)}):T};}}
    if(location.hash.endsWith('noshop'))shop=null;
    const mb=addBuilding(B,cx,cz,w,d,h,stl,shop);let top=h;
    if(h>30&&srand()<0.6&&w>12&&d>12){const h2=h*srange(0.25,0.55),w2=w*srange(0.5,0.75),d2=d*srange(0.5,0.75);
      {const wm=LB('wall',cx,cz);wm.ev=stl;wallBox(wm,cx,cz,w2,d2,h,h+h2,Math.floor(srand()*4)*0.25,0);}mb.box(cx,h+h2+0.15,cz,w2+0.3,0.3,d2+0.3,COL.roof2,{top:COL.roof});top=h+h2;
      mb.box(cx,top+0.45,cz+d2/2-0.12,w2,0.6,0.24,COL.parapet);mb.box(cx,top+0.45,cz-d2/2+0.12,w2,0.6,0.24,COL.parapet);lodBox(cx,cz,w2,d2,h,top,stl);}
    roofDetails(mb,cx,cz,w,d,h,top>75);
    if(B.dn>0.3&&srand()<0.4)bladeSign(cx,cz,w,d,h);
    if(h>24&&srand()<0.14)billboard(cx,cz,w,d,top);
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
    const wm=LB('wall',cx,cz);wm.ev=sty;wallBox(wm,cx,cz,w,d,SIDE_H,h,Math.floor(srand()*4)*0.25,Math.floor(srand()*8)*0.125);lodBox(cx,cz,w,d,SIDE_H,h,sty);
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
    if(CUR&&CUR.lod){lodBox(x,z,alongX?38:11,alongX?11:38,SIDE_H,H,4);continue;}
    (CUR?CUR.apts:apts).push({x,z,a:alongX?0:Math.PI/2,t:tall});
    addStatic(new Body({shape:'box',hw:alongX?19:5.6,hl:alongX?5.6:19,x,z,h:H+4,kind:'bldg',static:true}));}
  st.flat(alongX?ix0:B.cx-2.5,alongX?B.cz-2.5:iz0,alongX?ix1:B.cx+2.5,alongX?B.cz+2.5:iz1,SIDE_H+0.012,COL.path);
  for(let k=0;k<6;k++){const t=(k+0.5)/6;const x=alongX?lerp(ix0+3,ix1-3,t):B.cx+(k%2?7.5:-7.5),z=alongX?B.cz+(k%2?7.5:-7.5):lerp(iz0+3,iz1-3,t);
    if(alongX?Math.abs(z-B.cz-12.5)<6.2||Math.abs(z-B.cz+12.5)<6.2:Math.abs(x-B.cx-12.5)<6.2||Math.abs(x-B.cx+12.5)<6.2)continue;addTree(x,z,0.75);}
  if(!CUR)parkBlocks.push(B);
}
function genTower(B,st,ix0,iz0,ix1,iz1){
  st.flat(ix0,iz0,ix1,iz1,SIDE_H+0.006,C('#8f8c86'));
  if(B.type!=='tower'){landmarkTower(B);return;}
  const two=srand()<0.45,list=two?[[ix0+12.5,iz0+12.5],[ix1-12.5,iz1-12.5]]:[[B.cx,B.cz]];
  for(const [cx,cz] of list){const w=two?srange(16,20):srange(22,30),d=two?srange(16,20):srange(20,28);
    const h=(two?srange(52,88):srange(78,140))*(0.65+0.35*B.dn),sty=srand()<0.62?5:srand()<0.5?0:3;
    storefronts(cx,cz,w+4,d+4);{const wm=LB('wall',cx,cz);wm.ev=2;wallBox(wm,cx,cz,w+4,d+4,4.2,9,0,0);}
    st.box(cx,9.05,cz,w+4.3,0.1,d+4.3,COL.roof2,{top:COL.roof});
    {const wm=LB('wall',cx,cz);wm.ev=sty;wallBox(wm,cx,cz,w,d,9,h,Math.floor(srand()*4)*0.25,0);}
    lodBox(cx,cz,w+4,d+4,SIDE_H,9,2);lodBox(cx,cz,w,d,9,h,sty);
    st.box(cx,h+0.1,cz,w+0.3,0.2,d+0.3,COL.roof2,{top:COL.roof});
    const gl=LB('glow',cx,cz),gc=srand()<0.5?new THREE.Color(0.7,1.5,2.4):new THREE.Color(2.4,1.7,0.8);
    for(const s of [-1,1]){gl.face(cx-w/2,h-1.3,cz+s*(d/2+0.05),1,0,0,0,1,0,w,0.4,gc);gl.face(cx+s*(w/2+0.05),h-1.3,cz-d/2,0,0,1,0,1,0,d,0.4,gc);}
    if(srand()<0.5)st.box(cx,h+2.5,cz,w*0.4,5,d*0.4,C('#3a3d42'),{top:C('#25272b')});
    roofDetails(st,cx,cz,w*0.6,d*0.6,h,true);
    addStatic(new Body({shape:'box',hw:w/2+2,hl:d/2+2,x:cx,z:cz,h:h+1,kind:'bldg',static:true}));
  }
}
function landmarkTower(B){
  const cx=B.cx,cz=B.cz;
  storefronts(cx,cz,40,34);{const wm=LB('wall',cx,cz);wm.ev=2;wallBox(wm,cx,cz,40,34,4.2,12,0,0);}lodBox(cx,cz,40,34,SIDE_H,12,2);
  LB('stat',cx,cz).box(cx,12.1,cz,40.4,0.2,34.4,COL.roof2,{top:COL.roof});
  if(B.type==='tower63')addStatic(new Body({shape:'box',hw:20,hl:17,x:cx,z:cz,h:250,kind:'bldg',static:true}));
  else addStatic(new Body({shape:'box',hw:20,hl:20,x:cx,z:cz,h:480,kind:'bldg',static:true}));
}
function genPark(B,st,ix0,iz0,ix1,iz1,IW){
  if(B.type==='stunt'){
    st.flat(ix0,iz0,ix1,iz1,SIDE_H+0.006,COL.dirt);
    addRamp(B.cx-14,B.cz,Math.PI/2,12,6,3.2);addRamp(B.cx+14,B.cz,-Math.PI/2,12,6,3.2);addRamp(B.cx,B.cz-12,0,18,7,4.6);addRamp(B.cx,B.cz+16,Math.PI,9,5,2);
    for(let k=0;k<12;k++){const t=k/12*Math.PI*2;addProp(k%2?'barrel':'cone',B.cx+Math.cos(t)*22,B.cz+Math.sin(t)*22);}
    addPickup({kind:'health',x:B.cx+18,z:B.cz+18,t:0,mesh:null});return;}
  LB('grass',B.cx,B.cz).face(ix0,SIDE_H+0.006,iz1,1,0,0,0,0,-1,IW,IW,WHITE,1/8,1/8,ix0/8,-iz1/8);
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
  for(let k=0;k<8;k++){const x=ix0+4+k*5.6;st.flat(x-0.08,iz0+2,x+0.08,iz0+8,SIDE_H+0.012,COL.line);st.flat(x-0.08,iz1-8,x+0.08,iz1-2,SIDE_H+0.012,COL.line);}
  B.slots=[];for(let k=0;k<7;k++){B.slots.push([ix0+6.8+k*5.6,iz0+5,0]);B.slots.push([ix0+6.8+k*5.6,iz1-5,Math.PI]);}
  for(let k=0;k<5;k++)addProp(pick(['crate','barrel','cone']),rand(ix0+3,ix1-3),rand(iz0+12,iz1-12));
  st.box(B.cx,SIDE_H+1.5,B.cz,4,3,3,C('#c9b48a'),{top:C('#7b6a50')});st.box(B.cx,SIDE_H+3.1,B.cz,4.6,0.2,3.6,C('#5c4d3a'));lodBox(B.cx,B.cz,4,3,SIDE_H,3.2,2);
  addStatic(new Body({shape:'box',hw:2,hl:1.5,x:B.cx,z:B.cz,h:3.2,kind:'bldg',static:true}));
}
function genHill(H){
  const lod=!!(CUR&&CUR.lod);if(lod)CUR.statTo='lod';
  const N=lod?12:44,S=H.hw*2;const g=new THREE.PlaneGeometry(S,S,N,N);g.rotateX(-Math.PI/2);
  const p=g.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k)+H.x,z=p.getZ(k)+H.z;p.setXYZ(k,x,SIDE_H+hillH(x,z,H)+0.02,z);}
  g.computeVertexNormals();
  const base=C('#4b7a33'),top=C('#6b8a3c');
  LB('stat',H.x,H.z).geom(g,new THREE.Matrix4(),(ly,v)=>base.clone().lerp(top,clamp((v.y-SIDE_H)/H.H,0,1)).offsetHSL(0,0,Math.sin(v.x*0.3)*Math.cos(v.z*0.27)*0.025));
  const st=LB('stat',H.x,H.z);
  st.face(H.x0,0,H.z1,1,0,0,0,1,0,S,SIDE_H,COL.curb);st.face(H.x1,0,H.z0,-1,0,0,0,1,0,S,SIDE_H,COL.curb);st.face(H.x1,0,H.z1,0,0,-1,0,1,0,S,SIDE_H,COL.curb);st.face(H.x0,0,H.z0,0,0,1,0,1,0,S,SIDE_H,COL.curb);
  if(lod){CUR.statTo=null;return;}
  let placed=0;for(let k=0;k<200&&placed<46;k++){const x=rand(H.x0+3,H.x1-3),z=rand(H.z0+3,H.z1-3);const r=Math.hypot(x-H.x,z-H.z);if((H.tower&&r<9)||r>H.R-2)continue;addTree(x,z,rand(0.9,1.35),SIDE_H+hillH(x,z,H)-0.2);placed++;}
  if(H.tower){const ty=SIDE_H+hillH(H.x,H.z,H);addStatic(new Body({shape:'circle',r:6.4,x:H.x,z:H.z,y:ty-1,h:120,kind:'bldg',static:true}));}
}
function buildBridge(BR){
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
    for(const s of [-1,1])st.geom(new THREE.CylinderGeometry(big?2.2:1.3,big?2.6:1.5,-1.55-gd-WATER_Y+1.5,lod?6:10,1,true),M4(x+s*(big?5.5:4.2),(-1.55-gd+WATER_Y-1.5)/2,pz),conc);
    st.box(x,-1.9-gd,pz,BRW*2-0.6,0.7,big?6:2.6,concD);
    addStatic(new Body({shape:'box',hw:BRW-0.5,hl:big?3:1.4,x,z:pz,y:BED_Y,h:-1.6-BED_Y,kind:'wall',static:true}));}
  if(BR.style==='arch'){const sp=[RZ0,...piers,RZ1];
    for(let k=0;k<sp.length-1;k++){const za=sp[k],zb=sp[k+1],st=LB('stat',x,(za+zb)/2),H=11;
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
    if(!lod)for(const sx of [-1,1])for(const dz of [-1,1])for(let k=1;k<=11;k++)sbeam(LB('stat',x,zm+dz*40),[x+sx*(BRW+0.1),0.3,zm+dz*(9+k*7.4)],[x+sx*1.6,44+k*1.7,zm+dz*1.2],0.14,cc);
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
function promenadeRange(xa,xb){
  const slips=[];for(let i=Math.max(0,bIdx(xa)-1);i<=Math.min(NB-1,bIdx(xb)+1);i++)if(hash2(i,3,60)<0.16&&!BRIDGE_SET.has(i)&&!BRIDGE_SET.has(i+1)){const x=rc(i)+35;slips.push([x-4.5,x+4.5]);}
  const gaps=[...bridgeGaps(0.1),...slips];
  for(const [a,b] of runPieces(xa,xb,bridgeGaps(0.1)))for(let x0=a;x0<b-0.01;x0+=110){const x1=Math.min(b,x0+110),xc=(x0+x1)/2;
    LB('grass',xc,RZ1+3).face(x0,SIDE_H+0.004,RB1-4.4,1,0,0,0,0,-1,x1-x0,RB1-4.4-RZ1,WHITE,1/8,1/8,x0/8,0);
    LB('side',xc,RB1-2).face(x0,SIDE_H+0.004,RB1-0.28,1,0,0,0,0,-1,x1-x0,4.12,WHITE,1/2.6,1/2.6,x0/2.6,0);
    const st=LB('stat',xc,RB1);st.face(x0,0,RB1,1,0,0,0,1,0,x1-x0,SIDE_H,COL.curb);st.flat(x0,RB1-0.28,x1,RB1,SIDE_H+0.006,COL.curbTop);}
  for(const [a,b] of runPieces(xa,xb,gaps))for(let x0=a;x0<b-0.01;x0+=100)railX(x0,Math.min(b,x0+100),RZ1+0.35,SIDE_H);
  if(CUR&&CUR.lod)return;
  for(const [a,b] of slips){if((a+b)/2<xa||(a+b)/2>=xb)continue;const st=LB('stat',(a+b)/2,RZ1);for(const x of [a,b]){st.geom(new THREE.CylinderGeometry(0.16,0.16,1.0,8),M4(x,SIDE_H+0.5,RZ1+0.4),COL.yellow);st.box(x,SIDE_H+0.75,RZ1+0.4,0.34,0.12,0.34,COL.dark);
    addStatic(new Body({shape:'circle',r:0.18,x,z:RZ1+0.4,h:1,kind:'rail',static:true}));}}
  const free=x=>!gaps.some(g=>x>g[0]-3&&x<g[1]+3);
  const grid=(x0,step,fn)=>{for(let x=x0+Math.ceil((xa-x0)/step)*step;x<xb;x+=step)if(x>-XW+6&&x<XW-6&&free(x))fn(x);};
  grid(-XW+8,21,x=>addTree(x,RZ1+3.2,rand(0.85,1.15)));
  grid(-XW+30,44,x=>addLamp(x,RB1-0.9,Math.PI));
  grid(-XW+19,63,x=>{const st=LB('stat',x,RZ1+6);st.box(x,SIDE_H+0.45,RZ1+6.2,2.2,0.1,0.6,COL.bench);st.box(x,SIDE_H+0.78,RZ1+5.93,2.2,0.42,0.08,COL.bench);
    addStatic(new Body({shape:'box',hw:1.1,hl:0.35,x,z:RZ1+6.2,h:0.9,kind:'bench',static:true}));});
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
function newCtx(lod){return {lod,mbs:{},statics:[],lamps:[],ramps:[],props:[],pickups:[],shops:[],apts:[],extra:[],statTo:null};}
const inOldV=(i,j)=>i>=OI0&&i<=OI0+9&&j>=OI0&&j<OI0+9,inOldH=(i,j)=>i>=OI0&&i<OI0+9&&j>=OI0&&j<=OI0+9,inOldN=(i,j)=>i>=OI0&&i<=OI0+9&&j>=OI0&&j<=OI0+9;
const landB=(i,j)=>{const B=getBlock(i,j);return !!B&&B.land&&B.type!=='hill';};
function seeded(sd,fn){const R=Math.random;let st=sd>>>0||1;Math.random=()=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return st/4294967296;};try{return fn();}finally{Math.random=R;}}
function genRoads(Cq,lod){
  const {i0,j0}=Cq,iN=Math.min(NB,i0+CH-1),jN=Math.min(NB,j0+CH-1);
  // 도로 · 교차로 · 횡단보도 · 가로등 · 가로수
  for(let i=i0;i<=iN;i++)for(let j=j0;j<=jN;j++){
    const alt=(i+j)%2?14:-14;
    if(j<NB&&roadSeg(i,j,0,1)){const x=rc(i),zm=(rc(j)+rc(j+1))/2;
      if(!inOldV(i,j)){const za=rc(j)+ROAD/2,zb=rc(j+1)-ROAD/2;LB('road',x,(za+zb)/2).face(x-ROAD/2,0,zb,1,0,0,0,0,-1,ROAD,zb-za,WHITE,1/12,1/24,0,j*0.37);
        if(!lod){if(isLand(x+ROAD/2+0.7,zm+alt)||onDeck(x,zm+alt))addLamp(x+ROAD/2+0.7,zm+alt,-Math.PI/2);
          if(isLand(x-ROAD/2-0.7,zm-alt)||onDeck(x,zm-alt))addLamp(x-ROAD/2-0.7,zm-alt,Math.PI/2);
          if(i<NB&&hash2(i,j,21)<0.5){const bl=getBlock(i,j);if(bl&&(bl.type==='city'||bl.type==='tower'))addTree(x+ROAD/2+3.0,zm-alt*0.2,0.7);}}}
      else if(!lod){const a=i-OI0;   // 구도심 가장자리 도로의 바깥쪽 가로등
        if(a===9)addLamp(x+ROAD/2+0.7,zm+alt,-Math.PI/2);if(a===0)addLamp(x-ROAD/2-0.7,zm-alt,Math.PI/2);}}
    if(i<NB&&roadSeg(i,j,1,0)){const z=rc(j),xa=rc(i)+ROAD/2,len=PITCH-ROAD,old=inOldH(i,j),b=j-OI0;
      if(!old)LB('road',xa+len/2,z).face(xa,0,z-ROAD/2,0,0,1,1,0,0,ROAD,len,WHITE,1/12,1/24,0,i*0.53+j*0.21);
      if(!lod){const xm=(rc(i)+rc(i+1))/2;
        if(!old&&j!==RJ0&&isLand(xm-alt,z+ROAD/2+0.7))addLamp(xm-alt,z+ROAD/2+0.7,Math.PI);
        if((!old||b===0)&&isLand(xm+alt,z-ROAD/2-0.7))addLamp(xm+alt,z-ROAD/2-0.7,0);}}
    if(!nodeOK(i,j))continue;
    const old=inOldN(i,j),a=i-OI0,b=j-OI0;if(old&&a>0&&a<9&&b>0&&b<9)continue;
    const x=rc(i),z=rc(j),up=roadSeg(i,j,0,-1),dn=roadSeg(i,j,0,1),lf=roadSeg(i,j,-1,0),rt=roadSeg(i,j,1,0);
    if(!old){if(up&&dn&&!lf&&!rt&&j>RJ0&&j<=RJ1){LB('road',x,z).face(x-ROAD/2,0,z+ROAD/2,1,0,0,0,0,-1,ROAD,ROAD,WHITE,1/12,1/24,0,j*0.37+0.5);continue;}
      LB('inter',x,z).face(x-6,0,z+6,1,0,0,0,0,-1,12,12,WHITE,1/12,1/12,(i*0.31)%1,(j*0.47)%1);}
    if(lod)continue;
    const xm=LB('stat',x,z);
    const cu=up&&(!old||b===0)&&landB(i-1,j-1)&&landB(i,j-1),cd=dn&&(!old||b===9)&&landB(i-1,j)&&landB(i,j),cl=lf&&(!old||a===0)&&landB(i-1,j-1)&&landB(i-1,j),cr=rt&&(!old||a===9)&&landB(i,j-1)&&landB(i,j);
    for(let k=-5;k<=5;k++){const o=k*1.05;
      if(cu)xm.flat(x+o-0.35,z-ROAD/2-2.6,x+o+0.35,z-ROAD/2-0.4,0.02,COL.xwalk);
      if(cd)xm.flat(x+o-0.35,z+ROAD/2+0.4,x+o+0.35,z+ROAD/2+2.6,0.02,COL.xwalk);
      if(cl)xm.flat(x-ROAD/2-2.6,z+o-0.35,x-ROAD/2-0.4,z+o+0.35,0.02,COL.xwalk);
      if(cr)xm.flat(x+ROAD/2+0.4,z+o-0.35,x+ROAD/2+2.6,z+o+0.35,0.02,COL.xwalk);}
    if(cu)xm.flat(x+0.3,z-ROAD/2-3.1,x+ROAD/2-0.6,z-ROAD/2-2.8,0.021,COL.xwalk);
    if(cd)xm.flat(x-ROAD/2+0.6,z+ROAD/2+2.8,x-0.3,z+ROAD/2+3.1,0.021,COL.xwalk);
    if(cl)xm.flat(x-ROAD/2-3.1,z-ROAD/2+0.6,x-ROAD/2-2.8,z-0.3,0.021,COL.xwalk);
    if(cr)xm.flat(x+ROAD/2+2.8,z+0.3,x+ROAD/2+3.1,z+ROAD/2-0.6,0.021,COL.xwalk);
  }
}
function* chunkGen(Cq,lod){
  const {i0,j0}=Cq,iN=Math.min(NB,i0+CH-1),jN=Math.min(NB,j0+CH-1);
  seeded(hash2(Cq.ci,Cq.cj,35)*4294967296,()=>genRoads(Cq,lod));
  yield;
  // 블록
  for(let i=i0;i<=Math.min(iN,NB-1);i++)for(let j=j0;j<=Math.min(jN,NB-1);j++){const B=getBlock(i,j);if(!B||!B.land||B.old)continue;
    if(B.type==='hill'){if(B.hill.i0===i&&B.hill.j0===j){seeded(hash2(i,j,31)*4294967296,()=>genHill(B.hill));yield;}continue;}
    seed=(hash2(i,j,30)*4294967296)>>>0;seeded(hash2(i,j,32)*4294967296,()=>genLandBlock(B));yield;}
  // 한강: 북쪽 둑 방벽 · 남쪽 한강공원 · 다리
  const xa=Math.max(Cq.X0,-XW),xb=Math.min(Cq.X1,XW);
  if(lod)CUR.statTo='lod';
  if(RZ0>Cq.Z0&&RZ0<=Cq.Z1&&xb>xa){
    for(const [a,b] of runPieces(xa,xb,bridgeGaps(0.2))){const cx=(a+b)/2,hw=(b-a)/2;addStatic(new Body({shape:'box',hw,hl:0.6,x:cx,z:OE,h:1.2,kind:'rail',static:true}));barrierVis(cx,OE,hw,0.6);}
    seawall(xa,RZ0,xb,RZ0,0);addStatic(new Body({shape:'box',hw:(xb-xa)/2,hl:0.5,x:(xa+xb)/2,z:RZ0-0.5,y:BED_Y,h:-BED_Y,kind:'wall',static:true}));}
  if(RB1>Cq.Z0&&RB1<=Cq.Z1&&xb>xa){seeded(hash2(Cq.ci,7,33)*4294967296,()=>promenadeRange(xa,xb));if(lod)CUR.statTo='lod';seawall(xb,RZ1,xa,RZ1,SIDE_H+0.01);addStatic(new Body({shape:'box',hw:(xb-xa)/2,hl:0.5,x:(xa+xb)/2,z:RZ1+0.5,y:BED_Y,h:-BED_Y,kind:'wall',static:true}));}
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
  // 공사장 고깔 (가끔)
  if(!lod&&hash2(Cq.ci,Cq.cj,40)<0.35){const i=i0+Math.floor(hash2(Cq.ci,Cq.cj,41)*CH),j=j0+Math.floor(hash2(Cq.ci,Cq.cj,42)*CH),side=hash2(Cq.ci,Cq.cj,43)<0.5?1:-1;
    if(j<NB&&roadSeg(i,j,0,1)&&!inOldV(i,j)&&!(j>=RJ0&&j<=RJ1))for(let n=0;n<6;n++)addProp(n%3===2?'barrel':'cone',rc(i)+side*LANE*1.6,lerp(rc(j),rc(j+1),0.35+n*0.05));}
}
function genLandBlock(B){
  B.nShops=0;
  const {x0,z0,x1,z1}=B,st=LB('stat',B.cx,B.cz);
  const ix0=x0+3.5,iz0=z0+3.5,ix1=x1-3.5,iz1=z1-3.5,IW=ix1-ix0;
  st.face(x0,0,z1,1,0,0,0,1,0,BLOCK,SIDE_H,COL.curb);st.face(x1,0,z0,-1,0,0,0,1,0,BLOCK,SIDE_H,COL.curb);
  st.face(x1,0,z1,0,0,-1,0,1,0,BLOCK,SIDE_H,COL.curb);st.face(x0,0,z0,0,0,1,0,1,0,BLOCK,SIDE_H,COL.curb);
  st.flat(x0,z0,x1,z0+0.28,SIDE_H+0.004,COL.curbTop);st.flat(x0,z1-0.28,x1,z1,SIDE_H+0.004,COL.curbTop);st.flat(x0,z0+0.28,x0+0.28,z1-0.28,SIDE_H+0.004,COL.curbTop);st.flat(x1-0.28,z0+0.28,x1,z1-0.28,SIDE_H+0.004,COL.curbTop);
  const sd=LB('side',B.cx,B.cz),s4=1/2.6;const sideFlat=(a0,b0,a1,b1)=>sd.face(a0,SIDE_H,b1,1,0,0,0,0,-1,a1-a0,b1-b0,WHITE,s4,s4,a0*s4,-b1*s4);
  if(B.type==='city'||B.type==='tower'||B.type==='tower63'||B.type==='supertall')sideFlat(x0+0.28,z0+0.28,x1-0.28,z1-0.28);
  else{sideFlat(x0+0.28,z0+0.28,x1-0.28,iz0);sideFlat(x0+0.28,iz1,x1-0.28,z1-0.28);sideFlat(x0+0.28,iz0,ix0,iz1);sideFlat(ix1,iz0,x1-0.28,iz1);}
  if(B.type==='city')genCityBlock(B,st,ix0,iz0,ix1,iz1);
  else if(B.type==='villa')genVilla(B,st,ix0,iz0,ix1,iz1);
  else if(B.type==='apt')genApt(B,st,ix0,iz0,ix1,iz1);
  else if(B.type==='tower'||B.type==='tower63'||B.type==='supertall')genTower(B,st,ix0,iz0,ix1,iz1);
  else if(B.type==='lot')genLot(B,st,ix0,iz0,ix1,iz1);
  else genPark(B,st,ix0,iz0,ix1,iz1,IW);
}
const gunLo={};GQ=0.45;for(const k in GUNS){const mb=new MB();GUNS[k](mb);gunLo[k]=mb;}GQ=1;
// ---- 결과 묶기 ----
function packMB(mb,tr){const o={p:new Float32Array(mb.p),n:new Float32Array(mb.n),c:new Float32Array(mb.c),u:new Float32Array(mb.u)};if(mb.e)o.e=new Float32Array(mb.e);
  let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;const P=o.p;for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}
  const cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;let r2=0;for(let i=0;i<P.length;i+=3){const dx=P[i]-cx,dy=P[i+1]-cy,dz=P[i+2]-cz,d=dx*dx+dy*dy+dz*dz;if(d>r2)r2=d;}
  o.bs=[cx,cy,cz,Math.sqrt(r2)];tr.push(o.p.buffer,o.n.buffer,o.c.buffer,o.u.buffer);if(o.e)tr.push(o.e.buffer);return o;}
self.onmessage=e=>{const m=e.data;
  if(m.t==='init'){for(const [n,ex] of m.layers)LAYERS[n]={extra:ex};location.hash=m.hash||'';self.postMessage({t:'ready'});return;}
  if(m.t!=='gen')return;
  const t0=performance.now();const Cq=getChunk(m.ci,m.cj);const ctx=newCtx(m.lod);ctx.shopsOut=[];CUR=ctx;ramps.length=0;
  try{const g=chunkGen(Cq,m.lod);while(!g.next().done);}
  catch(err){CUR=null;self.postMessage({t:'err',id:m.id,msg:String(err&&err.stack||err)});return;}
  CUR=null;
  const tr=[],layers={};for(const n in ctx.mbs){const mb=ctx.mbs[n];if(mb&&mb.p.length)layers[n]=packMB(mb,tr);}
  const shops=ctx.shopsOut.map(([S,M])=>{const G=S.gmb;S.P=S.toL=null;S.mb=S.gmb=null;const o={S,M:packMB(M,tr)};if(G)o.G=packMB(G,tr);return o;});
  const slots=[];for(let i=Cq.i0;i<Math.min(NB,Cq.i0+CH);i++)for(let j=Cq.j0;j<Math.min(NB,Cq.j0+CH);j++){const B=getBlock(i,j);if(B&&B.slots)slots.push([i,j,B.slots]);}
  for(const x of ctx.extra)if(x.t==='fountain')tr.push(x.pos.buffer,x.uv.buffer,x.ph.buffer);
  self.postMessage({t:'done',id:m.id,ci:m.ci,cj:m.cj,lod:m.lod,layers,statics:ctx.statics,lamps:ctx.lamps,ramps:ctx.ramps,props:ctx.props,pickups:ctx.pickups,apts:ctx.apts,extra:ctx.extra,shops,slots,ms:performance.now()-t0},tr);
};
