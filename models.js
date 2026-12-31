/* ===== 造形ツール ===== */
const V2=(x,y)=>new THREE.Vector2(x,y);
const lathe=(pts,m,par,x=0,y=0,z=0,seg=20)=>mesh(new THREE.LatheGeometry(pts.map(p=>V2(p[0],p[1])),seg),m,par,x,y,z);
function plate(pts,depth,m,par,x=0,y=0,z=0){
  const g=new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>V2(p[0],p[1]))),{depth,bevelThickness:depth*.4,bevelSize:.025,bevelSegments:2});
  g.translate(0,0,-depth/2);return mesh(g,m,par,x,y,z);
}
const group=(par,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);par.add(g);return g};
const unit=new THREE.CylinderGeometry(.8,1,1,10),Y=V(0,1,0);
function limb(m,par,r){const o=mesh(unit,m,par);o.set=(a,b)=>{const d=b.clone().sub(a);o.position.copy(a).add(b).multiplyScalar(.5);o.scale.set(r,d.length(),r);o.quaternion.setFromUnitVectors(Y,d.normalize())};return o}
function leg(par,x,hipY,len,r,m){
  const hip=group(par,x,hipY,0),h=len/2;
  lathe([[0,-h],[r*.7,-h],[r*1.1,-h*.5],[r*1.25,-h*.2],[r,0],[0,.02]],m,hip);
  const knee=group(hip,0,-h,0);mesh(ball(r*.85),gold,knee,0,0,r*.2);
  lathe([[0,-h],[r*.6,-h],[r*.55,-h*.8],[r,-h*.3],[r*.7,0],[0,0]],m,knee);
  plate([[-r,0],[r,0],[r*.7,r*.8],[-r*.7,r*.8]],r*2.6,m,knee,0,-h,r*.5);
  return{hip,knee};
}
function cape(par,w,h,m,y,z){const g=new THREE.PlaneGeometry(w,h,10,14);g.translate(0,-h/2,0);
  const p=g.attributes.position;for(let i=0;i<p.count;i++){const d=-p.getY(i)/h;p.setX(i,p.getX(i)*(.65+d*.55));if(d>.98)p.setY(i,p.getY(i)+Math.random()*.3)}
  const o=mesh(g,m,par,0,y,z);o.base=p.array.slice();o.h=h;return o}
