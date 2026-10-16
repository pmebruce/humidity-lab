import test from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../dist/psychrometrics.js';
import {compareReference} from '../dist/reference.js';
test('PsychroLib cross-check over temperature, pressure and RH envelope',()=>{
 let checked=0;
 for(const t of [-20,-10,0,5,25,30,50,80]) for(const p of [20,80,100,200]) for(const rh of [5,30,60,100]) {
  const s=calculate({mode:'rh',t,rh,p,v:1});if(!s.ok)continue;
  const r=compareReference(s);assert.equal(r.ok,true,JSON.stringify({t,p,rh,r}));assert.equal(r.pass,true,JSON.stringify({t,p,rh,r}));checked++;
 }
 assert.ok(checked>100);
});
test('dry-air and invalid states are explicitly excluded from reference clamp',()=>{
 assert.equal(compareReference(calculate({mode:'rh',t:30,rh:0,p:100,v:1})).ok,false);
 assert.equal(compareReference({ok:false}).ok,false);
});
