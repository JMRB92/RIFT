import {current,mission} from './engine.mjs';
import {missionText,cardFaction,factionLabel} from './mission-text.mjs?v=1.4-faction-names';
import {cardArt} from './art.mjs';
export const skillNames={move:'Mover aliado',recruit:'Reclutar otro aliado',exchange:'Intercambiar cartas',block:'Bloquear enemigo',charge:'Recargar héroe',power:'Cambiar potencia',faction:'Cambiar facción'};
export function explainMission(cards,m,enemy,world){
 const p=cards.map(c=>c.power),sum=p.reduce((a,b)=>a+b,0),checks=[];
 const add=(ok,t)=>checks.push((ok?'✓ ':'✗ ')+t);
 if(m.min!==undefined)add(sum>=m.min,p.join(' + ')+' = '+sum+'; mínimo '+m.min);
 if(m.exact!==undefined)add(sum===m.exact,p.join(' + ')+' = '+sum+'; objetivo exacto '+m.exact);
 if(m.maxEach!==undefined)add(p.every(x=>x<=m.maxEach),'Potencias '+p.join(', ')+'; máximo individual '+m.maxEach);
 if(m.parity!==undefined)add(p.every(x=>x%2===m.parity),'Potencias '+p.join(', ')+'; todas deben ser '+(m.parity?'impares':'pares'));
 if(m.faction!==undefined){const n=cards.filter(c=>c.faction===m.faction).length;add(n>=(m.count??1),(factionLabel(m.faction,enemy,world)??'Facción requerida')+': '+n+' aliados; necesarios '+(m.count??1));}
 if(m.adjacent)add(p.some((x,i)=>i>0&&x===p[i-1]),'Potencias consecutivas '+p.join(' – ')+'; debe haber dos iguales juntas');
 return checks.join(' · ');
}
export function battleResult(s){const e=s.enemies[s.cursor];return e?{ok:mission(current(s),e.mission),text:e.name+' · '+explainMission(current(s),e.mission,e,s.u)}:null}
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
 function pick(label,items,cb){if(cancelled)return;d.replaceChildren(title);d.append(helpEl('p',skillHelp[skill]||''));const p=document.createElement('p');p.textContent=label;d.append(p);const row=document.createElement('div');row.className='target-grid';d.append(row);for(const [v,t,c] of items){const b=document.createElement('button');if(c){const img=document.createElement('img');img.src=cardArt(c);img.alt='';b.append(img)}b.append(document.createTextNode(t));b.onclick=()=>cb(v);row.append(b)}if(!items.length){const p=document.createElement('p');p.textContent='No hay objetivos disponibles.';d.append(p)}const x=document.createElement('button');x.textContent='Cancelar';x.onclick=close;d.append(x)}
 const cards=s.columns.flatMap((column,i)=>{
  const c=column.at(-1);
  return c?[[i,'Columna '+(i+1)+' · '+c.name,c]]:[];
 });
 const hand=s.players[s.turn].hand.map((c,i)=>[i,c.name+' · '+c.power,c]);
 const done=()=>{close();submit(a)};
 function pair(label,left,right,preview,confirm){
  d.replaceChildren(title,helpEl('p',skillHelp[skill]));
  const output=helpEl('p','');
  output.setAttribute('aria-live','polite');
  const accept=helpEl('button',label);
  const cancel=helpEl('button','Cancelar');
  cancel.onclick=close;
  const inputs=[left,right].map(([heading,items])=>{
   const field=helpEl('fieldset','');
   field.append(helpEl('legend',heading));
   const row=helpEl('div','');
   row.className='target-grid';
   field.append(row);
   for(const [value,name,card] of items){
    const button=helpEl('button',name);
    button.type='button';
    button.dataset.value=value;
    button.setAttribute('aria-pressed','false');
    if(card){
     const img=document.createElement('img');
     img.src=cardArt(card);
     img.alt='';
     button.prepend(img);
    }
    button.onclick=()=>{
     for(const other of row.children)other.setAttribute('aria-pressed',String(other===button));
     refresh();
    };
    row.append(button);
   }
   d.append(field);
   return row;
  });
  const selected=()=>inputs.map(row=>Number(row.querySelector('[aria-pressed=true]')?.dataset.value));
  function refresh(){
   const [first,second]=selected();
   const message=Number.isInteger(first)&&Number.isInteger(second)?preview(first,second):'Selecciona una carta en cada grupo.';
   output.textContent=message;
   accept.disabled=!Number.isInteger(first)||!Number.isInteger(second)||!message;
   if(!message)output.textContent='Elige dos columnas distintas.';
  }
  accept.onclick=()=>confirm(...selected());
  const actions=helpEl('div','');
  actions.className='rift-dialog-actions';
  actions.append(accept,cancel);
  d.append(output,actions);
  refresh();
 }
 const recruit=()=>pair('Confirmar reclutamiento',['Carta de tu mano',hand],['Columna de destino',cards],
  (i,j)=>s.players[s.turn].hand[i].name+' quedará encima de '+s.columns[j].at(-1).name+'.',
  (i,j)=>{a.hand=i;a.column=j;done()});
 const move=()=>pair('Confirmar movimiento',['Aliado de origen',cards],['Columna de destino',cards],
  (i,j)=>{
   if(i===j)return '';
   const origin=s.columns[i];
   const replacement=origin.at(-2);
   return origin.at(-1).name+' quedará encima de '+s.columns[j].at(-1).name+'. '+(replacement?replacement.name+' quedará activo en la columna '+(i+1)+'.':'La columna '+(i+1)+' se repondrá si quedan aliados en el mazo.');
  },(i,j)=>{a.from=i;a.to=j;done()});
 const exchange=()=>pick('Elige compañero',s.players.map((p,j)=>[j,p.hero.name]).filter(x=>x[0]!==s.turn),j=>{
  a.player=j;a.target=j;
  const h=s.players[j].hand;
  const hidden=Array.from({length:Array.isArray(h)?h.length:h},(_,k)=>[k,'Carta '+(k+1)]);
  pair('Confirmar intercambio',['Tu carta',hand],['Carta oculta del compañero',hidden],
   (i,k)=>'Entregarás '+s.players[s.turn].hand[i].name+' y recibirás la carta oculta '+(k+1)+'.',
   (i,k)=>{a.hand=i;a.other=k;done()});
 });
 d.showModal();
 if(skill==='move')move();else if(skill==='recruit')recruit();else if(skill==='block')pick('Elige enemigo normal',s.enemies.map((c,i)=>[i,c.name,c]).filter(x=>!x[2].boss&&(!['reaction','die'].includes(s.phase)||x[0]>=s.cursor)),i=>{a.enemy=i;done()});
 else if(skill==='charge')pick('Elige héroe agotado',s.players.map((p,i)=>[i,p.hero.name,p.hero]).filter(x=>!s.players[x[0]].charged),i=>{a.player=i;a.target=i;done()});
 else if(skill==='power'||skill==='faction')pick('Elige aliado',cards,i=>{a.column=i;pick('Elige '+(skill==='power'?'potencia':'facción'),Array.from({length:skill==='power'?9:6},(_,j)=>[j+(skill==='power'?1:0),skill==='power'?String(j+1):factionLabel(j,s.columns[i].at(-1),s.u)]),v=>{a.value=v;done()})});
 else if(skill==='exchange'){if(s.players.length===1)pick('Elige efecto alternativo', [['move','Mover'],['recruit','Reclutar']],v=>{a.mode=v;v==='move'?move():recruit()});else exchange()}else close();
}

