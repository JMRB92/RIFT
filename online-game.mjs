import {doc,runTransaction,onSnapshot} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {start,act} from './engine.mjs';
export function connectGame(db,id,user){
 const room=doc(db,'rooms',id),secret=doc(db,'rooms',id,'private','engine'),pub=doc(db,'rooms',id,'game','state');
 const hand=u=>doc(db,'rooms',id,'hands',u);
 const move=u=>doc(db,'rooms',id,'moves',u);
 function publish(tx,s,members,rev,actionType=null){
  const copy=JSON.parse(JSON.stringify(s));
  tx.set(secret,{json:JSON.stringify(copy),rev});
  copy.deck=copy.deck.length;copy.enemyDeck=copy.enemyDeck.length;
  copy.players.forEach((p,i)=>{tx.set(hand(members[i]),{cards:JSON.stringify(p.hand),rev});p.hand=p.hand.length});
  tx.set(pub,{json:JSON.stringify(copy),rev,actionType});
 }
 return {
 watch:cb=>onSnapshot(pub,x=>cb(x.exists()?x.data():null)),
 watchHand:cb=>onSnapshot(hand(user),x=>cb(x.exists()?x.data():null)),
 async begin(world,bosses){await runTransaction(db,async tx=>{
  const rr=await tx.get(room),old=await tx.get(pub);const r=rr.data();
  if(r.host!==user||r.members.length<2)throw Error('Solo el anfitrión puede iniciar con dos jugadores o más');
  if(old.exists()&&JSON.parse(old.data().json).status==='playing')throw Error('Partida en curso');
  tx.update(room,{status:'playing'});publish(tx,start(world,r.members.length,Math.random,bosses),r.members,old.exists()?old.data().rev+1:0);
 })},
 async submit(action,rev){await runTransaction(db,async tx=>{
  const rr=await tx.get(room),p=await tx.get(pub),m=await tx.get(move(user));const r=rr.data(),s=JSON.parse(p.data().json);
  if(p.data().rev!==rev||s.status!=='playing'||r.members[s.turn]!==user)throw Error('Turno no disponible');
  if(m.exists()&&m.data().rev===rev)throw Error('Acción ya enviada');
  tx.set(move(user),{action:JSON.stringify(action),rev});
 })},
 async process(){await runTransaction(db,async tx=>{
  const rr=await tx.get(room),ss=await tx.get(secret);if(!ss.exists())return;
  const r=rr.data();if(r.host!==user)return;
  const {json,rev}=ss.data(),s=JSON.parse(json);if(s.status!=='playing')return;
  const ref=move(r.members[s.turn]),m=await tx.get(ref);if(!m.exists())return;if(m.data().rev!==rev){tx.delete(ref);return;}
  try{const a=JSON.parse(m.data().action);if(a.type==='hero'&&a.player!==s.turn)throw Error('Héroe ajeno');publish(tx,act(s,a),r.members,rev+1,a.type)}catch(e){tx.set(pub,{json:JSON.stringify({...s,deck:s.deck.length,enemyDeck:s.enemyDeck.length,players:s.players.map(p=>({...p,hand:p.hand.length}))}),rev,error:String(e.message)})}
  tx.delete(ref);
 })},
 listenMoves(members,cb){const stops=members.map(u=>onSnapshot(move(u),x=>{if(x.exists())cb()}));return ()=>stops.forEach(f=>f())}
 };
}
