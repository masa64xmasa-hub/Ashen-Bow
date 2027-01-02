/* ===== 大きな城と本丸の内部 ===== */
const roofM=lin(0x3a1418),flagM=lin(0x7a1018,{side:THREE.DoubleSide}),rug=lin(0x5a0a12,{roughness:1}),timber=lin(0x3a2416),glowM=new THREE.MeshBasicMaterial({color:0xffb050});
function curtain(x0,x1,z0,z1,h=8){const w=x1-x0,d=z1-z0;mesh(box(w,h,d),stone,scene,(x0+x1)/2,h/2,(z0+z1)/2);walls.push([x0,x1,z0,z1]);
  for(let i=1;i<Math.max(w,d);i+=3)mesh(box(w>d?1.4:w,1,w>d?d:1.4),stone,scene,w>d?x0+i:(x0+x1)/2,h+.5,w>d?(z0+z1)/2:z0+i)}
function bastion(x,z,r,h){mesh(cyl(r,r*1.12,h,14),stone,scene,x,h/2,z);mesh(new THREE.ConeGeometry(r*1.3,r*1.8,14),roofM,scene,x,h+r*.9,z);pillars.push({x,z,r:r*1.1,h})}
const banner=(x,y,z,ry)=>mesh(new THREE.PlaneGeometry(2.2,5),flagM,scene,x,y,z).rotation.y=ry;
const torch=(x,z,y=3)=>{const s=glowSprite(0xff8a30,1.6,.9);s.position.set(x,y,z)};
curtain(-212,-108,-25,-23);curtain(-212,-108,103,105);curtain(-212,-210,-23,103);curtain(-110,-108,-23,34);curtain(-110,-108,46,103);
mesh(box(2.4,3,12),stone,scene,-109,7.5,40);
[[-211,-24],[-211,104],[-109,-24],[-109,104],[-160,-24],[-160,104]].forEach(([x,z])=>bastion(x,z,5,15));bastion(-109,32,3.2,13);bastion(-109,48,3.2,13);
[35,45].forEach(z=>{banner(-107.8,5,z,Math.PI/2);torch(-107,z)});
/* 中庭：兵舎、井戸、屋台、塔 */
[[-135,-8],[-158,-8],[-135,88],[-158,88]].forEach(([x,z])=>{mesh(box(16,5,10),stone,scene,x,2.5,z);const r=mesh(cyl(0,8.4,4,4),roofM,scene,x,7,z);r.rotation.y=Math.PI/4;r.scale.z=.65;mesh(box(2,3,.3),timber,scene,x,1.5,z+(z<40?5:-5));walls.push([x-8,x+8,z-5,z+5])});
mesh(cyl(1.4,1.4,1,14),stone,scene,-135,.5,60);pillars.push({x:-135,z:60,r:1.5,h:1});[-1.2,1.2].forEach(a=>mesh(box(.2,3,.2),timber,scene,-135+a,1.5,60));mesh(box(3,.3,2),roofM,scene,-135,3.1,60);
[[-125,22],[-145,20],[-125,62]].forEach(([x,z])=>{mesh(box(3.6,1,1.8),timber,scene,x,.5,z);mesh(box(4.2,.2,2.6),flagM,scene,x,2.8,z);[-1.8,1.8].forEach(a=>mesh(box(.15,2.8,.15),timber,scene,x+a,1.4,z));walls.push([x-1.8,x+1.8,z-.9,z+.9]);
  for(let i=0;i<3;i++){mesh(cyl(.45,.45,1,10),timber,scene,x+2.8,.5,z-1+i);pillars.push({x:x+2.8,z:z-1+i,r:.5,h:1})}});
for(const x of[-122,-150])for(const z of[32,48])torch(x,z,2.5);
/* 本丸：入れる大広間 */
curtain(-208,-166,12,14,12);curtain(-208,-166,66,68,12);curtain(-208,-206,14,66,12);curtain(-168,-166,14,34,12);curtain(-168,-166,46,66,12);
mesh(box(2,5,12),stone,scene,-167,9.5,40);
mesh(box(42,.8,56),timber,scene,-187,12.4,40).castShadow=false;
[[-208,13],[-208,67],[-166,13],[-166,67]].forEach(([x,z])=>bastion(x,z,3.5,20));
mesh(box(34,.06,6),rug,scene,-186,6.06,40);mesh(box(7,.25,12),stone,scene,-202,6.12,40);
mesh(box(2,1.2,2.4),gold,scene,-203.5,6.85,40);mesh(box(.5,4,2.8),gold,scene,-204.6,8.4,40);walls.push([-205,-202.5,38.6,41.4]);
for(let x=-198;x<=-174;x+=8)[27,53].forEach(z=>{mesh(cyl(.9,1.1,12,12),stone,scene,x,6,z);mesh(box(2.4,.6,2.4),stone,scene,x,.3,z);pillars.push({x,z,r:1.2,h:12});torch(x,z+(z<40?1.3:-1.3));banner(x+4,6,z<40?14.1:65.9,0)});
for(let x=-196;x<=-176;x+=10){mesh(new THREE.TorusGeometry(1.6,.08,6,20),iron,scene,x,11,40).rotation.x=Math.PI/2;for(let i=0;i<6;i++)mesh(ball(.12),glowM,scene,x+Math.cos(i)*1.6,11.2,40+Math.sin(i)*1.6)}
[[-187,40,0xffa050],[-200,40,0xff6030]].forEach(([x,z,c])=>{const l=new THREE.PointLight(c,1.5,34);l.position.set(x,7,z);scene.add(l)});
[[-205,18],[-170,18],[-205,62],[-170,62]].forEach(([x,z])=>{for(let i=0;i<4;i++)mesh(box(1,1,1),timber,scene,x+(i%2),.5+(i>1),z);walls.push([x-.6,x+1.6,z-.6,z+.6])});
/* 2階の床（階段の上は吹き抜け） */
mesh(box(40,.3,43),timber,scene,-187,5.85,35.5);mesh(box(13,.3,9),timber,scene,-173.5,5.85,61.5);mesh(box(6,.3,9),timber,scene,-203,5.85,61.5);
for(let i=0;i<20;i++)mesh(box(1,.3+i*.3,9),stone,scene,-199.5+i,(.3+i*.3)/2,61.5);
/* 1階の仕切り壁と、2階の手すり */
mesh(box(1,5.7,31),stone,scene,-184.5,2.85,29.5);mesh(box(1,5.7,26),stone,scene,-192.5,2.85,43);
mesh(box(17,1.1,.4),timber,scene,-191.5,6.55,56.5);mesh(box(.4,1.1,9),timber,scene,-200.5,6.55,61.5);
/* 中庭の内壁：回り込まないと本丸へ行けない */
curtain(-120,-118,12,68,6);curtain(-150,-148,-23,28,7);curtain(-150,-148,52,103,7);
curtain(-148,-136,28,30,5);curtain(-136,-134,44,52,5);curtain(-148,-136,50,52,5);
[[-119,12],[-119,68],[-149,28],[-149,52]].forEach(([x,z])=>bastion(x,z,2.4,10));
