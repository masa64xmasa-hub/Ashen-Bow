/* ===== 教会の天井 ===== */
function vault(z,d,t,m){const s=new THREE.Shape();s.moveTo(-10.6,7.4);s.quadraticCurveTo(-8,12.5,0,14);s.quadraticCurveTo(8,12.5,10.6,7.4);s.lineTo(10.6-t,7.4);s.quadraticCurveTo(8-t,12.5-t,0,14-t);s.quadraticCurveTo(t-8,12.5-t,t-10.6,7.4);
  const o=mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m,scene,0,0,z);o.castShadow=false;return o}
vault(50.6,35,.5,stone);for(let z=54;z<=82;z+=4)vault(z,.45,1.1,wood);
[50.7,84.9].forEach(z=>plate([[-10.4,0],[10.4,0],[8,4],[0,6.5],[-8,4]],.3,stone,scene,0,7.3,z).castShadow=false);
for(let z=56;z<=80;z+=8){[-1,1].forEach(s=>{const b=mesh(new THREE.PlaneGeometry(2,10),new THREE.MeshBasicMaterial({color:0x8fa0d0,transparent:true,opacity:.05,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),scene,s*6.5,3.6,z);b.rotation.z=s*.75;b.castShadow=b.receiveShadow=false})}
/* ===== 北の門と森 ===== */
scene.children.forEach(o=>{if(o.isMesh&&o.position.z<-19&&Math.hypot(o.position.x,o.position.z+22.6)<5&&o.geometry.type!='CircleGeometry')o.visible=false});
const north=gate.clone();north.position.z=-21.5;scene.add(north);
const moss=lin(0x18231a,{roughness:1}),bark=lin(0x2a1e16),leaf=lin(0x14281e,{roughness:1}),grass=lin(0x2c4228,{roughness:1});
mesh(new THREE.PlaneGeometry(100,122),moss,scene,0,-.04,-87).rotation.x=-Math.PI/2;
function scatter(geo,m,list,shadow){const o=new THREE.InstancedMesh(geo,m,list.length),d=new THREE.Object3D();list.forEach(([x,y,z,s,r],i)=>{d.position.set(x,y,z);d.scale.setScalar(s);d.rotation.set(0,r,0);d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.castShadow=shadow;o.receiveShadow=true;o.frustumCulled=false;scene.add(o)}
const trees=[];
for(let i=0;i<900&&trees.length<240;i++){const x=rnd(-48,48),z=rnd(-145,-30);
  if(Math.abs(x-Math.sin(z*.08)*7)<5||Math.hypot(x,z+38)<8||Math.hypot(x,z)<27||trees.some(t=>Math.hypot(t[0]-x,t[2]-z)<3.6))continue;
  trees.push([x,0,z,rnd(.8,1.5),rnd(0,6)]);pillars.push({x,z,r:.55,h:7})}
const up_=(g,y)=>(g.translate(0,y,0),g);
scatter(up_(new THREE.CylinderGeometry(.18,.5,7,7),3.5),bark,trees,true);
[[2.6,3.4,4.6],[2,3,6.2],[1.3,2.6,7.8]].forEach(([r,h,y])=>scatter(up_(new THREE.ConeGeometry(r,h,9),y),leaf,trees,false));
scatter(up_(new THREE.ConeGeometry(.09,.55,4),.25),grass,Array.from({length:mobile?1400:3000},()=>[rnd(-45,45),0,rnd(-145,-28),rnd(.5,1.5),rnd(0,6)]),false);
for(let i=0;i<30;i++)boulder(rnd(-42,42),rnd(-140,-45),rnd(.3,1.2));
for(let i=0;i<26;i++){const s=glowSprite(i%3?0x9affc0:0x8090b0,i%3?.25:9,i%3?.9:.07);s.position.set(rnd(-30,30),i%3?rnd(.5,3):.6,rnd(-130,-35))}
mesh(cyl(.8,1,.3),stone,scene,0,.15,-38);const fire2=glowSprite(0xff8a30,2.2,.9);fire2.position.set(0,.9,-38);
const fireL2=new THREE.PointLight(0xff7a20,1.4,14);fireL2.position.set(0,1.8,-38);scene.add(fireL2);
/* ===== 森の剣兵 ===== */
const spots=[[2,-58],[-12,-68],[10,-76],[-3,-90],[-18,-98],[14,-104],[2,-118],[-9,-128]];
let foes=[],cleared=false;
function spawn(){
  foes.forEach(f=>scene.remove(f.g));cleared=false;
  foes=spots.map(([x,z])=>{const g=group(scene,x,0,z),tell=glowSprite(0xff2a10,1.1,0,g);tell.position.y=2.6;return{g,tell,hp:90,s:'idle',t:0,m:null}});
}
function dress(f){
  const K=actor.knight;
  if(K&&THREE.SkeletonUtils){
    f.m=THREE.SkeletonUtils.clone(K.m);f.body=group(f.g);f.body.scale.setScalar(.55);f.body.add(f.m);f.m.traverse(o=>{o.visible=true;o.frustumCulled=false});
    f.bone={};f.m.traverse(o=>{if(o.isBone){const k=o.name.replace(/^mixamorig\d*:?/i,'');f.bone[k]=f.bone[k]||o}});
    f.mix=new THREE.AnimationMixer(f.m);f.blade=group(f.body);const sw=sword.clone();sw.position.z=0;sw.traverse(o=>o.visible=true);f.blade.add(sw);
  }else if(!f.plain){f.plain=group(f.g);leg(f.plain,-.2,1,1,.12,iron);leg(f.plain,.2,1,1,.12,iron);lathe([[0,.95],[.3,1],[.42,1.55],[0,1.7]],iron,f.plain);mesh(ball(.22),armor,f.plain,0,1.9,0);mesh(box(.08,.08,1.3),bladeM,f.plain,-.5,1.2,.5)}
  if(f.m&&f.plain){f.g.remove(f.plain);f.plain=null}
}
function act(f,name,len){const c=actor.knight&&actor.knight.clips[name];if(!c||f.cur==name)return;const a=f.mix.clipAction(c);if(f.a)f.a.fadeOut(.15);a.reset().fadeIn(.15).play();a.setLoop(len?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!len;a.timeScale=len?c.duration/len:1;f.a=a;f.cur=name}
function updateFoes(dt){
  const h=hero.position;
  foes.forEach(f=>{
    const p=f.g.position,dx=h.x-p.x,dz=h.z-p.z,d=Math.hypot(dx,dz);
    f.g.visible=d<48;if(!f.g.visible)return;
    if(!f.m&&(actor.knight||!f.plain))dress(f);
    if(f.s!='dead'&&mode=='play'){
      f.t-=dt;
      if(f.s=='idle'||f.s=='chase'){
        f.s=d<(f.s=='chase'?45:17)?'chase':'idle';
        if(f.s=='chase'){f.g.rotation.y=Math.atan2(dx,dz);if(d>2.3){p.x+=dx/d*3*dt;p.z+=dz/d*3*dt;collide(p,.5)}else{f.s='wind';f.t=.8;sfx.tell()}}
      }else if(f.s=='wind'){if(f.t>.25)f.g.rotation.y=Math.atan2(dx,dz);if(f.t<=0){f.s='rec';f.t=1.1;sfx.slash();if(d<3&&(dx*Math.sin(f.g.rotation.y)+dz*Math.cos(f.g.rotation.y))/d>.3)hurt(14)}}
      else if(f.t<=0)f.s='idle';
    }
    f.tell.material.opacity=f.s=='wind'?.9:0;
    if(!f.m){if(f.s=='dead')f.plain.rotation.x=lerp(f.plain.rotation.x,-1.5,dt*5);return}
    if(f.s=='dead')act(f,'death',1.8);else if(f.s=='wind'){f.cur=f.cur=='attack1'?f.cur:'';act(f,'attack1',1.5)}
    else if(f.s=='chase')act(f,'walk');else if(f.s=='idle')act(f,'idle');else if(f.s=='hit')act(f,'hit',.6);
    f.mix.update(dt);f.g.updateMatrixWorld(true);
    const at=n=>f.bone[n]&&f.body.worldToLocal(f.bone[n].getWorldPosition(V())),hand=at('RightHand'),i1=at('RightHandIndex1'),p1=at('RightHandPinky1'),fore=at('RightForeArm');
    f.blade.visible=f.s!='dead';
    if(hand&&i1&&p1&&fore){const z=i1.sub(p1).normalize(),x=hand.clone().sub(fore);x.addScaledVector(z,-x.dot(z)).normalize();f.blade.position.copy(hand);f.blade.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,z.clone().cross(x),z))}
  });
}
const foeAt=p=>foes.find(f=>f.s!='dead'&&f.g.visible&&p.y>0&&p.y<2.3&&Math.hypot(p.x-f.g.position.x,p.z-f.g.position.z)<.65);
const solid=blocked;blocked=p=>!!foeAt(p)||solid(p);
const shotsF=updateShots;updateShots=dt=>{const old=arrows.slice();shotsF(dt);old.forEach(a=>{
  if(arrows.includes(a))return;const p=a.o.position,f=foeAt(p);if(!f)return;const head_=p.y>1.6;
  f.hp-=(20+a.c*45)*TYPES[a.type].m*(head_?2:1);sfx.hit(head_);spark(p,0x8a1016,16);stop=.06;
  if(f.hp<=0)f.s='dead';else{f.s=head_||a.c>=1?'hit':'chase';f.t=.6}
  if(!cleared&&foes.every(e=>e.s=='dead')){cleared=true;say('森の亡者を退けた');sfx.bell(262)}
})};
/* ===== 進行 ===== */
function openWay(){north.visible=false;if(regions.length<3)regions.push({x0:-4,x1:4,z0:-34,z1:-18},{x0:-45,x1:45,z0:-142,z1:-30})}
const finishF=finish;finish=m=>{
  if(m!='win')return finishF(m);if(save.clear)return;
  save.clear=true;store();fight=false;gate.visible=false;openWay();
  waves.forEach(w=>scene.remove(w.o));waves=[];rains.forEach(r=>r.o.forEach(o=>scene.remove(o)));rains=[];
  const b=$('big');b.textContent='ENEMY FELLED';b.style.color='#e8c16a';b.style.opacity=1;sfx.bell(262);
  setTimeout(()=>{if(mode=='play'){b.style.opacity=0;say('北の門が開いた')}},4000);
};
const resetF=reset;reset=()=>{
  resetF();boss.visible=!save.clear;north.visible=true;regions.length=2;spawn();
  if(save.clear){B.hp=0;boss.position.set(200,0,0);openWay();tstep=5;hero.position.set(0,0,save.forest?-35.5:32.5);if(save.forest)yaw=lastYaw=0;else{yaw=lastYaw=0}}
};
const prayF=pray;pray=()=>{
  if(mode=='play'&&!paused&&save.clear&&hero.position.distanceTo(V(0,0,-38))<3.2){save.forest=true;store();P.hp=P.st=100;P.flask=3;P.ammo=[Infinity,8,5];setType(P.type);spawn();sfx.heal();say('森の篝火に祈った（記録しました）')}else prayF();
};
$('pray').onclick=()=>pray();
const bossF=updateBoss;updateBoss=dt=>{if(B.hp>0)bossF(dt)};
const playerF=updatePlayer;updatePlayer=dt=>{
  playerF(dt);updateFoes(dt);
  if(!fight){noteT-=dt;if(noteT<=0)$('note').textContent='';$('fg').firstChild.style.width=focus+'%'}
  if(save.clear){$('tut').style.display='none';if(mode=='play'&&hero.position.distanceTo(V(0,0,-38))<3.2)$('pray').style.display='block'}
};
const postF=window.post;window.post=(s,c)=>{
  const z=hero.position.z,k=clamp((-z-8)/45,0,1);scene.fog.color.set(0x1d1f2c).lerp(new THREE.Color(0x14221f),k);scene.background.copy(scene.fog.color);scene.fog.density=lerp(.018,.026,k);
  if(z>51&&z<85&&Math.abs(hero.position.x)<10)c.position.y=Math.min(c.position.y,7);
  postF(s,c);
};
reset();mode='title';