const nextAction={
 recruit:'Recluta un aliado de tu mano.',skills:'Revisa la habilidad o resuelve el combate.',
 reaction:'Resuelve el siguiente combate.',die:'Elige qué columna pierde un aliado.',
 rest:'Descansa para recuperar cartas y pasar turno.',challenge:'Resuelve el desafío del jefe.'
};
const handCount=p=>Array.isArray(p.hand)?p.hand.length:p.hand;

export function actionReport(b,n,a,trace={}){
 const active=s=>s.columns.map(stack=>{
  const card=stack.at(-1);
  return card?{...card,...s.mods[card.id]}:null;
 });
 const before=active(b),after=active(n),type=a.type;
 const enemy=type==='combat'?b.enemies[b.cursor]:null;
 const total=cards=>cards.reduce((sum,c)=>sum+(c?.power??0),0);
 const changes=after.flatMap((card,i)=>{
  const old=before[i];
  return old?.id!==card?.id||old?.power!==card?.power||old?.faction!==card?.faction
   ?[{column:i+1,before:old,after:card}]:[];
 });
 const labels={recruit:'Reclutamiento',combat:'Combate',skill:'Habilidad del aliado',hero:'Poder del héroe',die:'Pérdida de aliado',rest:'Descanso y cambio de turno',challenge:'Desafío del jefe',skip:'Habilidad omitida'};
 const lines=[],subjects=[];
 const actor=type==='hero'?a.player:b.turn;
 const hero=type==='hero'?b.players[actor].hero:null;
 const ally=type==='skill'?b.columns.flat().find(c=>c.id===b.pendingAlly):null;
 if(hero||ally)subjects.push(hero||ally);
 const skill=type==='hero'?hero.skill:type==='skill'?b.pending:null;
 const effect=skill==='exchange'&&b.players.length===1?a.mode:skill;
 if(skill)lines.push('Jugador '+(actor+1)+(hero||ally?' · '+(hero||ally).name:'')+' · '+skillNames[skill]+'.');
 if(type==='recruit'||effect==='recruit'){
  const column=a.column;
  const recruited=after[column],old=before[column];
  lines.push('Jugador '+(b.turn+1)+' recluta '+recruited.name+' en la columna '+(column+1)+'.');
  if(old)lines.push(old.name+' queda debajo de '+recruited.name+'.');
 }
 if(type==='combat'){
  if(enemy){
   const won=n.won.length>b.won.length;
   lines.push(won?'¡Enemigo derrotado!':'Enemigo no derrotado.');
   lines.push(explainMission(before.filter(Boolean),enemy.mission,enemy,b.u));
   lines.push(won?'Recompensa ganada: '+(n.reward-b.reward).toLocaleString('es-ES')+'.':'Amenaza del enemigo: +'+enemy.threat+'.');
  }else lines.push('Has terminado los enfrentamientos de este turno.');
 }
 if(trace.die){
  lines.push('La amenaza alcanzó 10 y se reinicia a 0. Se lanza el dado: cara '+trace.die+'.');
  lines.push(trace.die===6?'Comodín: el jugador activo elige la columna.':'La columna '+trace.die+' pierde su aliado activo.');
 }
 const lost=n.lost.slice(b.lost.length);
 if(type==='die')lines.push('Comodín resuelto: se sacrifica el aliado activo de la columna '+(a.column+1)+'.');
 if(lost.length){
  lines.push('Aliado perdido: '+lost.map(c=>c.name).join(', ')+'.');
  for(const change of changes.filter(c=>lost.some(l=>l.id===c.before?.id))){
   lines.push('Columna '+change.column+': '+(change.after?change.after.name+' queda activo.':'queda vacía.'));
  }
 }
 if(effect==='move')lines.push(before[a.from].name+' pasa de la columna '+(a.from+1)+' a la '+(a.to+1)+'.');
 if(effect==='power'||effect==='faction'){
  const value=card=>effect==='power'?card.power:cardFaction(card,b.u);
  lines.push('Columna '+(a.column+1)+' · '+before[a.column].name+': '+value(before[a.column])+' → '+value(after[a.column])+'.');
 }
 if(effect==='block'){
  const blocked=b.enemies[a.enemy];
  lines.push(blocked.name+' vuelve al mazo de enemigos.');
  subjects.push(blocked);
 }
 if(effect==='exchange')lines.push('Los jugadores '+(b.turn+1)+' y '+(a.player+1)+' intercambian una carta de sus manos.');
 if(hero)lines.push(hero.name+' queda agotado tras usar su poder.');
 if(effect==='charge'){
  const target=n.players[type==='hero'?(a.target??a.player):a.player].hero;
  lines.push(target.name+' se recarga y puede volver a usar su poder.');
  subjects.push(target);
 }
 if(type==='rest'){
  const repos=n.enemies.filter(e=>!b.enemies.some(old=>old.id===e.id));
  const recovered=handCount(n.players[b.turn])-handCount(b.players[b.turn]);
  lines.push(recovered>0?'Cartas recuperadas por el jugador '+(b.turn+1)+': '+recovered+'.':recovered<0?'Cartas sobrantes descartadas: '+(-recovered)+'.':'La mano mantiene el mismo número de cartas.');
  if(recovered>0&&b.players.length===1&&Array.isArray(n.players[b.turn].hand)){
   const drawn=n.players[b.turn].hand.slice(-recovered);
   lines.push('Has recuperado: '+drawn.map(c=>c.name).join(', ')+'.');
   subjects.push(...drawn);
  }
  if(repos.length){lines.push('Enemigos repuestos: '+repos.map(e=>e.name).join(', ')+'.');subjects.push(...repos);}
 }
 if(type==='challenge'&&b.challenge==='discard')lines.push('Los jugadores con más de una carta descartan una.');
 lines.push('Poder del equipo: '+total(before)+' → '+total(after),'Amenaza: '+b.threat+' → '+n.threat+' / 10','Bajas: '+b.lost.length+' → '+n.lost.length+' / 5','Recompensa acumulada: '+b.reward.toLocaleString('es-ES')+' → '+n.reward.toLocaleString('es-ES'));
 const next=n.status==='playing'?'Ahora, jugador '+(n.turn+1)+': '+(n.phase==='skills'&&!n.pending?'Resuelve el siguiente combate.':nextAction[n.phase]):n.status==='won'?'¡Victoria!':n.status==='lost'?'Derrota: la expedición ha caído.':'Fin de la expedición: mazo de aliados agotado.';
 lines.push(next);
 return {title:labels[type],lines,changes,enemy,team:enemy?before.filter(Boolean):[],subjects};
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
 const card=c=>{const box=make('div','');box.className='rift-action-card';if(c){const img=document.createElement('img');img.src=cardArt(c);img.alt='';box.append(img,make('strong',c.name),make('span',c.power===undefined?'':('Poder '+c.power+(cardFaction(c)?' · '+cardFaction(c):''))))}else box.append(make('span','Sin aliado'));return box};
 const title=make('h2',report.title);
 title.id='rift-action-title';
 d.setAttribute('aria-labelledby',title.id);
 d.append(title);
 if(report.enemy){const row=make('div','');row.className='rift-action-row';row.append(...report.team.map(card));d.append(row,make('h3','Contra'),card(report.enemy))}
 if(report.subjects.length){
  const row=make('div','');
  row.className='rift-action-row';
  row.append(...report.subjects.map(card));
  d.append(row);
 }
 for(const c of report.changes){d.append(make('h3','Columna '+c.column));const row=make('div','');row.className='rift-action-row';row.append(card(c.before),make('span','→'),card(c.after));d.append(row)}
 for(const line of report.lines)d.append(make('p',line));
 const button=make('button','Continuar');d.append(button);document.body.append(d);
 let timer;const finish=()=>{clearTimeout(timer);d.remove();visualActive=false;done();drainVisual()};
 button.onclick=finish;d.addEventListener('cancel',e=>{e.preventDefault();finish()});d.showModal();if(visualMode()==='auto')timer=setTimeout(finish,3000);
}

