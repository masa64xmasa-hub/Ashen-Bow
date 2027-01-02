/* ===== 大地図（起伏の陰影、霧、拡大縮小、篝火への転移） ===== */
const fixSave=()=>{save.lit=save.lit||{};save.down=save.down||{};save.seen=save.seen||{}};fixSave();
const resetMap=reset;reset=()=>{fixSave();resetMap()};
const WX=-235,WZ=-235,WW=470,WH=380;
let base_=null,fog_=null,view={x:0,z:40,k:3},seenT=0,pick=null;
function reveal(x,z){let n=false;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const key=Math.round(x/22+i)+','+Math.round(z/22+j);if(i*i+j*j<=5&&!save.seen[key]){save.seen[key]=1;n=true}}return n}
const playerMap=updatePlayer;updatePlayer=dt=>{playerMap(dt);seenT-=dt;if(seenT<=0&&mode=='play'){seenT=1;if(reveal(hero.position.x,hero.position.z))store()}};
function terrainImage(){
  const c=document.createElement('canvas');c.width=WW;c.height=WH;const g=c.getContext('2d'),d=g.createImageData(WW,WH),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  for(let j=0;j<WH;j++)for(let i=0;i<WW;i++){
    const x=WX+i,z=WZ+j,n=vn(x*.09,z*.09),m=vn(x*.35,z*.35),h=groundH(x,z),shade=clamp((groundH(x-2,z-2)-h)*-.22,-.35,.35);
    let col=mix([112,104,66],[146,128,82],n);
    const forest=clamp((-z-22)/30+(vn(x*.04,z*.04)-.5)*1.5,0,1);col=mix(col,[66,76,52],forest);
    if(x>85)col=mix(col,[92,90,74],clamp((x-85)/30,0,1));
    if(trail(x,z)<2.2)col=[176,152,108];
    if(paved(x,z)>0)col=[158,142,112];
    const r=Math.abs(x-riverX(z));if(r<9)col=r<5.5?mix([52,78,86],[82,108,110],r/5.5):[150,134,94];
    const s=1+shade+(m-.5)*.16;d.data.set([col[0]*s,col[1]*s,col[2]*s,255],(j*WW+i)*4);
  }
  g.putImageData(d,0,0);
  /* 木々 */
  pillars.forEach(p=>{if(p.h!=6||p.r!=.45)return;const x=p.x-WX,z=p.z-WZ,s=2.2+vn(p.x,p.z)*1.6;
    g.fillStyle='#1c1a1088';g.beginPath();g.arc(x+1.6,z+1.6,s,0,7);g.fill();g.fillStyle=p.z<-28?'#3f5034':'#596238';g.beginPath();g.arc(x,z,s,0,7);g.fill();g.fillStyle='#9a9a6055';g.beginPath();g.arc(x-.7,z-.7,s*.5,0,7);g.fill()});
  /* 世界の果ての山脈 */
  for(let a=0;a<6.283;a+=.07){const r=1+vn(a*9,3)*.08,x=clamp(235+Math.cos(a)*300*r,6,464),z=clamp(190+Math.sin(a)*250*r,6,374),s=8+vn(a*23,7)*12;
    g.fillStyle='#b4a280';g.beginPath();g.moveTo(x-s,z+s*.6);g.lineTo(x,z-s*.7);g.lineTo(x,z+s*.6);g.fill();g.fillStyle='#4e4434';g.beginPath();g.moveTo(x,z-s*.7);g.lineTo(x+s,z+s*.6);g.lineTo(x,z+s*.6);g.fill()}
  /* 建物（影つき） */
  const R=(x,z,w,h,col)=>{g.fillStyle='#0007';g.fillRect(x-WX+2.5,z-WZ+2.5,w,h);g.fillStyle=col;g.fillRect(x-WX,z-WZ,w,h);g.strokeStyle='#2a2014';g.lineWidth=.6;g.strokeRect(x-WX,z-WZ,w,h)};
  const disc=(x,z,r,col)=>{g.fillStyle='#0007';g.beginPath();g.arc(x-WX+2,z-WZ+2,r,0,7);g.fill();g.fillStyle=col;g.beginPath();g.arc(x-WX,z-WZ,r,0,7);g.fill();g.strokeStyle='#2a2014';g.lineWidth=.6;g.stroke()};
  R(-10,51,10,34,'#7c4a36');R(0,51,10,34,'#5e362a');R(-4,45,8,8,'#8a7a62');
  for(let i=0;i<20;i++)if(i!=5&&i!=15)disc(Math.cos(i*.314)*22.6,Math.sin(i*.314)*22.6,1.8,'#c8b894');
  [[-212,-25,104,2],[-212,103,104,2],[-212,-23,2,126],[-110,-23,2,57],[-110,46,2,57]].forEach(a=>R(...a,'#b4a488'));
  R(-208,12,21,56,'#7a4438');R(-187,12,21,56,'#5c3029');[[-135,-8],[-158,-8],[-135,88],[-158,88]].forEach(([x,z])=>{R(x-8,z-5,16,5,'#84503a');R(x-8,z,16,5,'#603428')});
  [[-211,-24,5],[-211,104,5],[-109,-24,5],[-109,104,5],[-160,-24,5],[-160,104,5],[-109,32,3.4],[-109,48,3.4],[-208,13,4],[-208,67,4],[-166,13,4],[-166,67,4]].forEach(([x,z,r])=>{disc(x,z,r,'#6e3a34');disc(x,z,1.2,'#d8c49a')});
  R(riverX(40)-9,37,18,6,'#c0b090');
  return c;
}
function fogImage(){
  const c=document.createElement('canvas');c.width=WW;c.height=WH;const g=c.getContext('2d');g.fillStyle='#2a241ce8';g.fillRect(0,0,WW,WH);
  for(let i=0;i<500;i++){g.fillStyle=i%2?'#4a413018':'#0d0b0820';g.beginPath();g.arc(rnd(0,WW),rnd(0,WH),rnd(6,30),0,7);g.fill()}
  g.globalCompositeOperation='destination-out';
  Object.keys(save.seen).forEach(k=>{const[i,j]=k.split(','),x=i*22-WX,z=j*22-WZ,r=g.createRadialGradient(x,z,6,x,z,28);r.addColorStop(0,'#000');r.addColorStop(1,'#0000');g.fillStyle=r;g.fillRect(x-28,z-28,56,56)});
  return c;
}
const panel=document.createElement('div');panel.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:42;display:none;text-align:center;background:#0d0b08f0;border-block:1px solid #b89658;padding:10px 28px;font-family:serif;color:#e8dcc0';document.body.append(panel);
function drawMap(){
  const g=map.getContext('2d'),W=innerWidth,H=innerHeight,dp=Math.min(devicePixelRatio,2),k=view.k,S=(x,z)=>[(x-view.x)*k+W/2,(z-view.z)*k+H/2];
  g.setTransform(dp,0,0,dp,0,0);g.fillStyle='#17130e';g.fillRect(0,0,W,H);
  const[ox,oz]=S(WX,WZ);g.drawImage(base_,ox,oz,WW*k,WH*k);g.drawImage(fog_,ox,oz,WW*k,WH*k);
  g.strokeStyle='#b8965866';g.lineWidth=1.5;g.strokeRect(ox,oz,WW*k,WH*k);
  const name=(t,x,z,size=15,col='#f0e4c4')=>{if(!save.seen[Math.round(x/22)+','+Math.round(z/22)])return;const[a,b]=S(x,z);g.font=`${size}px "Yu Mincho","Hiragino Mincho ProN",serif`;g.textAlign='center';g.shadowColor='#000';g.shadowBlur=6;g.fillStyle=col;const s=[...t].join('\u2009');g.fillText(s,a,b);g.fillText(s,a,b);g.shadowBlur=0};
  name('灰の闘技場',0,14,16);name('古き教会',0,70);name('王城',-140,68,22);name('本丸大広間',-187,56,13);name('黒き森',-40,-105,22);name('灰の川',riverX(-60)+14,-60,14);name('魔女の野',140,40,17);name('石橋',riverX(40),58,12);name('西の街道',-64,34,12);
  [[0,-8,save.clear],[-196,30,save.down.king],[155,0,save.down.witch],[0,-188,save.down.beast]].forEach(([x,z,dead])=>{if(!save.seen[Math.round(x/22)+','+Math.round(z/22)])return;const[a,b]=S(x,z);
    g.save();g.translate(a,b);g.shadowColor=dead?'#000':'#ff2a10';g.shadowBlur=12;g.fillStyle=dead?'#5a5248':'#8a1a10';g.strokeStyle='#e0b070';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-13);g.lineTo(11,0);g.lineTo(0,13);g.lineTo(-11,0);g.closePath();g.fill();g.stroke();g.shadowBlur=0;
    g.beginPath();g.moveTo(-6,-5);g.quadraticCurveTo(-6,2,0,3);g.quadraticCurveTo(6,2,6,-5);g.moveTo(0,3);g.lineTo(0,8);g.stroke();g.restore()});
  BONFIRES.forEach(f=>{if(!save.seen[Math.round(f.x/22)+','+Math.round(f.z/22)]&&!save.lit[f.id])return;const[a,b]=S(f.x,f.z),lit=save.lit[f.id],r=pick==f?24:18;
    const glow=g.createRadialGradient(a,b,0,a,b,r);glow.addColorStop(0,lit?'#fff6c8':'#b8b0a0');glow.addColorStop(.25,lit?'#f0b848cc':'#80786888');glow.addColorStop(1,'#0000');g.fillStyle=glow;g.beginPath();g.arc(a,b,r,0,7);g.fill();
    g.strokeStyle=lit?'#ffe9a0':'#a8a090';g.lineWidth=1.2;g.beginPath();g.moveTo(a,b-r);g.lineTo(a,b+r*.55);g.moveTo(a-r*.55,b);g.lineTo(a+r*.55,b);g.stroke();
    if(lit&&k>2.2)name(f.name,f.x,f.z+26/k,12,'#ffe9b0')});
  const[a,b]=S(hero.position.x,hero.position.z);g.save();g.translate(a,b);g.strokeStyle='#ffffffaa';g.lineWidth=1;g.beginPath();g.arc(0,0,15,0,7);g.stroke();g.rotate(-yaw);g.shadowColor='#000';g.shadowBlur=5;g.fillStyle='#ffd870';g.beginPath();g.moveTo(0,-13);g.lineTo(8,9);g.lineTo(0,4);g.lineTo(-8,9);g.closePath();g.fill();g.restore();
  const v=g.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,W*.65);v.addColorStop(0,'#0000');v.addColorStop(1,'#000c');g.fillStyle=v;g.fillRect(0,0,W,H);
  g.strokeStyle='#b89658';g.lineWidth=1;g.strokeRect(10,10,W-20,H-20);g.strokeRect(15,15,W-30,H-30);
  g.fillStyle='#cfae66';g.textAlign='left';g.font='22px serif';g.fillText('地　図',32,48);g.font='12px serif';g.fillText('ドラッグで移動　二本指で拡大縮小　灯した篝火を押すと転移',32,H-30);
}
function closeMap(){map.style.display='none';panel.style.display='none';paused=false;mapBtn.textContent='地図'}
toggleMap=()=>{
  if(map.style.display=='block')return closeMap();
  if(mode!='play'||paused)return;paused=true;charge=-1;aim=false;pick=null;fixSave();reveal(hero.position.x,hero.position.z);
  base_=base_||terrainImage();fog_=fogImage();view={x:hero.position.x,z:hero.position.z,k:3};
  const dp=Math.min(devicePixelRatio,2);map.width=innerWidth*dp;map.height=innerHeight*dp;
  map.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:40;display:block;touch-action:none';mapBtn.textContent='閉じる';drawMap();
};
function choose(px,py){
  pick=BONFIRES.find(f=>save.lit[f.id]&&Math.hypot((f.x-view.x)*view.k+innerWidth/2-px,(f.z-view.z)*view.k+innerHeight/2-py)<28)||null;
  panel.style.display=pick?'block':'none';
  if(pick){const busy=fight||mobs.some(m=>m.K.boss&&m.s!='idle'&&m.s!='dead'&&m.g.visible);
    panel.innerHTML=`<div style="font-size:18px;margin-bottom:6px">${pick.name}の篝火</div>`+(busy?'<div>戦いの最中は転移できない</div>':'<button style="font-size:16px">ここへ転移する</button>');
    const btn_=panel.querySelector('button');if(btn_)btn_.onclick=()=>{save.at=pick.id;store();closeMap();reset();sfx.heal();say(pick.name+'へ転移した')}}
  drawMap();
}
const touches={};let moved_=0;
map.addEventListener('pointerdown',e=>{e.preventDefault();touches[e.pointerId]=[e.clientX,e.clientY];if(Object.keys(touches).length==1)moved_=0;try{map.setPointerCapture(e.pointerId)}catch(_){}});
map.addEventListener('pointermove',e=>{
  const t=touches[e.pointerId];if(!t)return;const others=Object.keys(touches).filter(i=>i!=e.pointerId).map(i=>touches[i]),dx=e.clientX-t[0],dy=e.clientY-t[1];moved_+=Math.abs(dx)+Math.abs(dy);
  if(others.length){const o=others[0],before=Math.hypot(t[0]-o[0],t[1]-o[1]),after=Math.hypot(e.clientX-o[0],e.clientY-o[1]);if(before>10)view.k=clamp(view.k*after/before,1.6,9);moved_+=20}
  else{view.x=clamp(view.x-dx/view.k,WX,WX+WW);view.z=clamp(view.z-dy/view.k,WZ,WZ+WH)}
  touches[e.pointerId]=[e.clientX,e.clientY];drawMap();
});
const lift=e=>{if(!touches[e.pointerId])return;delete touches[e.pointerId];if(e.type=='pointerup'&&moved_<12&&!Object.keys(touches).length)choose(e.clientX,e.clientY)};
map.addEventListener('pointerup',lift);map.addEventListener('pointercancel',lift);
map.addEventListener('wheel',e=>{e.preventDefault();view.k=clamp(view.k*(e.deltaY<0?1.15:.87),1.6,9);drawMap()},{passive:false});
mapBtn.onclick=()=>toggleMap();
