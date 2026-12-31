/* ===== 世界：教会 → 参道 → 闘技場（エリアを足せば広げられる） ===== */
const KEY='ashenbow_save';
let save={};try{save=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
const regions=[{x0:-4,x1:4,z0:18,z1:52},{x0:-9,x1:9,z0:50,z1:84}];
let fight=false,tstep=0,moved=0,turned=0,lastYaw=0;
const inside=(p,r)=>p.x>=r.x0&&p.x<=r.x1&&p.z>=r.z0&&p.z<=r.z1;
collide=(p,r)=>{
  for(const c of pillars){const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz),m=c.r+r;if(d<m&&d>0){p.x=c.x+dx/d*m;p.z=c.z+dz/d*m}}
  const R=Math.hypot(p.x,p.z);if(R<=21||(!fight&&regions.some(a=>inside(p,a))))return;
  let best=V(p.x*21/R,p.y,p.z*21/R);
  if(!fight)regions.forEach(a=>{const q=V(clamp(p.x,a.x0,a.x1),p.y,clamp(p.z,a.z0,a.z1));if(q.distanceTo(p)<best.distanceTo(p))best=q});
  p.copy(best);
};
/* 参道側の柱と遠景をどかす */
scene.children.slice().forEach(o=>{if(o.isMesh&&(o.material===black||(o.position.z>19&&Math.abs(o.position.x)<5&&Math.hypot(o.position.x,o.position.z-22.6)<5&&o.geometry.type!='CircleGeometry'&&o.geometry.type!='TorusGeometry')))o.visible=false;if(o.geometry&&o.geometry.type=='TorusGeometry'&&o.material===stone)o.visible=false});
const gg=new THREE.PlaneGeometry(60,130);{const u=gg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i),u.getY(i)*130/60)}
mesh(gg,floor_[0],scene,0,-.03,45).rotation.x=-Math.PI/2;
const lin=(c,o)=>{const m=mat(c,o);m.color.convertSRGBToLinear();return m};
const wood=lin(0x3a2416),wax=lin(0xd8ceb0),flameM=new THREE.MeshBasicMaterial({color:0xffb050});
/* 参道の崩れた壁と墓標 */
for(let z=26;z<50;z+=4)[-1,1].forEach(s=>{mesh(box(1,rnd(1,2.8),3.4),stone,scene,s*5,.9,z);if(z%8==2)column(s*5,z+2,rnd(3,5),.5)});
/* 教会 */
function wallSeg(x,z,ry){const g=group(scene,x,0,z);g.rotation.y=ry;
  mesh(box(4,2.5,.8),stone,g,0,1.25,0);[-1.4,1.4].forEach(a=>mesh(box(1.2,4,.8),stone,g,a,4.5,0));mesh(box(4,1.2,.8),stone,g,0,7.1,0);
  const col=[0x7a1f2a,0x1f3a7a,0x8a6a1a][Math.abs(z|0)%3];
  plate([[-.8,0],[.8,0],[.8,2.6],[0,4],[-.8,2.6]],.05,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.75}),g,0,2.5,0);
  mesh(box(.08,4,.1),dark,g,0,4.4,0);mesh(box(.7,9,1.2),stone,g,2,4.5,0)}
for(let z=54;z<=82;z+=4)[-1,1].forEach(s=>wallSeg(s*10,z,Math.PI/2));
[-8,-4,0,4,8].forEach(x=>wallSeg(x,85,0));
[-7.25,7.25].forEach(x=>mesh(box(6.5,7,1),stone,scene,x,3.5,51));
plate([[-4,0],[4,0],[0,4]],.8,stone,scene,0,7,51);[-4,4].forEach(x=>column(x,51,7,.6));
for(let z=68;z<=76;z+=4)[-5.5,5.5].forEach(x=>{mesh(box(4,.25,.9),wood,scene,x,.7,z);mesh(box(4,.9,.15),wood,scene,x,1.15,z+.45);[-1.8,1.8].forEach(a=>mesh(box(.2,.7,.9),wood,scene,x+a,.35,z))});
mesh(box(3.5,1.2,1.2),stone,scene,0,.6,83);mesh(box(.3,2.6,.3),gold,scene,0,2.5,83.3);mesh(box(1.4,.3,.3),gold,scene,0,3,83.3);
[-1.4,-.9,.9,1.4].forEach(x=>{mesh(cyl(.07,.07,.5),wax,scene,x,1.45,83);mesh(ball(.07),flameM,scene,x,1.78,83)});
[[0,81],[0,62]].forEach(([x,z])=>{const l=new THREE.PointLight(0xffb870,1,20);l.position.set(x,4,z);scene.add(l)});
/* 訓練の人形 */
const dummy=group(scene,0,0,62);mesh(cyl(.1,.12,1.4),wood,dummy,0,.7,0);mesh(cyl(.45,.35,1),leather,dummy,0,1.5,0);mesh(ball(.28),leather,dummy,0,2.3,0);mesh(box(1.5,.12,.12),wood,dummy,0,1.8,0);
const inDummy=(p,m=0)=>p.y>.7&&p.y<2.65&&Math.hypot(p.x,p.z-62)<.55+m;
const blockBase=blocked;blocked=p=>inDummy(p)||blockBase(p);
/* セーブポイント */
mesh(cyl(.8,1,.3),stone,scene,0,.15,30);
for(let i=0;i<6;i++){const a=i*1.05;mesh(box(.14,.14,1),wood,scene,Math.cos(a)*.35,.4,30+Math.sin(a)*.35).rotation.y=a}
plate([[-.05,0],[.05,0],[.07,1.2],[.3,1.25],[.3,1.33],[-.3,1.33],[-.3,1.25],[-.07,1.2]],.05,iron,scene,0,.3,30);
const fire=mesh(new THREE.ConeGeometry(.35,.9,8),new THREE.MeshBasicMaterial({color:0xff8020,transparent:true,opacity:.7}),scene,0,.8,30);fire.castShadow=false;
const fireL=new THREE.PointLight(0xff7a20,1.5,14);fireL.position.set(0,1.8,30);scene.add(fireL);
pillars.push({x:0,z:30,r:.7,h:.8});
const gate=mesh(new THREE.PlaneGeometry(9,7),new THREE.MeshBasicMaterial({color:0xcfd4e8,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}),scene,0,3.5,21);gate.castShadow=false;
/* チュートリアル */
const T=mobile?['左のスティックで歩く','画面をドラッグして見回す','「回避」で転がる（無敵の瞬間がある）','「射」を長押しして引き絞り、人形を射抜け','傷を負った。「瓶」で癒やせ']
  :['WASDで歩く','マウスで見回す','Spaceで転がる（無敵の瞬間がある）','左クリックを長押しして引き絞り、人形を射抜け','傷を負った。Rの灰瓶で癒やせ'];
