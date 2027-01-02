/* ===== 死にゲー化：体力、威力、連携パターン、回避 ===== */
for(const[k,h]of Object.entries({skel:130,guard:420,archer:140,wolf:150,king:3600,witch:2200,beast:3000}))KIND[k].hp=h;
const hurtH=hurt;hurt=n=>hurtH(Math.round(n*1.6));
const dmgH=damageBoss;damageBoss=n=>dmgH(n*.45);
const spawnH=spawn;spawn=()=>{spawnH();foes.forEach(f=>f.hp=220)};
/* 攻撃の型：[溜め秒, 技]。覚えれば避けられる */
const PAT={
  skel:[[[.5,'sweep'],[.35,'sweep']],[[1.05,'sweep']]],
  wolf:[[[.45,'sweep'],[.3,'charge']],[[.9,'charge']]],
  guard:[[[.85,'sweep'],[.35,'sweep'],[1.3,'slam']],[[1.5,'slam']]],
  king:[[[.7,'sweep'],[.35,'sweep'],[1.2,'slam']],[[.8,'volley'],[.55,'charge']],[[1.5,'slam'],[.28,'sweep'],[.28,'sweep']]],
  witch:[[[.7,'volley'],[.4,'volley'],[1,'ring']],[[.5,'blink'],[.3,'volley']]],
  beast:[[[.8,'charge'],[.4,'charge'],[.9,'slam']],[[.45,'sweep'],[.45,'sweep'],[1.2,'charge']]]
};
const thinkH=think;think=(m,dt)=>{
  colLv=m.lvl||0;
  if(m.dodge>0){m.dodge-=dt;m.g.rotation.y=Math.atan2(m.side.x,m.side.z);m.g.position.addScaledVector(m.side,9*dt);collide(m.g.position,m.K.r);walk(m.u.legs,clock*18,.8);return}
  /* 別の階にいる主人公には気づかない */
  if(Math.abs(heroY-(m.lvl||0)*6)>2.5&&m.s!='dead'){m.s='idle';return}
  const was=m.s;thinkH(m,dt);
  const p=PAT[m.k];if(!p)return;
  if(was=='chase'&&m.s=='wind'){m.pat=p[Math.random()*p.length|0];m.ci=0;m.t=m.pat[0][0];m.move=m.pat[0][1]}
  else if(was=='act'&&m.s=='chase'&&m.pat){m.ci++;if(m.ci<m.pat.length){m.s='wind';m.t=m.pat[m.ci][0];m.move=m.pat[m.ci][1];m.cool=1}else{m.pat=null;m.cool=m.K.boss?1.1:.8}}
  if(m.s=='wind'&&m.move=='slam'&&was!='wind'){spark(m.g.position.clone().setY(2),0xff2010,24,3,-1,.8);sfx.bell(330)}
};
/* 矢を避ける */
const CHANCE={skel:.5,wolf:.65,guard:.2,archer:.5,king:.3,witch:.45,beast:.3};
function incoming(a,p,r){const v=V(a.v.x,0,a.v.z).normalize(),rel=V(p.x-a.o.position.x,0,p.z-a.o.position.z),along=rel.dot(v);return along>2.5&&along<14&&rel.addScaledVector(v,-along).length()<r+.5?V(-v.z,0,v.x).multiplyScalar(Math.random()<.5?1:-1):null}
let vSide=null,vDodge=0;
const shotsH=updateShots;updateShots=dt=>{
  arrows.forEach(a=>{
    a.tried=a.tried||new Set();
    const test=(key,p,r,chance,go)=>{if(a.tried.has(key))return;const side=incoming(a,p,r);if(!side)return;a.tried.add(key);if(Math.random()<chance*(a.ult?0:1))go(side)};
    mobs.forEach(m=>{if(m.g.visible&&(m.lvl||0)==heroLv&&(m.s=='chase'||m.s=='idle'))test(m,m.g.position,m.K.r,CHANCE[m.k],s=>{m.dodge=.55;m.side=s;m.s='chase'})});
    foes.forEach(f=>{if(f.g.visible&&(f.s=='chase'||f.s=='idle'))test(f,f.g.position,.7,.45,s=>{f.s='dodge';f.t=.55;f.side=s})});
    if(fight&&B.hp>0&&B.s=='idle')test(boss,boss.position,1,.4,s=>{vDodge=.55;vSide=s;sfx.roll()});
  });
  const before=mobs.map(m=>m.hp),full=arrows.some(a=>a.c>=1);shotsH(dt);
  /* 重装兵は正面からの弱い矢を盾で防ぐ */
  mobs.forEach((m,i)=>{const lost=before[i]-m.hp;if(m.k!='guard'||lost<=0||m.s=='dead'||full)return;const a=Math.atan2(hero.position.x-m.g.position.x,hero.position.z-m.g.position.z)-m.g.rotation.y;
    if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<1.1){m.hp+=lost*.75;spark(m.g.position.clone().setY(1.4),0xfff0b0,12,4);sfx.hit(true)}});
};
const foesH=updateFoes;updateFoes=dt=>{foesH(dt);foes.forEach(f=>{if(f.s=='dodge'){f.g.position.addScaledVector(f.side,8*dt);collide(f.g.position,.5)}})};
const bossH=updateBoss;updateBoss=dt=>{colLv=0;bossH(dt);if(vDodge>0&&B.hp>0){vDodge-=dt;boss.position.addScaledVector(vSide,10*dt);collide(boss.position,1)}};
/* ===== 本丸の2階と階段 ===== */
let heroY=0,heroLv=0,colLv=0;
const onStair=p=>p.x>-200&&p.x<-180&&p.z>57&&p.z<66,stairH=x=>clamp((x+200)/20,0,1)*6;
const walls0=[[-185,-184,14,45],[-193,-192,30,56],[-200,-179,56,57],[-180,-179,57,66]],walls1=[[-200,-183,56,57],[-201,-200,57,66]];
const collideH=collide;collide=(p,r)=>{
  collideH(p,r);
  for(const[a,b,c,d]of colLv?walls1:walls0)if(p.x>a-r&&p.x<b+r&&p.z>c-r&&p.z<d+r){const e=[p.x-a+r,b+r-p.x,p.z-c+r,d+r-p.z],i=e.indexOf(Math.min(...e));if(i==0)p.x=a-r;else if(i==1)p.x=b+r;else if(i==2)p.z=c-r;else p.z=d+r}
};
const solidH=blocked;blocked=p=>solidH(p)||(p.y<6&&(heroLv?walls1:walls0).some(([a,b,c,d])=>p.x>a&&p.x<b&&p.z>c&&p.z<d));
const playerH=updatePlayer;updatePlayer=dt=>{
  colLv=heroLv;playerH(dt);const p=hero.position;
  if(onStair(p)&&Math.abs(heroY-stairH(p.x))<1.5)heroY=stairH(p.x);
  else heroY=inKeep(p)&&heroY>3?6:0;
  heroLv=heroY>3?1:0;colLv=heroLv;
};
const resetHd=reset;reset=()=>{heroY=0;heroLv=0;colLv=0;vDodge=0;resetHd()};
const resetMobsH=resetMobs;resetMobs=()=>{resetMobsH();mobs.forEach(m=>{m.lvl=m.k=='king'||(m.home.x<-170&&m.home.x>-208&&m.home.z<32&&m.home.z>12)?1:0})};
const fireH=fire_;const shootH=shoot;shoot=()=>{const n=arrows.length;shootH();if(arrows.length>n)arrows[n].hy=heroY};
/* 描くときだけ階の高さを足す */
const postH=window.post;window.post=(s,c)=>{
  const list=[hero,...mobs.filter(m=>m.lvl).map(m=>m.g),...arrows.map(a=>a.o),...shots.map(q=>q.o)];
  const up=[heroY,...mobs.filter(m=>m.lvl).map(()=>6),...arrows.map(a=>a.hy||0),...shots.map(()=>heroLv*6)];
  const old=list.map(o=>o.position.y),cy=c.position.y;list.forEach((o,i)=>o.position.y+=up[i]);c.position.y+=heroY;
  if(inKeep(hero.position))c.position.y=Math.min(c.position.y,heroLv?11.4:heroY>.2?c.position.y:5.5);
  postH(s,c);list.forEach((o,i)=>o.position.y=old[i]);c.position.y=cy;
};
resetMobs();spawn();
