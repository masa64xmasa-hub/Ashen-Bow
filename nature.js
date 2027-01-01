/* ===== 一枚の地面・草・木（継ぎ目をなくす） ===== */
scene.traverse(o=>{if(o.isInstancedMesh)o.visible=false;else if(o.isMesh&&(o.material===moss||(o.material===floor_[0])))o.visible=false;
  else if(o.isMesh&&o.material===stone&&Math.abs(Math.abs(o.position.x)-5)<.1&&o.position.z>25&&o.position.z<51)o.visible=false});
for(let i=pillars.length-1;i>=0;i--)if(pillars[i].h==7&&pillars[i].r==.55)pillars.splice(i,1);
for(let i=0;i<20;i++)if(i!=5&&i!=15){const a=i/20*6.283;pillars.push({x:Math.cos(a)*22.6,z:Math.sin(a)*22.6,r:.8,h:6})}
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5;return s-Math.floor(s)};
function vn(x,z){const i=Math.floor(x),j=Math.floor(z);let a=x-i,b=z-j;a*=a*(3-2*a);b*=b*(3-2*b);return lerp(lerp(hash(i,j),hash(i+1,j),a),lerp(hash(i,j+1),hash(i+1,j+1),a),b)}
const paved=(x,z)=>Math.max(Math.min(52-Math.abs(x+160),65-Math.abs(z-40)),23-Math.hypot(x,z),Math.min(3.5-Math.abs(x),z-18,52-z),Math.min(11-Math.abs(x),z-49,86-z));
const trail=(x,z)=>Math.min(z<-20?Math.abs(x-Math.sin(z*.08)*7):99,Math.abs(x)>5&&x>-120&&x<140?Math.abs(z-40):99);
const riverX=z=>70+Math.sin(z*.04)*12;
const soil=canvasTex(512,g=>{g.fillStyle='#8a8a78';g.fillRect(0,0,512,512);for(let i=0;i<9000;i++){g.strokeStyle=['#5d6248','#a9a98a','#6d5f4a','#4c4f3c','#b5ae98'][i%5];g.lineWidth=rnd(1,3);const x=rnd(0,512),y=rnd(0,512);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-7,7),y+rnd(-9,9));g.stroke()}});
soil.wrapS=soil.wrapT=THREE.RepeatWrapping;soil.anisotropy=8;
const gu={soil:{value:soil},pave:{value:tex}};
loader_.load('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/cobblestone_floor_08/cobblestone_floor_08_diff_1k.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;gu.pave.value=t});
{const g=new THREE.PlaneGeometry(470,380,235,190);g.rotateX(-Math.PI/2);g.translate(0,0,-45);
const p=g.attributes.position,w=[],col=[];
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),n=vn(x*.3,z*.3),big=vn(x*.05,z*.05);
  w.push(clamp((paved(x,z)+(n-.5)*7)/3+.5,0,1));
  const d=Math.max(clamp((3.5-trail(x,z)+(n-.5)*3)/2,0,1),clamp((9-Math.abs(x-riverX(z))+(n-.5)*3)/2,0,1)),k=.55+big*.6;col.push(lerp(.16,.24,d)*k,lerp(.22,.17,d)*k,lerp(.12,.11,d)*k)}
