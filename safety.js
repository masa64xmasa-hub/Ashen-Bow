/* ===== 止まらないための保険と、エラーの画面表示 ===== */
const errBox=document.createElement('div');
errBox.style.cssText='position:fixed;left:8px;top:130px;max-width:70vw;z-index:60;font:12px monospace;color:#ff9a8a;background:#000c;padding:6px;display:none;pointer-events:none;white-space:pre-wrap';
document.body.append(errBox);
const seen=new Set();
function showErr(where,e){
  const t=where+': '+(e&&e.message||e)+'\n'+String(e&&e.stack||'').split('\n').slice(0,3).join('\n');
  if(seen.has(t)||seen.size>3)return;seen.add(t);errBox.textContent=[...seen].join('\n');errBox.style.display='block';
}
addEventListener('error',e=>showErr('error',e.error||e.message));
const guard=(name,fn)=>function(...a){try{return fn.apply(this,a)}catch(e){showErr(name,e)}};
updatePlayer=guard('player',updatePlayer);updateBoss=guard('boss',updateBoss);updateShots=guard('arrows',updateShots);
scene.onBeforeRender=guard('before',scene.onBeforeRender);
const postS=window.post;window.post=(s,c)=>{try{postS(s,c)}catch(e){showErr('draw',e);renderer.setRenderTarget(null);raw(s,c)}};
/* 倒れたら、何があっても再挑戦できるようにする */
const btn=$('retry');btn.style.zIndex=50;
let downAt=0;
setInterval(()=>{
  if(mode!='dead'){downAt=0;return}
  downAt=downAt||Date.now();
  if(Date.now()-downAt>2200){btn.style.display='block';if(ui)ui.style.display='none';$('menu').style.display='none'}
},300);
const again=e=>{e.preventDefault();e.stopPropagation();try{reset()}catch(err){showErr('reset',err);location.reload();return}play()};
btn.onclick=again;btn.addEventListener('touchend',again);
