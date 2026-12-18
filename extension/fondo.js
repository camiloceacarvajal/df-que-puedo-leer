// Único contacto con el exterior: pide titulares a Google Noticias y a Bing Noticias, sin cookies ni cuenta.
const FUENTES = {
  google: (p, dias) => "https://news.google.com/rss/search?" + new URLSearchParams({ q: `${p} when:${dias}d`, hl: "es-419", gl: "CL", ceid: "CL:es-419" }),
  bing: p => "https://www.bing.com/news/search?" + new URLSearchParams({ q: p, format: "rss", cc: "CL", setlang: "es" })
};
chrome.runtime.onMessage.addListener((m, quien, responder) => {
  if (m?.tipo !== "buscar" || quien.id !== chrome.runtime.id || !Object.hasOwn(FUENTES, m.fuente)) return;
  const dias = Math.min(30, Math.max(1, Math.trunc(+m.dias) || 14));
  const pedir = fuente => fetch(FUENTES[fuente](String(m.palabras).slice(0, 200), dias), { credentials: "omit", signal: AbortSignal.timeout(12000) })
    .then(async r => { const xml = r.ok ? await r.text() : ""; return xml.includes("<rss") ? { xml, fuente } : { error: "el buscador pidió esperar" }; })
    .catch(() => ({ error: "sin conexión" }));
  const espera = ms => new Promise(listo => setTimeout(listo, ms));
  (async () => {
    // Google corta si se le pide mucho seguido (unas 40 búsquedas): entonces, por 15 minutos, se busca solo en Bing
    const { pausaGoogle = 0 } = await chrome.storage.session.get("pausaGoogle").catch(() => ({}));
    if (m.fuente === "google" && Date.now() < pausaGoogle) return pedir("bing");
    const r = await pedir(m.fuente);
    if (r.xml) return r;
    if (m.fuente === "google") { if (r.error !== "sin conexión") chrome.storage.session.set({ pausaGoogle: Date.now() + 15 * 6e4 }).catch(() => { }); return pedir("bing"); }
    await espera(2500); return pedir(m.fuente); // Bing falló una vez: otra prueba
  })().then(responder);
  return true;
});