g.setAttribute('w',new THREE.Float32BufferAttribute(w,1));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92});
m.onBeforeCompile=s=>{Object.assign(s.uniforms,gu);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float w;varying float vW;varying vec2 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=w;vP=position.xz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D soil,pave;varying float vW;varying vec2 vP;').replace('#include <color_fragment>','{vec3 g=pow(texture2D(soil,vP*.23).rgb,vec3(2.2))*vColor*3.2;vec3 st=pow(texture2D(pave,vP*.22).rgb,vec3(2.2))*.9;diffuseColor.rgb=mix(g,st,smoothstep(.15,.85,vW+(texture2D(soil,vP*.11).g-.5)*.6));}')};
mesh(g,m).castShadow=false}
/* 揺れる草：主人公の周りに常に生える */
const gr={time:{value:0},center:{value:new THREE.Vector2()},fogColor:{value:scene.fog.color},fogDensity:{value:.02}};
{const g=new THREE.InstancedBufferGeometry(),v=[];for(let i=0;i<5;i++){const x=rnd(-.3,.3),z=rnd(-.3,.3),h=rnd(.3,.65);v.push(x-.025,0,z,x+.025,0,z,x+rnd(-.15,.15),h,z+rnd(-.15,.15))}
g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));const n=mobile?3200:12000,off=new Float32Array(n*3);for(let i=0;i<n*3;i+=3){off[i]=rnd(0,44);off[i+1]=rnd(0,44);off[i+2]=Math.random()}
g.setAttribute('off',new THREE.InstancedBufferAttribute(off,3));g.instanceCount=n;
const o=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:gr,
vertexShader:`attribute vec3 off;uniform float time;uniform vec2 center;varying float vy,vr,vd;
void main(){vec2 c=mod(off.xy-center+22.,44.)-22.+center;
float pv=max(23.-length(c),max(min(3.5-abs(c.x),min(c.y-18.,52.-c.y)),min(11.-abs(c.x),min(c.y-49.,86.-c.y))));
float tr=c.y<-20.?abs(c.x-sin(c.y*.08)*7.):99.;if(abs(c.x)>5.&&c.x>-120.&&c.x<140.)tr=min(tr,abs(c.y-40.));tr=min(tr,abs(c.x-70.-sin(c.y*.04)*12.)-4.5);pv=max(pv,min(52.-abs(c.x+160.),65.-abs(c.y-40.)));
float s=(.5+off.z)*(1.-smoothstep(16.,22.,length(c-center)))*(1.-smoothstep(-2.,.5,pv))*smoothstep(1.5,4.,tr);
float a=off.z*6.283;vec3 p=position;p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;p.y*=s;
p.x+=sin(time*1.7+c.x*.35+c.y*.25)*.22*p.y*p.y;p.xz+=c;if(s<.02)p=vec3(0.,-9.,0.);
vy=position.y;vr=off.z;vec4 mv=viewMatrix*vec4(p,1.);vd=-mv.z;gl_Position=projectionMatrix*mv;}`,
fragmentShader:`uniform vec3 fogColor;uniform float fogDensity;varying float vy,vr,vd;
void main(){vec3 col=mix(vec3(.04,.07,.035),mix(vec3(.24,.34,.18),vec3(.36,.34,.19),vr),vy*1.7);
gl_FragColor=vec4(mix(col,fogColor,1.-exp(-fogDensity*fogDensity*vd*vd)),1.);}`}));
o.frustumCulled=false;scene.add(o)}
/* 葉のある木 */
const leafTex=canvasTex(256,g=>{for(let i=0;i<420;i++){const a=rnd(0,6.3),r=Math.sqrt(Math.random())*112;g.fillStyle=['#2c4226','#3d5530','#1f3020','#52633a'][i%4];g.beginPath();g.ellipse(128+Math.cos(a)*r,128+Math.sin(a)*r,rnd(8,17),rnd(3,7),rnd(0,3.1),0,7);g.fill()}});
leafTex.encoding=THREE.sRGBEncoding;
function merge(list){const pos=[],nor=[],uv=[];list.forEach(g=>{const n=g.index?g.toNonIndexed():g;pos.push(...n.attributes.position.array);nor.push(...n.attributes.normal.array);uv.push(...n.attributes.uv.array)});
  const o=new THREE.BufferGeometry();[['position',pos,3],['normal',nor,3],['uv',uv,2]].forEach(([k,a,s])=>o.setAttribute(k,new THREE.Float32BufferAttribute(a,s)));return o}
