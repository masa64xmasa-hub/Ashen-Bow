/* ===== 敵とボスに3Dモデルを着せる ===== */
const HUMANS={skel:['skel',2.05,1.5],archer:['skel',2.05,1.5],guard:['knight',2.15,1],king:['king',2.15,1.15],witch:['witch',2.1,1.4]};
['skel','king','witch'].forEach(n=>setup(n,new THREE.Group(),n=='king'?2.15:2.05,['idle'],u=>u.mats.forEach(m=>m.color.multiplyScalar(Object.values(HUMANS).find(h=>h[0]==n)[2]))));
/* 狼（待機・歩き・走りが入ったglb） */
let wolfT=null;
(()=>{
  const paths=['wolf/wolf_idle.glb','wolf/wolf.glb','wolf_idle.glb','wolf.glb'];report('wolf.glb','読込中');
  const next=i=>{if(i>=paths.length)return report('wolf.glb','なし');new THREE.GLTFLoader().load(paths[i],g=>{
    const m=g.scene,bones={};
    /* 展示用の床の板（黒い巨大な箱に見えていたもの）を取り除く */
    const junk=[];m.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)junk.push(o)});junk.forEach(o=>o.parent.remove(o));
    m.updateMatrixWorld(true);m.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});
    const find=re=>{const k=Object.keys(bones).find(n=>re.test(n));return k&&bones[k].getWorldPosition(V())};
    const box_=new THREE.Box3();Object.values(bones).forEach(b=>box_.expandByPoint(b.getWorldPosition(V())));
    const size=box_.getSize(V()),head_=find(/^Kopf_0?3/),tail=find(/Schwanz_003/),turn=new THREE.Group();turn.add(m);
    if(head_&&tail){const d=head_.sub(tail);turn.rotation.y=-Math.atan2(d.x,d.z)}
    turn.scale.setScalar(2.1/Math.max(size.x,size.z));const root=new THREE.Group();root.add(turn);
    wolfT={root,clips:g.animations};report('wolf.glb','OK');
  },undefined,e=>{if(e instanceof Error&&!/404/.test(e.message))report(paths[i],'エラー '+e.message.slice(0,60));next(i+1)})};
  next(0);
})();
const borrow=t=>{const k=actor.knight,c={};if(k&&t!==k&&t.bone.Hips&&k.bone.Hips){const r=t.bone.Hips.position.y/(k.bone.Hips.position.y||1);
  for(const n in k.clips){const x=k.clips[n].clone();x.tracks.forEach(tr=>{if(/position$/.test(tr.name))for(let i=0;i<tr.values.length;i++)tr.values[i]*=r});c[n]=x}}return Object.assign(c,t.clips)};
