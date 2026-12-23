import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keGoogle, keIcs } from '../src/lib/kalender.mjs';
import { saatDi } from '../src/lib/tanggal.mjs';
const acara = { id: 'a1', judul: 'Bukber; kelas 4A, seru\n🎉', mulai: saatDi('Asia/Jakarta', '2027-02-14', '17:30'), durasi: 60, tempat: 'Rumah \\ aula', ingat: 15 };
const dibuat = new Date('2027-01-01T00:00:00Z');

test('ics sah dan memakai waktu UTC', () => {
  const t = keIcs(acara, dibuat);
  assert.ok(t.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n') && t.endsWith('END:VCALENDAR\r\n')); assert.doesNotMatch(t, /[^\r]\n/);
  for (const b of ['DTSTART:20270214T103000Z', 'DTEND:20270214T113000Z', 'TRIGGER:-PT15M', 'UID:a1@bedugin', 'SUMMARY:Bukber\\; kelas 4A\\, seru\\n🎉', 'LOCATION:Rumah \\\\ aula']) assert.ok(t.includes(`${b}\r\n`), b);
  assert.equal(t, keIcs(acara, dibuat));
});
test('baris panjang dilipat tanpa memotong emoji', () => {
  const judul = '🎉buka puasa bersama '.repeat(12).trim(), t = keIcs({ ...acara, judul }, dibuat);
  for (const b of t.split('\r\n')) assert.ok(Buffer.byteLength(b) <= 75, b);
  assert.doesNotMatch(t, /\uFFFD/); assert.ok(t.replaceAll('\r\n ', '').includes(`SUMMARY:${judul}`));
});
test('link Google Calendar', () => {
  const u = new URL(keGoogle(acara)); assert.equal(u.origin, 'https://calendar.google.com');
  assert.equal(u.searchParams.get('dates'), '20270214T103000Z/20270214T113000Z'); assert.equal(u.searchParams.get('text'), acara.judul); assert.equal(u.searchParams.get('location'), acara.tempat);
});
