(() => {
  const TOPE_CONSULTAS = 40, A_LA_VEZ = 2, HORA = 36e5;
  const pagina = document.documentElement;

  // ---------- ¿La nota se puede leer? ----------
  // libre: siempre abre (opinión y videos). cupo: DF la llama «libre», pero solo abre si quedan lecturas gratis.
  // full: para suscriptores. muro: era de cupo y, al abrirla, DF la cortó porque el cupo se había acabado.
  const tipoDe = (acceso, fid) => !acceso ? "" : acceso !== "libre" ? "full" : /^fid_(opinion|video)/.test(fid || "") ? "libre" : "cupo";
  const MARCAS = {
    libre: { clase: "dfx-libre", texto: "LIBRE" },
    cupo: { clase: "dfx-cupo", texto: "GASTA CUPO", ayuda: "Abre solo si te quedan lecturas gratis en DF. Pulsa para buscarla en otros medios." },
    full: { clase: "dfx-cerrada", texto: "CERRADA · otros medios", ayuda: "Es para suscriptores. Pulsa para buscarla en otros medios." },
    muro: { clase: "dfx-cerrada", texto: "SIN CUPO · otros medios", ayuda: "DF no te dejó abrirla porque se acabaron tus lecturas gratis. Pulsa para buscarla en otros medios." }
  };
  // DF cierra algunas notas horas después de publicarlas: lo que abre se vuelve a mirar pronto.
  const VIGENCIA = { libre: 2 * HORA, cupo: 2 * HORA, muro: 12 * HORA, full: 48 * HORA, "": 24 * HORA };
  const vigente = v => Date.now() - v.t < (VIGENCIA[v.a] || 0);

  // El enlace de la nota. Algunas tarjetas traen antes otro, el de la sección («Empresas»), que no sirve.
  const rutaNota = a => {
    const u = new URL(a.href, location.href), tramos = u.pathname.split("/").filter(Boolean);
    return /(^|\.)df\.cl$/.test(u.hostname) && (tramos.length >= 3 || (tramos.at(-1) || "").split("-").length >= 4) && !tramos.includes("p") && tramos[0] !== "noticias" ? u.pathname : null;
  };
  const enlaceDe = t => [t.closest("a[href]"), ...t.querySelectorAll("a[href]")].find(a => a && rutaNota(a));
  const rutaDe = t => { const a = enlaceDe(t); return a ? rutaNota(a) : null; };
  const limpio = t => (t || "").replace(/\s+/g, " ").trim();

  let memoria = {}, guardado;
  const recordar = (ruta, acceso) => {
    memoria[ruta] = { a: acceso, t: Date.now() };
    clearTimeout(guardado);
    guardado = setTimeout(() => {
      const vivas = Object.entries(memoria).filter(([, v]) => vigente(v)).sort((x, y) => y[1].t - x[1].t).slice(0, 600);
      chrome.storage.local.set({ memoria2: Object.fromEntries(vivas) });
    }, 800);
  };

  // Lee solo el encabezado de la nota y corta la descarga apenas «listo» encuentra lo que busca.
  async function leerCabeza(ruta, listo) {
    const corte = new AbortController();
    const r = await fetch(location.origin + ruta, { signal: corte.signal, credentials: "omit" });
    const lector = r.body.getReader(), letras = new TextDecoder();
    let texto = "";
    try {
      while (texto.length < 300000) {
        const { done, value } = await lector.read();
        if (done) break;
        texto += letras.decode(value, { stream: true });
        if (listo(texto) || texto.includes("</head>")) break;
      }
      return texto;
    } finally { corte.abort(); }
  }
  async function consultar(ruta) {
    const dato = (t, n) => t.match(new RegExp(n + '"\\s+content="([a-z_]*)"'))?.[1];
    const t = await leerCabeza(ruta, t => { const a = dato(t, "dfc-acceso"); return a && (a !== "libre" || dato(t, "dfc-fid")); });
    return tipoDe(dato(t, "dfc-acceso"), dato(t, "dfc-fid"));
  }
  // La bajada y la hora de la nota ayudan a buscarla mejor.
  async function detalles(ruta) {
    const d = new DOMParser().parseFromString(await leerCabeza(ruta, () => false), "text/html");
    return { bajada: d.querySelector('meta[property="og:description"]')?.content || "", hora: d.querySelector('meta[name="cXenseParse:recs:publishtime"]')?.content };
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

  function pintar(ruta, tipo) {
    const marca = MARCAS[tipo];
    if (!marca) return;
    for (const t of titulos.get(ruta) || []) {
      if (t.dataset.dfx) continue;
      t.dataset.dfx = tipo;
      const enlace = enlaceDe(t), titulo = limpio(enlace && t.contains(enlace) ? enlace.textContent : t.textContent);
      const m = document.createElement(marca.ayuda ? "button" : "span");
      m.className = "dfx-marca " + marca.clase;
      m.textContent = marca.texto;
      if (marca.ayuda) {
        m.type = "button";
        m.title = marca.ayuda;
        m.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); abrirPanel({ titulo, ruta }); });
      }
      if (marca.clase === "dfx-cerrada") (t.closest("article, .card, .card__horizontal") || t).classList.add("dfx-tarjeta-cerrada");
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
    let enlace = dato("link"), sitio = i.querySelector("source")?.getAttribute("url") || "", medio = dato("source"), resumen = "", fecha = Date.parse(dato("pubDate"));
    if (fuente === "bing") {
      fecha = Math.min(Date.now(), fecha + 8 * 36e5); // Bing da la hora de California como si fuera la universal
      try { enlace = new URL(enlace).searchParams.get("url") || enlace; } catch { }
      sitio = enlace; medio = dato("News:Source"); resumen = dato("description");
    }
    let host = ""; try { host = new URL(sitio).hostname.replace(/^www\./, ""); } catch { }
    if (!medio || /^https?:/.test(medio)) medio = host;
    return { titulo: dato("title"), enlace, sitio, medio, resumen, fecha };
  }).filter(n => /^https?:\/\//.test(n.enlace) && n.titulo);

  const RECUERDO = 3 * 36e5; // repetir una búsqueda antes de 3 horas usa lo ya encontrado
  async function buscar(nota, alAvanzar) {
    const { busquedas4: busquedas } = await chrome.storage.local.get({ busquedas4: {} });
    if (Date.now() - busquedas[nota.titulo]?.t < RECUERDO) return { hallado: busquedas[nota.titulo].h };
    if (nota.ruta && !nota.hora) Object.assign(nota, await detalles(nota.ruta).catch(() => ({})));
    const errores = []; let respondieron = 0;
    const hallado = await DFX.buscar(nota, async (fuente, palabras, dias) => {
      const r = await chrome.runtime.sendMessage({ tipo: "buscar", fuente, palabras, dias }).catch(() => ({ error: "recarga la página" }));
      if (!r?.xml) { errores.push(r?.error || "sin respuesta"); return []; }
      respondieron++;
      return leerNotas(r.xml, r.fuente || fuente); // si Google pidió esperar, la respuesta viene de Bing
    }, alAvanzar);
    if (!errores.length && hallado.misma.length) { // lo que no apareció se vuelve a buscar la próxima vez
      const otras = Object.entries(busquedas).filter(([, b]) => Date.now() - b.t < RECUERDO).slice(-40);
      const corta = l => l.map(({ titulo, enlace, medio, fecha, pago, fuerte }) => ({ titulo, enlace, medio, fecha, pago, fuerte }));
      chrome.storage.local.set({ busquedas4: Object.fromEntries([...otras, [nota.titulo, { t: Date.now(), h: { misma: corta(hallado.misma), tema: corta(hallado.tema) } }]]) });
    }
    return { hallado, error: respondieron ? undefined : errores[0] }; // con que un buscador responda, no es un error
  }

  // Para seguir buscando a mano: abre el buscador con las palabras que distinguen la noticia.
  const BUSCADORES = [["Google Noticias", "https://news.google.com/search", { hl: "es-419", gl: "CL", ceid: "CL:es-419" }], ["Bing Noticias", "https://www.bing.com/news/search", {}]];
  const palabrasDe = nota => { const { precisas: p } = DFX.consultas(nota.titulo, nota.bajada); return p.at(-1) || nota.titulo; };
  const urlA = (i, nota) => BUSCADORES[i][1] + "?" + new URLSearchParams({ q: palabrasDe(nota), ...BUSCADORES[i][2] });
  function aMano(nota) {
    const p = nodo("p", "mano", "Buscar más en ");
    BUSCADORES.forEach(([nombre], i) => {
      const a = nodo("a", "", nombre); a.href = urlA(i, nota); a.target = "_blank"; a.rel = "noopener noreferrer";
      p.append(a, i ? "" : " o ");
    });
    return p;
  }

  function mostrar({ misma, tema }, nota) {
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
    panel.lista.append(aMano(nota));
  }

  // ---------- Botón bajo el titular de una nota que no abre: lleva a lo mejor que haya, y siempre a alguna parte ----------
  let boton;
  function ponerBoton(nota, motivo) {
    const h1 = document.querySelector("h1");
    if (!h1 || boton) return;
    const caja = document.createElement("div"), s = caja.attachShadow({ mode: "open" });
    s.innerHTML = `<style>
      :host { all: initial; display: block; }
      a { display: block; box-sizing: border-box; max-width: 640px; margin: 16px 0 14px; padding: 12px 18px; border-radius: 8px; background: #17643a; color: #fff; text-decoration: none; cursor: pointer; font: 14px/1.35 system-ui, sans-serif; }
      a:hover { background: #0f4c2b; } a.tema { background: #1d4f91; } a.tema:hover { background: #163d70; } a:focus-visible { outline: 3px solid #f5821f; outline-offset: 2px; }
      b { display: block; font-size: 18px; }
    </style><a role="button" tabindex="0"><b></b><span></span></a>`;
    const a = s.querySelector("a");
    boton = { a, motivo, grande: s.querySelector("b"), chico: s.querySelector("span") };
    const alPanel = e => { if (!a.href && (e.type === "click" || e.key === "Enter" || e.key === " ")) { e.preventDefault(); abrirPanel(nota); } };
    a.addEventListener("click", alPanel); a.addEventListener("keydown", alPanel);
    h1.after(caja);
    pintarBoton(nota);
  }
  function pintarBoton(nota, hallado, error) {
    if (!boton) return;
    const lleva = (href, grande, chico, clase = "") => {
      Object.assign(boton.a, { href, target: "_blank", rel: "noopener noreferrer", className: clase }); boton.a.removeAttribute("role");
      boton.grande.textContent = grande; boton.chico.textContent = chico;
    };
    const mejor = l => l.find(x => !x.pago) || l[0], dePago = n => n.pago ? " · puede pedir suscripción" : "";
    const igual = hallado && mejor(hallado.misma), tema = hallado && mejor(hallado.tema.filter(x => x.fuerte !== false)); // el botón azul solo si comparte un nombre o tema
    if (igual) lleva(igual.enlace, "Leer en " + igual.medio + " →", igual.titulo + dePago(igual));
    else if (tema) lleva(tema.enlace, "Sobre este tema en " + tema.medio + " →", tema.titulo + dePago(tema), "tema");
    else if (hallado && !error) lleva(urlA(0, nota), "Seguir en Google Noticias →", "La búsqueda ya va escrita: " + palabrasDe(nota), "tema");
    else { boton.grande.textContent = "Buscar en otros medios"; boton.chico.textContent = error ? `No hubo conexión con el buscador (${error}). Pulsa para probar de nuevo.` : boton.motivo; }
  }

  async function abrirPanel(nota, solo) {
    if (!panel) crearPanel();
    const mio = ++turno;
    panel.caja.hidden = false; panel.sobre.textContent = nota.titulo;
    panel.lista.replaceChildren(nodo("p", "aviso", "Buscando…"));
    const { hallado, error } = await buscar(nota, h => { if (mio === turno) mostrar(h, nota); });
    if (nota.titulo === tituloNota()) pintarBoton(nota, hallado, error);
    if (mio !== turno) return;
    if (hallado.misma.length || hallado.tema.length) mostrar(hallado, nota);
    else if (solo) panel.caja.hidden = true; // se abrió sin pedirlo y no hay qué mostrar: basta el botón
    else {
      mostrar(hallado, nota);
      panel.lista.prepend(nodo("p", "aviso", error ? `No pude buscar ahora (${error}). Prueba de nuevo en unos minutos.` : "Sigue la búsqueda aquí; las palabras ya van escritas:"));
    }
  }

  // ---------- Arranque ----------
  const tituloNota = () => limpio(document.querySelector("h1")?.textContent || document.querySelector('meta[property="og:title"]')?.content);
  const dato = n => document.querySelector(`meta[name="cXenseParse:${n}"]`)?.content;
  const accesoNota = dato("dfc-acceso"), tipoNota = tipoDe(accesoNota, dato("dfc-fid"));

  const estaNota = () => ({ titulo: tituloNota(), bajada: document.querySelector('meta[property="og:description"]')?.content || "", hora: dato("recs:publishtime") });

  // Nota de cupo: si DF la corta, muestra su oferta dentro del texto. Solo se mira si está; no se toca.
  function vigilarCupo(alCortar) {
    const fin = Date.now() + 60000;
    (function mirar() {
      if ([...document.querySelectorAll('#articleFree iframe[src*="/checkout/offer/show"]')].some(f => f.offsetHeight > 150)) return alCortar();
      if (Date.now() < fin) setTimeout(mirar, 700);
    })();
  }

  chrome.runtime.onMessage.addListener((m, quien, responder) => {
    if (m?.tipo !== "buscar-esta") return;
    const t = accesoNota !== undefined && tituloNota();
    if (t) abrirPanel(estaNota());
    responder({ ok: !!t });
  });
  const CLASES = { soloLibres: "dfx-solo-libres", ocultarAsistente: "dfx-sin-asistente" };
  chrome.storage.onChanged.addListener(c => { for (const k in CLASES) if (c[k]) pagina.classList.toggle(CLASES[k], !!c[k].newValue); });

  chrome.storage.local.remove(["busquedas", "busquedas3", "memoria"]); // datos de versiones anteriores
  chrome.storage.local.get({ memoria2: {}, soloLibres: false, ocultarAsistente: false, buscarSolo: true }).then(o => {
    for (const [r, v] of Object.entries(o.memoria2)) if (vigente(v)) memoria[r] = v;
    for (const k in CLASES) pagina.classList.toggle(CLASES[k], o[k]);
    revisar();
    let espera; new MutationObserver(() => { clearTimeout(espera); espera = setTimeout(revisar, 400); }).observe(document.body, { childList: true, subtree: true });
    const nota = estaNota(), ayudar = motivo => { ponerBoton(nota, motivo); if (o.buscarSolo) abrirPanel(nota, true); };
    if (!tipoNota || !nota.titulo) return;
    recordar(location.pathname, tipoNota);
    if (tipoNota === "full") ayudar("Esta nota es para suscriptores de DF.");
    if (tipoNota === "cupo") vigilarCupo(() => { recordar(location.pathname, "muro"); ayudar("Se acabaron tus lecturas gratis de DF por ahora."); });
  });
})();
