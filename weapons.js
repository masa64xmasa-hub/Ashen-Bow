/* ===== 当たった場所に矢が刺さり、12秒で消える ===== */
let stuck=[];
const unstick=s=>s.o.parent&&s.o.parent.remove(s.o);
const shotsW=updateShots;updateShots=dt=>{
  const old=arrows.slice();shotsW(dt);
  old.forEach(a=>{
    if(arrows.includes(a)||a.life<=0)return;
    const o=a.o,p=o.position;o.lookAt(p.clone().add(a.v));
    const foe=foes.find(f=>f.g.visible&&Math.hypot(p.x-f.g.position.x,p.z-f.g.position.z)<.85&&p.y<2.5);
    const onBoss=!foe&&fight&&Math.hypot(p.x-boss.position.x,p.z-boss.position.z)<1.3&&p.y<4.4;
    p.addScaledVector(a.v.clone().normalize(),-.3);scene.add(o);
    if(foe)foe.g.attach(o);else if(onBoss){boss.updateMatrixWorld(true);boss.attach(o)}else p.y+=a.h||0;
    stuck.push({o,t:12});
  });
  stuck=stuck.filter(s=>{s.t-=dt;if(s.t<1)s.o.scale.setScalar(Math.max(.01,s.t));if(s.t<=0){unstick(s);return false}return true});
  while(stuck.length>40)unstick(stuck.shift());
};
const resetW=reset;reset=()=>{stuck.forEach(unstick);stuck=[];resetW()};
/* ===== weapons フォルダの武器モデルを使う（.glb か .fbx） ===== */
const gear={};
function fitModel(m,axis,len,center){
  /* 鞘は大きさの計算に入らないように取り除く */
  const extra=[];m.traverse(o=>{if(/scabbard|sheath|saya/i.test(o.name+' '+[].concat(o.material||[]).map(x=>x.name).join(' ')))extra.push(o)});extra.forEach(o=>o.parent&&o.parent.remove(o));
  const size=new THREE.Box3().setFromObject(m).getSize(V()),long=size.x>size.y&&size.x>size.z?V(1,0,0):size.y>size.z?V(0,1,0):V(0,0,1);
  const turn=new THREE.Group();turn.add(m);turn.quaternion.setFromUnitVectors(long,axis);
  turn.scale.setScalar(len/Math.max(size.x,size.y,size.z));
  turn.position.copy(center).sub(new THREE.Box3().setFromObject(turn).getCenter(V()));
  m.traverse(o=>{if(o.isMesh){o.castShadow=true;[].concat(o.material).forEach(x=>{if(x.map)x.map.encoding=THREE.sRGBEncoding;if(x.metalness>.4)x.metalness=.35})}});
  const g=new THREE.Group();g.add(turn);return g;
}
function weapon(name,axis,len,center,use){
  const done=m=>{report('weapons/'+name,'OK');gear[name]=fitModel(m,axis,len,center);use(gear[name])};
  const tryFbx=()=>THREE.FBXLoader?new THREE.FBXLoader().load(`weapons/${name}.fbx`,done,undefined,()=>report('weapons/'+name,'なし')):report('weapons/'+name,'なし');
  if(THREE.GLTFLoader)new THREE.GLTFLoader().load(`weapons/${name}.glb`,g=>done(g.scene),undefined,tryFbx);else tryFbx();
}
weapon('bow',V(0,1,0),1.3,V(0,0,0),g=>{bow.children.forEach(o=>{if(o.isMesh)o.visible=false});bow.add(g)});
weapon('sword',V(0,0,1),3.6,V(0,0,1.35),g=>{sword.children.forEach(o=>o.visible=false);sword.add(g);arm.children.forEach(o=>{if(o!==sword&&actor.knight)o.visible=false})});
weapon('axe',V(0,0,1),1.5,V(0,0,.5),()=>spawn());
weapon('arrow',V(0,0,1),1.05,V(0,0,.05),()=>setType(P.type));
const axeW=axe;axe=par=>{if(!gear.axe)return axeW(par);const g=gear.axe.clone();par.add(g);return g};
const arrowW=makeArrow;makeArrow=t=>{if(!gear.arrow)return arrowW(t);const g=new THREE.Group();g.add(gear.arrow.clone());return g};