export const skillHelp={
 move:'Mueve el aliado activo de una columna a otra. El aliado inferior queda visible; si la columna queda vacía se repone.',
 recruit:'Elige otra carta de tu mano y colócala encima de una columna. Su habilidad puede activarse después.',
 exchange:'Intercambia una carta de tu mano con una carta de otro jugador. En solitario, elige mover o reclutar.',
 block:'Devuelve un enemigo normal al mazo. No lo derrotas ni cobras su recompensa.',
 charge:'Recarga un héroe agotado para que pueda usar su poder otra vez. No se permiten ciclos de recarga.',
 power:'Elige un aliado activo y cambia su potencia a un valor entre 1 y 9.',
 faction:'Elige un aliado activo y cambia su facción. Sirve para cumplir requisitos de enemigos.'
};
const helpEl=(tag,t)=>Object.assign(document.createElement(tag),{textContent:t});
export function cardHelp(c,s,kind=''){
 const lines=[];
 if(c.skill)lines.push(skillNames[c.skill]+': '+skillHelp[c.skill],c.power!==undefined?'Se puede usar al reclutar esta carta, no cada vez que combate.':'Poder del héroe: se agota al usarlo; puede recargarse.');
 else if(c.power!==undefined)lines.push('Sin habilidad especial. Su potencia y facción cuentan mientras esté arriba de una columna.');
 if(c.mission){lines.push(missionText(c.mission,c,s?.u));if(s){const cs=current(s);lines.push((mission(cs,c.mission)?'Ahora puedes derrotarlo. ':'Ahora no cumples todos los requisitos. ')+explainMission(cs,c.mission,c,s.u));}lines.push('Si fallas: +'+c.threat+' amenaza. Si ganas: recompensa '+c.reward.toLocaleString('es-ES')+' y reducción de amenaza.');}
 if(c.challenge)lines.push('Desafío: '+(c.challenge==='remove'?'perder un aliado':'descartar una carta por jugador con más de una'));
 return lines;
}
export function attachCardHelp(node,c,s,kind=''){
 const lines=cardHelp(c,s,kind);const summary=helpEl('p',lines[0]||'');summary.className='rift-card-help';node.append(summary);
 if(c.mission&&s){const ok=mission(current(s),c.mission);const p=helpEl('p',lines[1]);p.className='rift-prediction '+(ok?'can-win':'cannot-win');node.append(p);}
 if(kind==='tile')return;
 enableCardOpening(node,c,s);
}

