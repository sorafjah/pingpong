// 球・影・落ちる場所のしるし・線（軌跡）・火花
import * as T from 'three';import {CFG} from './cfg.js?v=2026-12-24a';import {tex} from './stage.js?v=2026-12-24a';
const {w:TW,l:TL,floor:FL}=CFG.table,R=CFG.ball.r;
export const COL={flat:0xffffff,curve:0xff4fb0,top:0xff9a2e,back:0x4fd8ff};
export const kindOf=b=>Math.abs(b.curve)>.3?'curve':b.top>.6&&b.pow>.12?'top':b.back>.5?'back':'flat';
class Ribbon{constructor(S,n,w){this.n=n;this.w=w;this.p=[];this.g=new T.BufferGeometry();this.pos=new Float32Array(n*6);this.col=new Float32Array(n*8);const ix=[];for(let i=0;i<n-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}this.g.setIndex(ix);this.g.setAttribute('position',new T.BufferAttribute(this.pos,3));this.g.setAttribute('color',new T.BufferAttribute(this.col,4));this.m=new T.Mesh(this.g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));this.m.frustumCulled=false;this.m.renderOrder=5;S.add(this.m)}
  add(x,y,z,t,c,a,w=1,cut=false){this.p.push({x,y,z,t,r:c.r,g:c.g,b:c.b,a,w,cut});if(this.p.length>this.n)this.p.shift()}
  draw(t,life,cam){const p=this.p;while(p.length&&t-p[0].t>life)p.shift();const L=p.length,d=new T.Vector3(),e=new T.Vector3(),s=new T.Vector3();
    for(let i=0;i<L;i++){const q=p[i],a=p[Math.max(0,i-1)],b=p[Math.min(L-1,i+1)];d.set(b.x-a.x,b.y-a.y,b.z-a.z);e.set(cam.position.x-q.x,cam.position.y-q.y,cam.position.z-q.z);s.crossVectors(d,e);const l=s.length()||1,k=Math.pow(1-(t-q.t)/life,.7),w=this.w*q.w*(.25+.75*k)/l;const j=i*6,c=i*8;this.pos[j]=q.x+s.x*w;this.pos[j+1]=q.y+s.y*w;this.pos[j+2]=q.z+s.z*w;this.pos[j+3]=q.x-s.x*w;this.pos[j+4]=q.y-s.y*w;this.pos[j+5]=q.z-s.z*w;const al=q.cut?0:q.a*k;for(let m=0;m<2;m++){this.col[c+m*4]=q.r;this.col[c+m*4+1]=q.g;this.col[c+m*4+2]=q.b;this.col[c+m*4+3]=al}}
    this.g.setDrawRange(0,Math.max(0,L-1)*6);this.g.attributes.position.needsUpdate=this.g.attributes.color.needsUpdate=true}
  clear(){this.p.length=0}}
