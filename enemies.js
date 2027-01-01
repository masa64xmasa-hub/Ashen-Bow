/* ===== 新しい敵とボス ===== */
const skin2=lin(0xc9bfa6),fur=lin(0x2a2630,{roughness:1}),robe=lin(0x2a1840,{side:THREE.DoubleSide}),royal=lin(0x5a4a20,{metalness:.35}),eyeM=new THREE.MeshBasicMaterial({color:0xff3010});
function human(g,m,cloth_,weapon_){
  const u={legs:[leg(g,-.2,.95,.95,.11,m),leg(g,.2,.95,.95,.11,m)]};
  lathe([[0,.9],[.26,.95],[.2,1.2],[.36,1.55],[.15,1.72],[0,1.74]],m,g).scale.z=.7;
  lathe([[.34,.5],[.24,1.05]],cloth_,g);mesh(ball(.21),m,g,0,1.95,0);[-.07,.07].forEach(x=>mesh(ball(.03),eyeM,g,x,1.97,.19));
  u.arm=group(g,-.45,1.55,0);limb(m,u.arm,.09).set(V(0,0,0),V(0,-.3,.4));limb(m,g,.09).set(V(.42,1.55,0),V(.5,.9,.1));
  if(weapon_=='bow')mesh(new THREE.TorusGeometry(.6,.03,6,18,2.4),timber,u.arm,0,-.3,.45).rotation.set(0,-Math.PI/2,-1.2);
  else{mesh(box(.06,.14,1.4),iron,u.arm,0,-.3,1);mesh(box(.4,.07,.07),gold,u.arm,0,-.3,.4)}
  return u;
}
function wolf(g){
  const u={legs:[]};const b=mesh(cyl(.38,.3,1.5,10),fur,g,0,.95,0);b.rotation.x=Math.PI/2;
  [[-.28,.55],[.28,.55],[.28,-.55],[-.28,-.55]].forEach(([x,z])=>{const l=leg(g,x,.85,.85,.09,fur);l.hip.position.z=z;u.legs.push(l)});
  u.arm=group(g,0,1.2,.75);mesh(ball(.32),fur,u.arm,0,0,.15);mesh(box(.24,.18,.4),fur,u.arm,0,-.08,.5);
  [-.14,.14].forEach(x=>{mesh(new THREE.ConeGeometry(.09,.3,5),fur,u.arm,x,.34,.1);mesh(ball(.04),eyeM,u.arm,x,.06,.43)});
  horn(g,[[0,1,-.7],[0,1.15,-1.2],[0,.9,-1.6]],.14,fur);return u;
}
const KIND={
  skel:{hp:55,speed:3.8,dmg:10,range:2,h:2.2,r:.55,make:g=>human(g,skin2,leather)},
  guard:{hp:170,speed:2.2,dmg:24,range:2.6,h:2.3,r:.7,scale:1.15,make:g=>{const u=human(g,iron,cloth);plate([[-.4,.5],[.4,.5],[.35,-.3],[0,-.6],[-.35,-.3]],.08,armor,g,.55,1.25,.3);return u}},
  archer:{hp:60,speed:2.6,dmg:12,range:18,h:2.2,r:.55,shoot:true,make:g=>human(g,skin2,hood,'bow')},
  wolf:{hp:65,speed:6,dmg:13,range:2.1,h:1.6,r:.8,make:wolf},
  king:{boss:'灰の王・モルガン',hp:1600,speed:3,dmg:30,range:4.2,h:4.4,r:1.3,scale:2.1,moves:['sweep','slam','volley'],make:g=>{const u=human(g,royal,cloth);for(let i=0;i<8;i++){const a=i*.785;mesh(new THREE.ConeGeometry(.04,.25,5),gold,g,Math.sin(a)*.18,2.22,Math.cos(a)*.18)}cape(g,.9,1.5,cloth,1.65,-.3);return u}},
  witch:{boss:'沼の魔女・イルザ',hp:900,speed:2.4,dmg:18,range:22,h:3.2,r:.9,scale:1.5,moves:['volley','ring','blink'],make:g=>{const u=human(g,skin2,robe,'bow');lathe([[.75,0],[.35,1],[.26,1.5]],robe,g);lathe([[.55,2.08],[.2,2.18],[0,2.9]],robe,g);return u}},
  beast:{boss:'森の主・グロウル',hp:1300,speed:5,dmg:28,range:4.6,h:4,r:1.8,scale:2.6,moves:['sweep','charge','slam'],make:g=>{const u=wolf(g);[-1,1].forEach(s=>horn(u.arm,[[s*.2,.2,0],[s*.6,.6,-.1],[s*.5,1,.2]],.09,bone));return u}}
};
const HOME=[['skel',[[-22,-62],[25,-70],[-40,-100],[34,-128],[-30,40],[30,75],[-70,20],[-75,60]]],
  ['wolf',[[55,-95],[-65,-130],[45,-160],[-90,-40],[110,80],[125,-60]]],
  ['guard',[[-118,34],[-118,47],[-150,28],[-150,52],[-164,40],[-180,22],[-180,58]]],
  ['archer',[[-130,8],[-130,75],[-172,30],[-172,50],[90,25],[100,60]]],
  ['king',[[-196,40]]],['witch',[[155,10]]],['beast',[[0,-185]]]];