function lesson(){
  const t=$('tut');t.style.display=mode=='play'&&!fight&&hero.position.z>24?'block':'none';
  if(save.check){t.textContent=hero.position.z<34?'霧の向こうで騎士が待つ':'北へ進め';return}
  t.textContent=tstep<5?T[tstep]:'教会を出て、北の篝火で祈れ';
  const done=[moved>5,turned>1.2,P.roll>0,false,P.flask<3&&P.drink<=0];
  if(tstep<5&&done[tstep]){tstep++;sfx.full();if(tstep==4){P.hp=55;P.flask=3;setType(P.type)}}
}
const shotBase=updateShots;updateShots=dt=>{const old=arrows.slice();shotBase(dt);old.forEach(a=>{if(!arrows.includes(a)&&inDummy(a.o.position,.2)){sfx.hit(a.o.position.y>2);spark(a.o.position,0xd8b060,14);if(tstep==3&&a.c>=.6){tstep=4;P.hp=55;sfx.full();setType(P.type)}else if(tstep==3)say('もっと深く引け')}})};
function pray(){
  if(mode!='play'||paused||fight||hero.position.distanceTo(V(0,0,30))>3.2)return;
  save.check=true;store();P.hp=P.st=100;P.flask=3;P.ammo=[Infinity,8,5];setType(P.type);sfx.heal();say('篝火に灯が宿った（記録しました）');spark(V(0,1,30),0xffc44a,60,3,-3,1.5);
}
$('pray').onclick=pray;addEventListener('keydown',e=>{if(e.code=='KeyE')pray()});
const hitFight=bossAt;bossAt=p=>fight?hitFight(p):null;
const bossIdle=updateBoss;updateBoss=dt=>{if(fight||mode=='win')bossIdle(dt)};
const worldReset=reset;reset=()=>{worldReset();fight=false;gate.visible=false;hero.position.set(0,0,save.check?32.5:80);lastYaw=yaw=0;moved=turned=0;tstep=save.check?5:0};
const playerW=updatePlayer;updatePlayer=dt=>{
  const prev=hero.position.clone();playerW(dt);
  moved+=prev.distanceTo(hero.position);turned+=Math.abs(yaw-lastYaw);lastYaw=yaw;
  if(!fight&&mode=='play'&&Math.hypot(hero.position.x,hero.position.z)<18.5){fight=true;gate.visible=true;B.t=1.8;sfx.bell(130);say('灰の騎士・ヴァルガス')}
  lesson();
  $('pray').style.display=mode=='play'&&!fight&&hero.position.distanceTo(V(0,0,30))<3.2?'block':'none';
  if(mode=='win'&&!save.clear){save.clear=true;store()}
};
/* カメラと空と影 */
scene.add(moon.target);
const worldPost=window.post;
window.post=(s,c)=>{
  const h=hero.position;if(h.z>23){const w=h.z>51?9:4.2;c.position.x=clamp(c.position.x,-w,w);c.position.z=Math.min(c.position.z,84)}
  sky.position.set(c.position.x,0,c.position.z);moon.target.position.copy(h);moon.position.set(h.x-14,26,h.z+10);
  $('boss').style.display=fight?'block':'none';fire.scale.y=1+Math.random()*.25;fireL.intensity=(save.check?2:1.2)+Math.random()*.3;
  if(paused){$('pray').style.display='none';$('tut').style.display='none'}
  worldPost(s,c);
};
const fresh=document.createElement('button');fresh.id='fresh';fresh.textContent='記録を消して最初から';$('menu').append(fresh);
fresh.onclick=()=>{save={};store();reset();play()};
reset();mode='title';
$('start').disabled=false;