function flutter(c,t,v){const p=c.geometry.attributes.position,b=c.base;for(let i=0;i<p.count;i++){const d=-b[i*3+1]/c.h;p.setZ(i,-d*d*(.2+v*.12)+Math.sin(t*(3+v)+b[i*3]*5+d*6)*.09*d+Math.cos(b[i*3]*9)*.06*d)}p.needsUpdate=true;c.geometry.computeVertexNormals()}
const cloth=mat(0x3c080d,{side:THREE.DoubleSide,roughness:1}),leather=mat(0x2a1c14),hood=mat(0x1d1b20,{side:THREE.DoubleSide});
/* ===== 狩人 ===== */
body.children.forEach(o=>{if(o.isMesh)o.visible=false});arc.visible=false;
lathe([[0,-.3],[.27,-.28],[.2,-.02],[.3,.25],[.33,.42],[.14,.55],[0,.56]],leather,body);
lathe([[.34,-.55],[.22,-.1],[.21,0]],hood,body);
lathe([[.22,-.04],[.235,0],[.22,.05]],gold,body);
mesh(ball(.17),mat(0x8d6a55),body,0,.7,.02);
mesh(new THREE.SphereGeometry(.24,20,14,2.2,5.03),hood,body,0,.72,0);
lathe([[.42,.34],[.3,.52],[.14,.62]],hood,body);
const hl=[leg(body,-.14,-.15,.75,.11,leather),leg(body,.14,-.15,.75,.11,leather)];
const hcape=cape(body,.7,1.15,cloth,.5,-.27);
const qv=group(body,.16,.2,-.38);qv.rotation.z=-.5;lathe([[0,-.4],[.09,-.4],[.12,.3],[.13,.33]],leather,qv);
for(let i=0;i<5;i++)mesh(box(.03,.3,.08),cloth,qv,(i-2)*.035,.45,Math.sin(i*2)*.04);
const bc=new THREE.CatmullRomCurve3([V(0,.6,-.25),V(0,.52,-.08),V(0,.3,.14),V(0,0,.06),V(0,-.3,.14),V(0,-.52,-.08),V(0,-.6,-.25)]);
mesh(new THREE.TubeGeometry(bc,40,.028,8),mat(0x6b4a24,{metalness:.4}),bow);mesh(cyl(.045,.045,.2),leather,bow,0,0,.06);
const hand=[limb(leather,body,.09),limb(leather,body,.08),limb(leather,body,.075)];
/* ===== 灰の騎士 ===== */
boss.traverse(o=>{if(o.isMesh&&o!==head)o.visible=false});head.material=new THREE.MeshBasicMaterial({visible:false});head.children.forEach(o=>o.visible=false);
arm.children.forEach(o=>o.visible=false);
lathe([[0,1.35],[.62,1.38],[.45,1.75],[.55,2.0],[.92,2.45],[.85,2.75],[.35,2.95],[0,2.96]],armor,boss).scale.z=.75;
for(let i=0;i<3;i++)lathe([[.66-i*.01,1.5-i*.17],[.5,1.68-i*.17]],iron,boss).scale.z=.8;
plate([[0,-.45],[.28,.05],[0,.35],[-.28,.05]],.1,gold,boss,0,2.35,.66);
lathe([[.55,1.45],[.75,.75],[.8,.6]],mat(0x24181a,{side:THREE.DoubleSide}),boss).scale.z=.7;
[-1,1].forEach(s=>{const sh=group(boss,s*.93,2.72,0);sh.rotation.z=-s*.35;
  for(let i=0;i<3;i++)lathe([[.52-i*.04,-.14-i*.17],[.45-i*.04,.06-i*.17],[.22,.24-i*.17],[0,.28-i*.17]],i?iron:armor,sh);
  for(let i=-1;i<2;i++)plate([[-.08,0],[.08,0],[s*.1,.5-Math.abs(i)*.15]],.04,gold,sh,s*.12,.2,i*.22)});
const helm=group(head);
lathe([[.3,-.42],[.4,-.3],[.44,0],[.42,.22],[.26,.42],[0,.52]],armor,helm);
mesh(box(.5,.06,.12),new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.6,.3)}),helm,0,.02,.4);
plate([[-.05,-.38],[.05,-.38],[.04,.5],[0,.65],[-.04,.5]],.05,gold,helm,0,0,.44);
for(let i=0;i<9;i++){const a=i/9*6.283;const s=plate([[-.07,0],[.07,0],[0,i%2?.3:.5]],.03,gold,helm,Math.sin(a)*.36,.28,Math.cos(a)*.36);s.rotation.order='YXZ';s.rotation.set(.3,a,0)}
const bl=[leg(boss,-.42,1.42,1.42,.25,armor),leg(boss,.42,1.42,1.42,.25,armor)];
const bcape=cape(boss,1.7,2.6,cloth,2.85,-.66);
const la=group(boss,1.1,2.55,0);lathe([[0,-.75],[.16,-.72],[.24,-.2],[.18,0],[0,0]],armor,la);const fore=group(la,0,-.75,0);fore.rotation.x=-.5;lathe([[0,-.8],[.2,-.75],[.27,-.6],[.15,0],[0,0]],iron,fore);mesh(ball(.2),armor,fore,0,-.85,0);
limb(armor,arm,.2).set(V(0,0,0),V(.12,-.25,.55));limb(iron,arm,.24).set(V(.12,-.25,.55),V(0,0,1));mesh(ball(.23),armor,arm,0,0,1.02);
const sword=group(arm,0,0,1);sword.rotation.z=Math.PI/2;
const flat=(pts,d,m)=>{const o=plate(pts,d,m,sword);o.rotation.x=Math.PI/2;return o};
flat([[-.2,.3],[.2,.3],[.16,1.2],[.25,2.5],[0,3.2],[-.25,2.5],[-.16,1.2]],.05,bladeM);
flat([[-.55,.34],[-.2,.18],[0,.26],[.2,.18],[.55,.34],[.2,.34],[0,.42],[-.2,.34]],.1,gold);
flat([[-.06,-.4],[.06,-.4],[.06,.25],[-.06,.25]],.06,leather);mesh(ball(.11),gold,sword,0,0,-.45);
/* ===== 闘技場 ===== */
scene.children.forEach(o=>{if(o.isMesh&&o.material===stone&&/Cylinder|Box/.test(o.geometry.type))o.visible=false});
function column(x,z,h,r){const g=new THREE.CylinderGeometry(r*.88,r,h,48,6),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const px=p.getX(i),pz=p.getZ(i),a=Math.atan2(pz,px),k=1-.09*Math.abs(Math.sin(a*8));p.setX(i,px*k);p.setZ(i,pz*k);if(p.getY(i)>h/2-.01)p.setY(i,p.getY(i)+Math.sin(a*3+x)*.3+Math.sin(a*7+z)*.18)}
  g.computeVertexNormals();mesh(g,stone,scene,x,h/2,z);
  lathe([[0,0],[r*1.5,0],[r*1.5,.25],[r*1.2,.35],[r*1.25,.55],[r,.7]],stone,scene,x,0,z,8)}
