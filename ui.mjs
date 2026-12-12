import {guidedDialog,enableCardOpening,guidedSettings,guidedMode,combatPreview,pickAbility,battleResult,skillNames,recruitAdvice,appendNarration,actionReport,showActionReport,visualSettings,attachCardHelp,phaseHelp,recruitPreview,skillHelp,aiExplanation,glossary,rankHelp} from './battle-controls.mjs?v=1.4-faction-names';
import {crossoverStart} from './crossover.mjs';
import {sound,installSound,installMusic} from './sound.mjs';
import {cardArt} from './art.mjs';
import {campaignSetup,historyFilter,botHeroes,customRemove,customReplace} from './local-complete.mjs';
import {customStart} from './play33.mjs';
import {campaignProgress,dailyChallenge,challengeComplete,exportSave} from './advanced32.mjs';
import {cardDetails,cardType,setupValues} from './presentation.mjs?v=1.4-faction-names';
import {profile,collection,collectionStats} from './progress.mjs';
import {missionText,cardFaction,factionLabel} from './mission-text.mjs?v=1.4-faction-names';
import {decode,record,isBot} from './persistence.mjs';
import {catalog,start,act,current,mission,rank,universes,version} from './engine.mjs';
import {choose,integrity} from './audit.mjs';
import {validateCustom,expansion,collectionCards} from './local33.mjs';
const $=id=>document.getElementById(id), el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
const names={elemental:'Elemental',multiverse:'Multiverse',beasts:'Beasts'}, skills={move:'Mover',recruit:'Reclutar',exchange:'Intercambiar',block:'Bloquear',charge:'Recargar',power:'Potencia',faction:'Facción'};
let hideGameGuidance=false;
let training=false,practiceStep=0,practiceOriginal=null;let discovered=[],s=null,bots=0,level=1,history=[],revealed=false,timer=null,auto=false;const key='rift-save-25';
function options(node,items){node.replaceChildren(...items.map(([v,t])=>Object.assign(el('option',t),{value:v})));}
function art(c){let img=document.createElement('img');img.src=cardArt(c);img.alt='';img.className='card-art';img.loading='lazy';return img;}
function tile(c,i,select,label,column){
 const card=el('article','');
 if(column!==undefined)card.dataset.ally=c.id;
 card.dataset.type=cardType(c);
 card.append(art(c),el('h3',(i+1)+'. '+c.name),el('p',c.mission?missionText(c.mission,c,s.u):[c.power!==undefined?'⚡ '+c.power:'',cardFaction(c,s.u),c.skill?'✦':''].filter(Boolean).join(' · ')));
 const selection=select&&{
  label,
  confirm(){
   card.parentElement.querySelectorAll('article').forEach(tile=>tile.classList.remove('selected'));
   card.classList.add('selected');
   select();
   updateHint();
   guideSelection();
   const preview=$('recruitPreview');
   if(preview&&$('hand').querySelector('.selected')&&$('board').querySelector('.selected'))recruitPreview(preview,s,num('handIndex'),num('column'));
  }
 };
 enableCardOpening(card,c,s,selection,column);
 attachCardHelp(card,c,s,'tile');
 return card;
}
function card(c){return c.name+' · '+(c.power??skills[c.skill]??'')+(c.skill&&c.power?' · '+skills[c.skill]:'');}
function heroes(){$('bots').max=Number($('players').value)-1;$('bots').value=Math.min(Number($('bots').value),Number($('bots').max));let c=catalog($('world').value);$('heroes').replaceChildren();for(let i=0;i<Number($('players').value);i++){let l=el('label','Héroe '+(i+1)+' '),q=el('select','');options(q,c.heroes.map(x=>[x.id,card(x)]));q.selectedIndex=i;l.append(q);$('heroes').append(l)}encyclopedia();}
function encyclopedia(){let c=catalog($('world').value),q=$('search').value.toLowerCase();$('cards').replaceChildren();for(let [type,cs] of Object.entries(c))for(let x of cs){if(!(x.name+' '+x.factionName+' '+x.story).toLowerCase().includes(q))continue;let a=el('article','');a.dataset.type=cardType(x);a.append(art(x),el('h3',x.name),el('p',type+' · '+x.factionName),el('p',x.story),el('p',cardDetails(x)));enableCardOpening(a,x);$('cards').append(a)}}
function save(){if(training)return;if(s){if(!s.customGame)discovered=collection(s,discovered);localStorage.setItem(key,JSON.stringify({schema:1,s,bots,level,history,discovered,...(hideGameGuidance?{hideGameGuidance:true}:{})}));}}
let narrationEvents=[];let lastNarration='La partida comienza. Lee las misiones de los enemigos antes de reclutar.';
function gameDialog(report,done,important){
 if(hideGameGuidance){done?.();return}
 guidedDialog(report,done,important,()=>{hideGameGuidance=true;save()});
}
function apply(a,confirmed=false){if(a.type==='combat'&&!confirmed&&guidedMode()!=='fast'){clearTimeout(timer);gameDialog(combatPreview(s),()=>apply(a,true));return;}try{const before=s;let outcome=a.type==='combat'?battleResult(s):null;const trace={};let next=act(s,a,Math.random,trace);integrity(next);if(next.turn!==s.turn)revealed=false;if(!training&&!next.customGame&&s.status==='playing')history=record(history,next,undefined,level);const report=actionReport(before,next,a,trace);if(isBot(before,bots)||a.recommended)report.lines.unshift(aiExplanation(before,next,a,level));if(next.pending&&next.pendingAlly!==before.pendingAlly)report.lines.push('Habilidad disponible: '+skillHelp[next.pending]);
 if(a.type==='rest'&&next.phase!=='challenge')report.lines.push('Termina el turno del jugador '+(before.turn+1)+'.');
 if(a.type==='rest'&&next.status==='playing'&&next.phase==='recruit')report.lines.push('Comienza el turno del jugador '+(next.turn+1)+'.');
 if(next.status!=='playing')report.lines.push('Fin de partida: '+(next.status==='won'?'todos los enemigos derrotados.':next.status==='lost'?'la expedición ha caído.':'mazo de aliados agotado.'));
 const boss=next.phase==='challenge'&&next.challengeId!==before.challengeId?next.enemies.find(e=>e.id===next.challengeId):null;
 const bossReport=boss?{title:'¡Ha aparecido un jefe!',subjects:[boss],lines:[boss.name+' entra en el tablero. Antes de continuar debes resolver su desafío.',next.challenge==='remove'?'Se perderá un aliado activo de una columna elegida al azar.': 'Cada jugador con más de una carta descartará una.','Después podrás terminar el descanso. El jefe seguirá en el tablero hasta que lo derrotes.']}:null;
 if(next.status==='playing'&&!isBot(next,bots)){
  const instructions={
   recruit:'Abre una carta de tu mano y elige su aliado. Abre después una carta del tablero, elige su columna y confirma el reclutamiento.',
   skills:next.pending?'Pulsa «Usar» para activar la habilidad del aliado o «Omitir habilidad» para avanzar.':'Pulsa «Resolver siguiente combate» y revisa la misión del enemigo.',
   reaction:'Pulsa «Resolver siguiente combate» para enfrentarte al próximo enemigo.',
   die:'Abre la carta del tablero que quieras sacrificar, elígela y confirma el sacrificio.',
   rest:'Pulsa «Descansar» para reponer cartas y preparar el siguiente turno.',
   challenge:'Pulsa «Resolver desafío» para aplicar el efecto del jefe.'
  };
  if(instructions[next.phase])report.lines.push(instructions[next.phase]);
 }
 const inlineReport=bossReport?{...report,lines:[...report.lines,bossReport.title,...bossReport.lines]}:report;
 lastNarration=report.title+': '+inlineReport.lines.join(' ');narrationEvents.push(lastNarration);s=next;if(next.turn!==before.turn||a.type==='rest'||(a.type==='combat'&&before.enemies[before.cursor]?.id===inspectedMission)){inspectedMission=null;missionMarks=false;}if(training){if(a.type==='recruit')practiceStep=Math.max(practiceStep,1);if(a.type==='skill'||a.type==='skip')practiceStep=Math.max(practiceStep,2);if(a.type==='combat')practiceStep=Math.max(practiceStep,3);if(a.type==='rest')practiceStep=4;}save();render();clearTimeout(timer);showInlineReport(inlineReport,a,outcome);const resume=()=>{if(auto&&isBot(s,bots)&&s.status==='playing')timer=setTimeout(()=>render(),900)};const afterReport=()=>bossReport?gameDialog(bossReport,resume):resume();gameDialog(report,afterReport,next.phase!==before.phase||a.type==='combat'||a.type==='recruit'||a.type==='die'||a.type==='challenge'||next.status!=='playing'||next.lost.length>before.lost.length);if(outcome){$('battleFeedback').textContent=(outcome.ok?'¡Enemigo derrotado! ':'Misión no cumplida. ')+outcome.text;$('battleFeedback').dataset.result=outcome.ok?'win':'loss';$('battleFeedback').animate?.([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:350});}sound(s.status==='playing'?a.type:s.status);$('error').textContent='';}catch(e){auto=false;$('error').textContent=e.message;}}
