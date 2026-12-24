// 会場・台・ラケット・カメラ
import * as T from 'three';import {CFG} from './cfg.js?v=2026-12-24b';
const {w:TW,l:TL,net:NH,floor:FL}=CFG.table;
export const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t};
export function makeStage(canvas){
  const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
  const S=new T.Scene();S.background=new T.Color(0x10163a);S.fog=new T.Fog(0x10163a,7,17);const cam=new T.PerspectiveCamera(50,1,.1,40);
  S.add(new T.HemisphereLight(0xcfe0ff,0x7a4a3a,1.25));const key=new T.DirectionalLight(0xfff1da,2.5);key.position.set(1.6,6,2.6);key.target.position.set(0,0,-.5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-2.6,right:2.6,top:3,bottom:-3,near:1,far:12});key.shadow.bias=-.0006;key.shadow.normalBias=.02;S.add(key,key.target);
  const rim=new T.DirectionalLight(0x7fa8ff,1.3);rim.position.set(-3,3,-6);S.add(rim);const flash=new T.PointLight(0xffc46a,0,4,1.6);S.add(flash);
  const std=(c,r=.7,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,...o}),add=(geo,m,x,y,z,p=S)=>{const q=new T.Mesh(geo,m);q.position.set(x,y,z);p.add(q);return q},box=(a,b,c)=>new T.BoxGeometry(a,b,c);
  // 床（赤いマット）
  const fl=add(new T.PlaneGeometry(24,24),std(0xffffff,.92,{map:tex(512,512,(c,w,h)=>{c.fillStyle='#c4493a';c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){c.fillStyle=`rgba(${Math.random()<.5?'255,220,190':'70,10,10'},${Math.random()*.07})`;c.fillRect(Math.random()*w,Math.random()*h,3,3)}},[8,8])}),0,FL,0);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;
  const mat=add(new T.PlaneGeometry(6.4,9.6),std(0xffffff,.9,{map:tex(512,768,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,40,w/2,h/2,h*.6);g.addColorStop(0,'#d2563f');g.addColorStop(1,'#a33a34');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#ffffffcc';c.lineWidth=6;c.strokeRect(16,16,w-32,h-32)})}),0,FL+.004,0);mat.rotation.x=-Math.PI/2;mat.receiveShadow=true;
  // 台
  const tb=new T.Group();S.add(tb);const top=add(box(TW*2,.045,TL*2),[std(0x16356f),std(0x16356f),std(0xffffff,.55,{map:tex(512,920,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1d5fb4');g.addColorStop(1,'#1f6fcf');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){c.fillStyle=`rgba(255,255,255,${Math.random()*.03})`;c.fillRect(Math.random()*w,Math.random()*h,2,2)}c.fillStyle='#fff';const e=9;c.fillRect(0,0,w,e);c.fillRect(0,h-e,w,e);c.fillRect(0,0,e,h);c.fillRect(w-e,0,e,h);c.fillRect(w/2-2,0,4,h)})}),std(0x16356f),std(0xf4f6ff),std(0xf4f6ff)],0,-.0225,0,tb);top.castShadow=top.receiveShadow=true;
  const leg=std(0x27304f,.5);for(const x of[-.6,.6])for(const z of[-1.05,1.05]){const q=add(box(.06,.72,.06),leg,x,-.4,z,tb);q.castShadow=true}for(const z of[-1.05,1.05])add(box(1.2,.05,.05),leg,0,-.45,z,tb);
  // ネット
  const nm=new T.MeshBasicMaterial({map:tex(512,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#e8efff';c.lineWidth=1.6;for(let x=0;x<=w;x+=8){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(let y=0;y<=h;y+=8){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}}),transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false});
  add(new T.PlaneGeometry(TW*2+.28,NH),nm,0,NH/2,0,tb);add(box(TW*2+.28,.016,.008),std(0xffffff,.6),0,NH,0,tb);for(const x of[-1,1]){const q=add(box(.022,NH+.05,.03),leg,x*(TW+.14),NH/2-.02,0,tb);q.castShadow=true}
  // まわりの看板
  const pal=['#27408f','#e0533f','#1c8a7a','#f0a52a'],W=['ナイスラリー！','ピンポン','がんばれー！','カーブ！'];
  const mk=(i)=>std(0xffffff,.75,{map:tex(512,192,(c,w,h)=>{c.fillStyle=pal[i%4];c.fillRect(0,0,w,h);c.fillStyle='#ffffff22';c.beginPath();c.moveTo(0,h);c.lineTo(w*.4,0);c.lineTo(w*.62,0);c.lineTo(w*.22,h);c.fill();c.fillStyle='#fff';c.font='700 66px "BIZ UDPGothic",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(W[i%4],w/2,h/2+4)})}),mats=[0,1,2,3].map(mk),bg=box(1.5,.56,.06);
  for(let i=-3;i<=3;i++){const q=add(bg,mats[(i+7)%4],i*1.56,FL+.28,-4.3);q.castShadow=true}for(const s of[-1,1])for(let i=0;i<5;i++){const q=add(bg,mats[(i+(s>0?2:1))%4],s*3.5,FL+.28,-3.5+i*1.56);q.rotation.y=-s*Math.PI/2}
  // 観客（うしろと左右の段）。まとめて1回で描く
  const seats=[],row=(z,y,n,ang,cx)=>{for(let i=0;i<n;i++){const u=(i-(n-1)/2)*.62+(Math.random()-.5)*.16;seats.push(ang?{x:cx,y,z:-3+u+.9,r:ang}:{x:u,y,z,r:0})}};
  const st=std(0x232c5e,.9);for(let r=0;r<5;r++){const y=FL+.42+r*.46,z=-5.1-r*.72;row(z,y,15+r,0,0);add(box(14,.46,.74),st,0,y-.62+.16,z);for(const s of[-1,1]){row(0,y,9,-s*Math.PI/2,s*(4.4+r*.72));add(box(.74,.46,8),st,s*(4.4+r*.72),y-.46,-2)}}
  const N=seats.length,cols=[0xffd24a,0xffffff,0xff9d5c,0xff8fb0,0x9be07a,0x84c8ff,0xd9b28a,0xc9a0ff];
  const face=tex(256,128,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);const X=w*.25;c.fillStyle='#22202a';for(const s of[-1,1]){c.beginPath();c.ellipse(X+s*11,h*.47,4,6,0,0,7);c.fill()}c.fillStyle='#ff8f8f';for(const s of[-1,1]){c.beginPath();c.ellipse(X+s*20,h*.57,5,3.5,0,0,7);c.fill()}c.fillStyle='#c2452f';c.beginPath();c.ellipse(X,h*.6,5,6,0,0,7);c.fill()});
  const bodyI=new T.InstancedMesh(new T.SphereGeometry(.25,12,9),new T.MeshLambertMaterial({color:0xffffff}),N),headI=new T.InstancedMesh(new T.SphereGeometry(.2,16,12),new T.MeshLambertMaterial({map:face}),N),C=new T.Color(),m4=new T.Matrix4(),q4=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),SC=new T.Vector3(1,1.12,.9),O1=new T.Vector3(1,1,1);
  seats.forEach((s,i)=>{s.ph=Math.random()*9;s.a=.6+Math.random()*.6;C.setHex(cols[Math.random()*cols.length|0]).multiplyScalar(.56);headI.setColorAt(i,C);C.setHex([0x3d63c9,0xd84c43,0x2f9a77,0xf0b23a,0xffffff,0x7b52b8][Math.random()*6|0]).multiplyScalar(.5);bodyI.setColorAt(i,C)});bodyI.frustumCulled=headI.frustumCulled=false;S.add(bodyI,headI);
  function crowd(t,h){for(let i=0;i<N;i++){const s=seats[i],j=Math.max(0,Math.sin(t*(5+h*4)*s.a+s.ph))*(.015+h*.2*s.a);E.set(0,s.r,Math.sin(t*2.2+s.ph)*(.05+h*.12));q4.setFromEuler(E);V.set(s.x,s.y+j,s.z);m4.compose(V,q4,SC);bodyI.setMatrixAt(i,m4);V.y+=.36;m4.compose(V,q4,O1);headI.setMatrixAt(i,m4)}bodyI.instanceMatrix.needsUpdate=headI.instanceMatrix.needsUpdate=true}crowd(0,0);
  // 天井のライト
  const gl=tex(128,128,(c)=>{const g=c.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffffff99');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)});
  for(let i=-3;i<=3;i++){const s=new T.Sprite(new T.SpriteMaterial({map:gl,color:0xfff0cc,fog:false,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));s.position.set(i*1.7,3.6-Math.abs(i)*.12,-8.6);s.scale.setScalar(1.5);S.add(s)}
  const wall=add(new T.PlaneGeometry(26,9),new T.MeshBasicMaterial({fog:false,map:tex(8,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0c1130');g.addColorStop(.55,'#22307a');g.addColorStop(1,'#1b2354');c.fillStyle=g;c.fillRect(0,0,w,h)})}),0,2.8,-9.2);wall.renderOrder=-1;
  function resize(){const w=innerWidth,h=canvas.clientHeight||innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,w*h>700000?1.5:2));R.setSize(w,h,false);const a=w/h;cam.aspect=a;
    // 打つ面の左右 ±hw が必ず入るように画角を決める。縦に長いほど少し上から見る
    const tall=T.MathUtils.clamp((.75-a)/.3,0,1);cam.position.set(0,1.62+tall*.34,3.72+tall*.12);cam.lookAt(0,.06-tall*.02,-.05+tall*.12);
    const d=Math.hypot(cam.position.z-1.6,cam.position.y-.2),hw=.92,v=2*Math.atan(hw/d/a);cam.fov=Math.max(T.MathUtils.radToDeg(v),a>1?39:44);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
  resize();return{R,S,cam,flash,crowd,resize,glow:gl}}
export function makeRacket(front,back){const g=new T.Group(),w=new T.MeshStandardMaterial({color:0xd9a566,roughness:.6}),r=.1;
  const disc=(R,h,m,z)=>{const q=new T.Mesh(new T.CylinderGeometry(R,R,h,40),m);q.rotation.x=Math.PI/2;q.position.z=z;q.scale.set(1,1,1.08);q.castShadow=true;g.add(q);return q};
  disc(r,.014,w,0);const f=new T.MeshStandardMaterial({color:front,roughness:.45}),b=new T.MeshStandardMaterial({color:back,roughness:.45});disc(r*.965,.008,f,.011);disc(r*.965,.008,b,-.011);
  const nk=new T.Mesh(new T.CylinderGeometry(.018,.05,.07,16),w);nk.scale.z=.35;nk.position.y=-r-.018;nk.rotation.z=Math.PI;g.add(nk);const h=new T.Mesh(new T.CapsuleGeometry(.02,.1,6,12),new T.MeshStandardMaterial({color:0x7a4526,roughness:.7}));h.scale.z=.8;h.position.y=-r-.095;h.castShadow=true;g.add(h);
  g.mats=[w,f,b,h.material];return g}
const BA=new T.Vector3(),BB=new T.Vector3(),BD=new T.Vector3(),UP=new T.Vector3(0,1,0);
// tip=ラケットの先の向き、face=こちら向きの面の向き。持ち手は先の反対（体のほう）に来る
const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),M=new T.Matrix4();
export function orient(obj,tip,face){Y.copy(tip).normalize();Z.copy(face).addScaledVector(Y,-face.dot(Y)).normalize();X.crossVectors(Y,Z);obj.quaternion.setFromRotationMatrix(M.makeBasis(X,Y,Z))}
// 自分の手と前うで（画面の下からのびる）
export function makeArm(){const g=new T.Group(),skin=new T.MeshStandardMaterial({color:0xeab28a,roughness:.65}),sleeve=new T.MeshStandardMaterial({color:0x2458c8,roughness:.8});
  const cyl=(r1,r2,m)=>{const q=new T.Mesh(new T.CylinderGeometry(r1,r2,1,14),m);q.castShadow=true;g.add(q);return q},ball=(r,m,s)=>{const q=new T.Mesh(new T.SphereGeometry(r,14,12),m);if(s)q.scale.set(...s);q.castShadow=true;g.add(q);return q};
  const fist=ball(.036,skin,[1,1.15,1]),wrist=cyl(.024,.031,skin),elbow=ball(.031,skin),fore=cyl(.036,.072,sleeve),thumb=ball(.017,skin,[1,1.6,1]);
  const seg=(q,a,b)=>{BD.subVectors(b,a);const l=BD.length();q.position.copy(a).addScaledVector(BD,.5);q.scale.set(1,l,1);q.quaternion.setFromUnitVectors(UP,BD.normalize())};
  g.set=(hand,tip,from)=>{fist.position.copy(hand);fist.quaternion.setFromUnitVectors(UP,BB.copy(tip).normalize());thumb.position.copy(hand).addScaledVector(BB,.045);thumb.position.z+=.02;thumb.quaternion.copy(fist.quaternion);
    BA.copy(from).sub(hand);const l=BA.length();BA.divideScalar(l);const el=BB.copy(hand).addScaledVector(BA,Math.min(.17,l*.4));elbow.position.copy(el);seg(wrist,hand,el);seg(fore,el,from)};
  return g}
