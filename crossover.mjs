import {start,catalog,universes,shuffle} from './engine.mjs';
export function crossoverStart(u,n,r=Math.random,bosses=0){
 const s=start(u,n,r,bosses),all=universes.flatMap(x=>catalog(x).allies),pool=shuffle(all,r).slice(0,54);
 s.columns=Array.from({length:5},()=>[pool.pop()]);
 s.players.forEach(p=>p.hand=pool.splice(0,n===1?6:4));
 s.deck=pool;
 const enemies=shuffle(universes.flatMap(x=>catalog(x).enemies),r).slice(0,20);
 s.enemies=enemies.splice(0,3);
 s.enemyDeck=shuffle([...enemies,...shuffle(universes.flatMap(x=>catalog(x).bosses),r).slice(0,bosses)],r);
 s.customGame=true;s.crossover=true;return s;
}
