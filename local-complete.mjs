import {campaignProgress} from './advanced32.mjs';
import {universes} from './engine.mjs';
export function campaignSetup(u,history){const p=campaignProgress(u,history);return p.complete?null:{u,...p.next,bots:0,level:1};}
export function historyFilter(history,u='all',status='all'){return history.filter(h=>(u==='all'||h.u===u)&&(status==='all'||h.status===status));}
export function botHeroes(s,bots){return s.players.map((_,i)=>i).filter(i=>i>=s.players.length-bots);}
export function customRemove(cards,index){if(!Number.isInteger(index)||index<0||index>=cards.length)throw Error('Carta inexistente');return cards.filter((_,i)=>i!==index);}
export function customReplace(cards,index,card){if(!Number.isInteger(index)||index<0||index>=cards.length)throw Error('Carta inexistente');return cards.map((c,i)=>i===index?card:c);}
