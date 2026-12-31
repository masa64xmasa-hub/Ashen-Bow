/* ===== 明るさ（画面が黒く潰れないように） ===== */
renderer.toneMappingExposure=1.6;
scene.fog.color.set(0x2b2a3a);scene.fog.density=.013;scene.background.set(0x2b2a3a);
scene.add(new THREE.HemisphereLight(0xaab4d8,0x5a4438,.9));moon.intensity=1.6;rim.intensity=1.3;rim.color.set(0xff5a48);
const lamp=new THREE.PointLight(0xffdcb4,1.1,16);scene.add(lamp);
const bossLight=new THREE.PointLight(0xff4a30,1.4,9);boss.add(bossLight);bossLight.position.set(0,3,2);
scene.traverse(o=>{if(o.geometry&&o.geometry.type=='CircleGeometry'){o.material.color.setScalar(2.4);o.material.metalness=0;o.material.roughness=.85}});
/* 環境マップなしでは金属が黒くなるので抑える */
[[armor,0x8b8794],[iron,0x6a6872],[gold,0xc9a04a],[bladeM,0xc4c6d4]].forEach(([m,c])=>{m.color.set(c);m.metalness=.3;m.roughness=.42});
stone.color.set(0xb4aca2);hood.color.set(0x4a4252);leather.color.set(0x5c4030);cloth.color.set(0x8a1420);cloth.emissive.set(0x1c0204);
pgeo.scale(.5,.5,.5);
fires.forEach(f=>{f.f.material.color.setRGB(1,.45,.08);f.f.scale.setScalar(.7)});
/* ===== ダークファンタジー装飾 ===== */
function horn(par,pts,r,m){
  const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),g=new THREE.TubeGeometry(curve,20,r,8),p=g.attributes.position;
  for(let i=0;i<=20;i++){const c=curve.getPointAt(i/20),k=1-i/21;for(let j=0;j<9;j++){const n=i*9+j,v=V().fromBufferAttribute(p,n).sub(c).multiplyScalar(k).add(c);p.setXYZ(n,v.x,v.y,v.z)}}
  g.computeVertexNormals();return mesh(g,m,par);
}
const bone=mat(0xd8ccb0,{roughness:.6}),ember=new THREE.MeshBasicMaterial({color:0xff2a14});
[-1,1].forEach(s=>{
  horn(helm,[[s*.34,.15,0],[s*.8,.3,-.05],[s*1,.75,.05],[s*.78,1.2,.3]],.14,bone);
  horn(boss,[[s*1.15,2.95,0],[s*1.55,3.3,-.15],[s*1.6,3.85,-.3]],.13,iron);
  mesh(box(.14,.06,.06),ember,helm,s*.13,.03,.47);
  for(let i=0;i<4;i++)horn(boss,[[s*.15,2.55-i*.17,.62],[s*.5,2.5-i*.17,.68],[s*.72,2.38-i*.17,.4]],.055,bone);
});
const skull=group(boss,0,1.45,.62);mesh(ball(.18),bone,skull);mesh(box(.18,.12,.14),bone,skull,0,-.17,.03);[-.07,.07].forEach(x=>mesh(ball(.045),ember,skull,x,0,.16));
mesh(ball(.13),ember,boss,0,2.34,.74);
for(let i=0;i<5;i++)horn(boss,[[0,2.9-i*.28,-.5],[0,3.1-i*.3,-1.05],[0,3.45-i*.32,-1.2]],.09,bone);
/* 狩人：覆面・光る眼・肩当て・外套 */
mesh(box(.27,.13,.1),leather,body,0,.63,.15);
const eye=new THREE.MeshBasicMaterial({color:0x8fe8ff});[-.065,.065].forEach(x=>mesh(box(.05,.022,.02),eye,body,x,.735,.19));
[0,1,2].forEach(i=>lathe([[.22-i*.02,-.06-i*.09],[.16-i*.02,.05-i*.09],[0,.1-i*.09]],iron,body,.33,.47,0));
horn(body,[[.34,.52,0],[.52,.66,-.08],[.55,.9,-.18]],.05,bone);
[-1,1].forEach(s=>horn(bow,[[0,s*.57,-.2],[0,s*.74,-.14],[0,s*.8,.08]],.035,bone));
/* ===== カメラが障害物にめり込まないように ===== */
window.post=(s,c)=>{
  const from=hero.position.clone();from.y+=1.7;const to=c.position.clone(),p=V();
  for(let i=1;i<=20;i++){p.lerpVectors(from,to,i/20);
    if(pillars.some(o=>p.y<o.h+.8&&Math.hypot(p.x-o.x,p.z-o.z)<o.r+.3)){c.position.lerpVectors(from,to,Math.max(.25,(i-1)/20));break}}
  lamp.position.copy(c.position);lamp.position.y+=1.5;
  raw(s,c);
};