export function enableCardOpening(card,c,state,selection,column){
 let img=card.querySelector('.card-art');
 if(!img){
  img=document.createElement('img');
  img.src=cardArt(c);
  img.className='card-art';
  img.alt='';
  card.prepend(img);
 }
 const picture=helpEl('button','');
 picture.type='button';
 picture.className='rift-card-picture';
 picture.setAttribute('aria-label','Ver ficha de '+c.name);
 img.replaceWith(picture);
 picture.append(img);
 picture.onclick=()=>openCardHelp(c,state,column);
 if(!selection)return;

 card.tabIndex=0;
 card.dataset.selectable='true';
 card.setAttribute('aria-label',selection.label+' · '+c.name);
 card.onclick=e=>{
  if(!e.target.closest('button, details'))selection.confirm();
 };
 card.onkeydown=e=>{
  if(e.target===card&&(e.key==='Enter'||e.key===' ')){
   e.preventDefault();
   selection.confirm();
  }
 };
}
function openCardHelp(c,s,column){
 const dialog=helpEl('dialog','');
 dialog.className='rift-action-dialog rift-card-dialog';
 dialog.setAttribute('aria-label',c.name);
 const img=document.createElement('img');
 img.src=cardArt(c);
 img.alt='';
 img.className='rift-help-art';
 const kind=c.mission?(c.boss?'Jefe':'Enemigo'):c.power!==undefined?'Aliado':'Héroe';
 const meta=[kind,cardFaction(c,s?.u),c.power!==undefined?'Potencia '+c.power:''].filter(Boolean).join(' · ');
 const caption=helpEl('p',meta);
 caption.className='rift-card-meta';
 dialog.append(helpEl('h2',c.name),img,caption);
 const explain=(label,text)=>{
  const group=helpEl('div','');
  group.className='rift-card-rule';
  group.append(helpEl('h3',label),helpEl('p',text));
  dialog.append(group);
 };
 if(c.mission){
  explain('Objetivo del combate',missionText(c.mission,c,s?.u));
  if(s){
   const team=current(s);
   explain('Con tus aliados actuales',(mission(team,c.mission)?'Cumples la misión. ':'Aún no cumples la misión. ')+explainMission(team,c.mission,c,s.u));
  }
  explain('Si ganas','Derrotas al enemigo, ganas '+c.reward.toLocaleString('es-ES')+' de recompensa y reduces la amenaza.');
  explain('Si fallas','La amenaza aumenta en '+c.threat+'.');
  if(c.challenge)explain('Desafío al aparecer',c.challenge==='remove'?'Pierdes un aliado activo de una columna elegida al azar.':'Cada jugador con más de una carta descarta una.');
 }else{
  if(c.power!==undefined)explain('En combate','Su potencia y facción cuentan mientras sea la carta superior de su columna.');
  if(c.skill){
   explain('Cuándo se usa',c.power!==undefined?'Opcional, justo después de reclutar este aliado, en la fase de habilidades. Si ya estaba en el tablero, combatir con él no vuelve a activar la habilidad.':'Cuando el héroe esté cargado y su poder esté disponible. Después de usarlo, debe recargarse.');
   explain((c.power!==undefined?'Habilidad':'Poder')+' · '+skillNames[c.skill],skillHelp[c.skill]);
  }
 }
 if(c.story)explain('Historia · sin efecto en la partida',c.story);
 if(column!==undefined)appendColumnCards(dialog,s,column);
 const actions=helpEl('div','');
 actions.className='rift-dialog-actions';
 const close=helpEl('button','Cerrar ficha');
 close.onclick=()=>dialog.close();
 actions.append(close);
 dialog.append(actions);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);
 dialog.showModal();
}
export function phaseHelp(parent,s,waiting=false){
 const box=helpEl('section','');box.className='rift-phase-help';
 const phases=['Reclutar','Habilidades','Combatir','Descansar'];const index=s.phase==='recruit'?0:s.phase==='skills'&&s.pending?1:s.phase==='rest'?3:2;
 const row=helpEl('div','');row.className='rift-phase-steps';phases.forEach((p,i)=>{const t=helpEl('span',(i+1)+'. '+p);if(i===index&&s.status==='playing')t.setAttribute('aria-current','step');row.append(t)});
 const instructions={recruit:'Selecciona una carta de tu mano y después una columna. La nueva carta tapa a la anterior; solo la superior combate.',skills:s.pending?skillNames[s.pending]+': '+skillHelp[s.pending]+' Puedes usarla u omitirla.':'Ya puedes combatir. Todo el equipo se enfrenta al siguiente enemigo.',reaction:'Resuelve el siguiente enemigo. Comprueba los requisitos de su carta.',die:'El dado ha dado un comodín: selecciona la columna cuyo aliado activo perderás.',rest:'Recupera cartas, repón enemigos y pasa el turno.',challenge:'Resuelve el desafío del jefe: '+(s.challenge==='remove'?'se pierde un aliado':'se descartan cartas')};
 box.append(row,helpEl('strong',s.status!=='playing'?'Partida terminada':waiting?'Espera al jugador '+(s.turn+1):'Ahora: '+(instructions[s.phase]||'Consulta las acciones disponibles.')));
 const cs=current(s);box.append(helpEl('p','Potencia activa: '+cs.map(c=>c.power).join(' + ')+' = '+cs.reduce((n,c)=>n+c.power,0)+'. Amenaza '+s.threat+'/10 · Bajas '+s.lost.length+'/5.'));
 const d=helpEl('details','');d.append(helpEl('summary','¿Qué significan estos datos?'),helpEl('p','Objetivo: derrotar a todos los enemigos. Solo cuentan las cartas superiores de las cinco columnas. La facción importa cuando un enemigo exige aliados de esa facción. Al llegar a 10 de amenaza se lanza un dado y se pierde un aliado; cinco bajas significan derrota. Las recompensas se acumulan al vencer enemigos.'));box.append(d,helpEl('p',rankHelp(s)));glossary(box);parent.append(box);
}
export function recruitPreview(node,s,handIndex,column){
 node.replaceChildren();if(s.phase!=='recruit')return;const c=s.players[s.turn].hand[handIndex],cs=current(s),old=cs[column];if(!c||!old)return;const next=cs.slice();next[column]=c;const sum=a=>a.reduce((n,x)=>n+x.power,0),score=a=>s.enemies.filter(e=>mission(a,e.mission)).length;node.append(helpEl('strong','Vista previa: '+old.name+' → '+c.name),helpEl('p','Potencia '+sum(cs)+' → '+sum(next)+' · Misiones cumplidas '+score(cs)+' → '+score(next)+' (sin habilidades).'),helpEl('p',c.skill?skillHelp[c.skill]:'Sin habilidad especial.'));
}

