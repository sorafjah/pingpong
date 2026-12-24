// 相手のキャラ。ぴよ・パンダは sorafjah/threejs のモデルを動かせる形に組みなおし、とらは同じ骨組みで新しく作成
import * as T from 'three';
const M=(c,r=.7,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:0,...o});
const sp=(r,m,p,s=[1,1,1],w=24)=>{const q=new T.Mesh(new T.SphereGeometry(r,w,Math.round(w*.75)),m);q.position.set(...p);q.scale.set(...s);q.castShadow=true;return q};
const DK=M(0x1c1c22,.35),WH=new T.MeshBasicMaterial({color:0xffffff});
function base(){const g=new T.Group(),body=new T.Group(),head=new T.Group();g.add(body);body.add(head);return{g,body,head,eyes:[]}}
function eye(c,x,y,z,r,white){const e=new T.Group();e.position.set(x,y,z);if(white)e.add(sp(r*1.65,M(0xffffff,.35),[0,0,-.01],[1,1,.5],16));e.add(sp(r,DK,[0,0,white?.022:0],[1,1.12,.6],14));e.add(sp(r*.32,WH,[r*.3,r*.42,(white?.022:0)+r*.56],[1,1,.5],8));c.head.add(e);c.eyes.push(e)}
function band(c,R,y,col,z=0){const b=new T.Mesh(new T.TorusGeometry(R,.035,8,40),M(col,.8));b.rotation.x=Math.PI/2+.12;b.scale.set(1,1,1.5);b.position.set(0,y,z);c.head.add(b);
  for(const s of[-1,1]){const t=new T.Mesh(new T.BoxGeometry(.07,.26,.02),M(col,.8));t.position.set(s*.06,y-.12,z-R-.03);t.rotation.set(.35,0,s*.3);c.head.add(t)}}
function piyo(){const c=base(),Y=M(0xf8c63f),L=M(0xfadc55),O=M(0xf58d1f);
  c.body.add(sp(.55,Y,[0,.75,0]));c.head.position.set(0,1.35,.08);c.head.add(sp(.42,Y,[0,0,0]));eye(c,-.16,.07,.365,.055);eye(c,.16,.07,.365,.055);
  const bk=new T.Mesh(new T.ConeGeometry(.095,.2,14),O);bk.position.set(0,-.05,.44);bk.rotation.x=1.7;c.head.add(bk);
  for(const s of[-1,1]){c.head.add(sp(.07,M(0xff9a8a,.9),[s*.27,-.06,.31],[1,.65,.4],12));c.body.add(sp(.13,O,[s*.2,.25,.08],[.9,.35,1.3],12));c.head.add(sp(.05,L,[s*.05,.44,0],[.8,2,.8],10))}
  c.head.add(sp(.05,L,[0,.47,0],[.8,2.4,.8],10));c.body.add(sp(.17,L,[0,.62,-.5],[1,.6,1.5],12));band(c,.41,.17,0xff5c8a);
  c.arm=L;c.armR=.1;c.sh=[.45,.92,.12];c.scale=.8;return c}
function panda(){const c=base(),W=M(0xfaf7f2,.85),B=M(0x33333a,.65);
  c.body.add(sp(.56,W,[0,.62,0],[1.06,1,.98]));for(const s of[-1,1])c.body.add(sp(.17,B,[s*.24,.12,.08],[1,.9,1.25],14));
  c.body.add(sp(.5,B,[0,.88,0],[1.04,.42,.98]));c.head.position.set(0,1.3,.06);c.head.add(sp(.45,W,[0,0,0]));
  for(const s of[-1,1]){c.head.add(sp(.17,B,[s*.32,.37,-.02],[1,1.05,.62],18));const p=sp(.15,B,[s*.17,.03,.36],[.8,1.2,.42],18);p.rotation.set(-.15,0,s*.5);c.head.add(p);eye(c,s*.17,.05,.41,.047,true);c.head.add(sp(.085,M(0xff9fb6,.9),[s*.3,-.1,.33],[1,.72,.35],12))}
  c.head.add(sp(.06,DK,[0,-.06,.44],[1.5,1,.9],12));c.head.add(sp(.05,M(0x7a3a45),[0,-.17,.42],[1.3,.5,.6],12));band(c,.44,.2,0x2f7fe0);
  c.arm=B;c.armR=.105;c.sh=[.46,.9,.1];c.scale=.84;return c}
