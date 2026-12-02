import {universes,catalog} from './engine.mjs';
export const campaigns=universes.map(u=>({id:u,stages:[{players:1,bosses:0},{players:2,bosses:3},{players:3,bosses:6}]}));
export function campaignProgress(id,history){const c=campaigns.find(x=>x.id===id);if(!c)throw Error('Campaña inválida');let stage=0;for(const h of history){const t=c.stages[stage];if(t&&h.u===id&&h.status==='won'&&h.players===t.players&&h.bosses===t.bosses)stage++;}return {stage,complete:stage===c.stages.length,next:c.stages[stage]??null};}
export function dailyChallenge(date){if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw Error('Fecha inválida');const seed=Number(date.replaceAll('-',''));return {id:date,u:universes[seed%3],players:1+seed%5,bosses:seed%4,level:seed%3};}
export function challengeComplete(c,h){return h.status==='won'&&h.u===c.u&&h.players===c.players&&h.bosses===c.bosses&&h.level===c.level&&h.date?.slice(0,10)===c.id;}
export function exportSave(x){return JSON.stringify(x,null,2)}
export function catalogSearch(u,q=''){return Object.values(catalog(u)).flat().filter(c=>`${c.name} ${c.story} ${c.factionName}`.toLocaleLowerCase('es').includes(q.toLocaleLowerCase('es')));}
