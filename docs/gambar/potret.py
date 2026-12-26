#!/usr/bin/env python3
"""Memotret Bedugin yang berjalan untuk README.  Pakai: npm run build, lalu python3 docs/gambar/potret.py <folder-hasil>
Jam browser disetel ke Ramadan 2027. Semua nama dan catatan adalah data contoh."""
import datetime, json, os, pathlib, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright
akar = pathlib.Path(__file__).resolve().parents[2]; hasil = pathlib.Path(sys.argv[1]).resolve(); hasil.mkdir(parents=True, exist_ok=True)
PORT = 4466; U = f"http://localhost:{PORT}/bedugin/"
hari = lambda n: str(datetime.date(2027, 2, 7) + datetime.timedelta(n))
lima = ["subuh", "zuhur", "asar", "magrib", "isya"]
aku = {hari(n): {"puasa": "penuh", "salat": lima, "tarawih": n not in (4,), "tilawah": 10 + n % 3 * 5, "sedekah": n % 3 == 0} for n in range(1, 10)}
aku[hari(10)] = {"puasa": "penuh", "salat": lima[:3], "tarawih": True, "tilawah": 8, "target": ["t1"]}
malam = ({hari(n): {"tarawih": True, "malam": ["doa", "istigfar"]} for n in (21, 22, 23)})
adik = {hari(n): {"puasa": "setengah" if n in (1, 2, 6) else "penuh", "salat": lima} for n in range(1, 10)}
adik[hari(10)] = {"puasa": "penuh", "salat": lima[:3], "kebaikan": "Membantu menyiapkan takjil"}
kakak = {hari(n): {"puasa": "haid"} if 4 <= n <= 9 else {"puasa": "penuh", "salat": lima, "tarawih": True, "tilawah": 10} for n in range(1, 11)}
agenda = [("a1", "Bukber keluarga", hari(13), "17:30", "Rumah"), ("a2", "Berbagi takjil", hari(15), "16:30", "Halaman masjid")]
planner = lambda aktif: {"versi": 1, "aktif": aktif, "urut": 3, "orang": [{"id": "p1", "nama": "Aku", "jenis": "dewasa", "target": [{"id": "t1", "teks": "Baca buku 15 menit"}]}, {"id": "p2", "nama": "Kakak", "jenis": "dewasa", "perempuan": True, "target": []}, {"id": "p3", "nama": "Adik", "jenis": "anak", "target": []}],
  "catatan": {"p1": aku, "p2": kakak, "p3": adik}, "agenda": [{"id": i, "judul": j, "tanggal": t, "jam": w, "zona": "Asia/Jakarta", "tempat": x, "ingat": 30} for i, j, t, w, x in agenda]}
info = [a["id"] for a in json.loads((akar / "meta/info.json").read_text())["announcements"]]

