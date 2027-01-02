/* ===== 敵ごとの武器（weapons フォルダに .glb を置くと差し替わる） ===== */
const rust=lin(0x6a4a34,{metalness:.3,roughness:.65}),black_=lin(0x2a2830,{metalness:.35,roughness:.35}),wood2=lin(0x3a2818,{roughness:1});
const runeM=new THREE.MeshBasicMaterial({color:0xff3818}),orb=new THREE.MeshBasicMaterial({color:0x70ff90});
const grip=(g,len=.3)=>mesh(cyl(.035,.035,len,8),leather,g,0,0,0).rotation.x=Math.PI/2;
const flat_=(g,pts,d,m)=>{const o=plate(pts,d,m,g);o.rotation.x=Math.PI/2;return o};
const MAKE={
  skel_sword:g=>{grip(g);flat_(g,[[-.2,.16],[.2,.16],[.18,.22],[-.18,.22]],.05,rust);flat_(g,[[-.07,.2],[.07,.2],[.08,.55],[.04,.62],[.09,.7],[.07,.95],[0,1.15],[-.06,.9],[-.03,.82],[-.07,.75]],.025,rust)},
  guard_mace:g=>{mesh(cyl(.045,.05,1,8),wood2,g,0,0,.35).rotation.x=Math.PI/2;mesh(ball(.17),iron,g,0,0,.92);
    [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[.7,.7,0],[-.7,-.7,0],[.7,-.7,0],[-.7,.7,0]].forEach(d=>{const s=mesh(new THREE.ConeGeometry(.045,.18,6),iron,g,d[0]*.2,d[1]*.2,.92+d[2]*.2);s.quaternion.setFromUnitVectors(Y,V(...d).normalize())})},
  king_sword:g=>{grip(g,.5);mesh(ball(.08),gold,g,0,0,-.3);flat_(g,[[-.48,.4],[-.3,.22],[0,.3],[.3,.22],[.48,.4],[.14,.38],[-.14,.38]],.09,gold);
    flat_(g,[[-.13,.36],[.13,.36],[.1,1.1],[.19,1.35],[.13,1.6],[0,2.05],[-.13,1.6],[-.19,1.35],[-.1,1.1]],.04,black_);for(const s of[-1,1])mesh(box(.035,.012,1.2),runeM,g,0,s*.036,1)},
  witch_staff:g=>{horn(g,[[0,0,-.7],[.04,0,0],[-.04,.02,.5],[.02,0,1]],.06,wood2);for(let i=0;i<3;i++){const a=i*2.094;horn(g,[[0,0,.75],[Math.cos(a)*.18,Math.sin(a)*.18,1],[Math.cos(a)*.07,Math.sin(a)*.07,1.25]],.035,wood2)}
    mesh(ball(.11),orb,g,0,0,1.06);glowSprite(0x50ff80,.8,.7,g).position.z=1.06},
  guard_shield:g=>{plate([[-.36,.42],[.36,.42],[.34,-.18],[0,-.62],[-.34,-.18]],.07,black_,g);plate([[-.05,.36],[.05,.36],[.05,-.46],[-.05,-.46]],.03,gold,g,0,0,.06);mesh(ball(.09),gold,g,0,.05,.07)}
};
/* 自分で選んだモデル：[長さ, 太い部分がある側] */
const SPEC={skel_sword:[1.2,'grip'],guard_mace:[1.15,'tip'],king_sword:[2.3,'grip'],witch_staff:[1.9,'tip'],guard_shield:[1.05,'shield']};
const custom={};
function fitWeapon(m,[len,wide]){
  m.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m),size=b.getSize(V()),center=b.getCenter(V()),turn=new THREE.Group(),holder=new THREE.Group();m.position.sub(center);turn.add(m);holder.add(turn);
  const axes=['x','y','z'].sort((a,c)=>size[c]-size[a]),long=axes[0],dir=V();dir[long]=1;
  if(wide=='shield'){const thin=V();thin[axes[2]]=1;turn.quaternion.setFromUnitVectors(thin,V(0,0,1));turn.scale.setScalar(len/size[long]);return holder}
  /* いちばん太い場所を探して、握る側を決める */
  let best=0,at=0;const p=V();m.updateMatrixWorld(true);m.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position;for(let i=0;i<a.count;i+=3){p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);const t=p[long]/size[long];p[long]=0;const r=p.length();if(r>best){best=r;at=t}}});
  if((at>0)==(wide=='grip'))dir.negate();
  turn.quaternion.setFromUnitVectors(dir,V(0,0,1));turn.scale.setScalar(len/size[long]);turn.position.z=len*.35;return holder;
}
Object.keys(SPEC).forEach(n=>{report('weapons/'+n,'読込中');new THREE.GLTFLoader().load(`weapons/${n}.glb`,g=>{custom[n]=fitWeapon(g.scene,SPEC[n]);report('weapons/'+n,'OK')},undefined,()=>report('weapons/'+n,'なし'))});
const give=(parent,name)=>{if(custom[name])parent.add(custom[name].clone());else MAKE[name](parent)};
const CARRY={skel:'skel_sword',guard:'guard_mace',king:'king_sword',witch:'witch_staff'};
const dressA=dressMob;dressMob=m=>{
  dressA(m);const o=m.u.model;if(!o||m.k=='wolf'||m.k=='beast')return;
  if(!o.held)o.held=group(o.body);o.held.children.slice().forEach(c=>o.held.remove(c));
  if(m.k=='archer'){if(gear.bow)o.held.add(gear.bow.clone());else mesh(new THREE.TorusGeometry(.55,.025,6,18,2.4),timber,o.held).rotation.set(0,-Math.PI/2,-1.2);return}
  give(o.held,CARRY[m.k]);
  if(m.k=='guard'){o.off=group(o.body);give(o.off,'guard_shield')}
};
const animateA=animate;animate=(m,dt)=>{
  animateA(m,dt);const o=m.u.model;if(!o.off)return;const b=o.bone.LeftHand;if(!b)return;
  o.off.position.copy(o.body.worldToLocal(b.getWorldPosition(V())));o.off.position.z+=.12;o.off.visible=m.s!='dead';
};