const cache={};
function dressMob(m){
  const isWolf=m.k=='wolf'||m.k=='beast';
  if(isWolf&&!wolfT)return;
  const H_=HUMANS[m.k],T=isWolf?null:actor[H_[0]];
  if(!isWolf&&(!T||!THREE.SkeletonUtils))return;
  m.g.children.slice().forEach(o=>m.g.remove(o));
  const body_=group(m.g),src=THREE.SkeletonUtils.clone(isWolf?wolfT.root:T.m);body_.add(src);src.traverse(o=>{o.visible=true;o.frustumCulled=false});
  const bone_={};src.traverse(o=>{if(o.isBone){const k=o.name.replace(/^mixamorig\d*:?/i,'');bone_[k]=bone_[k]||o}});
  const clips={};
  if(isWolf){wolfT.clips.forEach(c=>{const n=/run/i.test(c.name)?'run':/walk/i.test(c.name)?'walk':/idle/i.test(c.name)?'idle':c.name;clips[n]=c})}
  else Object.assign(clips,cache[H_[0]]||(cache[H_[0]]=borrow(T)));
  let held=null;
  if(!isWolf&&m.k!='witch'){held=group(body_);
    if(m.k=='archer')mesh(new THREE.TorusGeometry(.55,.025,6,18,2.4),timber,held).rotation.set(0,-Math.PI/2,-1.2);
    else{mesh(box(.04,.13,1.25),iron,held,0,0,.72);mesh(box(.05,.4,.07),gold,held,0,0,.1)}}
  m.u={legs:[],arm:new THREE.Group(),model:{body:body_,mix:new THREE.AnimationMixer(src),clips,bone:bone_,held,cur:'',px:m.g.position.x,pz:m.g.position.z}};
}
function animate(m,dt){
  const o=m.u.model,wolf_=m.k=='wolf'||m.k=='beast',p=m.g.position,v=Math.hypot(p.x-o.px,p.z-o.pz)/Math.max(dt,.001)/m.g.scale.x;o.px=p.x;o.pz=p.z;
  let n='idle',once=0,rate=1;
  if(m.s=='dead'){n=o.clips.death?'death':'idle';once=o.clips.death?2:0;if(!o.clips.death)rate=0}
  else if(m.s=='hit'&&o.clips.hit){n='hit';once=.6}
  else if((m.s=='wind'||m.s=='act')&&!wolf_&&o.clips.attack1){n=m.move=='slam'&&o.clips.jump?'jump':'attack1';once=1.15}
  else if(v>.4){n=v>3&&o.clips.run?'run':'walk';if(wolf_)rate=1.2}
  if(m.move=='charge'&&m.s=='act'&&o.clips.run){n='run';rate=2}
  const c=o.clips[n]||o.clips.idle;
  if(c&&o.cur!=n){const a=o.mix.clipAction(c);if(o.act&&o.act!==a)o.act.fadeOut(.15);a.reset().fadeIn(.15).play();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!once;a.timeScale=once?c.duration/once:1;o.act=a;o.cur=n}
  if(o.act&&!once)o.act.timeScale=rate;
  o.mix.update(dt);
  /* 狼の噛みつきと倒れ方はコードで付ける */
  if(wolf_){const bite=m.s=='wind'?-.25:m.s=='act'&&m.move!='charge'?.35:0;o.body.rotation.x=lerp(o.body.rotation.x,bite,Math.min(1,dt*14));o.body.position.z=lerp(o.body.position.z,bite>0?.7:0,Math.min(1,dt*14));
    if(m.s=='dead'){m.g.rotation.x=0;o.body.rotation.z=lerp(o.body.rotation.z,1.5,Math.min(1,dt*5))}}
  else if(m.s=='dead'&&o.clips.death)m.g.rotation.x=0;
  /* いちばん低い骨を地面に合わせ、手に武器を持たせる */
  m.g.updateMatrixWorld(true);const q=V();let low=1e9;for(const k in o.bone)low=Math.min(low,o.bone[k].getWorldPosition(q).y);
  if(low<1e9){o.body.position.y-=(low-p.y-.06)/m.g.scale.y;o.body.updateMatrixWorld(true)}
  if(o.held){const at=b=>o.bone[b]&&o.body.worldToLocal(o.bone[b].getWorldPosition(V())),left=m.k=='archer',hand=at(left?'LeftHand':'RightHand'),i1=at(left?'LeftHandIndex1':'RightHandIndex1'),p1=at(left?'LeftHandPinky1':'RightHandPinky1');
    o.held.visible=m.s!='dead';if(hand){o.held.position.copy(hand);if(i1&&p1)o.held.quaternion.setFromUnitVectors(V(0,left?1:0,left?0:1),i1.sub(p1).normalize())}}
}
const playerM=updatePlayer;updatePlayer=dt=>{playerM(dt);mobs.forEach(m=>{if(m.g.visible&&m.u.model)animate(m,dt)})};
const resetM=resetMobs;resetMobs=()=>{resetM();mobs.forEach(m=>{dressMob(m);if(m.u.model)animate(m,.05)})};
/* モデルがそろったら一度だけ着せ替える */
const waitM=setInterval(()=>{if(Object.values(status_).some(v=>v=='読込中'))return;clearInterval(waitM);for(const k in cache)delete cache[k];resetMobs()},500);
