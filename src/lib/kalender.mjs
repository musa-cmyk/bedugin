/** Acara: { id, judul, mulai: Date, durasi: menit, tempat?, link?, ingat: menit }. Dipakai agenda dan nanti kartu Nonton. */
const cap = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
const akhir = (a) => new Date(+a.mulai + a.durasi * 60000);
const lolos = (t) => t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const byte = (t) => new TextEncoder().encode(t).length;
function lipat(baris) {
  const hasil = [''];
  let isi = 0;
  for (const huruf of baris) {
    const n = byte(huruf);
    if (isi + n > 75) { hasil.push(' '); isi = 1; }
    hasil[hasil.length - 1] += huruf; isi += n;
  }
  return hasil.join('\r\n');
}
const acaraIcs = (a, dibuat) => [
  'BEGIN:VEVENT', `UID:${a.id}@bedugin`, `DTSTAMP:${cap(dibuat)}`, `DTSTART:${cap(a.mulai)}`, `DTEND:${cap(akhir(a))}`, `SUMMARY:${lolos(a.judul)}`,
  a.tempat && `LOCATION:${lolos(a.tempat)}`, a.link && `URL:${a.link}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${lolos(a.judul)}`, `TRIGGER:-PT${a.ingat}M`, 'END:VALARM', 'END:VEVENT',
].filter(Boolean);
export const keIcsBanyak = (acara, dibuat) => `${['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ruang Digital//Bedugin//ID', ...acara.flatMap((a) => acaraIcs(a, dibuat)), 'END:VCALENDAR'].map(lipat).join('\r\n')}\r\n`;
export const keIcs = (a, dibuat) => keIcsBanyak([a], dibuat);
export function keGoogle(a) {
  const u = new URL('https://calendar.google.com/calendar/render');
  for (const [k, v] of Object.entries({ action: 'TEMPLATE', text: a.judul, dates: `${cap(a.mulai)}/${cap(akhir(a))}`, location: a.tempat, details: a.link })) if (v) u.searchParams.set(k, v);
  return u.href;
}
