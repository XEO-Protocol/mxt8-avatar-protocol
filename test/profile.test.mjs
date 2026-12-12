import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {validate,parse,fallback} from '../avatar.mjs';
const get=name=>parse(read(new URL('../examples/'+name+'.json',import.meta.url),'utf8'));
test('all examples, including the default light',()=>{
  assert.deepEqual(get('light'),fallback);
  for(const n of ['pip','vesper'])assert.equal(get(n).kind,'figure');
});
test('malformed or oversized payloads',()=>{
  for(const s of ['','{}','[]','null','{}'+' '.repeat(8200),' '.repeat(8170)+'👋'.repeat(8)])assert.throws(()=>parse(s));
});
test('no implicit privileges or resources',()=>{
  for(const k of ['name','operator','url','script','__proto__','role'])
    assert.throws(()=>validate({...fallback,[k]:'other'}));
  for(const bad of [{tint:'#fff'},{kind:'owner'},{version:'later'}])assert.throws(()=>validate({...fallback,...bad}));
});
test('limits on geometry and parts',()=>{
  const v=get('pip');
  for(const change of [{at:[0,0,NaN]},{size:[0,1,1]},{at:[0,.75,.75]},{joint:'constructor'},{shape:'html'},{url:'x'}])
    assert.throws(()=>validate({...v,parts:[{...v.parts[0],...change}]}));
  for(const parts of [[],Array(33).fill(v.parts[0]),[null]])assert.throws(()=>validate({...v,parts}));
});
import {preset} from '../designs/portal-preset.mjs';
test('preset adapts the departure renderer only',()=>{
  const recipe=JSON.parse(read(new URL('../designs/afterglow.portal.json',import.meta.url)));
  const result=preset(recipe,{garageGreen:()=>({spill:{},update(s,t){this.spill.intensity=10;assert.equal(t,.065)}})})({});
  result.update({},.1,true);assert.equal(result.spill.intensity,8.2);
  for(const extra of [{speed:Infinity},{url:'https://example.org'},{effect:'other'},{spill:10}])
    assert.throws(()=>preset({...recipe,...extra},{}));
});
