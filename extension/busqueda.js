// Elegir palabras de un titular y ordenar lo encontrado. Sin acceso a la página: se puede probar aparte.
const DFX = (() => {
  const VACIAS = new Set(("el la los las un una unos unas de del al a en y e o u que se su sus por para con sin sobre es son fue ser como más " +
    "mas pero lo le les ya no si tras ante entre desde hasta este esta estos estas ese esa hoy cómo qué quién cuál ha han hay así también " +
    "pese según muy está están será serán tiene tienen cada todo toda todos todas hace medio nuevo nueva nuevos nuevas mil luego cuando donde " +
    "menos casi cerca cuyo cuya the and for").split(" "));
  // Medios que suelen pedir suscripción: se muestran al final.
  const DE_PAGO = /(^|\.)(elmercurio\.com|latercera\.com|bloomberg\.com|ft\.com|wsj\.com|nytimes\.com|economist\.com|expansion\.com|elpais\.com)$/;

  // El mismo nombre escrito de varias formas queda igual.
  const unificar = t => t.replace(/\bEE\.?\s?UU\b\.?|\bEstados Unidos\b|\bUSA\b|\bU\.S\.(?=\W|$)/g, "EEUU").replace(/\bUni[oó]n Europea\b/g, "UE")
    .replace(/\b[Ii]nteligencia [Aa]rtificial\b|\bAI\b/g, "IA").replace(/\bReserva Federal\b/g, "Fed").replace(/\bBanco Central Europeo\b/g, "BCE")
    .replace(/\bJP\s?Morgan\b/gi, "JPMorgan").replace(/\bS&P\b/g, "SyP").replace(/\bPaíses Bajos\b/g, "Holanda").replace(/\bM&A\b/g, "fusiones");

  // Raíz de una palabra: sin tildes, plural ni género, para que «autos» calce con «auto» y «chinas» con «chinos».
  const raizSola = p => {
    let r = p.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    if (/\d/.test(r)) return r.replace(/[.,](?=\d{3}\b)/g, "");
    if (r.length > 4) r = r.replace(/s$/, "");
    if (r.length > 3) r = r.replace(/[aeo]$/, "");
    return r.slice(0, 6);
  };
  // Palabras que los diarios usan para decir lo mismo.
  const IGUALES = new Map();
  for (const grupo of ["auto automóvil vehículo coche carro automotor", "vetar veto vetaría prohibir bloquear bloqueo bloquea", "alza sube subir subió aumento aumenta aumentó incremento eleva elevó",
    "baja bajar bajó cae caer cayó caída descenso retrocede reduce reducir recorta recorte rebaja rebajó disminuye", "empleo trabajo laboral puesto", "aprueba aprobó aprobar aprobación despachar despacha despacho",
    "compra comprar compró adquiere adquirir adquirió adquisición", "vende vender vendió venta", "utilidad ganancia beneficio", "acuerdo pacto alianza asocia asociación", "petróleo crudo", "arancel tarifa",
    "multa sanción sanciona sancionó", "despido despide desvinculación", "quiebra insolvencia bancarrota liquidación", "presidente mandatario presidenta", "nombra nombró designa designó asume ficha fichaje",
    "anula anuló invalida invalidó revoca revocó", "norma normativa regulación", "fábrica planta", "firma empresa compañía", "jefe gerente gerenta director ceo", "expansión expandir expande crecimiento crecer crece"])
    { const ps = grupo.split(" "); for (const p of ps) IGUALES.set(raizSola(p), raizSola(ps[0])); }
  const raiz = p => { const r = raizSola(p); return IGUALES.get(r) || r; };

  const palabras = t => unificar(t).replace(/[^\p{L}\p{N}%$.,-]+/gu, " ").split(" ").map(p => p.replace(/^[.,$-]+|[.,-]+$/g, ""))
    .filter(p => (p.length > 2 || /^(\p{Lu}{2}|\d+)$/u.test(p)) && !VACIAS.has(p.toLowerCase()) && !/^US\$?$/.test(p));

  // Palabras que salen en casi toda noticia económica: calzar en ellas dice poco.
  const COMUNES = new Set(("chile chileno banco central gobierno empresa mercado millones dólares estado unido ministro presidente economía negocio " +
    "sector proyecto anuncio nacional acuerdo billones industria año mes nivel país región plan riesgo semana día jueves viernes lunes martes miércoles parte caso fuerte peor mejor gran grande principal desempeño resultado clave ahora después primero vez").split(" ").map(raiz));
  // Verbos del titular: cada diario usa otro, así que buscar con ellos esconde la noticia.
  const NO_VERBO = new Set("dólar mujer hogar militar lugar líder azúcar poder alquiler taller primer popular solar nuclear similar cáncer par bar mar ayer".split(" "));
  const VERBOS = new Set(("prepara preparan busca buscan anuncia anuncian advierte advierten destaca asegura afirma dice revela confirma confirman cierra cierran abre abren lanza lanzan presenta logra alcanza supera " +
    "suma suman invierte llega llegan lidera lideran mantiene mantienen reconoce enfrenta enfrentan evalúa evalúan proyecta prevé estima reporta muestra queda quedan toma comienza inicia debuta aterriza refuerza concreta formaliza " +
    "obtiene otorga solicita ordena rechaza lamenta alerta registra registran avanza avanzan suspende mueve impulsa acelera fija admite negocia articulan aparece pierde aleja levanta levantan une deja enciende capta acude oficializa " +
    "exige exigen genera aclara reaparece facilitar siendo dado liderada queda apuesta proyectan").split(" "));
  const esVerbo = p => /^\p{Ll}/u.test(p) && !NO_VERBO.has(p) && (VERBOS.has(p) || (p.length > 4 && /(ar|er|ir|arse|erse|irse|ando|iendo|aron|ieron|rían?|rán?|aban?|ó)$/.test(p)));

  // Cuánto ayuda cada palabra a reconocer ESTA noticia.
  const ESTE_ANO = new Date().getFullYear();
  function clases(titulo) {
    const primera = (palabras(titulo)[0] || ""), sale = new Map();
    for (const p of palabras(titulo)) {
      const ano = /^(19|20)\d\d$/.test(p) ? Math.abs(p - ESTE_ANO) <= 1 ? "comun" : "propio" : "";
      const c = ano || (/^\p{Lu}[\p{Lu}\d]+$/u.test(p) ? "propio" : COMUNES.has(raiz(p)) ? (/^\p{Lu}/u.test(p) && p !== primera ? "comunMayus" : "comun") : /^\d/.test(p) ? "cifra" : /^\p{Lu}/u.test(p) ? (p === primera ? "primera" : "propio") : esVerbo(p) ? "verbo" : "normal");
      if (!sale.has(p)) sale.set(p, c);
    }
    return sale;
  }

  // Varias búsquedas, de más precisa a más amplia, con las palabras que de verdad distinguen la noticia.
  const PARA_BUSCAR = { propio: 100, primera: 62, normal: 50, comunMayus: 45, cifra: 35, comun: 20, verbo: 5 };
  function consultas(titulo) {
    const cl = clases(titulo), ps = [...cl.keys()];
    const peso = p => PARA_BUSCAR[cl.get(p)] + Math.min(p.length, 12);
    const orden = [...ps].sort((a, b) => peso(b) - peso(a));
    const toma = lista => { const s = new Set(lista); return ps.filter(p => s.has(p)).join(" "); };
    const propias = orden.filter(p => cl.get(p) === "propio"), normales = orden.filter(p => ["normal", "primera"].includes(cl.get(p)));
    return [...new Set([toma(orden.slice(0, 6)), toma(orden.slice(0, 4)), toma([...propias.slice(0, 2), ...normales.slice(0, 2)]), toma(orden.slice(0, 3))])].filter(Boolean);
  }

  // Junta lo hallado, quita repetidos y lo separa en «misma» noticia y «tema» parecido.
  const DIAS = 21, VALE = { propio: 2, primera: 1.2, normal: 1, cifra: 1, comunMayus: 0.5, comun: 0.5, verbo: 0.4 };
  function ordenar(titulo, notas, ahora = Date.now()) {
    const pesos = new Map(), fuertes = new Set(), comunesT = new Set();
    for (const [p, c] of clases(titulo)) { const r = raiz(p); pesos.set(r, Math.max(pesos.get(r) || 0, VALE[c])); if (c === "propio") fuertes.add(r); if (/^(comun|verbo)/.test(c)) comunesT.add(r); }
    const total = [...pesos.values()].reduce((a, b) => a + b, 0) || 1;
    const vistas = new Set(), salida = [];
    const porGoogle = n => /^https:\/\/news\.google\.com\//.test(n.enlace); // repetida en ambos: queda el enlace directo
    for (const n of [...notas].sort((a, b) => porGoogle(a) - porGoogle(b))) {
      if (!(ahora - n.fecha < DIAS * 864e5)) continue; // también descarta las que vienen sin fecha
      let host = ""; try { host = new URL(n.sitio).hostname.replace(/^www\./, ""); } catch { }
      if (/(^|\.)(df\.cl|dfmas\.cl|(facebook|instagram|threads|tiktok|x|msn|youtube)\.com)$/.test(host) || /^(diario financiero|df más|msn)$/i.test(n.medio)) continue;
      const casa = n.medio && n.titulo.endsWith(" - " + n.medio) ? n.titulo.slice(0, -n.medio.length - 3) : n.titulo;
      const delTitulo = new Set(palabras(casa).map(raiz)), suyas = new Set([...delTitulo, ...palabras(n.resumen || "").map(raiz)]);
      let puntos = 0, comunes = 0, propios = 0, utiles = 0;
      for (const [r, p] of pesos) if (suyas.has(r)) { puntos += delTitulo.has(r) ? p : p * 0.6; comunes++; if (fuertes.has(r)) propios++; if (!comunesT.has(r)) utiles++; }
      const nota = puntos / total;
      if (comunes < 2 || nota < 0.22 || (nota < 0.35 && !propios) || (nota < 0.28 && fuertes.size > 2)) continue;
      const firma = [...delTitulo].sort().join(" ");
      if (vistas.has(firma) || vistas.has(host + casa)) continue;
      vistas.add(firma).add(host + casa);
      salida.push({ ...n, nota, comunes, misma: nota >= (fuertes.size ? 0.425 : 0.55) && comunes >= 3 && utiles >= 2 && (propios > 0 || nota >= 0.7 || (!fuertes.size && utiles >= 3)), raices: delTitulo, pago: DE_PAGO.test(host),
        titulo: casa.length > 150 ? casa.slice(0, 150).replace(/\s+\S*$/, "") + "…" : casa });
    }
    // Segunda oportunidad: un titular muy parecido a otro ya reconocido cuenta la misma noticia con otras palabras.
    const firmes = salida.filter(n => n.misma);
    for (const n of salida) if (!n.misma && firmes.some(f => { let j = 0; for (const r of n.raices) if (f.raices.has(r)) j++; return j >= 3 && j / (n.raices.size + f.raices.size - j) >= 0.5; })) n.misma = true;
    // Primero lo más parecido; entre parecidas, lo más nuevo y lo que no pide suscripción.
    const valor = n => n.nota - (n.pago ? 0.15 : 0) - Math.min(10, (ahora - n.fecha) / 864e5) * 0.02, orden = (a, b) => valor(b) - valor(a);
    // Un mismo medio no llena la lista.
    const lista = (misma, n) => { const por = {}; return salida.filter(x => x.misma === misma).sort(orden).filter(x => (por[x.medio] = (por[x.medio] || 0) + 1) <= 2).slice(0, n).map(({ raices, ...x }) => x); };
    return { misma: lista(true, 6), tema: lista(false, 4) };
  }
  return { consultas, ordenar };
})();
if (typeof module !== "undefined") module.exports = DFX;
