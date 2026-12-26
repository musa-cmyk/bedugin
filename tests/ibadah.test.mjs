import assert from 'node:assert/strict';
import { test } from 'node:test';
import acuan from './acuan.mjs';
import kota from '../data/kota.json' with { type: 'json' };
import { arahKiblat, hitungFidyah, hitungZakat, imsakiyah, juzHalaman, pengingatHarian, rencanaKhatam } from '../src/lib/ibadah.mjs';
import { keIcsBanyak } from '../src/lib/kalender.mjs';
const b = kota.find((k) => k.id === 'boyolali'), P = acuan.pemerintah, eq = assert.deepEqual;

test('rencana khatam menyesuaikan halaman yang tersisa', () => {
  eq(rencanaKhatam({ target: 1, dibaca: 0, sisaHari: 30 }), { total: 604, sisa: 604, perHari: 21, perSalat: 5, selesai: false });
  eq(rencanaKhatam({ target: 1, dibaca: 590, sisaHari: 1 }).perHari, 14); eq(rencanaKhatam({ target: 2, dibaca: 604, sisaHari: 10 }).perHari, 61);
  eq(rencanaKhatam({ target: 1, dibaca: 700, sisaHari: 5 }).selesai, true); eq(rencanaKhatam({ target: 1, dibaca: 0, sisaHari: 0 }).perHari, 604);
});
test('juz menurut halaman mushaf 604', () => eq([1, 21, 22, 41, 42, 582, 604].map(juzHalaman), [1, 1, 2, 2, 3, 30, 30]));
test('zakat dan fidyah', () => { eq(hitungZakat(4, 15000), { kg: 10, liter: 14, uang: 150000 }); eq(hitungZakat(0, 15000).kg, 0); eq(hitungFidyah(3, 65000), 195000); });
test('arah kiblat', () => { assert.ok(Math.abs(arahKiblat(kota.find((k) => k.id === 'jakarta')) - 295.1) < 0.5); assert.ok(arahKiblat(b) > 290 && arahKiblat(b) < 298); });
test('imsakiyah memuat semua hari', () => { const j = imsakiyah(P, b); assert.equal(j.length, 30); assert.equal(j[0].tanggal, '2027-02-08'); assert.equal(j[29].hari, 30); assert.equal(imsakiyah(acuan.muhammadiyah, b).length, 29); });
test('pengingat sahur dan buka satu Ramadan dalam satu berkas', () => {
  const a = pengingatHarian(P, b, { sahur: 45, buka: 10 }); assert.equal(a.length, 60); assert.equal(new Set(a.map((x) => x.id)).size, 60);
  const j = imsakiyah(P, b)[0]; assert.equal(+a[0].mulai, +j.waktu.imsak - 45 * 60000); assert.equal(+a[1].mulai, +j.waktu.magrib);
  const t = keIcsBanyak(a, new Date(0)); assert.equal(t.match(/BEGIN:VEVENT/g).length, 60); assert.equal(t.match(/BEGIN:VCALENDAR/g).length, 1); assert.ok(t.includes('TRIGGER:-PT10M'));
  assert.equal(pengingatHarian(P, b, { sahur: 0, buka: 10 }).length, 30);
});