function button(parent,label,fn){let b=el('button',label);b.onclick=fn;parent.append(b)}
function render(){clearTimeout(timer);prepareCompactBoard();showScreen('game');document.body.classList.add('in-battle');document.body.dataset.world=s.u;$('logo').src='assets/'+s.u+'.svg';$('game').hidden=false;$('status').textContent=names[s.u]+' · Turno '+(s.turn+1)+' · Amenaza '+s.threat+'/10 · Bajas '+s.lost.length+'/5 · '+s.reward/1e6+' M';$('board').replaceChildren(...current(s).map((c,i)=>tile(c,i,['recruit','die'].includes(s.phase)&&!isBot(s,bots)?()=>{$('column').value=i+1}:null,s.phase==='die'?'Elegir para el sacrificio':'Elegir esta columna',i)));$('enemies').replaceChildren(...s.enemies.map((c,i)=>tile(c,i)));$('hand').replaceChildren();if(!isBot(s,bots)&&(s.players.length-bots===1||revealed)){$('hand').append(...s.players[s.turn].hand.map((c,i)=>tile(c,i,s.phase==='recruit'?()=>{$('handIndex').value=i+1}:null,'Elegir este aliado')));}else if(!isBot(s,bots))button($('hand'),'Mostrar mano del jugador '+(s.turn+1),()=>{revealed=true;render()});const a=$('actions');a.replaceChildren();phaseHelp($('compactPhase'),s);$('recruitPreview')?.remove();const preview=el('div','');preview.id='recruitPreview';$('battleResult').before($('error'),preview);const result=$('battleResult');result.replaceChildren();updateHint();guideSelection();renderGameOptions(a);renderMissionGuide();if(training&&practiceStep===4){result.append(el('h2','¡Tutorial completado!'),el('p','Ya sabes reclutar, usar habilidades, combatir y descansar.'));button(result,'Volver al menú',()=>$('homeReturn').click());$('battleScroll').scrollTop=$('battleScroll').scrollHeight;return;}if(s.status!=='playing'){const end=el('div','');end.className='final-screen';end.append(el('h2',s.status==='won'?'¡Victoria!':s.status==='lost'?'La expedición ha caído':'Expedición completada'),el('p','Enemigos derrotados: '+s.won.length+' · Aliados perdidos: '+s.lost.length),el('p','Recompensa: '+s.reward/1e6+' M · Rango '+(rank(s).tier??'—')));button(end,'Volver al menú',()=>$('homeReturn').click());button(end,'Volver a jugar',()=>$('new').click());result.append(end);$('battleScroll').scrollTop=$('battleScroll').scrollHeight;return;}if(s.players.length-bots>1&&!revealed&&!isBot(s,bots))return;if(s.phase==='recruit')button(a,'Confirmar reclutamiento',()=>{if(!$('hand').querySelector('.selected')||!$('board').querySelector('.selected')){$('error').textContent='Selecciona una carta de tu mano y un aliado del tablero.';return;}apply({type:'recruit',hand:num('handIndex'),column:num('column')})});if(s.phase==='skills'&&s.pending){button(a,'Usar '+skills[s.pending],()=>pickAbility(s,s.pending,v=>apply({type:'skill',...v})));button(a,'Omitir habilidad',()=>apply({type:'skip'}));}if(s.phase==='reaction'||s.phase==='skills'&&!s.pending)button(a,'Resolver siguiente combate',()=>apply({type:'combat',step:true}));if(s.phase==='die')button(a,'Confirmar sacrificio',()=>{if(!$('board').querySelector('.selected')){$('error').textContent='Selecciona el aliado que vas a sacrificar.';return;}apply({type:'die',column:num('column')})});if(s.phase==='rest')button(a,'Descansar',()=>apply({type:'rest'}));if(s.phase==='challenge')button(a,'Resolver desafío',()=>apply({type:'challenge',id:s.challengeId}));renderHeroAccess(a);a.append($('openGameOptions'));if(!isBot(s,bots))button(a,'Sugerencia',showSuggestion);guideSelection();if(isBot(s,bots)){button(a,auto?'Pausar IA':'Automatizar IA',()=>{auto=!auto;render()});if(auto)timer=setTimeout(()=>{try{apply(choose(s,Math.random,level,1,botHeroes(s,bots)))}catch(e){auto=false;$('error').textContent=e.message}},300);}}
function num(id){return Number($(id).value)-1}function args(){return {hand:num('handIndex'),column:num('column'),from:num('from'),to:num('column'),player:num('target'),other:num('other'),enemy:num('enemy'),value:Number($('value').value),mode:$('mode').value}}
$('world').onchange=heroes;$('players').onchange=heroes;$('search').oninput=encyclopedia;$('new').onclick=()=>{try{let ids=[...$('heroes').querySelectorAll('select')].map(x=>x.value);if(new Set(ids).size!==ids.length)throw Error('Selecciona héroes distintos');const cfg=setupValues(Number($('players').value),Number($('bots').value),Number($('bosses').value),Number($('level').value));revealed=false;auto=true;$('battleFeedback').textContent='';s=$('crossover').checked?crossoverStart($('world').value,Number($('players').value),Math.random,Number($('bosses').value)):$('useCustom').checked?customStart($('world').value,Number($('players').value),Math.random,Number($('bosses').value),custom):start($('world').value,Number($('players').value),Math.random,Number($('bosses').value));let c=catalog(s.u);s.players.forEach((p,i)=>p.hero=c.heroes.find(h=>h.id===ids[i]));bots=cfg.bots;level=cfg.level;hideGameGuidance=false;$('battleEffect').hidden=true;$('battleEffect').textContent='';inspectedMission=null;missionMarks=false;$('battleScroll').scrollTop=0;narrationEvents=[];lastNarration='Comienza una nueva partida.';save();render();$('inlineReport').replaceChildren(el('summary','Última acción'));$('compactHistory').replaceChildren(el('summary','Historial de acciones'));clearTimeout(timer);gameDialog({title:'Tu expedición comienza',subjects:current(s),lines:['Objetivo: derrota a todos los enemigos.','Cada turno recluta un aliado, usa su habilidad si quieres, combate y descansa.','Solo cuentan los cinco aliados superiores. Cada enemigo exige una misión distinta.','Si alcanzas 10 de amenaza, se lanza el dado y puedes perder un aliado. Cinco bajas significan derrota.','Empieza el jugador '+(s.turn+1)+'. Abre una carta de tu mano, elige su aliado y selecciona una columna del tablero.']},()=>{if(auto&&isBot(s,bots))render()},false);$('error').textContent=''}catch(e){$('error').textContent=e.message}};
$('load').onclick=()=>{try{let x=decode(localStorage.getItem(key));revealed=false;auto=true;s=x.s;$('battleEffect').hidden=true;$('battleEffect').textContent='';hideGameGuidance=x.hideGameGuidance===true;bots=x.bots;level=x.level;history=x.history;discovered=x.discovered??[];render();$('error').textContent=''}catch(e){$('error').textContent=e.message}};
$('history').onclick=()=>{$('historyList').textContent=historyFilter(history,$('historyFilter').value).map(x=>x.date+' · '+x.u+' · '+x.status+' · '+x.reward/1e6+' M').join('\n')||'Sin partidas finalizadas'};
$('version').textContent=version;try{const x=decode(localStorage.getItem(key));history=x.history;discovered=x.discovered??[]}catch{}heroes();
$('progress').onclick=()=>{const p=profile(history),c=collectionStats(discovered);$('progressList').textContent='XP '+p.xp+' · Nivel '+p.level+'\nLogros: '+(p.achievements.join(', ')||'Ninguno')+'\n'+universes.map(u=>names[u]+': '+p.stats[u].games+' partidas, '+p.stats[u].wins+' victorias, '+p.stats[u].losses+' derrotas, '+p.stats[u].exhausted+' agotadas, récord '+p.stats[u].best/1e6+' M, colección '+c[u]+'/100').join('\n')};
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Modo offline no disponible',e));
$('campaign').onclick=()=>{$('advancedList').textContent=universes.map(u=>names[u]+': '+campaignProgress(u,history).stage+'/3 etapas · '+(campaignProgress(u,history).complete?'Completada':'Siguiente: '+campaignProgress(u,history).next.players+' jugadores y '+campaignProgress(u,history).next.bosses+' jefes')).join('\n')};
$('daily').onclick=()=>{const c=dailyChallenge(new Date().toISOString().slice(0,10));$('world').value=c.u;$('players').value=c.players;$('bosses').value=c.bosses;$('level').value=c.level;$('bots').value=0;$('crossover').checked=false;$('useCustom').checked=false;heroes();$('advancedList').textContent=history.some(h=>challengeComplete(c,h))?'Desafío completado':'Desafío preparado: inicia la partida';};
$('backup').onclick=()=>{try{const x=decode(localStorage.getItem(key));download(exportSave(x),'rift-backup.json')}catch(e){$('error').textContent=e.message}};
function download(data,name){const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));const a=el('a','');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
$('restore').onchange=async()=>{try{const f=$('restore').files[0];if(!f)return;const x=decode(await f.text());if(!confirm('¿Sustituir la partida y el historial local por esta copia?'))return;localStorage.setItem(key,JSON.stringify(x));$('load').click()}catch(e){$('error').textContent=e.message}};
const customKey='rift-custom-33';let custom=[];try{custom=expansion(localStorage.getItem(customKey)||'[]')}catch{}
function customRender(){options($('customSelect'),custom.map((c,i)=>[String(i),c.name]));$('customList').textContent=custom.map(c=>c.name+' · '+c.u+' · '+c.power+' · '+c.story).join('\n');}
$('customAdd').onclick=()=>{try{if(custom.length>=300)throw Error('Límite de cartas');commitCustom([...custom,customForm()])}catch(e){$('error').textContent=e.message}};
$('customExport').onclick=()=>download(JSON.stringify(custom),'rift-expansion.json');
$('customImport').onchange=async()=>{try{const f=$('customImport').files[0];if(!f)return;const next=expansion(await f.text());if(confirm('¿Sustituir las cartas personalizadas?'))commitCustom(next)}catch(e){$('error').textContent=e.message}};
$('collectionShow').onclick=()=>{$('collectionList').textContent=collectionCards(discovered).map(c=>c.name).join('\n')||'Sin cartas descubiertas'};customRender();
$('historyFilter').onchange=()=> $('history').click();
$('campaignNext').onclick=()=>{const c=campaignSetup($('world').value,history);if(!c){$('advancedList').textContent='Campaña completada';return;}for(const k of ['players','bosses','bots','level'])$(k).value=c[k];$('useCustom').checked=false;$('crossover').checked=false;heroes();$('advancedList').textContent='Etapa preparada';$('new').click();};
function customIndex(){return $('customSelect').value===''?-1:Number($('customSelect').value)}
function customForm(){return validateCustom({name:$('customName').value,u:$('world').value,power:Number($('customPower').value),faction:Number($('customFaction').value),story:$('customStory').value})}
function commitCustom(next){localStorage.setItem(customKey,JSON.stringify(next));custom=next;customRender();}
$('customEdit').onclick=()=>{const c=custom[customIndex()];if(!c)return;$('world').value=c.u;heroes();$('customName').value=c.name;$('customPower').value=c.power;$('customFaction').value=c.faction;$('customStory').value=c.story;};
$('customUpdate').onclick=()=>{try{commitCustom(customReplace(custom,customIndex(),customForm()))}catch(e){$('error').textContent=e.message}};
$('customDelete').onclick=()=>{try{if(confirm('¿Eliminar esta carta?'))commitCustom(customRemove(custom,customIndex()))}catch(e){$('error').textContent=e.message}};

