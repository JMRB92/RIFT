import {doc,runTransaction,onSnapshot} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {start,act} from './engine.mjs';
import {actionReport} from './battle-controls.mjs';
export function connectGame(db,id,user){
 const room=doc(db,'rooms',id),secret=doc(db,'rooms',id,'private','engine'),pub=doc(db,'rooms',id,'game','state');
 const hand=u=>doc(db,'rooms',id,'hands',u);
 const move=u=>doc(db,'rooms',id,'moves',u);
 function publicState(s){
  return {...s,deck:s.deck.length,enemyDeck:s.enemyDeck.length,discard:s.discard.length,players:s.players.map(p=>({...p,hand:p.hand.length}))};
 }
 function publish(tx,s,members,rev,report=null){
  tx.set(secret,{json:JSON.stringify(s),rev});
  s.players.forEach((p,i)=>tx.set(hand(members[i]),{cards:JSON.stringify(p.hand),rev}));
  tx.set(pub,{json:JSON.stringify(publicState(s)),rev,report:report?JSON.stringify(report):null});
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
  try{
   const a=JSON.parse(m.data().action);
   if(a.type==='hero'&&a.player!==s.turn)throw Error('Héroe ajeno');
   if(a.type==='combat')a.step=true;
   const trace={};
   const next=act(s,a,Math.random,trace);
   const report=actionReport(publicState(s),publicState(next),a,trace);
   publish(tx,next,r.members,rev+1,report);
  }catch(e){tx.set(pub,{json:JSON.stringify(publicState(s)),rev,error:String(e.message)},{merge:true})}
  tx.delete(ref);
 })},
 listenMoves(members,cb){const stops=members.map(u=>onSnapshot(move(u),x=>{if(x.exists())cb()}));return ()=>stops.forEach(f=>f())}
 };
}