function tora(){const c=base(),O=M(0xf39a2e,.8),W=M(0xfff3df,.85),B=M(0x38281f,.7);
  c.body.add(sp(.56,O,[0,.62,0],[1.05,1.02,.96]));c.body.add(sp(.43,W,[0,.6,.17],[.95,1,.96]));for(const s of[-1,1])c.body.add(sp(.17,O,[s*.24,.12,.08],[1,.9,1.25],14));
  c.head.position.set(0,1.32,.06);c.head.add(sp(.46,O,[0,0,0],[1.06,1,1]));
  for(const s of[-1,1]){c.head.add(sp(.16,O,[s*.33,.35,-.02],[1,1,.6],18));c.head.add(sp(.1,W,[s*.33,.34,.06],[1,1,.4],14));c.head.add(sp(.15,W,[s*.09,-.14,.36],[1,.8,.7],16));eye(c,s*.18,.05,.405,.052,true);
    const br=new T.Mesh(new T.CapsuleGeometry(.018,.12,4,8),B);br.position.set(s*.19,.175,.415);br.rotation.z=Math.PI/2+s*.32;c.head.add(br); // きりっとした まゆ
    for(const[y,l]of[[-.02,.13],[-.12,.11]]){const q=new T.Mesh(new T.CapsuleGeometry(.024,l,4,8),B);q.position.set(s*.42,y,.17);q.rotation.set(0,s*-1.0,Math.PI/2);c.head.add(q)}
    for(const y of[.5,.68,.86]){const q=new T.Mesh(new T.CapsuleGeometry(.03,.17,4,8),B);const R=Math.sqrt(Math.max(0,.56**2-(y-.62)**2));q.position.set(s*R*.96,y,.18);q.rotation.set(0,s*-1.25,Math.PI/2);c.body.add(q)}}
  c.head.add(sp(.058,M(0xe5707a,.5),[0,-.055,.46],[1.4,.9,.8],12));for(const x of[-.09,0,.09]){const q=new T.Mesh(new T.CapsuleGeometry(.022,.1,4,8),B);q.position.set(x,.4-Math.abs(x)*.5,.24);q.rotation.x=-.95;c.head.add(q)}
  band(c,.46,.27,0xe23b3b,-.01);c.arm=O;c.armR=.11;c.sh=[.46,.92,.1];c.scale=.88;return c}
export const NAMES=['ぴよ','パンダ','とら'];
export function makeChar(i){const c=[piyo,panda,tora][i]();c.g.scale.setScalar(c.scale);c.g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  // うで：肩からラケットの柄まで のびる
  c.armM=new T.Mesh(new T.CylinderGeometry(c.armR*.72,c.armR*.95,1,14),c.arm);c.hand=sp(c.armR*.98,c.arm,[0,0,0],[1,1,1],14);c.joint=sp(c.armR*.98,c.arm,[0,0,0],[1,1,1],14);c.armM.castShadow=true;
  c.off=new T.Group();c.off.add(sp(c.armR/c.scale*.85,c.arm,[0,-.32,.05],[1,1,1],14));const a=new T.Mesh(new T.CapsuleGeometry(c.armR/c.scale*.8,.2,6,12),c.arm);a.position.y=-.16;a.castShadow=true;c.off.add(a);c.body.add(c.off);
  c.group=new T.Group();c.group.add(c.g,c.armM,c.hand,c.joint);return c}
const A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3(),UP=new T.Vector3(0,1,0);
// x=体の位置 hx,hy,hz=ラケットの柄 mood: 0ふつう 1よろこぶ -1がっかり
export function poseChar(c,t,x,vx,H,side,mood,mt){const s=c.scale,g=c.g,hop=mood>0?Math.abs(Math.sin(mt*9))*.2:Math.abs(Math.sin(t*5.2))*.022+Math.min(1,Math.abs(vx))*Math.abs(Math.sin(t*13))*.035;
  g.position.set(x,-.76+hop,-1.98);g.rotation.set(mood<0?.22:.05,0,-vx*.07);c.head.rotation.set(mood<0?.45:0,mood<0?Math.sin(mt*5)*.35:0,mood>0?Math.sin(mt*9)*.15:0);
  const bl=(t%3.7)<.12?.1:1;for(const e of c.eyes)e.scale.y=mood<0?.35:bl;
  A.set(side*c.sh[0]*s,c.sh[1]*s,c.sh[2]*s).applyEuler(g.rotation).add(g.position);B.copy(H);D.subVectors(B,A);const l=D.length();c.armM.position.copy(A).addScaledVector(D,.5);c.armM.scale.set(1,l,1);c.armM.quaternion.setFromUnitVectors(UP,D.normalize());c.hand.position.copy(B);c.joint.position.copy(A);
  c.off.position.set(-side*c.sh[0],c.sh[1],c.sh[2]);c.off.rotation.set(-.5,0,-side*(mood>0?2.5+Math.sin(mt*14)*.3:.5))}
