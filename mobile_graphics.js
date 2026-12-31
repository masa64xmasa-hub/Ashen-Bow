/* ===== モバイル操作 ===== */
const mobile=matchMedia('(pointer:coarse)').matches,pad=$('touch'),ptr={};
if(mobile){
  document.body.classList.add('m');
  $('menu').children[1].innerHTML='左スティック：移動　画面ドラッグ：視点<br>射：長押しで引き絞り、ドラッグで照準、離して射る<br>狙：ズーム切替　矢：矢の切替　瓶：回復<br>横向き推奨';
  lock=()=>{if(/iP(ad|hone|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1))return;try{document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}};
}
const tap=code=>{dispatchEvent(new KeyboardEvent('keydown',{code}));setTimeout(()=>keys[code]=false,60)};
function stick(x,y){
  const l=Math.hypot(x,y),s=l>40?40/l:1;$('knob').style.transform=`translate(${x*s}px,${y*s}px)`;
  keys.KeyA=x<-14;keys.KeyD=x>14;keys.KeyW=y<-14;keys.KeyS=y>14;
}
pad.addEventListener('pointerdown',e=>{
  e.preventDefault();const t=e.target,k=t.dataset.k;
  if(t.id=='stick'){const r=t.getBoundingClientRect();ptr[e.pointerId]={move:true,x:r.x+60,y:r.y+60};stick(e.clientX-r.x-60,e.clientY-r.y-60)}
  else{
    ptr[e.pointerId]={k,x:e.clientX,y:e.clientY};
    if(k=='shot'&&P.roll<=0&&P.drink<=0&&P.st>5&&P.ammo[P.type]>0){charge=0;creakT=0}
    else if(k=='aim')aim=!aim;
    else if(k=='next'){charge=-1;setType((P.type+1)%3)}
    else if(k=='pause')pause();
    else if(k=='Space'||k=='KeyR')tap(k);
  }
  try{pad.setPointerCapture(e.pointerId)}catch(_){}
});
pad.addEventListener('pointermove',e=>{
  const p=ptr[e.pointerId];if(!p)return;
  if(p.move)return stick(e.clientX-p.x,e.clientY-p.y);
  const s=aim?.0028:.0058;yaw-=(e.clientX-p.x)*s;pitch=clamp(pitch-(e.clientY-p.y)*s,-.8,.8);p.x=e.clientX;p.y=e.clientY;
});
const up=e=>{const p=ptr[e.pointerId];if(!p)return;delete ptr[e.pointerId];if(p.move)stick(0,0);else if(p.k=='shot'&&charge>=0)e.type=='pointerup'?shoot():charge=-1};
pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);
/* ===== グラフィック強化 ===== */
function canvasTex(size,draw){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);return new THREE.CanvasTexture(c)}
const soft=canvasTex(128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.4,'#fff6');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,128,128)});
const rock=canvasTex(256,g=>{g.fillStyle='#999';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){g.fillStyle=Math.random()<.5?'#0002':'#fff2';g.beginPath();g.arc(rnd(0,256),rnd(0,256),rnd(1,i<60?18:4),0,7);g.fill()}g.strokeStyle='#2227';for(let i=0;i<14;i++){let x=rnd(0,256),y=rnd(0,256);g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++)g.lineTo(x+=rnd(-18,18),y+=rnd(0,20));g.stroke()}});
rock.wrapS=rock.wrapT=THREE.RepeatWrapping;
rock.encoding=THREE.sRGBEncoding;
Object.assign(stone,{map:rock,bumpMap:rock,bumpScale:.08,needsUpdate:true});stone.color.set(0x77716b);
scene.traverse(o=>{if(o.geometry&&o.geometry.type=='CircleGeometry')Object.assign(o.material,{bumpMap:tex,bumpScale:.12,roughness:.62,metalness:.15,needsUpdate:true})});
tex.anisotropy=8;renderer.shadowMap.type=THREE.PCFSoftShadowMap;moon.shadow.bias=-.0005;moon.intensity=1.05;
const rim=new THREE.DirectionalLight(0xa8323a,.55);rim.position.set(16,8,-18);scene.add(rim);
const sky=mesh(new THREE.SphereGeometry(90,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){float y=max(d.y,0.);vec3 c=mix(vec3(.08,.07,.09),vec3(.008,.01,.028),sqrt(y));
  c+=vec3(.16,.025,.02)*pow(1.-y,8.);vec2 q=d.xz/(y+.25)*2.;float cl=n(q)*.6+n(q*3.)*.3+n(q*9.)*.1;c+=vec3(.07,.06,.08)*smoothstep(.45,.85,cl);
  float m=dot(d,normalize(vec3(-.35,.3,-.89)));c+=vec3(2.4,2.1,1.7)*smoothstep(.9985,.9989,m)*(.7+.3*n(d.xy*90.))+vec3(.3,.26,.3)*pow(max(m,0.),90.);
  c+=step(.997,h(floor(d.xz/(y+.1)*120.)))*y*.6;gl_FragColor=vec4(c,1.);}`}));
sky.castShadow=sky.receiveShadow=false;
armor.envMapIntensity=iron.envMapIntensity=gold.envMapIntensity=bladeM.envMapIntensity=2.5;bladeM.emissiveIntensity=3;
/* 遠景の廃城 */
const black=new THREE.MeshBasicMaterial({color:0x07070c,fog:false});
for(let i=0;i<34;i++){const a=i/34*6.283+rnd(-.05,.05),h=rnd(6,22),r=rnd(48,62),x=Math.cos(a)*r,z=Math.sin(a)*r;mesh(box(rnd(3,7),h,3),black,scene,x,h/2,z).lookAt(0,h/2,0);if(i%3==0)mesh(new THREE.ConeGeometry(2,7,4),black,scene,x,h+3,z)}
/* 鎧の装飾 */
for(let i=0;i<3;i++){mesh(cyl(.9-i*.1,.98-i*.1,.14,8),gold,boss,0,2.65-i*.45,0);[-.95,.95].forEach(x=>mesh(new THREE.ConeGeometry(.09,.5,6),iron,boss,x+(i-1)*.22*Math.sign(x),3.15-Math.abs(i-1)*.1,0).rotation.z=-x*.4)}
[-.45,.45].forEach(x=>{mesh(ball(.3),gold,boss,x,1.05,.15);mesh(box(.6,.22,.75),iron,boss,x,.12,.1)});
mesh(box(.12,.12,2.4),new THREE.MeshBasicMaterial({color:new THREE.Color(1.8,.5,.15)}),arm,0,0,2.4).scale.set(.85,.3,1);
mesh(cyl(.3,.3,.12),gold,body,0,.45,.02);const quiver=mesh(cyl(.13,.1,.8),iron,body,.18,.2,-.45);quiver.rotation.z=-.5;
const glowSprite=(color,s,op,parent=scene)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color,opacity:op,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.scale.set(s,s,1);parent.add(o);return o};
const flames=fires.map(f=>{f.f.material.color.setRGB(2.6,.9,.2);glowSprite(0xff5a14,6,.35).position.set(f.x,1.6,f.z);
  return Array.from({length:7},(_,i)=>{const s=glowSprite(i<3?0xffc050:0xe0400c,1,.8);s.userData={x:f.x,z:f.z,p:i/7};return s})}).flat();
const mist=Array.from({length:mobile?18:34},()=>{const s=glowSprite(0x6a6a80,rnd(6,11),.09);s.material.blending=THREE.NormalBlending;s.scale.y*=.3;s.position.set(rnd(-20,20),rnd(.2,.9),rnd(-20,20));return s});
const aura=glowSprite(0xd01020,6,0,boss);aura.position.y=2;
const ashN=mobile?300:800,ashG=new THREE.BufferGeometry().setFromPoints(Array.from({length:ashN},()=>V(rnd(-22,22),rnd(0,12),rnd(-22,22))));
const ash=new THREE.Points(ashG,new THREE.PointsMaterial({map:soft,color:0xffa060,size:.11,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(ash);
const rune=mesh(new THREE.PlaneGeometry(18,18),new THREE.MeshBasicMaterial({transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending,map:canvasTex(1024,g=>{g.strokeStyle='#c99a3c';g.lineWidth=4;g.translate(512,512);[500,470,330,120].forEach(r=>{g.beginPath();g.arc(0,0,r,0,7);g.stroke()});for(let i=0;i<48;i++){g.rotate(Math.PI/24);g.strokeRect(-9,-452,rnd(8,20),rnd(14,30));if(i%6==0){g.beginPath();g.moveTo(0,-120);g.lineTo(0,-330);g.stroke()}}})}),scene,0,.02,0);
rune.rotation.x=-Math.PI/2;
/* ===== 描画補助 ===== */
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.25:1.5));
const raw=renderer.render.bind(renderer);let prev=0,slow=0;
renderer.render=(s,c)=>{
  const now=performance.now()/1000,dt=Math.min(.05,now-prev);
  if(prev&&now-prev>.03&&++slow==180)renderer.setPixelRatio(1);
  prev=now;
  flames.forEach(f=>{const u=f.userData,p=(now*1.3+u.p)%1;f.position.set(u.x+Math.sin(p*9+u.p*20)*.18*p,.8+p*1.9,u.z);f.scale.setScalar(1.1*(1-p)+.1);f.material.opacity=.8*(1-p)});
  mist.forEach((m,i)=>{m.position.x+=dt*(.2+i%3*.1);if(m.position.x>22)m.position.x=-22});
  const a=ashG.attributes.position;for(let i=0;i<ashN;i++){let y=a.getY(i)+dt*(.25+i%5*.08);if(y>12)y=0;a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(now+i)*dt*.3)}a.needsUpdate=true;
  aura.material.opacity=B.rage&&mode=='play'?.3+Math.sin(now*6)*.1:0;rune.rotation.z=now*.02;
  c.zoom=c.aspect<1?.72:1;
  const on=mobile&&!paused&&mode=='play';
  if(!on&&pad.style.display=='block'){stick(0,0);for(const k in ptr)delete ptr[k]}
  pad.style.display=on?'block':'none';
  c.updateProjectionMatrix();
  (window.post||raw)(s,c);
};
