# DF: qué puedo leer

Extensión para Brave y Chrome (Manifest V3) que ordena la lectura de [df.cl](https://www.df.cl): quita el anuncio que tapa la página,
marca qué notas son libres y cuáles cerradas, y busca las cerradas **en otros medios**.

**No abre las notas para suscriptores** ni cambia el cupo de lectura de DF. Si una nota está cerrada, te lleva a otro medio que
publicó la misma noticia.

| | |
|---|---|
| Manifiesto | MV3, JavaScript sin dependencias ni compilación |
| Permisos | `storage`, y acceso a Google Noticias y Bing Noticias para buscar |
| Dónde corre | Solo en `df.cl` y en la ventana de invitación de DF (`buy.tinypass.com`) |
| Versión | 2.2 |

## Instalar

1. Descarga el repositorio (**Code → Download ZIP**, y descomprímelo) o clónalo.
2. Abre `brave://extensions` (o `chrome://extensions`) y enciende **Modo de desarrollador**.
3. Pulsa **Cargar descomprimida** y elige la carpeta `extension`.
4. Recarga df.cl.

No borres ni muevas esa carpeta: el navegador usa la extensión desde ahí. Si cambias un archivo, pulsa la flecha circular de la
extensión en `brave://extensions` y recarga df.cl.

## Qué hace

- **Quita el anuncio emergente** que tapa la página, si trae su propia X.
- **Cierra la ventana «Sigue leyendo con DF»** pulsando su propia X. Si no trae X, no la toca.
- **Marca cada titular** como LIBRE o CERRADA, con la marca que trae la propia página.
- **Busca la noticia en otros medios** y separa «la misma noticia» de «el mismo tema» (últimos 21 días).
- **Botón verde «Leer en …»** bajo el titular de una nota cerrada: abre el mejor resultado, de preferencia uno sin suscripción.
- **Menú del icono:** ver solo notas libres, elegir si busca sola, si cierra la invitación y si oculta el «Asistente DF».

## Cómo busca

1. `busqueda.js` elige entre 2 y 6 palabras del titular: prefiere nombres propios, siglas, cifras y sustantivos antes que verbos.
2. `fondo.js` las consulta en los RSS de Google Noticias y Bing Noticias. Si hay pocos resultados, prueba con otras palabras.
3. `busqueda.js` compara los titulares (iguala plurales y sinónimos), les pone nota y los ordena.
4. `pagina.js` muestra el panel y el botón. Guarda los resultados 3 horas para no repetir la consulta.

## Límites

- No encuentra todo. Medido el 17-12-2026 con 50 notas cerradas: propuso «la misma noticia» en 28, y al leerlas unas 20 lo eran
  claramente. Mira el titular antes de abrirla.
- Las entrevistas, columnas y exclusivas casi nunca están en otra parte.
- Depende de cómo está hecha la página de DF: si la cambian, algo puede dejar de funcionar.

## Privacidad

A Google y a Bing solo les llegan esas palabras del titular, sin cookies ni cuenta. No hay servidor propio ni estadísticas. Las
preferencias y los resultados quedan en el navegador.

## Solo quitar el anuncio, sin la extensión (Brave en Linux)

`reglas-brave.txt` trae tres reglas para los filtros de Brave. Con Brave cerrado:

```bash
python3 poner-reglas.py
```

Antes de cambiar nada deja un respaldo de la configuración. Para quitarlas: `python3 poner-reglas.py --quitar`.

A mano: en `brave://settings/shields/filters`, enciende el **Modo desarrollador**, pega el contenido de `reglas-brave.txt` en
**Crear filtros personalizados** y guarda los cambios.

## Archivos

| Archivo | Para qué |
|---|---|
| `extension/manifest.json` | Permisos y páginas donde corre |
| `extension/pagina.js`, `pagina.css` | Marcas, panel, botón y anuncio |
| `extension/busqueda.js` | Elegir palabras y ordenar resultados |
| `extension/fondo.js` | Consultas a Google y Bing |
| `extension/invitacion.js` | Cerrar la invitación con su X |
| `extension/menu.html`, `menu.js` | Menú del icono |
| `poner-reglas.py`, `reglas-brave.txt` | Reglas de Brave, opcionales |

## Créditos

La comparación de titulares toma ideas, sin copiar código, de [JavFuentes/sibylla](https://github.com/JavFuentes/sibylla) y
[Just-Rice/groundish-news](https://github.com/Just-Rice/groundish-news).

Proyecto personal, sin relación con Diario Financiero.

## Licencia

MIT. El texto está en [`LICENSE`](LICENSE).
