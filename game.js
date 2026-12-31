const $=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),clamp=THREE.MathUtils.clamp,lerp=THREE.MathUtils.lerp;
/* ===== 音 ===== */
let ac,master,nbuf;
function initAudio(){
  if(ac){ac.resume();return}
  ac=new (window.AudioContext||window.webkitAudioContext)();
  master=ac.createGain();master.gain.value=.6;master.connect(ac.destination);
  nbuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  [55,55.6,82.4].forEach(f=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.035;o.connect(g);g.connect(master);o.start()});
}
function env(node,vol,dur,att){
  const g=ac.createGain(),t=ac.currentTime;
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  node.connect(g);g.connect(master);node.start(t);node.stop(t+dur+.05);
}
function tone(f1,f2,dur,type,vol,att=.005){
  if(!ac)return;const o=ac.createOscillator(),t=ac.currentTime;o.type=type;
  o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);env(o,vol,dur,att);
}
function noise(f1,f2,dur,vol,type='bandpass',att=.005){
  if(!ac)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),t=ac.currentTime;s.buffer=nbuf;f.type=type;f.Q.value=2;
  f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+dur);s.connect(f);
  const g=ac.createGain();g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  f.connect(g);g.connect(master);s.start(t);s.stop(t+dur+.05);
}
const sfx={
  creak:c=>{tone(70+c*90+rnd(0,25),55+c*70,.07,'sawtooth',.07);noise(500+c*900,400,.06,.12)},
  full:()=>{tone(880,880,.5,'sine',.16);tone(1320,1320,.6,'sine',.1)},
  shoot:c=>{tone(220,60,.15,'triangle',.3);noise(3500,500,.25+c*.2,.25+c*.25)},
  hit:head=>{tone(150,35,.35,'sine',.8);noise(900,100,.25,.6,'lowpass');if(head){tone(1760,600,.4,'square',.12);noise(5000,2000,.2,.35)}},
  slash:()=>{noise(300,2600,.3,.55,'bandpass',.12);tone(110,45,.3,'sawtooth',.2)},
  tell:()=>{tone(620,930,.45,'triangle',.09,.3)},
  slam:()=>{tone(90,25,.8,'sine',.9);noise(600,60,.7,.7,'lowpass')},
  hurt:()=>{tone(200,50,.3,'sawtooth',.35);noise(700,100,.3,.5,'lowpass')},
  roll:()=>noise(700,200,.3,.25,'lowpass',.08),
  heal:()=>[330,415,494].forEach(f=>tone(f,f*1.02,1,'sine',.09,.3)),
  bell:f=>[1,2.01,2.76].forEach((m,i)=>tone(f*m,f*m*.99,3.5-i,'sine',.3/(i+1)))
};
/* ===== シーン ===== */
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x14141a);scene.fog=new THREE.FogExp2(0x14141a,.028);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,200);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
scene.add(new THREE.HemisphereLight(0x8890a8,0x241a16,.72));
scene.add(new THREE.AmbientLight(0xcbd5e6,.12));
const moon=new THREE.DirectionalLight(0xb9c4e0,1.05);moon.position.set(-14,26,10);moon.castShadow=true;
Object.assign(moon.shadow.camera,{left:-26,right:26,top:26,bottom:-26});moon.shadow.mapSize.set(2048,2048);scene.add(moon);
const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...o});
function mesh(geo,m,parent=scene,x=0,y=0,z=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,s=10)=>new THREE.CylinderGeometry(a,b,h,s),ball=r=>new THREE.SphereGeometry(r,12,10);
const cv=document.createElement('canvas');cv.width=cv.height=512;const cx=cv.getContext('2d');
cx.fillStyle='#19181a';cx.fillRect(0,0,512,512);
for(let y=0;y<8;y++)for(let x=-1;x<8;x++){const l=rnd(48,78)|0;cx.fillStyle=`rgb(${l},${l-3},${l-5})`;cx.fillRect(x*64+(y%2)*32+2,y*64+2,60,60)}
for(let i=0;i<5000;i++){cx.fillStyle=Math.random()<.5?'#0004':'#fff1';cx.fillRect(rnd(0,512),rnd(0,512),rnd(1,3),rnd(1,3))}
const tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(4,4);
tex.encoding=THREE.sRGBEncoding;
mesh(new THREE.CircleGeometry(30,64),mat(0xffffff,{map:tex})).rotation.x=-Math.PI/2;
const stone=mat(0x5a5652),iron=mat(0x35353c,{metalness:.7,roughness:.45}),gold=mat(0x9a7a32,{metalness:.8,roughness:.35}),crimson=mat(0x4a0b10),dark=mat(0x17151a);
const ring=mesh(new THREE.TorusGeometry(21.6,.35,6,80),stone);ring.rotation.x=Math.PI/2;
const pillars=[];
for(let i=0;i<20;i++){
  const a=i/20*Math.PI*2,h=rnd(2,9),x=Math.cos(a)*22.6,z=Math.sin(a)*22.6;
  mesh(cyl(.8,1,h),stone,scene,x,h/2,z);mesh(box(2.3,.6,2.3),stone,scene,x,.3,z);
}
[[8,8],[-9,7],[-7,-10],[10,-6]].forEach(([x,z])=>{
  const h=rnd(2.5,5);mesh(cyl(.9,1.1,h,9),stone,scene,x,h/2,z);pillars.push({x,z,r:1.15,h});
  for(let i=0;i<5;i++)mesh(box(rnd(.3,1),rnd(.2,.6),rnd(.3,1)),stone,scene,x+rnd(-2,2),.15,z+rnd(-2,2)).rotation.set(rnd(0,1),rnd(0,3),rnd(0,1));
});
const fires=[[11.7,11.7],[-11.7,11.7],[11.7,-11.7],[-11.7,-11.7]].map(([x,z])=>{
  mesh(cyl(.7,.4,.7),iron,scene,x,.35,z);
  const f=mesh(new THREE.ConeGeometry(.45,1.3,7),new THREE.MeshBasicMaterial({color:0xff7a1e,transparent:true,opacity:.85}),scene,x,1.3,z);f.castShadow=false;
  const l=new THREE.PointLight(0xff6a20,1.6,18,1.6);l.position.set(x,2,z);scene.add(l);
  pillars.push({x,z,r:.8,h:1});return{f,l,x,z};
});
/* ===== 粒子 ===== */
const parts=[],pgeo=box(.09,.09,.09);
function spark(p,color,n,spd=5,grav=9,life=.6){
  const m=new THREE.MeshBasicMaterial({color});
  for(let i=0;i<n;i++){const o=new THREE.Mesh(pgeo,m);o.position.copy(p);scene.add(o);
    parts.push({o,v:V(rnd(-1,1),rnd(-.3,1),rnd(-1,1)).multiplyScalar(spd),g:grav,t:life*rnd(.5,1)})}
}
/* ===== プレイヤー ===== */
const hero=new THREE.Group(),body=new THREE.Group();scene.add(hero);hero.add(body);body.position.y=.9;
mesh(cyl(.25,.48,1.05),dark,body,0,-.05,0);mesh(ball(.24),dark,body,0,.68,0);mesh(new THREE.ConeGeometry(.3,.45,8),crimson,body,0,.9,-.04);
mesh(box(.7,1.1,.08),crimson,body,0,-.05,-.36).rotation.x=.18;
[-.17,.17].forEach(x=>mesh(box(.18,.5,.2),iron,body,x,-.65,0));
const bow=new THREE.Group();body.add(bow);bow.position.set(-.36,.3,.45);
const arc=mesh(new THREE.TorusGeometry(.65,.035,6,24,2.2),gold,bow,0,0,-.55);arc.rotation.order='YXZ';arc.rotation.set(0,-Math.PI/2,-1.1);
const sgeo=new THREE.BufferGeometry().setFromPoints([V(0,.58,-.25),V(0,0,-.25),V(0,-.58,-.25)]);
bow.add(new THREE.Line(sgeo,new THREE.LineBasicMaterial({color:0xd8d0bf})));
const TYPES=[{n:'通常矢',i:'➶',c:0xd8c9a0,m:1},{n:'炎矢',i:'🔥',c:0xff6a1a,m:1.6},{n:'雷矢',i:'⚡',c:0x8fd0ff,m:1.3}];
function makeArrow(t){
  const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:TYPES[t].c});
  mesh(box(.035,.035,1),m,g);mesh(box(.1,.1,.16),m,g,0,0,.55).rotation.z=.78;mesh(box(.18,.02,.2),m,g,0,0,-.45);
  return g;
}
let nocked=makeArrow(0);bow.add(nocked);
const glow=new THREE.PointLight(0xffc860,0,4);bow.add(glow);
/* ===== ボス ===== */
const boss=new THREE.Group();boss.rotation.order='YXZ';scene.add(boss);
const armor=mat(0x55545a,{metalness:.65,roughness:.5,emissive:0});
[-.45,.45].forEach(x=>mesh(box(.5,1.4,.55),armor,boss,x,.7,0));
mesh(cyl(.85,.55,1.5,8),armor,boss,0,2.1,0);mesh(box(1.1,.2,.8),gold,boss,0,1.4,0);
[-.95,.95].forEach(x=>mesh(ball(.45),armor,boss,x,2.7,0));
mesh(box(1.5,2.2,.1),crimson,boss,0,1.7,-.75).rotation.x=.14;
const head=mesh(ball(.42),armor,boss,0,3.3,.05);
mesh(box(.5,.07,.1),new THREE.MeshBasicMaterial({color:0xffb43a}),head,0,0,.39);
[-.3,.3].forEach(x=>mesh(new THREE.ConeGeometry(.1,.6,6),gold,head,x,.45,0).rotation.z=-x);
const arm=new THREE.Group();arm.position.set(-1,2.5,.1);arm.rotation.order='YXZ';boss.add(arm);
mesh(box(.3,.3,1.1),armor,arm,0,0,.5);mesh(box(.8,.14,.14),gold,arm,0,0,1.1);
const bladeM=mat(0x8a8a94,{metalness:.8,roughness:.3,emissive:0});mesh(box(.09,.32,2.8),bladeM,arm,0,0,2.55);
/* ===== 状態 ===== */
let P,B,arrows=[],waves=[],mode='title',paused=true,stop=0,shake=0,yaw=0,pitch=0,charge=-1,aim=false,creakT=0,clock=0;
const keys={};
function reset(){
  arrows.forEach(a=>scene.remove(a.o));waves.forEach(w=>scene.remove(w.o));arrows=[];waves=[];
  P={hp:100,st:100,delay:0,roll:0,dir:V(),flask:3,drink:0,healed:false,inv:0,type:0,ammo:[Infinity,8,5]};
  B={hp:1000,s:'idle',t:1.8,atk:'',step:0,hit:false,dir:V(),go:0,cd:0,burn:0,rage:false};
  hero.position.set(0,0,12);boss.position.set(0,0,-6);boss.rotation.set(0,0,0);arm.rotation.set(.9,0,0);
  yaw=0;pitch=-.05;charge=-1;aim=false;stop=shake=0;mode='play';
  $('big').style.opacity=0;$('retry').style.display='none';$('blag').style.width='100%';
  setType(0);
}
function setType(t){
  P.type=t;bow.remove(nocked);nocked=makeArrow(t);bow.add(nocked);
  $('items').innerHTML=TYPES.map((a,i)=>`<div class="slot ${i==t?'on':''}"><span>${a.i}</span>${i+1} ${a.n}<br>${i?P.ammo[i]:'∞'}</div>`).join('')+`<div class="slot"><span>⚱</span>R 灰瓶<br>${P.flask}</div>`;
}
/* ===== 入力 ===== */
function lock(){try{const r=renderer.domElement.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function play(){initAudio();$('menu').style.display='none';paused=false;lock()}
function pause(){paused=true;aim=false;charge=-1;for(const k in keys)keys[k]=false;$('menu').style.display='flex';$('start').textContent='戦いに戻る'}
$('start').onclick=()=>{if(mode=='title')reset();play()};
$('retry').onclick=()=>{reset();play()};
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&mode=='play'&&!paused)pause()});
addEventListener('blur',()=>{if(mode=='play'&&!paused)pause()});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(paused||mode!='play')return;const s=aim?.0012:.0025;yaw-=e.movementX*s;pitch=clamp(pitch-e.movementY*s,-.8,.8)});
addEventListener('mousedown',e=>{
  if(paused||mode!='play'||e.target.tagName=='BUTTON')return;
  if(!document.pointerLockElement)lock();
  if(e.button==2)aim=true;
  if(e.button==0&&P.roll<=0&&P.drink<=0&&P.st>5&&P.ammo[P.type]>0){charge=0;creakT=0}
});
addEventListener('mouseup',e=>{if(e.button==2)aim=false;if(e.button==0&&charge>=0&&!paused)shoot()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('keydown',e=>{
  if(e.code=='Space')e.preventDefault();
  if(e.code=='Escape'&&mode=='play'&&!paused)return pause();
  if(paused||mode!='play'||e.repeat)return;
  keys[e.code]=true;
  const n=['Digit1','Digit2','Digit3'].indexOf(e.code);
  if(n>=0){charge=-1;setType(n)}
  if(e.code=='KeyR'&&P.flask>0&&P.drink<=0&&P.roll<=0&&P.hp<100){P.flask--;P.drink=1.2;P.healed=false;charge=-1;sfx.heal();setType(P.type)}
  if(e.code=='Space'&&P.roll<=0&&P.st>10){
    P.st=Math.max(0,P.st-22);P.delay=.7;P.roll=.55;charge=-1;P.drink=0;
    P.dir=moveDir();if(!P.dir.lengthSq())P.dir.set(-Math.sin(yaw),0,-Math.cos(yaw));
    sfx.roll();
  }
});
const down=k=>keys[k]?1:0;
function moveDir(){
  const f=down('KeyW')-down('KeyS'),r=down('KeyD')-down('KeyA');
  return V(-Math.sin(yaw)*f+Math.cos(yaw)*r,0,-Math.cos(yaw)*f-Math.sin(yaw)*r).normalize();
}
/* ===== 射撃と判定 ===== */
const look=()=>V(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
const hp3=V();
function bossAt(p){
  if(p.distanceTo(head.getWorldPosition(hp3))<.52)return'head';
  if(p.y>0&&p.y<3&&Math.hypot(p.x-boss.position.x,p.z-boss.position.z)<.9)return'body';
  return null;
}
const blocked=p=>p.y<0||pillars.some(c=>p.y<c.h&&Math.hypot(p.x-c.x,p.z-c.z)<c.r-.1);
function shoot(){
  const c=charge;charge=-1;
  if(c<.15||P.ammo[P.type]<=0)return;
  const rd=look(),target=V();
  for(let d=camera.position.distanceTo(hero.position);d<60;d+=.2){target.copy(camera.position).addScaledVector(rd,d);if(bossAt(target)||blocked(target))break}
  const o=makeArrow(P.type),from=bow.getWorldPosition(V()),full=c>=1,speed=26+c*40+(full?12:0);
  o.position.copy(from);scene.add(o);
  arrows.push({o,v:target.sub(from).normalize().multiplyScalar(speed),c,type:P.type,life:3});
  P.ammo[P.type]--;P.st=Math.max(0,P.st-6);P.delay=.5;sfx.shoot(c);setType(P.type);
}
function damageBoss(n){
  B.hp=Math.max(0,B.hp-n);
  if(B.hp<=0&&mode=='play'){finish('win')}
}
function stagger(){
  if(B.cd>0||mode!='play')return;
  B.s='stagger';B.t=2;B.cd=6;bladeM.emissive.setHex(0);sfx.bell(440);
}
function strikeArrow(a,part,p){
  const head_=part=='head',full=a.c>=1;
  const dmg=(12+a.c*30+(full?14:0))*TYPES[a.type].m*(head_?2.2:1)*(B.s=='stagger'?1.3:1);
  spark(p,head_?0xffd35a:0x8a1016,head_?30:14,head_?8:5);
  if(a.type){spark(p,TYPES[a.type].c,18,6,2)}
  stop=head_?.16:.05+a.c*.04;shake=Math.max(shake,head_?.5:.12+a.c*.18);sfx.hit(head_);
  if(a.type==1)B.burn=4;
  if((head_&&a.c>=.6)||(a.type==2&&full))stagger();
  damageBoss(dmg);
}
function hurt(n){
  if(P.inv>0||mode!='play'||(P.roll>.12&&P.roll<.52))return;
  P.hp=Math.max(0,P.hp-n);P.inv=.6;P.drink=0;charge=-1;shake=.6;stop=.08;sfx.hurt();$('hurt').style.opacity=1;
  spark(hero.position.clone().setY(1.2),0x9a0a10,16);
  if(P.hp<=0)finish('dead');
}
function finish(m){
  mode=m;charge=-1;aim=false;
  const b=$('big');b.textContent=m=='win'?'ENEMY FELLED':'YOU DIED';b.style.color=m=='win'?'#e8c16a':'#a3121a';b.style.opacity=1;
  sfx.bell(m=='win'?262:98);
  setTimeout(()=>{if(mode==m){$('retry').style.display='block';document.exitPointerLock()}},1800);
}
/* ===== ボスAI ===== */
function wind(atk,time,step=0){B.s='wind';B.atk=atk;B.t=B.full=time*(B.rage?.8:1);B.step=step;B.hit=false;sfx.tell()}
function rest(t){B.s='idle';B.t=t*(B.rage?.6:1)}
function updateBoss(dt){
  const bp=boss.position,to=hero.position.clone().sub(bp).setY(0),d=to.length();
  B.cd-=dt;
  if(B.burn>0){B.burn-=dt;damageBoss(9*dt);if(Math.random()<dt*20)spark(bp.clone().setY(rnd(1,3)),0xff6a1a,1,1,-3)}
  if(mode=='win'){boss.rotation.x=lerp(boss.rotation.x,-1.45,dt*1.5);return}
  if(!B.rage&&B.hp<500){B.rage=true;armor.emissive.setHex(0x2a0306);sfx.bell(147);spark(bp.clone().setY(2),0xc01018,60,9,3,1.2);shake=.7}
  const face=k=>{let a=Math.atan2(to.x,to.z)-boss.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));boss.rotation.y+=clamp(a,-k*dt,k*dt)};
  let ax=.9,ay=0,rate=8;
  B.t-=dt;
  if(B.s=='idle'){
    face(4);
    if(d>3.2)bp.addScaledVector(to.normalize(),(B.rage?3.6:2.5)*dt);
    if(B.t<=0){
      if(d>9)wind(Math.random()<.5?'dash':'wave',.95);
      else if(d>4.5){Math.random()<.5?wind('dash',.8):rest(.6)}
      else wind('combo',.85);
    }
  }else if(B.s=='wind'){
    if(B.t>.18)face(B.atk=='combo'?3.5:6);
    const slam=B.atk=='wave'||B.step==2;
    ax=slam?-2.1:0;ay=slam?0:(B.step==1?2.1:-2.1);rate=6;
    bladeM.emissive.setRGB((1-B.t/B.full)*.9,(1-B.t/B.full)*.3,0);
    if(B.t<=0){
      B.s='strike';B.t=.22;B.dir.set(Math.sin(boss.rotation.y),0,Math.cos(boss.rotation.y));bladeM.emissive.setHex(0);
      if(B.atk=='dash'){B.t=B.go=Math.min(.9,(d+2)/24);sfx.slash()}
      else if(B.atk=='wave'){
        const o=mesh(new THREE.TorusGeometry(2,.2,6,24,Math.PI),new THREE.MeshBasicMaterial({color:0xff3b22,transparent:true,opacity:.8}),scene,bp.x,.5,bp.z);
        o.rotation.order='YXZ';o.rotation.set(Math.PI/2,boss.rotation.y,0);
        waves.push({o,dir:B.dir.clone(),life:2.2,hit:false});sfx.slam();shake=.4;
      }else B.step==2?sfx.slam():sfx.slash();
    }
  }else if(B.s=='strike'){
    const slam=B.atk=='wave'||B.step==2;
    ax=slam?.55:0;ay=slam?0:(B.step==1?-2.1:2.1);rate=20;
    if(B.atk=='dash'){
      bp.addScaledVector(B.dir,24*dt);ax=0;ay=.3;
      spark(bp.clone().setY(.3),0x777068,1,2);
      if(!B.hit&&d<2.8){B.hit=true;hurt(28)}
    }else if(B.atk=='combo'&&!B.hit&&B.t<.13){
      B.hit=true;
      if(B.step==2){
        const c=bp.clone().addScaledVector(B.dir,2.8);spark(c.clone().setY(.2),0xff7a30,40,8);shake=.65;
        if(Math.hypot(hero.position.x-c.x,hero.position.z-c.z)<3)hurt(38);
      }else if(d<4.6&&to.normalize().dot(B.dir)>.1)hurt(22);
      bp.addScaledVector(B.dir,.7);
    }
    if(B.t<=0){
      if(B.atk=='combo'&&B.step==0&&d<7)wind('combo',.5,1);
      else if(B.atk=='combo'&&B.step==1&&d<7)wind('combo',.95,2);
      else if(B.atk=='dash'&&B.rage&&d<5)wind('combo',.55,0);
      else{B.s='recover';B.t=B.rage?.7:1.2}
    }
  }else if(B.s=='recover'){ax=.8;if(B.t<=0)rest(.5)}
  else{ax=1.4;if(B.t<=0)rest(.3)}
  arm.rotation.x=lerp(arm.rotation.x,ax,Math.min(1,rate*dt));arm.rotation.y=lerp(arm.rotation.y,ay,Math.min(1,rate*dt));
  boss.rotation.x=lerp(boss.rotation.x,B.s=='stagger'?.45:0,Math.min(1,6*dt));
  if(bp.length()>20)bp.setLength(20);
}
function collide(p,r){
  for(const c of pillars){const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz),m=c.r+r;if(d<m&&d>0){p.x=c.x+dx/d*m;p.z=c.z+dz/d*m}}
  if(p.length()>21)p.setLength(21);
}
/* ===== 更新 ===== */
function updatePlayer(dt){
  const hp=hero.position;P.inv-=dt;P.delay-=dt;
  if(mode=='dead'){body.rotation.x=lerp(body.rotation.x,-1.5,dt*3);body.position.y=lerp(body.position.y,.25,dt*3);return}
  const md=moveDir();body.position.y=.9;
  if(P.roll>0){
    P.roll-=dt;hp.addScaledVector(P.dir,11*dt);hero.rotation.y=Math.atan2(P.dir.x,P.dir.z);
    body.rotation.x=(1-Math.max(0,P.roll)/.55)*Math.PI*2;body.position.y=.6;
  }else{
    body.rotation.x=0;
    const slow=P.drink>0?.35:charge>=0?.4:aim?.65:1;
    hp.addScaledVector(md,6*slow*dt);
    if(aim||charge>=0)hero.rotation.y=yaw+Math.PI;else if(md.lengthSq())hero.rotation.y=Math.atan2(md.x,md.z);
  }
  if(P.drink>0){P.drink-=dt;if(!P.healed&&P.drink<.5){P.healed=true;P.hp=Math.min(100,P.hp+45);spark(hp.clone().setY(1),0xffc44a,24,2,-4)}}
  if(charge>=0){
    const was=charge;charge=Math.min(1,charge+dt/1.2);P.st=Math.max(0,P.st-13*dt);P.delay=.4;
    creakT-=dt;if(charge<1&&creakT<=0){sfx.creak(charge);creakT=rnd(.07,.14)}
    if(was<1&&charge>=1){sfx.full();spark(bow.getWorldPosition(V()),0xffd35a,20,2.5,0,.4)}
    if(P.st<=0)shoot();
  }else if(P.delay<=0&&P.roll<=0)P.st=Math.min(100,P.st+32*dt);
  if(mode=='play'&&P.roll<=0){const dx=hp.x-boss.position.x,dz=hp.z-boss.position.z,d=Math.hypot(dx,dz);if(d<1.4&&d>0){hp.x=boss.position.x+dx/d*1.4;hp.z=boss.position.z+dz/d*1.4}}
  collide(hp,.5);
  const c=Math.max(0,charge),pos=sgeo.attributes.position;
  pos.setZ(1,-.25-c*.4);pos.needsUpdate=true;nocked.position.z=.25-c*.4;
  nocked.visible=P.ammo[P.type]>0&&P.roll<=0;glow.intensity=c>=1?2+Math.sin(clock*30):c*.6;
}
function updateShots(dt){
  arrows=arrows.filter(a=>{
    a.life-=dt;a.v.y-=4*dt;
    const n=Math.max(1,Math.ceil(a.v.length()*dt/.25)),p=a.o.position;
    for(let i=0;i<n;i++){
      p.addScaledVector(a.v,dt/n);
      const part=mode=='play'&&bossAt(p);
      if(part){strikeArrow(a,part,p.clone());scene.remove(a.o);return false}
      if(blocked(p)){spark(p,0xaaa090,6,3);scene.remove(a.o);return false}
    }
    a.o.lookAt(p.clone().add(a.v));
    if(a.c>=1||a.type)spark(p,TYPES[a.type].c,1,.3,0,.25);
    if(a.life<=0){scene.remove(a.o);return false}
    return true;
  });
  waves=waves.filter(w=>{
    w.life-=dt;w.o.position.addScaledVector(w.dir,14*dt);
    const r=hero.position.clone().sub(w.o.position).setY(0),along=r.dot(w.dir),side=Math.abs(r.x*w.dir.z-r.z*w.dir.x);
    if(!w.hit&&side<2.2&&Math.abs(along-Math.cos(Math.asin(Math.min(1,side/2.2)))*1.8)<.6){w.hit=true;hurt(24)}
    if(w.life<=0){scene.remove(w.o);return false}
    return true;
  });
}
let last=performance.now();
function loop(now){
  requestAnimationFrame(loop);
  const real=Math.min(.05,(now-last)/1000);last=now;
  if(!paused){
    const dt=stop>0?real*.06:real;stop-=real;clock+=dt;
    updatePlayer(dt);updateBoss(dt);updateShots(dt);
  }
  fires.forEach((f,i)=>{const k=Math.sin(now*.011+i*2)*.15+Math.random()*.12;f.l.intensity=1.6+k*2;f.f.scale.set(1,1+k,1);if(Math.random()<.15)spark(V(f.x,1.4,f.z),0xff9a30,1,.7,-2,1.4)});
  for(let i=parts.length-1;i>=0;i--){const q=parts[i],dt=paused?0:stop>0?real*.06:real;q.t-=dt;q.v.y-=q.g*dt;q.o.position.addScaledVector(q.v,dt);if(q.t<=0){scene.remove(q.o);parts.splice(i,1)}}
  /* カメラ */
  const zoom=aim&&mode=='play',k=Math.min(1,real*10),dir=look(),right=V(Math.cos(yaw),0,-Math.sin(yaw));
  camera.fov=lerp(camera.fov,zoom?42:65,k);camera.updateProjectionMatrix();
  P.dist=lerp(P.dist||5,zoom?2.3:5,k);
  camera.position.copy(hero.position).add(V(0,1.9,0)).addScaledVector(right,zoom?.8:.9).addScaledVector(dir,-P.dist);
  camera.position.y=Math.max(.4,camera.position.y);
  camera.lookAt(camera.position.clone().add(dir));
  if(shake>.01){camera.position.x+=rnd(-shake,shake)*.3;camera.position.y+=rnd(-shake,shake)*.3;shake*=Math.pow(.01,real)}
  /* HUD */
  $('hp').style.width=P.hp+'%';$('st').style.width=P.st+'%';
  $('bhp').style.width=$('blag').style.width=B.hp/10+'%';
  const c=Math.max(0,charge);
  $('cross').style.background=`conic-gradient(${c>=1?'#ffd35a':'#e8ddc0'} ${c*360}deg,#ffffff22 0)`;
  $('cross').style.opacity=aim||c?1:0;
  $('hurt').style.opacity=Math.max(0,$('hurt').style.opacity-real*1.6);
  renderer.render(scene,camera);
}
reset();mode='title';
requestAnimationFrame(loop);
