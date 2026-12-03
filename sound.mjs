let ctx;
export function sound(kind='recruit'){
 try{
 if(localStorage.getItem('rift-muted')==='1')return;
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;
 ctx??=new Audio();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 const notes={recruit:[440,660],won:[523,659,784],lost:[330,220],combat:[220,440],hero:[392,784]};
 (notes[kind==='recruit'?'recruit':kind==='reaction'?'combat':kind]||notes.recruit).forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.09;o.frequency.value=f;g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.16);});
 }catch{}
}
export function installSound(){const b=document.createElement('button');const update=()=>b.textContent=localStorage.getItem('rift-muted')==='1'?'Activar sonido':'Silenciar sonido';update();b.onclick=()=>{localStorage.setItem('rift-muted',localStorage.getItem('rift-muted')==='1'?'0':'1');update();sound()};document.querySelector('header')?.append(b);}

let musicTimer=null,step=0;
function musicNote(){
 if(!ctx)return;
 const melody=[196,293.66,261.63,329.63,220,293.66,246.94,196];
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
 o.type='sine';o.frequency.value=melody[step++%melody.length];
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.018,t+.15);g.gain.exponentialRampToValueAtTime(.0001,t+1.4);
 o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+1.5);
}
export function installMusic(){
 const b=document.createElement('button');b.textContent='Activar música';
 b.onclick=async()=>{if(musicTimer){clearInterval(musicTimer);musicTimer=null;b.textContent='Activar música';return;}
 try{const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;ctx??=new Audio();await ctx.resume();musicNote();musicTimer=setInterval(musicNote,1500);b.textContent='Detener música';}catch{b.textContent='Música no disponible';}};
 document.querySelector('header')?.append(b);
}