function boulder(x,z,s){const g=new THREE.IcosahedronGeometry(s,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V().fromBufferAttribute(p,i),k=1+.28*Math.sin(v.x*11+v.y*7)*Math.cos(v.z*9);p.setXYZ(i,v.x*k,v.y*k*.6,v.z*k)}g.computeVertexNormals();mesh(g,stone,scene,x,s*.35,z).rotation.y=rnd(0,6)}
pillars.filter(c=>c.h>1).forEach(c=>{column(c.x,c.z,c.h,.95);for(let i=0;i<6;i++)boulder(c.x+rnd(-2.2,2.2),c.z+rnd(-2.2,2.2),rnd(.2,.6))});
for(let i=0;i<20;i++){const a=i/20*6.283;column(Math.cos(a)*22.6,Math.sin(a)*22.6,i%3?6:rnd(2,4.5),.75);
  if(i%3==1){const m=a+Math.PI/20,s=new THREE.Shape();s.moveTo(-3.9,0);s.lineTo(-3.9,1);s.quadraticCurveTo(-3,3.6,0,4.4);s.quadraticCurveTo(3,3.6,3.9,1);s.lineTo(3.9,0);s.lineTo(3,0);s.quadraticCurveTo(2.4,2.5,0,3.4);s.quadraticCurveTo(-2.4,2.5,-3,0);
    const o=mesh(new THREE.ExtrudeGeometry(s,{depth:.8,bevelSize:.1,bevelThickness:.1}),stone,scene,Math.cos(m)*22.4,6,Math.sin(m)*22.4);o.rotation.y=-m-Math.PI/2}}
[1,3,5,7].forEach(i=>{const a=i*Math.PI/4,x=Math.cos(a)*19,z=Math.sin(a)*19,g=group(scene,x,0,z);g.lookAt(0,0,0);
  mesh(box(2,1,2),stone,g,0,.5,0);lathe([[0,1],[.9,1],[.6,2.2],[.55,3.2],[.7,3.5],[.3,3.8],[0,3.8]],stone,g);lathe([[.42,3.6],[.45,4],[.3,4.35],[0,4.5]],stone,g,0,0,0,8);
  plate([[-.1,1.2],[.1,1.2],[.14,3],[.5,3.05],[.5,3.2],[-.5,3.2],[-.5,3.05],[-.14,3]],.14,iron,g,0,0,.75);pillars.push({x,z,r:1.2,h:4.5})});
for(let i=0;i<26;i++){const a=rnd(0,6.283),r=rnd(10,20),g=group(scene,Math.cos(a)*r,0,Math.sin(a)*r);g.rotation.set(rnd(-.3,.3),rnd(0,6),rnd(-.3,.3));
  plate([[0,-.2],[.09,.1],[.07,1],[.3,1.05],[.3,1.12],[.04,1.12],[.04,1.45],[-.04,1.45],[-.04,1.12],[-.3,1.12],[-.3,1.05],[-.07,1],[-.09,.1]],.04,iron,g)}
