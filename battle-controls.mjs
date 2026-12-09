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

export function actionReport(b,n,a={}){
 const before=current(b),after=current(n),type=a.type||'update',enemy=type==='combat'?b.enemies[b.cursor]:null;
 const total=cs=>cs.reduce((sum,c)=>sum+c.power,0);
 const changes=after.flatMap((c,i)=>{const old=before[i];return !old||old.id!==c.id||old.power!==c.power||old.faction!==c.faction?[{column:i+1,before:old,after:c}]:[]});
 const labels={recruit:'Reclutamiento',combat:'Combate',skill:'Habilidad del aliado',hero:'Poder del héroe',die:'Pérdida de aliado',rest:'Descanso y cambio de turno',challenge:'Desafío del jefe',skip:'Habilidad omitida',update:'Actualización del tablero'};
 const lines=['Poder del equipo: '+total(before)+' → '+total(after),'Amenaza: '+b.threat+' → '+n.threat+' / 10','Bajas: '+b.lost.length+' → '+n.lost.length+' / 5','Recompensa: '+b.reward+' → '+n.reward];
 if(enemy)lines.unshift((n.won.length>b.won.length?'¡Enemigo derrotado!':'Enemigo no derrotado')+' · '+explainMission(before,enemy.mission));
 if(type==='skill'||type==='hero')lines.unshift(skillNames[type==='skill'?b.pending:b.players[b.turn].hero.skill]||'Efecto aplicado');
 if(enemy&&n.won.length===b.won.length&&b.threat+enemy.threat>=10){
 const lost=n.lost.slice(b.lost.length);const col=before.findIndex(c=>lost.some(x=>(x.id??x)===c.id));
 lines.push(n.phase==='die'?'Dado: cara 6 (comodín). Elige qué columna pierde un aliado.':col>=0?'Dado: cara '+(col+1)+'. Se pierde el aliado de esa columna.':'La amenaza llegó a 10: se reinicia y se aplica la pérdida.');
 }
 if(type==='die')lines.push('Comodín resuelto: se pierde el aliado de la columna elegida.');
 if(type==='skill'||type==='hero'){
 const k=type==='skill'?b.pending:b.players[b.turn].hero.skill;
 const removed=b.enemies.filter(e=>!n.enemies.some(x=>x.id===e.id));
 if(k==='block')lines.push('Enemigo devuelto al mazo: '+removed.map(e=>e.name).join(', '));
 if(k==='charge'||type==='hero')for(let i=0;i<b.players.length;i++)if(b.players[i].charged!==n.players[i].charged)lines.push(n.players[i].hero.name+': '+(n.players[i].charged?'recargado':'agotado'));
 if(k==='exchange')lines.push('Intercambio resuelto; las manos privadas no se muestran a otros jugadores.');
 if(k==='move'||k==='recruit'||k==='power'||k==='faction')lines.push('Consulta los cambios de cartas y valores de las columnas.');
 }
 if(n.turn!==b.turn||type==='rest')lines.push('Ahora juega el jugador '+(n.turn+1));
 const count=p=>Array.isArray(p.hand)?p.hand.length:p.hand;
 if(type==='rest'||type==='skill'||type==='hero')lines.push('Cartas en mano: '+b.players.map(count).join(' / ')+' → '+n.players.map(count).join(' / '));
 if(n.lost.length>b.lost.length)lines.push('Aliados perdidos: '+n.lost.slice(b.lost.length).map(c=>c.name||String(c)).join(', '));
 return {title:labels[type]||labels.update,lines,changes,enemy,team:enemy?before:[],hero:type==='hero'?b.players[b.turn].hero:null};
}
const visualKey='rift-visual-mode';
export function visualMode(){try{return localStorage.getItem(visualKey)||'manual'}catch{return 'manual'}}
export function visualSettings(parent){
 const label=document.createElement('label');label.textContent='Ritmo visual: ';
 const select=document.createElement('select');select.setAttribute('aria-label','Ritmo visual');
 for(const [v,t] of [['manual','Manual'],['auto','Automático (3 s)'],['fast','Rápido']]){const o=document.createElement('option');o.value=v;o.textContent=t;select.append(o)}
 select.value=visualMode();select.onchange=()=>{try{localStorage.setItem(visualKey,select.value)}catch{}};label.append(select);parent.append(label);
}
const visualQueue=[];let visualActive=false;
export function showActionReport(report,done=()=>{}){
 if(visualMode()==='fast'){done();return}
 visualQueue.push({report,done});drainVisual();
}
function drainVisual(){
 if(visualActive||!visualQueue.length)return;
 const {report,done}=visualQueue.shift();visualActive=true;
 const d=document.createElement('dialog');d.className='rift-action-dialog';
 const make=(tag,t)=>Object.assign(document.createElement(tag),{textContent:t});
 const card=c=>{const box=make('div','');box.className='rift-action-card';if(c){const img=document.createElement('img');img.src=cardArt(c);img.alt='';box.append(img,make('strong',c.name),make('span',c.power===undefined?'':('Poder '+c.power+' · Facción '+(c.faction+1))))}else box.append(make('span','Sin aliado'));return box};
 d.append(make('h2',report.title));
 if(report.enemy){const row=make('div','');row.className='rift-action-row';row.append(...report.team.map(card));d.append(row,make('h3','Contra'),card(report.enemy))}
 if(report.hero)d.append(card(report.hero));
 for(const c of report.changes){d.append(make('h3','Columna '+c.column));const row=make('div','');row.className='rift-action-row';row.append(card(c.before),make('span','→'),card(c.after));d.append(row)}
 for(const line of report.lines)d.append(make('p',line));
 const button=make('button','Continuar');d.append(button);document.body.append(d);
 let timer;const finish=()=>{clearTimeout(timer);d.remove();visualActive=false;done();drainVisual()};
 button.onclick=finish;d.addEventListener('cancel',e=>{e.preventDefault();finish()});d.showModal();if(visualMode()==='auto')timer=setTimeout(finish,3000);
}
