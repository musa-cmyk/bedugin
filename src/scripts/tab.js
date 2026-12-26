/** Menampilkan satu bagian sesuai #alamat. Mengirim peristiwa "bagian" dengan id yang sedang terbuka. */
export function pasangTab() {
  const bagian = [...document.querySelectorAll('[data-tab]')];
  const buka = () => {
    const id = bagian.some((b) => b.dataset.tab === location.hash.slice(1)) ? location.hash.slice(1) : bagian[0].dataset.tab;
    for (const b of bagian) b.hidden = b.dataset.tab !== id;
    for (const a of document.querySelectorAll('.tab a')) if (a.hash === `#${id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    dispatchEvent(new CustomEvent('bagian', { detail: id }));
  };
  addEventListener('hashchange', buka);
  buka();
}