function appendColumnCards(dialog,state,column){
 const stack=state.columns[column];
 if(!stack||stack.length<2)return;
 dialog.append(helpEl('h3','Columna '+(column+1)+' · '+stack.length+' cartas'));
 const list=helpEl('ul','');
 stack.slice().reverse().forEach((card,index)=>{
  list.append(helpEl('li',(index===0?'Activa: ':'Debajo: ')+card.name+' · Potencia '+(state.mods[card.id]?.power??card.power)));
 });
 dialog.append(list);
}
export function rankHelp(s){
 return 'Recompensa: '+s.reward.toLocaleString('es-ES')+'. Cada 10 millones aumenta el rango (1–8, redondeando hacia arriba). Una derrota no otorga rango.';
}
export function aiExplanation(b,n,a,level){
 const score=s=>s.enemies.filter(e=>mission(current(s),e.mission)).length;
 const sum=s=>current(s).reduce((v,c)=>v+c.power,0);
 return 'IA nivel '+(level+1)+': '+(level===0?'elige una acción válida.':level===1?'elige entre las tres acciones mejor puntuadas.':'evalúa resultados posibles y anticipa el siguiente movimiento.')+' Resultado: potencia '+sum(b)+' → '+sum(n)+', misiones disponibles cumplidas '+score(b)+' → '+score(n)+', amenaza '+b.threat+' → '+n.threat+'.';
}
export function glossary(parent){
 const d=helpEl('details','');d.className='rift-glossary';d.append(helpEl('summary','Glosario y ayuda rápida'));
 for(const [term,desc] of Object.entries({'Aliado':'Carta que aporta potencia y facción cuando está arriba de una columna.','Columna':'Pila de aliados; solo el superior participa.','Facción':'Grupo del personaje; algunas misiones exigen una cantidad de una facción.','Misión':'Condición que debe cumplir el equipo activo.','Amenaza':'Al llegar a 10 se reinicia y se lanza el dado.','Baja':'Aliado perdido; cinco bajas causan derrota.','Héroe':'Personaje con poder reutilizable mediante recarga.','Comodín':'Cara 6 del dado: eliges la columna que pierde un aliado.','Recompensa':'Puntos ganados al derrotar enemigos.','Rango':'De 1 a 8 según recompensa, salvo derrota.'}))d.append(helpEl('strong',term),helpEl('p',desc));
 parent.append(d);
}

