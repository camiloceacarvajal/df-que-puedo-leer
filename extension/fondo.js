// Único contacto con el exterior: pide titulares a Google Noticias y a Bing Noticias, sin cookies ni cuenta.
const FUENTES = {
  google: (p, dias) => "https://news.google.com/rss/search?" + new URLSearchParams({ q: `${p} when:${dias}d`, hl: "es-419", gl: "CL", ceid: "CL:es-419" }),
  bing: p => "https://www.bing.com/news/search?" + new URLSearchParams({ q: p, format: "rss", cc: "CL", setlang: "es" })
};
chrome.runtime.onMessage.addListener((m, quien, responder) => {
  if (m?.tipo !== "buscar" || quien.id !== chrome.runtime.id || !Object.hasOwn(FUENTES, m.fuente)) return;
  const dias = Math.min(30, Math.max(1, Math.trunc(+m.dias) || 14));
  fetch(FUENTES[m.fuente](String(m.palabras).slice(0, 200), dias), { credentials: "omit", signal: AbortSignal.timeout(12000) })
    .then(async r => {
      const xml = r.ok ? await r.text() : "";
      responder(xml.includes("<rss") ? { xml } : { error: "el buscador pidió esperar" });
    })
    .catch(() => responder({ error: "sin conexión" }));
  return true;
});