installSound();installMusic();

import('./online.mjs?v=1.4-faction-names').then(m=>m.installOnline()).catch(()=>{});

function guide(){const g=$('guided');g.replaceChildren();g.classList.add('rift-guide');g.append(el('h2','Cómo jugar a RIFT'),el('p','Un juego cooperativo: todos los jugadores forman un equipo. Tu objetivo es derrotar a todos los enemigos antes de perder cinco aliados. Puedes jugar solo o con hasta cuatro compañeros.'));const sections=[
['1. Conoce el tablero','Arriba están los enemigos y sus misiones. En el centro tienes cinco columnas de aliados: solo cuenta la carta superior de cada columna. Abajo está tu mano. Cada aliado tiene una fuerza, una facción y, en algunos casos, una habilidad. La amenaza y las bajas se muestran en los indicadores.'],
['2. Recluta un aliado','Toca una carta de tu mano y después una de las cinco columnas del tablero. Pulsa Confirmar reclutamiento. La nueva carta queda encima de la anterior: no pierdes al aliado antiguo, pero deja de aportar fuerza mientras esté cubierto. Elige pensando en las misiones de los enemigos, no solo en la fuerza individual.'],
['3. Usa habilidades y poderes','Después de reclutar puedes activar la habilidad de la carta o pulsar Omitir habilidad. Según la carta podrás mover aliados, reclutar otra carta, intercambiar cartas, bloquear enemigos o recargar un héroe. Los poderes de héroe son acciones especiales disponibles cuando están cargados. El juego muestra los objetivos válidos antes de confirmar.'],
['4. Resuelve los combates','Pulsa Resolver siguiente combate. Los enemigos se enfrentan de izquierda a derecha. Cada misión indica una condición que deben cumplir tus aliados activos. Si la cumples, derrotas al enemigo, consigues su recompensa y reduces la amenaza. Si no, aumenta la amenaza. Ejemplo: si una misión exige fuerza total mínima de 25 y tus cinco aliados tienen 7, 6, 5, 4 y 3, suman 25 y superas la misión. Si exige 26, no la superas.'],
['5. Controla la amenaza','Al llegar a 10 de amenaza, debes resolver el dado. Su resultado determina qué columna pierde su aliado superior; si sale comodín, eliges la columna. La amenaza vuelve a cero. Las cartas que quedan debajo pueden volver a estar activas. Con cinco aliados derrotados, el equipo pierde la partida.'],
['6. Descansa y continúa','Al terminar los combates, descansa. Se reponen los enemigos que faltan, se ajusta tu mano y pasa el turno. En solitario vuelves a jugar tú. Si aparece un jefe, resuelve su desafío cuando el juego lo indique. Los jefes tienen condiciones especiales y no todos los efectos normales funcionan contra ellos.'],
['7. Cómo termina la partida','Si derrotas a todos los enemigos, ganas. Si pierdes cinco aliados, pierdes. Si se agota el mazo de aliados, la partida termina por agotamiento y se calcula el resultado. La pantalla final muestra el resultado y la recompensa.'],
['Consejos para empezar','Antes de reclutar, lee las tres misiones. Busca una carta que ayude a cumplir varias condiciones a la vez. No gastes poderes de héroe sin necesidad. Si no sabes qué hacer, pulsa Sugerencia. Para aprender sin afectar a tu partida guardada, prueba el entrenamiento en solitario.']];for(const [heading,body] of sections){const section=el('div');section.className='guide-section';section.append(el('h3',heading),el('p',body));g.append(section);} glossary(g);button(g,'Practicar en solitario',()=>{practiceOriginal=s;practiceStep=0;training=true;$('players').value=1;$('bots').value=0;$('bosses').value=0;$('useCustom').checked=false;$('crossover').checked=false;heroes();$('new').click()})}guide();