const wood_=[new THREE.CylinderGeometry(.14,.42,6,9).translate(0,3,0)];
for(let i=0;i<6;i++)wood_.push(new THREE.CylinderGeometry(.03,.11,2.4,5).translate(0,1.2,0).rotateZ(rnd(.7,1.2)).rotateY(i*1.1).translate(0,3+i*.45,0));
const cards=[];for(let i=0;i<15;i++){const y=rnd(3.6,7.8),r=rnd(.2,2.4)*(1.25-(y-3.6)/6),a=rnd(0,6.3);cards.push(new THREE.PlaneGeometry(2.4,2.4).rotateX(rnd(-1.2,1.2)).rotateY(rnd(0,6.3)).translate(Math.cos(a)*r,y,Math.sin(a)*r))}
const woods=[];
for(let i=0;i<9000&&woods.length<(mobile?340:950);i++){const north_=i%4>0,x=rnd(-218,218),z=north_?rnd(-220,-30):rnd(-25,130);
  if(paved(x,z)>-7||trail(x,z)<5||Math.abs(x-riverX(z))<10||(Math.abs(x+160)<60&&Math.abs(z-40)<73)||Math.hypot(x,z+38)<8||spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<4)||woods.some(t=>Math.hypot(t[0]-x,t[2]-z)<4.2))continue;
  woods.push([x,0,z,rnd(.75,1.5),rnd(0,6)]);pillars.push({x,z,r:.45,h:6})}
scatter(merge(wood_),bark,woods,true);
scatter(merge(cards),new THREE.MeshStandardMaterial({map:leafTex,alphaTest:.45,side:THREE.DoubleSide,roughness:1,emissive:0x0a1208}),woods,false);
/* 野の遺跡と岩、世界の端の山並み */
for(let i=0;i<130;i++){const x=rnd(-210,210),z=rnd(-200,120);if(paved(x,z)<-6&&trail(x,z)>5&&Math.abs(x-riverX(z))>9){if(i%6)boulder(x,z,rnd(.3,1.4));else{column(x,z,rnd(2,6),rnd(.5,.9));pillars.push({x,z,r:1,h:5})}}}
const peak=new THREE.MeshBasicMaterial({color:0x0b0d16,fog:false});
for(let i=0;i<64;i++){const a=i/64*6.283,h=rnd(14,34),o=mesh(new THREE.ConeGeometry(rnd(14,24),h,5),peak,scene,Math.cos(a)*245,h/2-2,-45+Math.sin(a)*205);o.castShadow=o.receiveShadow=false}
/* ===== 壁は見えている建物と世界の端だけ ===== */
const walls=[[-10.6,-9.4,52,85],[9.4,10.6,52,85],[-10.6,10.6,84.4,85.6],[-10.5,-4,50.5,51.5],[4,10.5,50.5,51.5]];
collide=(p,r)=>{
  for(const c of pillars){const dx=p.x-c.x,dz=p.z-c.z,m=c.r+r;if(Math.abs(dx)<m&&Math.abs(dz)<m){const d=Math.hypot(dx,dz);if(d<m&&d>0){p.x=c.x+dx/d*m;p.z=c.z+dz/d*m}}}
  for(const[a,b,c,d]of walls)if(p.x>a-r&&p.x<b+r&&p.z>c-r&&p.z<d+r){const e=[p.x-a+r,b+r-p.x,p.z-c+r,d+r-p.z],i=e.indexOf(Math.min(...e));if(i==0)p.x=a-r;else if(i==1)p.x=b+r;else if(i==2)p.z=c-r;else p.z=d+r}
  p.x=clamp(p.x,-220,220);p.z=clamp(p.z,-218,126);
};
const solidN=blocked;blocked=p=>solidN(p)||(p.y<7&&walls.some(([a,b,c,d])=>p.x>a&&p.x<b&&p.z>c&&p.z<d));
/* 遠くへ離れると騎士は持ち場へ戻る */
const playerN=updatePlayer;updatePlayer=dt=>{playerN(dt);
  if(fight&&hero.position.distanceTo(boss.position)>55){fight=false;B.hp=1000;B.s='idle';B.t=1.8;B.rage=false;armor.emissive.setHex(0);boss.position.set(0,0,-6);waves.forEach(w=>scene.remove(w.o));waves=[];rains.forEach(r=>r.o.forEach(o=>scene.remove(o)));rains=[];say('騎士は持ち場へ戻った')}
};
moon.shadow.camera.left=moon.shadow.camera.bottom=-42;moon.shadow.camera.right=moon.shadow.camera.top=42;moon.shadow.camera.far=90;moon.shadow.camera.updateProjectionMatrix();
const postN=window.post;window.post=(s,c)=>{gate.visible=north.visible=false;gr.time.value=performance.now()/1000;gr.center.value.set(hero.position.x,hero.position.z);postN(s,c);gr.fogDensity.value=scene.fog.density};
$('start').disabled=false;
