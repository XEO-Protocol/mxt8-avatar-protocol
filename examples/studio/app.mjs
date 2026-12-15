import * as T from 'three';
import { createAvatarSDK, faces, tints, fallback } from 'mxt8-avatar';

const $=s=>document.querySelector(s);
const grid=$('#choices');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const names=['Classic','Miso','Nova','Echo'];
const descriptions=['Wide, curious eyes','Soft eyes and a little grin','Starlight reflections','Glowing light bars'];
const colours=[0,1,2,4];
let selected=0, swatch=-1, style='pearl', toon=false, smiling=false, spinning=false;
let paused=reduced.matches, wave=-10, seconds=0, last=0, frame=0, meshes=[];
const cards=names.map((name,i)=>{
  const el=document.createElement('button');
  el.className='card';
  el.innerHTML='<span class="key">'+String.fromCharCode(65+i)+'</span><span class="name">'+name+'</span><small>'+descriptions[i]+'</small>';
  el.onclick=()=>{ selected=i; sync(); };
  grid.append(el);
  return el;
});
const tint=i=>tints[swatch<0 ? colours[i] : swatch];
const samples=['Mixed','Lagoon','Honey','Lilac','Blossom','Sky','Lime'].map((name,i)=>{
  const el=document.createElement('button');
  el.title=name;
  el.setAttribute('aria-label',name);
  el.style.setProperty('--colour',i?tints[i-1]:'conic-gradient('+tints.join(',')+','+tints[0]+')');
  el.onclick=()=>{swatch=i-1; build();};
  $('#tints').append(el);
  return el;
});
const buttons=[...document.querySelectorAll('[data-style]')];
const mark=(el,v)=>el.setAttribute('aria-pressed',String(v));
function sync(){
  cards.forEach((el,i)=>{mark(el,selected===i);el.style.setProperty('--light',tint(i));});
  samples.forEach((el,i)=>mark(el,i===swatch+1));
  buttons.forEach(el=>mark(el,el.dataset.style===style));
  mark($('#smile'),smiling);mark($('#turn'),spinning);mark($('#toon'),toon);
  mark($('#motion'),paused);
  $('#motion').innerHTML=paused?'<span aria-hidden="true">▶</span> Play motion':'<span aria-hidden="true">Ⅱ</span> Pause motion';
  $('#picked').textContent=[names[selected],style==='orbit'?'Orbit':'Pearl',samples[tints.indexOf(tint(selected))+1].title,toon?'Toon':'Glass'].join(' · ');
  $('#notice').textContent='';
}
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(30,1,.01,5);
const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
renderer.autoClear=false;
renderer.setPixelRatio(Math.min(2,devicePixelRatio));
const canvas=renderer.domElement;
canvas.setAttribute('aria-hidden','true');
grid.append(canvas);
let rects=[];
function layout(){
  const box=grid.getBoundingClientRect();
  renderer.setSize(Math.round(box.width),Math.round(box.height),false);
  rects=cards.map(el=>{
    const r=el.getBoundingClientRect();
    return [Math.round(r.x-box.x),Math.round(box.bottom-r.bottom),Math.round(r.width),Math.round(r.height)];
  });
  draw();
}
function build(){
  meshes.forEach(m=>m.dispose());
  meshes=faces.map((face,i)=>{
    const item=createAvatarSDK(T,{face,finish:toon?'toon':'glass'}).light(tint(i),style);
    item.root.visible=false;
    scene.add(item.root);
    return item;
  });
  sync();
  draw();
}
function draw(){
  renderer.setScissorTest(false);
  renderer.clear();
  renderer.setScissorTest(true);
  meshes.forEach((item,i)=>{
    if(!rects[i])return;
    const [x,y,w,h]=rects[i];
    camera.aspect=w/h;
    camera.position.set(0,1.37-.047,style==='orbit'?1.24:1.04);
    camera.updateProjectionMatrix();
    const t=paused?0:seconds;
    const greeting=seconds-wave<1.92;
    item.update(t,{motion:!paused,wave:greeting,expression:smiling?'smile':''});
    item.root.rotation.y=spinning?seconds*1.1:.135*Math.sin(t*.79+i*.55);
    // Stabilise the comparison framing while retaining each light's own bob.
    item.root.position.y=(1.37-item.root.children[0].position.y)*.74;
    item.root.visible=true;
    renderer.setViewport(x,y,w,h);
    renderer.setScissor(x,y,w,h);
    renderer.render(scene,camera);
    item.root.visible=false;
  });
}
function tick(now){
  seconds+=Math.min(.07,(now-(last||now))/1000);
  last=now;
  draw();
  if(!paused)frame=requestAnimationFrame(tick);
}
function playback(value){
  paused=value;
  if(paused){spinning=false;wave=-10;}
  cancelAnimationFrame(frame);
  last=0;
  sync();tick(performance.now());
}
buttons.forEach(el=>el.onclick=()=>{style=el.dataset.style;build();});
$('#toon').onclick=()=>{toon=!toon;build();};
$('#motion').onclick=()=>playback(!paused);
$('#smile').onclick=()=>{smiling=!smiling;sync();draw();};
$('#turn').onclick=()=>{spinning=!spinning;playback(false);};
$('#wave').onclick=()=>{
  wave=-10;draw();wave=seconds;
  if(paused){draw();setTimeout(()=>{wave=-10;draw();},1200);}
};
$('#save').onclick=()=>{
  // Only the selection and local rendering options. No powers or identity.
  const data={look:{...fallback,tint:tint(selected)},style,face:faces[selected],finish:toon?'toon':'glass'};
  const a=document.createElement('a');
  a.download='mxt8-'+data.face+'.design.json';
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  $('#notice').textContent='Saved a studio preset. Use its look field for a portable avatar.';
};
reduced.addEventListener('change',()=>playback(reduced.matches));
new ResizeObserver(layout).observe(grid);
layout();build();playback(paused);
