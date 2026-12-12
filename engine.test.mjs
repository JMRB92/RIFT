import test from 'node:test';import assert from 'node:assert/strict';import {start,act,catalog,universes,mission,view,current} from './engine.mjs';import {integrity,choose} from './audit.mjs';
for(let u of universes){test(`${u} catálogo`,()=>assert.equal(Object.values(catalog(u)).flat().length,100));for(let n=1;n<=5;n++){test(`${u} preparación ${n}`,()=>{let s=start(u,n,()=>.3,3);assert.equal(s.players.length,n);assert.equal(s.columns.length,5);assert.equal(s.enemies.length,3);assert.ok(integrity(s));assert.equal(s.players[0].hand.length,n===1?6:4);if(n>1)assert.equal(view(s,0).players[1].hand,4)});test(`${u} ciclo ${n}`,()=>{let s=start(u,n,()=>.3,2);for(let i=0;i<20&&s.status==='playing';i++){s=act(s,choose(s,()=>.3,1),()=>.3);assert.ok(integrity(s))}})}test(`${u} acción inválida inmutable`,()=>{let s=start(u),before=JSON.stringify(s);assert.throws(()=>act(s,{type:'recruit',hand:-1,column:0}));assert.equal(JSON.stringify(s),before)});test(`${u} recarga legítima`,()=>{let s=start(u,3);s.players[2].charged=true;s.players[0].charged=false;s=act(s,{type:'hero',player:2,target:0},()=>.3);});}
test('misión exacta y adyacencia',()=>assert.ok(mission([{power:3},{power:3}],{exact:6,adjacent:true})));
for(const u of universes)for(let n=1;n<=5;n++)for(const phase of ['recruit','skills','reaction','die','challenge','rest'])test(`${u} ${n} reacción ${phase}`,()=>{let s=start(u,n,()=>.3,2);s.phase=phase;s.pending=phase==='skills'?'move':null;let t=act(s,{type:'hero',player:0,column:0,value:9});assert.equal(t.phase,phase);assert.equal(t.pending,s.pending);assert.equal(t.players[0].charged,false);assert.ok(integrity(t));});
for(const u of universes)for(let level=0;level<3;level++)test(`${u} IA ${level} selecciona poder`,()=>{let s=start(u,1,()=>.3);s.phase='reaction';s.enemies[0].mission={min:45};let found=false;for(let i=0;i<100;i++){let a=choose(s,()=>i/100,level);if(a.type==='hero')found=true;assert.ok(integrity(act(s,a,()=>.2)))}assert.ok(found)});
for(const u of universes)test(`${u} recarga repetida por carta y ciclo`,()=>{let s=start(u,3);s.players[0].hero.skill='charge';s.players[1].hero.skill='charge';s.players[1].charged=false;s=act(s,{type:'hero',player:0,target:1});assert.throws(()=>act(s,{type:'hero',player:1,target:0}));s.phase='skills';s.pending='charge';s=act(s,{type:'skill',player:0});s.players[1].charged=false;s=act(s,{type:'hero',player:0,target:1});assert.ok(s.players[1].charged)});

test('El informe usa las seis caras reales y mantiene la columna de cada baja',async()=>{
 const {actionReport}=await import('./battle-controls.mjs');
 for(let face=1;face<=6;face++){
  const before=start('elemental',1,()=>.42);
  before.phase='reaction';
  before.threat=9;
  before.enemies[0].mission={min:100};
  const action={type:'combat',step:true},trace={};
  const after=act(before,action,()=>(face-.5)/6,trace);
  const report=actionReport(before,after,action,trace);
  assert.equal(trace.die,face);
  assert.equal(after.threat,0);
  assert.match(report.lines.join(' '),new RegExp('cara '+face));
  assert.equal(report.team.length,5);
  assert.equal(after.cursor,1);
  if(face===6){
   assert.equal(after.phase,'die');
   assert.equal(after.lost.length,0);
   const sacrifice={type:'die',column:2};
   const next=act(after,sacrifice);
   assert.equal(next.lost[0].id,current(after)[2].id);
   assert.match(actionReport(after,next,sacrifice).lines.join(' '),/columna 3/i);
  }else{
   assert.equal(after.lost[0].id,current(before)[face-1].id);
   assert.equal(report.changes[0].column,face);
  }
 }
});

test('El informe detalla los efectos de aliados y héroes a partir del estado real',async()=>{
 const {actionReport}=await import('./battle-controls.mjs');
 const cases=[
  ['move',{from:0,to:1},/columna 1 a la 2/],
  ['recruit',{hand:0,column:1},/queda debajo/],
  ['exchange',{hand:0,other:0,player:1},/intercambian una carta/],
  ['block',{enemy:0},/vuelve al mazo/],
  ['charge',{player:1},/se recarga/],
  ['power',{column:0,value:9},/queda agotado/],
  ['faction',{column:0,value:5},/→ Umbral/]
 ];
 for(const [skill,args,expected] of cases){
  const before=start('elemental',2,()=>.42);
  before.players[1].charged=false;
  const hero=['power','faction'].includes(skill);
  if(hero)before.players[0].hero.skill=skill;
  before.phase='skills';
  before.pending=hero?null:skill;
  before.pendingAlly=hero?null:current(before)[0].id;
  const action={type:hero?'hero':'skill',player:0,...args};
  const after=act(before,action,()=>.42);
  const report=actionReport(before,after,action);
  assert.match(report.lines.join(' '),expected);
  assert.equal(report.subjects[0].id,hero?before.players[0].hero.id:before.pendingAlly);
  if(skill==='exchange'){
   assert.equal(after.players[0].hand[0].id,before.players[1].hand[0].id);
   for(const p of before.players)assert.ok(!JSON.stringify(report).includes(p.hand[0].id));
  }
  if(hero)assert.equal(after.players[0].charged,false);
 }
});
