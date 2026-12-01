import test from 'node:test';import assert from 'node:assert/strict';import {validateCustom,expansion,collectionCards} from './local33.mjs';
const c={name:' Prueba ',u:'elemental',power:5,faction:2,story:'Historia'};
test('editor normaliza y conserva datos',()=>assert.equal(validateCustom(c).name,'Prueba'));
test('editor rechaza potencia inválida',()=>assert.throws(()=>validateCustom({...c,power:10})));
test('expansión recuperable',()=>assert.deepEqual(expansion(JSON.stringify([c])),[validateCustom(c)]));
test('expansión rechaza datos inválidos',()=>assert.throws(()=>expansion('{}')));
test('colección muestra cartas oficiales',()=>assert.equal(collectionCards(['elemental-a0','beasts-a0','fake']).length,2));