let mobs=[],shots=[],curBoss=null;save.down=save.down||{};
function resetMobs(){
  mobs.forEach(m=>scene.remove(m.g));shots.forEach(s=>scene.remove(s.o));mobs=[];shots=[];curBoss=null;
  HOME.forEach(([k,list])=>list.forEach(([x,z])=>{const K=KIND[k];if(K.boss&&(save.down||{})[k])return;
    const g=group(scene,x,0,z);g.scale.setScalar(K.scale||1);const u=K.make(g);g.visible=false;
    mobs.push({k,K,g,u,home:V(x,0,z),hp:K.hp,s:'idle',t:0,cool:1,move:'sweep',dir:V()})}));
}
function fire_(from,dir,dmg,color,speed=16){const o=mesh(ball(.16),new THREE.MeshBasicMaterial({color}),scene);o.position.copy(from);shots.push({o,v:dir.clone().setY(0).normalize().multiplyScalar(speed),life:3,dmg})}
const inKeep=p=>p.x<-166&&p.x>-208&&p.z>12&&p.z<68;
function think(m,dt){
  const {K,g,u}=m,p=g.position,h=hero.position,dx=h.x-p.x,dz=h.z-p.z,d=Math.hypot(dx,dz),face=()=>g.rotation.y=Math.atan2(dx,dz);
  if(m.s=='dead'){m.t+=dt;g.rotation.x=lerp(g.rotation.x,-1.5,Math.min(1,dt*4));return}
  const awake=K.boss?(m.k=='king'?inKeep(h):d<26):d<(m.s=='idle'?17:32);
  if(!awake){if(m.s!='idle'){m.s='idle';if(K.boss){m.hp=K.hp;p.copy(m.home)}}walk(u.legs,0,0);return}
  if(m.s=='idle'){m.s='chase';if(K.boss){say(K.boss);sfx.bell(110)}}
  if(K.boss)curBoss=m;m.t-=dt;m.cool-=dt;let moving=0;
  if(m.s=='chase'){
    face();const keep=K.shoot||m.k=='witch';
    const step=keep?(d<8?-1:d>15?1:0):d>K.range*.8?1:0;
    if(step){p.x+=dx/d*K.speed*step*dt;p.z+=dz/d*K.speed*step*dt;collide(p,K.r);moving=1}
    if(m.cool<=0&&d<(K.boss?24:K.range)){
      m.move=K.boss?K.moves[Math.random()*K.moves.length|0]:'sweep';
      if(m.move=='sweep'&&!K.shoot&&d>K.range)m.move=K.boss?K.moves[1]:null;
      if(m.move){m.s='wind';m.t=K.boss?.8:.6;sfx.tell()}
    }
  }else if(m.s=='wind'){
    if(m.t>.2){face();m.dir.set(dx,0,dz).normalize()}
    if(m.t<=0){
      const eye=p.clone().setY(1.3);m.s='act';m.t=m.move=='charge'?.8:.2;m.hit=false;
      if(K.shoot||m.move=='volley')for(const a of(K.boss?[-.3,-.15,0,.15,.3]:[0]))fire_(eye,m.dir.clone().applyAxisAngle(V(0,1,0),a),K.dmg*(K.boss?.7:1),K.shoot?0xd8c9a0:0xa040ff,K.shoot?22:14);
      else if(m.move=='ring')for(let i=0;i<16;i++)fire_(eye,V(Math.sin(i*.393),0,Math.cos(i*.393)),K.dmg,0x60ff90,9);
      else if(m.move=='blink'){spark(eye,0xa040ff,30,5);const a=rnd(0,6.3);p.set(m.home.x+Math.cos(a)*10,0,m.home.z+Math.sin(a)*10);collide(p,K.r);spark(p.clone().setY(1.3),0xa040ff,30,5)}
      else if(m.move=='slam'){sfx.slam();shake=.6;spark(p.clone().setY(.3),0xff7a30,50,11);if(d<K.range+2.5)hurt(K.dmg+6)}
      else{sfx.slash();if(m.move=='sweep'&&d<K.range+.4&&(dx*m.dir.x+dz*m.dir.z)/d>.2)hurt(K.dmg)}
    }
  }else if(m.s=='act'){
    if(m.move=='charge'){p.addScaledVector(m.dir,18*dt);collide(p,K.r);moving=2;if(!m.hit&&d<K.r+1.2){m.hit=true;hurt(K.dmg)}}
    if(m.t<=0){m.s='chase';m.cool=K.boss?(m.hp<K.hp/2?.5:1):1.2}
  }else if(m.t<=0)m.s='chase';
  walk(u.legs,clock*(moving==2?16:m.k=='wolf'||m.k=='beast'?12:8),moving?.6:0);
  u.arm.rotation.x=lerp(u.arm.rotation.x,m.s=='wind'?(m.k=='wolf'||m.k=='beast'?-.6:-2.3):m.s=='act'?.5:0,Math.min(1,dt*(m.s=='act'?22:8)));
}
const mobAt=p=>mobs.find(m=>m.s!='dead'&&m.g.visible&&p.y>0&&p.y<m.K.h&&Math.hypot(p.x-m.g.position.x,p.z-m.g.position.z)<m.K.r);
const solidE=blocked;blocked=p=>!!mobAt(p)||solidE(p);
const shotsE=updateShots;updateShots=dt=>{const old=arrows.slice();shotsE(dt);old.forEach(a=>{
  if(arrows.includes(a))return;const p=a.o.position,m=mobAt(p);if(!m)return;const top=p.y>m.K.h*.72;
  const n=Math.round((18+a.c*40)*TYPES[a.type].m*(top?1.9:1)+(a.ult?160:0));m.hp-=n;focus=Math.min(100,focus+n/6);sfx.hit(top);spark(p,0x8a1016,14);stop=.05;
  if(m.s=='idle')m.s='chase';if(!m.K.boss&&(top||a.c>=1)){m.s='hit';m.t=.5}
  if(m.hp<=0){m.s='dead';m.t=0;if(m.K.boss){save.down[m.k]=true;store();curBoss=null;sfx.bell(262);say(m.K.boss+'　討伐')}}
})};
const playerE=updatePlayer;updatePlayer=dt=>{
  playerE(dt);curBoss=null;
  mobs.forEach(m=>{m.g.visible=m.g.position.distanceTo(hero.position)<45&&!(m.s=='dead'&&m.t>6);if(m.g.visible&&mode!='title')think(m,dt)});
  shots=shots.filter(s=>{s.life-=dt;s.o.position.addScaledVector(s.v,dt);const q=s.o.position,hit=Math.hypot(q.x-hero.position.x,q.z-hero.position.z)<.7;
    if(hit)hurt(s.dmg);if(hit||s.life<=0||pillars.some(c=>q.y<c.h&&Math.hypot(q.x-c.x,q.z-c.z)<c.r)){scene.remove(s.o);return false}return true});
};
const spawnE=spawn;spawn=()=>{spawnE();resetMobs()};
const resetE=reset;reset=()=>{resetE();resetMobs()};
const bar2=document.createElement('div');bar2.className='a';bar2.style.cssText='left:50%;top:124px;transform:translateX(-50%);width:min(700px,70vw);display:none';
bar2.innerHTML='<b style="font-weight:400;letter-spacing:.1em"></b><div class="bar"><i class="red"></i></div>';document.body.append(bar2);
const postE=window.post;window.post=(s,c)=>{
  bar2.style.display=curBoss&&mode=='play'?'block':'none';if(curBoss){bar2.firstChild.textContent=curBoss.K.boss;bar2.querySelector('i').style.width=Math.max(0,curBoss.hp/curBoss.K.hp*100)+'%'}
  const list=[...mobs.map(m=>m.g),...shots.map(q=>q.o)],old=list.map(o=>o.position.y);list.forEach(o=>o.position.y+=footH(o.position.x,o.position.z));
  postE(s,c);list.forEach((o,i)=>o.position.y=old[i]);
};
resetMobs();
/* ===== 地図 ===== */
const map=document.createElement('canvas');map.style.cssText='position:fixed;inset:0;margin:auto;z-index:40;display:none;border:1px solid #8a6f36;background:#12100ef2;touch-action:none';document.body.append(map);
const mapBtn=document.createElement('button');mapBtn.textContent='地図';mapBtn.style.cssText='position:fixed;left:50%;margin-left:34px;top:54px;z-index:41;font-size:15px;padding:6px 14px';document.body.append(mapBtn);
function toggleMap(){
  if(map.style.display=='block'){map.style.display='none';paused=false;mapBtn.textContent='地図';return}
  if(mode!='play'||paused)return;paused=true;charge=-1;aim=false;map.style.display='block';mapBtn.textContent='閉じる';
  const s=Math.min((innerWidth-20)/450,(innerHeight-110)/360),g=map.getContext('2d');map.width=450*s;map.height=360*s;
  g.scale(s,s);g.translate(225,230);
  const R=(c,x,z,w,d)=>{g.fillStyle=c;g.fillRect(x,z,w,d)},T_=(t,x,z,c='#e8dcc0',n=10)=>{g.fillStyle=c;g.font=n+'px serif';g.textAlign='center';g.fillText(t,x,z)};
  R('#1d2a1c',-220,-218,440,344);R('#16251c',-100,-215,200,190);T_('森',0,-140,'#7fa880',16);
  g.strokeStyle='#2c5a78';g.lineWidth=11;g.beginPath();for(let z=-220;z<=126;z+=6)g.lineTo(riverX(z),z);g.stroke();
  g.strokeStyle='#8a7a58';g.lineWidth=4;g.beginPath();g.moveTo(-108,40);g.lineTo(140,40);g.moveTo(0,50);for(let z=18;z>=-180;z-=6)g.lineTo(z<-20?Math.sin(z*.08)*7:0,z);g.stroke();
  g.fillStyle='#6a6460';g.beginPath();g.arc(0,0,22,0,7);g.fill();T_('闘技場',0,4);R('#6a6460',-10,51,20,34);T_('教会',0,72);
  R('#4a4440',-212,-25,104,130);R('#6a5a50',-208,12,42,56);T_('城',-140,80,'#e8dcc0',14);T_('本丸',-187,56);T_('橋',riverX(40),32);
  [[0,30],[0,-38]].forEach(([x,z])=>T_('🔥',x,z,'#fff',12));
  Object.entries({king:[-196,40],witch:[155,10],beast:[0,-185]}).forEach(([k,[x,z]])=>T_(save.down[k]?'✓':'☠',x,z,save.down[k]?'#8c8':'#ff6050',16));
  if(!save.clear)T_('☠',0,-8,'#ff6050',16);
  const h=hero.position;g.translate(h.x,h.z);g.rotate(-yaw);g.fillStyle='#ffd35a';g.beginPath();g.moveTo(0,-10);g.lineTo(6,6);g.lineTo(-6,6);g.fill();
  g.setTransform(s,0,0,s,0,0);T_('北 ↑',420,20,'#cfae66',13);T_('▲現在地　☠ボス　🔥篝火',90,350);
}
mapBtn.onclick=toggleMap;addEventListener('keydown',e=>{if(e.code=='KeyM')toggleMap()});
const mapP=window.post;window.post=(s,c)=>{mapBtn.style.display=mode=='play'&&$('menu').style.display=='none'?'block':'none';mapP(s,c)};