/* Local guided narration, independent of online visual preferences. */
export function guidedMode(){try{return localStorage.getItem('rift-guide-mode')||'guided'}catch{return 'guided'}}
export function guidedSettings(parent){
 const l=helpEl('label','Explicaciones: '),q=document.createElement('select');q.setAttribute('aria-label','Modo de explicaciones');
 for(const [v,t] of [['guided','Guiado'],['normal','Normal'],['fast','Rápido']]){const o=helpEl('option',t);o.value=v;q.append(o)}
 q.value=guidedMode();q.onchange=()=>{try{localStorage.setItem('rift-guide-mode',q.value)}catch{}};l.append(q);parent.append(l);
}
export function guidedDialog(report,done=()=>{},important=true,hideForGame){
 if(guidedMode()==='fast'||guidedMode()==='normal'&&!important){done();return}
 const d=document.createElement('dialog');d.className='rift-action-dialog rift-guided-dialog';
 const title=helpEl('h2',report.title);d.append(title);d.setAttribute('aria-label',report.title);
 const cards=(list)=>{const row=helpEl('div','');row.className='rift-action-row';for(const c of list.filter(Boolean)){const box=helpEl('div','');box.className='rift-action-card';const img=document.createElement('img');img.src=cardArt(c);img.alt=c.name;box.append(img,helpEl('strong',c.name),helpEl('span',c.power===undefined?'':('Potencia '+c.power)));row.append(box)}d.append(row)};
 if(report.enemy){d.append(helpEl('h3','Tus aliados activos'));cards(report.team||[]);d.append(helpEl('h3','Contra este enemigo'));cards([report.enemy])}
 if(report.subjects?.length)cards(report.subjects);
 for(const c of report.changes||[]){d.append(helpEl('h3','Columna '+c.column+' · Antes → Después'));cards([c.before,c.after])}
 for(const line of report.lines||[])d.append(helpEl('p',line));
 const b=helpEl('button',report.button||'Continuar');const actions=helpEl('div','');actions.className='rift-dialog-actions';actions.append(b);d.append(actions);document.body.append(d);
 let finished=false;const finish=()=>{if(finished)return;finished=true;d.close();d.remove();done()};b.onclick=finish;
 if(hideForGame){const hide=helpEl('button','No mostrar más en esta partida');hide.onclick=()=>{hideForGame();finish()};actions.append(hide)}
 d.addEventListener('cancel',e=>{e.preventDefault();finish()});d.showModal();
}
export function combatPreview(s){
 const enemy=s.enemies[s.cursor],team=current(s);
 return {title:'Antes del combate',enemy,team,lines:enemy?['Los cinco aliados activos luchan juntos contra '+enemy.name+'.','Misión: '+missionText(enemy.mission,enemy,s.u),explainMission(team,enemy.mission,enemy,s.u),mission(team,enemy.mission)?'Cumples la misión: ganarás si resuelves ahora.':'No cumples la misión: el enemigo seguirá en juego y añadirá '+enemy.threat+' de amenaza.','Si ganas, recibirás '+enemy.reward.toLocaleString('es-ES')+' de recompensa.']:['No quedan enfrentamientos en este turno.'],button:'Resolver combate'};
}
