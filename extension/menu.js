const de = id => document.getElementById(id);
chrome.storage.local.get({ soloLibres: false, buscarSolo: true, cerrarInvitacion: true, ocultarAsistente: false }).then(o => {
  for (const k in o) { de(k).checked = o[k]; de(k).addEventListener("change", () => chrome.storage.local.set({ [k]: de(k).checked })); }
});
de("buscar").addEventListener("click", async () => {
  const [t] = await chrome.tabs.query({ active: true, currentWindow: true });
  const r = await chrome.tabs.sendMessage(t.id, { tipo: "buscar-esta" }).catch(() => null);
  if (r?.ok) window.close(); else de("aviso").textContent = "Abre primero una nota de df.cl.";
});
