#!/usr/bin/env python3
"""Merangkai gambar README dari hasil potret.py.  Pakai: python3 docs/gambar/susun.py <folder-hasil-potret>"""
import io, os, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright
sini = pathlib.Path(__file__).resolve().parent; akar = sini.parents[1]; asal = pathlib.Path(sys.argv[1]).resolve()
hal = asal / "_susun.html"
hal.write_text((sini / "susun.html").read_text().replace("IN/", asal.as_uri() + "/").replace("FONT/", (akar / "node_modules/@fontsource-variable").as_uri() + "/").replace("IKON", (akar / "public/ikon/ikon.svg").as_uri()))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME")); g = b.new_page(viewport={"width": 1700, "height": 1000}); g.goto(hal.as_uri()); g.evaluate("document.fonts.ready"); g.wait_for_timeout(600)
    kosong = g.evaluate("[...document.images].filter(i => !i.naturalWidth).map(i => i.src.split('/').pop())")
    if kosong: raise SystemExit(f"Potret belum lengkap: {', '.join(kosong)}")
    for n in ("banner", "tombol-buka", "langkah", "langkah-hp", "langit", "langit-hp", "ibadah", "ibadah-hp", "alat", "alat-hp", "hiburan", "hiburan-hp", "bersama", "bersama-hp", "suasana", "suasana-hp", "laptop-planner", "laptop-quran", "laptop-gelap"):
        im = Image.open(io.BytesIO(g.locator(f"#{n}").screenshot(omit_background=True))); berkas = sini / f"{n}.webp"
        for mutu in (90, 84, 78, 70):
            im.save(berkas, quality=mutu, method=6)
            if berkas.stat().st_size < 200_000: break
        else: raise SystemExit(f"{berkas.name} masih di atas 200 KB")
        print(berkas.name, im.size, f"{berkas.stat().st_size // 1000} KB, mutu {mutu}")
    b.close()
hal.unlink()
