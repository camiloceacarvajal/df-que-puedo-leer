// Elegir palabras de un titular y ordenar lo encontrado. Sin acceso a la página: se puede probar aparte.
const DFX = (() => {
  const VACIAS = new Set(("el la los las un una unos unas de del al a en y e o u que se su sus por para con sin sobre es son fue ser como más " +
    "mas pero lo le les ya no si tras ante entre desde hasta este esta estos estas ese esa hoy cómo qué quién cuál ha han hay así también " +
    "antes pese según muy está están será serán tiene tienen cada todo toda todos todas hace medio nuevo nueva nuevos nuevas mil luego cuando donde " +
    "menos casi cerca cuyo cuya the and for otro otra otros otras uno dos bajo último últimos última últimas años sean sería serían ser hubo parte luego aún sólo solo " +
    "donde porque paso atrás vuelta mientras mediante durante contra hacia dentro fuera mismo misma").split(" "));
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

  const palabras = t => unificar(t.normalize("NFC")).replace(/[^\p{L}\p{N}%$.,-]+/gu, " ").split(" ").map(p => p.replace(/^[.,$-]+|[.,-]+$/g, ""))
    .filter(p => (p.length > 2 || /^(\p{Lu}{2}|\d+)$/u.test(p)) && !VACIAS.has(p.toLowerCase()) && !/^US\$?$/.test(p));

  // Palabras que salen en casi toda noticia económica: calzar en ellas dice poco.
  const COMUNES = new Set(("chile chileno banco central gobierno empresa mercado millones dólares estado unido ministro presidente economía negocio " +
    "sector proyecto anuncio nacional acuerdo billones industria año mes nivel país región plan riesgo semana día jueves viernes lunes martes miércoles parte caso fuerte peor mejor gran grande principal desempeño resultado clave ahora después primero vez " +
    "ley ministra presidenta ejecutivo congreso nuevo nueva respuesta anticipado movimiento regreso apuesta oportunidad lección plan mundo navidad seremi").split(" ").map(raiz)); // «Ley» con mayúscula no es un nombre
  // Verbos del titular: cada diario usa otro, así que buscar con ellos esconde la noticia.
  const NO_VERBO = new Set("dólar mujer hogar militar lugar líder azúcar poder alquiler taller primer popular solar nuclear similar cáncer par bar mar ayer".split(" "));
  const VERBOS = new Set(("prepara preparan busca buscan anuncia anuncian advierte advierten destaca asegura afirma dice revela confirma confirman cierra cierran abre abren lanza lanzan presenta logra alcanza supera " +
    "suma suman invierte llega llegan lidera lideran mantiene mantienen reconoce enfrenta enfrentan evalúa evalúan proyecta prevé estima reporta muestra queda quedan toma comienza inicia debuta aterriza refuerza concreta formaliza " +
    "viene viven asume asumen ofrece ofrecen deja dejan sigue siguen obtiene otorga solicita ordena rechaza lamenta alerta registra registran avanza avanzan suspende mueve impulsa acelera fija admite negocia articulan aparece pierde aleja levanta levantan une deja enciende capta acude oficializa " +
    "exige exigen genera aclara reaparece facilitar siendo dado liderada queda apuesta proyectan").split(" "));
  const esVerbo = p => /^\p{Ll}/u.test(p) && !NO_VERBO.has(p) && (VERBOS.has(p) || (p.length > 4 && /(ar|er|ir|arse|erse|irse|ando|iendo|aron|ieron|aran?|ieran?|rían?|rán?|aban?|ó)$/.test(p)));

  // De qué trata una nota de mercado. «dólar» es un tema; «millones de dólares», no.
  const TEMAS = new Set("dólar ipsa nasdaq cobre petróleo brent bitcoin euro oro plata litio uf ipc imacec bolsa bolsas mercados inflación".split(" "));
  // Siglas que salen en miles de noticias: ayudan, pero no bastan para reconocer una.
  const SIGLAS = new Set("IA EEUU UE PIB CEO ONU PYME UDI PPD PS RN DC PC FA".split(" "));

  // Cuánto ayuda cada palabra a reconocer ESTA noticia.
  const ESTE_ANO = new Date().getFullYear();
  function clases(titulo, bajada = "") {
    const calle = new Set((titulo.match(CALLE) || []).flatMap(c => palabras(c)));
    const primera = (palabras(titulo)[0] || ""), sale = new Map(); // «Javier Macaya…»: la primera palabra también es nombre
    const nombrePropio = /^[^\p{L}]*\p{Lu}\p{Ll}+\s\p{Lu}\p{Ll}/u.test(titulo) || (primera.length > 3 && new RegExp(`[\\p{Ll},;]\\s+${primera}\\b`, "u").test(titulo.slice(primera.length) + " " + bajada));
    for (const p of palabras(titulo)) {
      const ano = /^(19|20)\d\d$/.test(p) ? Math.abs(p - ESTE_ANO) <= 1 ? "comun" : "propio" : "";
      const minus = p.toLowerCase(), esPrimera = p === primera && /^\p{Lu}\p{Ll}/u.test(p) && !nombrePropio;
      const c = ano || (TEMAS.has(minus) ? "tema" : SIGLAS.has(p) ? "sigla" : /^\p{Lu}[\p{Lu}\d]+$/u.test(p) ? "propio" : COMUNES.has(raiz(p)) ? (/^\p{Lu}/u.test(p) && !esPrimera ? "comunMayus" : "comun")
        : /^\d/.test(p) ? "cifra" : /^\p{Lu}/u.test(p) && !esPrimera ? "propio" : esVerbo(minus) ? "verbo" : esPrimera ? "primera" : "normal");
      if (!sale.has(p)) sale.set(p, calle.has(p) ? "comun" : c);
    }
    return sale;
  }

  // Nombres de más de una palabra («Ricardo Hausmann», «Autopista Los Andes»): se buscan juntos, entre comillas.
  const FORMAS = [/\p{Lu}\p{L}*\p{Ll}\p{L}*(?:\s(?:del?\s)?\p{Lu}\p{L}*\p{Ll}\p{L}*)+/gu, /\p{Lu}[\p{L}\d]+(?:\s\p{Lu}[\p{L}\d]+)+/gu]; // sin siglas («Alejandra Cox») y con ellas («GTA VI»)
  const CALLE = /\b(?:Av\.|Avda\.|Avenida|Calle|Pasaje)\s+(?:\p{Lu}[\p{L}.]*\s*){1,3}\d*/gu; // una dirección no es un nombre
  const nombres = t => [...new Set(FORMAS.flatMap(f => unificar(t.normalize("NFC").replace(CALLE, " · ")).match(f) || []))]
    .map(n => n.replace(/^(El|La|Los|Las|De|En|Tras|Presidente|Presidenta|Ministro|Ministra)\s/, "").split(" ").slice(0, 4).join(" ").replace(/(\sdel?)+$/, ""))
    .filter((n, i, todos) => n.includes(" ") && !todos.some((m, j) => j < i && (m.includes(n) || n.includes(m))) && !/^(Comisi[oó]n|C[aá]mara|Ministerio|Subsecretar|Diario|Corte|Tribunal|Consejo|Banco Central|Superintendencia|Servicio|Regi[oó]n|Universidad)/.test(n) && palabras(n).filter(p => !COMUNES.has(raiz(p)) && !SIGLAS.has(p)).length >= 2);

  // Notas que salen todos los días con casi el mismo titular («Dólar cierra a la baja»): solo sirve la del mismo día.
  const SUBE = /^(sub|alza|avanz|aument|increment|elev|salt|trep|dispar|repunt|rebot|recuper|gan|escal|fortal|mejor)/, BAJA = /^(baj|ca[eyií]|retroce|desc|desplom|derrumb|pierd|perd|hund|ced|debilit|reduc|recort|rebaj|dismin)/;
  const sinTilde = t => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const rumboDe = (t, tema) => { // hacia dónde va el tema: la primera palabra de subida o bajada que lo acompaña
    const ps = sinTilde(t).split(/[^a-z0-9]+/), i = ps.indexOf(tema); if (i < 0) return 0;
    for (const p of [...ps.slice(i + 1, i + 8), ...ps.slice(Math.max(0, i - 3), i).reverse()]) { if (BAJA.test(p)) return -1; if (SUBE.test(p)) return 1; }
    return 0;
  };
  function diaria(titulo) {
    const tema = sinTilde(titulo).match(/^(?:[a-z ]{0,14}:\s)?(?:(?:el|la|los|las)\s)?(?:precio del?\s)?(dolar|ipsa|nasdaq|cobre|petroleo|bitcoin|euro|oro|wall)\b/)?.[1];
    if (!tema) return null;
    const luego = sinTilde(titulo).split(/[^a-z0-9]+/).slice(sinTilde(titulo).split(/[^a-z0-9]+/).indexOf(tema) + 1, sinTilde(titulo).split(/[^a-z0-9]+/).indexOf(tema) + 5);
    const rumbo = luego.some(p => BAJA.test(p)) ? -1 : luego.some(p => SUBE.test(p)) ? 1 : 0;
    return rumbo || luego.some(p => /^(cierra|abre|cotiza|termina|anota|marca|toca)$/.test(p)) ? { tema, rumbo: rumbo || rumboDe(titulo, tema) } : null;
  }

  // Varias búsquedas, de más precisa a más amplia, con las palabras que de verdad distinguen la noticia.
  const PARA_BUSCAR = { propio: 100, tema: 90, primera: 45, normal: 50, sigla: 55, comunMayus: 45, cifra: 35, comun: 20, verbo: 5 };
  // Lo que viene después de «tras», «en medio de», «a cambio de»… es contexto: cada diario cuenta otro.
  const CONTEXTO = /\s(en medio de|tras|mientras|pese a|a cambio de|gracias a|debido a|luego de|después de|antes de|para que|a días de)\s/i;
  function consultas(titulo, bajada = "") {
    const cl = clases(titulo, bajada), ps = [...cl.keys()], corte = titulo.search(CONTEXTO), nucleo = new Set(corte > 25 ? palabras(titulo.slice(0, corte)) : ps);
    const enChile = /\bChile\b/.test(titulo) ? "Chile" : "", organo = (titulo + " " + bajada).match(/Banco Central|Senado|Corte Suprema|Contraloría|CMF|AFP|SII|FNE|TDLC|Codelco|Enap|CPC|Sofofa|[Ii]sapres?/)?.[0] || "", citado = titulo.match(/:\s*["“«](.+)/)?.[1] || "";
    const peso = p => PARA_BUSCAR[cl.get(p)] + Math.min(p.length, 12) + (nucleo.has(p) ? 22 : 0) - 10 * ps.indexOf(p) / ps.length;
    const orden = [...ps].sort((a, b) => peso(b) - peso(a));
    const toma = lista => { // en el orden del titular, sin partir un nombre («Buenos» sin «Aires»)
      const s = new Set(lista), nombre = p => ["propio", "tema"].includes(cl.get(p));
      ps.forEach((p, i) => { if (s.has(p) && nombre(p) && nombre(ps[i + 1]) && /^\p{Lu}/u.test(ps[i + 1])) s.add(ps[i + 1]); });
      return ps.filter(p => s.has(p)).join(" ");
    };
    const dia = diaria(titulo);
    if (dia) {
      const tema = dia.tema === "wall" ? "Wall Street" : ps.find(p => sinTilde(p) === dia.tema), verbo = dia.rumbo < 0 ? "cae" : dia.rumbo > 0 ? "sube" : "cierra", otro = orden.find(p => p !== tema && cl.get(p) === "tema") || "";
      const pais = ["dolar", "ipsa", "cobre"].includes(dia.tema) ? "Chile" : "";
      return { precisas: [`${tema} ${verbo} ${otro} ${pais}`, `${tema} cierra ${dia.rumbo < 0 ? "baja" : dia.rumbo > 0 ? "alza" : ""} ${otro}`, `${tema} hoy ${pais} cierre`].map(q => q.replace(/\s+/g, " ").trim()), amplias: [`${tema} ${pais}`.trim()] };
    }
    const pri = [...cl].find(([, c]) => c === "primera")?.[0]; // ¿«Avla…» es un nombre o «Noches…» una palabra? Una de las dos primeras búsquedas lo prueba
    const fuertes = orden.filter(p => ["propio", "tema"].includes(cl.get(p))), normales = orden.filter(p => ["normal", "primera", "sigla"].includes(cl.get(p)));
    const deBajada = [...clases(bajada)].filter(([p, c]) => c === "propio" && !cl.has(p)).map(([p]) => p), nom = nombres(titulo)[0], nomB = nombres(bajada)[0];
    const base = nom ? `"${nom}"` : fuertes[0] || normales[0] || "", resto = [...fuertes, ...normales].filter(p => !base.includes(p));
    return {
      precisas: [...new Set([toma(orden.slice(0, 5)), pri && !orden.slice(0, 5).includes(pri) ? toma([pri, ...orden.slice(0, 3)]) : toma(orden.slice(0, 4)), toma([...fuertes.slice(0, 2), ...normales.slice(0, 2)]), toma(orden.slice(0, 3))])].filter(Boolean),
      amplias: [...new Set([nomB ? `"${nomB}"` : deBajada.length ? [fuertes[0] || normales[0], ...deBajada.slice(0, 2)].join(" ") : "", [base, resto.find(p => !citado.includes(p)) && !citado ? resto[0] : enChile || resto[0]].filter(Boolean).join(" "),
        citado && organo ? [fuertes.find(p => citado.includes(p)), organo].filter(Boolean).join(" ") : "", nom && `"${nom}"`, organo && fuertes[0] ? `${fuertes[0]} ${organo}` : toma([...fuertes, ...normales].slice(0, 2))])].filter(q => q && q.length > 4)
    };
  }

  // Junta lo hallado, quita repetidos y lo separa en «misma» noticia y «tema» parecido.
  const DIAS = 21, VALE = { propio: 2, tema: 1.6, sigla: 1, primera: 1.2, normal: 1, cifra: 1, comunMayus: 0.5, comun: 0.5, verbo: 0.4 };
  // Otro país u otra moneda: «El dólar cierra en S/3,47» no es la misma noticia.
  const AFUERA = /\b(per[uú]|soles|m[eé]xico|banxico|argentina|blue|colombia|trm|bolivia|paralelo|canad[aá]|guatemala|panam[aá]|cuba|uruguay|brasil|real|dominicana|costa rica|honduras|nicaragua|venezuela|bcv|ecuador|paraguay|el salvador|espa[nñ]a|turqu[ií]a|india|jap[oó]n|yen)\b|S\/\s?\d/i;
  const DE_CHILE = /(\.cl|(^|\.)(latercera|emol|cnnchile|elmercurio|soychile|redimin)\.com)$/;
  const dia = f => new Date(f).toLocaleDateString("es-CL", { timeZone: "America/Santiago" });
  function ordenar({ titulo, bajada = "", hora }, notas, ahora = Date.now()) {
    const gente = [...new Set([...nombres(titulo), ...nombres(bajada)])].map(n => palabras(n).map(raiz)); // cada nombre cuenta como una sola coincidencia
    const deHoy = diaria(titulo), cuando = Date.parse(hora) || ahora, extra = new Set([...clases(bajada)].filter(([, c]) => c === "propio").map(([p]) => raiz(p)));
    const pesos = new Map(), fuertes = new Set(), comunesT = new Set();
    const grupos = (unificar(titulo.normalize("NFC")).match(/\p{Lu}[\p{L}\d.]*(?:\s+(?:(?:y|de|del|la|las|los)\s+)?\p{Lu}[\p{L}\d.]*)*/gu) || []).map(g => palabras(g).map(raiz)); // «Puerto Natales», «Concha y Toro»: cada uno es una sola cosa
    const mayus = new Set(), minus = new Set(); // lo que otros medios escriben con mayúscula a mitad de frase, y nunca con minúscula, es un nombre («Avla», «Latam»)
    for (const n of notas) for (const p of palabras(n.titulo).slice(1)) (/^\p{Lu}/u.test(p) ? mayus : minus).add(raiz(p));
    for (const r of minus) mayus.delete(r);
    for (let [p, c] of clases(titulo, bajada)) { const r = raiz(p); if (c === "primera" && mayus.has(r) && !COMUNES.has(r)) c = "propio"; pesos.set(r, Math.max(pesos.get(r) || 0, VALE[c])); if (c === "propio" || c === "tema") fuertes.add(r); if (/^(comun|verbo)/.test(c)) comunesT.add(r); }
    const total = [...pesos.values()].reduce((a, b) => a + b, 0) || 1;
    const vistas = new Set(), salida = [];
    const porGoogle = n => /^https:\/\/news\.google\.com\//.test(n.enlace); // repetida en ambos: queda el enlace directo
    for (const n of [...notas].sort((a, b) => porGoogle(a) - porGoogle(b))) {
      if (!(cuando - n.fecha < DIAS * 864e5)) continue; // hasta 21 días antes de la nota de DF; también descarta las que vienen sin fecha
      let host = ""; try { host = new URL(n.sitio).hostname.replace(/^www\./, ""); } catch { }
      if (/(^|\.)(df\.cl|dfmas\.cl|(facebook|instagram|threads|tiktok|x|msn|youtube)\.com)$/.test(host) || /^(diario financiero|df más|msn)$/i.test(n.medio)) continue;
      const casa = n.medio && n.titulo.endsWith(" - " + n.medio) ? n.titulo.slice(0, -n.medio.length - 3) : n.titulo;
      const delTitulo = new Set(palabras(casa).map(raiz)), suyas = new Set([...delTitulo, ...palabras(n.resumen || "").map(raiz)]);
      let puntos = 0, comunes = 0, propios = 0, utiles = 0;
      for (const [r, p] of pesos) if (suyas.has(r)) { puntos += delTitulo.has(r) ? p : p * 0.6; comunes++; if (fuertes.has(r)) propios++; if (!comunesT.has(r)) utiles++; }
      const deChile = DE_CHILE.test(host), atraso = (cuando - n.fecha) / 864e5; // días que salió antes que la nota de DF
      let misma, nota;
      if (deHoy) {
        const delTema = sinTilde(casa).split(/[^a-z0-9]+/).filter(Boolean).slice(0, 7).includes(deHoy.tema) && !/\b(historia|partió|empresario|libro|vida)\b/i.test(casa), rumbo = rumboDe(casa, deHoy.tema);
        if (!delTema || (AFUERA.test(casa) && !AFUERA.test(titulo))) continue;
        if (!deChile && !/chile/i.test(casa) && deHoy.tema === "dolar") continue;
        const mismoDia = dia(n.fecha) === dia(cuando);
        if (!mismoDia && Math.abs(atraso) > 3) continue;
        misma = mismoDia && rumbo * deHoy.rumbo >= 0;
        nota = Math.min(1, puntos / total) + (misma ? 0.5 : 0) + (rumbo && rumbo === deHoy.rumbo ? 0.2 : 0) + (deChile ? 0.15 : 0);
      } else {
      let mas = 0; for (const r of extra) if (!pesos.has(r) && suyas.has(r)) mas++; // nombres que DF pone en la bajada
      const sinBajada = puntos / total; nota = (puntos + Math.min(mas, 2) * 0.4) / total;
      if (!propios && utiles < 2) continue; // sin un nombre en común, al menos dos palabras útiles: si no, es ruido («prueba antes de Navidad»)
      if (comunes + mas < 2 || nota < 0.22 || (nota < 0.35 && !propios) || (nota < 0.28 && fuertes.size > 2 && !mas)) continue;
      let unidades = 0, entero = false; const enNombre = new Set(gente.flat());
      for (const g of gente) { const j = g.filter(r => delTitulo.has(r)).length; if (j === g.length) { unidades++; entero = true; } else if (j) unidades += 0.5; }
      for (const [r] of pesos) if (!enNombre.has(r) && !comunesT.has(r) && suyas.has(r)) unidades++;
      if (unidades < 2 && !(entero && deChile)) continue;
      let contenido = 0; for (const [r] of pesos) if (delTitulo.has(r) && !fuertes.has(r) && !comunesT.has(r)) contenido++;
      const cosas = grupos.filter(g => g.some(r => fuertes.has(r) && delTitulo.has(r))).length;
      let enTitulo = 0; for (const [r] of pesos) if (delTitulo.has(r)) enTitulo++;
      misma = (contenido >= 1 || cosas >= 2 || enTitulo >= 4) && sinBajada >= (fuertes.size ? 0.425 : 0.55) && comunes >= 3 && utiles >= 2 && (propios > 0 || nota >= 0.7 || (!fuertes.size && utiles >= 3)) && (atraso < 2.5 || sinBajada >= 0.6) && !(fuertes.size === 0 && comunes < 4);
      }
      const firma = [...delTitulo].sort().join(" ");
      if (vistas.has(firma) || vistas.has(host + casa)) continue;
      vistas.add(firma).add(host + casa);
      salida.push({ ...n, nota, misma, propios, raices: delTitulo, pago: DE_PAGO.test(host),
        titulo: casa.length > 150 ? casa.slice(0, 150).replace(/\s+\S*$/, "") + "…" : casa });
    }
    // Segunda oportunidad: un titular muy parecido a otro ya reconocido cuenta la misma noticia con otras palabras.
    const firmes = deHoy ? [] : salida.filter(n => n.misma);
    for (const n of salida) if (!n.misma && firmes.some(f => { let j = 0; for (const r of n.raices) if (f.raices.has(r)) j++; return j >= 3 && j / (n.raices.size + f.raices.size - j) >= 0.5; })) n.misma = true;
    // Primero lo más parecido; entre parecidas, lo más nuevo y lo que no pide suscripción.
    const valor = n => n.nota - (n.pago ? 0.15 : 0) - Math.min(10, (ahora - n.fecha) / 864e5) * 0.02, orden = (a, b) => valor(b) - valor(a);
    // Un mismo medio no llena la lista.
    const lista = (misma, n) => { const por = {}; return salida.filter(x => x.misma === misma).sort(orden).filter(x => (por[x.medio] = (por[x.medio] || 0) + 1) <= 2).slice(0, n).map(({ raices, propios, ...x }) => ({ ...x, fuerte: propios > 0 })); };
    return { misma: lista(true, 6), tema: lista(false, 4) };
  }

  // Busca de lo preciso a lo amplio y se detiene cuando ya hay varias notas iguales. «pedir» trae los resultados de un buscador.
  async function buscar(nota, pedir, alAvanzar = () => { }) {
    const { precisas: p, amplias: a } = consultas(nota.titulo, nota.bajada), diario = !!diaria(nota.titulo), hechas = new Set();
    const edad = Math.max(0, (Date.now() - (Date.parse(nota.hora) || Date.now())) / 864e5), dias = Math.min(30, Math.ceil(edad) + (diario ? 3 : 14));
    let notas = [], hallado = { misma: [], tema: [] };
    const va = async (fuente, q) => {
      if (!q || hechas.has(fuente + q)) return;
      hechas.add(fuente + q);
      const nuevas = await pedir(fuente, q, dias); // primero esperar, después juntar: las búsquedas van en paralelo
      notas = notas.concat(nuevas); hallado = ordenar(nota, notas);
      if (hallado.misma.length) alAvanzar(hallado);
    };
    await Promise.all([va("google", p[0]), va("bing", p[1] || p[0])]);
    if (hallado.misma.length < 3) await Promise.all([va("google", p[1]), va("bing", p[2] || a[0])]);
    if (!hallado.misma.length) await Promise.all([va("google", p[3] || p[2]), va("bing", a[0])]);
    if (!hallado.misma.length && hallado.tema.length < 3) { await va("google", a[0]); if (!hallado.misma.length && hallado.tema.length < 3) await Promise.all([va("google", a[1]), va("bing", a[1])]); if (!hallado.misma.length && !hallado.tema.length) await Promise.all([va("google", a[2]), va("google", a[3])]); }
    return hallado;
  }
  return { consultas, ordenar, buscar };
})();
if (typeof module !== "undefined") module.exports = DFX;
