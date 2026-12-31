/* ===== 露出と光 ===== */
renderer.toneMappingExposure=1.1;
let hemiN=0;scene.children.forEach(o=>{if(o.isHemisphereLight)o.intensity=hemiN++?0:.55;if(o.isAmbientLight)o.intensity=.06});
moon.intensity=1.5;moon.color.set(0xaebfe8);rim.intensity=.9;lamp.intensity=.4;bossLight.intensity=.7;
scene.fog.color.set(0x171722);scene.background.set(0x171722);scene.fog.density=.024;
/* ===== 色（sRGB→リニア変換で白浮きを防ぐ） ===== */
[[armor,0x55545e],[iron,0x45434a],[gold,0x8a6a2c],[bladeM,0x9a9ca8],[cloth,0x4e0b12],[hood,0x25222a],[leather,0x3d281c],[bone,0xa89a7e],[stone,0x8a847c],[crimson,0x3c080d],[dark,0x1a171c]].forEach(([m,c])=>m.color.set(c));
const done_=new Set();
scene.traverse(o=>{const m=o.material;if(o.isMesh&&m&&(m.isMeshStandardMaterial||m.isMeshBasicMaterial)&&!done_.has(m)){done_.add(m);m.color.convertSRGBToLinear()}});
/* ===== 表面の凹凸（傷・革目・布目） ===== */
function bumps(paint,rep){
  const n=256,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.fillStyle='#888';g.fillRect(0,0,n,n);paint(g);
  const h=g.getImageData(0,0,n,n).data,out=g.createImageData(n,n),at=(x,y)=>h[(((y+n)%n)*n+(x+n)%n)*4]/255;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=V((at(x-1,y)-at(x+1,y))*2,(at(x,y+1)-at(x,y-1))*2,1).normalize(),i=(y*n+x)*4;out.data.set([v.x*127+128,v.y*127+128,v.z*127+128,255],i)}
  g.putImageData(out,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);return t;
}
const dots=(g,n,r)=>{for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?'#5556':'#bbb6';g.beginPath();g.arc(rnd(0,256),rnd(0,256),rnd(.5,r),0,7);g.fill()}};
const scratched=bumps(g=>{dots(g,500,5);for(let i=0;i<140;i++){g.strokeStyle=i%2?'#333':'#ddd';g.lineWidth=rnd(.4,1.4);const x=rnd(0,256),y=rnd(0,256);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-30,30),y+rnd(-8,8));g.stroke()}},2);
const grain=bumps(g=>dots(g,5000,2.5),3);
const weave=bumps(g=>{for(let i=0;i<256;i+=4){g.fillStyle='#4447';g.fillRect(i,0,2,256);g.fillStyle='#ccc6';g.fillRect(0,i,256,2)}},3);
[[armor,scratched,.62,.45],[iron,scratched,.6,.4],[gold,scratched,.45,.6],[bladeM,scratched,.32,.6],[leather,grain,.75,0],[cloth,weave,.95,0],[hood,weave,.95,0],[bone,grain,.7,0]].forEach(([m,t,r,mt])=>Object.assign(m,{normalMap:t,roughness:r,metalness:mt,needsUpdate:true}));
/* ===== 石畳と石壁（実写テクスチャ、読めなければ元のまま） ===== */
const floor_=[];scene.traverse(o=>{if(o.geometry&&o.geometry.type=='CircleGeometry')floor_.push(o.material)});
floor_.forEach(m=>{m.color.setScalar(1.5);m.roughness=.8});
const loader_=new THREE.TextureLoader();
function photo(name,rep,list,tint){
  [['diff','map'],['nor_gl','normalMap'],['rough','roughnessMap']].forEach(([s,k])=>loader_.load(`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${name}/${name}_${s}_1k.jpg`,t=>{
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=8;if(k=='map')t.encoding=THREE.sRGBEncoding;
    list.forEach(m=>{m[k]=t;if(k=='map')m.color.setScalar(tint);if(k=='normalMap')m.bumpMap=null;if(k=='roughnessMap')m.roughness=1;m.needsUpdate=true})}));
}
photo('cobblestone_floor_08',9,floor_,.8);photo('castle_brick_07',2,[stone],.6);
/* ===== 造形の追加 ===== */
body.children.forEach(o=>{const g=o.geometry;if(!g||g.type!='SphereGeometry')return;if(g.parameters.radius>.2)o.visible=false;else o.material=new THREE.MeshBasicMaterial({color:0x020203})});
const cowl=new THREE.Mesh(new THREE.LatheGeometry([[.3,.48],[.22,.58],[.24,.74],[.21,.88],[.11,.98],[0,1.03]].map(p=>V2(...p)),24,.75,Math.PI*2-1.5),hood);cowl.castShadow=true;body.add(cowl);
function rags(par,r1,r2,top,len,m,sz){
  const g=new THREE.CylinderGeometry(r1,r2,len,40,5,true),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.09*Math.sin(a*11);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k*sz);if(p.getY(i)<-len/2+.01)p.setY(i,p.getY(i)+Math.random()*len*.3)}
  g.computeVertexNormals();mesh(g,m,par,0,top-len/2,0);
}
rags(body,.23,.38,-.05,.55,hood,.8);rags(boss,.66,.95,1.5,.95,cloth,.7);
[-1,1].forEach(s=>{for(let i=0;i<3;i++){const t=plate([[-.2,0],[.2,0],[.14,-.34],[0,-.44],[-.14,-.34]],.05,i%2?iron:armor,boss,s*.45,1.45-i*.24,.6+i*.05);t.rotation.x=-.18}
  lathe([[.1,-.2],[.13,0],[.11,.16]],iron,body,s*.3,.14,.18)});