function updateHint(){
 if(!s)return;
 const hints={recruit:'1. Toca una carta de tu mano. 2. Toca un aliado del tablero para sustituirlo. 3. Confirma el reclutamiento.',skills:s.pending?'Puedes usar la habilidad '+skills[s.pending]+' o saltarla. Pulsa la habilidad para elegir sus objetivos.':'Todo listo. Resuelve el siguiente enemigo.',reaction:'Resuelve el siguiente enemigo o utiliza un héroe disponible.',die:'Toca la columna que quieres sacrificar y confirma.',rest:'Repón las cartas y pasa al siguiente turno.',challenge:'Ha aparecido un jefe. Resuelve su desafío.'};
 $('turnHint').textContent=s.status==='playing'?(isBot(s,bots)?'Turno de un compañero IA.':hints[s.phase]||'Sigue las acciones disponibles.'):(s.status==='won'?'¡Victoria!':s.status==='lost'?'Derrota.':'Fin de partida.');
 if(training&&s.status==='playing')$('turnHint').textContent='PRÁCTICA '+Math.min(practiceStep+1,4)+'/4 · '+$('turnHint').textContent+' Objetivo de práctica: '+(['selecciona mano y columna','usa u omite la habilidad','comprueba la misión y combate','descansa para terminar'][Math.min(practiceStep,3)])+'. Puedes usar el movimiento recomendado si tienes dudas.';
 $('selectionHint').textContent=s.phase==='recruit'?($('hand').querySelector('.selected')?s.players[s.turn].hand[num('handIndex')]?.name:'Elige carta')+' → '+($('board').querySelector('.selected')?current(s)[num('column')]?.name:'Elige destino'):'';
 $('threatMeter').value=s.threat;$('lossMeter').value=s.lost.length;
 $('skillOptions').hidden=true;
 let panel=$('liveNarrator');
 if(!panel){panel=el('aside','');panel.id='liveNarrator';panel.setAttribute('aria-live','polite');$('game').append(panel);}
 const phases={recruit:'Reclutamiento',skills:'Habilidad',reaction:'Combate',die:'Pérdida de aliado',rest:'Descanso',challenge:'Desafío de jefe',ended:'Fin de partida'};
 const handSelected=$('hand').querySelector('.selected'),columnSelected=$('board').querySelector('.selected');
 let next=$('turnHint').textContent;
 if(s.status==='playing'&&s.phase==='recruit'&&!isBot(s,bots))next=!handSelected?'Toca una carta de tu mano (abajo).':!columnSelected?'Ahora toca una columna de aliados (centro).':'Pulsa Confirmar reclutamiento para colocar la carta.';
 appendNarration(panel,narrationEvents.length?narrationEvents:[lastNarration], 'Jugador '+(s.turn+1)+' · '+(phases[s.phase]||s.phase)+' · '+next,s.phase==='recruit'&&!isBot(s,bots)&&(s.players.length-bots===1||revealed)?recruitAdvice(s,s.players[s.turn].hand):'');

}

