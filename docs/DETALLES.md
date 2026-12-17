# DF: qué puedo leer — detalles técnicos

[← Volver a la portada](../README.md)

| | |
|---|---|
| Manifiesto | MV3, JavaScript sin dependencias ni compilación |
| Permisos | `storage`, y acceso a Google Noticias y Bing Noticias para buscar |
| Dónde corre | Solo en `df.cl` y en la ventana de invitación de DF (`buy.tinypass.com`) |
| Versión | 2.2 |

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
