/** Taburan kertas warna-warni sebentar. Tidak tampil bila perangkat diatur mengurangi gerakan. */
export function meriah() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const w = document.createElement('div'), warna = ['#FFC53D', '#F26B4E', '#8CC63F', '#FFFFFF', '#B79BFF'];
  w.className = 'taburan'; w.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 48; i += 1) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${warna[i % 5]};animation-delay:${Math.random() * 0.9}s;animation-duration:${2.4 + Math.random() * 1.6}s;--geser:${Math.random() * 160 - 80}px`; w.append(s); }
  document.body.append(w); setTimeout(() => w.remove(), 5200);
}
