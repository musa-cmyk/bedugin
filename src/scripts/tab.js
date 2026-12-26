/** Menampilkan satu bagian sesuai #alamat. Mengirim peristiwa "bagian" dengan id yang sedang terbuka. */
export function pasangTab() {
  const bagian = [...document.querySelectorAll('[data-tab]')];
  const buka = () => {
    const tuju = location.hash.slice(1), sasaran = tuju ? document.getElementById(tuju) : null, induk = bagian.find((b) => b.dataset.tab === tuju) ?? sasaran?.closest('[data-tab]'), id = (induk ?? bagian[0]).dataset.tab;
    for (const b of bagian) b.hidden = b.dataset.tab !== id;
    for (const a of document.querySelectorAll('.tab a')) if (a.hash === `#${id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    if (sasaran?.closest('[data-tab]')) { if (sasaran.matches('details')) sasaran.open = true; sasaran.scrollIntoView({ block: 'start' }); }
    dispatchEvent(new CustomEvent('bagian', { detail: id }));
  };
  addEventListener('hashchange', buka);
  buka();
}
