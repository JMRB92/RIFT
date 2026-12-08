import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {catalog,universes} from '../engine.mjs';
import {cardArt} from '../art.mjs';
import {illustratedCards} from '../assets/cards/manifest.mjs';
test('300 official cards have distinct valid artwork',()=>{
 const cards=universes.flatMap(u=>Object.values(catalog(u)).flat());
 assert.equal(cards.length,300);
 assert.ok([0,300].includes(Object.keys(illustratedCards).length),'Incomplete illustration manifest');
 const art=cards.map(cardArt);
 assert.equal(new Set(art).size,300);
 for(const uri of art){if(uri.startsWith('data:image/svg+xml,')){const svg=decodeURIComponent(uri.split(',')[1]);assert.ok(svg.startsWith('<svg'));assert.ok(svg.endsWith('</svg>'));assert.equal(Object.keys(illustratedCards).length,0)}else{const b=readFileSync(new URL(uri));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP')}}
});