server = subprocess.Popen(["npx", "astro", "preview", "--port", str(PORT)], cwd=akar, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
try:
    for _ in range(40):
        try: urllib.request.urlopen(U); break
        except OSError: time.sleep(.5)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME"))
        def potret(nama, jam, halaman="", lebar=390, tinggi=844, gelap=False, aktif="p1", aksi=None, ke=10):
            c = b.new_context(viewport={"width": lebar, "height": tinggi}, device_scale_factor=2, color_scheme="dark" if gelap else "light", timezone_id="Asia/Jakarta", service_workers="block")
            isi = {"planner": planner(aktif) if ke == 10 else {**planner(aktif), "catatan": {"p1": {**aku, **malam}, "p2": kakak, "p3": adik}}, "pengaturan": {"kota": "boyolali", "acuan": "pemerintah"}, "dibaca": info}
            c.add_init_script("for(const [k,v] of Object.entries(%s))localStorage.setItem('bedugin:'+k,JSON.stringify(v))" % json.dumps(isi))
            g = c.new_page(); g.clock.install(time=f"{hari(ke)}T{jam}:00+07:00"); g.goto(U + halaman); g.evaluate("document.fonts.ready"); g.wait_for_timeout(400)
            if aksi: aksi(g); g.wait_for_timeout(300)
            g.screenshot(path=hasil / f"{nama}.png"); c.close()
        potret("kota", "17:20", "pengaturan/")
        potret("beranda", "17:20")
        potret("anak", "17:20", "planner/", aktif="p3")
        potret("ingat", "17:20", "planner/", aksi=lambda g: g.click("#daftar-agenda .tombol >> nth=0"))
        for nama, jam in (("sahur", "03:25"), ("siang", "10:15"), ("sore", "17:20"), ("malam", "19:40")): potret(f"langit-{nama}", jam, gelap=nama in ("sahur", "malam"))
        potret("imsakiyah", "17:20", "ibadah/#jadwal", aksi=lambda g: g.evaluate("scrollTo({top: 250, behavior: 'instant'})"))
        potret("doa", "17:20", "ibadah/#doa", aksi=lambda g: g.evaluate("document.getElementById('doa-berbuka').scrollIntoView({behavior: 'instant'})"))
        potret("khatam", "17:20", "ibadah/#khatam")
        potret("quran", "17:20", "quran/#lanjut", aksi=lambda g: g.evaluate("document.getElementById('halaman').scrollIntoView({behavior: 'instant'})"))
        potret("haid", "17:20", "planner/", aktif="p2")
        potret("fikih", "17:20", "fikih/#haid")
        potret("laptop-quran", "17:20", "quran/#lanjut", lebar=1280, tinggi=860)
        potret("kiblat", "17:20", "ibadah/#kiblat")
        def kuis(g): g.click("#siap-kuis .utama"); g.click(".jawaban >> nth=1")
        def kartu(g):
            g.click("[data-game=kartu]"); k = g.locator(".kartu"); posisi = {}
            for i in range(12): k.nth(i).click(); posisi.setdefault(k.nth(i).get_attribute("aria-label").split(", ")[1], []).append(i)
            g.clock.run_for(1500)
            for a in list(posisi.values())[:4]:
                for i in a:
                    if "terbuka" not in k.nth(i).get_attribute("class"): k.nth(i).click()
            g.evaluate("scrollTo(0,0)")
        def takjil(g):
            g.click("[data-game=takjil]"); g.click(".tutup-kanvas .utama")
            for _ in range(45): g.clock.run_for(100)
        potret("kuis-siap", "20:30", "hiburan/#kuis", aksi=lambda g: g.wait_for_timeout(10)); potret("kuis", "20:30", "hiburan/#kuis", aksi=kuis)
        potret("kartu", "20:30", "hiburan/#main", aksi=kartu); potret("takjil", "20:30", "hiburan/#main", aksi=takjil)
        def tebak(g): g.click("[data-game=kata]"); g.click(".siap-main .besar-tombol"); g.click(".panggung .utama"); g.clock.run_for(3400); g.evaluate("document.querySelector('.kata-besar').textContent='Es buah'"); g.clock.run_for(18000)
        def cermat(g): g.click("[data-game=cermat]"); g.click(".siap-main .besar-tombol"); g.click(".tim-0"); g.clock.run_for(3000)
        def bingo(g):
            g.click("[data-game=bingo]")
            for i in (0, 1, 2, 3, 6, 9, 11): g.click(f".kotak-bingo >> nth={i}"); g.click(".panel-bingo .utama")
            g.clock.run_for(20000); g.evaluate("scrollTo(0, 260)")
        potret("game", "20:30", "hiburan/#main", aksi=lambda g: g.wait_for_timeout(10)); potret("tebak", "20:30", "hiburan/#main", aksi=tebak); potret("cermat", "20:30", "hiburan/#main", aksi=cermat); potret("bingo", "20:30", "hiburan/#main", aksi=bingo)
        ke_bagian = lambda n: lambda g: (g.wait_for_timeout(2500), g.evaluate(f"document.querySelector('[data-bagian={n}]').scrollIntoView({{behavior: 'instant'}})"))
        potret("puncak", "20:10", ke=20); potret("amalan", "20:10", ke=22, aksi=ke_bagian("puncak")); potret("raya", "08:00", ke=31, aksi=lambda g: g.wait_for_timeout(1200)); potret("takbir", "19:30", ke=30, gelap=True, aksi=ke_bagian("raya"))
        potret("laptop-planner", "17:20", "planner/", lebar=1280, tinggi=860)
        potret("laptop-gelap", "19:40", lebar=1280, tinggi=860, gelap=True)
        b.close()
finally:
    subprocess.run(["npx", "astro", "preview", "stop"], cwd=akar, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try: os.killpg(server.pid, 15)
    except ProcessLookupError: pass
