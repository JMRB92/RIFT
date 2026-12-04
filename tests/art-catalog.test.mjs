import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,universes} from '../engine.mjs';
import {cardArt} from '../art.mjs';
test('300 official cards have distinct SVG portraits',()=>{
 const cards=universes.flatMap(u=>Object.values(catalog(u)).flat());
 assert.equal(cards.length,300);
 const art=cards.map(cardArt);
 assert.equal(new Set(art).size,300);
 for(const uri of art){assert.ok(uri.startsWith('data:image/svg+xml,'));const svg=decodeURIComponent(uri.split(',')[1]);assert.ok(svg.startsWith('<svg'));assert.ok(svg.endsWith('</svg>'))}
});
