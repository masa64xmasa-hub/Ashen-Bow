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
  while(stuck.length>12)unstick(stuck.shift());
};
const resetW=reset;reset=()=>{stuck.forEach(unstick);stuck=[];resetW()};
/* ===== weapons フォルダの武器モデルを使う（.glb か .fbx） ===== */
const gear={};
function fit(name,m){
  m.updateMatrixWorld(true);
  if(name=='sword'){const drop=[];m.traverse(o=>{if(o.isMesh&&new THREE.Box3().setFromObject(o).min.x>.05)drop.push(o)});drop.forEach(o=>o.parent.remove(o))}
  const b=new THREE.Box3().setFromObject(m),c=b.getCenter(V()),M=new THREE.Matrix4();let s;
  /* 届いたモデルの形に合わせた向き・大きさ・握る位置 */
  if(name=='bow'){s=1.3/(b.max.z-b.min.z);M.set(0,s,0,0, 0,0,s,0, s,0,0,.06, 0,0,0,1)}
  else if(name=='arrow'){s=.95/(b.max.x-b.min.x);M.set(0,0,s,-c.z*s, 0,s,0,-c.y*s, -s,0,0,c.x*s, 0,0,0,1)}
  else if(name=='sword'){s=2.8/(b.max.z-b.min.z);M.set(s,0,0,-c.x*s, 0,-s,0,c.y*s, 0,0,-s,(b.max.z-.21)*s, 0,0,0,1)}
  else{s=1.4/(b.max.x-b.min.x);M.set(0,-s,0,(b.max.y-.12)*s, 0,0,-s,c.z*s, s,0,0,-(b.min.x+.15)*s, 0,0,0,1)}
  const turn=new THREE.Group();turn.matrixAutoUpdate=false;turn.matrix.copy(M);turn.add(m);
  m.traverse(o=>{if(o.isMesh){o.castShadow=name!='arrow';[].concat(o.material).forEach(x=>{if(x.metalness>.4)x.metalness=.35})}});
  const g=new THREE.Group();g.add(turn);return g;
}
function weapon(name,use){
  const done=g=>{report('weapons/'+name,'OK');gear[name]=fit(name,g.scene);use(gear[name])};
  new THREE.GLTFLoader().load(`weapons/${name}.glb`,done,undefined,()=>report('weapons/'+name,'なし'));
}
weapon('bow',g=>{bow.children.forEach(o=>{if(o.isMesh)o.visible=false});bow.add(g)});
weapon('sword',g=>{sword.children.forEach(o=>o.visible=false);sword.add(g)});
weapon('axe',()=>spawn());
weapon('arrow',()=>setType(P.type));
const axeW=axe;axe=par=>{if(!gear.axe)return axeW(par);const g=gear.axe.clone();par.add(g);return g};
/* 重いモデルの矢は、つがえている1本だけに使う（飛ぶ矢と刺さる矢は軽いまま） */
const typeW=setType;setType=t=>{typeW(t);if(gear.arrow){nocked.children.forEach(o=>o.visible=false);nocked.add(gear.arrow.clone())}};
/* モデルの弓に合わせて弦を張り直す */
const beforeW=scene.onBeforeRender;scene.onBeforeRender=function(...a){
  beforeW.apply(this,a);if(!gear.bow)return;
  const c=Math.max(0,charge),p=sgeo.attributes.position;p.setXYZ(0,0,.62,-.09);p.setXYZ(1,0,0,-.09-c*.4);p.setXYZ(2,0,-.62,-.09);p.needsUpdate=true;
  nocked.position.z=.4-c*.4;nocked.updateMatrixWorld(true);
};
