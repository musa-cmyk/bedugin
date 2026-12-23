import assert from 'node:assert/strict';
import { test } from 'node:test';
import acuan from '../data/tanggal.json' with { type: 'json' };
import { hariRamadan, saatDi, tanggalDi, tanggalRamadan, teksTanggal } from '../src/lib/tanggal.mjs';
const { pemerintah: P, muhammadiyah: M } = acuan, eq = assert.deepEqual;

test('fase dan hitungan hari', () => {
  eq(hariRamadan(P, '2026-12-23'), { fase: 'sebelum', hari: 0, sisa: 47, total: 30 });
  eq(hariRamadan(P, '2027-02-08').hari, 1);
  eq(hariRamadan(P, '2027-03-09'), { fase: 'ramadan', hari: 30, sisa: 1, total: 30 });
  eq(hariRamadan(M, '2027-03-09').fase, 'lebaran'); eq(hariRamadan(M, '2027-03-08').total, 29);
  eq(hariRamadan(P, '2027-03-16').fase, 'lebaran'); eq(hariRamadan(P, '2027-03-17').fase, 'selesai');
});
test('tanggal mengikuti zona kota, bukan zona HP', () => {
  eq(tanggalDi('Asia/Jayapura', new Date('2027-02-07T15:30:00Z')), '2027-02-08');
  eq(tanggalDi('Asia/Jakarta', new Date('2027-02-07T15:30:00Z')), '2027-02-07');
  eq(saatDi('Asia/Makassar', '2027-02-14', '17:30').toISOString(), '2027-02-14T09:30:00.000Z');
});
test('daftar tanggal Ramadan', () => { const t = tanggalRamadan(P); eq([t.length, t[0], t[29]], [30, '2027-02-08', '2027-03-09']); });
test('teks tanggal tidak bergeser', () => eq(teksTanggal('2027-02-08'), 'Senin, 8 Februari 2027'));
