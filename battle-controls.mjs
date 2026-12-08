import {current,mission} from './engine.mjs';
import {missionText} from './mission-text.mjs';
import {cardArt} from './art.mjs';
export const skillNames={move:'Mover aliado',recruit:'Reclutar otro aliado',exchange:'Intercambiar cartas',block:'Bloquear enemigo',charge:'Recargar héroe',power:'Cambiar potencia',faction:'Cambiar facción'};
export function explainMission(cards,m){
 const p=cards.map(c=>c.power),sum=p.reduce((a,b)=>a+b,0),checks=[];
 const add=(ok,t)=>checks.push((ok?'✓ ':'✗ ')+t);
 if(m.min!==undefined)add(sum>=m.min,p.join(' + ')+' = '+sum+'; mínimo '+m.min);
 if(m.exact!==undefined)add(sum===m.exact,p.join(' + ')+' = '+sum+'; objetivo exacto '+m.exact);
 if(m.maxEach!==undefined)add(p.every(x=>x<=m.maxEach),'Potencias '+p.join(', ')+'; máximo individual '+m.maxEach);
 if(m.parity!==undefined)add(p.every(x=>x%2===m.parity),'Potencias '+p.join(', ')+'; todas deben ser '+(m.parity?'impares':'pares'));
 if(m.faction!==undefined){const n=cards.filter(c=>c.faction===m.faction).length;add(n>=(m.count??1),'Facción '+(m.faction+1)+': '+n+' aliados; necesarios '+(m.count??1));}
 if(m.adjacent)add(p.some((x,i)=>i>0&&x===p[i-1]),'Potencias consecutivas '+p.join(' – ')+'; debe haber dos iguales juntas');
 return checks.join(' · ');
}
export function battleResult(s){const e=s.enemies[s.cursor];return e?{ok:mission(current(s),e.mission),text:e.name+' · '+explainMission(current(s),e.mission)}:null}
export function recruitAdvice(s,hand){
 if(!Array.isArray(hand)||!hand.length)return '';
 const cards=current(s),score=cs=>s.enemies.reduce((n,e)=>n+Number(mission(cs,e.mission)),0);
 let best=null;for(const c of hand)for(let i=0;i<cards.length;i++){const cs=cards.slice();cs[i]=c;const n=score(cs);if(!best||n>best.n)best={c,i,n};}
 return best?'Sugerencia: '+best.c.name+' en columna '+(best.i+1)+'. Cumplirías '+best.n+' de '+s.enemies.length+' misiones, frente a '+score(cards)+' ahora (sin contar habilidades).':'';
}
export function appendNarration(panel,events,next,advice=''){
 panel.replaceChildren();const make=(tag,t)=>Object.assign(document.createElement(tag),{textContent:t});
 panel.append(make('strong','Narrador de partida'),make('p',events.at(-1)||'Comienza la partida.'),make('p','Ahora: '+next));
 if(advice)panel.append(make('p',advice));
 const d=make('details','');d.append(make('summary','Historial ('+events.length+')'));const list=make('ol','');for(const e of events.slice(-30).reverse())list.append(make('li',e));d.append(list);panel.append(d);
}
export function pickAbility(s,skill,submit,actor=s.turn){
 const d=document.createElement('dialog');d.className='ability-dialog';document.body.append(d);
 const title=document.createElement('h2');title.textContent=skillNames[skill]||skill;d.append(title);
 const a={player:actor,target:actor};let cancelled=false;
 function close(){cancelled=true;d.close();d.remove()}
 d.addEventListener('cancel',e=>{e.preventDefault();close()});
 function pick(label,items,cb){if(cancelled)return;d.replaceChildren(title);const p=document.createElement('p');p.textContent=label;d.append(p);const row=document.createElement('div');row.className='target-grid';d.append(row);for(const [v,t,c] of items){const b=document.createElement('button');if(c){const img=document.createElement('img');img.src=cardArt(c);img.alt='';b.append(img)}b.append(document.createTextNode(t));b.onclick=()=>cb(v);row.append(b)}if(!items.length){const p=document.createElement('p');p.textContent='No hay objetivos disponibles.';d.append(p)}const x=document.createElement('button');x.textContent='Cancelar';x.onclick=close;d.append(x)}
 const cards=current(s).map((c,i)=>[i,c.name+' · '+c.power,c]);
 const hand=s.players[s.turn].hand.map((c,i)=>[i,c.name+' · '+c.power,c]);
 const done=()=>{close();submit(a)};
 const recruit=()=>pick('Elige carta de tu mano',hand,i=>{a.hand=i;pick('Elige columna de destino',cards,j=>{a.column=j;done()})});
 const move=()=>pick('Elige aliado que quieres mover',cards,i=>{a.from=i;pick('Elige destino',cards.filter(x=>x[0]!==i),j=>{a.to=j;done()})});
 d.showModal();
 if(skill==='move')move();else if(skill==='recruit')recruit();else if(skill==='block')pick('Elige enemigo normal',s.enemies.map((c,i)=>[i,c.name,c]).filter(x=>!x[2].boss&&(!['reaction','die'].includes(s.phase)||x[0]>=s.cursor)),i=>{a.enemy=i;done()});
 else if(skill==='charge')pick('Elige héroe agotado',s.players.map((p,i)=>[i,p.hero.name,p.hero]).filter(x=>!s.players[x[0]].charged),i=>{a.player=i;a.target=i;done()});
 else if(skill==='power'||skill==='faction')pick('Elige aliado',cards,i=>{a.column=i;pick('Elige '+(skill==='power'?'potencia':'facción'),Array.from({length:skill==='power'?9:6},(_,j)=>[j+(skill==='power'?1:0),String(j+(skill==='power'?1:0))]),v=>{a.value=v;done()})});
 else if(skill==='exchange'){if(s.players.length===1)pick('Elige efecto alternativo', [['move','Mover'],['recruit','Reclutar']],v=>{a.mode=v;v==='move'?move():recruit()});else pick('Elige tu carta',hand,i=>{a.hand=i;pick('Elige compañero',s.players.map((p,j)=>[j,p.hero.name]).filter(x=>x[0]!==s.turn),j=>{a.player=j;a.target=j;const h=s.players[j].hand;pick('Elige carta oculta',Array.from({length:Array.isArray(h)?h.length:h},(_,k)=>[k,'Carta '+(k+1)]),k=>{a.other=k;done()})})})}else close();
}