export function makeFx(S,glow){
  const ball=new T.Mesh(new T.SphereGeometry(R,24,18),new T.MeshStandardMaterial({roughness:.4,emissive:0xffffff,emissiveIntensity:.28,map:tex(128,64,(c,w,h)=>{c.fillStyle='#fffdf6';c.fillRect(0,0,w,h);c.fillStyle='#ff8a3c';c.fillRect(0,h*.4,w,h*.2)})}));S.add(ball); // 帯で回転が見える
  const halo=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xfff2a0,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));halo.scale.setScalar(.3);S.add(halo);
  const flat=(t,o,r)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t,transparent:true,opacity:o,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;m.renderOrder=r;S.add(m);return m};
  const shT=tex(64,64,c=>{const g=c.createRadialGradient(32,32,4,32,32,31);g.addColorStop(0,'#000');g.addColorStop(.55,'#000000c0');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(0,0,64,64)}),ringT=tex(128,128,c=>{c.strokeStyle='#fff';c.lineWidth=9;c.beginPath();c.arc(64,64,56,0,7);c.stroke();c.fillStyle='#ffffff3c';c.beginPath();c.arc(64,64,52,0,7);c.fill()});
  const sh=flat(shT,.5,2),mark=flat(ringT,0,1),mark2=flat(ringT,0,1);const rip=[0,1,2].map(()=>{const m=flat(ringT,0,3);m.k=9;return m});let ri=0;
  const main=new Ribbon(S,150,.02),hel=new Ribbon(S,150,.0065),c0=new T.Color();let ph=0;
  // 光（星）
  const burst=tex(256,256,c=>{c.translate(128,128);const g=c.createRadialGradient(0,0,4,0,0,60);g.addColorStop(0,'#fff');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(-128,-128,256,256);c.fillStyle='#fff';for(let i=0;i<14;i++){c.rotate(Math.PI/7);const l=i%2?72:122;c.beginPath();c.moveTo(-5,0);c.lineTo(0,-l);c.lineTo(5,0);c.fill()}});
  const add=(m,s)=>{const q=new T.Sprite(new T.SpriteMaterial({map:m,transparent:true,opacity:0,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,toneMapped:false}));q.k=9;q.s=s;q.renderOrder=8;S.add(q);return q};const bs=[add(burst,1),add(burst,1)],gs=[add(glow,1),add(glow,1)];let bi=0;
  const SN=90,sg=new T.BufferGeometry(),sp=new Float32Array(SN*3),sc=new Float32Array(SN*4),sd=[];for(let i=0;i<SN;i++)sd.push({l:0});sg.setAttribute('position',new T.BufferAttribute(sp,3));sg.setAttribute('color',new T.BufferAttribute(sc,4));const sm=new T.Points(sg,new T.PointsMaterial({size:.05,map:glow,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));sm.frustumCulled=false;S.add(sm);let si=0;
  const F={ball,
    hit(e){const k=bi++%2,p=e.pow,c=COL[kindOf(e)];const g=gs[k];g.position.set(e.x,e.y,e.z);g.material.color.setHex(c);g.k=0;g.s=.35+p*.9;if(p>.55){const b=bs[k];b.position.copy(g.position);b.material.color.setHex(c===0xffffff?0xffe08a:c);b.material.rotation=Math.random()*6;b.k=0;b.s=.5+p*.9}F.sparks(e.x,e.y,e.z,4+p*26|0,c,.6+p*2)},
    sparks(x,y,z,n,c,v){c0.setHex(c);for(let i=0;i<n;i++){const o=sd[si++%SN],a=Math.random()*6.28,u=Math.random()*2-1,q=Math.sqrt(1-u*u)*v*(.4+Math.random()*.6);Object.assign(o,{x,y,z,vx:Math.cos(a)*q,vy:u*v*.7+.5,vz:Math.sin(a)*q,l:1,r:c0.r,g:c0.g,b:c0.b})}},
    bounce(e){const m=rip[ri++%3];m.position.set(e.x,.004,e.z);m.k=0;m.material.color.setHex(Math.abs(e.curve)>.3?COL.curve:0xffffff)},
    clear(){main.clear();hel.clear()},
    update(sim,t,dt,cam){const b=sim.ball,K=kindOf(b),live=b.live;ball.position.set(b.x,b.y,b.z);ball.scale.setScalar(1.08+Math.max(0,.5-b.z)*.13);ball.visible=sim.phase!=='over';
      if(live){ball.rotation.y+=b.curve*dt*26;ball.rotation.x+=(b.vz*6+(b.top-b.back)*(b.by?18:-18))*dt}else ball.rotation.set(.3,t*1.5,.4);
      const on=Math.abs(b.x)<TW&&Math.abs(b.z)<TL,h=b.y-(on?0:FL),s=.085+Math.min(.09,h*.07);sh.position.set(b.x,(on?0:FL)+.007,b.z);sh.scale.set(s,s,1);sh.material.opacity=.62-Math.min(.35,h*.3);sh.visible=ball.visible&&(on?b.y>-.02:true);
      // 相手の球が落ちる場所
      let o=0;const P=sim.plan;if(P&&P.land&&b.by===1&&!b.fault&&sim.phase==='rally'){const l=P.land.t-sim.t;if(l>-.12){o=Math.min(1,(sim.t-sim.shotT)*7)*(l<0?1+l/.12:1);mark.position.set(P.land.x,.005,P.land.z);mark2.position.copy(mark.position);mark.scale.setScalar(.17);const q=.17+Math.max(0,l)*.42;mark2.scale.set(q,q,1);const c=COL[K];mark.material.color.setHex(c);mark2.material.color.setHex(c)}}mark.material.opacity=o*.95;mark2.material.opacity=o*.45;
      if(live&&sim.phase!=='over'&&sim.stop<=0&&!b.floor){c0.setHex(COL[K]);if(K==='flat')c0.setHex(0xdfeaff);const w=K==='curve'?1.5:.8+b.pow*.7;main.add(b.x,b.y,b.z,t,c0,K==='flat'?.5+b.pow*.3:.95,w);
        if(K==='curve'){ph+=dt*34*Math.sign(b.curve);const r=.05;hel.add(b.x+Math.cos(ph)*r,b.y+Math.sin(ph)*r,b.z,t,c0.clone().lerp(new T.Color(1,1,1),.55),.95)}else hel.add(b.x,b.y,b.z,t,c0,0,1,true)}
      main.draw(t,K==='curve'?1.05:.42+b.pow*.25,cam);hel.draw(t,1.05,cam);
      halo.position.copy(ball.position);halo.material.opacity+=((sim.hittable()?.75:0)-halo.material.opacity)*Math.min(1,dt*20);halo.scale.setScalar(.24+Math.sin(t*22)*.02);
      for(const m of rip){m.k+=dt*3.6;const k=Math.min(1,m.k);m.scale.setScalar(.06+k*.22);m.material.opacity=(1-k)*.75}
      for(const q of bs){q.k+=dt*4.6;const k=Math.min(1,q.k);q.scale.setScalar(q.s*(.45+k*.75));q.material.opacity=(1-k)**1.5}for(const q of gs){q.k+=dt*5;const k=Math.min(1,q.k);q.scale.setScalar(q.s*(.6+k*.7));q.material.opacity=(1-k)*.9}
      for(let i=0;i<SN;i++){const q=sd[i];if(q.l>0){q.l-=dt*2.4;q.vy-=4*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt}const a=Math.max(0,q.l);sp[i*3]=q.x||0;sp[i*3+1]=a?q.y:-9;sp[i*3+2]=q.z||0;sc[i*4]=q.r;sc[i*4+1]=q.g;sc[i*4+2]=q.b;sc[i*4+3]=a}sg.attributes.position.needsUpdate=sg.attributes.color.needsUpdate=true}};
  return F}
