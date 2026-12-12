import test from 'node:test';import assert from 'node:assert/strict';import {start,universes} from './engine.mjs';import {decode,record,isBot} from './persistence.mjs';
for(const u of universes)for(let n=1;n<=5;n++)test(`${u} ${n} persistencia`,()=>{let s=start(u,n,()=>.4);let x={schema:1,s,bots:n-1,level:2,history:[]};assert.deepEqual(decode(JSON.stringify(x)),x);assert.equal(isBot(s,n-1),false);s.turn=n-1;assert.equal(isBot(s,n-1),n>1);assert.deepEqual(record([],s),[]);s.status='won';assert.equal(record([],s,'fecha')[0].date,'fecha');assert.equal(isBot(s,n-1),false);assert.throws(()=>decode(JSON.stringify({...x,bots:n})));});
import {missionText} from './mission-text.mjs';
import {catalog} from './engine.mjs';
for(const u of universes)test(`${u} misiones legibles`,()=>{let c=catalog(u);for(const x of [...c.enemies,...c.bosses])assert.ok(missionText(x.mission).length>0);});

test('la misión de facción muestra el nombre de la facción requerida',()=>{
 const enemy=catalog('elemental').enemies.find(card=>card.mission.faction===0);
 assert.match(missionText(enemy.mission,enemy),/aliados de Brasa/);
 assert.doesNotMatch(missionText(enemy.mission,enemy),/facción\s+\d/i);
});
