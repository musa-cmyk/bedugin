/** Nama surah dalam ejaan yang lazim di Indonesia. */
export const SURAH = 'Al-Fatihah|Al-Baqarah|Ali Imran|An-Nisa|Al-Ma\'idah|Al-An\'am|Al-A\'raf|Al-Anfal|At-Taubah|Yunus|Hud|Yusuf|Ar-Ra\'d|Ibrahim|Al-Hijr|An-Nahl|Al-Isra|Al-Kahfi|Maryam|Taha|Al-Anbiya|Al-Hajj|Al-Mu\'minun|An-Nur|Al-Furqan|Asy-Syu\'ara|An-Naml|Al-Qasas|Al-Ankabut|Ar-Rum|Luqman|As-Sajdah|Al-Ahzab|Saba|Fatir|Yasin|As-Saffat|Sad|Az-Zumar|Gafir|Fussilat|Asy-Syura|Az-Zukhruf|Ad-Dukhan|Al-Jasiyah|Al-Ahqaf|Muhammad|Al-Fath|Al-Hujurat|Qaf|Az-Zariyat|At-Tur|An-Najm|Al-Qamar|Ar-Rahman|Al-Waqi\'ah|Al-Hadid|Al-Mujadalah|Al-Hasyr|Al-Mumtahanah|As-Saff|Al-Jumu\'ah|Al-Munafiqun|At-Tagabun|At-Talaq|At-Tahrim|Al-Mulk|Al-Qalam|Al-Haqqah|Al-Ma\'arij|Nuh|Al-Jinn|Al-Muzzammil|Al-Muddassir|Al-Qiyamah|Al-Insan|Al-Mursalat|An-Naba|An-Nazi\'at|Abasa|At-Takwir|Al-Infitar|Al-Mutaffifin|Al-Insyiqaq|Al-Buruj|At-Tariq|Al-A\'la|Al-Gasyiyah|Al-Fajr|Al-Balad|Asy-Syams|Al-Lail|Ad-Duha|Asy-Syarh|At-Tin|Al-Alaq|Al-Qadr|Al-Bayyinah|Az-Zalzalah|Al-Adiyat|Al-Qari\'ah|At-Takasur|Al-Asr|Al-Humazah|Al-Fil|Quraisy|Al-Ma\'un|Al-Kausar|Al-Kafirun|An-Nasr|Al-Lahab|Al-Ikhlas|Al-Falaq|An-Nas'.split('|');
export const SUMBER = 'Tanzil Quran Text (Uthmani, Version 1.1), Copyright (C) 2007-2026 Tanzil Project, CC BY 3.0, https://tanzil.net';
/**
 * Menyusun teks Tanzil menjadi 604 halaman. Teks ayat disalin apa adanya, tidak diubah satu huruf pun.
 * awal = daftar [surah, ayat] pertama tiap halaman; awalJuz = [surah, ayat] pertama tiap juz.
 */
export function susunMushaf(xml, awal, awalJuz) {
  const surah = [], halaman = [], juz = [], kunci = (a) => a.join(':'), halKe = new Map(awal.map((a, i) => [kunci(a), i])), juzKe = new Map(awalJuz.map((a, i) => [kunci(a), i]));
  for (const [, no, nama, isi] of xml.matchAll(/<sura index="(\d+)" name="([^"]+)">([\s\S]*?)<\/sura>/g)) {
    const s = Number(no); let ayat = 0, basmalah = '';
    for (const [baris] of isi.matchAll(/<aya [^>]*\/>/g)) {
      const a = Number(/index="(\d+)"/.exec(baris)[1]), teks = / text="([^"]*)"/.exec(baris)[1];
      if (a === 1) basmalah = / bismillah="([^"]*)"/.exec(baris)?.[1] ?? '';
      if (halKe.has(`${s}:${a}`)) halaman[halKe.get(`${s}:${a}`)] = [];
      if (juzKe.has(`${s}:${a}`)) juz[juzKe.get(`${s}:${a}`)] = halaman.length;
      halaman.at(-1).push([s, a, teks]); ayat = a;
      if (a === 1) surah.push([SURAH[s - 1], nama, 0, halaman.length, basmalah]);
    }
    surah[s - 1][2] = ayat;
  }
  return { sumber: SUMBER, surah, juz, halaman };
}
export const angkaArab = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
export const juzDi = (juz, hal) => juz.findLastIndex((h) => h <= hal) + 1;
