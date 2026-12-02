import test from 'node:test';
import assert from 'node:assert/strict';
import {start,act,catalog,universes,view} from '../engine.mjs';
import {integrity,choose} from '../audit.mjs';
import {decode} from '../persistence.mjs';
import {dailyChallenge} from '../advanced32.mjs';
for(const u of universes)for(let n=1;n<=5;n++)test(u+' / '+n,()=>{
 let s=start(u,n,()=>.42,3);
 assert.equal(Object.values(catalog(u)).flat().length,100);
 assert.ok(integrity(s));
 assert.equal(view(s,0).deck,s.deck.length);
 for(let i=0;i<30&&s.status==='playing';i++){
 s=act(s,choose(s,()=>.42,0,0),()=>.42);assert.ok(integrity(s));
 }
 assert.deepEqual(decode(JSON.stringify({schema:1,s,bots:0,level:0,history:[]})).s,s);
});
test('fecha inexistente',()=>assert.throws(()=>dailyChallenge('2026-02-30')));