/* ===== 追加システム ===== */
let focus=0,ult=false,lockOn=false,st0={t:0,hit:0,head:0},rains=[],noteT=0,bob=0,cool=5,done=false;
const say=s=>{$('note').textContent=s;noteT=2};
const o_reset=reset;reset=()=>{o_reset();rains.forEach(r=>r.o.forEach(m=>scene.remove(m)));rains=[];focus=0;ult=lockOn=done=false;st0={t:0,hit:0,head:0};cool=5;boss.position.y=0};
const o_hurt=hurt;hurt=n=>{if(mode=='play'&&P.roll>.4&&!P.just){P.just=true;P.st=100;focus=Math.min(100,focus+20);stop=.35;sfx.full();say('見切り');return}o_hurt(n)};
const o_dmg=damageBoss;damageBoss=n=>{
  if(mode!='play')return;
  if(n>3){focus=Math.min(100,focus+n/5);const p=head.getWorldPosition(V()).project(camera),d=document.createElement('div');d.className='dm';d.textContent=Math.round(n);d.style.left=(p.x+1)/2*innerWidth+rnd(-25,25)+'px';d.style.top=(1-p.y)/2*innerHeight+'px';document.body.append(d);setTimeout(()=>d.remove(),800)}
  o_dmg(n)};
