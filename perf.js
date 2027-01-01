/* ===== 軽量化 ===== */
if(mobile){renderer.setPixelRatio(1);const keep=renderer.setPixelRatio.bind(renderer);renderer.setPixelRatio=()=>keep(1);moon.shadow.mapSize.set(1024,1024);if(moon.shadow.map){moon.shadow.map.dispose();moon.shadow.map=null}}
scene.traverse(o=>{if(o.isInstancedMesh)o.castShadow=false});
/* 明かりは近い3つだけ点ける（数を一定にして作り直しを防ぐ） */
const lights=[];scene.traverse(o=>{if(o.isPointLight)lights.push(o)});
const wp=V();
const postP=window.post;window.post=(s,c)=>{
  lights.map(l=>[l,l.intensity>0?l.getWorldPosition(wp).distanceTo(hero.position):1e9]).sort((a,b)=>a[1]-b[1]).forEach(([l],i)=>l.visible=i<3);
  /* 遠い敵は描かない */
  foes.forEach(f=>{if(f.g.visible&&f.g.position.distanceTo(hero.position)>34)f.g.visible=false});
  postP(s,c);
};
/* キャラの大きな画像を半分以下にしてメモリを節約 */
const shrunk=new Set();
function shrink(root){root.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>['map','normalMap','specularMap','emissiveMap','roughnessMap','metalnessMap'].forEach(k=>{
  const t=m[k],im=t&&t.image;if(!im||!im.width||shrunk.has(t)||Math.max(im.width,im.height)<=1024)return;shrunk.add(t);
  const r=1024/Math.max(im.width,im.height),cv_=document.createElement('canvas');cv_.width=im.width*r|0;cv_.height=im.height*r|0;
  try{cv_.getContext('2d').drawImage(im,0,0,cv_.width,cv_.height);t.image=cv_;t.needsUpdate=true}catch(e){}}))})}
if(mobile){let n=0;const timer=setInterval(()=>{for(const k in actor)shrink(actor[k].m);if(++n>30)clearInterval(timer)},2000)}
/* 描画が止まった場合の表示 */
const loopP=loop;loop=now=>{try{loopP(now)}catch(e){showErr('loop',e)}};
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();showErr('描画停止',{message:'メモリ不足です。ページを開き直してください'})});
