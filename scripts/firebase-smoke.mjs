import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,updateDoc,serverTimestamp,runTransaction} from 'firebase/firestore';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {start,act} from '../engine.mjs';
const env=await initializeTestEnvironment({projectId:'demo-rift',firestore:{rules:await readFile('firestore.rules','utf8'),host:'127.0.0.1',port:8080}});
try{
const host=env.authenticatedContext('host').firestore(),guest=env.authenticatedContext('guest').firestore(),outsider=env.authenticatedContext('outsider').firestore();
const id='a'.repeat(32),ref=(db,...p)=>doc(db,'rooms',id,...p);
await assertSucceeds(setDoc(ref(host),{host:'host',members:['host'],status:'waiting',created:serverTimestamp()}));
await assertSucceeds(updateDoc(ref(guest),{members:['host','guest']}));
await assertFails(updateDoc(ref(outsider),{members:['host','outsider']}));
await assertSucceeds(updateDoc(ref(host),{status:'playing'}));
let s=start('elemental',2,()=>.42,0);
async function publish(rev){await runTransaction(host,async tx=>{tx.set(ref(host,'private','engine'),{json:JSON.stringify(s),rev});const p=structuredClone(s);p.deck=p.deck.length;p.enemyDeck=p.enemyDeck.length;p.players.forEach((v,i)=>{tx.set(ref(host,'hands',['host','guest'][i]),{cards:JSON.stringify(v.hand),rev});v.hand=v.hand.length});tx.set(ref(host,'game','state'),{json:JSON.stringify(p),rev})})}
await publish(0);
await assertFails(getDoc(ref(guest,'private','engine')));
await assertFails(getDoc(ref(guest,'hands','host')));
await assertFails(getDoc(ref(outsider,'game','state')));
await assertSucceeds(getDoc(ref(guest,'hands','guest')));
await assertFails(setDoc(ref(guest,'game','state'),{rev:99}));
await assertFails(setDoc(ref(guest,'moves','host'),{action:'{}',rev:0}));
await assertSucceeds(setDoc(ref(host,'moves','host'),{action:JSON.stringify({type:'recruit',hand:0,column:0}),rev:0}));
s=act(s,{type:'recruit',hand:0,column:0});await publish(1);
assert.equal((await getDoc(ref(guest,'game','state'))).data().rev,1);
assert.equal((await getDoc(ref(guest,'hands','guest'))).data().rev,1);
await assertSucceeds(setDoc(ref(guest,'moves','guest'),{action:JSON.stringify({type:'recruit',hand:0,column:0}),rev:1}));
await assertFails(setDoc(ref(outsider,'moves','outsider'),{action:'{}',rev:1}));
console.log('PASS room membership, private hands, host authority and revision synchronization');
}finally{await env.cleanup()}
