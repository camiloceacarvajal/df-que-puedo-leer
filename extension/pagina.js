(() => {
  const TOPE_CONSULTAS = 30, A_LA_VEZ = 2, VIGENCIA = 7 * 864e5;
  const pagina = document.documentElement;

  // ---------- ¿La nota es libre o cerrada? ----------
  const rutaDe = t => {
    const a = t.closest("a[href]") || t.querySelector("a[href]");
    if (!a) return null;
    const u = new URL(a.href, location.href);
    const tramos = u.pathname.split("/").filter(Boolean);
    const esNota = /(^|\.)df\.cl$/.test(u.hostname) && (tramos.length >= 3 || (tramos.at(-1) || "").split("-").length >= 4) && !tramos.includes("p") && tramos[0] !== "noticias";
    return esNota ? u.pathname : null;
  };

  let memoria = {}, guardado;
  const recordar = (ruta, acceso) => {
    memoria[ruta] = { a: acceso, t: Date.now() };
    clearTimeout(guardado);
    guardado = setTimeout(() => {
      const vivas = Object.entries(memoria).filter(([, v]) => Date.now() - v.t < VIGENCIA).sort((x, y) => y[1].t - x[1].t).slice(0, 600);
      chrome.storage.local.set({ memoria: Object.fromEntries(vivas) });
    }, 800);
  };

  // Lee solo el encabezado de la nota, hasta el dato de acceso, y corta la descarga ahí.
  async function consultar(ruta) {
    const corte = new AbortController();
    const r = await fetch(location.origin + ruta, { signal: corte.signal, credentials: "omit" });
    const lector = r.body.getReader(), letras = new TextDecoder();
    let texto = "";
    try {
      while (texto.length < 300000) {
        const { done, value } = await lector.read();
        if (done) break;
        texto += letras.decode(value, { stream: true });
        const m = texto.match(/dfc-acceso"\s+content="([a-z]*)"/);
        if (m) return m[1];
        if (texto.includes("</head>")) break;
      }
      return "";
    } finally { corte.abort(); }
  }

  const titulos = new Map(); // ruta -> titulares en la página
  const cola = []; let activas = 0, hechas = 0;
  function avanzar() {
    while (activas < A_LA_VEZ && cola.length && hechas < TOPE_CONSULTAS) {
      const ruta = cola.shift(); activas++; hechas++;
      consultar(ruta).then(a => { recordar(ruta, a); pintar(ruta, a); }).catch(() => { }).finally(() => { activas--; avanzar(); });
    }
  }
  const alVer = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) {
      alVer.unobserve(e.target);
      const ruta = rutaDe(e.target);
      if (ruta && !memoria[ruta] && !cola.includes(ruta)) { cola.push(ruta); avanzar(); }
    }
  }, { rootMargin: "200px" });

  function pintar(ruta, acceso) {
    if (!acceso) return;
    for (const t of titulos.get(ruta) || []) {
      if (t.dataset.dfx) continue;
      t.dataset.dfx = acceso;
      const libre = acceso === "libre", titulo = t.textContent.replace(/\s+/g, " ").trim();
      const m = document.createElement(libre ? "span" : "button");
      m.className = "dfx-marca " + (libre ? "dfx-libre" : "dfx-cerrada");
      m.textContent = libre ? "LIBRE" : "CERRADA · otros medios";
      if (!libre) {
        m.type = "button";
        m.title = "Buscar esta noticia en otros medios";
        m.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); abrirPanel(titulo); });
        (t.closest("article, .card, .card__horizontal") || t).classList.add("dfx-tarjeta-cerrada");
      }
      t.prepend(m);
    }
  }

  function revisar() {
    const nuevas = new Set();
    for (const t of document.querySelectorAll(".card__title:not([data-dfx-visto])")) {
      t.dataset.dfxVisto = "1";
      const ruta = rutaDe(t);
      if (!ruta) continue;
      if (!titulos.has(ruta)) titulos.set(ruta, []);
      titulos.get(ruta).push(t); nuevas.add(ruta);
      if (t.classList.contains("image-locked")) recordar(ruta, "full");
    }
    for (const ruta of nuevas) {
      if (memoria[ruta]) pintar(ruta, memoria[ruta].a);
      else for (const t of titulos.get(ruta)) alVer.observe(t);
    }
  }

  // ---------- Panel «la misma noticia en otros medios» ----------
  let panel, turno = 0;
  const nodo = (tipo, clase, texto) => { const n = document.createElement(tipo); if (clase) n.className = clase; if (texto) n.textContent = texto; return n; };
  function crearPanel() {
    const caja = document.createElement("div");
    const s = caja.attachShadow({ mode: "open" });
    s.innerHTML = `<style>
      :host { all: initial; }
      section { position: fixed; right: 16px; bottom: 16px; z-index: 2147483000; width: min(380px, calc(100vw - 32px)); max-height: min(70vh, 560px); display: flex; flex-direction: column; background: #fff; color: #1d1d1d; border: 1px solid #c9c9c9; border-radius: 10px; box-shadow: 0 8px 28px rgba(0,0,0,.25); font: 15px/1.4 system-ui, sans-serif; }
      section[hidden] { display: none; }
      header { display: flex; gap: 8px; align-items: start; justify-content: space-between; padding: 12px 14px; border-bottom: 1px solid #e3e3e3; }
      h2 { margin: 0; font-size: 16px; } header p { margin: 2px 0 0; font-size: 13px; color: #555; }
      .x { border: 0; background: none; font-size: 22px; line-height: 1; cursor: pointer; padding: 2px 6px; color: #333; border-radius: 4px; } .x:hover { background: #eee; }
      .lista { overflow: auto; padding: 4px 14px 12px; }
      a { display: block; padding: 10px 0; color: #14315c; text-decoration: none; border-bottom: 1px solid #eee; } a:hover .t { text-decoration: underline; }
      h3 { margin: 12px 0 0; font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: #b4530a; } .m { display: block; font-size: 13px; color: #555; margin-top: 2px; } .aviso { margin: 10px 0; } .mano { margin: 12px 0 2px; font-size: 13px; color: #555; } .mano a { display: inline; padding: 0; border: 0; text-decoration: underline; }
    </style><section hidden role="dialog" aria-label="La misma noticia en otros medios"><header><div><h2>En otros medios</h2><p></p></div><button class="x" aria-label="Cerrar">×</button></header><div class="lista" aria-live="polite"></div></section>`;
    document.body.append(caja);
    const q = x => s.querySelector(x);
    panel = { caja: q("section"), sobre: q("header p"), lista: q(".lista") };
    const cerrar = () => { turno++; panel.caja.hidden = true; };
    q(".x").addEventListener("click", cerrar);
    document.addEventListener("keydown", e => { if (e.key === "Escape") cerrar(); });
  }

  // Google y Bing traen los mismos datos con nombres distintos. Solo se aceptan enlaces web normales.
  const leerNotas = (xml, fuente) => [...new DOMParser().parseFromString(xml, "text/xml").querySelectorAll("item")].map(i => {
    const dato = n => i.getElementsByTagName(n)[0]?.textContent.trim() || "";
    let enlace = dato("link"), sitio = i.querySelector("source")?.getAttribute("url") || "", medio = dato("source"), resumen = "";
    if (fuente === "bing") {
      try { enlace = new URL(enlace).searchParams.get("url") || enlace; } catch { }
      sitio = enlace; medio = dato("News:Source"); resumen = dato("description");
    }
    let host = ""; try { host = new URL(sitio).hostname.replace(/^www\./, ""); } catch { }
    if (!medio || /^https?:/.test(medio)) medio = host;
    return { titulo: dato("title"), enlace, sitio, medio, resumen, fecha: Date.parse(dato("pubDate")) };
  }).filter(n => /^https?:\/\//.test(n.enlace) && n.titulo);

  const RECUERDO = 3 * 36e5; // repetir una búsqueda antes de 3 horas usa lo ya encontrado
  async function buscar(titulo, alAvanzar) {
    const { busquedas3: busquedas } = await chrome.storage.local.get({ busquedas3: {} });
    if (Date.now() - busquedas[titulo]?.t < RECUERDO) return { hallado: busquedas[titulo].h };
    const [larga, media, corta, otra] = DFX.consultas(titulo);
    let notas = [], errores = [], hallado = { misma: [], tema: [] };
    const pedir = async (fuente, palabras) => {
      if (!palabras) return;
      const r = await chrome.runtime.sendMessage({ tipo: "buscar", fuente, palabras }).catch(() => ({ error: "recarga la página" }));
      if (!r?.xml) { errores.push(r?.error || "sin respuesta"); return; }
      notas = notas.concat(leerNotas(r.xml, fuente)); hallado = DFX.ordenar(titulo, notas);
      if (hallado.misma.length) alAvanzar(hallado);
    };
    await Promise.all([pedir("google", larga), pedir("bing", media || larga)]);
    if (hallado.misma.length < 3) await Promise.all([pedir("google", media), pedir("bing", corta)]);
    if (!hallado.misma.length) await pedir("google", otra || corta);
    if (!errores.length && hallado.misma.length) { // lo que no apareció se vuelve a buscar la próxima vez
      const otras = Object.entries(busquedas).filter(([, b]) => Date.now() - b.t < RECUERDO).slice(-40);
      const limpia = l => l.map(({ titulo, enlace, medio, fecha, pago }) => ({ titulo, enlace, medio, fecha, pago }));
      chrome.storage.local.set({ busquedas3: Object.fromEntries([...otras, [titulo, { t: Date.now(), h: { misma: limpia(hallado.misma), tema: limpia(hallado.tema) } }]]) });
    }
    return { hallado, error: errores[0] };
  }

  // Para seguir buscando a mano: abre el buscador con las palabras que distinguen la noticia.
  function aMano(titulo) {
    const palabras = DFX.consultas(titulo)[1] || DFX.consultas(titulo)[0] || titulo, p = nodo("p", "mano", "Buscar más en ");
    for (const [nombre, url, mas] of [["Google Noticias", "https://news.google.com/search", { hl: "es-419", gl: "CL", ceid: "CL:es-419" }], ["Bing Noticias", "https://www.bing.com/news/search", {}]]) {
      const a = nodo("a", "", nombre); a.href = url + "?" + new URLSearchParams({ q: palabras, ...mas }); a.target = "_blank"; a.rel = "noopener noreferrer";
      p.append(a, nombre.startsWith("G") ? " o " : "");
    }
    return p;
  }

  function mostrar({ misma, tema }, titulo) {
    panel.lista.replaceChildren();
    for (const [nombre, grupo] of [["Parece la misma noticia", misma], ["Sobre el mismo tema", tema]]) {
      if (!grupo.length) continue;
      panel.lista.append(nodo("h3", "", nombre));
      for (const n of grupo) {
        const a = nodo("a"); a.href = n.enlace; a.target = "_blank"; a.rel = "noopener noreferrer";
        const dia = n.fecha ? " · " + new Date(n.fecha).toLocaleDateString("es-CL", { day: "numeric", month: "short" }) : "";
        a.append(nodo("span", "t", n.titulo), nodo("span", "m", n.medio + dia + (n.pago ? " · puede pedir suscripción" : "")));
        panel.lista.append(a);
      }
    }
    panel.lista.append(aMano(titulo));
  }

  // ---------- Botón bajo el titular de una nota cerrada: abre la misma noticia en el mejor medio hallado ----------
  let boton;
  function ponerBoton(titulo) {
    const h1 = document.querySelector("h1");
    if (!h1) return;
    const caja = document.createElement("div"), s = caja.attachShadow({ mode: "open" });
    s.innerHTML = `<style>
      :host { all: initial; display: block; }
      a { display: block; box-sizing: border-box; max-width: 640px; margin: 16px 0 14px; padding: 12px 18px; border-radius: 8px; background: #17643a; color: #fff; text-decoration: none; cursor: pointer; font: 14px/1.35 system-ui, sans-serif; }
      a:hover { background: #0f4c2b; } a:focus-visible { outline: 3px solid #f5821f; outline-offset: 2px; }
      b { display: block; font-size: 18px; }
    </style><a role="button" tabindex="0"><b></b><span></span></a>`;
    const a = s.querySelector("a");
    boton = { a, grande: s.querySelector("b"), chico: s.querySelector("span") };
    const alPanel = e => { if (!a.href && (e.type === "click" || e.key === "Enter" || e.key === " ")) { e.preventDefault(); abrirPanel(titulo); } };
    a.addEventListener("click", alPanel); a.addEventListener("keydown", alPanel);
    h1.after(caja);
    pintarBoton();
  }
  function pintarBoton(hallado) {
    if (!boton) return;
    const n = hallado && (hallado.misma.find(x => !x.pago) || hallado.misma[0]);
    if (n) {
      Object.assign(boton.a, { href: n.enlace, target: "_blank", rel: "noopener noreferrer" }); boton.a.removeAttribute("role");
      boton.grande.textContent = "Leer en " + n.medio + " →";
      boton.chico.textContent = n.titulo + (n.pago ? " · puede pedir suscripción" : "");
    } else {
      boton.grande.textContent = "Buscar en otros medios";
      boton.chico.textContent = hallado ? "No encontré la misma noticia. Aquí puedes ver temas parecidos y seguir buscando." : "Esta nota es para suscriptores de DF.";
    }
  }

  async function abrirPanel(titulo) {
    if (!panel) crearPanel();
    const mio = ++turno;
    panel.caja.hidden = false; panel.sobre.textContent = titulo;
    panel.lista.replaceChildren(nodo("p", "aviso", "Buscando…"));
    const { hallado, error } = await buscar(titulo, h => { if (mio === turno) mostrar(h, titulo); });
    if (titulo === tituloNota()) pintarBoton(hallado);
    if (mio !== turno) return;
    if (hallado.misma.length || hallado.tema.length) mostrar(hallado, titulo);
    else panel.lista.replaceChildren(nodo("p", "aviso", error
      ? `No pude buscar ahora (${error}). Prueba de nuevo en unos minutos.`
      : "No apareció en Google ni en Bing con las palabras del titular."), aMano(titulo));
  }

  // ---------- Arranque ----------
  const tituloNota = () => (document.querySelector("h1")?.textContent || document.querySelector('meta[property="og:title"]')?.content || "").replace(/\s+/g, " ").trim();
  const accesoNota = document.querySelector('meta[name="cXenseParse:dfc-acceso"]')?.content;

  chrome.runtime.onMessage.addListener((m, quien, responder) => {
    if (m?.tipo !== "buscar-esta") return;
    const t = accesoNota !== undefined && tituloNota();
    if (t) abrirPanel(t);
    responder({ ok: !!t });
  });
  const CLASES = { soloLibres: "dfx-solo-libres", ocultarAsistente: "dfx-sin-asistente" };
  chrome.storage.onChanged.addListener(c => { for (const k in CLASES) if (c[k]) pagina.classList.toggle(CLASES[k], !!c[k].newValue); });

  chrome.storage.local.remove("busquedas"); // resultados de la versión anterior
  chrome.storage.local.get({ memoria: {}, soloLibres: false, ocultarAsistente: false, buscarSolo: true }).then(o => {
    for (const [r, v] of Object.entries(o.memoria)) if (Date.now() - v.t < VIGENCIA) memoria[r] = v;
    for (const k in CLASES) pagina.classList.toggle(CLASES[k], o[k]);
    revisar();
    let espera; new MutationObserver(() => { clearTimeout(espera); espera = setTimeout(revisar, 400); }).observe(document.body, { childList: true, subtree: true });
    if (accesoNota && accesoNota !== "libre" && tituloNota()) {
      ponerBoton(tituloNota());
      if (o.buscarSolo) abrirPanel(tituloNota());
    }
  });
})();
