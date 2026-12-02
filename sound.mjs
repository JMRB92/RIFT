let ctx;
export function sound(kind='recruit'){
 try{
 if(localStorage.getItem('rift-muted')==='1')return;
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;
 ctx??=new Audio();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 const notes={recruit:[440,660],won:[523,659,784],lost:[330,220],combat:[220,440],hero:[392,784]};
 (notes[kind]||notes.recruit).forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.09;o.frequency.value=f;g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.16);});
 }catch{}
}
export function installSound(){const b=document.createElement('button');const update=()=>b.textContent=localStorage.getItem('rift-muted')==='1'?'Activar sonido':'Silenciar sonido';update();b.onclick=()=>{localStorage.setItem('rift-muted',localStorage.getItem('rift-muted')==='1'?'0':'1');update();sound()};document.querySelector('header')?.append(b);}
