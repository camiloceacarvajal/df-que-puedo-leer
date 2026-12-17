// Ventana «Sigue leyendo con DF»: si trae su propia X, la pulsa, igual que harías tú. Sin X no hace nada.
(async () => {
  if (!/^https:\/\/(www\.)?df\.cl$/.test(location.ancestorOrigins?.[0] || "")) return;
  const { cerrarInvitacion } = await chrome.storage.local.get({ cerrarInvitacion: true });
  if (!cerrarInvitacion) return;
  const fin = Date.now() + 20000;
  (function mirar() {
    const x = document.querySelector('button.pn-boilerplate__close[external-event="meter-close-modal"]');
    if (x?.offsetWidth && /sigue leyendo con df/i.test(document.body.innerText)) { x.click(); return; }
    if (Date.now() < fin) setTimeout(mirar, 200);
  })();
})();
