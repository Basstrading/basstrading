// node profil.test.mjs
import assert from 'node:assert/strict'; import { profil } from './profil.js';
const p = profil([[1, 3], [2, 4], [2, 3], [2, 2]]);
assert.equal(p.poc, 2); assert.equal(p.tpos.length, 9); assert.deepEqual(p.tpos.filter((t) => t.prix === 2).map((t) => t.colonne), [0, 1, 2, 3]);
assert.ok(p.val <= p.poc && p.poc <= p.vah && p.val >= 1 && p.vah <= 4);
const dedans = p.tpos.filter((t) => t.prix >= p.val && t.prix <= p.vah).length; assert.ok(dedans / 9 >= 0.7);
console.log('profil OK');
