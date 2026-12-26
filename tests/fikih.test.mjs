import assert from 'node:assert/strict';
import { test } from 'node:test';
import fikih from '../data/fikih.json' with { type: 'json' };
test('setiap butir fikih punya dalil, dan sumber di luar Bukhari-Muslim menyebut derajatnya', () => {
  assert.equal(new Set(fikih.map((f) => f.id)).size, fikih.length);
  for (const f of fikih) { assert.ok(['umum', 'wanita'].includes(f.bagian) && f.judul && f.butir.length, f.id); for (const [teks, dalil] of f.butir) { assert.ok(teks && dalil, f.id); if (/HR (Abu Dawud|Tirmidzi|An-Nasa'i)/.test(dalil)) assert.match(dalil, /sahih|hasan|daif/, `${f.id}: ${dalil}`); } }
});
