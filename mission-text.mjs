import {factionLabel} from './design24.mjs?v=1.4-faction-names';
export {factionLabel};
export function cardFaction(card,world){
 return factionLabel(card.faction,card,world)??card.factionName;
}
export function missionText(m,card,world){return [m.min!==undefined&&`Potencia total ≥ ${m.min}`,m.exact!==undefined&&`Potencia total = ${m.exact}`,m.maxEach!==undefined&&`Cada aliado ≤ ${m.maxEach}`,m.parity!==undefined&&`Todos de potencia ${m.parity?'impar':'par'}`,m.faction!==undefined&&`${m.count??1} ${(m.count??1)===1?'aliado':'aliados'} de ${factionLabel(m.faction,card,world)??'la facción requerida'}`,m.adjacent&&'Dos aliados contiguos de igual potencia'].filter(Boolean).join(' · ')}
