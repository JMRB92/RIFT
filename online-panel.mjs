import {connectGame} from './online-game.mjs';
import {current} from './engine.mjs';
import {cardArt} from './art.mjs';
export function mountGame(panel,db,id,user){
 const game=connectGame(db,id,user),root=document.createElement('section');panel.append(root);
 let room,pub,hand,stopMoves,memberKey='',busy=false;
 const el=(tag,t)=>Object.assign(document.createElement(tag),{textContent:t});
 const button=(label,fn)=>{const b=el('button',label);b.onclick=async()=>{try{await fn()}catch(e){alert(e.message)}};root.append(b)};
 function render(){
 root.replaceChildren();if(!room)return;
 if(room.host===user&&(!pub||JSON.parse(pub.json).status!=='playing'))button(pub?'Revancha':'Iniciar partida online',()=>game.begin(document.getElementById('world').value,Number(document.getElementById('bosses').value)));
 if(!pub)return;
 const s=JSON.parse(pub.json),me=room.members.indexOf(user);
 root.append(el('h3','Turno '+(s.turn+1)+' · '+s.phase+' · Amenaza '+s.threat+'/10 · '+s.status));
 if(pub.error)root.append(el('p',pub.error));
 function cards(label,list){root.append(el('h4',label));const row=el('div','');row.style.display='flex';row.style.flexWrap='wrap';list.forEach((c,i)=>{const a=el('article',(i+1)+'. '+c.name+' · '+(c.power??c.skill??JSON.stringify(c.mission)));const img=document.createElement('img');img.src=cardArt(c);img.width=64;a.prepend(img);row.append(a)});root.append(row)}
 cards('Tablero',current(s));cards('Enemigos',s.enemies);
 if(hand?.rev===pub.rev)cards('Tu mano',JSON.parse(hand.cards));
 if(s.status!=='playing'||me!==s.turn||hand?.rev!==pub.rev)return;
 const fields={};for(const [k,max] of Object.entries({hand:6,column:5,from:5,other:6,enemy:3,target:room.members.length,value:9})){const l=el('label',k+' '),n=document.createElement('input');n.type='number';n.min=k==='value'?0:1;n.max=max;n.value=1;fields[k]=n;l.append(n);root.append(l)}
 const send=type=>{const a={type,step:true,player:me,mode:'move'};for(const [k,v] of Object.entries(fields))a[k]=Number(v.value)-(k==='value'?0:1);a.to=a.column;if(type==='skill')a.player=a.target;return game.submit(a,pub.rev)};
 if(s.phase==='recruit')button('Reclutar',()=>send('recruit'));
 if(s.phase==='skills'&&s.pending){button('Usar habilidad',()=>send('skill'));button('Omitir',()=>send('skip'))}
 if(s.phase==='reaction'||s.phase==='skills'&&!s.pending)button('Combate',()=>send('combat'));
 if(s.phase==='die')button('Elegir columna',()=>send('die'));
 if(s.phase==='rest')button('Descansar',()=>send('rest'));
 if(s.phase==='challenge')button('Resolver desafío',()=>send('challenge'));
 if(s.players[me].charged)button('Activar héroe',()=>send('hero'));
 }
 const update=e=>{room=e.detail;if(room?.host===user&&memberKey!==room.members.join(',')){stopMoves?.();memberKey=room.members.join(',');stopMoves=game.listenMoves(room.members,async()=>{try{await game.process()}catch(e){console.warn(e)}})}render()};
 panel.addEventListener('rift-room',update);
 const a=game.watch(x=>{pub=x;render()}),b=game.watchHand(x=>{hand=x;render()});
 return ()=>{a();b();stopMoves?.();panel.removeEventListener('rift-room',update);root.remove()};
}
