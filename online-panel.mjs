import {connectGame} from './online-game.mjs';
import {pickAbility,skillNames,battleResult,recruitAdvice,appendNarration,actionReport,showActionReport,visualSettings} from './battle-controls.mjs';
import {missionText} from './mission-text.mjs';
import {current} from './engine.mjs';
import {cardArt} from './art.mjs';
export function mountGame(panel,db,id,user){
 const game=connectGame(db,id,user),root=document.createElement('section');panel.append(root);
 let events=[],previous=null;const narrator=document.createElement('aside');narrator.className='online-narrator';root.after(narrator);narrator.hidden=true;
 let room,pub,hand,stopMoves,memberKey='',busy=false,selectedHand=-1,selectedColumn=-1;
 const el=(tag,t)=>Object.assign(document.createElement(tag),{textContent:t});
 const button=(label,fn)=>{const b=el('button',label);b.onclick=async()=>{try{await fn()}catch(e){alert(e.message)}};root.append(b)};
 function render(){
 root.replaceChildren();if(!room)return;
 if(room.host===user&&(!pub||JSON.parse(pub.json).status!=='playing'))button(pub?'Revancha':'Iniciar partida online',()=>game.begin(document.getElementById('world').value,Number(document.getElementById('bosses').value)));
 if(!pub)return;
 const s=JSON.parse(pub.json),me=room.members.indexOf(user);
 visualSettings(root);root.append(el('h3','Turno '+(s.turn+1)+' · '+s.phase+' · Amenaza '+s.threat+'/10 · '+s.status));
 narrator.hidden=false;
 if(previous?.rev!==pub.rev){const old=previous?.state;let msg='Partida sincronizada. Jugador '+(s.turn+1)+'.';if(old){const result=battleResult(old);if(s.won.length>old.won.length&&result)msg='Misión superada: '+result.text;else if(s.cursor>old.cursor&&result)msg='Misión no superada: '+result.text;else if(s.turn!==old.turn)msg='Cambio de turno al jugador '+(s.turn+1)+'.';else msg='Tablero actualizado. Amenaza '+old.threat+' → '+s.threat+'. Bajas '+old.lost.length+' → '+s.lost.length+'.';}if(old&&pub.actionType)showActionReport(actionReport(old,s,{type:pub.actionType}));events.push(msg);previous={rev:pub.rev,state:s};}
 const hints={recruit:'Selecciona una carta de tu mano y una columna; confirma.',skills:s.pending?'Usa u omite la habilidad.':'Resuelve el combate.',reaction:'Resuelve el siguiente combate.',die:'Selecciona la columna que pierde un aliado.',rest:'Descansa y pasa turno.',challenge:'Resuelve el desafío del jefe.'};
 appendNarration(narrator,events,s.status!=='playing'?'Partida terminada: '+s.status:me!==s.turn?'Espera al jugador '+(s.turn+1)+'.':hints[s.phase]||'Elige una acción.',me===s.turn&&s.phase==='recruit'&&hand?.rev===pub.rev?recruitAdvice(s,JSON.parse(hand.cards)):'');
 if(pub.error)root.append(el('p',pub.error));
 function cards(label,list,select){root.append(el('h4',label));const row=el('div','');row.className='cards';list.forEach((c,i)=>{const a=el('article',(i+1)+'. '+c.name+' · '+(c.power??c.skill??(c.mission?missionText(c.mission):'')));const img=document.createElement('img');img.src=cardArt(c);img.className='card-art';a.prepend(img);if(select){a.tabIndex=0;a.setAttribute('role','button');a.onclick=()=>{select(i);row.querySelectorAll('article').forEach(x=>x.classList.remove('selected'));a.classList.add('selected')};a.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();a.click()}}}row.append(a)});root.append(row)}
 cards('Tablero',current(s),i=>selectedColumn=i);cards('Enemigos',s.enemies);
 if(hand?.rev===pub.rev)cards('Tu mano',JSON.parse(hand.cards),i=>selectedHand=i);
 if(s.status!=='playing'||me!==s.turn||hand?.rev!==pub.rev)return;
 const state={...s,players:s.players.map((p,i)=>({...p,hand:i===me?JSON.parse(hand.cards):p.hand}))};
 const send=(type,a={})=>game.submit({type,step:true,...a},pub.rev);
 root.append(el('p',s.phase==='recruit'?'Selecciona una carta de tu mano y una columna. Después confirma.':'Elige una acción disponible.'));
 if(s.phase==='recruit')button('Confirmar reclutamiento',()=>{if(selectedHand<0||selectedColumn<0)throw Error('Selecciona una carta y un aliado');return send('recruit',{hand:selectedHand,column:selectedColumn})});
 if(s.phase==='skills'&&s.pending){button(skillNames[s.pending],()=>pickAbility(state,s.pending,a=>send('skill',a).catch(e=>alert(e.message))));button('Omitir habilidad',()=>send('skip'))}
 if(s.phase==='reaction'||s.phase==='skills'&&!s.pending){const b=battleResult(s);if(b)root.append(el('p',b.text+' · '+(b.ok?'Misión cumplida':'Misión pendiente')));button('Resolver combate',()=>send('combat'))}
 if(s.phase==='die')button('Confirmar columna',()=>{if(selectedColumn<0)throw Error('Selecciona un aliado');return send('die',{column:selectedColumn})});
 if(s.phase==='rest')button('Descansar y pasar turno',()=>send('rest'));
 if(s.phase==='challenge')button('Resolver desafío',()=>send('challenge'));
 if(s.players[me].charged)button(skillNames[s.players[me].hero.skill],()=>pickAbility(state,s.players[me].hero.skill,a=>send('hero',{...a,player:me}).catch(e=>alert(e.message)),me));
 }
 const update=e=>{room=e.detail;if(room?.host===user&&memberKey!==room.members.join(',')){stopMoves?.();memberKey=room.members.join(',');stopMoves=game.listenMoves(room.members,async()=>{try{await game.process()}catch(e){console.warn(e)}})}render()};
 panel.addEventListener('rift-room',update);
 const a=game.watch(x=>{if(pub?.rev!==x?.rev){selectedHand=-1;selectedColumn=-1;}pub=x;render()}),b=game.watchHand(x=>{hand=x;render()});
 return ()=>{a();b();stopMoves?.();panel.removeEventListener('rift-room',update);root.remove();narrator.remove()};
}