const o_strike=strikeArrow;strikeArrow=(a,part,p)=>{st0.hit++;if(part=='head')st0.head++;o_strike(a,part,p);if(a.ult){spark(p,0xfff0b0,60,11,2,1);shake=.9;stop=.25;B.cd=0;stagger();damageBoss(130)}};
const o_shoot=shoot;shoot=()=>{const n=arrows.length;o_shoot();if(ult&&arrows.length>n){const a=arrows[n];a.ult=true;a.o.scale.set(3,3,2);a.v.multiplyScalar(1.3);ult=false;focus=0;sfx.slam()}};
bossAt=p=>{if(p.distanceTo(head.getWorldPosition(hp3))<.52)return'head';const y=p.y-boss.position.y;return y>0&&y<3&&Math.hypot(p.x-boss.position.x,p.z-boss.position.z)<.9?'body':null};
function useUlt(){if(mode=='play'&&!paused&&focus>=100){ult=true;sfx.bell(523);say('流星の一矢')}}
function useLock(){if(mode=='play'&&!paused){lockOn=!lockOn;say(lockOn?'注視':'注視解除')}}
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code=='KeyF')useUlt();if(e.code=='KeyQ')useLock()});
[['固定',useLock,'right:208px;bottom:100px'],['奥義',useUlt,'right:200px;bottom:170px']].forEach(([t,f,s])=>{const d=document.createElement('div');d.className='tb';d.textContent=t;d.style.cssText=s;d.addEventListener('pointerdown',f);pad.append(d)});
$('menu').children[1].innerHTML+='<br>'+(mobile?'固定':'Q')+'：騎士を注視　'+(mobile?'奥義':'F')+'：金の気力が満ちたら流星の一矢<br>攻撃の直前に転がると「見切り」';
function walk(legs,ph,amp){legs.forEach((l,i)=>{const s=Math.sin(ph+i*Math.PI);l.hip.rotation.x=s*amp;l.knee.rotation.x=Math.max(0,-Math.cos(ph+i*Math.PI))*amp*1.4})}
const o_player=updatePlayer;updatePlayer=dt=>{
  const prev=hero.position.clone();P.dist=P.dist||5;if(P.roll<=0)P.just=false;
  if(lockOn&&mode=='play'){const d=boss.position.clone().sub(hero.position),k=Math.min(1,dt*7),w=Math.atan2(-d.x,-d.z)-yaw;if(charge<0&&!aim){yaw+=Math.atan2(Math.sin(w),Math.cos(w))*k;pitch=lerp(pitch,.02,k)}}
  o_player(dt);
  const v=prev.distanceTo(hero.position)/Math.max(dt,.001);bob+=v*dt*1.7;walk(hl,bob,P.roll>0?1.2:Math.min(.7,v*.12));flutter(hcape,clock,v*.5);
  const c=Math.max(0,charge),g=V(-.36,.3,.45);
  hand[0].set(V(-.28,.42,0),g);const elbow=V(.4+c*.1,.3,.2-c*.35),pull=V(-.34,.3,.3-c*.4);
  hand[1].set(V(.28,.42,0),elbow);hand[2].set(elbow,c?pull:V(.34,-.05,.1));
};
const o_boss=updateBoss;updateBoss=dt=>{
  const prev=boss.position.clone(),d=prev.distanceTo(hero.position);
  if(mode=='play'){
    st0.t+=dt;cool-=dt;
    if(B.s=='idle'&&B.t<=dt&&cool<=0){
      cool=B.rage?5:8;sfx.tell();
      if(B.rage&&Math.random()<.5){B.s='rain';B.t=1.6;say('剣の雨')
        for(let i=0;i<9;i++){const p=hero.position.clone().add(V(i?rnd(-6,6):0,0,i?rnd(-6,6):0));
          const ring_=mesh(new THREE.RingGeometry(1.1,1.35,28),new THREE.MeshBasicMaterial({color:0xff3020,side:THREE.DoubleSide}),scene,p.x,.05,p.z);ring_.rotation.x=-Math.PI/2;
          const s=sword.clone();s.position.set(p.x,30,p.z);s.rotation.set(Math.PI/2,0,0);scene.add(s);rains.push({o:[ring_,s],t:1.1+i*.16,p,hit:false})}
      }else{B.s='leap';B.t=1.2;B.from=prev.clone();B.to=hero.position.clone().setY(0)}
    }
  }
  if(mode=='play'&&(B.s=='leap'||B.s=='rain')){
    B.t-=dt;B.cd-=dt;if(B.burn>0){B.burn-=dt;damageBoss(9*dt)}
    if(B.s=='leap'){
      const k=clamp(1-B.t/1.2,0,1);boss.position.lerpVectors(B.from,B.to,k);boss.position.y=Math.sin(k*Math.PI)*6;arm.rotation.x=k<.7?-2.1:.7;
      boss.rotation.y=Math.atan2(B.to.x-B.from.x,B.to.z-B.from.z)||0;
      if(B.t<=0){boss.position.y=0;sfx.slam();shake=.8;spark(boss.position.clone().setY(.2),0xff7a30,60,10);if(hero.position.distanceTo(boss.position)<4)hurt(34);B.s='recover';B.t=1.3}
    }else{arm.rotation.x=lerp(arm.rotation.x,-2.4,dt*6);if(B.t<=0){B.s='recover';B.t=.8}}
  }else{if(B.s!='leap')boss.position.y=0;o_boss(dt)}
  const v=Math.hypot(boss.position.x-prev.x,boss.position.z-prev.z)/Math.max(dt,.001);
  walk(bl,clock*(B.rage?7:5),Math.min(.55,v*.18));flutter(bcape,clock,Math.min(6,v));
  la.rotation.x=lerp(la.rotation.x,B.s=='wind'?-1.1:Math.sin(clock*2)*.08,Math.min(1,dt*6));
  rains=rains.filter(r=>{r.t-=dt;const s=r.o[1];s.position.y=r.t>.25?14:Math.max(1.2,r.t*56);
    if(r.t<=0&&!r.hit){r.hit=true;r.o[0].visible=false;spark(r.p.clone().setY(.2),0xffa040,18,6);sfx.hit();shake=Math.max(shake,.25);if(hero.position.distanceTo(r.p)<1.4)hurt(20)}
    if(r.t<-.8){r.o.forEach(m=>scene.remove(m));return false}return true});
  noteT-=dt;if(noteT<=0)$('note').textContent='';
  $('fg').firstChild.style.width=focus+'%';
  if(mode=='win'&&!done){done=true;const t=Math.round(st0.t),rank=t<90&&P.hp>50?'S':t<180?'A':'B';say(`討伐時間 ${t}秒　命中 ${st0.hit}　頭部 ${st0.head}　評価 ${rank}`);noteT=1e9}
};
reset();mode='title';
