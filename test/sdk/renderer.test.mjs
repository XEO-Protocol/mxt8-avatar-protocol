import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from 'three';
import { createAvatarSDK, faces, styles, fallback, selection, validate, randomGuest, readDesign } from '../../sdk.mjs';
const pip=JSON.parse(readFileSync(new URL('../../examples/pip.json',import.meta.url)));

test('selection is a fresh copy and a style never becomes a privilege',()=>{
  const src={look:structuredClone(pip),style:'orbit',role:'guide',session:'private'};
  const copy=selection(src);
  src.look.parts[0].size[0]=-.3;
  assert.deepEqual(copy,{look:pip,style:'orbit'});
  assert.deepEqual(selection({look:{...fallback,style:'orbit'},role:'owner'}),{look:fallback,style:'pearl'});
  assert.deepEqual(selection({look:fallback,light:'orbit'}),{look:fallback,style:'orbit'});
  assert.throws(()=>validate({...fallback,style:'pearl'}));
  assert.equal(randomGuest(()=>.86).style,'orbit');
  assert.throws(()=>createAvatarSDK(T,{face:'https://example.invalid/'}));
});

for(const face of faces) for(const style of styles)
test(face+' '+style+' animates, respects reduced motion and releases its resources once',()=>{
  const scene=new T.Scene();
  const rig=createAvatarSDK(T,{face}).light('#ffb43d',style);
  scene.add(rig.root);
  const resources=new Set(), disposed=[];
  let uniforms;
  rig.root.traverse(o=>{
    if(!o.geometry)return;
    resources.add(o.geometry);resources.add(o.material);
    uniforms=o.material.uniforms;
  });
  for (const r of resources) r.addEventListener('dispose',()=>disposed.push(r));
  assert.equal(resources.size,style==='orbit'?6:4);
  rig.update(1,{wave:true});
  rig.update(1.5,{wave:true,speech:5});
  assert.ok(uniforms.hello.value>0);
  assert.equal(uniforms.speech.value,1);
  rig.update(4,{motion:false,speech:1});
  const resting=rig.root.children[0].position.y;
  rig.update(22,{motion:false});
  assert.equal(rig.root.children[0].position.y,resting);
  assert.equal(uniforms.time.value,0);
  assert.equal(uniforms.speech.value,0);
  rig.dispose();rig.dispose();
  assert.equal(scene.children.length,0);
  assert.equal(disposed.length,resources.size);
  assert.deepEqual(new Set(disposed),resources);
});

test('inward hands meet even during a wave and release cleanly',()=>{
  const sdk=createAvatarSDK(T);
  const a=sdk.avatar(pip),b=sdk.avatar(pip);
  const left=a.root.getObjectByName('leftHand'), right=b.root.getObjectByName('rightHand');
  b.root.position.x=.94;
  a.update(2,{motion:false,hand:'leftHand'});
  b.update(2,{motion:false,hand:'rightHand',wave:true});
  const tip=new T.Vector3(0,-.208,.02);
  const gap=left.localToWorld(tip.clone()).distanceTo(right.localToWorld(tip.clone()));
  assert.ok(gap<.135,'the two mittens touch');
  assert.ok(right.rotation.z>-.3);
  b.update(2,{motion:false,wave:true,hand:null});
  assert.ok(right.rotation.z < -2);
  b.update(2,{motion:false});
  assert.equal(right.rotation.z,-.1);
  a.dispose();b.dispose();
});

test('the host can choose a low cost light or use the same profile in ink',()=>{
  const ink=createAvatarSDK(T,{finish:'toon',motion:false}).create({look:fallback});
  ink.update(4);
  assert.ok(ink.root.children[0].children[0].material.uniforms.toon.value);
  assert.equal(ink.root.children[0].children[0].material.uniforms.time.value,0);
  const plain=createAvatarSDK(T,{finish:'simple'}).create({look:null});
  assert.equal(plain.root.children[0].children[0].material.type,'MeshBasicMaterial');
  ink.dispose();plain.dispose();
});

test('a visual follower uses physical positions, supports single file and hides on refusal',()=>{
  const sdk=createAvatarSDK(T);
  const owner={x:0,z:0,yaw:0};
  const f=sdk.follower({look:fallback,style:'orbit'});
  f.update(0,{owner});
  assert.ok(f.root.visible && f.root.position.x>0);
  f.update(1,{owner,behind:true});
  assert.equal(f.root.position.x,0);
  assert.ok(f.root.position.z>0);
  f.update(2,{owner,clear:()=>false});
  assert.equal(f.root.visible,false);
  f.update(3,{owner,visible:false});
  assert.equal(f.root.visible,false);
  f.update(4);
  assert.equal(f.root.visible,false);
  f.dispose();
});

test('the saved local studio preset round trips without extending a portable profile',()=>{
  const preset={look:fallback,style:'orbit',face:'nova',finish:'toon'};
  assert.deepEqual(readDesign(JSON.stringify(preset)),preset);
  assert.throws(()=>readDesign(JSON.stringify({...preset,role:'guide'})));
  assert.throws(()=>readDesign(JSON.stringify({...preset,face:'unknown'})));
  assert.throws(()=>readDesign(' '.repeat(8193)));
  assert.throws(()=>validate(preset));
});
