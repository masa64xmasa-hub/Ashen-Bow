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
  report('weapons/'+name,'読込中');
  const done=g=>{report('weapons/'+name,'OK');gear[name]=fit(name,g.scene);use(gear[name])};
  new THREE.GLTFLoader().load(`weapons/${name}.glb?v=33`,done,undefined,()=>report('weapons/'+name,'なし'));
}
weapon('bow',g=>{bow.children.forEach(o=>{if(o.isMesh)o.visible=false});bow.add(g)});
weapon('sword',g=>{sword.children.forEach(o=>o.visible=false);sword.add(g)});
weapon('axe',()=>spawn());
weapon('arrow',()=>setType(P.type));
const axeW=axe;axe=par=>{if(!gear.axe)return axeW(par);const g=gear.axe.clone();par.add(g);return g};
/* つがえた矢・飛ぶ矢・刺さる矢のすべてに同じモデルを使う（形のデータは共有） */
const arrowW=makeArrow;makeArrow=t=>{if(!gear.arrow)return arrowW(t);const g=new THREE.Group();g.add(gear.arrow.clone());return g};
/* 弓と矢を両手の位置に合わせ、弦は右手で引く */
bow.children.forEach(o=>{if(o.isLine)o.material.color.set(0x2a1c12)});
const Z=V(0,0,1),GRIP=V(0,0,.06);
const beforeW=scene.onBeforeRender;scene.onBeforeRender=function(...args){
  beforeW.apply(this,args);
  const p=sgeo.attributes.position,tipZ=gear.bow?-.09:-.25,H=actor.archer;
  const nock=V(0,0,tipZ);nocked.quaternion.set(0,0,0,1);
  if(H&&mode=='play'&&(charge>=0||aim)&&H.bone.LeftHand&&H.bone.RightHand){
    const at=(h,m)=>{const v=H.bone[h].getWorldPosition(V());return H.bone[m]?v.lerp(H.bone[m].getWorldPosition(V()),.7):v};
    const lh=at('LeftHand','LeftHandMiddle1'),rh=at('RightHand','RightHandMiddle1');
    let fwd=lh.clone().sub(rh);const span=fwd.length();
    fwd=span>.25&&fwd.angleTo(look())<1?fwd.normalize():look();
    const up=V(0,1,0).addScaledVector(fwd,-fwd.y).normalize();
    const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().cross(fwd),up,fwd));
    bow.quaternion.copy(body.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));
    bow.position.copy(body.worldToLocal(lh.clone().sub(GRIP.clone().applyQuaternion(q))));
    bow.updateMatrixWorld(true);
    const r=bow.worldToLocal(rh);nock.set(0,clamp(r.y,-.08,.12),clamp(r.z,-.75,tipZ));
    const dir=GRIP.clone().sub(nock).normalize();
    nocked.quaternion.setFromUnitVectors(Z,dir);
    nocked.position.copy(nock).addScaledVector(dir,.47);
  }else nocked.position.set(0,0,tipZ+.47);
  p.setXYZ(0,0,.62,tipZ);p.setXYZ(1,nock.x,nock.y,nock.z);p.setXYZ(2,0,-.62,tipZ);p.needsUpdate=true;
  bow.updateMatrixWorld(true);
};
