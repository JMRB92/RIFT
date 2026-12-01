import {catalog,universes} from './engine.mjs';
export function validateCustom(c){if(!c||typeof c.name!=='string'||!c.name.trim()||c.name.length>100||!universes.includes(c.u)||!Number.isInteger(c.power)||c.power<1||c.power>9||!Number.isInteger(c.faction)||c.faction<0||c.faction>5)throw Error('Carta inválida');return {name:c.name.trim(),u:c.u,power:c.power,faction:c.faction,story:String(c.story??'').slice(0,1000)};}
export function expansion(raw){const x=JSON.parse(raw);if(!Array.isArray(x)||x.length>300)throw Error('Expansión inválida');return x.map(validateCustom);}
export function collectionCards(ids){return universes.flatMap(u=>Object.values(catalog(u)).flat().filter(c=>ids.includes(c.id)));}
export function nextCampaign(c){return c.next?{players:c.next.players,bosses:c.next.bosses}:null;}
