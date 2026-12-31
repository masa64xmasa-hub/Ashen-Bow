/* ===== 教会：隙間をふさぐ ===== */
[[-10,84.7],[10,84.7],[-10,51.4],[10,51.4]].forEach(([x,z])=>mesh(box(1.4,7.8,2),stone,scene,x,3.9,z));
/* ===== 基礎と階段（建物の根元） ===== */
const base=lin(0x6f685e,{roughness:1});
const slab=(x,y,z,w,h,d)=>mesh(box(w,h,d),base,scene,x,y,z);
[-10.1,10.1].forEach(x=>{slab(x,.22,68,1.5,.44,35.6);slab(x,.55,68,1.15,.22,35.2)});slab(0,.22,85,21.7,.44,1.5);
[-7.25,7.25].forEach(x=>slab(x,.22,51,7,.44,1.7));slab(0,.03,50.3,8,.06,1);slab(0,.02,49.4,9,.04,.8);
[[-150,10,61.4,3.4],[-150,70,61.4,3.4],[-180,40,3.4,58],[-120,23,3.4,24],[-120,57,3.4,24]].forEach(([x,z,w,d])=>slab(x,.4,z,w,.8,d));
slab(-166,.35,40,19.4,.7,23.4);[-4.4,4.4].forEach(a=>slab(riverX(40)+a,-.65,40,1.4,1.4,5.4));
/* ===== 当たり判定を足す ===== */
for(let z=68;z<=76;z+=4)walls.push([-7.5,-3.5,z-.45,z+.55],[3.5,7.5,z-.45,z+.55]);
walls.push([-1.75,1.75,82.4,83.7]);
[[0,62,.4,2.6],[-4,51,.75,7],[4,51,.75,7]].forEach(([x,z,r,h])=>pillars.push({x,z,r,h}));
for(const x of[-5,5])for(const z of[28,36,44])pillars.push({x,z,r:.6,h:4});
scene.children.forEach(o=>{const g=o.geometry;if(o.visible&&g&&g.type=='IcosahedronGeometry'&&g.parameters.radius>.55)pillars.push({x:o.position.x,z:o.position.z,r:g.parameters.radius*.95,h:g.parameters.radius})});
/* カメラが壁を突き抜けない */
const beforeT=scene.onBeforeRender;
scene.onBeforeRender=function(...a){
  const from=hero.position.clone();from.y+=1.7;const to=camera.position.clone(),p=V(),g=from.y-1.7;
  for(let i=1;i<=24;i++){p.lerpVectors(from,to,i/24);
    if(p.y-g<7.5&&walls.some(([x0,x1,z0,z1])=>p.x>x0-.25&&p.x<x1+.25&&p.z>z0-.25&&p.z<z1+.25)){camera.position.lerpVectors(from,to,Math.max(.1,(i-1.5)/24));camera.updateMatrixWorld();break}}
  beforeT&&beforeT.apply(this,a);
};
/* ===== 起伏 ===== */
function groundH(x,z){
  const flat=Math.max(paved(x,z),8-Math.hypot(x,z+38));
  let h=((vn(x*.03+7,z*.03+3)-.5)*11+(vn(x*.1,z*.1)-.5)*1.6)*clamp((-flat-2)/14,0,1)*lerp(.45,1,clamp((trail(x,z)-2)/10,0,1));
  return lerp(h,-1.2,clamp((10-Math.abs(x-riverX(z)))/4.5,0,1));
}
const footH=(x,z)=>Math.abs(z-40)<3.2&&Math.abs(x-riverX(40))<9.5?.15:groundH(x,z);
scene.children.forEach(o=>{
  if(o.geometry&&o.geometry.attributes.w){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,groundH(p.getX(i),p.getZ(i)));o.geometry.computeVertexNormals()}
  else if(o.isInstancedMesh){const m=new THREE.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.elements[13]+=groundH(m.elements[12],m.elements[14])-.08;o.setMatrixAt(i,m)}o.instanceMatrix.needsUpdate=true}
  else if(o.material&&o.material.uniforms===water)o.position.y=-.45;
  else if(o!==sky&&o!==hero&&o!==boss&&(o.isMesh||o.isGroup||o.isSprite||o.isPointLight)&&Math.abs(o.position.x)<230&&!foes.some(f=>f.g===o))o.position.y+=footH(o.position.x,o.position.z);
});
/* 草も地形に沿わせる */
const hmap=canvasTex(512,(g,n)=>{const d=g.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=(groundH(i/n*470-235,j/n*380-235)+8)*16;d.data.set([v,v,v,255],(j*n+i)*4)}g.putImageData(d,0,0)});
hmap.flipY=false;hmap.generateMipmaps=false;hmap.minFilter=THREE.LinearFilter;
scene.children.forEach(o=>{if(o.material&&o.material.uniforms===gr){gr.hmap={value:hmap};o.material.vertexShader=o.material.vertexShader.replace('uniform float time;','uniform float time;uniform sampler2D hmap;').replace('p.xz+=c;','p.xz+=c;p.y+=texture2D(hmap,(c+235.)/vec2(470.,380.)).r*255./16.-8.;');o.material.needsUpdate=true}});
/* 動くものは描くときだけ地形の高さに持ち上げる */
const postT=window.post;window.post=(s,c)=>{
  const list=[hero,boss,...foes.map(f=>f.g),...arrows.map(a=>a.o),...parts.map(q=>q.o),...waves.map(w=>w.o),...rains.flatMap(r=>r.o)],old=list.map(o=>o.position.y),cy=c.position.y;
  list.forEach(o=>o.position.y+=footH(o.position.x,o.position.z));
  c.position.y=Math.max(cy+footH(hero.position.x,hero.position.z),footH(c.position.x,c.position.z)+.5);
  postT(s,c);
  list.forEach((o,i)=>o.position.y=old[i]);c.position.y=cy;
};
/* 矢は起伏に沿わず、まっすぐ飛ぶ（高さは地面からの差で管理しているので毎回打ち消す） */
const gy=p=>footH(p.x,p.z);
const shotsT=updateShots;updateShots=dt=>{
  arrows.forEach(a=>{if(a.h===undefined)a.h=gy(a.o.position)});
  shotsT(dt);
  arrows.forEach(a=>{const h=gy(a.o.position);a.o.position.y+=a.h-h;a.h=h});
};
/* 照準：画面の中心にある地点を、起伏を含めて探して狙う */
const shootT=shoot;shoot=()=>{
  const n=arrows.length;shootT();if(arrows.length<=n)return;
  const a=arrows[n],o=a.o.position,me=gy(hero.position),rd=look(),eye=camera.position.clone();eye.y+=me;
  const w=V(),f=V();
  for(let d=eye.distanceTo(hero.position.clone().setY(me));d<70;d+=.2){w.copy(eye).addScaledVector(rd,d);f.copy(w);f.y-=gy(w);if(bossAt(f)||blocked(f))break}
  const from=o.clone();from.y+=me;o.y=from.y-gy(o);a.h=gy(o);
  a.v.copy(w.sub(from).normalize().multiplyScalar(a.v.length()));a.o.lookAt(o.clone().add(a.v));
};
/* ホーム画面版で下が切れないように */
if(navigator.standalone){const st=document.createElement('style');st.textContent='html,body{height:100vh!important}';document.head.append(st);dispatchEvent(new Event('resize'))}