function quick(n){narrationEvents=[];lastNarration='Comienza una nueva partida.';training=false;$('players').value=n;$('bots').value=n-1;$('bosses').value=0;$('level').value=0;$('crossover').checked=false;$('useCustom').checked=false;heroes();$('new').click()}
$('quickSolo').onclick=()=>quick(1);$('quickTeam').onclick=()=>quick(3);

$('homeReturn').onclick=()=>{clearTimeout(timer);auto=false;if(training){s=practiceOriginal;training=false;practiceOriginal=null;}document.body.classList.remove('in-battle');$('game').hidden=true;showScreen('landing')};
document.querySelectorAll('[data-universe]').forEach(b=>b.onclick=()=>{$('world').value=b.dataset.universe;document.body.dataset.world=b.dataset.universe;heroes();document.querySelectorAll('[data-universe]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});

function showScreen(id){document.body.dataset.screen=id;for(const section of document.querySelectorAll('main > section'))section.hidden=section.id!==id;$('screenBack').hidden=id==='landing'||id==='game';if(id!=='game'){$('game').before($('error'));$('logo').src='assets/rift.svg';window.scrollTo(0,0);}if(id==='library'||id==='extras')document.getElementById(id)?.querySelector('details')?.setAttribute('open','');}
$('screenBack').onclick=()=>showScreen('landing');document.querySelectorAll('[data-screen]').forEach(b=>b.onclick=()=>{const id=b.dataset.screen;if(id==='continue'){$('load').click();return;}showScreen(id)});showScreen(new URL(location.href).searchParams.has('room')?'onlineLobby':'landing');

function showInlineReport(report,a,outcome){
 const p=$('inlineReport');p.replaceChildren(el('summary',outcome?(outcome.ok?'✓ Enemigo derrotado':'✗ Misión no cumplida'):report.title),...report.lines.map(t=>el('p',t)));p.open=false;if(report.lines[0]?.startsWith('IA nivel')){p.querySelector('summary').textContent+=' · IA';p.insertBefore(el('p','El compañero ha realizado '+report.title.toLowerCase()+'.'),p.children[1]);}
 const h=$('compactHistory');h.replaceChildren(el('summary','Historial de acciones'),...narrationEvents.slice(-20).reverse().map(t=>el('p',t)));
 showChangedCards(report);
 const target=a.type==='combat'?$('enemies'):$('board');delete target.dataset.flash;void target.offsetWidth;target.dataset.flash=outcome?(outcome.ok?'win':'loss'):'change';target.animate?.([{opacity:.55},{opacity:1}],{duration:450});
}
function showChangedCards(report){
 const notice=$('battleEffect');
 const changes=[];
 for(const {column,before,after} of report.changes){
  const card=after&&[...$('board').children].find(tile=>tile.dataset.ally===after.id);
  const same=before&&after&&before.id===after.id;
  const kind=same&&before.power!==after.power?(after.power>before.power?'up':'down'):'change';
  let label;
  if(same){
   const parts=[];
   if(before.power!==after.power)parts.push('Potencia '+before.power+' → '+after.power);
   if(before.faction!==after.faction)parts.push(cardFaction(before,s.u)+' → '+cardFaction(after,s.u));
   label=parts.join(' · ');
  }else label=(before?.name??'Columna vacía')+' → '+(after?.name??'Columna vacía');
  changes.push('Col. '+column+(same?' · '+after.name:'')+' · '+label);
  if(card){
   card.dataset.effect=kind;
   const badge=el('p',same?label:'Nuevo aliado · '+after.name);
   badge.className='rift-effect-badge';
   card.append(badge);
  }
 }
 const important=report.lines.filter(line=>/^(La amenaza alcanzó 10|Comodín:|Aliado perdido:)/.test(line));
 notice.textContent=[...important,...changes].join(' · ');
 notice.hidden=!notice.textContent;
}
function openBattleDialog(title){
 const dialog=el('dialog','');
 dialog.className='rift-action-dialog';
 dialog.setAttribute('aria-label',title);
 dialog.append(el('h2',title));
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);
 return dialog;
}

function suggestionText(action,state){
 const team=current(state);
 const enemy=state.enemies[state.cursor];
 if(action.type==='recruit'){
  const ally=state.players[state.turn].hand[action.hand];
  const next=team.slice();
  next[action.column]=ally;
  const before=state.enemies.filter(e=>mission(team,e.mission)).length;
  const after=state.enemies.filter(e=>mission(next,e.mission)).length;
  return 'Recluta a '+ally.name+' en la columna '+(action.column+1)+'. Con ese cambio pasas de cumplir '+before+' a '+after+' misiones visibles con tus aliados activos.';
 }
 if(action.type==='combat')return enemy?'Combate contra '+enemy.name+'. '+(mission(team,enemy.mission)?'Tus aliados cumplen su misión.':'La misión sigue pendiente y, si fallas, la amenaza aumenta en '+enemy.threat+'.'):'Termina la fase de combate.';
 if(action.type==='hero'||action.type==='skill'){
  const hero=state.players[action.player]?.hero;
  const source=action.type==='hero'?hero:state.columns.flat().find(c=>c.id===state.pendingAlly);
  const skill=action.type==='hero'?hero?.skill:state.pending;
  if(skill==='power'||skill==='faction'){
   const base=state.columns[action.column].at(-1);
   const ally={...base,...state.mods[base.id]};
   const modified={...ally,[skill]:action.value};
   const projected=team.map(c=>c.id===ally.id?modified:c);
   const gained=state.enemies.slice(state.cursor).filter(e=>!mission(team,e.mission)&&mission(projected,e.mission));
   const lost=state.enemies.slice(state.cursor).filter(e=>mission(team,e.mission)&&!mission(projected,e.mission));
   const before=skill==='power'?ally.power:cardFaction(ally,state.u);
   const after=skill==='power'?modified.power:cardFaction(modified,state.u);
   const result=[
    gained.length?'Pasarías a cumplir la misión de '+gained.map(e=>e.name).join(', ')+'.':'',
    lost.length?'Dejarías de cumplir la misión de '+lost.map(e=>e.name).join(', ')+'.':''
   ].filter(Boolean).join(' ');
   return (source?.name??'Habilidad')+' cambiaría '+(skill==='power'?'la potencia':'la facción')+' de '+ally.name+' (columna '+(action.column+1)+') de '+before+' a '+after+'. '+(result||'Las misiones pendientes conservarían su estado de cumplimiento.');
  }
  const targets=[];
  if(Number.isInteger(action.from))targets.push('Mueve de la columna '+(action.from+1)+' a la '+(action.to+1)+'.');
  if(Number.isInteger(action.hand))targets.push('Carta: '+state.players[state.turn].hand[action.hand].name+'.');
  if(Number.isInteger(action.column))targets.push('Columna '+(action.column+1)+'.');
  if(Number.isInteger(action.enemy))targets.push('Objetivo: '+state.enemies[action.enemy].name+'.');
  if(Number.isInteger(action.value))targets.push('Nuevo valor: '+(skill==='faction'?factionLabel(action.value,state.columns[action.column].at(-1),state.u):action.value)+'.');
  return (action.type==='hero'?'Usa el poder de '+hero.name+': ':'Usa la habilidad de '+(source?.name??'tu aliado recién reclutado')+': ')+skillNames[skill]+'. '+skillHelp[skill]+' '+targets.join(' ');
 }
 if(action.type==='die')return 'Ha salido comodín. Puedes elegir una columna. La sugerencia es sacrificar a '+state.columns[action.column].at(-1).name+' en la columna '+(action.column+1)+'.';
 return {
  skip:'Omite la habilidad y pasa al combate.',
  rest:'Descansa para recuperar cartas y preparar el siguiente turno.',
  challenge:state.challenge==='remove'?'Resuelve el desafío: se elegirá una columna al azar y después verás qué aliado se pierde.':'Resuelve el desafío del jefe para continuar.'
 }[action.type]??'Continúa con la acción de la fase actual.';
}

function showSuggestion(){
 const before=s;
 try{
  const actors=s.players.map((_,i)=>i).filter(i=>i<s.players.length-bots);
  const action=choose(s,Math.random,level,0,actors);
  const dialog=openBattleDialog('Sugerencia');
  dialog.append(el('p',suggestionText(action,s)));
  const controls=el('div','');
  controls.className='rift-dialog-actions';
  button(controls,'Aceptar sugerencia',()=>{
   dialog.close();
   if(s===before)apply({...action,recommended:true});
  });
  button(controls,'Cerrar',()=>dialog.close());
  dialog.append(controls);
  dialog.showModal();
 }catch(e){$('error').textContent=e.message}
}

let inspectedMission=null;
let missionMarks=false;

function missionRequirements(enemy,team){
 const m=enemy.mission;
 const total=team.reduce((sum,c)=>sum+c.power,0);
 const requirements=[];
 const add=(goal,progress)=>requirements.push([goal,progress]);
 if(m.min!==undefined)add('Suma al menos '+m.min+' de potencia','Tienes '+total+(total<m.min?' · faltan '+(m.min-total):' · objetivo alcanzado'));
 if(m.exact!==undefined)add('Suma exactamente '+m.exact+' de potencia','Tienes '+total+(total===m.exact?' · objetivo alcanzado':total<m.exact?' · faltan '+(m.exact-total):' · sobran '+(total-m.exact)));
 if(m.maxEach!==undefined)add('Cada aliado debe tener potencia '+m.maxEach+' o menos',team.filter(c=>c.power<=m.maxEach).length+'/'+team.length+' aliados cumplen');
 if(m.parity!==undefined)add('Todos los aliados deben tener potencia '+(m.parity?'impar':'par'),team.filter(c=>c.power%2===m.parity).length+'/'+team.length+' aliados cumplen');
 if(m.faction!==undefined){
  const faction=factionLabel(m.faction,enemy,s.u)??'la facción requerida';
  add('Reúne al menos '+(m.count??1)+' de la facción '+faction,team.filter(c=>c.faction===m.faction).length+'/'+(m.count??1)+' aliados de '+faction);
 }
 if(m.adjacent)add('Coloca dos aliados vecinos con la misma potencia',team.some((c,index)=>index>0&&team[index-1].power===c.power)?'Pareja encontrada':'Aún no hay una pareja');
 return requirements;
}

function highlightMission(enemy){
 const team=current(s), m=enemy?.mission;
 for(const [id,cards] of [['board',team],['hand',s.players[s.turn].hand]]){
  [...$(id).querySelectorAll('article')].forEach((tile,index)=>{
   tile.querySelector('.rift-mission-mark')?.remove();
   delete tile.dataset.missionMatch;
   if(!m)return;
   const c=cards[index], tokens=[], checks=[];
   const check=(matches,label)=>{checks.push(matches);tokens.push((matches?'✓ ':'✗ ')+label)};
   if(m.parity!==undefined)check(c.power%2===m.parity,c.power%2?'Impar':'Par');
   if(m.faction!==undefined)check(c.faction===m.faction,c.faction===m.faction?(factionLabel(m.faction,enemy,s.u)??'Facción requerida'):(cardFaction(c,s.u)??'Otra facción'));
   if(m.maxEach!==undefined)check(c.power<=m.maxEach,'Potencia '+c.power);
   if(m.adjacent&&id==='board')check(team[index-1]?.power===c.power||team[index+1]?.power===c.power,'Pareja contigua');
   if(m.min!==undefined||m.exact!==undefined)tokens.push('Potencia '+c.power);
   if(checks.length)tile.dataset.missionMatch=checks.every(Boolean)?'yes':'no';
   if(tokens.length){
    const text=el('p',tokens.join(' · '));
    text.className='rift-mission-mark';
    tile.append(text);
   }
  });
 }
}

function renderMissionGuide(){
 const bar=$('missionGuide');
 bar.replaceChildren();
 bar.hidden=s.status!=='playing'||!s.enemies.length;
 if(bar.hidden){highlightMission(null);return}
 const next=s.enemies[s.cursor];
 const selected=s.enemies.find(enemy=>enemy.id===inspectedMission);
 const enemy=selected??next??s.enemies[0];
 if(!selected&&inspectedMission){
  inspectedMission=null;
  missionMarks=false;
 }
 const team=current(s);
 const choices=el('div','');
 choices.className='rift-mission-choices';
 choices.setAttribute('role','group');
 choices.setAttribute('aria-label','Elegir misión de enemigo');
 bar.append(choices);
 for(const [index,other] of s.enemies.entries()){
  const choice=el('button','');
  choice.type='button';
  choice.dataset.enemy=other.id;
  choice.setAttribute('aria-pressed',String(other===enemy));
  choice.setAttribute('aria-controls','missionDetail');
  choice.append(el('strong',other.name));
  const status=other===next?'Próximo combate':index<s.cursor?'Ya enfrentado':'Pendiente de combatir';
  choice.append(el('span',status));
  choice.onclick=()=>{
   inspectedMission=other.id;
   missionMarks=true;
   renderMissionGuide();
   bar.querySelector('[aria-pressed=true]')?.focus();
  };
  choices.append(choice);
 }
 const detail=el('div','');
 detail.id='missionDetail';
 const complete=mission(team,enemy.mission);
 const summary=el('p',complete?'✓ Cumples la misión con tus aliados activos':'Aún no cumples la misión con tus aliados activos');
 summary.className=complete?'can-win':'cannot-win';
 detail.append(summary);
 for(const [goal,progress] of missionRequirements(enemy,team)){
  const line=el('p','');
  line.append(el('strong',goal),document.createTextNode(' · '+progress));
  detail.append(line);
 }
 const marks=el('button',missionMarks?'Quitar resaltado':'Resaltar cartas');
 marks.type='button';
 marks.onclick=()=>{
  missionMarks=!missionMarks;
  highlightMission(missionMarks?enemy:null);
  marks.textContent=missionMarks?'Quitar resaltado':'Resaltar cartas';
 };
 detail.append(marks);
 bar.append(detail);
 highlightMission(missionMarks?enemy:null);
}

function renderGameOptions(actions){
 const dialog=$('gameOptions');
 const open=el('button','Opciones de partida');
 open.id='openGameOptions';
 open.onclick=()=>dialog.showModal();
 actions.append(open);

 const panels=$('gameOptionPanels');
 panels.replaceChildren();
 const settings=el('section','');
 settings.append(el('h3','Ayuda durante la partida'));
 guidedSettings(settings);
 panels.append(settings);

}

function renderHeroAccess(actions){
 if(s.status!=='playing'||isBot(s,bots)||(training&&practiceStep===4))return;
 const available=s.players.filter((p,i)=>p.charged&&i<s.players.length-bots).length;
 const access=el('button','Héroes · '+available);
 access.id='openHeroes';
 access.setAttribute('aria-haspopup','dialog');
 access.onclick=()=>{
  const dialog=openBattleDialog('Héroes');
  dialog.classList.add('rift-heroes-dialog');
  const list=el('div','');
  list.className='rift-heroes-list';
  for(const [i,p] of s.players.entries()){
   const row=el('section','');
   const controlled=i<s.players.length-bots;
   const state=controlled?(p.charged?'Poder disponible':'Poder agotado'):'Controlado por la IA';
   const text=el('div','');
   text.append(el('h3',p.hero.name),el('p',state));
   row.append(text);
   enableCardOpening(row,p.hero,s);
   if(controlled) {
    const use=el('button','Usar '+skillNames[p.hero.skill]);
    use.disabled=!p.charged;
    use.onclick=()=>{
     dialog.close();
     pickAbility(s,p.hero.skill,v=>apply({type:'hero',...v,player:i}),i);
    };
    row.append(use);
   }
   list.append(row);
  }
  const controls=el('div','');
  controls.className='rift-dialog-actions';
  button(controls,'Volver al tablero',()=>dialog.close());
  dialog.append(list,controls);
  dialog.showModal();
 };
 actions.append(access);
}

function prepareCompactBoard(){
 if(!$('compactPhase')){
 const phase=el('div','');phase.id='compactPhase';$('battleContext').append(phase);
 const missions=el('div','');missions.id='missionGuide';$('battleContext').append(missions);
 const report=el('details','');report.id='inlineReport';report.append(el('summary','Última acción'));$('battleFeedback').after(report);
 const history=el('details','');history.id='compactHistory';history.append(el('summary','Historial de acciones'));
 const help=el('details','');help.id='compactHelp';help.append(el('summary','Ayuda y reglas'));glossary(help);
 const dialog=el('dialog','');
 dialog.id='gameOptions';
 dialog.className='rift-action-dialog rift-game-options';
 dialog.setAttribute('aria-label','Opciones de partida');
 const header=el('div','');
 header.className='rift-options-header';
 header.append(el('h2','Opciones de partida'));
 button(header,'Volver al tablero',()=>dialog.close());
 const panels=el('div','');
 panels.id='gameOptionPanels';
 dialog.append(header,panels,report,history,help);
 $('game').append(dialog);
 const info=el('p','Objetivo: derrota a todos los enemigos. Solo luchan los cinco aliados superiores. Si pierdes cinco aliados, pierdes la partida.');help.insertBefore(info,help.children[1]);
 }
 $('compactPhase').replaceChildren();
}
function guideSelection(){
 const hand=$('hand'),board=$('board'),game=$('game');game.dataset.phase=s.phase;
 const chosen=!!hand.querySelector('.selected'),destination=!!board.querySelector('.selected');
 hand.classList.toggle('choose-now',s.phase==='recruit'&&!chosen);
 board.classList.toggle('choose-now',s.phase==='die'||s.phase==='recruit'&&chosen&&!destination);
 const b=[...$('actions').querySelectorAll('button')].find(x=>x.textContent==='Confirmar reclutamiento');
 if(b)b.disabled=!(chosen&&destination);
 const instruction=$('compactPhase').querySelector('.rift-phase-help>strong');
 if(instruction&&s.phase==='recruit'&&s.status==='playing'&&!isBot(s,bots))instruction.textContent=!chosen?'1. Elige una carta de tu mano.':!destination?'2. Elige dónde colocarla.':'3. Confirma el reclutamiento.';
 if(instruction&&s.status==='playing'&&s.phase!=='recruit')instruction.textContent=isBot(s,bots)?'Tu compañero está jugando.':({skills:s.pending?'Usa la habilidad o continúa sin ella.':'Pulsa Combatir.',reaction:'Combate contra el siguiente enemigo.',die:'Elige el aliado que perderás.',rest:'Repón cartas y comienza otro turno.',challenge:'Resuelve el desafío del jefe.'}[s.phase]||instruction.textContent);if(training&&instruction)instruction.textContent='Práctica '+Math.min(practiceStep+1,4)+'/4 · '+instruction.textContent;
}
